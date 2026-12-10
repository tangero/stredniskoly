/**
 * Dvouvrstvé vyhodnocení odpovědí bez externích závislostí (Etapa 1):
 * 1. Přesná racionální aritmetika (zlomky nad `number`, krácené přes NSD) pro celá čísla, desetinná
 *    čísla s čárkou/tečkou, zlomky a smíšená čísla.
 * 2. Symbolický vyhodnocovač jedno-proměnných polynomů (x, a, y, n) pro
 *    úpravy výrazů včetně kontroly zjednodušeného tvaru bez závorek.
 *
 * Rozhraní `vyhodnotOdpoved` je připravené pro případné doplnění
 * `@cortex-js/compute-engine` (MIT) v Etapě 2 pro obecné lomené výrazy.
 */

import type { Uloha, VysledekVyhodnoceni } from './typy';

export interface Zlomek {
  c: number;
  j: number;
}

export function nsd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function zkratZlomek(c: number, j: number): Zlomek {
  if (j === 0 || !Number.isFinite(c) || !Number.isFinite(j)) {
    throw new Error('Neplatný zlomek');
  }
  const znamenko = j < 0 ? -1 : 1;
  const c2 = Math.round(c) * znamenko;
  const j2 = Math.round(j) * znamenko;
  const d = nsd(c2, j2);
  const vyslC = c2 / d;
  return { c: Object.is(vyslC, -0) ? 0 : vyslC, j: j2 / d };
}

export function sectiZlomky(a: Zlomek, b: Zlomek): Zlomek {
  return zkratZlomek(a.c * b.j + b.c * a.j, a.j * b.j);
}

export function odectiZlomky(a: Zlomek, b: Zlomek): Zlomek {
  return zkratZlomek(a.c * b.j - b.c * a.j, a.j * b.j);
}

export function vynasobZlomky(a: Zlomek, b: Zlomek): Zlomek {
  return zkratZlomek(a.c * b.c, a.j * b.j);
}

export function vydelZlomky(a: Zlomek, b: Zlomek): Zlomek {
  if (b.c === 0) throw new Error('Dělení nulou');
  return zkratZlomek(a.c * b.j, a.j * b.c);
}

export function zlomkyRovny(a: Zlomek, b: Zlomek): boolean {
  return a.c === b.c && a.j === b.j;
}

export function formatZlomek(z: Zlomek): string {
  const s = zkratZlomek(z.c, z.j);
  const zaporne = s.c < 0;
  const absC = zaporne ? -s.c : s.c;
  const telo = s.j === 1 ? String(absC) : `${absC}/${s.j}`;
  return zaporne ? `−${telo}` : telo;
}

function normalizujZnaky(vstup: string): string {
  return vstup
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/[·×]/g, '*')
    .replace(/:/g, '/')
    .trim();
}

function odrizniJednotku(text: string, jednotka?: string): string {
  let s = text.trim();
  if (jednotka) {
    const jNorm = jednotka.trim().toLowerCase();
    const sLow = s.toLowerCase();
    if (sLow.endsWith(jNorm)) {
      s = s.slice(0, s.length - jNorm.length).trim();
    } else if (jNorm === 'cm²' && sLow.endsWith('cm2')) {
      s = s.slice(0, s.length - 3).trim();
    } else if (jNorm === 'm²' && sLow.endsWith('m2')) {
      s = s.slice(0, s.length - 2).trim();
    } else if (jNorm === 'kč' && sLow.endsWith('kc')) {
      s = s.slice(0, s.length - 2).trim();
    }
  }
  if (s.endsWith('%')) {
    s = s.slice(0, -1).trim();
  }
  return s;
}

function parsujDesetinne(token: string): Zlomek | null {
  const cisty = token.replace(/\s+/g, '').replace(',', '.');
  const m = cisty.match(/^([+-])?(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  const zaporne = m[1] === '-';
  const cela = m[2];
  const des = m[3] ?? '';
  if (cela.length + des.length > 12) return null;
  const j = 10 ** des.length;
  const absC = Number(cela + des);
  if (!Number.isSafeInteger(absC) || !Number.isSafeInteger(j)) return null;
  return zkratZlomek(zaporne ? -absC : absC, j);
}

/**
 * Parsuje celé číslo, desetinné číslo (s čárkou i tečkou), zlomek (`3/4`)
 * nebo smíšené číslo (`1 1/2`, `-2 3/4`), volitelně s jednotkou.
 */
export function parsujCislo(vstup: string, jednotka?: string): Zlomek | null {
  const s = odrizniJednotku(normalizujZnaky(vstup), jednotka);
  if (!s) return null;

  // Smíšené číslo: např. "1 1/2" nebo "-2 3/4"
  const smisene = s.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (smisene) {
    const cele = Number(smisene[1]);
    const cit = Number(smisene[2]);
    const jmen = Number(smisene[3]);
    if (!Number.isSafeInteger(cele) || !Number.isSafeInteger(cit) || !Number.isSafeInteger(jmen) || jmen === 0) {
      return null;
    }
    const zaporne = smisene[1].startsWith('-');
    const absCele = Math.abs(cele);
    const celkem = absCele * jmen + cit;
    return zkratZlomek(zaporne ? -celkem : celkem, jmen);
  }

  // Zlomek: např. "-3/4" nebo "1,5 / 2"
  if (s.includes('/')) {
    const casti = s.split('/');
    if (casti.length !== 2) return null;
    const a = parsujDesetinne(casti[0]);
    const b = parsujDesetinne(casti[1]);
    if (!a || !b || b.c === 0) return null;
    return vydelZlomky(a, b);
  }

  return parsujDesetinne(s);
}

// ============================================================================
// Symbolický vyhodnocovač polynomů v jedné proměnné (stupně <= 4)
// ============================================================================

type Polynom = Map<number, Zlomek>; // stupeň -> racionální koeficient

const NULA: Zlomek = { c: 0, j: 1 };
const JEDNA: Zlomek = { c: 1, j: 1 };

function polyKonst(z: Zlomek): Polynom {
  const p: Polynom = new Map();
  if (z.c !== 0) p.set(0, zkratZlomek(z.c, z.j));
  return p;
}

function polyPromenna(): Polynom {
  return new Map([[1, JEDNA]]);
}

function polySecti(a: Polynom, b: Polynom, znamenko: 1 | -1 = 1): Polynom {
  const vysl: Polynom = new Map(a);
  for (const [deg, koef] of b.entries()) {
    const soucasny = vysl.get(deg) ?? NULA;
    const novy = sectiZlomky(soucasny, { c: koef.c * znamenko, j: koef.j });
    if (novy.c === 0) vysl.delete(deg);
    else vysl.set(deg, novy);
  }
  return vysl;
}

function polyNasob(a: Polynom, b: Polynom): Polynom {
  const vysl: Polynom = new Map();
  for (const [d1, k1] of a.entries()) {
    for (const [d2, k2] of b.entries()) {
      const deg = d1 + d2;
      if (deg > 6) throw new Error('Příliš vysoký stupeň polynomu');
      const soucin = vynasobZlomky(k1, k2);
      const soucasny = vysl.get(deg) ?? NULA;
      const novy = sectiZlomky(soucasny, soucin);
      if (novy.c === 0) vysl.delete(deg);
      else vysl.set(deg, novy);
    }
  }
  return vysl;
}

function polyMocnina(zaklad: Polynom, exp: number): Polynom {
  if (!Number.isInteger(exp) || exp < 0 || exp > 4) {
    throw new Error('Nepodporovaný exponent');
  }
  let vysl = polyKonst(JEDNA);
  for (let i = 0; i < exp; i++) {
    vysl = polyNasob(vysl, zaklad);
  }
  return vysl;
}

type Token =
  | { typ: 'num'; hodnota: Zlomek }
  | { typ: 'var'; nazev: string }
  | { typ: 'op'; znak: '+' | '-' | '*' | '/' | '^' }
  | { typ: 'lp' }
  | { typ: 'rp' };

function tokenizujVyraz(vstup: string): { tokeny: Token[]; promenna: string | null } | null {
  const s = normalizujZnaky(vstup)
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/\s+/g, '');
  if (!s) return null;

  const surove: Token[] = [];
  let promenna: string | null = null;
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\d/.test(ch)) {
      let j = i;
      while (j < s.length && /[\d.,]/.test(s[j])) j++;
      const z = parsujDesetinne(s.slice(i, j));
      if (!z) return null;
      surove.push({ typ: 'num', hodnota: z });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      const varNazev = ch.toLowerCase();
      if (promenna && promenna !== varNazev) return null;
      promenna = varNazev;
      surove.push({ typ: 'var', nazev: varNazev });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      surove.push({ typ: 'op', znak: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      surove.push({ typ: 'lp' });
      i++;
      continue;
    }
    if (ch === ')') {
      surove.push({ typ: 'rp' });
      i++;
      continue;
    }
    return null;
  }

  // Doplnění implicitního násobení: 2x, 3(x+1), (x+1)(x-1), x(x+2), )x
  const tokeny: Token[] = [];
  for (let k = 0; k < surove.length; k++) {
    const t = surove[k];
    if (k > 0) {
      const pred = surove[k - 1];
      const predHodnota = pred.typ === 'num' || pred.typ === 'var' || pred.typ === 'rp';
      const tedHodnota = t.typ === 'var' || t.typ === 'lp';
      const rpCislo = pred.typ === 'rp' && t.typ === 'num';
      if ((predHodnota && tedHodnota) || rpCislo) {
        tokeny.push({ typ: 'op', znak: '*' });
      }
    }
    tokeny.push(t);
  }
  return { tokeny, promenna };
}

export function parsujPolynom(vstup: string): { polynom: Polynom; promenna: string | null } | null {
  const lex = tokenizujVyraz(vstup);
  if (!lex) return null;
  const { tokeny, promenna } = lex;
  let pos = 0;

  const peek = () => tokeny[pos];
  const consume = () => tokeny[pos++];

  function parseExpr(): Polynom {
    let levy = parseTerm();
    while (peek()?.typ === 'op' && (peek() as { znak: string }).znak.match(/^[+-]$/)) {
      const op = (consume() as { typ: 'op'; znak: '+' | '-' }).znak;
      const pravy = parseTerm();
      levy = polySecti(levy, pravy, op === '+' ? 1 : -1);
    }
    return levy;
  }

  function parseTerm(): Polynom {
    let levy = parseUnary();
    while (peek()?.typ === 'op' && (peek() as { znak: string }).znak.match(/^[*/]$/)) {
      const op = (consume() as { typ: 'op'; znak: '*' | '/' }).znak;
      const pravy = parseUnary();
      if (op === '*') {
        levy = polyNasob(levy, pravy);
      } else {
        // Dělení jen nenulovou konstantou
        if (pravy.size !== 1 || !pravy.has(0)) {
          throw new Error('Dělení proměnnou není polynom');
        }
        const delitel = pravy.get(0)!;
        const prevraceny = vydelZlomky(JEDNA, delitel);
        levy = polyNasob(levy, polyKonst(prevraceny));
      }
    }
    return levy;
  }

  function parseUnary(): Polynom {
    const t = peek();
    if (t?.typ === 'op' && (t.znak === '+' || t.znak === '-')) {
      consume();
      const pod = parseUnary();
      return t.znak === '-' ? polySecti(new Map(), pod, -1) : pod;
    }
    return parsePower();
  }

  function parsePower(): Polynom {
    const zaklad = parsePrimary();
    if (peek()?.typ === 'op' && (peek() as { znak: string }).znak === '^') {
      consume();
      const expToken = consume();
      if (!expToken || expToken.typ !== 'num' || expToken.hodnota.j !== 1) {
        throw new Error('Exponent musí být celé číslo');
      }
      return polyMocnina(zaklad, expToken.hodnota.c);
    }
    return zaklad;
  }

  function parsePrimary(): Polynom {
    const t = consume();
    if (!t) throw new Error('Neočekávaný konec výrazu');
    if (t.typ === 'num') return polyKonst(t.hodnota);
    if (t.typ === 'var') return polyPromenna();
    if (t.typ === 'lp') {
      const v = parseExpr();
      if (consume()?.typ !== 'rp') throw new Error('Chybí uzavírací závorka');
      return v;
    }
    throw new Error('Neočekávaný token');
  }

  try {
    const polynom = parseExpr();
    if (pos !== tokeny.length) return null;
    return { polynom, promenna };
  } catch {
    return null;
  }
}

export function polynomyRovny(a: Polynom, b: Polynom): boolean {
  if (a.size !== b.size) return false;
  for (const [deg, koef] of a.entries()) {
    const jiny = b.get(deg);
    if (!jiny || !zlomkyRovny(koef, jiny)) return false;
  }
  return true;
}

export function vyhodnotOdpoved(
  uloha: Uloha,
  vstup: string | number,
): VysledekVyhodnoceni {
  if (uloha.typ === 'vyber') {
    const vybranyIndex = typeof vstup === 'number' ? vstup : Number(vstup);
    if (!Number.isInteger(vybranyIndex) || vybranyIndex < 0) {
      return { spravne: false, zprava: 'Vyberte jednu z možností A–D.', kodChyby: 'prazdne' };
    }
    if (vybranyIndex === uloha.spravnyIndex) {
      return { spravne: true, zprava: 'Správně.', kodChyby: 'spravne' };
    }
    return {
      spravne: false,
      zprava: `To není správná možnost. Správný výsledek je ${uloha.spravnaOdpoved}.`,
      kodChyby: 'chybna_hodnota',
    };
  }

  const text = String(vstup).trim();
  if (!text) {
    return { spravne: false, zprava: 'Zadejte nejprve svou odpověď.', kodChyby: 'prazdne' };
  }

  if (uloha.typ === 'cislo') {
    const uzivatel = parsujCislo(text, uloha.jednotka);
    const ocekavane = parsujCislo(uloha.spravnaOdpoved, uloha.jednotka);
    if (!uzivatel) {
      return {
        spravne: false,
        zprava: 'Zápis nerozpoznán. Zadejte číslo (např. 12, 3,5 nebo zlomek 3/4).',
        kodChyby: 'neplatny_zapis',
      };
    }
    if (!ocekavane) {
      return { spravne: false, zprava: 'Vnitřní chyba vyhodnocení.', kodChyby: 'neplatny_zapis' };
    }
    if (zlomkyRovny(uzivatel, ocekavane)) {
      return { spravne: true, zprava: 'Správně.', kodChyby: 'spravne' };
    }
    if (zlomkyRovny({ c: -uzivatel.c, j: uzivatel.j }, ocekavane)) {
      return {
        spravne: false,
        zprava: `Pozor na znaménko. Správný výsledek je ${uloha.spravnaOdpoved}.`,
        kodChyby: 'spatne_znamenko',
      };
    }
    return {
      spravne: false,
      zprava: `Výsledek nesedí. Správná odpověď je ${uloha.spravnaOdpoved}.`,
      kodChyby: 'chybna_hodnota',
    };
  }

  // typ === 'vyraz'
  const uzivatelPoly = parsujPolynom(text);
  const ocekavanePoly = parsujPolynom(uloha.spravnaOdpoved);
  if (!uzivatelPoly) {
    return {
      spravne: false,
      zprava: 'Výraz se nepodařilo přečíst. Zapište např. 3x + 5 nebo x^2 - 4x.',
      kodChyby: 'neplatny_zapis',
    };
  }
  if (!ocekavanePoly) {
    return { spravne: false, zprava: 'Vnitřní chyba vyhodnocení výrazu.', kodChyby: 'neplatny_zapis' };
  }

  const stejnePromenne =
    uzivatelPoly.promenna === null ||
    ocekavanePoly.promenna === null ||
    uzivatelPoly.promenna === ocekavanePoly.promenna;

  if (!stejnePromenne) {
    return {
      spravne: false,
      zprava: `Použijte stejnou proměnnou jako v zadání (${ocekavanePoly.promenna}).`,
      kodChyby: 'jina_promenna',
    };
  }

  if (!polynomyRovny(uzivatelPoly.polynom, ocekavanePoly.polynom)) {
    return {
      spravne: false,
      zprava: `Výraz není ekvivalentní. Zjednodušený tvar je ${uloha.spravnaOdpoved}.`,
      kodChyby: 'chybna_hodnota',
    };
  }

  if (uloha.vyzadujeRoznasobeni && /[()]/.test(text)) {
    return {
      spravne: false,
      zprava: 'Výraz má správnou hodnotu, ale je potřeba odstranit závorky a zjednodušit jej.',
      kodChyby: 'neroznasobeno',
    };
  }

  return {
    spravne: true,
    zprava: 'Správně — výraz odpovídá zjednodušenému tvaru.',
    kodChyby: 'spravne',
  };
}
