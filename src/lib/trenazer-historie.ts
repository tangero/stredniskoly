/**
 * Lokální historie a Sešit chyb pro testy z matematiky i češtiny.
 *
 * Vše zůstává výhradně v prohlížeči (`localStorage`), nic se neodesílá na server.
 * Čte se přes `useSyncExternalStore` stejně jako výběr zvažovaných oborů (`vyber-zvazovanych.ts`),
 * aby SSR a hydratace v prohlížeči vždy seděly.
 */

import type { Rocnik } from './trenazer/typy.ts';

export type PredmetTrenazeru = 'matematika' | 'cestina';

export const KLIC_HISTORIE = 'prijimacky-trenazer-historie-v1';
export const UDALOST_HISTORIE = 'prijimacky-trenazer-historie-zmena';
export const DNY_DO_OPAKOVANI = 3;
const MAX_RELACI = 60;
const MAX_DNU = 800;

export interface PolozkaSesituChyb {
  klic: string;
  predmet: PredmetTrenazeru;
  rocnik: Rocnik;
  okruhId: string;
  nazevOkruhu: string;
  posledniChybaDatum: string;
  opakovatOdDatum: string;
  pocetChyb: number;
  posledniUlohaId?: string;
  posledniDuvod?: string;
}

export interface ZaznamRelace {
  id: string;
  datum: string;
  predmet: PredmetTrenazeru;
  rocnik: Rocnik;
  rezim: 'petiminutovka' | 'diagnostika' | 'opakovani';
  spravne: number;
  celkem: number;
  casSekundy: number;
}

export interface StatistikaOkruhu {
  predmet: PredmetTrenazeru;
  rocnik: Rocnik;
  okruhId: string;
  nazevOkruhu: string;
  celkemPokusu: number;
  spravneNapoprve: number;
  posledniDatum: string;
}

export interface HistorieTrenazeru {
  verze: 1;
  sesitChyb: PolozkaSesituChyb[];
  relace: ZaznamRelace[];
  statistikyOkruhu: Record<string, StatistikaOkruhu>;
  /** Dny s dokončenou sadou ve tvaru `predmet:RRRR-MM-DD`; slouží k sérii nezávisle na ořezu `relace`. */
  dnyCviceni?: string[];
}

export interface VstupPokusu {
  datum: string;
  predmet: PredmetTrenazeru;
  rocnik: Rocnik;
  okruhId: string;
  nazevOkruhu: string;
  ulohaId: string;
  spravneNapoprve: boolean;
  duvod?: string;
  jeOpakovani?: boolean;
}

export function prazdnaHistorie(): HistorieTrenazeru {
  return {
    verze: 1,
    sesitChyb: [],
    relace: [],
    statistikyOkruhu: {},
  };
}

export function klicOkruhu(predmet: PredmetTrenazeru, rocnik: Rocnik, okruhId: string): string {
  return `${predmet}:${rocnik}:${okruhId}`;
}

/** Přičte nebo odečte celé dny ke kalendářnímu datu `RRRR-MM-DD` (čistě v UTC bez posunů času). */
export function pridejDnyIso(datumIso: string, dny: number): string {
  const shoda = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datumIso);
  if (!shoda) return datumIso;
  const rok = Number(shoda[1]);
  const mesic = Number(shoda[2]) - 1;
  const den = Number(shoda[3]);
  const ms = Date.UTC(rok, mesic, den + dny);
  const d = new Date(ms);
  const r = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${r}-${m}-${dd}`;
}

/** Počet celých dnů mezi dvěma kalendářními daty (`cilIso - odIso`). */
export function rozdilDnuIso(odIso: string, cilIso: string): number {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(odIso);
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cilIso);
  if (!a || !b) return 0;
  const msA = Date.UTC(Number(a[1]), Number(a[2]) - 1, Number(a[3]));
  const msB = Date.UTC(Number(b[1]), Number(b[2]) - 1, Number(b[3]));
  return Math.round((msB - msA) / 86_400_000);
}

export function parsujHistorii(surovy: string | null): HistorieTrenazeru {
  if (!surovy) return prazdnaHistorie();
  try {
    const data = JSON.parse(surovy) as Partial<HistorieTrenazeru>;
    if (!data || data.verze !== 1) return prazdnaHistorie();
    return {
      verze: 1,
      sesitChyb: Array.isArray(data.sesitChyb) ? data.sesitChyb : [],
      relace: Array.isArray(data.relace) ? data.relace.slice(0, MAX_RELACI) : [],
      statistikyOkruhu:
        data.statistikyOkruhu && typeof data.statistikyOkruhu === 'object'
          ? data.statistikyOkruhu
          : {},
      dnyCviceni: Array.isArray(data.dnyCviceni)
        ? data.dnyCviceni.filter((d): d is string => typeof d === 'string')
        : [],
    };
  } catch {
    return prazdnaHistorie();
  }
}

/**
 * Zaznamená výsledek jedné úlohy do statistik okruhů a Sešitu chyb.
 * - Chyba (nebo řešení až s nápovědou): uloží okruh s opakováním za 3 dny.
 * - Samostatný úspěch na jiné úloze ze stejného okruhu při zralém opakování (nebo v režimu opakování):
 *   odebere okruh ze Sešitu chyb.
 */
export function zaznamenejPokus(
  historie: HistorieTrenazeru,
  vstup: VstupPokusu,
): HistorieTrenazeru {
  const klic = klicOkruhu(vstup.predmet, vstup.rocnik, vstup.okruhId);
  const dosavadniStat = historie.statistikyOkruhu[klic];
  const novaStat: StatistikaOkruhu = {
    predmet: vstup.predmet,
    rocnik: vstup.rocnik,
    okruhId: vstup.okruhId,
    nazevOkruhu: vstup.nazevOkruhu,
    celkemPokusu: (dosavadniStat?.celkemPokusu ?? 0) + 1,
    spravneNapoprve: (dosavadniStat?.spravneNapoprve ?? 0) + (vstup.spravneNapoprve ? 1 : 0),
    posledniDatum: vstup.datum,
  };

  let novySesit = [...historie.sesitChyb];
  const existujiciIdx = novySesit.findIndex((p) => p.klic === klic);

  if (!vstup.spravneNapoprve) {
    const opakovatOdDatum = pridejDnyIso(vstup.datum, DNY_DO_OPAKOVANI);
    if (existujiciIdx >= 0) {
      const puvodni = novySesit[existujiciIdx];
      novySesit[existujiciIdx] = {
        ...puvodni,
        nazevOkruhu: vstup.nazevOkruhu,
        posledniChybaDatum: vstup.datum,
        opakovatOdDatum,
        pocetChyb: puvodni.pocetChyb + 1,
        posledniUlohaId: vstup.ulohaId,
        posledniDuvod: vstup.duvod ?? puvodni.posledniDuvod,
      };
    } else {
      novySesit.push({
        klic,
        predmet: vstup.predmet,
        rocnik: vstup.rocnik,
        okruhId: vstup.okruhId,
        nazevOkruhu: vstup.nazevOkruhu,
        posledniChybaDatum: vstup.datum,
        opakovatOdDatum,
        pocetChyb: 1,
        posledniUlohaId: vstup.ulohaId,
        posledniDuvod: vstup.duvod,
      });
    }
  } else if (existujiciIdx >= 0) {
    const puvodni = novySesit[existujiciIdx];
    const jinaUloha = !puvodni.posledniUlohaId || puvodni.posledniUlohaId !== vstup.ulohaId;
    const zrale = vstup.datum >= puvodni.opakovatOdDatum;
    if (jinaUloha && (zrale || vstup.jeOpakovani)) {
      novySesit = novySesit.filter((p) => p.klic !== klic);
    }
  }

  return {
    verze: 1,
    sesitChyb: novySesit,
    relace: historie.relace,
    statistikyOkruhu: {
      ...historie.statistikyOkruhu,
      [klic]: novaStat,
    },
    dnyCviceni: historie.dnyCviceni,
  };
}

export function zaznamenejRelaci(
  historie: HistorieTrenazeru,
  relace: Omit<ZaznamRelace, 'id'>,
): HistorieTrenazeru {
  const id = `${relace.datum}-${relace.predmet}-${relace.rocnik}-${relace.rezim}-${historie.relace.length + 1}`;
  const nova: ZaznamRelace = { id, ...relace };
  const dny = new Set(historie.dnyCviceni ?? []);
  dny.add(`${relace.predmet}:${relace.datum}`);
  return {
    ...historie,
    relace: [nova, ...historie.relace].slice(0, MAX_RELACI),
    dnyCviceni: [...dny].sort((a, b) => a.split(':')[1].localeCompare(b.split(':')[1])).slice(-MAX_DNU),
  };
}

export function vyberKOpakovani(
  historie: HistorieTrenazeru,
  predmet: PredmetTrenazeru,
  dnesIso: string,
  rocnik?: Rocnik,
): { zrale: PolozkaSesituChyb[]; cekajici: PolozkaSesituChyb[] } {
  const vybrane = historie.sesitChyb.filter(
    (p) => p.predmet === predmet && (rocnik === undefined || p.rocnik === rocnik),
  );
  const zrale = vybrane
    .filter((p) => p.opakovatOdDatum <= dnesIso)
    .sort((a, b) => a.opakovatOdDatum.localeCompare(b.opakovatOdDatum));
  const cekajici = vybrane
    .filter((p) => p.opakovatOdDatum > dnesIso)
    .sort((a, b) => a.opakovatOdDatum.localeCompare(b.opakovatOdDatum));
  return { zrale, cekajici };
}

export function jeDnesSplnenaPetiminutovka(
  historie: HistorieTrenazeru,
  predmet: PredmetTrenazeru,
  dnesIso: string,
  rocnik?: Rocnik,
): boolean {
  return historie.relace.some(
    (r) =>
      r.predmet === predmet &&
      r.rezim === 'petiminutovka' &&
      r.datum === dnesIso &&
      (rocnik === undefined || r.rocnik === rocnik),
  );
}

/**
 * Spočítá nepřerušenou sérii dnů s alespoň jednou dokončenou sadou.
 * Pokud dnes ještě není hotovo, ale včera ano, zachová včerejší sérii.
 */
export function spocitejSeriiDnu(
  historie: HistorieTrenazeru,
  dnesIso: string,
  predmet?: PredmetTrenazeru,
): number {
  const dny = new Set(
    historie.relace
      .filter((r) => predmet === undefined || r.predmet === predmet)
      .map((r) => r.datum),
  );
  for (const z of historie.dnyCviceni ?? []) {
    const [p, d] = z.split(':');
    if (predmet === undefined || p === predmet) dny.add(d);
  }
  if (dny.size === 0) return 0;

  let kurzor = dny.has(dnesIso) ? dnesIso : pridejDnyIso(dnesIso, -1);
  if (!dny.has(kurzor)) return 0;

  let serie = 0;
  while (dny.has(kurzor)) {
    serie++;
    kurzor = pridejDnyIso(kurzor, -1);
  }
  return serie;
}

export function smazPredmetZHistorie(
  historie: HistorieTrenazeru,
  predmet?: PredmetTrenazeru,
): HistorieTrenazeru {
  if (!predmet) return prazdnaHistorie();
  const noveStatistiky: Record<string, StatistikaOkruhu> = {};
  for (const [k, v] of Object.entries(historie.statistikyOkruhu)) {
    if (v.predmet !== predmet) noveStatistiky[k] = v;
  }
  return {
    verze: 1,
    sesitChyb: historie.sesitChyb.filter((p) => p.predmet !== predmet),
    relace: historie.relace.filter((r) => r.predmet !== predmet),
    statistikyOkruhu: noveStatistiky,
    dnyCviceni: (historie.dnyCviceni ?? []).filter((z) => !z.startsWith(`${predmet}:`)),
  };
}

// --- Browser storage (kompatibilní s useSyncExternalStore) ---

export function odebiratHistorii(zmena: () => void) {
  window.addEventListener('storage', zmena);
  window.addEventListener(UDALOST_HISTORIE, zmena);
  return () => {
    window.removeEventListener('storage', zmena);
    window.removeEventListener(UDALOST_HISTORIE, zmena);
  };
}

export function ctiSurovouHistorii(): string {
  try {
    return localStorage.getItem(KLIC_HISTORIE) ?? '';
  } catch {
    return '';
  }
}

export function bezHistorie(): null {
  return null;
}

export function ulozHistorii(historie: HistorieTrenazeru): void {
  try {
    localStorage.setItem(KLIC_HISTORIE, JSON.stringify(historie));
    window.dispatchEvent(new Event(UDALOST_HISTORIE));
  } catch {
    // V anonymním režimu nebo při plném úložišti tiše pokračujeme bez ukládání.
  }
}

export function zapisPokusyARelaciDoUloziste(
  pokusy: readonly VstupPokusu[],
  relace?: Omit<ZaznamRelace, 'id'>,
): void {
  let aktualni = parsujHistorii(ctiSurovouHistorii());
  for (const p of pokusy) {
    aktualni = zaznamenejPokus(aktualni, p);
  }
  if (relace) {
    aktualni = zaznamenejRelaci(aktualni, relace);
  }
  ulozHistorii(aktualni);
}

export function smazUlozenouHistorii(predmet?: PredmetTrenazeru): void {
  try {
    if (!predmet) {
      localStorage.removeItem(KLIC_HISTORIE);
    } else {
      const aktualni = parsujHistorii(ctiSurovouHistorii());
      const zbytek = smazPredmetZHistorie(aktualni, predmet);
      if (
        zbytek.sesitChyb.length === 0 &&
        zbytek.relace.length === 0 &&
        (zbytek.dnyCviceni ?? []).length === 0 &&
        Object.keys(zbytek.statistikyOkruhu).length === 0
      ) {
        localStorage.removeItem(KLIC_HISTORIE);
      } else {
        localStorage.setItem(KLIC_HISTORIE, JSON.stringify(zbytek));
      }
    }
    window.dispatchEvent(new Event(UDALOST_HISTORIE));
  } catch {
    // Ignoruj chybu úložiště
  }
}
