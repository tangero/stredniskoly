import type { PolozkaHledani } from '@/types/school';

/**
 * Kompaktní tabulkový formát odpovědi `/api/hledani-v1` (`/api/hledani` dál vrací prosté pole).
 *
 * Nahrazuje pole tisíců objektů s opakujícími se názvy klíčů a hodnotami
 * sdílenými slovníky a pozičními řádky bez koncových prázdných polí.
 */
export interface KompaktHledani {
  v: 1;
  /** Sdílené slovníky opakujících se textových hodnot (index → hodnota). */
  n: string[];  // nazev a nazev_display
  o: string[];  // obor
  ob: string[]; // obec
  k: string[];  // kraj
  kk: string[]; // kraj_kod
  ok: string[]; // okres
  a: string[];  // adresa
  t: string[];  // typ
  d: string[];  // druh_oboru
  /** Řádky položek v pevném pořadí sloupců bez koncových `null` hodnot. */
  r: unknown[][];
}

function vytvorSlovnik() {
  const list: string[] = [];
  const map = new Map<string, number>();
  return {
    list,
    index(hodnota: string): number {
      const existujici = map.get(hodnota);
      if (existujici !== undefined) return existujici;
      const idx = list.length;
      list.push(hodnota);
      map.set(hodnota, idx);
      return idx;
    },
  };
}

/**
 * Zabalí pole `PolozkaHledani[]` do bezztrátového tabulkového formátu `{ v: 1, ..., r: [...] }`.
 */
export function zabalPolozkyHledani(polozky: PolozkaHledani[]): KompaktHledani {
  const n = vytvorSlovnik();
  const o = vytvorSlovnik();
  const ob = vytvorSlovnik();
  const k = vytvorSlovnik();
  const kk = vytvorSlovnik();
  const ok = vytvorSlovnik();
  const a = vytvorSlovnik();
  const t = vytvorSlovnik();
  const d = vytvorSlovnik();

  const r: unknown[][] = new Array(polozky.length);
  for (let i = 0; i < polozky.length; i++) {
    const p = polozky[i];
    const row: unknown[] = [
      p.id,
      n.index(p.nazev),
      o.index(p.obor),
      ob.index(p.obec),
      k.index(p.kraj),
      kk.index(p.kraj_kod),
      ok.index(p.okres),
      a.index(p.adresa),
      t.index(p.typ),
      p.delka_studia,
      p.nazev_display !== undefined ? n.index(p.nazev_display) : null,
      p.zamereni !== undefined ? p.zamereni : null,
      p.adresa_stranky !== undefined ? p.adresa_stranky : null,
      p.druh_oboru !== undefined ? d.index(p.druh_oboru) : null,
    ];
    while (row.length > 10 && row[row.length - 1] === null) {
      row.pop();
    }
    r[i] = row;
  }

  return {
    v: 1,
    n: n.list,
    o: o.list,
    ob: ob.list,
    k: k.list,
    kk: kk.list,
    ok: ok.list,
    a: a.list,
    t: t.list,
    d: d.list,
    r,
  };
}

function jeKompaktHledani(vstup: unknown): vstup is KompaktHledani {
  if (!vstup || typeof vstup !== 'object') return false;
  const obj = vstup as Record<string, unknown>;
  return (
    obj.v === 1 &&
    Array.isArray(obj.r) &&
    Array.isArray(obj.n) &&
    Array.isArray(obj.o) &&
    Array.isArray(obj.ob) &&
    Array.isArray(obj.k) &&
    Array.isArray(obj.kk) &&
    Array.isArray(obj.ok) &&
    Array.isArray(obj.a) &&
    Array.isArray(obj.t) &&
    Array.isArray(obj.d)
  );
}

/**
 * Rozbalí kompaktní tabulkový JSON z `/api/hledani` zpět na bezztrátově totožné `PolozkaHledani[]`.
 * Pokud dostane původní prosté pole, vrátí ho přímo pro zpětnou kompatibilitu.
 */
export function rozbalPolozkyHledani(vstup: unknown): PolozkaHledani[] {
  if (Array.isArray(vstup)) {
    return vstup as PolozkaHledani[];
  }
  if (!jeKompaktHledani(vstup)) {
    throw new Error('Neplatný formát dat vyhledávání.');
  }

  const { n, o, ob, k, kk, ok, a, t, d, r } = vstup;
  const vysledek: PolozkaHledani[] = new Array(r.length);
  for (let i = 0; i < r.length; i++) {
    const row = r[i];
    const polozka: PolozkaHledani = {
      id: row[0] as string,
      nazev: n[row[1] as number],
      obor: o[row[2] as number],
      obec: ob[row[3] as number],
      kraj: k[row[4] as number],
      kraj_kod: kk[row[5] as number],
      okres: ok[row[6] as number],
      adresa: a[row[7] as number],
      typ: t[row[8] as number],
      delka_studia: row[9] as number,
    };

    const nazevDisplayIdx = row[10];
    if (typeof nazevDisplayIdx === 'number') {
      polozka.nazev_display = n[nazevDisplayIdx];
    }
    const zamereni = row[11];
    if (typeof zamereni === 'string') {
      polozka.zamereni = zamereni;
    }
    const adresaStranky = row[12];
    if (typeof adresaStranky === 'string') {
      polozka.adresa_stranky = adresaStranky;
    }
    const druhOboruIdx = row[13];
    if (typeof druhOboruIdx === 'number') {
      polozka.druh_oboru = d[druhOboruIdx];
    }

    vysledek[i] = polozka;
  }

  return vysledek;
}
