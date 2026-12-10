export type Rocnik = 5 | 7 | 9;

export type TypUlohy = 'cislo' | 'vyraz' | 'vyber';

export interface SvgNacrtek {
  sirka: number;
  vyska: number;
  popis: string;
  /** Bezpečný parametrický SVG obsah generovaný naším kódem. */
  vnitrekSvg: string;
}

export interface OdkazNaMaterial {
  slug: string;
  kotva?: string;
  popisek: string;
}

export interface Uloha {
  generatorId: string;
  seed: number;
  rocnik: Rocnik;
  okruh: string;
  nazevOkruhu: string;
  typ: TypUlohy;
  zadani: string;
  /** Volitelný matematický zápis v LaTeXu pro blokové vykreslení KaTeXem. */
  vyrazZadani?: string;
  /** Volitelný parametrický geometrický náčrtek. */
  nacrtek?: SvgNacrtek;
  /** Jednotka zobrazená vedle vstupního pole (např. „Kč“, „m“, „cm²“). */
  jednotka?: string;
  /** Nápověda pro formát zápisu odpovědi. */
  napovedaVstupu?: string;
  /** Kanonická správná odpověď pro zobrazení i vyhodnocení. */
  spravnaOdpoved: string;
  /** Pro `typ === 'vyber'`: 4 možnosti A–D a index správné. */
  moznosti?: string[];
  spravnyIndex?: number;
  /** Pro `typ === 'vyraz'`: vyžaduje zjednodušený tvar bez závorek. */
  vyzadujeRoznasobeni?: boolean;
  /** Kroky řešení přizpůsobené konkrétním vygenerovaným číslům. */
  krokyReseni: string[];
  /** Orientační význam okruhu v ostrém testu (pro doporučení v diagnostice). */
  vahaVTestu?: string;
  /** Relativní priorita doporučení (1–5; vyšší = důležitější okruh). */
  prioritaDoporuceni?: number;
  /** Volitelný odkaz na související kapitolu v pilotních studijních materiálech. */
  odkazMaterial?: OdkazNaMaterial;
}

export interface GeneratorDefinice {
  id: string;
  rocnik: Rocnik;
  okruh: string;
  nazevOkruhu: string;
  typ: TypUlohy;
  vahaVTestu: string;
  prioritaDoporuceni: number;
  doporucenyCasSek: number;
  odkazMaterial?: OdkazNaMaterial;
  vytvor: (seed: number) => Uloha;
}

export interface VysledekVyhodnoceni {
  spravne: boolean;
  zprava: string;
  kodChyby:
    | 'spravne'
    | 'prazdne'
    | 'neplatny_zapis'
    | 'spatne_znamenko'
    | 'neroznasobeno'
    | 'jina_promenna'
    | 'chybna_hodnota';
}
