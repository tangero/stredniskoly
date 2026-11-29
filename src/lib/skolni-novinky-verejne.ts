import { revalidateTag, unstable_cache } from 'next/cache';
import { after } from 'next/server';
import { jeDbNastavena } from './novinky-db';
import {
  POCET_KYBLIKU_NOVINEK,
  kyblikSkolnichNovinek,
  nactiKyblikSkolnichNovinekZDb,
  sestavNovinkySkolyZKybliku,
  vytvorChranenyKyblik,
  type NovinkySkoly,
  type SnimekKyblikuSkolnichNovinek,
} from './skolni-novinky';

// ============================================================================
// Veřejné čtení školních novinek přes Next.js Data Cache (10 kyblíků podle
// poslední číslice REDIZO, platnost 12 hodin, okamžitá invalidace tagem).
//
// Proč kyblíky a ne per-škola dotaz při každém vypršení 60s CDN cache:
// - 1 300 samostatných škol s 60s cache budilo Neon nepřetržitě (~110 CU-h/měsíc).
// - 10 kyblíků po ~130 školách drží každý záznam bezpečně pod 2 MB limitem
//   Next.js Data Cache a snižuje počet probuzení databáze řádově o ~90 %.
// - Stejný vzor jako `portal-verejne.ts`, `portal-profil-verejne.ts`,
//   `kriteria-skoly-verejne.ts` a `veletrhy-zdroj.ts`.
//
// Zachování kontraktu F6/P4:
// 1. Výpadek DB se necachuje (výjimka projde ven → 503 + no-store; 30s jistič
//    je fail-closed a dál vyhazuje chybu, nikdy nevrací prázdný seznam).
// 2. Platnost termínů a `konec_platnosti` se počítají živě v JS k `ted`.
//    Snímek nese rezervu řádků za limitem, takže vypršení položky během 12 h
//    nikdy nevede na přímé čtení z DB mimo cache a jistič.
// 3. Zápis sklizně (`scripts/skolni-novinky-zapis.mjs`) volá po zápisu
//    `/api/skoly/novinky/revalidace`; bez CRON_SECRET se jen varuje.
// 4. Změna přepínače v `/admin/skolni-novinky/akce` zneplatní tag
//    příslušného kyblíku (`expire: 0`), takže se skrytí projeví do 60 s.
//    Invalidace se po `DRUHA_INVALIDACE_MS` zopakuje: plnění kyblíku, které
//    přečetlo přepínače ještě před změnou a doběhlo až po první invalidaci,
//    by jinak uložilo starý stav na celých 12 h.
// 5. Jistič je v paměti jedné instance; `resetuj()` ho zavře jen na instanci,
//    která obsloužila invalidaci. Data Cache (tag) je sdílená pro všechny.
// ============================================================================

export const TAG_SKOLNI_NOVINKY = 'skolni-novinky';
export const PLATNOST_CACHE_NOVINEK_S = 43200;
/** Za jak dlouho se invalidace zopakuje (pokryje plnění kyblíku běžící při první invalidaci). */
export const DRUHA_INVALIDACE_MS = 20_000;

export function tagKyblikuSkolnichNovinek(redizo: string): string {
  return `${TAG_SKOLNI_NOVINKY}-${kyblikSkolnichNovinek(redizo)}`;
}

const kybliky = new Map<string, ReturnType<typeof vytvorChranenyKyblik<SnimekKyblikuSkolnichNovinek>>>();

for (let i = 0; i < POCET_KYBLIKU_NOVINEK; i++) {
  const k = String(i);
  const tagKybliku = `${TAG_SKOLNI_NOVINKY}-${k}`;
  const nactiZCache = unstable_cache(
    async (): Promise<SnimekKyblikuSkolnichNovinek> => nactiKyblikSkolnichNovinekZDb(k),
    ['skolni-novinky-kyblik', k],
    { tags: [TAG_SKOLNI_NOVINKY, tagKybliku], revalidate: PLATNOST_CACHE_NOVINEK_S },
  );
  kybliky.set(
    k,
    vytvorChranenyKyblik<SnimekKyblikuSkolnichNovinek>({
      jeDbNastavena,
      nacti: nactiZCache,
    }),
  );
}

/** Veřejné čtení novinek jedné školy z 12h kyblíkové cache s živým přepočtem platnosti k `ted`. */
export async function novinkySkolyVerejne(
  redizo: string,
  ted: Date = new Date(),
): Promise<NovinkySkoly | null> {
  const k = kyblikSkolnichNovinek(redizo);
  const kyblik = kybliky.get(k);
  if (!kyblik) return null;
  const snimek = await kyblik.cti();
  if (snimek === null) return null;
  return sestavNovinkySkolyZKybliku(snimek, redizo, ted);
}

/**
 * Zneplatní tag hned a podruhé po `DRUHA_INVALIDACE_MS` (přes `after`, tedy až
 * po odeslání odpovědi). Mimo požadavek Next.js (skript, test) cache neexistuje
 * a obě volání se tiše přeskočí.
 */
function zneplatniTag(tag: string, resetujPamet: () => void): void {
  resetujPamet();
  try {
    revalidateTag(tag, { expire: 0 });
  } catch {
    return;
  }
  try {
    after(async () => {
      await new Promise((hotovo) => setTimeout(hotovo, DRUHA_INVALIDACE_MS));
      resetujPamet();
      revalidateTag(tag, { expire: 0 });
    });
  } catch {
    // `after` mimo požadavek: první invalidace stačí.
  }
}

/** Zneplatní cache kyblíku pro jednu školu po ručním zásahu v administraci. */
export function obnovSkolniNovinky(redizo: string): void {
  const kyblik = kybliky.get(kyblikSkolnichNovinek(redizo));
  zneplatniTag(tagKyblikuSkolnichNovinek(redizo), () => kyblik?.resetuj());
}

/** Zneplatní všechny kyblíky školních novinek (po sklizni nebo globální změně přepínačů). */
export function obnovVsechnySkolniNovinky(): void {
  zneplatniTag(TAG_SKOLNI_NOVINKY, () => {
    for (const kyblik of kybliky.values()) kyblik.resetuj();
  });
}
