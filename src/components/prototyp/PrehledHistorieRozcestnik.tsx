'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  bezHistorie,
  ctiSurovouHistorii,
  jeDnesSplnenaPetiminutovka,
  odebiratHistorii,
  parsujHistorii,
  spocitejSeriiDnu,
  vyberKOpakovani,
} from '@/lib/trenazer-historie';

function dnesIso(): string {
  const d = new Date();
  const r = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const den = String(d.getDate()).padStart(2, '0');
  return `${r}-${m}-${den}`;
}

function sklonujDny(n: number): string {
  if (n === 1) return '1 den';
  if (n >= 2 && n <= 4) return `${n} dny`;
  return `${n} dnů`;
}

export function PrehledHistorieRozcestnik() {
  const surova = useSyncExternalStore(odebiratHistorii, ctiSurovouHistorii, bezHistorie);
  const [dnes, setDnes] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setDnes(dnesIso()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const stav = useMemo(() => {
    if (surova === null || !dnes) return null;
    const h = parsujHistorii(surova);
    if (h.relace.length === 0 && h.sesitChyb.length === 0) return null;

    const serie = spocitejSeriiDnu(h, dnes);
    const matZraleSeznam = vyberKOpakovani(h, 'matematika', dnes).zrale;
    const matZrale = matZraleSeznam.length;
    // Odkaz otevře ročník s nejvíce zralými chybami (stránka matematiky ho převezme z adresy).
    const poctyRocniku = new Map<number, number>();
    for (const p of matZraleSeznam) poctyRocniku.set(p.rocnik, (poctyRocniku.get(p.rocnik) ?? 0) + 1);
    const matRocnik =
      [...poctyRocniku.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? 9;
    const cjZrale = vyberKOpakovani(h, 'cestina', dnes).zrale.length;
    const matDnes = jeDnesSplnenaPetiminutovka(h, 'matematika', dnes);
    const cjDnes = jeDnesSplnenaPetiminutovka(h, 'cestina', dnes);

    return {
      serie,
      matZrale,
      matRocnik,
      cjZrale,
      matDnes,
      cjDnes,
      celkemChyb: h.sesitChyb.length,
    };
  }, [surova, dnes]);

  if (!stav) return null;

  return (
    <section
      aria-label="Váš postup v tomto prohlížeči"
      className="rounded-2xl border border-[#dce4ef] bg-white px-6 py-4 shadow-[0_8px_24px_-18px_rgba(15,27,45,0.16)] flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-slate-600">
        {stav.serie > 0 && (
          <span className="trenazer-cisla">
            Série cvičení: <strong className="text-[#0f1b2d]">{sklonujDny(stav.serie)}</strong>
          </span>
        )}
        {stav.matDnes && <span className="font-semibold text-emerald-800">Matematika dnes splněna</span>}
        {stav.cjDnes && <span className="font-semibold text-emerald-800">Čeština dnes splněna</span>}
        {stav.matZrale + stav.cjZrale > 0 ? (
          <span className="trenazer-cisla font-semibold text-amber-800">
            Připraveno k zopakování: {stav.matZrale + stav.cjZrale}
          </span>
        ) : (
          stav.celkemChyb > 0 && (
            <span className="trenazer-cisla">
              V sešitu chyb: <strong className="text-[#0f1b2d]">{stav.celkemChyb}</strong>
            </span>
          )
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {stav.matZrale > 0 && (
          <Link
            href={`/test-z-matematiky?rocnik=${stav.matRocnik}`}
            className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
          >
            Zopakovat matematiku ({stav.matZrale}) →
          </Link>
        )}
        {stav.cjZrale > 0 && (
          <Link
            href="/test-z-cestiny"
            className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
          >
            Zopakovat češtinu ({stav.cjZrale}) →
          </Link>
        )}
      </div>
    </section>
  );
}
