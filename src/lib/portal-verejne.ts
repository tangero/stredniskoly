import { unstable_cache } from 'next/cache';
import { dotaz, jeDbNastavena } from './novinky-db';
import { vytvorChraneneCteniDb } from './db-ochrana';
import { verejniSpravci, type VerejnySpravce } from './portal-ucty';
import { TAG_SPRAVCI } from './portal-api';

// ============================================================================
// Veřejné „Profil spravuje“ (docs/ucty-portalu-skol-2027.md, oddíl 3).
// Jeden dotaz pro celý web v cache s tagem; změna správce nebo odvolání
// souhlasu cache zneplatní. Platnost 12 hodin, viz portal-profil-verejne.ts.
// Bez databáze (build, náhled) se nic nezobrazí a nic nespadne.
// ============================================================================

const nactiSpravce = unstable_cache(
  async (): Promise<Record<string, VerejnySpravce>> => {
    const seznam = await verejniSpravci({ dotaz });
    return Object.fromEntries(seznam.map((s) => [s.redizo, s]));
  },
  ['portal-verejni-spravci'],
  { tags: [TAG_SPRAVCI], revalidate: 43200 },
);

const ctiSpravce = vytvorChraneneCteniDb<Record<string, VerejnySpravce>>({
  jeDbNastavena,
  nacti: nactiSpravce,
  zaloha: () => ({}),
  zpravaChyby: '❌ Portál: veřejní správci nejdou načíst',
});

export async function vsichniVerejniSpravci(): Promise<Record<string, VerejnySpravce>> {
  return ctiSpravce();
}

export async function spravceProfilu(redizo: string): Promise<VerejnySpravce | null> {
  return (await vsichniVerejniSpravci())[redizo] ?? null;
}

/** Text „Profil spravuje …“ pro stránku školy i /pro-skoly. */
export function profilSpravujeText(s: VerejnySpravce): string {
  if (!s.jmeno) return 'Profil spravuje škola';
  return `Profil spravuje ${s.jmeno}${s.funkce ? `, ${s.funkce}` : ''}`;
}
