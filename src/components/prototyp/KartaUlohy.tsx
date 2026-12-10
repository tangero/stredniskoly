'use client';

import { useMemo } from 'react';
import { vstupNaLatex } from '@/lib/trenazer/latex';
import type { Uloha, VysledekVyhodnoceni } from '@/lib/trenazer/typy';
import {
  MatematikaBlok,
  MatematikaInline,
  TextSMatematikou,
} from './MatematikaVyraz';

const PISMENA = ['A', 'B', 'C', 'D'] as const;

export function KartaUlohy({
  uloha,
  textOdpovedi,
  onTextChange,
  vybranaMoznost,
  onVyberChange,
  vysledek,
  pocetNapoved,
  zobrazVsechnyKroky,
  zamceno,
  horniLita,
  procentaPostupu,
  onSubmit,
  primarniAkce,
  vedlejsiAkce,
}: {
  uloha: Uloha;
  textOdpovedi: string;
  onTextChange: (val: string) => void;
  vybranaMoznost: number | null;
  onVyberChange: (idx: number) => void;
  vysledek: VysledekVyhodnoceni | null;
  pocetNapoved: number;
  zobrazVsechnyKroky: boolean;
  zamceno?: boolean;
  horniLita?: React.ReactNode;
  procentaPostupu?: number;
  onSubmit: (e: React.FormEvent) => void;
  primarniAkce: React.ReactNode;
  vedlejsiAkce?: React.ReactNode;
}) {
  const nahledLatex = useMemo(
    () => vstupNaLatex(textOdpovedi, uloha.typ),
    [textOdpovedi, uloha.typ],
  );
  const vysledekLatex = useMemo(
    () => vstupNaLatex(uloha.spravnaOdpoved, uloha.typ),
    [uloha.spravnaOdpoved, uloha.typ],
  );

  const zobrazenychKroku = zobrazVsechnyKroky
    ? uloha.krokyReseni.length
    : Math.min(pocetNapoved, uloha.krokyReseni.length);

  return (
    <section
      key={`${uloha.generatorId}-${uloha.seed}`}
      className="trenazer-karta-vstup overflow-hidden rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)]"
    >
      {procentaPostupu !== undefined && (
        <div className="h-1 w-full bg-slate-100">
          <div
            className="trenazer-postup-lista h-full bg-[#0062cc]"
            style={{ width: `${Math.max(4, Math.min(100, procentaPostupu))}%` }}
          />
        </div>
      )}

      <div className="p-6 sm:p-8 space-y-6">
        {/* Čistý horní řádek metadat bez dekorativních pilulek */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 text-sm text-slate-600">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-semibold text-[#0f1b2d]">{uloha.nazevOkruhu}</span>
            {horniLita && (
              <>
                <span aria-hidden="true" className="hidden sm:inline text-slate-300">·</span>
                <span>{horniLita}</span>
              </>
            )}
          </div>
          <span
            className="trenazer-cisla shrink-0 text-sm text-slate-500"
            title="Kód konkrétní varianty zadání"
          >
            #{uloha.seed}
          </span>
        </div>

        {/* Zadání + blokový matematický výraz + volitelný SVG náčrtek */}
        <div className="space-y-5">
          <p className="max-w-[62ch] text-base leading-relaxed text-[#0f1b2d]">
            <TextSMatematikou text={uloha.zadani} />
          </p>

          {uloha.vyrazZadani && (
            <div className="trenazer-rovnice rounded-xl border-l-[3px] border-[#0062cc] bg-[#f4f8fe] px-4 py-5">
              <MatematikaBlok latex={uloha.vyrazZadani} />
            </div>
          )}

          {uloha.nacrtek && (
            <figure className="flex flex-col items-center py-2">
              <svg
                viewBox={`0 0 ${uloha.nacrtek.sirka} ${uloha.nacrtek.vyska}`}
                className="h-auto w-full max-w-sm"
                role="img"
                aria-label={uloha.nacrtek.popis}
                dangerouslySetInnerHTML={{ __html: uloha.nacrtek.vnitrekSvg }}
              />
              <figcaption className="mt-2 text-sm text-slate-500">
                Náčrtek není v přesném měřítku.
              </figcaption>
            </figure>
          )}
        </div>

        {/* Vstup odpovědi */}
        <form onSubmit={onSubmit} className="space-y-5 pt-1">
          {uloha.typ === 'vyber' && uloha.moznosti ? (
            <fieldset disabled={zamceno}>
              <legend className="sr-only">Vyberte jednu ze čtyř možností</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {uloha.moznosti.map((moznost, idx) => {
                  const vybrano = vybranaMoznost === idx;
                  const jeSpravna = vysledek !== null && idx === uloha.spravnyIndex;
                  const jeSpatnaVolba = vysledek !== null && vybrano && !jeSpravna;

                  let styl =
                    'border-[#dce4ef] bg-white text-[#0f1b2d] hover:border-[#0062cc]/60 hover:bg-[#f8fbff]';
                  if (jeSpravna) {
                    styl = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (jeSpatnaVolba) {
                    styl = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else if (vybrano) {
                    styl = 'border-[#0062cc] bg-[#eef5ff] text-[#0f1b2d] font-semibold';
                  }

                  return (
                    <button
                      key={`${uloha.generatorId}-${uloha.seed}-${idx}`}
                      type="button"
                      disabled={zamceno}
                      onClick={() => onVyberChange(idx)}
                      className={`trenazer-prechod flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-base cursor-pointer disabled:cursor-default active:scale-[0.99] ${styl}`}
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-sm font-bold text-slate-700">
                        {PISMENA[idx]}
                      </span>
                      <span>{moznost}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <div className="space-y-3">
              <label htmlFor="trenazer-odpoved" className="block text-sm font-semibold text-[#0f1b2d]">
                Vaše odpověď
              </label>
              <div className="flex items-stretch gap-2.5">
                <input
                  id="trenazer-odpoved"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={zamceno}
                  value={textOdpovedi}
                  onChange={(e) => onTextChange(e.target.value)}
                  placeholder={uloha.napovedaVstupu ?? 'Zadejte výsledek'}
                  className="trenazer-prechod w-full rounded-xl border border-[#cfd9e6] bg-white px-4 py-3 text-base text-[#0f1b2d] placeholder:text-slate-400 focus:border-[#0062cc] focus:outline-none focus:ring-3 focus:ring-[#0062cc]/15 disabled:bg-slate-50"
                />
                {uloha.jednotka && (
                  <span className="inline-flex items-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-700">
                    {uloha.jednotka}
                  </span>
                )}
              </div>

              {nahledLatex && (
                <div className="flex items-center gap-3 px-1 py-1 text-sm text-slate-600 overflow-x-auto overflow-y-hidden">
                  <span className="shrink-0">Zapsáno jako:</span>
                  <span className="text-base text-[#0f1b2d]">
                    <MatematikaInline latex={nahledLatex} />
                  </span>
                </div>
              )}

              {!zamceno && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-slate-500">Vložit:</span>
                  {(uloha.typ === 'vyraz' ? ['x', 'x²', '+', '−', '^2'] : ['−', '/', ',']).map(
                    (znak) => (
                      <button
                        key={znak}
                        type="button"
                        onClick={() => onTextChange(textOdpovedi + znak)}
                        className="trenazer-prechod rounded-lg border border-[#dce4ef] bg-[#f8fafd] px-3 py-1.5 text-sm font-semibold text-[#0f1b2d] hover:border-[#0062cc]/50 hover:bg-[#eef5ff] cursor-pointer active:scale-95"
                      >
                        {znak}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          )}

          {/* Jedna jasná hlavní akce + klidné sekundární odkazy */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center gap-4">{primarniAkce}</div>
            {vedlejsiAkce && (
              <div className="flex flex-wrap items-center gap-4 text-sm">{vedlejsiAkce}</div>
            )}
          </div>
        </form>

        {/* Okamžitá odezva */}
        {vysledek && (
          <div
            role="status"
            className={`border-l-[3px] px-4 py-3 text-base font-medium ${
              vysledek.spravne
                ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950'
                : 'border-rose-600 bg-rose-50/70 text-rose-950'
            }`}
          >
            {vysledek.zprava}
          </div>
        )}

        {/* Postupná nápověda nebo kompletní postup */}
        {zobrazenychKroku > 0 && (
          <div className="border-l-[3px] border-amber-500 bg-amber-50/60 px-5 py-4 space-y-3">
            <h2 className="text-base font-bold text-amber-950">
              {zobrazVsechnyKroky
                ? 'Postup řešení krok za krokem'
                : `Nápověda (${zobrazenychKroku} z ${uloha.krokyReseni.length})`}
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-base text-[#0f1b2d] leading-relaxed">
              {uloha.krokyReseni.slice(0, zobrazenychKroku).map((krok, idx) => (
                <li key={idx}>
                  <TextSMatematikou text={krok} />
                </li>
              ))}
            </ol>
            {zobrazVsechnyKroky && (
              <p className="pt-1 text-base font-semibold text-[#0f1b2d]">
                Výsledek:{' '}
                {vysledekLatex ? (
                  <MatematikaInline latex={vysledekLatex} />
                ) : (
                  uloha.spravnaOdpoved
                )}
                {uloha.jednotka && !uloha.spravnaOdpoved.includes(uloha.jednotka)
                  ? ` ${uloha.jednotka}`
                  : ''}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
