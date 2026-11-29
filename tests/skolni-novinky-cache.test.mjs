import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  JISTIC_CHYBY_NOVINEK_MS,
  kyblikSkolnichNovinek,
  nactiKyblikSkolnichNovinekZDb,
  sestavNovinkySkolyZKybliku,
  snimekPotrebujeDoplnit,
  vytvorChranenyKyblik,
} from '../src/lib/skolni-novinky.ts';
import { nastavPoolProTesty } from '../src/lib/novinky-db.ts';

function cti(rel) {
  return readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
}

test.afterEach(() => {
  nastavPoolProTesty(null);
  delete process.env.DATABASE_URL;
});

test('kyblikSkolnichNovinek rozděluje REDIZO podle poslední číslice 0–9', () => {
  assert.equal(kyblikSkolnichNovinek('600001110'), '0');
  assert.equal(kyblikSkolnichNovinek('600001119'), '9');
  assert.equal(kyblikSkolnichNovinek('651028922'), '2');
  assert.equal(kyblikSkolnichNovinek('abc'), '0');
});

test('nactiKyblikSkolnichNovinekZDb načte kyblík v jednom běhu, serializuje data do JSON a při chybě selže fail-closed', async () => {
  process.env.DATABASE_URL = 'postgres://test';
  const dotazy = [];
  const klient = {
    async query(sql, params) {
      dotazy.push({ sql, params });
      if (/from skola_prepinac/.test(sql)) {
        return {
          rows: [{ klic: 'polozka:00000000-0000-4000-8000-000000000099', hodnota: false }],
          rowCount: 1,
        };
      }
      if (/n\.zobrazeni <> 'seznam'/.test(sql)) {
        return {
          rows: [
            {
              redizo: '600001111',
              id: '00000000-0000-4000-8000-000000000001',
              identita: 'https://skola.cz/dod',
              titulek: 'Den otevřených dveří',
              url: 'https://skola.cz/dod',
              publikovano: new Date('2026-10-01T10:00:00.000Z'),
              vytvoreno: new Date('2026-10-01T12:00:00.000Z'),
              zobrazeni: 'karta',
              tridy: ['dod'],
              terminy: ['2026-12-09'],
              duvod: 'doloženo',
              konec_platnosti: new Date('2026-12-12T00:00:00.000Z'),
              souhrn: 'Škola pořádá den otevřených dveří 9. 12. 2026.',
              terminy_akce: [{ datum: '2026-12-09', cas: null, akce: 'dod' }],
            },
          ],
          rowCount: 1,
        };
      }
      if (/n\.zobrazeni = 'seznam'/.test(sql)) {
        return {
          rows: [
            {
              redizo: '600001111',
              id: '00000000-0000-4000-8000-000000000002',
              identita: 'https://skola.cz/vylet',
              titulek: 'Výlet primy',
              url: 'https://skola.cz/vylet',
              publikovano: new Date('2026-10-02T10:00:00.000Z'),
              vytvoreno: new Date('2026-10-02T12:00:00.000Z'),
              zobrazeni: 'seznam',
              tridy: [],
              terminy: [],
              duvod: null,
              konec_platnosti: null,
              souhrn: null,
              terminy_akce: null,
            },
          ],
          rowCount: 1,
        };
      }
      if (/from skola_feed/.test(sql)) {
        return {
          rows: [
            {
              redizo: '600001111',
              feed_url: 'https://skola.cz/feed/',
              naposledy_ok: new Date('2026-10-03T04:10:00.000Z'),
              chyby_v_rade: 0,
              typ: 'rss',
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    },
    release() {},
  };
  nastavPoolProTesty({ connect: async () => klient, query: klient.query });

  const snimek = await nactiKyblikSkolnichNovinekZDb('1', new Date('2026-11-01T10:00:00.000Z'));
  assert.equal(dotazy.length, 4);
  const dotazPrijimacky = dotazy.find((d) => /n\.zobrazeni <> 'seznam'/.test(d.sql));
  assert.equal(dotazPrijimacky.params[0], '1');
  assert.deepEqual(dotazPrijimacky.params[2], ['00000000-0000-4000-8000-000000000099']);

  // Ověření serializovatelnosti pro Next.js unstable_cache
  const poJson = JSON.parse(JSON.stringify(snimek));
  const pred = sestavNovinkySkolyZKybliku(poJson, '600001111', new Date('2026-11-01T10:00:00.000Z'));
  assert.equal(pred.polozky.length, 1);
  assert.equal(pred.polozky[0].zobrazeni, 'karta');
  assert.match(pred.polozky[0].souhrn, /9\. 12\. 2026/);
  assert.equal(pred.zeZivota.length, 1);
  assert.equal(pred.zdrojUrl, 'https://skola.cz/feed/');

  // Pravidlo 2: živé vyhodnocení nad stejným zacachovaným snímkem po proběhlém termínu a po konec_platnosti
  const poTerminu = sestavNovinkySkolyZKybliku(poJson, '600001111', new Date('2026-12-10T08:00:00.000Z'));
  assert.equal(poTerminu.polozky.length, 1);
  assert.equal(poTerminu.polozky[0].zobrazeni, 'odkaz');
  assert.equal(poTerminu.polozky[0].souhrn, null);

  const poPlatnosti = sestavNovinkySkolyZKybliku(poJson, '600001111', new Date('2026-12-13T08:00:00.000Z'));
  assert.equal(poPlatnosti.polozky.length, 0);
  assert.equal(poPlatnosti.zeZivota.length, 1);

  // Škola bez dat v kyblíku dostane prázdný výsledek bez dotazu na DB
  const jina = sestavNovinkySkolyZKybliku(poJson, '600009991', new Date('2026-11-01T10:00:00.000Z'));
  assert.deepEqual(jina, {
    polozky: [],
    zeZivota: [],
    zdrojOverenAt: null,
    zdrojUrl: null,
    zdrojVypadek: false,
    zVypisu: false,
  });

  // Fail-closed: výpadek DB se nesmí spolknout
  nastavPoolProTesty({
    connect: async () => ({ query: async () => { throw new Error('HTTP 402 quota'); }, release() {} }),
    query: async () => { throw new Error('HTTP 402 quota'); },
  });
  await assert.rejects(() => nactiKyblikSkolnichNovinekZDb('1'), /402/);
});

test('sestavNovinkySkolyZKybliku respektuje přepínače školy, položky i třídy', () => {
  const zaklad = {
    prepinace: [
      ['skola:600002221', false],
      ['trida:dod', false],
    ],
    feedy: {
      '600001111': {
        redizo: '600001111',
        feed_url: 'https://skola.cz/aktuality',
        naposledy_ok: '2026-11-01T04:10:00.000Z',
        chyby_v_rade: 2,
        typ: 'html',
      },
    },
    kPrijimackam: {
      '600001111': [
        {
          redizo: '600001111',
          id: 'n1',
          identita: 'https://skola.cz/aktuality#0123456789abcdef',
          titulek: 'Den otevřených dveří',
          url: 'https://skola.cz/aktuality',
          publikovano: '2026-10-10T00:00:00.000Z',
          vytvoreno: '2026-10-10T00:00:00.000Z',
          zobrazeni: 'karta',
          tridy: ['dod'],
          terminy: ['2026-12-09'],
          duvod: null,
          konec_platnosti: null,
          souhrn: 'Nemá projít kvůli vypnuté třídě i výpisu.',
          terminy_akce: [{ datum: '2026-12-09' }],
        },
      ],
      '600002221': [
        {
          redizo: '600002221',
          id: 'n2',
          identita: 'https://skola2.cz/a',
          titulek: 'Skrytá škola',
          url: 'https://skola2.cz/a',
          publikovano: '2026-10-10T00:00:00.000Z',
          vytvoreno: '2026-10-10T00:00:00.000Z',
          zobrazeni: 'karta',
          tridy: ['prihlaska'],
          terminy: [],
          duvod: null,
          konec_platnosti: null,
          souhrn: null,
          terminy_akce: null,
        },
      ],
    },
    zivot: {},
  };

  const vypnuta = sestavNovinkySkolyZKybliku(zaklad, '600002221', new Date('2026-11-01T10:00:00.000Z'));
  assert.equal(vypnuta.polozky.length, 0);

  const vypis = sestavNovinkySkolyZKybliku(zaklad, '600001111', new Date('2026-11-01T10:00:00.000Z'));
  assert.equal(vypis.zVypisu, true);
  assert.equal(vypis.zdrojVypadek, true);
  assert.equal(vypis.polozky[0].zobrazeni, 'odkaz');
  assert.equal(vypis.polozky[0].souhrn, null);
});

test('vytvorChranenyKyblik: singleflight, null bez DB a 30s fail-closed jistič při výpadku', async () => {
  let ted = 1_000_000;
  let dbNastavena = false;
  let volani = 0;
  let rezim = 'ok';
  let uvolni;

  const kyblik = vytvorChranenyKyblik({
    jeDbNastavena: () => dbNastavena,
    hodiny: () => ted,
    nacti: () => {
      volani++;
      if (rezim === 'cekej') {
        return new Promise((resolve) => {
          uvolni = resolve;
        });
      }
      if (rezim === 'chyba') return Promise.reject(new Error('Neon 402'));
      return Promise.resolve({ ok: volani });
    },
  });

  // Bez DB vrací null bez dotazu
  assert.equal(await kyblik.cti(), null);
  assert.equal(volani, 0);

  // Singleflight: 3 souběžná volání vyvolají jediný dotaz
  dbNastavena = true;
  rezim = 'cekej';
  const s1 = kyblik.cti();
  const s2 = kyblik.cti();
  const s3 = kyblik.cti();
  assert.equal(volani, 1);
  uvolni({ ok: 1 });
  assert.deepEqual(await Promise.all([s1, s2, s3]), [{ ok: 1 }, { ok: 1 }, { ok: 1 }]);

  // Výpadek otevře fail-closed jistič: další volání do 30 s dál vyhazují chybu bez volání DB
  rezim = 'chyba';
  await assert.rejects(() => kyblik.cti(), /Neon 402/);
  assert.equal(volani, 2);

  ted += 5_000;
  await assert.rejects(() => kyblik.cti(), /jistič/);
  assert.equal(volani, 2);

  // Po uplynutí JISTIC_CHYBY_NOVINEK_MS zkusí znovu a obnoví se
  ted += JISTIC_CHYBY_NOVINEK_MS;
  rezim = 'ok';
  assert.deepEqual(await kyblik.cti(), { ok: 3 });
  assert.equal(volani, 3);

  // resetuj() zavře jistič okamžitě (např. při ruční invalidaci z adminu)
  rezim = 'chyba';
  await assert.rejects(() => kyblik.cti(), /Neon 402/);
  kyblik.resetuj();
  rezim = 'ok';
  assert.deepEqual(await kyblik.cti(), { ok: 5 });
});

test('propojení tras a cache zachovává kontrakt F6/P4 (12h kyblíky, 60s CDN, okamžitý revalidateTag)', () => {
  const api = cti('src/app/api/skoly/[redizo]/novinky/route.ts');
  assert.match(api, /novinkySkolyVerejne/);
  assert.match(api, /s-maxage=60, stale-while-revalidate=0/);
  assert.match(api, /const BEZ_CACHE = 'no-store'/);

  const adminAkce = cti('src/app/admin/skolni-novinky/akce/route.ts');
  assert.match(adminAkce, /obnovSkolniNovinky\(redizo\)/);

  const revalidace = cti('src/app/api/skoly/novinky/revalidace/route.ts');
  assert.match(revalidace, /jeTokenPlatny\(/);
  assert.match(revalidace, /process\.env\.CRON_SECRET/);
  assert.match(revalidace, /obnovVsechnySkolniNovinky\(\)/);

  const verejne = cti('src/lib/skolni-novinky-verejne.ts');
  assert.match(verejne, /PLATNOST_CACHE_NOVINEK_S = 43200/);
  assert.match(verejne, /revalidateTag\([^)]*\{\s*expire:\s*0\s*\}/);
});

test('snimekPotrebujeDoplnit: zaplněný seznam s vypršelou položkou vyžaduje čtení z DB', () => {
  const radek = (i, konec) => ({
    redizo: '600001111', id: `n${i}`, identita: `i${i}`, titulek: `t${i}`, url: 'https://skola.cz/',
    publikovano: '2026-10-10T00:00:00.000Z', vytvoreno: '2026-10-10T00:00:00.000Z',
    zobrazeni: 'seznam', tridy: [], terminy: [], duvod: null, konec_platnosti: konec,
    souhrn: null, terminy_akce: null,
  });
  const ted = new Date('2026-11-01T10:00:00.000Z');
  const sestav = (pocet, konecPrvni) => ({
    prepinace: [], feedy: {}, kPrijimackam: {},
    zivot: { '600001111': Array.from({ length: pocet }, (_, i) => radek(i, i === 0 ? konecPrvni : null)) },
  });
  // 6 zpráv ze života (limit), první vypršela: snímek nestačí
  assert.equal(snimekPotrebujeDoplnit(sestav(6, '2026-10-30T00:00:00.000Z'), '600001111', ted), true);
  // nic nevypršelo
  assert.equal(snimekPotrebujeDoplnit(sestav(6, '2026-12-01T00:00:00.000Z'), '600001111', ted), false);
  // pod limitem: za limitem nic nebylo, náhrada by se nenašla
  assert.equal(snimekPotrebujeDoplnit(sestav(5, '2026-10-30T00:00:00.000Z'), '600001111', ted), false);
});

test('zneplatniCacheNovinek volá revalidační trasu s tokenem a bez tajemství jen varuje', async () => {
  const { zneplatniCacheNovinek } = await import('../scripts/skolni-novinky-zapis.mjs');
  const volani = [];
  const fetchFn = async (url, init) => {
    volani.push({ url, init });
    return { ok: true, status: 200 };
  };
  const varovani = [];
  const puvodni = console.warn;
  console.warn = (...a) => varovani.push(a.join(' '));
  try {
    assert.equal(await zneplatniCacheNovinek({}, fetchFn), false);
    assert.equal(volani.length, 0);
    assert.equal(await zneplatniCacheNovinek({ CRON_SECRET: 'x', SITE_URL_REVALIDACE: 'https://t.example/' }, fetchFn), true);
    assert.equal(volani[0].url, 'https://t.example/api/skoly/novinky/revalidace');
    assert.equal(volani[0].init.method, 'POST');
    assert.equal(volani[0].init.headers.authorization, 'Bearer x');
    assert.equal(await zneplatniCacheNovinek({ CRON_SECRET: 'x' }, async () => ({ ok: false, status: 500 })), false);
    assert.equal(
      await zneplatniCacheNovinek({ CRON_SECRET: 'x' }, async () => {
        throw new Error('síť');
      }),
      false,
    );
  } finally {
    console.warn = puvodni;
  }
  assert.equal(varovani.length, 3);
});
