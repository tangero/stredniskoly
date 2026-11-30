// ============================================================================
// Krátký jistič (circuit-breaker) pro veřejné čtení z Neonu.
//
// Každý volající volá `nacti()` (obalené `unstable_cache`) sám. Singleflight
// v procesu by obešel registraci značek: `unstable_cache` zapisuje značky
// a lhůtu revalidace do `workUnitStore` toho požadavku, ve kterém se zavolá,
// takže stránka, která by se jen připojila ke sdílenému promise, by značku
// nedostala a `revalidateTag` by ji neobnovil (docs/gotchas.md).
//
// Jediná přechodná chyba vrátí zálohu jen tomu požadavku, který selhal (stejně
// jako dřív). Jistič se otevře až po JISTIC_PRAH chybách po sobě; pak 30 s
// vrací rovnou zálohu bez dalších spojení na nedostupný Neon.
// ============================================================================

export const JISTIC_DB_MS = 30_000;
export const JISTIC_PRAH = 3;

export interface VolbyChranenehoCteni<T> {
  jeDbNastavena: () => boolean;
  nacti: () => Promise<T>;
  zaloha: () => T | Promise<T>;
  zpravaChyby: string;
  /** Očekávaný stav mimo výpadek (např. prázdný seed): neloguje a nepočítá se do jističe. */
  ignorovanaChyba?: (chyba: unknown) => boolean;
  /** Vlastní hodiny a zapnutí jističe v jednotkovém testu samotné ochrany. */
  ted?: () => number;
  vynutitJisticVTestu?: boolean;
}

function jeBehTestu(): boolean {
  return Boolean(process.env.NODE_TEST_CONTEXT) || process.env.NODE_ENV === 'test';
}

export function vytvorChraneneCteniDb<T>(volby: VolbyChranenehoCteni<T>): () => Promise<T> {
  const { jeDbNastavena, nacti, zaloha, zpravaChyby, ignorovanaChyba } = volby;
  const hodiny = volby.ted ?? Date.now;
  let chybPoSobe = 0;
  let otevrenoDo = 0;
  let dbUrlPriChybe: string | undefined;

  return async function cti(): Promise<T> {
    if (!jeDbNastavena()) return zaloha();

    const aktualniUrl = process.env.DATABASE_URL;
    if (otevrenoDo > 0) {
      if (aktualniUrl === dbUrlPriChybe && hodiny() < otevrenoDo) {
        return zaloha();
      }
      // Po lhůtě jeden zkušební pokus: jeho chyba jistič hned znovu otevře.
      chybPoSobe = aktualniUrl === dbUrlPriChybe ? JISTIC_PRAH - 1 : 0;
      otevrenoDo = 0;
      dbUrlPriChybe = undefined;
    }

    try {
      const vysledek = await nacti();
      chybPoSobe = 0;
      return vysledek;
    } catch (e) {
      if (ignorovanaChyba?.(e)) return zaloha();
      if (!jeBehTestu() || volby.vynutitJisticVTestu) {
        chybPoSobe += 1;
        if (chybPoSobe >= JISTIC_PRAH) {
          otevrenoDo = hodiny() + JISTIC_DB_MS;
          dbUrlPriChybe = aktualniUrl;
        }
      }
      console.error(zpravaChyby, e);
      return zaloha();
    }
  };
}
