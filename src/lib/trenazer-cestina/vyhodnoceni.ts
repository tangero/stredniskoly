import type {
  OdpovedCestina,
  UlohaCestina,
  VysledekVyhodnoceniCestina,
} from './typy';

export interface TokenTextu {
  text: string;
  jeSlovo: boolean;
  /** Pořadový index slova (0-based), pro neslovní tokeny `null`. */
  wordIndex: number | null;
}

const VZOR_TOKENU = /([\p{L}\p{N}]+|[^\p{L}\p{N}]+)/gu;
const VZOR_SLOVA = /^[\p{L}\p{N}]+$/u;

/**
 * Rozdělí výchozí text na interaktivní slova (včetně české diakritiky) a oddělovače.
 * Každé slovo má vlastní `wordIndex`, takže lze jednoznačně určit konkrétní výskyt
 * i v textu, kde se stejné slovo objevuje víckrát.
 */
export function tokenizujText(text: string): TokenTextu[] {
  const tokeny: TokenTextu[] = [];
  let wordIndex = 0;
  for (const shoda of text.matchAll(VZOR_TOKENU)) {
    const cast = shoda[0];
    if (VZOR_SLOVA.test(cast)) {
      tokeny.push({ text: cast, jeSlovo: true, wordIndex });
      wordIndex++;
    } else {
      tokeny.push({ text: cast, jeSlovo: false, wordIndex: null });
    }
  }
  return tokeny;
}

/** Očistí napsanou opravu slova pro porovnání (zachová diakritiku, odstraní okolní mezery a interpunkci). */
export function normalizujOpravu(text: string): string {
  return text
    .trim()
    .replace(/^[.,;:!?„“"'()–—-]+|[.,;:!?„“"'()–—-]+$/g, '')
    .toLocaleLowerCase('cs-CZ');
}

export function jePrazdnaOdpovedCestina(uloha: UlohaCestina, odp: OdpovedCestina): boolean {
  if (uloha.typ === 'vyber') {
    return odp.vybranaMoznost === null;
  }
  if (uloha.typ === 'ano_ne') {
    const tvrzeni = uloha.tvrzeni ?? [];
    return tvrzeni.every((t) => odp.anoNe[t.id] === undefined || odp.anoNe[t.id] === null);
  }
  return odp.oznaceneIndexy.length === 0;
}

export function vyhodnotOdpovedCestina(
  uloha: UlohaCestina,
  odp: OdpovedCestina,
): VysledekVyhodnoceniCestina {
  if (jePrazdnaOdpovedCestina(uloha, odp)) {
    return {
      spravne: false,
      zprava: 'Nejprve zadejte nebo vyberte odpověď.',
      kodChyby: 'prazdne',
    };
  }

  if (uloha.typ === 'vyber') {
    const spravne = odp.vybranaMoznost === uloha.spravnyIndex;
    return {
      spravne,
      zprava: spravne
        ? 'Správně.'
        : 'Tato možnost nesedí. Projděte si vysvětlení a zkuste podobnou úlohu.',
      kodChyby: spravne ? 'spravne' : 'chybna_odpoved',
    };
  }

  if (uloha.typ === 'ano_ne') {
    const tvrzeni = uloha.tvrzeni ?? [];
    const detailAnoNe = tvrzeni.map((t) => {
      const volba = odp.anoNe[t.id] ?? null;
      return {
        id: t.id,
        spravne: volba === t.spravne,
        odpovedUzivatele: volba,
      };
    });
    const pocetSpravne = detailAnoNe.filter((d) => d.spravne).length;
    const nevyplneno = detailAnoNe.filter((d) => d.odpovedUzivatele === null).length;

    if (pocetSpravne === tvrzeni.length) {
      return {
        spravne: true,
        zprava: `Správně, všechna ${tvrzeni.length} tvrzení jsou určena přesně.`,
        kodChyby: 'spravne',
        detailAnoNe,
      };
    }

    if (nevyplneno > 0) {
      return {
        spravne: false,
        zprava: `Správně ${pocetSpravne} z ${tvrzeni.length} (${nevyplneno} bez odpovědi). Doplňte zbývající tvrzení.`,
        kodChyby: 'castecne',
        detailAnoNe,
      };
    }

    return {
      spravne: false,
      zprava: `Správně ${pocetSpravne} ze ${tvrzeni.length} tvrzení. Podívejte se na zvýrazněnou oporu v textu.`,
      kodChyby: pocetSpravne > 0 ? 'castecne' : 'chybna_odpoved',
      detailAnoNe,
    };
  }

  // typ === 'oznaceni_slov'
  const chyby = uloha.chybyVTextu ?? [];
  const mapaChyb = new Map(chyby.map((c) => [c.indexSlova, c]));
  const oznaceno = new Set(odp.oznaceneIndexy);

  const spravneOznacene: number[] = [];
  const prehlednute: number[] = [];
  const navicOznacene: number[] = [];
  const spatneOpravene: number[] = [];

  for (const chyba of chyby) {
    if (oznaceno.has(chyba.indexSlova)) {
      spravneOznacene.push(chyba.indexSlova);
      const napsana = odp.opravySlov[chyba.indexSlova];
      if (napsana !== undefined && napsana.trim().length > 0) {
        const cil = normalizujOpravu(napsana);
        const povolene = [chyba.spravnyTvar, ...(chyba.alternativy ?? [])].map(normalizujOpravu);
        if (!povolene.includes(cil)) {
          spatneOpravene.push(chyba.indexSlova);
        }
      }
    } else {
      prehlednute.push(chyba.indexSlova);
    }
  }

  for (const idx of oznaceno) {
    if (!mapaChyb.has(idx)) {
      navicOznacene.push(idx);
    }
  }

  const detailSlov = {
    spravneOznacene,
    prehlednute,
    navicOznacene,
    spatneOpravene,
  };

  if (
    prehlednute.length === 0 &&
    navicOznacene.length === 0 &&
    spatneOpravene.length === 0
  ) {
    return {
      spravne: true,
      zprava: `Správně, našli jste všechna ${chyby.length} chybná slova bez zbytečných zásahů.`,
      kodChyby: 'spravne',
      detailSlov,
    };
  }

  if (navicOznacene.length > 0 && prehlednute.length === 0 && spatneOpravene.length === 0) {
    return {
      spravne: false,
      zprava: `Všechny chyby jste našli, ale označili jste ${navicOznacene.length} správné slovo navíc.`,
      kodChyby: 'neopravnena_oprava',
      detailSlov,
    };
  }

  if (spatneOpravene.length > 0 && prehlednute.length === 0 && navicOznacene.length === 0) {
    return {
      spravne: false,
      zprava: 'Chybná slova jste našli správně, ale v zapsané opravě zůstala chyba.',
      kodChyby: 'chybna_oprava',
      detailSlov,
    };
  }

  const casti: string[] = [
    `Nalezeno ${spravneOznacene.length} ze ${chyby.length} chyb`,
  ];
  if (prehlednute.length > 0) casti.push(`${prehlednute.length} přehlédnuto`);
  if (navicOznacene.length > 0) casti.push(`${navicOznacene.length} správné slovo označeno navíc`);
  if (spatneOpravene.length > 0) casti.push(`${spatneOpravene.length} chybně opraveno`);

  return {
    spravne: false,
    zprava: `${casti.join(', ')}.`,
    kodChyby: navicOznacene.length > prehlednute.length ? 'neopravnena_oprava' : 'prehlednuta_chyba',
    detailSlov,
  };
}
