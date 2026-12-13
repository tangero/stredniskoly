/**
 * Sestavování sad úloh z češtiny (Dnešní pětiminutovka, Diagnostika, Slabá místa)
 * a vyhodnocení diagnostiky kompatibilní s matematickým trenažérem.
 */

import { vytvorRng } from '@/lib/trenazer/rng';
import { denniSeed, type StavOkruhu } from '@/lib/trenazer/sady';
import type { OdkazNaMaterial, Rocnik } from '@/lib/trenazer/typy';
import {
  BANKA_ULOH_CESTINA,
  OKRUHY_CESTINY,
  najdiOkruhCestina,
  ulohyProOkruhCestina,
} from './banka';
import {
  prazdnaOdpovedCestina,
  type KodChybyCestina,
  type OdpovedCestina,
  type OkruhCestinaId,
  type UlohaCestina,
  type VysledekVyhodnoceniCestina,
} from './typy';
import { jePrazdnaOdpovedCestina, vyhodnotOdpovedCestina } from './vyhodnoceni';

export interface PolozkaVyhodnoceniCestina {
  uloha: UlohaCestina;
  odpoved: OdpovedCestina;
  vysledek: VysledekVyhodnoceniCestina;
  stav: StavOkruhu;
  doporucenyCasSek: number;
}

export interface DoporuceniOkruhuCestina {
  okruhId: OkruhCestinaId;
  nazevOkruhu: string;
  vahaVTestu: string;
  duvod: string;
  stav: StavOkruhu;
  odkazMaterial: OdkazNaMaterial;
}

export interface AnonymniZaznamChybyCestina {
  ulohaId: string;
  okruhId: OkruhCestinaId;
  vysledek: KodChybyCestina | 'vynechano';
  casSekundy: number;
  pouzitaNapoveda: boolean;
}

export interface AnonymniSouhrnRelaceCestina {
  datum: string;
  rocnik: Rocnik;
  predmet: 'cestina';
  rezim: 'diagnostika' | 'petiminutovka';
  polozky: AnonymniZaznamChybyCestina[];
}

export interface VysledekDiagnostikyCestina {
  celkem: number;
  spravne: number;
  vynechano: number;
  celkovyCasSek: number;
  polozky: PolozkaVyhodnoceniCestina[];
  doporuceni: DoporuceniOkruhuCestina[];
  slabeOkruhy: OkruhCestinaId[];
  anonymniSouhrn: AnonymniSouhrnRelaceCestina;
}

/** Deterministická „Dnešní pětiminutovka“ z češtiny — 5 úloh (po 1 z každého okruhu). */
export function sestavPetiminutovkuCestina(datumIso: string): UlohaCestina[] {
  const seed = denniSeed(`cj:${datumIso}`, 9);
  const rng = vytvorRng(seed);
  const poradiOkruhu = rng.zamichej(OKRUHY_CESTINY);
  return poradiOkruhu.map((okruh) => {
    const dostupne = ulohyProOkruhCestina(okruh.id);
    const idx = rng.cele(0, dostupne.length - 1);
    return dostupne[idx];
  });
}

/** Krátká diagnostika z češtiny — po 1 úloze z každého z 5 okruhů. */
export function sestavDiagnostikuCestina(zakladniSeed: number): UlohaCestina[] {
  const rng = vytvorRng(zakladniSeed || 1);
  return OKRUHY_CESTINY.map((okruh) => {
    const dostupne = ulohyProOkruhCestina(okruh.id);
    const idx = rng.cele(0, dostupne.length - 1);
    return dostupne[idx];
  });
}

/** Cílená sada 4–6 úloh z vybraných slabých okruhů (bez duplicit v rámci jedné sady). */
export function sestavSlabaMistaCestina(
  okruhIds: readonly OkruhCestinaId[],
  zakladniSeed: number,
  vynechatIds: readonly string[] = [],
): UlohaCestina[] {
  const rng = vytvorRng(zakladniSeed || 1);
  const ciloveOkruhy = okruhIds.length > 0 ? okruhIds : OKRUHY_CESTINY.map((o) => o.id);
  const vynechane = new Set(vynechatIds);
  const pocet = Math.min(6, Math.max(4, ciloveOkruhy.length));
  const vybrane: UlohaCestina[] = [];
  const pouzite = new Set<string>();

  for (let i = 0; i < pocet; i++) {
    const okruhId = ciloveOkruhy[i % ciloveOkruhy.length];
    const vsechny = ulohyProOkruhCestina(okruhId);
    const cerstve = vsechny.filter((u) => !pouzite.has(u.id) && !vynechane.has(u.id));
    const zalozni = vsechny.filter((u) => !pouzite.has(u.id));
    const zdroj = cerstve.length > 0 ? cerstve : zalozni.length > 0 ? zalozni : vsechny;
    const uloha = zdroj[rng.cele(0, zdroj.length - 1)];
    if (uloha) {
      vybrane.push(uloha);
      pouzite.add(uloha.id);
    }
  }
  return vybrane;
}

/** Vrátí jinou úlohu ze stejného okruhu pro okamžité ověření po chybě. */
export function dalsiPodobnaUlohaCestina(
  okruhId: OkruhCestinaId,
  aktualniId: string,
  vynechatIds: readonly string[] = [],
): UlohaCestina | null {
  const vsechny = ulohyProOkruhCestina(okruhId);
  const vynechane = new Set([aktualniId, ...vynechatIds]);
  const jine = vsechny.filter((u) => !vynechane.has(u.id));
  if (jine.length > 0) return jine[0];
  const alesponJina = vsechny.find((u) => u.id !== aktualniId);
  return alesponJina ?? null;
}

export function vyhodnotDiagnostikuCestina(
  datumIso: string,
  rezim: 'diagnostika' | 'petiminutovka',
  ulohy: readonly UlohaCestina[],
  odpovedi: readonly OdpovedCestina[],
): VysledekDiagnostikyCestina {
  const polozky: PolozkaVyhodnoceniCestina[] = [];
  let spravne = 0;
  let vynechano = 0;
  let celkovyCasSek = 0;

  for (let i = 0; i < ulohy.length; i++) {
    const uloha = ulohy[i];
    const odp = odpovedi[i] ?? prazdnaOdpovedCestina();
    const def = najdiOkruhCestina(uloha.okruhId);
    const doporucenyCasSek = def?.doporucenyCasSek ?? 100;
    const prazdne = jePrazdnaOdpovedCestina(uloha, odp);
    const vysledek = vyhodnotOdpovedCestina(uloha, odp);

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

  const vahaStavu: Record<StavOkruhu, number> = {
    'k-procviceni': 30,
    vynechano: 25,
    pomale: 10,
    zvladnuto: 0,
  };

  const kandidati = polozky
    .filter((p) => p.stav !== 'zvladnuto')
    .sort((a, b) => {
      const defA = najdiOkruhCestina(a.uloha.okruhId);
      const defB = najdiOkruhCestina(b.uloha.okruhId);
      const skoreA = vahaStavu[a.stav] + (defA?.prioritaDoporuceni ?? 3);
      const skoreB = vahaStavu[b.stav] + (defB?.prioritaDoporuceni ?? 3);
      return skoreB - skoreA;
    });

  const videno = new Set<OkruhCestinaId>();
  const doporuceni: DoporuceniOkruhuCestina[] = [];
  const slabeOkruhy: OkruhCestinaId[] = [];

  for (const p of kandidati) {
    if (videno.has(p.uloha.okruhId)) continue;
    videno.add(p.uloha.okruhId);
    slabeOkruhy.push(p.uloha.okruhId);

    if (doporuceni.length < 3) {
      const def = najdiOkruhCestina(p.uloha.okruhId);
      let duvod =
        'Jedna chyba v krátké sadě je podnět k ověření. Zkuste ještě 2 až 3 další úlohy z tohoto okruhu.';
      if (p.stav === 'vynechano') {
        duvod = 'Úloha zůstala nevyplněná. Vyplatí se vyzkoušet alespoň základní krok.';
      } else if (p.stav === 'pomale') {
        duvod =
          p.odpoved.pouziteNapovedy > 0
            ? 'Zvládnuto až s nápovědou. Krátké procvičení zpevní samostatný postup.'
            : `Správně, ale trvalo ${p.odpoved.casSekundy} s. Krátký trénink zrychlí orientaci pro ostrý limit.`;
      } else if (!p.vysledek.spravne && p.vysledek.detailSlov) {
        const { prehlednute, navicOznacene, spatneOpravene } = p.vysledek.detailSlov;
        if (prehlednute.length === 0 && navicOznacene.length > 0 && spatneOpravene.length === 0) {
          duvod =
            'Chyby v textu jste našli, ale označili jste i správné slovo navíc. Pozor na past s domnělou chybou.';
        } else if (prehlednute.length > 0 && navicOznacene.length > 0) {
          duvod =
            'Část chyb v textu unikla a zároveň jste označili správné slovo navíc. Čtěte text po slovech a ověřujte pravidlo před označením.';
        } else if (prehlednute.length > 0) {
          duvod =
            'Část pravopisných chyb v textu unikla. Pomůže číst text po slovech a hlídat shodu podmětu s přísudkem.';
        } else if (spatneOpravene.length > 0) {
          duvod =
            'Chybná slova jste našli, ale v zapsané opravě zůstala chyba. Zkontrolujte správný tvar a pravidlo.';
        }
      } else if (!p.vysledek.spravne && p.vysledek.detailAnoNe) {
        const pocetSpravnych = p.vysledek.detailAnoNe.filter((d) => d.spravne).length;
        const pocetNevyplnenych = p.vysledek.detailAnoNe.filter(
          (d) => d.odpovedUzivatele === null,
        ).length;
        if (pocetSpravnych === 0) {
          duvod =
            'Žádné z tvrzení nesedělo. U každého tvrzení hledejte přesnou větu v textu, která ho dokládá.';
        } else if (pocetNevyplnenych > 0) {
          duvod =
            'Část tvrzení zůstala nevyplněná. U každého tvrzení ověřte oporu přímo v textu.';
        } else {
          duvod =
            'Část tvrzení seděla, část ne. U každého tvrzení hledejte přesnou větu v textu, která ho dokládá.';
        }
      }

      doporuceni.push({
        okruhId: p.uloha.okruhId,
        nazevOkruhu: p.uloha.nazevOkruhu,
        vahaVTestu: def?.vahaVTestu ?? 'okruh JPZ',
        duvod,
        stav: p.stav,
        odkazMaterial: p.uloha.odkazMaterial,
      });
    }
  }

  const anonymniSouhrn: AnonymniSouhrnRelaceCestina = {
    datum: datumIso,
    rocnik: 9,
    predmet: 'cestina',
    rezim,
    polozky: polozky.map((p) => ({
      ulohaId: p.uloha.id,
      okruhId: p.uloha.okruhId,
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
    slabeOkruhy,
    anonymniSouhrn,
  };
}

export { BANKA_ULOH_CESTINA, OKRUHY_CESTINY };
