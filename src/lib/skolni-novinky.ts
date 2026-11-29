// ============================================================================
// Čtení školních novinek pro web.
//
// Návrh: docs/skolske-novinky-rss-2027.md, oddíly 3.4, 3.6 a 3.7.
//
// Tři pravidla, která tenhle modul vynucuje a na kterých stojí, co čtenář uvidí:
//
//  1. **Výpadek databáze není „škola nemá novinky".** Chyba čtení se propaguje
//     ven jako chyba; volající vrátí chybový stav a blok se nezobrazí. Nikdy se
//     nevrací prázdný seznam jako by šlo o zjištěný fakt.
//  2. **Proběhlý termín není pozvánka.** Platnost se počítá k času dotazu, ne
//     k času sklizně: karta zvýrazní jen budoucí termíny a po `konec_platnosti`
//     položka klesne mezi běžné novinky.
//  3. **Přepínač platí při čtení.** Skrytá položka, vypnutý zdroj nebo vypnuté
//     zvýrazňování třídy se musí projevit i na tom, co už v databázi leží –
//     zastavení sklízeče samo o sobě chybnou kartu neskryje.
// ============================================================================

import { dotaz, jeDbNastavena } from './novinky-db.ts';

/**
 * Co publikační rozhodnutí sklízeče o položce řeklo.
 *
 * `karta_terminu` je historická hodnota: do 20. 9. 2026 znamenala kartu, která
 * čtenáři tvrdila datum akce. Datum se už nezobrazuje, takže se při čtení
 * překládá na `karta`. V databázi zůstane, dokud položku nepřepočítá další
 * sklizeň (změna `verze_pravidel` přepočet vyvolá).
 */
export type Zobrazeni = 'karta_terminu' | 'karta' | 'odkaz' | 'seznam';

export interface SkolniNovinka {
  id: string;
  titulek: string;
  url: string;
  publikovano: string | null;
  /**
   * Kdy jsme položku poprvé viděli ve feedu.
   *
   * Není to datum vydání a nesmí ho zastupovat v řazení ani v platnosti. Slouží
   * jedinému účelu: u zprávy bez použitelného data vydání (feed ho neuvedl nebo
   * uvedl datum v budoucnosti) je to jediné, co o jejím stáří pravdivě víme –
   * vyšla někdy mezi předchozí a touhle sklizní.
   */
  objevenoAt: string | null;
  zobrazeni: Zobrazeni;
  tridy: string[];
  duvod: string | null;
  /**
   * Věta s termíny akce, složená sklízečem ze šablony („Škola pořádá dny
   * otevřených dveří 9. 12. 2026 a 7. 1. 2027.").
   *
   * Je naše, ne školy: model odpověděl jen na to, co které datum v článku
   * znamená, a větu z toho složil kód (`scripts/novinky_jev.py`). Proto ji jde
   * zobrazit vedle odkazu, aniž by se přebíral text cizího článku.
   *
   * Co **neříká**: že akce je jediná, ani že se nezměnila. Vyjmenovává data,
   * která škola k té akci uvedla, a zobrazuje se, dokud je aspoň jedno z nich
   * v budoucnu – u série dnů otevřených dveří tedy může jmenovat i termín,
   * který už proběhl. Podrobnosti jsou v článku, na který karta odkazuje.
   */
  souhrn: string | null;
}

export interface NovinkySkoly {
  /** Zprávy k přijímacímu řízení: karty a odkazy. Patří na prominentní místo. */
  polozky: SkolniNovinka[];
  /**
   * Zprávy, které s přijímacím řízením nesouvisejí (výlet primy, olympiáda).
   *
   * Dokreslují, čím škola žije, a proto se nezahazují; nesmí ale konkurovat
   * termínu dne otevřených dveří ani kritériím přijetí. Vedou se odděleně,
   * aby je stránka mohla dát jinam než zprávy k přijímačkám.
   */
  zeZivota: SkolniNovinka[];
  /** Kdy se naposled podařilo přečíst feed školy – ne kdy se zobrazuje stránka. */
  zdrojOverenAt: string | null;
  zdrojUrl: string | null;
  /** Zdroj neodpovídá, ale uložené položky platí dál (oddíl 3.2). */
  zdrojVypadek: boolean;
  /**
   * Zprávy jsou přečtené z výpisu aktualit, ne z kanálu novinek. Blok to musí
   * říct i s výhradou, že titulky a data mohou být přečtené chybně
   * (docs/slovnik-pojmu.md, „výpis aktualit“).
   */
  zVypisu: boolean;
}

/** Kolik položek k přijímacímu řízení se vejde do bloku na stránce školy. */
const POCET_POLOZEK = 5;
/** Kolik zpráv ze života školy se vypíše v rubrice na konci stránky. */
const POCET_ZE_ZIVOTA = 6;
/**
 * Z kolika posledních položek se těch pět vybírá.
 *
 * Řazení podle data samo o sobě nestačí: pozvánka na den otevřených dveří je
 * často starší než běžné zprávy ze života školy, takže ji pět novějších
 * článků vytlačí ze stránky – a právě ta je to, kvůli čemu rodina na stránku
 * přišla. Okno je proto širší a výběr z něj dává přednost důležitým zprávám
 * k přijímačkám (viz `serad`).
 */
const OKNO_POLOZEK = 30;
/**
 * Rezerva řádků za limitem, kterou si 12h snímek kyblíku ukládá navíc.
 *
 * Snímek se plní k jednomu okamžiku, ale čte se dalších až 12 hodin. Když
 * mezitím vyprší `konec_platnosti` některého řádku ze zaplněného seznamu,
 * nahradí ho první platný řádek z rezervy. Čtení tak nikdy nemusí obcházet
 * cache a jistič a jít pro jedinou školu přímo do databáze. Kdyby za 12 hodin
 * vypršelo víc řádků, než je rezerva, ukáže blok o to méně položek, dokud se
 * kyblík nepřenačte (nejpozději do 12 h); databáze se kvůli tomu nebudí.
 */
export const REZERVA_POLOZEK = 10;
export const REZERVA_ZE_ZIVOTA = 6;

export interface RadekNovinky {
  id: string;
  identita?: string;
  titulek: string;
  url: string;
  publikovano: Date | string | null;
  zobrazeni: string;
  tridy: unknown;
  terminy: unknown;
  duvod: string | null;
  konec_platnosti: Date | string | null;
  vytvoreno: Date | string | null;
  souhrn: string | null;
  terminy_akce: unknown;
}

function naIso(v: Date | string | null): string | null {
  if (!v) return null;
  return v instanceof Date ? v.toISOString() : new Date(v).toISOString();
}

function naPole(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === 'string') {
    try {
      const p = JSON.parse(v);
      return Array.isArray(p) ? p.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Data z termínů rozboru. Řádek nese objekty `{datum, cas, akce}`, ne řetězce,
 * takže `naPole` by z nich udělala `"[object Object]"` a porovnání s dneškem
 * by tiše nikdy neplatilo.
 */
function dataAkce(v: unknown): string[] {
  const pole = typeof v === 'string' ? JSON.parse(v || '[]') : v;
  if (!Array.isArray(pole)) return [];
  return pole
    .map((t) => (t && typeof t === 'object' ? (t as { datum?: unknown }).datum : null))
    .filter((d): d is string => typeof d === 'string');
}

/**
 * Třídy zpráv, které patří k jednomu cyklu přijímacího řízení: výsledky, vyhlášení kol a kritéria (#451).
 */
const TRIDY_CYKLU = new Set(['vysledky_prijm', 'prijimaci_rizeni', 'kriteria']);

/**
 * Poslední den cyklu přijímacího řízení, ke kterému zpráva vydaná `vydano` (ISO datum) patří.
 *
 * Cyklus pro účel karty končí 31. 8. (rozhodnutí vlastníka 9. 10. 2026, #451): poslední kola
 * proběhnou v létě a od září školy zveřejňují informace k dalšímu ročníku. Zpráva vydaná od ledna
 * do srpna tedy patří k cyklu, který končí 31. 8. téhož roku, zpráva vydaná od září k cyklu
 * končícímu 31. 8. následujícího roku. Rok se bere z data vydání, ne napevno.
 */
export function konecCyklu(vydano: string): string {
  const rok = Number(vydano.slice(0, 4));
  const mesic = Number(vydano.slice(5, 7));
  return `${mesic >= 9 ? rok + 1 : rok}-08-31`;
}

/** Přepínače jako mapa klíč → hodnota; klíč `trida:dod` vypíná zvýrazňování třídy. */
export async function nactiPrepinace(): Promise<Map<string, unknown>> {
  const { rows } = await dotaz<{ klic: string; hodnota: unknown }>(
    `select klic, hodnota from skola_prepinac`,
  );
  return new Map(rows.map((r) => [r.klic, r.hodnota]));
}

export function jeVypnuto(prepinace: Map<string, unknown>, klic: string): boolean {
  const h = prepinace.get(klic);
  if (h === undefined) return false;
  if (typeof h === 'boolean') return !h;
  if (h && typeof h === 'object' && 'zapnuto' in h) return !(h as { zapnuto: unknown }).zapnuto;
  return false;
}

/** Typy zdroje `skola_feed.typ`, které nejsou kanál novinek, ale výpis aktualit. */
export const TYPY_VYPISU = new Set(['html', 'tinyfish']);
/**
 * Zprávy z výpisu aktualit na stránce školy. Zapnuto 1. 10. 2026 rozhodnutím
 * zadavatele; vypínač zůstává pro případ, že se čtečka ukáže jako nespolehlivá.
 */
const ZOBRAZIT_VYPISY = true;

/** Společný výběr sloupců pro oba dotazy, aby se nemohly rozejít. */
export const SLOUPCE = `select n.id, n.identita, n.titulek, n.url, n.publikovano, n.vytvoreno, n.zobrazeni,
         n.tridy, n.terminy, n.duvod, n.konec_platnosti,
         r.souhrn, r.terminy as terminy_akce
    from skola_novinka n
    left join skola_novinka_rozbor r on r.novinka_id = n.id`;

/**
 * Řádek na položku pro web. `null` znamená „položka je vypnutá přepínačem".
 *
 * Datum objevení se posílá jen tehdy, když se nedá říct, kdy zpráva vyšla:
 * jinak by stránka měla dvě data a čtenář by nevěděl, které platí.
 */
export function naPolozku(
  r: RadekNovinky,
  prepinace: Map<string, unknown>,
  dnes: string,
): SkolniNovinka | null {
  if (jeVypnuto(prepinace, `polozka:${r.id}`)) return null;
  const tridy = naPole(r.tridy);
  // Termíny **ven nejdou**: karta o datu netvrdí nic (rozhodnutí 20. 9. 2026,
  // `rozhodni_publikaci` v scripts/novinky_klasifikace.py). Čtou se jen proto,
  // aby pozvánka na proběhlou akci přestala být zvýrazněná. Budoucnost se
  // počítá k času dotazu: sklízeč běží dvakrát denně, takže „budoucí při
  // sklizni" nestačí – včerejší termín by zůstal pozvánkou.
  const terminy = naPole(r.terminy);
  const jesteBude = terminy.some((t) => t >= dnes);
  let zobrazeni = r.zobrazeni as Zobrazeni;
  // Položka uložená starými pravidly: karta s termínem je dnes prostě karta.
  if (zobrazeni === 'karta_terminu') zobrazeni = 'karta';
  // Pozvánka na akci, jejíž termín jsme přečetli a už proběhl, zvýrazněná
  // nezůstane. Zpráva, u které jsme žádný termín nepřečetli, kartou zůstává:
  // termín v ní být může, jen my ho neumíme vyluštit.
  if (zobrazeni === 'karta' && terminy.length > 0 && !jesteBude) zobrazeni = 'odkaz';
  if (tridy.some((t) => jeVypnuto(prepinace, `trida:${t}`))) {
    zobrazeni = zobrazeni === 'seznam' ? 'seznam' : 'odkaz';
  }
  // Věta s termíny je uložená z doby sklizně, čte se ale dnes. Platí, dokud je
  // aspoň jedno z jmenovaných dat v budoucnu; jinak by karta zvala na akci,
  // která proběhla. Stejná podmínka, jaká větu pustila na svět
  // (`vyber_terminy_akce` v scripts/novinky_klasifikace.py), jen o den později.
  const terminyAkce = dataAkce(r.terminy_akce);
  const souhrnPlati = r.souhrn != null && terminyAkce.some((t) => t >= dnes);
  if (zobrazeni === 'karta' && terminyAkce.length > 0 && !souhrnPlati) zobrazeni = 'odkaz';
  // Zpráva o přijímacím řízení z cyklu, který už skončil, není aktuální zprávou k přijímačkám
  // (#451): výsledky kol z léta by v říjnu působily jako novinka k příštímu ročníku. Karta klesne
  // na odkaz v „Dalších zprávách k přijímačkám“, kde zůstane do konce své platnosti. Platí při
  // čtení, takže i pro položky uložené dřív. Karta s termínem, který teprve bude, zůstává, a stejně tak
  // zpráva, která má i jinou třídu (přijímačky nanečisto, talentové zkoušky…): ta už zve k příštímu cyklu.
  const vydano = naIso(r.publikovano) ?? naIso(r.vytvoreno);
  if (
    zobrazeni === 'karta' && vydano && !jesteBude && !souhrnPlati
    && tridy.length > 0 && tridy.every((t) => TRIDY_CYKLU.has(t)) && dnes > konecCyklu(vydano)
  ) {
    zobrazeni = 'odkaz';
  }
  const publikovano = naIso(r.publikovano);
  return {
    id: r.id,
    titulek: r.titulek,
    url: r.url,
    publikovano,
    objevenoAt: publikovano ? null : naIso(r.vytvoreno),
    zobrazeni,
    tridy,
    duvod: r.duvod,
    // Věta patří ke zvýrazněné kartě. U neutrálního odkazu by tvrdila víc,
    // než kolik jsme si o položce jistí.
    souhrn: zobrazeni === 'karta' && souhrnPlati ? r.souhrn : null,
  };
}

/**
 * Důležité zprávy napřed, zbytek v pořadí podle data.
 *
 * Obojí si uvnitř drží původní pořadí (dotaz vrací od nejnovější), takže mezi
 * kartami ani mezi ostatními zprávami se nic nepřeskupuje – mění se jen to,
 * která skupina má přednost, když se do bloku všechno nevejde. Důvod je
 * naměřený: u školy 600011801 přebilo pozvánku na den otevřených dveří pět
 * novějších zpráv ze života školy včetně nabídky práce pro dojiče.
 */
function serad(polozky: SkolniNovinka[]): SkolniNovinka[] {
  const dulezite = polozky.filter((p) => p.zobrazeni === 'karta');
  const ostatni = polozky.filter((p) => p.zobrazeni !== 'karta');
  return [...dulezite, ...ostatni];
}

/** Počet kyblíků podle poslední číslice REDIZO (udrží každý záznam Data Cache bezpečně pod 2 MB). */
export const POCET_KYBLIKU_NOVINEK = 10;

/** Jak dlouho po výpadku DB jistič fail-closed odmítá opakované pokusy na téže instanci (30 s). */
export const JISTIC_CHYBY_NOVINEK_MS = 30_000;

/** Určí kyblík (`'0'` až `'9'`) z poslední číslice REDIZO. */
export function kyblikSkolnichNovinek(redizo: string): string {
  const znak = redizo.slice(-1);
  return znak >= '0' && znak <= '9' ? znak : '0';
}

export interface RadekFeedKybliku {
  redizo: string;
  feed_url: string;
  naposledy_ok: string | null;
  chyby_v_rade: number;
  typ: string | null;
}

export interface RadekNovinkyKybliku extends Omit<RadekNovinky, 'publikovano' | 'konec_platnosti' | 'vytvoreno'> {
  redizo: string;
  publikovano: string | null;
  konec_platnosti: string | null;
  vytvoreno: string | null;
}

/**
 * JSON-serializovatelný snímek jednoho kyblíku školních novinek pro `unstable_cache`.
 *
 * Ukládá surové řádky včetně `konec_platnosti`, `terminy` a `terminy_akce`, aby se
 * platnost pozvánek a konec cyklu přepočítávaly živě k času dotazu (`ted`) v JS bez
 * dalšího dotazu do databáze.
 */
export interface SnimekKyblikuSkolnichNovinek {
  prepinace: [string, unknown][];
  feedy: Record<string, RadekFeedKybliku>;
  kPrijimackam: Record<string, RadekNovinkyKybliku[]>;
  zivot: Record<string, RadekNovinkyKybliku[]>;
}

interface FeedSkoly {
  feed_url: string;
  naposledy_ok: Date | string | null;
  chyby_v_rade: number;
  typ?: string | null;
}

function prazdneNovinky(): NovinkySkoly {
  return { polozky: [], zeZivota: [], zdrojOverenAt: null, zdrojUrl: null, zdrojVypadek: false, zVypisu: false };
}

function skrytaIdZPrepinacu(prepinace: Map<string, unknown>): string[] {
  return [...prepinace.keys()]
    .filter((k) => k.startsWith('polozka:') && jeVypnuto(prepinace, k))
    .map((k) => k.slice('polozka:'.length))
    .filter((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));
}

function sestavVysledekSkoly(vstupy: {
  prepinace: Map<string, unknown>;
  feed: FeedSkoly | undefined;
  kPrijimackam: RadekNovinky[];
  zivot: RadekNovinky[];
  ted: Date;
  filtrujKonecPlatnosti?: boolean;
}): NovinkySkoly {
  const { prepinace, feed: f, kPrijimackam, zivot, ted, filtrujKonecPlatnosti = false } = vstupy;
  // Zprávy přečtené z výpisu aktualit (ne z kanálu novinek): čtečka bere titulek
  // a datum ze šablony webu a chybovost je změřená jen na vzorku
  // (docs/sonda-mimo-rss-2026.md). Vypnutím se škola chová jako škola bez zdroje.
  if (f?.typ && TYPY_VYPISU.has(f.typ) && !ZOBRAZIT_VYPISY) {
    return prazdneNovinky();
  }

  const zVypisu = Boolean(f?.typ && TYPY_VYPISU.has(f.typ));
  // Rozbor u položky výpisu bez vlastního článku se nepoužije: položka vede na
  // výpis sám a rozbor z něj mohl vzít termín jiné akce (stalo se u jedné karty
  // před opravou sklízeče). Zahodí se celý ještě před rozhodnutím o kartě, ne
  // jen věta. Takovou položku pozná identita „adresa výpisu#otisk titulku“
  // (scripts/sklizec-novinek.py, precti_zdroj_vypisu), ne adresa: ta se může
  // od adresy zdroje lišit přesměrováním. Položky s článkem rozbor mají.
  // Uložená rozhodnutí z dřívějšího rozboru (třídy, zobrazení, konec platnosti)
  // se tu nepřepočítávají: 1. 10. 2026 měla rozbor jediná taková položka a ta
  // je prošlá, takže ji skrývá filtr platnosti. Sklízeč nové rozbory nedělá.
  const bezRozboru = (r: RadekNovinky): RadekNovinky =>
    zVypisu && /#[0-9a-f]{16}$/.test(r.identita ?? '') ? { ...r, souhrn: null, terminy_akce: null } : r;

  const tedMs = ted.getTime();
  const platny = (r: RadekNovinky) =>
    !filtrujKonecPlatnosti || r.konec_platnosti == null || new Date(r.konec_platnosti).getTime() > tedMs;

  const dnes = ted.toISOString().slice(0, 10);
  const prevod = (r: RadekNovinky) => naPolozku(bezRozboru(r), prepinace, dnes);
  // Ze snímku s rezervou se po filtru platnosti bere stejný počet řádků, jaký
  // vrací přímý dotaz (`limit` v SQL), aby obě cesty daly stejný výsledek.
  const vyber = (radky: RadekNovinky[], limit: number) =>
    filtrujKonecPlatnosti ? radky.filter(platny).slice(0, limit) : radky;
  const polozky = vyber(kPrijimackam, OKNO_POLOZEK).map(prevod).filter((p): p is SkolniNovinka => p !== null);
  const zeZivota = vyber(zivot, POCET_ZE_ZIVOTA).map(prevod).filter((p): p is SkolniNovinka => p !== null);

  return {
    polozky: serad(polozky).slice(0, POCET_POLOZEK),
    zeZivota,
    zdrojOverenAt: naIso(f?.naposledy_ok ?? null),
    zdrojUrl: f?.feed_url ?? null,
    zdrojVypadek: (f?.chyby_v_rade ?? 0) > 0,
    zVypisu,
  };
}

/**
 * Novinky jedné školy k danému okamžiku (přímé čtení z DB, bez Next.js cache).
 *
 * Vrací `null`, když databáze není nakonfigurovaná – to je jiný **stav** než
 * výpadek (ten skončí výjimkou), ale pro web má stejný důsledek: blok se
 * nerenderuje. Rozlišení je pro dohled, ne pro čtenáře.
 */
export async function novinkySkoly(
  redizo: string,
  ted: Date = new Date(),
): Promise<NovinkySkoly | null> {
  if (!jeDbNastavena()) return null;

  const prepinace = await nactiPrepinace();
  if (jeVypnuto(prepinace, `skola:${redizo}`)) {
    return prazdneNovinky();
  }
  // Skryté položky musí vypadnout už před SQL LIMIT. Jinak šest čerstvých
  // spamů zaplní celé okno a starší legitimní zprávy se nikdy nedostanou ven.
  const skryteId = skrytaIdZPrepinacu(prepinace);

  // Dva dotazy, ne jeden: zprávy ze života školy jsou v datech drtivá většina
  // (4 108 z 4 554 uložených položek k 20. 9. 2026). Jedno společné okno by u
  // sdílné školy vyplnily ony a zpráva k přijímačkám by se do bloku nedostala –
  // přesně ta chyba, kterou už jednou způsobil `limit 5` podle data.
  const kPrijimackam = await dotaz<RadekNovinky>(
    `${SLOUPCE}
      where redizo = $1
        and zneplatneno is null
        and not (n.id = any($4::uuid[]))
        and zobrazeni <> 'seznam'
        and (konec_platnosti is null or konec_platnosti > $2)
      order by n.publikovano desc nulls last, n.vytvoreno desc
      limit $3`,
    [redizo, ted.toISOString(), OKNO_POLOZEK, skryteId],
  );
  const zivot = await dotaz<RadekNovinky>(
    `${SLOUPCE}
      where redizo = $1
        and zneplatneno is null
        and not (n.id = any($4::uuid[]))
        and zobrazeni = 'seznam'
        and (konec_platnosti is null or konec_platnosti > $2)
      order by n.publikovano desc nulls last, n.vytvoreno desc
      limit $3`,
    [redizo, ted.toISOString(), POCET_ZE_ZIVOTA, skryteId],
  );

  const feed = await dotaz<FeedSkoly>(
    `select feed_url, naposledy_ok, chyby_v_rade, typ from skola_feed where redizo = $1`,
    [redizo],
  );

  return sestavVysledekSkoly({
    prepinace,
    feed: feed.rows[0],
    kPrijimackam: kPrijimackam.rows,
    zivot: zivot.rows,
    ted,
  });
}

function normalizujRadekKybliku(r: RadekNovinky & { redizo: string }): RadekNovinkyKybliku {
  return {
    ...r,
    publikovano: naIso(r.publikovano),
    konec_platnosti: naIso(r.konec_platnosti),
    vytvoreno: naIso(r.vytvoreno),
  };
}

function seskupPodleRedizo(radky: (RadekNovinky & { redizo: string })[]): Record<string, RadekNovinkyKybliku[]> {
  const mapa: Record<string, RadekNovinkyKybliku[]> = {};
  for (const r of radky) {
    const klic = r.redizo;
    if (!mapa[klic]) mapa[klic] = [];
    mapa[klic].push(normalizujRadekKybliku(r));
  }
  return mapa;
}

/**
 * Načte celý jeden kyblík (`right(redizo, 1) = kyblik`) školních novinek v jednom
 * dávkovém běhu pro uložení do Next.js Data Cache. Výpadek DB se nepolyká (fail-closed).
 */
export async function nactiKyblikSkolnichNovinekZDb(
  kyblik: string,
  ted: Date = new Date(),
): Promise<SnimekKyblikuSkolnichNovinek> {
  // Souběh s invalidací (#617, N4): admin může změnit přepínač a zavolat revalidateTag,
  // zatímco toto plnění běží se starými přepínači; uložený snímek by pak platil 12 h.
  // Proto se přepínače na konci plnění přečtou znovu a při změně se plnění zopakuje.
  // Snímek tak odráží každou změnu zapsanou před koncem plnění; zbývá jen okno mezi
  // posledním čtením a zápisem do Data Cache (milisekundy).
  let prepinace = await nactiPrepinace();
  for (let pokus = 1; ; pokus++) {
    const snimek = await nactiKyblikSPrepinaci(kyblik, prepinace, ted);
    const poPlneni = await nactiPrepinace();
    if (stejnePrepinace(prepinace, poPlneni) || pokus >= MAX_POKUSU_PLNENI_KYBLIKU) return snimek;
    prepinace = poPlneni;
  }
}

/** Kolikrát nejvýš se plnění kyblíku zopakuje, když se během něj změní přepínače. */
export const MAX_POKUSU_PLNENI_KYBLIKU = 3;

function stejnePrepinace(a: Map<string, unknown>, b: Map<string, unknown>): boolean {
  if (a.size !== b.size) return false;
  for (const [klic, hodnota] of a) {
    if (!b.has(klic) || JSON.stringify(b.get(klic)) !== JSON.stringify(hodnota)) return false;
  }
  return true;
}

async function nactiKyblikSPrepinaci(
  kyblik: string,
  prepinace: Map<string, unknown>,
  ted: Date,
): Promise<SnimekKyblikuSkolnichNovinek> {
  const skryteId = skrytaIdZPrepinacu(prepinace);
  const isoTed = ted.toISOString();

  const dotazKybliku = (podminkaZobrazeni: string) => `
    with serazene as (
      select n.redizo, n.id, n.identita, n.titulek, n.url, n.publikovano, n.vytvoreno, n.zobrazeni,
             n.tridy, n.terminy, n.duvod, n.konec_platnosti,
             r.souhrn, r.terminy as terminy_akce,
             row_number() over (partition by n.redizo order by n.publikovano desc nulls last, n.vytvoreno desc) as rn
        from skola_novinka n
        left join skola_novinka_rozbor r on r.novinka_id = n.id
       where right(n.redizo, 1) = $1
         and n.zneplatneno is null
         and not (n.id = any($3::uuid[]))
         and ${podminkaZobrazeni}
         and (n.konec_platnosti is null or n.konec_platnosti > $2)
    )
    select redizo, id, identita, titulek, url, publikovano, vytvoreno, zobrazeni,
           tridy, terminy, duvod, konec_platnosti, souhrn, terminy_akce
      from serazene
     where rn <= $4
     order by redizo, rn`;

  const [kPrijimackam, zivot, feedy] = await Promise.all([
    dotaz<RadekNovinky & { redizo: string }>(dotazKybliku(`n.zobrazeni <> 'seznam'`), [
      kyblik,
      isoTed,
      skryteId,
      OKNO_POLOZEK + REZERVA_POLOZEK,
    ]),
    dotaz<RadekNovinky & { redizo: string }>(dotazKybliku(`n.zobrazeni = 'seznam'`), [
      kyblik,
      isoTed,
      skryteId,
      POCET_ZE_ZIVOTA + REZERVA_ZE_ZIVOTA,
    ]),
    dotaz<FeedSkoly & { redizo: string }>(
      `select redizo, feed_url, naposledy_ok, chyby_v_rade, typ from skola_feed where right(redizo, 1) = $1`,
      [kyblik],
    ),
  ]);

  const mapaFeedu: Record<string, RadekFeedKybliku> = {};
  for (const f of feedy.rows) {
    mapaFeedu[f.redizo] = {
      redizo: f.redizo,
      feed_url: f.feed_url,
      naposledy_ok: naIso(f.naposledy_ok),
      chyby_v_rade: f.chyby_v_rade,
      typ: f.typ ?? null,
    };
  }

  return {
    prepinace: [...prepinace.entries()],
    feedy: mapaFeedu,
    kPrijimackam: seskupPodleRedizo(kPrijimackam.rows),
    zivot: seskupPodleRedizo(zivot.rows),
  };
}

/**
 * Sestaví odpověď `NovinkySkoly` pro jedno `redizo` ze zacachovaného snímku kyblíku.
 * Všechny časové podmínky (`konec_platnosti`, budoucí termíny, konec cyklu) se
 * vyhodnocují k času `ted` v JS bez přístupu k databázi.
 */
export function sestavNovinkySkolyZKybliku(
  snimek: SnimekKyblikuSkolnichNovinek,
  redizo: string,
  ted: Date = new Date(),
): NovinkySkoly {
  const prepinace = new Map(snimek.prepinace);
  if (jeVypnuto(prepinace, `skola:${redizo}`)) {
    return prazdneNovinky();
  }
  return sestavVysledekSkoly({
    prepinace,
    feed: snimek.feedy[redizo],
    kPrijimackam: snimek.kPrijimackam[redizo] ?? [],
    zivot: snimek.zivot[redizo] ?? [],
    ted,
    filtrujKonecPlatnosti: true,
  });
}

/**
 * Ochrana fail-closed čtení pro jeden kyblík:
 * - bez DB vrací `null` (nenakonfigurováno),
 * - sloučí souběžná volání (singleflight),
 * - při výpadku DB otevře 30s jistič, který **dál vyhazuje chybu** (nikdy nevrací prázdný seznam).
 *
 * Stav (jistič, běžící načtení) je v paměti jedné instance serverless funkce.
 * `resetuj()` proto zavře jistič jen na instanci, která ho zavolala; ostatní
 * instance ho zavřou samy po uplynutí `jisticMs` nebo prvním úspěšném čtení.
 * Načtení, které běželo před `resetuj()`, po doběhnutí stav nemění (generace).
 */
export function vytvorChranenyKyblik<T>(nastaveni: {
  jeDbNastavena: () => boolean;
  nacti: () => Promise<T>;
  jisticMs?: number;
  hodiny?: () => number;
}): { cti: () => Promise<T | null>; resetuj: () => void } {
  const jisticMs = nastaveni.jisticMs ?? JISTIC_CHYBY_NOVINEK_MS;
  const hodiny = nastaveni.hodiny ?? Date.now;
  let bezici: Promise<T> | null = null;
  let chybaDo = 0;
  let generace = 0;

  return {
    async cti(): Promise<T | null> {
      if (!nastaveni.jeDbNastavena()) return null;
      if (hodiny() < chybaDo) {
        throw new Error('Databáze školních novinek je dočasně nedostupná (jistič).');
      }
      if (!bezici) {
        const moje = generace;
        const promise: Promise<T> = nastaveni
          .nacti()
          .then((hodnota) => {
            if (moje === generace) chybaDo = 0;
            return hodnota;
          })
          .catch((chyba) => {
            if (moje === generace) chybaDo = hodiny() + jisticMs;
            throw chyba;
          })
          .finally(() => {
            if (bezici === promise) bezici = null;
          });
        bezici = promise;
      }
      return bezici;
    },
    resetuj(): void {
      generace++;
      chybaDo = 0;
      bezici = null;
    },
  };
}
