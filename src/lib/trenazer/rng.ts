/**
 * Deterministický generátor pseudonáhodných čísel (mulberry32) a pomocné
 * funkce pro generování úloh ze seedu.
 */

export interface Rng {
  /** Rovnoměrné číslo v intervalu [0, 1). */
  next: () => number;
  /** Celé číslo v intervalu [min, max] včetně obou mezí. */
  cele: (min: number, max: number) => number;
  /** Náhodný prvek z neprázdného pole. */
  vyber: <T>(polozky: readonly T[]) => T;
  /** Vrátí novou zamíchanou kopii pole (Fisher-Yates). */
  zamichej: <T>(polozky: readonly T[]) => T[];
}

export function vytvorRng(seed: number): Rng {
  let stav = (seed >>> 0) || 1;
  const next = () => {
    stav = (stav + 0x6d2b79f5) >>> 0;
    let t = Math.imul(stav ^ (stav >>> 15), 1 | stav);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const cele = (min: number, max: number) => {
    const a = Math.ceil(min);
    const b = Math.floor(max);
    return a + Math.floor(next() * (b - a + 1));
  };
  const vyber = <T>(polozky: readonly T[]): T => polozky[Math.floor(next() * polozky.length)];
  const zamichej = <T>(polozky: readonly T[]): T[] => {
    const kopie = [...polozky];
    for (let i = kopie.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
  };
  return { next, cele, vyber, zamichej };
}

/** České skloňování počitatelných podstatných jmen: 1 jablko, 2–4 jablka, 5 jablek. */
export function sklonuj(n: number, jeden: string, dva: string, pet: string): string {
  const abs = Math.abs(n);
  if (abs === 1) return jeden;
  if (abs >= 2 && abs <= 4) return dva;
  return pet;
}

/** Formátuje číslo česky (mezera v tisících, desetinná čárka, typografické minus). */
export function formatCislo(n: number): string {
  if (Object.is(n, -0) || n === 0) return '0';
  const zaporne = n < 0;
  const abs = Math.abs(n);
  const str = Number.isInteger(abs)
    ? String(abs)
    : Number(abs.toFixed(6)).toString();
  const [cela, des] = str.split('.');
  const seskupena = cela.length >= 5 ? cela.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : cela;
  const telo = des ? `${seskupena},${des}` : seskupena;
  return zaporne ? `−${telo}` : telo;
}
