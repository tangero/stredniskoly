/**
 * Sestavování sad úloh (Dnešní pětiminutovka, Diagnostický test, Slabá místa)
 * a vyhodnocení diagnostiky s prioritizovanými doporučeními bez osobních údajů.
 */

import { generatoryProRocnik, najdiGenerator, vygenerujUlohu } from './generatory';
import { vytvorRng } from './rng';
import type { OdkazNaMaterial, Rocnik, Uloha, VysledekVyhodnoceni } from './typy';
import { vyhodnotOdpoved } from './vyhodnoceni';

export interface OdpovedVTestu {
  text: string;
  vybranaMoznost: number | null;
  casSekundy: number;
  pouziteNapovedy: number;
}

export type StavOkruhu = 'zvladnuto' | 'pomale' | 'k-procviceni' | 'vynechano';

export interface PolozkaVyhodnoceni {
  uloha: Uloha;
  odpoved: OdpovedVTestu;
  vysledek: VysledekVyhodnoceni;
  stav: StavOkruhu;
  doporucenyCasSek: number;
}

export interface DoporuceniOkruhu {
  generatorId: string;
  nazevOkruhu: string;
  vahaVTestu: string;
  duvod: string;
  stav: StavOkruhu;
  odkazMaterial?: OdkazNaMaterial;
}

export interface AnonymniZaznamChyby {
  generatorId: string;
  vysledek: VysledekVyhodnoceni['kodChyby'] | 'vynechano';
  casSekundy: number;
  pouzitaNapoveda: boolean;
}

export interface AnonymniSouhrnRelace {
  datum: string;
  rocnik: Rocnik;
  rezim: 'diagnostika' | 'petiminutovka';
  polozky: AnonymniZaznamChyby[];
}

export interface VysledekDiagnostiky {
  celkem: number;
  spravne: number;
  vynechano: number;
  celkovyCasSek: number;
  polozky: PolozkaVyhodnoceni[];
  doporuceni: DoporuceniOkruhu[];
  slabeGeneratory: string[];
  anonymniSouhrn: AnonymniSouhrnRelace;
}

/** Deterministický seed z kalendářního data (`RRRR-MM-DD`) a ročníku. */
export function denniSeed(datumIso: string, rocnik: Rocnik): number {
  let hash = 2166136261 ^ rocnik;
  const klic = `${datumIso}:${rocnik}`;
  for (let i = 0; i < klic.length; i++) {
    hash ^= klic.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) || 1;
}

/** Sestaví „Dnešní pětiminutovku“ — 5 úloh stejných pro všechny v daný den. */
export function sestavPetiminutovku(datumIso: string, rocnik: Rocnik): Uloha[] {
  const dostupne = generatoryProRocnik(rocnik);
  const seed = denniSeed(datumIso, rocnik);
  const rng = vytvorRng(seed);
  const zamichane = rng.zamichej(dostupne);
  const pocet = 5;
  const ulohy: Uloha[] = [];

  for (let i = 0; i < pocet; i++) {
    const def = zamichane[i % zamichane.length];
    const ulohaSeed = ((seed + (i + 1) * 997) >>> 0) % 100000 + 1;
    ulohy.push(vygenerujUlohu(def.id, ulohaSeed));
  }
  return ulohy;
}

/** Sestaví diagnostický test — po 1 úloze ze všech okruhů vybraného ročníku. */
export function sestavDiagnostiku(rocnik: Rocnik, zakladniSeed: number): Uloha[] {
  const dostupne = generatoryProRocnik(rocnik);
  return dostupne.map((def, idx) => {
    const s = ((zakladniSeed + (idx + 1) * 313) >>> 0) % 100000 + 1;
    return vygenerujUlohu(def.id, s);
  });
}

/** Sestaví cílenou sadu 4–6 úloh výhradně ze zadaných slabých generátorů. */
export function sestavSlabaMista(
  rocnik: Rocnik,
  generatorIds: readonly string[],
  zakladniSeed: number,
  vynechatUlohyIds: readonly string[] = [],
): Uloha[] {
  const vynechat = new Set(vynechatUlohyIds);
  const platne = generatorIds
    .map((id) => najdiGenerator(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g && g.rocnik === rocnik));
  const zdroj = platne.length > 0 ? platne : generatoryProRocnik(rocnik);
  const pocet = Math.min(6, Math.max(4, zdroj.length));
  const ulohy: Uloha[] = [];

  for (let i = 0; i < pocet; i++) {
    const def = zdroj[i % zdroj.length];
    let s = ((zakladniSeed + (i + 1) * 541) >>> 0) % 100000 + 1;
    // Původní varianta úlohy ze Sešitu chyb se nesmí vrátit; posuň seed na jinou.
    for (let pokus = 0; pokus < 20 && vynechat.has(`${def.id}:${s}`); pokus++) {
      s = (s % 100000) + 1;
    }
    ulohy.push(vygenerujUlohu(def.id, s));
  }
  return ulohy;
}

function jePrazdnaOdpoved(uloha: Uloha, odp: OdpovedVTestu): boolean {
  if (uloha.typ === 'vyber') return odp.vybranaMoznost === null;
  return odp.text.trim().length === 0;
}

/**
 * Vyhodnotí diagnostický test (nebo pětiminutovku) po okruzích, spočítá
 * Top 3 priority k procvičení a připraví plně anonymní souhrn bez ID uživatele.
 */
export function vyhodnotDiagnostiku(
  datumIso: string,
  rocnik: Rocnik,
  rezim: 'diagnostika' | 'petiminutovka',
  ulohy: readonly Uloha[],
  odpovedi: readonly OdpovedVTestu[],
): VysledekDiagnostiky {
  const polozky: PolozkaVyhodnoceni[] = [];
  let spravne = 0;
  let vynechano = 0;
  let celkovyCasSek = 0;

  for (let i = 0; i < ulohy.length; i++) {
    const uloha = ulohy[i];
    const odp: OdpovedVTestu = odpovedi[i] ?? {
      text: '',
      vybranaMoznost: null,
      casSekundy: 0,
      pouziteNapovedy: 0,
    };
    const def = najdiGenerator(uloha.generatorId);
    const doporucenyCasSek = def?.doporucenyCasSek ?? 100;
    const prazdne = jePrazdnaOdpoved(uloha, odp);
    const vstup = uloha.typ === 'vyber' ? (odp.vybranaMoznost ?? -1) : odp.text;
    const vysledek = vyhodnotOdpoved(uloha, vstup);

    celkovyCasSek += Math.max(0, Math.round(odp.casSekundy));

    let stav: StavOkruhu;
    if (prazdne) {
      stav = 'vynechano';
      vynechano++;
    } else if (vysledek.spravne) {
      spravne++;
      stav =
        odp.casSekundy > doporucenyCasSek * 1.4 || odp.pouziteNapovedy > 0
          ? 'pomale'
          : 'zvladnuto';
    } else {
      stav = 'k-procviceni';
    }

    polozky.push({ uloha, odpoved: odp, vysledek, stav, doporucenyCasSek });
  }

  // Seřazení kandidátů na doporučení: nejdřív chyby a vynechané, pak pomalé, a podle priority v JPZ
  const vahaStavu: Record<StavOkruhu, number> = {
    'k-procviceni': 30,
    vynechano: 25,
    pomale: 10,
    zvladnuto: 0,
  };

  const kandidati = polozky
    .filter((p) => p.stav !== 'zvladnuto')
    .sort((a, b) => {
      const skoreA = vahaStavu[a.stav] + (a.uloha.prioritaDoporuceni ?? 3);
      const skoreB = vahaStavu[b.stav] + (b.uloha.prioritaDoporuceni ?? 3);
      return skoreB - skoreA;
    });

  const videno = new Set<string>();
  const doporuceni: DoporuceniOkruhu[] = [];
  const slabeGeneratory: string[] = [];

  for (const p of kandidati) {
    if (videno.has(p.uloha.generatorId)) continue;
    videno.add(p.uloha.generatorId);
    slabeGeneratory.push(p.uloha.generatorId);

    if (doporuceni.length < 3) {
      let duvod = 'Chybná odpověď. Vyplatí se zopakovat postup a zkusit 2 až 3 další varianty.';
      if (p.stav === 'vynechano') {
        duvod = 'Úloha zůstala nevyplněná. V ostrém testu se vyplatí zkusit alespoň základní krok.';
      } else if (p.vysledek.kodChyby === 'spatne_znamenko') {
        duvod = 'Výsledek seděl číselně, ale uniklo znaménko mínus. Pozor při roznásobování závorek.';
      } else if (p.vysledek.kodChyby === 'neroznasobeno') {
        duvod = 'Správná hodnota výrazu, ale zůstaly neodstraněné závorky.';
      } else if (p.stav === 'pomale') {
        duvod =
          p.odpoved.pouziteNapovedy > 0
            ? 'Zvládnuto až s nápovědou. Krátké procvičení zpevní samostatný postup.'
            : `Správně, ale trvalo ${p.odpoved.casSekundy} s. Krátký trénink zrychlí výpočet pro ostrý limit.`;
      }

      doporuceni.push({
        generatorId: p.uloha.generatorId,
        nazevOkruhu: p.uloha.nazevOkruhu,
        vahaVTestu: p.uloha.vahaVTestu ?? '2–4 body v JPZ',
        duvod,
        stav: p.stav,
        odkazMaterial: p.uloha.odkazMaterial,
      });
    }
  }

  const anonymniSouhrn: AnonymniSouhrnRelace = {
    datum: datumIso,
    rocnik,
    rezim,
    polozky: polozky.map((p) => ({
      generatorId: p.uloha.generatorId,
      vysledek: p.stav === 'vynechano' ? 'vynechano' : p.vysledek.kodChyby,
      casSekundy: Math.max(0, Math.round(p.odpoved.casSekundy)),
      pouzitaNapoveda: p.odpoved.pouziteNapovedy > 0,
    })),
  };

  return {
    celkem: ulohy.length,
    spravne,
    vynechano,
    celkovyCasSek,
    polozky,
    doporuceni,
    slabeGeneratory,
    anonymniSouhrn,
  };
}
