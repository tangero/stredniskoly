import { promises as fs } from 'fs';
import path from 'path';
import { getSchoolsData, getCSIDataByRedizo, getExtractionsByRedizo, getInspisDataByRedizo, type SchoolProgram } from '@/lib/data';
import { getSouhrnNabidky, souhrnOboru, type SouhrnRocniku } from '@/lib/souhrny-kolo1';
import { type PortalZaznam } from '@/lib/portal-skol';
import { potvrzenyProfil } from '@/lib/portal-profil-verejne';
import { getWebSkoly } from '@/lib/skoly-web';
import { maturitaPoPodzimuSkoly, maturitaSkoly, type MaturitaSoubor } from '@/lib/maturita-skoly';
import { nenabiraSe } from '@/lib/dobihajici-obory';
import { getDruheKolo, type DruheKoloNabidky } from '@/lib/druhe-kolo';
import { zobrazeneObdobi, platnostObdobi } from '@/lib/stav-datovych-sad';
import { createSlug } from '@/lib/utils';
import opravyNabidky from '@/data/opravy-nabidky-skol.json';
import { nazevSZamerenim, type OpravaNabidky } from '@/lib/opravy-nabidky';
import { domovyMladeze, druhOboruBezJpz, nastavbyNedenni, nedenniNabidkySkoly, obtiznostBezJpz, type DomovMladeze } from '@/lib/obory-bez-jpz';
import { zarazeniObtiznosti, soutezicichUchazecu, nazevOboruZKlice, type ZarazeniObtiznosti } from '@/lib/obor-profil';
import {
  nazevSkupinyMaturity, proKohoObor, shrnutiMaturity, smerStupne, vzdalenostKm,
  type MaturitaPredmet, type Poloha, type ShrnutiMaturity,
} from '@/lib/skola-vyklad';
import type { CSISchoolData, InspectionExtraction } from '@/types/school';
import type { SchoolInspisData } from '@/types/inspis';
import { novejsiInspekce, type NovejsiInspekce } from '@/lib/inspekce-aktualnost';

/**
 * Data stránky školy podle docs/stranka-skoly-2027.md: obory s obtížností přijetí, maturita
 * proti skupině oborů, inspekce, profil, údaje od školy, poloha a okolí.
 * Období berou knihovny z registru stavu datových sad; maturita se ukáže až po přepnutí sady.
 */

export interface OborSkoly {
  id: string;
  href: string;
  nazev: string;
  delka: number;
  proKoho: string;
  skupina: string | null;
  kapacita: number | null;
  prihlasky: number | null;
  prijati: number | null;
  soutezici: number | null;
  /** Přijatí jinam podle vyšší priority na přihlášce; do soutěžících se nepočítají. */
  vyssiPriorita: number | null;
  /** Uchazeči, kteří nesplnili podmínky přijetí; do soutěžících se nepočítají. */
  nesplnili: number | null;
  zarazeni: ZarazeniObtiznosti | null;
  predchoziRok: number | null;
  zarazeniPredchozi: ZarazeniObtiznosti | null;
  predchozi: { prijati: number | null; soutezici: number | null } | null;
  tlak: number | null;
  cjPrijati: number | null;
  maPrijati: number | null;
  umisteniPrijatych: number | null;
  novy: boolean;
  drivejsiNazev: string | null;
  vypsano: boolean;
  /** Rejstřík obor vede jako dobíhající: škola ho dokončuje a nenabírá do něj. */
  nenabira: boolean;
  druheKolo: DruheKoloNabidky | null;
  /**
   * Nabídka bez jednotné zkoušky (issue #244, etapa 3a): druh oboru a zbylá místa po 1. kole, první údaj
   * učebního oboru. Body ani nic na nich postaveného nemá; obtížnost jen nad prahem a ne u C, E, J, P.
   */
  bezJpz: { druh: string; zbylaMista: number | null; kolo2: { kapacita: number | null; prijati: number | null } | null } | null;
}

export interface MaturitaSkoly {
  obdobi: 'jaro';
  roky: number[];
  /**
   * Celá škola v posledním roce: přihlášení, konající, úspěšní, nekonající, úspěšnost z přihlášených (`passRate`,
   * počítá CERMAT) a příznak kvality, podle kterého se ukazuje i úspěšnost z konajících (`passRateOfTakers`).
   */
  celkem: { rok: number; registered?: number; took?: number; passed?: number; absent?: number; passRate?: number; quality?: MaturitaPredmet['quality'] } | null;
  skupiny: (ShrnutiMaturity & {
    nazev: string;
    /** Průměrné výsledky podobných škol z češtiny v posledním roce, pro graf; táž veličina jako střed. */
    skoryPodobnychSkol: number[];
    /** Střed podobných škol: medián průměrných procentních skórů, tedy reference zařazení. */
    stredPodobnychSkol: number | null;
    skolVeSkupine: number | null;
    vstup: { umisteni: number; median: number; obor: string } | null;
  })[];
  /** Stav po podzimním období téhož roku (#584), odděleně od jarních výsledků; null, dokud není přepnutý. */
  poPodzimu: { rok: number; celkem: MaturitaPredmet | null; skupiny: { smo16: string; nazev: string; spolecnaCast: MaturitaPredmet }[] } | null;
}

export interface SkolaVOkoli {
  redizo: string;
  nazev: string;
  obec: string;
  href: string;
  km: number;
  smer: number;
  podobna: boolean;
  soubeh: number;
}

export interface RadekSoubehu {
  nazev: string;
  obec: string;
  obor: string;
  uchazecu: number;
  km: number | null;
  href: string | null;
  tataSkola: boolean;
  zarazeni: ZarazeniObtiznosti | null;
  prijati: number | null;
  soutezici: number | null;
  vyssiPriorita: number | null;
}

const FORMY_NASTAVEB: Record<string, string> = { dal: 'dálková', komb: 'kombinovaná', dist: 'distanční', vec: 'večerní' };

/** Pořadí forem v oddílu „Studium při práci a pro dospělé“. */
const PORADI_FOREM = ['dálková', 'kombinovaná', 'distanční', 'večerní'];
/** Neznámá forma (nový kód v datech) jde na konec, ne před dálkovou. */
const poradiFormy = (forma: string) => { const i = PORADI_FOREM.indexOf(forma); return i < 0 ? PORADI_FOREM.length : i; };

export interface ProfilSkolyData {
  redizo: string;
  /** Domovy mládeže a internáty, které rejstřík škol MŠMT vede pod REDIZO školy (issue #244, etapa 3b). */
  domovy: DomovMladeze[];
  /** Nedenní nástavby školy (dálková, kombinovaná, distanční) pro pododdíl nástaveb v oddílu „Studium při práci a pro dospělé“ (#425, #593). */
  nedenniNastavby: { obor: string; forma: string; delka: number | null; kapacita: number | null }[];
  /**
   * Nedenní nabídky školy mimo nástavby pro oddíl „Studium při práci a pro dospělé“ (projekt #593, E2):
   * jen místa, přihlášky a přijatí 1. kola a místa 2. kola za nabídku (slovník ukazatelů, platnost pro nedenní nabídky).
   * U zkráceného studia (`zkracene`) nese `delka` délku oboru, ne délku zkráceného studia; stránka ji proto neukazuje.
   */
  nedenniNabidky: { obor: string; zamereni: string; forma: string; delka: number | null; zkracene: boolean; kapacita: number | null; prihlasky: number | null; prijati: number | null; kapacita2: number | null }[];
  rok: number | null;
  platnostDat: string | null;
  obory: OborSkoly[];
  maturita: MaturitaSkoly | null;
  inspekce: {
    datum: string;
    souhrn: string;
    silne: { tag: string; detail: string }[];
    rizika: { tag: string; detail: string }[];
    sedi: string[];
    opatrne: string[];
    otazky: string[];
    zmena: string | null;
    podpora: string[];
    /** ČŠI eviduje novější inspekci, než ze které je shrnutí; její zprávu jsme nezpracovali. */
    novejsi: NovejsiInspekce | null;
  } | null;
  inspekceSeznam: CSISchoolData | null;
  inspis: SchoolInspisData | null;
  portal: PortalZaznam | null;
  web: string | null;
  poloha: (Poloha & { zastavka: string; zastavkaKm: number }) | null;
  okoli: SkolaVOkoli[];
  soubeh: { rok: number; obory: { klic: string; nazev: string; uchazecu: number; radky: RadekSoubehu[] }[] } | null;
}

const MAX_KM_OKOLI = 20;

let nazvyCache: Map<string, { nazev: string; display: string; obec: string }> | null = null;
async function nazvySkol() {
  if (nazvyCache) return nazvyCache;
  const data = await getSchoolsData() as unknown as Record<string, Array<Record<string, unknown>>>;
  const mapa = new Map<string, { nazev: string; display: string; obec: string }>();
  for (const rok of Object.keys(data).sort().reverse()) {
    for (const z of data[rok] ?? []) {
      const r = String(z.redizo);
      if (!mapa.has(r)) mapa.set(r, { nazev: String(z.nazev ?? ''), display: String(z.nazev_display ?? z.nazev ?? ''), obec: String(z.obec ?? '') });
    }
  }
  nazvyCache = mapa;
  return mapa;
}

/**
 * Cesty musí být v kódu napsané doslova: Next.js podle nich při sestavení přibaluje soubory k funkci.
 * Cesta složená z proměnných částí by přibalila celý projekt včetně adresáře data/ (564 MB, PR #90).
 */
async function ctiSoubor<T>(soubor: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(soubor, 'utf-8')) as T;
  } catch {
    return null;
  }
}

interface SouhrnySouborLehky {
  nabidky: Record<string, { redizo: string; kkov: string; zamereni: string; skupina: string; roky: Record<string, SouhrnRocniku> }>;
}
let skupinyCache: { rok: string; skupinyPodleSkoly: Map<string, Set<string>>; medianUmisteni: Map<string, number> } | null = null;
async function skupinySkol(rok: string) {
  if (skupinyCache?.rok === rok) return skupinyCache;
  const souhrny = await ctiSoubor<SouhrnySouborLehky>(path.join(process.cwd(), 'public', 'souhrny_kolo1.json'));
  const skupinyPodleSkoly = new Map<string, Set<string>>();
  const umisteni = new Map<string, number[]>();
  for (const n of Object.values(souhrny?.nabidky ?? {})) {
    const r = n.roky[rok];
    if (!r) continue;
    const skupina = r.skupina ?? n.skupina;
    const typ = skupina.split('_')[0];
    if (!skupinyPodleSkoly.has(n.redizo)) skupinyPodleSkoly.set(n.redizo, new Set());
    skupinyPodleSkoly.get(n.redizo)!.add(typ);
    if (typeof r.prumerne_umisteni_prijatych === 'number') {
      if (!umisteni.has(typ)) umisteni.set(typ, []);
      umisteni.get(typ)!.push(r.prumerne_umisteni_prijatych);
    }
  }
  const medianUmisteni = new Map<string, number>();
  umisteni.forEach((v, k) => {
    const s = [...v].sort((a, b) => a - b);
    medianUmisteni.set(k, s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2);
  });
  skupinyCache = { rok, skupinyPodleSkoly, medianUmisteni };
  return skupinyCache;
}


/** Práh konajících, od kterého škola vstupuje do reference skupiny (slovník: Zařazení proti skupině oborů). */
const REFERENCE_MIN_KONALO = 10;
const skoryCache = new Map<string, number[]>();

/**
 * Průměrné výsledky z češtiny všech podobných škol, tedy škol téže skupiny oborů a roku s aspoň
 * deseti konajícími. Táž veličina, ze které se počítá střed i zařazení, aby graf ukazoval totéž
 * srovnání jako věta nad ním.
 */
function skoryPodobnychSkol(soubor: MaturitaSoubor, rok: string, smo16: string): number[] {
  const klic = `${rok}_${smo16}`;
  const ulozene = skoryCache.get(klic);
  if (ulozene) return ulozene;
  const skory: number[] = [];
  for (const skola of Object.values(soubor.skoly)) {
    const cj = skola.roky[rok]?.[smo16]?.cj;
    if (cj && typeof cj.averagePercentScore === 'number' && (cj.took ?? 0) >= REFERENCE_MIN_KONALO) skory.push(cj.averagePercentScore);
  }
  skoryCache.set(klic, skory);
  return skory;
}


type Lokace = { lat: number; lon: number; stop_name: string; distance_km: number };
let lokaceCache: Record<string, Lokace> | null = null;
async function lokace() {
  if (lokaceCache) return lokaceCache;
  const d = await ctiSoubor<{ schools: Record<string, Lokace> }>(path.join(process.cwd(), 'data', 'school_locations.json'));
  lokaceCache = d?.schools ?? {};
  return lokaceCache;
}

type SoubehSoubor = { data: Record<string, { uchazecu: number; soubeh: { klic: string; skola: string; obec: string; obor: string; uchazecu: number }[] }> };

function odkazSkoly(redizo: string, nazev: string) {
  return `/skola/${redizo}-${createSlug(nazev)}`;
}

/** Odkaz na obor ve stejném tvaru jako záložky oborů na stránce školy. */
export function odkazOboru(redizo: string, nazevSkoly: string, program: SchoolProgram, duplicitniNazev: boolean): string {
  const delka = duplicitniNazev ? program.delka_studia : undefined;
  return `/skola/${redizo}-${createSlug(nazevSkoly, program.obor, program.zamereni || undefined, delka)}`;
}

/** Klíč nabídky je `REDIZO_KKOV[_zaměření]`; KKOV podtržítko neobsahuje. */
function kkovZId(id: string): string {
  return id.split('_')[1] ?? '';
}

export async function getProfilSkoly(
  redizo: string,
  nazevSkoly: string,
  programy: SchoolProgram[],
  vypsaneIds: Set<string>,
  /** Nabídky bez JPZ (`getProgramyBezJpz`), u škol, které web vede; etapa 3a issue #244. */
  programyBezJpz: SchoolProgram[] = [],
): Promise<ProfilSkolyData> {
  const [nazvy, extrakce, csi, inspis, portal, web, lok, obdobiVysledku, platnost, obdobiUchazecu, maturita] = await Promise.all([
    nazvySkol(), getExtractionsByRedizo(redizo), getCSIDataByRedizo(redizo), getInspisDataByRedizo(redizo),
    potvrzenyProfil(redizo), getWebSkoly(redizo), lokace(), zobrazeneObdobi('cermat-vysledky'),
    platnostObdobi('cermat-vysledky'), zobrazeneObdobi('cermat-uchazeci-kolo1'), maturitaSkoly(redizo),
  ]);
  const rok = obdobiVysledku ? Number(obdobiVysledku) : null;

  // ---------------------------------------------------------------- obory
  const pocetNazvu = new Map<string, number>();
  for (const p of programy) {
    const k = p.zamereni ? `${p.obor} - ${p.zamereni}` : p.obor;
    pocetNazvu.set(k, (pocetNazvu.get(k) ?? 0) + 1);
  }
  const obory: OborSkoly[] = await Promise.all(programy.map(async p => {
    const zakladNazvu = nazevSZamerenim(opravyNabidky.opravy as OpravaNabidky[], redizo, kkovZId(p.id), p.obor, p.zamereni);
    const duplicitni = (pocetNazvu.get(p.zamereni ? `${p.obor} - ${p.zamereni}` : p.obor) ?? 0) > 1;
    const [s, druheKolo] = await Promise.all([getSouhrnNabidky(p.id), getDruheKolo(p.id, p.zamereni)]);
    const a = s?.aktualni;
    // Příznak platí jen u nabídky, která v zobrazeném ročníku chybí; u vypsané
    // nabídky je dobíhajících nula, takže by tvrzení nemělo oporu.
    const vypsano = !!a || vypsaneIds.has(p.id);
    const nenabira = vypsano ? false : await nenabiraSe(redizo, kkovZId(p.id), p.delka_studia);
    return {
      id: p.id,
      href: odkazOboru(redizo, nazevSkoly, p, duplicitni),
      nazev: zakladNazvu,
      delka: p.delka_studia,
      proKoho: proKohoObor(s?.skupina, p.delka_studia),
      skupina: s?.skupina ?? null,
      kapacita: a?.kapacita ?? null,
      prihlasky: a?.prihlasky ?? null,
      prijati: a?.prijati ?? null,
      soutezici: a ? soutezicichUchazecu(a) : null,
      vyssiPriorita: a?.higher_priority ?? null,
      nesplnili: a?.conditions_not_met ?? null,
      zarazeni: a ? zarazeniObtiznosti(a) : null,
      predchoziRok: s?.predchoziRok ?? null,
      zarazeniPredchozi: s?.predchozi ? zarazeniObtiznosti(s.predchozi) : null,
      predchozi: s?.predchozi ? { prijati: s.predchozi.prijati ?? null, soutezici: soutezicichUchazecu(s.predchozi) } : null,
      tlak: a?.tlak_prvnich_voleb ?? null,
      cjPrijati: a?.cj_prijati ?? null,
      maPrijati: a?.ma_prijati ?? null,
      umisteniPrijatych: a?.prumerne_umisteni_prijatych ?? null,
      novy: !!p.is_new_2026,
      drivejsiNazev: p.prev_zamereni_name ?? null,
      vypsano,
      nenabira,
      druheKolo,
      bezJpz: null,
    };
  }));
  for (const p of programyBezJpz) {
    const n = p.bezJpz!;
    obory.push({
      id: p.id, href: `/skola/${p.adresa}`, nazev: p.zamereni ? `${p.obor} - ${p.zamereni}` : p.obor, delka: p.delka_studia,
      proKoho: n.typ_skoly === 'KON' && p.delka_studia === 8 ? 'z 5. třídy' : 'z 9. třídy', skupina: null,
      kapacita: n.kapacita, prihlasky: n.prihlasky, prijati: n.prijati,
      soutezici: n.prijati !== null && n.nepr_kapacita !== null ? n.prijati + n.nepr_kapacita : null,
      vyssiPriorita: n.nepr_vyssi_priorita, nesplnili: n.nepr_podminky,
      zarazeni: obtiznostBezJpz(n), predchoziRok: null, zarazeniPredchozi: null, predchozi: null,
      tlak: n.tlak_prvnich_voleb, cjPrijati: null, maPrijati: null, umisteniPrijatych: null,
      novy: false, drivejsiNazev: null, vypsano: true, nenabira: false, druheKolo: null,
      bezJpz: { druh: druhOboruBezJpz(n.kategorie), zbylaMista: n.zbyla_mista, kolo2: n.kolo_2 ? { kapacita: n.kolo_2.kapacita, prijati: n.kolo_2.prijati } : null },
    });
  }
  // Učební obory se řadí s ostatními podle názvu, ne za ně (návrh, oddíl 11: žádná hierarchie).
  if (programyBezJpz.length > 0) {
    obory.sort((a, b) => a.nazev.localeCompare(b.nazev, 'cs') || b.delka - a.delka || a.id.localeCompare(b.id));
  }

  // ---------------------------------------------------------------- maturita
  let maturitaVystup: MaturitaSkoly | null = null;
  if (maturita && rok) {
    const { soubor } = maturita;
    const skupinyRoku = await skupinySkol(String(rok));
    const smo16 = new Set<string>();
    Object.values(maturita.roky).forEach(r => Object.keys(r).forEach(k => k !== 'CELKEM' && smo16.add(k)));
    const posledniRok = String(soubor.meta.nejnovejsi_rok);
    const celaSkola = maturita.roky[posledniRok]?.CELKEM?.spolecna_cast;
    maturitaVystup = {
      obdobi: 'jaro',
      roky: soubor.meta.roky,
      celkem: celaSkola ? { rok: Number(posledniRok), registered: celaSkola.registered, took: celaSkola.took, passed: celaSkola.passed, absent: celaSkola.absent, passRate: celaSkola.passRate, quality: celaSkola.quality } : null,
      skupiny: [...smo16].sort().reverse().map(smo => {
        const sh = shrnutiMaturity(soubor.meta.roky, maturita.roky, smo);
        const ref = soubor.skupiny[posledniRok]?.[smo];
        // Vstup jen tam, kde se skupina maturity kryje se srovnatelnou skupinou přijímaček (gymnázia, lycea).
        const obor = obory.find(o => o.skupina?.split('_')[0] === smo && typeof o.umisteniPrijatych === 'number');
        const median = skupinyRoku.medianUmisteni.get(smo);
        return {
          ...sh,
          nazev: nazevSkupinyMaturity(smo, ref?.nazev),
          skoryPodobnychSkol: skoryPodobnychSkol(soubor, posledniRok, smo),
          stredPodobnychSkol: ref?.medianPercentScore ?? null,
          skolVeSkupine: ref?.schools ?? null,
          vstup: obor && median !== undefined ? { umisteni: obor.umisteniPrijatych!, median, obor: `${obor.nazev} (${obor.delka}leté)` } : null,
        };
      }).filter(s => s.posledni),
      poPodzimu: null,
    };
    if (maturitaVystup.skupiny.length === 0) maturitaVystup = null;
  }
  // Stav po podzimu se načítá nezávisle na jarním záznamu školy (#584).
  if (rok) {
    const podzim = await maturitaPoPodzimuSkoly(redizo);
    if (podzim) {
      const { stav, soubor } = podzim;
      const poPodzimu = {
        ...stav,
        skupiny: stav.skupiny.map(s => ({ ...s, nazev: nazevSkupinyMaturity(s.smo16, soubor.skupiny[String(soubor.meta.nejnovejsi_rok)]?.[s.smo16]?.nazev) })),
      };
      maturitaVystup = maturitaVystup
        ? { ...maturitaVystup, poPodzimu }
        : { obdobi: 'jaro', roky: [], celkem: null, skupiny: [], poPodzimu };
    }
  }

  // ---------------------------------------------------------------- inspekce
  const posledni = [...extrakce].sort((x, y) => (y.date ?? '').localeCompare(x.date ?? ''))[0] as InspectionExtraction | undefined;
  const podpora = posledni?.hard_facts?.support_services;

  // ---------------------------------------------------------------- poloha a okolí
  const ja = lok[redizo];
  const poloha = ja ? { lat: ja.lat, lon: ja.lon, zastavka: ja.stop_name, zastavkaKm: ja.distance_km } : null;
  const skupiny = rok ? await skupinySkol(String(rok)) : null;
  const mojeTypy = skupiny?.skupinyPodleSkoly.get(redizo) ?? new Set<string>();

  let soubeh: ProfilSkolyData['soubeh'] = null;
  const soubehPodleSkoly = new Map<string, number>();
  if (obdobiUchazecu) {
    const rokUchazecu = Number(obdobiUchazecu);
    const soubor = await ctiSoubor<SoubehSoubor>(path.join(process.cwd(), 'public', `soubeh_prihlasek_${rokUchazecu}.json`));
    if (soubor) {
      const nazvyOboru = new Map(programy.map(p => [`${redizo}_${p.id.split('_')[1]}`, p]));
      const nazvyRejstriku = (await ctiSoubor<{ obory?: Record<string, string> }>(path.join(process.cwd(), 'data', 'msmt_rejstrik', 'nazvy-oboru.json')))?.obory ?? {};
      const oboryS: NonNullable<ProfilSkolyData['soubeh']>['obory'] = [];
      for (const [klic, zaznam] of Object.entries(soubor.data)) {
        if (!klic.startsWith(`${redizo}_`)) continue;
        const program = nazvyOboru.get(klic);
        const radky: RadekSoubehu[] = await Promise.all(zaznam.soubeh.slice(0, 6).map(async r => {
          const r2 = r.klic.split('_')[0];
          const s2 = await souhrnOboru(r.klic.split('_').slice(0, 2).join('_'), rokUchazecu);
          const l2 = lok[r2];
          if (r2 !== redizo) soubehPodleSkoly.set(r2, Math.max(soubehPodleSkoly.get(r2) ?? 0, r.uchazecu));
          return {
            nazev: r.skola, obec: r.obec, obor: r.obor, uchazecu: r.uchazecu,
            km: ja && l2 && r2 !== redizo ? Math.round(vzdalenostKm(ja, l2) * 10) / 10 : null,
            href: nazvy.get(r2) ? odkazSkoly(r2, nazvy.get(r2)!.nazev) : null,
            tataSkola: r2 === redizo,
            zarazeni: s2 ? zarazeniObtiznosti(s2) : null,
            prijati: s2?.prijati ?? null,
            soutezici: s2 ? soutezicichUchazecu(s2) : null,
            vyssiPriorita: s2?.higher_priority ?? null,
          };
        }));
        const nazev = program ? (program.zamereni && program.zamereni !== program.obor ? `${program.obor} - ${program.zamereni}` : program.obor) + (programy.filter(p => p.obor === program.obor).length > 1 ? `, ${program.delka_studia}leté` : '') : nazevOboruZKlice(klic, nazvyRejstriku);
        oboryS.push({ klic, nazev, uchazecu: zaznam.uchazecu, radky });
      }
      oboryS.sort((x, y) => y.uchazecu - x.uchazecu);
      if (oboryS.length) soubeh = { rok: rokUchazecu, obory: oboryS };
    }
  }

  const okoli: SkolaVOkoli[] = [];
  if (ja && skupiny) {
    for (const [r2, l2] of Object.entries(lok)) {
      if (r2 === redizo || !skupiny.skupinyPodleSkoly.has(r2)) continue;
      const km = vzdalenostKm(ja, l2);
      if (km > MAX_KM_OKOLI && !soubehPodleSkoly.has(r2)) continue;
      const n = nazvy.get(r2);
      const typy = skupiny.skupinyPodleSkoly.get(r2)!;
      okoli.push({
        redizo: r2, nazev: n?.display ?? r2, obec: n?.obec ?? '', href: n ? odkazSkoly(r2, n.nazev) : '#',
        km: Math.round(km * 10) / 10, smer: smerStupne(ja, l2),
        podobna: [...typy].some(t => mojeTypy.has(t)), soubeh: soubehPodleSkoly.get(r2) ?? 0,
      });
    }
    okoli.sort((x, y) => x.km - y.km);
  }

  return {
    redizo,
    rok,
    platnostDat: platnost,
    obory,
    maturita: maturitaVystup,
    inspekce: posledni ? {
      datum: posledni.date,
      souhrn: posledni.plain_czech_summary,
      silne: (posledni.strengths ?? []).slice(0, 3),
      rizika: (posledni.risks ?? []).slice(0, 3),
      sedi: (posledni.who_school_fits ?? []).slice(0, 4),
      opatrne: (posledni.who_should_be_cautious ?? []).slice(0, 4),
      otazky: (posledni.questions_for_open_day ?? []).slice(0, 4),
      zmena: posledni.school_profile?.school_change_summary ?? null,
      podpora: Array.isArray(podpora) ? (podpora as string[]).slice(0, 4) : [],
      novejsi: novejsiInspekce(csi, posledni.date),
    } : null,
    inspekceSeznam: csi,
    domovy: await domovyMladeze(redizo),
    nedenniNastavby: (await nastavbyNedenni(redizo, '', '')).skoly
      .map(x => ({ obor: x.obor, forma: FORMY_NASTAVEB[x.forma] ?? x.forma, delka: x.delka, kapacita: x.kapacita }))
      .sort((a, b) => a.obor.localeCompare(b.obor, 'cs') || a.forma.localeCompare(b.forma, 'cs')),
    nedenniNabidky: (await nedenniNabidkySkoly(redizo))
      .map(x => ({
        obor: x.obor, zamereni: x.zamereni, forma: FORMY_NASTAVEB[x.forma] ?? x.forma, delka: x.delka, zkracene: x.zkracene === true,
        kapacita: x.kapacita, prihlasky: x.prihlasky, prijati: x.prijati, kapacita2: x.kolo_2?.kapacita ?? null,
      }))
      .sort((a, b) => a.obor.localeCompare(b.obor, 'cs') || a.zamereni.localeCompare(b.zamereni, 'cs')
        || poradiFormy(a.forma) - poradiFormy(b.forma) || (a.delka ?? 0) - (b.delka ?? 0)),
    inspis,
    portal,
    web,
    poloha,
    okoli,
    soubeh,
  };
}
