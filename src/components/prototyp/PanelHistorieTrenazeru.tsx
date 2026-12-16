'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  bezHistorie,
  ctiSurovouHistorii,
  jeDnesSplnenaPetiminutovka,
  odebiratHistorii,
  parsujHistorii,
  rozdilDnuIso,
  smazUlozenouHistorii,
  spocitejSeriiDnu,
  vyberKOpakovani,
  type PredmetTrenazeru,
} from '@/lib/trenazer-historie';
import type { Rocnik } from '@/lib/trenazer/typy';

function formatCas(sekundy: number): string {
  const s = Math.max(0, Math.floor(sekundy));
  const min = Math.floor(s / 60);
  const zb = s % 60;
  return `${min}:${String(zb).padStart(2, '0')}`;
}

function nazevRezimu(rezim: 'petiminutovka' | 'diagnostika' | 'opakovani'): string {
  if (rezim === 'diagnostika') return 'Diagnostika';
  if (rezim === 'opakovani') return 'Opakování';
  return 'Pětiminutovka';
}

function sklonujDny(n: number): string {
  if (n === 1) return '1 den';
  if (n >= 2 && n <= 4) return `${n} dny`;
  return `${n} dnů`;
}

function formatDatumShort(iso: string): string {
  const casti = iso.split('-');
  if (casti.length !== 3) return iso;
  return `${Number(casti[2])}. ${Number(casti[1])}.`;
}

export function PanelHistorieTrenazeru({
  predmet,
  rocnik,
  dnes,
  onSpustitOpakovani,
}: {
  predmet: PredmetTrenazeru;
  rocnik: Rocnik;
  dnes: string;
  onSpustitOpakovani: (okruhIds: string[], vynechatUlohyIds: string[]) => void;
}) {
  const surova = useSyncExternalStore(odebiratHistorii, ctiSurovouHistorii, bezHistorie);
  const [otevreno, setOtevreno] = useState(false);
  const [potvrditSmazani, setPotvrditSmazani] = useState(false);

  const prehled = useMemo(() => {
    if (surova === null || !dnes) return null;
    const historie = parsujHistorii(surova);
    const { zrale, cekajici } = vyberKOpakovani(historie, predmet, dnes, rocnik);
    const relacePredmetu = historie.relace.filter(
      (r) => r.predmet === predmet && r.rocnik === rocnik,
    );
    const serie = spocitejSeriiDnu(historie, dnes, predmet);
    const dnesHotovo = jeDnesSplnenaPetiminutovka(historie, predmet, dnes, rocnik);
    const maData = zrale.length > 0 || cekajici.length > 0 || relacePredmetu.length > 0;
    return { zrale, cekajici, relacePredmetu, serie, dnesHotovo, maData };
  }, [surova, predmet, rocnik, dnes]);

  if (!prehled || !prehled.maData) return null;

  const { zrale, cekajici, relacePredmetu, serie, dnesHotovo } = prehled;
  const vsechnyChyby = [...zrale, ...cekajici];

  function spustit(polozky: typeof zrale) {
    const okruhy = polozky.map((p) => p.okruhId);
    const vynechat = polozky
      .map((p) => p.posledniUlohaId)
      .filter((id): id is string => Boolean(id));
    setOtevreno(false);
    onSpustitOpakovani(okruhy, vynechat);
  }

  return (
    <section
      aria-label="Sešit chyb a lokální historie"
      className="rounded-2xl border border-[#dce4ef] bg-white shadow-[0_8px_24px_-18px_rgba(15,27,45,0.16)] divide-y divide-slate-100"
    >
      {/* Kompaktní stavový řádek */}
      <div className="px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
          {dnesHotovo && (
            <span className="font-semibold text-emerald-800">Dnešní pětiminutovka splněna</span>
          )}
          {serie > 0 && (
            <span className="trenazer-cisla">
              Série: <strong className="text-[#0f1b2d]">{sklonujDny(serie)}</strong>
            </span>
          )}
          {zrale.length > 0 ? (
            <span className="trenazer-cisla font-semibold text-amber-800">
              K zopakování: {zrale.length}
            </span>
          ) : (
            cekajici.length > 0 && (
              <span className="trenazer-cisla">
                V sešitu chyb: <strong className="text-[#0f1b2d]">{cekajici.length}</strong>
              </span>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {zrale.length > 0 && (
            <button
              type="button"
              onClick={() => spustit(zrale)}
              className="trenazer-prechod rounded-lg bg-[#0062cc] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
            >
              Zopakovat chyby ({zrale.length}) →
            </button>
          )}
          <button
            type="button"
            aria-expanded={otevreno}
            onClick={() => {
              setOtevreno((v) => !v);
              setPotvrditSmazani(false);
            }}
            className="trenazer-prechod font-semibold text-[#0062cc] hover:underline underline-offset-4 cursor-pointer"
          >
            {otevreno ? 'Skrýt sešit chyb' : 'Sešit chyb a historie'}
          </button>
        </div>
      </div>

      {/* Rozbalený detail */}
      {otevreno && (
        <div className="px-5 py-5 sm:px-6 space-y-5">
          {/* Sešit chyb s 3denním opakováním */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0f1b2d]">
                Sešit chyb (opakování po 3 dnech)
              </h3>
              {vsechnyChyby.length > 0 && (
                <button
                  type="button"
                  onClick={() => spustit(zrale.length > 0 ? zrale : cekajici)}
                  className="text-sm font-semibold text-[#0062cc] hover:underline underline-offset-4 cursor-pointer"
                >
                  {zrale.length > 0
                    ? `Spustit připravené opakování (${zrale.length}) →`
                    : `Procvičit hned (${cekajici.length}) →`}
                </button>
              )}
            </div>

            {vsechnyChyby.length === 0 ? (
              <p className="text-sm text-slate-600">
                Sešit chyb je pro tento ročník prázdný. Každá případná chyba se sem uloží a po
                třech dnech nabídne jinou úlohu ze stejného okruhu.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {vsechnyChyby.map((p) => {
                  const zbyva = rozdilDnuIso(dnes, p.opakovatOdDatum);
                  const pripraveno = zbyva <= 0;
                  return (
                    <li
                      key={p.klic}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-sm"
                    >
                      <div className="space-y-0.5">
                        <span className="font-semibold text-[#0f1b2d]">{p.nazevOkruhu}</span>
                        {p.posledniDuvod && (
                          <p className="text-slate-600 text-sm">{p.posledniDuvod}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`trenazer-cisla font-semibold ${
                            pripraveno ? 'text-amber-800' : 'text-slate-500'
                          }`}
                        >
                          {pripraveno ? 'Připraveno k opakování' : `Za ${sklonujDny(zbyva)}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => spustit([p])}
                          className="font-semibold text-[#0062cc] hover:underline underline-offset-4 cursor-pointer"
                        >
                          Procvičit →
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Poslední dokončené sady */}
          {relacePredmetu.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-bold text-[#0f1b2d]">Poslední dokončené sady</h3>
              <ul className="divide-y divide-slate-100">
                {relacePredmetu.slice(0, 6).map((r) => (
                  <li
                    key={r.id}
                    className="py-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600"
                  >
                    <span>
                      <span className="trenazer-cisla font-medium text-[#0f1b2d] mr-2">
                        {formatDatumShort(r.datum)}
                      </span>
                      {nazevRezimu(r.rezim)}
                    </span>
                    <span className="trenazer-cisla">
                      <strong className="text-[#0f1b2d]">
                        {r.spravne}/{r.celkem}
                      </strong>{' '}
                      · {formatCas(r.casSekundy)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Soukromí a smazání */}
          <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <p className="max-w-[54ch]">
              Uloženo jen v tomto prohlížeči. Na sdíleném zařízení mohou historii vidět další
              uživatelé.
            </p>
            {!potvrditSmazani ? (
              <button
                type="button"
                onClick={() => setPotvrditSmazani(true)}
                className="font-semibold text-rose-700 hover:underline underline-offset-4 cursor-pointer"
              >
                Smazat historii
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    smazUlozenouHistorii(predmet);
                    setPotvrditSmazani(false);
                    setOtevreno(false);
                  }}
                  className="font-semibold text-rose-700 underline underline-offset-4 cursor-pointer"
                >
                  Opravdu smazat
                </button>
                <button
                  type="button"
                  onClick={() => setPotvrditSmazani(false)}
                  className="text-slate-600 hover:text-[#0f1b2d] cursor-pointer"
                >
                  Zrušit
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
