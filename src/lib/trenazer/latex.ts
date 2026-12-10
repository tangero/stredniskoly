/**
 * Formátování české matematické typografie pro KaTeX (`{,}` pro desetinnou
 * čárku, `\,` pro tisíce a mezeru před `%`) a převod vstupu uživatele na
 * živý matematický náhled.
 */

import type { TypUlohy } from './typy';
import { zkratZlomek, type Zlomek } from './vyhodnoceni';

/** Formátuje číslo do českého LaTeXu (`1 200` → `1\,200`, `2,5` → `2{,}5`). */
export function latexCislo(n: number): string {
  if (Object.is(n, -0) || n === 0) return '0';
  const zaporne = n < 0;
  const abs = Math.abs(n);
  const str = Number.isInteger(abs)
    ? String(abs)
    : Number(abs.toFixed(6)).toString();
  const [cela, des] = str.split('.');
  const seskupena = cela.length >= 5 ? cela.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : cela;
  const telo = des ? `${seskupena}{,}${des}` : seskupena;
  return zaporne ? `-${telo}` : telo;
}

/** Formátuje zlomek do LaTeXu (`\frac{3}{4}` nebo `-\frac{3}{4}` nebo `5`). */
export function latexZlomek(z: Zlomek): string {
  const s = zkratZlomek(z.c, z.j);
  const zaporne = s.c < 0;
  const absC = Math.abs(s.c);
  const telo = s.j === 1 ? String(absC) : `\\frac{${absC}}{${s.j}}`;
  return zaporne ? `-${telo}` : telo;
}

/** Lineární výraz `ax + b` pro LaTeX. */
export function latexLinearni(a: number, b: number, p = 'x'): string {
  const casti: string[] = [];
  if (a !== 0) {
    if (a === 1) casti.push(p);
    else if (a === -1) casti.push(`-${p}`);
    else casti.push(`${latexCislo(a)}${p}`);
  }
  if (b !== 0) {
    if (casti.length === 0) {
      casti.push(latexCislo(b));
    } else if (b > 0) {
      casti.push(`+ ${latexCislo(b)}`);
    } else {
      casti.push(`- ${latexCislo(-b)}`);
    }
  }
  return casti.length ? casti.join(' ') : '0';
}

/** Kvadratický výraz `ax^2 + bx + c` pro LaTeX. */
export function latexKvadraticky(a: number, b: number, c: number, p = 'x'): string {
  const casti: string[] = [];
  if (a !== 0) {
    if (a === 1) casti.push(`${p}^{2}`);
    else if (a === -1) casti.push(`-${p}^{2}`);
    else casti.push(`${latexCislo(a)}${p}^{2}`);
  }
  if (b !== 0) {
    if (casti.length === 0) {
      if (b === 1) casti.push(p);
      else if (b === -1) casti.push(`-${p}`);
      else casti.push(`${latexCislo(b)}${p}`);
    } else if (b === 1) {
      casti.push(`+ ${p}`);
    } else if (b === -1) {
      casti.push(`- ${p}`);
    } else if (b > 0) {
      casti.push(`+ ${latexCislo(b)}${p}`);
    } else {
      casti.push(`- ${latexCislo(-b)}${p}`);
    }
  }
  if (c !== 0) {
    if (casti.length === 0) casti.push(latexCislo(c));
    else if (c > 0) casti.push(`+ ${latexCislo(c)}`);
    else casti.push(`- ${latexCislo(-c)}`);
  }
  return casti.length ? casti.join(' ') : '0';
}

/**
 * Převede běžný klávesnicový zápis uživatele (`3/4`, `1 1/2`, `x^2 - 4x + 4`)
 * do čistého LaTeXu pro živý náhled. Vrací `null`, pokud zápis nemá žádnou
 * speciální strukturu pro náhled nebo obsahuje nepovolené znaky.
 */
export function vstupNaLatex(vstup: string, typ: TypUlohy): string | null {
  if (typ === 'vyber') return null;
  const s = vstup
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u00a0\u202f]/g, ' ')
    .trim();
  if (!s || s.length > 80) return null;
  if (/[^0-9a-zA-Z+\-*/^.,:()²³⁴·×\s%]/.test(s)) return null;

  if (typ === 'cislo') {
    // Smíšené číslo: "1 1/2", "-2 3/4"
    const smisene = s.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (smisene) {
      return `${smisene[1]}\\frac{${smisene[2]}}{${smisene[3]}}`;
    }
    // Jednoduchý zlomek: "-3/4", "1,5 / 2"
    const zlomek = s.match(/^([+-]?\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)$/);
    if (zlomek) {
      const neg = zlomek[1].startsWith('-');
      const cit = (neg ? zlomek[1].slice(1) : zlomek[1]).replace(/^\+/, '').replace(',', '{,}');
      const jmen = zlomek[2].replace(',', '{,}');
      return `${neg ? '-' : ''}\\frac{${cit}}{${jmen}}`;
    }
    return null;
  }

  // typ === 'vyraz': převedeme mocniny, zlomky a násobení
  let out = s
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/⁴/g, '^{4}')
    .replace(/\^(\d+)/g, '^{$1}')
    .replace(/[·×*]/g, ' \\cdot ')
    .replace(/(\d+),(\d+)/g, '$1{,}$2');

  // Jednoduché zlomky uvnitř výrazu (např. "1/2 x")
  out = out.replace(/(\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}');
  return out;
}
