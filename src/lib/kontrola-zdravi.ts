import type { Spojeni } from './novinky-db.ts';
import { PREDPONA_ZPRAVY_HLIDANI } from './novinky-odber.ts';

// ============================================================================
// Kontrola zdraví pro hlídání zvenčí (docs/monitoring-produkce.md).
//
// Stránky mohou fungovat, i když databáze nebo odesílač novinek stojí. Tady se
// pozná obojí, a to jen čtením: odesílač při každém běhu zapíše verzi souhrnu
// hlídání s dnešním datem (zpracujHlidani v novinky-odesilac.ts).
// ============================================================================

/** Odesílač běží v 6 a 18 h UTC (vercel.json); do 8 h UTC se dnešní běh ještě nečeká. */
export const HODINA_KONTROLY_UTC = 8;

/** Potvrzení a uvítání, která nestihly dva běhy odesílače, uvízla. */
export const UVIZNUTI_HODIN = 24;

export type StavZdravi = 'healthy' | 'degraded' | 'unhealthy';

export interface Zdravi {
  status: StavZdravi;
  /** Veřejný text: bez počtů, adres a podrobností chyby. */
  issues: string[];
}

export interface StavOdesilace {
  posledniBeh: string | null;
  uvizleZpravy: boolean;
}

/** Den (UTC), ze kterého už musí existovat běh odesílače. */
export function ocekavanyDen(kdy: Date): string {
  const den = new Date(kdy);
  if (den.getUTCHours() < HODINA_KONTROLY_UTC) den.setUTCDate(den.getUTCDate() - 1);
  return den.toISOString().slice(0, 10);
}

export async function nactiStavOdesilace(s: Spojeni, kdy: Date): Promise<StavOdesilace> {
  // Příjemce se určuje stejně jako v najdiServisniPolozky: položku bez adresy
  // a s vyhrazenou doménou odesílač nebere, takže tu nesmí hlásit poplach.
  const v = await s.dotaz<{ posledni_beh: string | null; uvizle: boolean }>(
    `select
       (select to_char(max(splatnost), 'YYYY-MM-DD') from zprava_verze
         where starts_with(zprava, $1)) as posledni_beh,
       exists (
         select 1 from polozka_odeslani p
           left join odberatel u on u.id = p.odberatel_id
           left join zadost_o_potvrzeni z on z.jti = p.zadost_jti
          where p.stav = 'ceka' and p.ucel in ('potvrzeni', 'uvitani')
            and p.vlozeno < $2::timestamptz
            and coalesce(u.email, z.email) is not null
            and split_part(coalesce(u.email, z.email), '@', 2)
                  not in ('example.com', 'example.org', 'example.net', 'example.edu')
       ) as uvizle`,
    [PREDPONA_ZPRAVY_HLIDANI, new Date(kdy.getTime() - UVIZNUTI_HODIN * 3600_000).toISOString()],
  );
  return { posledniBeh: v.rows[0]?.posledni_beh ?? null, uvizleZpravy: v.rows[0]?.uvizle === true };
}

export function vyhodnotZdravi(stav: StavOdesilace, kdy: Date): Zdravi {
  const issues: string[] = [];
  const nebezi = !stav.posledniBeh || stav.posledniBeh < ocekavanyDen(kdy);
  if (nebezi) issues.push(`Odesílač novinek neběží, poslední běh: ${stav.posledniBeh ?? 'nikdy'}`);
  if (stav.uvizleZpravy) issues.push(`Potvrzení nebo uvítání čeká na odeslání déle než ${UVIZNUTI_HODIN} hodin`);
  return { status: nebezi ? 'unhealthy' : issues.length ? 'degraded' : 'healthy', issues };
}
