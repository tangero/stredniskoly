// ============================================================================
// Singleflight a krátký jistič (circuit-breaker) pro veřejné čtení z Neonu.
//
// Při studeném startu nebo `next build` může desítky stránek souběžně číst
// tutéž veřejnou cache dřív, než se naplní. `probiha` spojí souběžné volající
// v rámci procesu do jediného dotazu. Pokud Neon selže (výpadek, timeout,
// vyčerpaná kvóta), otevře se na 30 s paměťový jistič a obálka vrací rovnou
// záložní snímek bez tisíců opakovaných spojení.
// ============================================================================

export const JISTIC_DB_MS = 30_000;

export interface VolbyChranenehoCteni<T> {
  jeDbNastavena: () => boolean;
  nacti: () => Promise<T>;
  zaloha: () => T | Promise<T>;
  zpravaChyby: string;
  /** Očekávaný stav mimo výpadek (např. prázdný seed): neloguje a neotevírá jistič. */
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
  let probiha: Promise<T> | null = null;
  let otevrenoDo = 0;
  let dbUrlPriChybe: string | undefined;

  return async function cti(): Promise<T> {
    if (!jeDbNastavena()) return zaloha();

    const aktualniUrl = process.env.DATABASE_URL;
    if (otevrenoDo > 0) {
      if (aktualniUrl === dbUrlPriChybe && hodiny() < otevrenoDo) {
        return zaloha();
      }
      otevrenoDo = 0;
      dbUrlPriChybe = undefined;
    }

    if (probiha) return probiha;

    const pokus = (async (): Promise<T> => {
      try {
        return await nacti();
      } catch (e) {
        if (ignorovanaChyba?.(e)) return zaloha();
        if (!jeBehTestu() || volby.vynutitJisticVTestu) {
          otevrenoDo = hodiny() + JISTIC_DB_MS;
          dbUrlPriChybe = aktualniUrl;
        }
        console.error(zpravaChyby, e);
        return zaloha();
      }
    })();

    probiha = pokus;
    const uklid = () => {
      if (probiha === pokus) probiha = null;
    };
    pokus.then(uklid, uklid);
    return pokus;
  };
}
