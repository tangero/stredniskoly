#!/usr/bin/env node
// ============================================================================
// Zápis sklizené dávky školních novinek do databáze.
//
//   node --experimental-strip-types scripts/skolni-novinky-zapis.mjs --export-stav stav.json
//   node --experimental-strip-types scripts/skolni-novinky-zapis.mjs --davka davka.json
//
// Dělba se sklízečem (docs/skolske-novinky-rss-2027.md, oddíl 3.2): pravidla
// klasifikace jsou v Pythonu, přístup k databázi v Node – stejný ovladač
// a stejný způsob transakcí jako zbytek projektu. Dávku jde uložit, prohlédnout
// a přehrát znovu, aniž by se cokoli stáhlo podruhé.
//
// Co tenhle skript dělá a co zásadně nedělá:
//
//  * **nic nemaže.** Zmizení položky z krátkého feedu není zrušení události.
//  * **rozbor pozvánky ukládá vedle položky** (`skola_novinka_rozbor`): věta
//    s termíny, akce, ke které patří, a syrové odpovědi modelu. Bez nich by
//    věta na stránce byla tvrzením bez dokladu a nešlo by ji přepočítat.
//  * **změnu ukládá jako novou verzi**, ne přepisem: bez zobrazovaných polí
//    a extrahovaných tvrzení nejde poznat význam opravy (překlep vs. zrušený
//    termín) ani rekonstruovat, co už bylo čtenářům sděleno.
//  * **frontu změn zapisuje v téže transakci** jako změnu položky. Pořadí
//    „commit → navazující akce → záznam" by mělo mezeru, ve které proces zemře
//    a opakování nemá co obnovit (oddíl 3.7, nález N8). Web sám na frontě
//    nestojí – blok novinek má vlastní API s šedesátisekundovou cache.
//  * **výpadek zdroje nesmaže obsah**: chybný pokus jen zvýší `chyby_v_rade`
//    a odsune další kontrolu; uložené položky platí dál.
// ============================================================================

import { readFileSync, writeFileSync } from 'fs';
import { SITE_URL } from '../src/lib/site.mjs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { Pool } from '@neondatabase/serverless';
import { podezreniNaSpam } from '../src/lib/skolni-novinky-spam.ts';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Za jak dlouho zdroj znovu zkusit. Klidný feed méně často, blízký termín častěji. */
const ODSTUP_HODIN = { ok: 12, bezeZmeny: 24, blizkyTermin: 3 };
/** Odstupňované opakování po chybě, aby se nedostupný web netloukl dokola. */
const ODSTUP_PO_CHYBE_HODIN = [1, 4, 12, 24, 48, 96];
/** Termín do tolika dnů zrychluje kontrolu zdroje. */
const BLIZKY_TERMIN_DNU = 3;

function pripojeni() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  try {
    const env = readFileSync(join(KOREN, '.env.local'), 'utf8');
    const radek = env.split('\n').find((r) => r.startsWith('DATABASE_URL='));
    if (radek) return radek.slice('DATABASE_URL='.length).trim().replace(/^["']|["']$/g, '');
  } catch {
    // .env.local nemusí existovat.
  }
  throw new Error('DATABASE_URL není nastavený (prostředí ani .env.local)');
}

/** Stav zdrojů pro sklízeč: co poslat v podmíněném požadavku a co je splatné. */
async function exportStav(klient, kam) {
  const { rows } = await klient.query(
    `select redizo, feed_url, etag, modified_since, dalsi_kontrola_at
       from skola_feed where aktivni order by redizo`,
  );
  const zdroje = rows.map((r) => ({
    redizo: r.redizo,
    // Sklízeč podle adresy pozná, že validátory patří jinému zdroji.
    feed_url: r.feed_url,
    etag: r.etag,
    modified_since: r.modified_since,
    dalsi_kontrola_at: r.dalsi_kontrola_at ? new Date(r.dalsi_kontrola_at).toISOString() : null,
  }));
  writeFileSync(kam, `${JSON.stringify({ zdroje }, null, 1)}\n`, 'utf8');
  console.log(`Stav ${zdroje.length} zdrojů → ${kam}`);
}

function dalsiKontrola(zdroj, polozky) {
  const hodin = (() => {
    if (zdroj.stav === 'chyba') {
      const i = Math.min(zdroj.chybyVRade ?? 1, ODSTUP_PO_CHYBE_HODIN.length) - 1;
      return ODSTUP_PO_CHYBE_HODIN[Math.max(i, 0)];
    }
    // Zdroj se známou blízkou událostí se kontroluje častěji: oprava místa nebo
    // času zveřejněná ráno v den konání se jinak k nikomu nedostane včas.
    const hranice = new Date(Date.now() + BLIZKY_TERMIN_DNU * 86400_000).toISOString().slice(0, 10);
    const blizky = (polozky ?? []).some((p) => (p.terminy ?? []).some((t) => t <= hranice));
    if (blizky) return ODSTUP_HODIN.blizkyTermin;
    return zdroj.stav === 'beze_zmeny' ? ODSTUP_HODIN.bezeZmeny : ODSTUP_HODIN.ok;
  })();
  return new Date(Date.now() + hodin * 3600_000);
}

/**
 * Co se s uloženou položkou stalo proti tomu, co přinesla sklizeň.
 *
 * Otisk obsahu nestačí: pravidla klasifikace se mění častěji než články škol
 * (oddíl 3.7, nález N8). Kdyby se porovnával jen otisk, oprava pravidel by se
 * projevila až u položek, které škola sama přepíše – a protože feed je klouzavé
 * okno o pár položkách, u většiny už nikdy. Rozdílná verze pravidel je proto
 * sama o sobě důvod k přepsání řádku, i když se text článku nezměnil.
 *
 * `prepocitana` se od `zmenena` liší jen původem: obsah je tentýž, změnilo se
 * jen to, co jsme z něj vyvodili. Běh si obojí počítá zvlášť, aby se v přehledu
 * nedalo splést „školy vydaly opravy" s „přepnuli jsme verzi pravidel".
 */
export function zmenaProtiUlozene(stara, p) {
  if (stara.otisk_obsahu !== p.otisk_obsahu) return 'zmenena';
  if (stara.verze_pravidel !== p.verze_pravidel) return 'prepocitana';
  return 'beze_zmeny';
}

/** Jedna položka: nová, změněná, nebo beze změny. Vrací, co se stalo. */
export async function ulozPolozku(klient, redizo, p) {
  const { rows } = await klient.query(
    `select id, otisk_obsahu, verze_pravidel from skola_novinka
      where redizo = $1 and identita = $2`,
    [redizo, p.identita],
  );
  const stara = rows[0];
  const spolecne = [
    p.otisk_obsahu, p.titulek, p.url, p.publikovano,
    JSON.stringify(p.tridy ?? []), JSON.stringify(p.jistota ?? {}), p.stav_sdeleni,
    p.zobrazeni, p.zpusobily_email, p.duvod, JSON.stringify(p.terminy ?? []),
    p.konec_platnosti, p.verze_pravidel,
  ];

  let id;
  let zmena;
  if (!stara) {
    id = randomUUID();
    await klient.query(
      `insert into skola_novinka (id, redizo, identita, otisk_obsahu, titulek, url, publikovano,
         tridy, jistota, stav, zobrazeni, zpusobily_email, duvod, terminy, konec_platnosti, verze_pravidel)
       values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, $11, $12, $13, $14::jsonb, $15, $16)`,
      [id, redizo, p.identita, ...spolecne],
    );
    zmena = 'nova';
  } else if (zmenaProtiUlozene(stara, p) === 'beze_zmeny') {
    // Rozbor se uloží i tak. Sklízeč se modelu ptá dřív, než se tady zjistí, že
    // se položka nezměnila, takže odpověď je už zaplacená; zahodit ji znamená
    // platit za ni znovu každý běh a nikdy neobnovit větu u položky, které se
    // text nemění. Řádek novinky se nepřepisuje, mění se jen jeho rozbor.
    await ulozRozbor(klient, stara.id, p);
    return { zmena: 'beze_zmeny', id: stara.id };
  } else {
    id = stara.id;
    await klient.query(
      `update skola_novinka set otisk_obsahu = $2, titulek = $3, url = $4, publikovano = $5,
         tridy = $6::jsonb, jistota = $7::jsonb, stav = $8, zobrazeni = $9, zpusobily_email = $10,
         duvod = $11, terminy = $12::jsonb, konec_platnosti = $13, verze_pravidel = $14, zmeneno = now()
       where id = $1`,
      [id, ...spolecne],
    );
    zmena = zmenaProtiUlozene(stara, p);
  }

  await klient.query(
    `insert into skola_novinka_verze (id, novinka_id, otisk, zobrazovana_pole, extrahovana_tvrzeni, verze_pravidel)
     values ($1, $2, $3, $4::jsonb, $5::jsonb, $6)`,
    [randomUUID(), id, p.otisk_obsahu, JSON.stringify(p.zobrazovana_pole ?? {}),
     JSON.stringify(p.extrahovana_tvrzeni ?? {}), p.verze_pravidel],
  );
  await ulozRozbor(klient, id, p);
  return { zmena, id };
}

/**
 * Rozbor pozvánky: věta s termíny a doklad, ze kterého vznikla.
 *
 * Chybějící `rozbor` v dávce **nemaže uložený**. Znamená jedno ze dvou: buď
 * položka na rozbor vůbec nešla (není to pozvánka na akci), nebo se model
 * neozval – a výpadek cizí služby není zjištění, že termín neplatí. Když se
 * naopak model ozval a věta nevyšla (akce proběhla, data v textu nejsou),
 * přijde `rozbor` se `souhrn: null` a starou větu přepíše.
 */
export async function ulozRozbor(klient, novinkaId, p) {
  const r = p.rozbor;
  if (!r) return;
  await klient.query(
    `insert into skola_novinka_rozbor (novinka_id, zdroj_textu, otisk_textu, terminy, akce,
       lhuty, souhrn, model, odpovedi, verze_pravidel)
     values ($1, $2, $3, $4::jsonb, $5, $6::jsonb, $7, $8, $9::jsonb, $10)
     on conflict (novinka_id) do update set
       zdroj_textu = excluded.zdroj_textu, otisk_textu = excluded.otisk_textu,
       terminy = excluded.terminy, akce = excluded.akce, lhuty = excluded.lhuty,
       souhrn = excluded.souhrn, model = excluded.model, odpovedi = excluded.odpovedi,
       verze_pravidel = excluded.verze_pravidel, zmeneno = now()`,
    [novinkaId, r.zdroj_textu, r.otisk_textu, JSON.stringify(r.terminy ?? []), r.akce ?? null,
     JSON.stringify(r.lhuty ?? []), r.souhrn ?? null, r.model ?? null,
     JSON.stringify(r.odpovedi ?? {}), r.verze_pravidel],
  );
}

/** Typy zdroje, které nejsou kanál novinek (stejná množina jako v src/lib/skolni-novinky.ts). */
export const TYPY_VYPISU = new Set(['html', 'tinyfish']);

export async function zapisDavku(klient, davka) {
  const behId = randomUUID();
  let novych = 0;
  let zmenenych = 0;
  let prepoctenych = 0;
  let zdrojuOk = 0;

  await klient.query(
    `insert into sklizen_beh (id, zahajeno, zdroju_zkouseno, verze_pravidel)
     values ($1, $2, $3, $4)`,
    [behId, davka.meta.zahajeno, davka.meta.zdroju_zkouseno, davka.meta.verze_pravidel],
  );

  for (const zdroj of davka.zdroje) {
    // Každý zdroj má vlastní transakci: jeden rozbitý web nesmí zahodit
    // úspěšnou sklizeň ostatních.
    await klient.query('begin');
    try {
      const dotcena = new Set();
      if (zdroj.stav === 'ok') {
        zdrojuOk += 1;
        for (const p of zdroj.polozky ?? []) {
          const { zmena, id } = await ulozPolozku(klient, zdroj.redizo, p);
          const podezreni = podezreniNaSpam(p.titulek, p.url);
          if (podezreni) {
            // Při nové sklizni nesmí automat přepsat ruční rozhodnutí redakce.
            await klient.query(
              `insert into skola_prepinac (klic, hodnota, zdroj_zmeny, duvod)
               values ($1, 'false'::jsonb, 'auto:spam-kasino', $2)
               on conflict (klic) do update set hodnota = excluded.hodnota,
                 zmeneno = now(), duvod = excluded.duvod
               where skola_prepinac.zdroj_zmeny = 'auto:spam-kasino'`,
              [`polozka:${id}`, podezreni],
            );
          }
          if (zmena === 'nova') novych += 1;
          if (zmena === 'zmenena') zmenenych += 1;
          if (zmena === 'prepocitana') prepoctenych += 1;
          if (zmena !== 'beze_zmeny') dotcena.add(zdroj.redizo);
        }
      }

      const chyba = zdroj.stav === 'chyba';
      const { rows } = await klient.query(
        `select chyby_v_rade, typ from skola_feed where redizo = $1`, [zdroj.redizo],
      );
      const chybyVRade = chyba ? (rows[0]?.chyby_v_rade ?? 0) + 1 : 0;
      // Typ zdroje: rss/atom, nebo výpis aktualit (html, tinyfish).
      const typ = zdroj.typ ?? 'rss';
      const precteno = zdroj.stav === 'ok';
      const dalsi = dalsiKontrola({ ...zdroj, chybyVRade }, zdroj.polozky);

      await klient.query(
        `insert into skola_feed (redizo, feed_url, zdroj, naposledy_ok, naposledy_zkouseno,
           etag, modified_since, chyby_v_rade, dalsi_kontrola_at, posledni_chyba, typ)
         values ($1, $2, $3, $4, now(), $5, $6, $7, $8, $9, $10)
         on conflict (redizo) do update set
           feed_url = excluded.feed_url,
           -- Typ se přepne až skutečným přečtením nového zdroje (ne chybou ani
           -- odpovědí 304): jinak by stránka školy i přehled vydávaly nepřečtený
           -- zdroj za ten, odkud uložené zprávy pocházejí.
           typ = case when $11::boolean then excluded.typ else skola_feed.typ end,
           naposledy_ok = coalesce(excluded.naposledy_ok, skola_feed.naposledy_ok),
           naposledy_zkouseno = excluded.naposledy_zkouseno,
           -- Validátory patří adrese: po změně zdroje se staré nepřenášejí.
           etag = case when excluded.feed_url is distinct from skola_feed.feed_url then excluded.etag
                       else coalesce(excluded.etag, skola_feed.etag) end,
           modified_since = case when excluded.feed_url is distinct from skola_feed.feed_url then excluded.modified_since
                                 else coalesce(excluded.modified_since, skola_feed.modified_since) end,
           chyby_v_rade = excluded.chyby_v_rade,
           dalsi_kontrola_at = excluded.dalsi_kontrola_at,
           posledni_chyba = excluded.posledni_chyba`,
        [zdroj.redizo, zdroj.feed_url, zdroj.zdroj ?? 'sonda',
         chyba ? null : new Date().toISOString(), zdroj.etag ?? null,
         zdroj.modified_since ?? null, chybyVRade, dalsi.toISOString(),
         chyba ? String(zdroj.chyba).slice(0, 200) : null,
         typ, precteno],
      );

      // Škola přešla mezi výpisem aktualit a kanálem novinek a nový zdroj se
      // přečetl: stránka školy i přehled se řídí typem zdroje, takže by zprávy
      // starého zdroje vydávaly za zprávy nového (bez výhrady ke čtení, nebo
      // naopak s ní). Zprávy starého zdroje se zneplatní; zprávy z této dávky
      // ne, tentýž článek mohl přijít z obou. Při chybě nebo 304 se nic nemění, typ zůstává.
      if (precteno && rows[0] && TYPY_VYPISU.has(rows[0].typ) !== TYPY_VYPISU.has(typ)) {
        const { rowCount } = await klient.query(
          `update skola_novinka set zneplatneno = now(), zmeneno = now()
            where redizo = $1 and zneplatneno is null and not (identita = any($2::text[]))`,
          [zdroj.redizo, (zdroj.polozky ?? []).map((p) => p.identita)],
        );
        if (rowCount) dotcena.add(zdroj.redizo);
      }

      // Fronta změn v téže transakci jako změna, ne po commitu.
      for (const redizo of dotcena) {
        await klient.query(
          `insert into skola_invalidace (id, redizo, duvod) values ($1, $2, $3)`,
          [randomUUID(), redizo, 'zmena polozek'],
        );
      }
      await klient.query('commit');
    } catch (chyba) {
      await klient.query('rollback');
      console.error(`❌ Zdroj ${zdroj.redizo} se nezapsal:`, chyba instanceof Error ? chyba.message : chyba);
    }
  }

  await klient.query(
    `update sklizen_beh set dokonceno = now(), zdroju_ok = $2,
       polozek_novych = $3, polozek_zmenenych = $4 where id = $1`,
    [behId, zdrojuOk, novych, zmenenych],
  );
  // Do běhu se ukládají jen změny obsahu: `polozek_zmenenych` má v přehledu
  // znamenat „tolik článků školy přepsaly", ne „tolik řádků jsme přepsali my".
  // Přepočty po změně verze pravidel proto jdou jen do výpisu běhu.
  console.log(
    `Zapsáno: ${novych} nových, ${zmenenych} změněných položek, `
    + `${prepoctenych} přepočtených po změně pravidel, ${zdrojuOk} zdrojů ok.`,
  );
}

/**
 * Web, jehož cache se po zápisu zneplatní. Výslovně `SITE_URL_REVALIDACE`;
 * bez ní jen v produkčním běhu sklízeče (GitHub Actions, Railway), kde zápis
 * jde do produkční databáze. Místní běh proti větvi Neonu nebo vlastní
 * databázi tak produkční cache nevyprázdní.
 */
export function adresaRevalidace(env = process.env) {
  if (env.SITE_URL_REVALIDACE) return env.SITE_URL_REVALIDACE.replace(/\/$/, '');
  if (env.GITHUB_ACTIONS === 'true' || env.RAILWAY_ENVIRONMENT) return SITE_URL.replace(/\/$/, '');
  return null;
}

/**
 * Po zápisu dávky zneplatní 12h kyblíkovou cache novinek na webu
 * (`/api/skoly/novinky/revalidace`). Bez toho by se automatické skrytí
 * podezřelé položky projevilo až po vypršení kyblíku. Zápis už proběhl, takže
 * selhání volání běh neshodí; jen vypíše varování (cache vyprší sama do 12 h).
 * V GitHub Actions je varování anotací `::warning::`, aby nezapadlo v logu.
 */
export async function zneplatniCacheNovinek(env = process.env, fetchFn = fetch) {
  const varuj = (zprava) =>
    console.warn(env.GITHUB_ACTIONS === 'true' ? `::warning::${zprava}` : `Varování: ${zprava}`);
  const zaklad = adresaRevalidace(env);
  if (!zaklad) {
    console.log('Cache novinek se nezneplatňuje: místní běh bez SITE_URL_REVALIDACE.');
    return false;
  }
  const tajemstvi = env.CRON_SECRET;
  if (!tajemstvi) {
    varuj('CRON_SECRET není nastavený, cache novinek se nezneplatnila (vyprší do 12 h).');
    return false;
  }
  try {
    const odpoved = await fetchFn(`${zaklad}/api/skoly/novinky/revalidace`, {
      method: 'POST',
      headers: { authorization: `Bearer ${tajemstvi}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!odpoved.ok) {
      varuj(`zneplatnění cache novinek vrátilo HTTP ${odpoved.status}.`);
      return false;
    }
    return true;
  } catch (chyba) {
    varuj(`zneplatnění cache novinek selhalo: ${chyba instanceof Error ? chyba.message : chyba}`);
    return false;
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const exportKam = argv[argv.indexOf('--export-stav') + 1];
  const davkaZ = argv[argv.indexOf('--davka') + 1];
  if (!argv.includes('--export-stav') && !argv.includes('--davka')) {
    console.error('Použití: --export-stav <soubor> | --davka <soubor>');
    process.exitCode = 1;
    return;
  }

  const pool = new Pool({ connectionString: pripojeni() });
  const klient = await pool.connect();
  try {
    if (argv.includes('--export-stav')) await exportStav(klient, exportKam);
    if (argv.includes('--davka')) {
      await zapisDavku(klient, JSON.parse(readFileSync(davkaZ, 'utf8')));
      await zneplatniCacheNovinek();
    }
  } finally {
    klient.release();
    await pool.end();
  }
}

// Jen při spuštění z příkazové řádky: test si sem sahá pro `zmenaProtiUlozene`
// a nesmí přitom otevřít databázi.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((chyba) => {
    // Chybu vypisujeme bez připojovacího řetězce.
    console.error('Zápis selhal:', chyba instanceof Error ? chyba.message : chyba);
    process.exitCode = 1;
  });
}
