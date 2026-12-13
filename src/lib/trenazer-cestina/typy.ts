import type { OdkazNaMaterial, Rocnik } from '@/lib/trenazer/typy';

export type OkruhCestinaId =
  | 'b1-porozumeni'
  | 'c2-chyby-v-textu'
  | 'c1-veta-s-chybou'
  | 'd2-spisovnost'
  | 'd1-slovni-druhy';

export type TypUlohyCestina = 'ano_ne' | 'oznaceni_slov' | 'vyber';

export interface TvrzeniAnoNe {
  id: string;
  text: string;
  spravne: boolean;
  /** Přesný úsek z výchozího textu, který odpověď dokládá (zvýrazní se po vyhodnocení). */
  opora?: string;
  vysvetleni: string;
}

export interface ChybaVTextu {
  /** Pořadový index slova (0-based) v `tokenizujText(vychoziText)` — řeší i opakující se slova. */
  indexSlova: number;
  /** Chybné slovo přesně tak, jak se objevuje ve výchozím textu (pro strojovou kontrolu testem). */
  chybneSlovo: string;
  /** Kanonická správná oprava. */
  spravnyTvar: string;
  /** Případné další uznávané tvary. */
  alternativy?: string[];
  pravidlo: string;
}

export interface UlohaCestina {
  id: string;
  rocnik: Rocnik;
  okruhId: OkruhCestinaId;
  kodOkruhu: 'B1' | 'C2' | 'C1' | 'D2' | 'D1';
  nazevOkruhu: string;
  typ: TypUlohyCestina;
  zadani: string;
  vychoziText?: string;
  /** Pro `typ === 'ano_ne'`: 4 tvrzení ANO/NE k výchozímu textu. */
  tvrzeni?: TvrzeniAnoNe[];
  /** Pro `typ === 'oznaceni_slov'`: přesné pozice chybných slov a jejich opravy. */
  chybyVTextu?: ChybaVTextu[];
  /** Pro `typ === 'vyber'`: 4 možnosti A–D a index správné. */
  moznosti?: string[];
  spravnyIndex?: number;
  /** Postupné nápovědy a rozbor (stejná logika jako v matematice). */
  krokyReseni: string[];
  odkazMaterial: OdkazNaMaterial;
  /** Stav odborné redakční kontroly (pilotní návrhy vs. schválené češtinářem). */
  stavRedakce: 'navrh' | 'schvaleno';
}

export interface OkruhCestinaDefinice {
  id: OkruhCestinaId;
  kod: 'B1' | 'C2' | 'C1' | 'D2' | 'D1';
  nazev: string;
  typ: TypUlohyCestina;
  vahaVTestu: string;
  prioritaDoporuceni: number;
  doporucenyCasSek: number;
  odkazMaterial: OdkazNaMaterial;
}

export interface OdpovedCestina {
  anoNe: Record<string, boolean | null>;
  oznaceneIndexy: number[];
  opravySlov: Record<number, string>;
  vybranaMoznost: number | null;
  casSekundy: number;
  pouziteNapovedy: number;
}

export type KodChybyCestina =
  | 'spravne'
  | 'prazdne'
  | 'castecne'
  | 'chybna_odpoved'
  | 'prehlednuta_chyba'
  | 'neopravnena_oprava'
  | 'chybna_oprava';

export interface VysledekVyhodnoceniCestina {
  spravne: boolean;
  zprava: string;
  kodChyby: KodChybyCestina;
  detailAnoNe?: {
    id: string;
    spravne: boolean;
    odpovedUzivatele: boolean | null;
  }[];
  detailSlov?: {
    spravneOznacene: number[];
    prehlednute: number[];
    navicOznacene: number[];
    spatneOpravene: number[];
  };
}

export function prazdnaOdpovedCestina(): OdpovedCestina {
  return {
    anoNe: {},
    oznaceneIndexy: [],
    opravySlov: {},
    vybranaMoznost: null,
    casSekundy: 0,
    pouziteNapovedy: 0,
  };
}
