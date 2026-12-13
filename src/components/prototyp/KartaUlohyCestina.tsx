'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import type {
  OdpovedCestina,
  UlohaCestina,
  VysledekVyhodnoceniCestina,
} from '@/lib/trenazer-cestina/typy';
import { tokenizujText } from '@/lib/trenazer-cestina/vyhodnoceni';

const PISMENA = ['A', 'B', 'C', 'D'];

interface KartaUlohyCestinaProps {
  uloha: UlohaCestina;
  odpoved: OdpovedCestina;
  onZmenaOdpovedi: (nova: OdpovedCestina) => void;
  rezim: 'trenink' | 'test' | 'rozbor';
  vysledek: VysledekVyhodnoceniCestina | null;
  zobrazeneNapovedy: number;
  zobrazitCelyPostup: boolean;
  onZkontrolovat?: () => void;
  onDalsiNapoveda?: () => void;
  onZobrazitPostup?: () => void;
  onZkusitZnovu?: () => void;
  onDalsiPodobna?: () => void;
  onDalsiUloha?: () => void;
  popisekDalsi?: string;
  hlavickaVpravo?: string;
  cestaUcebnice?: string;
}

/** Zvýrazní v textu opěrné pasáže `opora` pro vyhodnocenou úlohu B1. */
function rozdelTextSOporami(
  text: string,
  opory: string[],
): { text: string; zvyraznit: boolean }[] {
  const platne = opory.filter((o) => o.trim().length > 0);
  if (platne.length === 0) return [{ text, zvyraznit: false }];

  const rozsahy: [number, number][] = [];
  for (const o of platne) {
    const idx = text.indexOf(o);
    if (idx !== -1) {
      rozsahy.push([idx, idx + o.length]);
    }
  }
  if (rozsahy.length === 0) return [{ text, zvyraznit: false }];

  rozsahy.sort((a, b) => a[0] - b[0]);
  const sloucene: [number, number][] = [];
  for (const [start, end] of rozsahy) {
    const posledni = sloucene[sloucene.length - 1];
    if (!posledni || start > posledni[1]) {
      sloucene.push([start, end]);
    } else if (end > posledni[1]) {
      posledni[1] = end;
    }
  }

  const casti: { text: string; zvyraznit: boolean }[] = [];
  let kurzor = 0;
  for (const [start, end] of sloucene) {
    if (start > kurzor) {
      casti.push({ text: text.slice(kurzor, start), zvyraznit: false });
    }
    casti.push({ text: text.slice(start, end), zvyraznit: true });
    kurzor = end;
  }
  if (kurzor < text.length) {
    casti.push({ text: text.slice(kurzor), zvyraznit: false });
  }
  return casti;
}

export function KartaUlohyCestina({
  uloha,
  odpoved,
  onZmenaOdpovedi,
  rezim,
  vysledek,
  zobrazeneNapovedy,
  zobrazitCelyPostup,
  onZkontrolovat,
  onDalsiNapoveda,
  onZobrazitPostup,
  onZkusitZnovu,
  onDalsiPodobna,
  onDalsiUloha,
  popisekDalsi = 'Další úloha →',
  hlavickaVpravo,
  cestaUcebnice = '/pasti-a-tahaky',
}: KartaUlohyCestinaProps) {
  const jePrazdnaVyzva = vysledek?.kodChyby === 'prazdne';
  const uzamceno =
    rezim === 'rozbor' || (rezim === 'trenink' && vysledek !== null && !jePrazdnaVyzva);
  const pocetKroku = uloha.krokyReseni.length;
  const viditelneKroky =
    rezim === 'rozbor' || zobrazitCelyPostup
      ? uloha.krokyReseni
      : uloha.krokyReseni.slice(0, zobrazeneNapovedy);

  const tokeny = useMemo(
    () => (uloha.typ === 'oznaceni_slov' && uloha.vychoziText ? tokenizujText(uloha.vychoziText) : []),
    [uloha.typ, uloha.vychoziText],
  );

  const castiSOporami = useMemo(() => {
    if (uloha.typ !== 'ano_ne' || !uloha.vychoziText) return null;
    if (!uzamceno) return [{ text: uloha.vychoziText, zvyraznit: false }];
    const opory = (uloha.tvrzeni ?? [])
      .map((t) => t.opora)
      .filter((o): o is string => Boolean(o));
    return rozdelTextSOporami(uloha.vychoziText, opory);
  }, [uloha.typ, uloha.vychoziText, uloha.tvrzeni, uzamceno]);

  const odkazKapitola = uloha.odkazMaterial.kotva
    ? `${cestaUcebnice}/${uloha.odkazMaterial.slug}#${uloha.odkazMaterial.kotva}`
    : `${cestaUcebnice}/${uloha.odkazMaterial.slug}`;

  function prepniSlovo(wordIndex: number) {
    if (uzamceno) return;
    const existuje = odpoved.oznaceneIndexy.includes(wordIndex);
    const noveIndexy = existuje
      ? odpoved.oznaceneIndexy.filter((i) => i !== wordIndex)
      : [...odpoved.oznaceneIndexy, wordIndex].sort((a, b) => a - b);
    const noveOpravy = { ...odpoved.opravySlov };
    if (existuje) delete noveOpravy[wordIndex];
    onZmenaOdpovedi({
      ...odpoved,
      oznaceneIndexy: noveIndexy,
      opravySlov: noveOpravy,
    });
  }

  function nastavOpravuSlova(wordIndex: number, hodnota: string) {
    if (uzamceno) return;
    onZmenaOdpovedi({
      ...odpoved,
      opravySlov: {
        ...odpoved.opravySlov,
        [wordIndex]: hodnota,
      },
    });
  }

  function nastavAnoNe(tvrzeniId: string, hodnota: boolean) {
    if (uzamceno) return;
    onZmenaOdpovedi({
      ...odpoved,
      anoNe: {
        ...odpoved.anoNe,
        [tvrzeniId]: hodnota,
      },
    });
  }

  function vyberMoznost(idx: number) {
    if (uzamceno) return;
    onZmenaOdpovedi({
      ...odpoved,
      vybranaMoznost: idx,
    });
  }

  const slovniTokenyPodleIndexu = useMemo(() => {
    const mapa = new Map<number, string>();
    for (const t of tokeny) {
      if (t.jeSlovo && t.wordIndex !== null) {
        mapa.set(t.wordIndex, t.text);
      }
    }
    return mapa;
  }, [tokeny]);

  const chybaPodleIndexu = useMemo(() => {
    return new Map((uloha.chybyVTextu ?? []).map((c) => [c.indexSlova, c]));
  }, [uloha.chybyVTextu]);

  return (
    <section className="rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)]">
      {/* Hlavička karty */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
          <span className="text-base font-bold text-[#0f1b2d]">
            {uloha.kodOkruhu} · {uloha.nazevOkruhu}
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="text-sm text-slate-500">{uloha.rocnik}. ročník</span>
        </div>
        {hlavickaVpravo && (
          <span className="trenazer-cisla text-sm font-medium text-slate-500">
            {hlavickaVpravo}
          </span>
        )}
      </div>

      {/* Obsah úlohy */}
      <div className="px-6 py-6 sm:px-8 sm:py-7 space-y-6">
        <p className="max-w-[66ch] text-base sm:text-[17px] leading-[1.65] font-medium text-[#0f1b2d]">
          {uloha.zadani}
        </p>

        {/* B1: Výchozí text + 4 tvrzení ANO/NE */}
        {uloha.typ === 'ano_ne' && uloha.vychoziText && (
          <div className="space-y-5">
            <blockquote className="border-l-[3px] border-[#0062cc] bg-slate-50/70 rounded-r-xl px-5 py-4 text-base leading-[1.75] text-[#0f1b2d]">
              {castiSOporami?.map((cast, i) =>
                cast.zvyraznit ? (
                  <mark
                    key={i}
                    className="rounded bg-amber-100/95 px-0.5 text-[#0f1b2d]"
                  >
                    {cast.text}
                  </mark>
                ) : (
                  <span key={i}>{cast.text}</span>
                ),
              )}
            </blockquote>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/90">
              {(uloha.tvrzeni ?? []).map((t, idx) => {
                const volba = odpoved.anoNe[t.id] ?? null;
                const detail = vysledek?.detailAnoNe?.find((d) => d.id === t.id);
                return (
                  <div key={t.id} className="p-4 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <p className="text-base leading-relaxed text-[#0f1b2d]">
                        <span className="trenazer-cisla font-semibold text-slate-500 mr-2">
                          {idx + 1}.
                        </span>
                        {t.text}
                      </p>

                      <div
                        role="group"
                        aria-label={`Tvrzení ${idx + 1}`}
                        className="inline-flex shrink-0 self-start sm:self-auto rounded-xl bg-[#e7eef8] p-1"
                      >
                        <button
                          type="button"
                          disabled={uzamceno}
                          onClick={() => nastavAnoNe(t.id, true)}
                          aria-pressed={volba === true}
                          className={`trenazer-prechod min-w-[60px] rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                            volba === true
                              ? 'bg-[#0062cc] text-white shadow-xs'
                              : 'text-slate-700 hover:text-[#0f1b2d]'
                          }`}
                        >
                          ANO
                        </button>
                        <button
                          type="button"
                          disabled={uzamceno}
                          onClick={() => nastavAnoNe(t.id, false)}
                          aria-pressed={volba === false}
                          className={`trenazer-prechod min-w-[60px] rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                            volba === false
                              ? 'bg-[#0062cc] text-white shadow-xs'
                              : 'text-slate-700 hover:text-[#0f1b2d]'
                          }`}
                        >
                          NE
                        </button>
                      </div>
                    </div>

                    {uzamceno && (detail || rezim === 'rozbor') && (
                      <p
                        className={`text-sm leading-relaxed border-l-2 pl-3 ${
                          detail?.spravne
                            ? 'border-emerald-500 text-emerald-900'
                            : 'border-rose-500 text-rose-900'
                        }`}
                      >
                        <strong>
                          {detail?.spravne
                            ? 'Správně.'
                            : detail === undefined || detail.odpovedUzivatele === null
                              ? `Vynecháno. Správně: ${t.spravne ? 'ANO' : 'NE'}.`
                              : `Správně: ${t.spravne ? 'ANO' : 'NE'}.`}
                        </strong>{' '}
                        {t.vysvetleni}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* C2: Interaktivní text pro označení chybných slov + volitelná oprava */}
        {uloha.typ === 'oznaceni_slov' && uloha.vychoziText && (
          <div className="space-y-4">
            <div className="border-l-[3px] border-[#0062cc] bg-slate-50/70 rounded-r-xl px-5 py-4 text-base sm:text-[17px] leading-[2.05] text-[#0f1b2d]">
              {tokeny.map((tok, i) => {
                if (!tok.jeSlovo || tok.wordIndex === null) {
                  return <span key={i}>{tok.text}</span>;
                }
                const wIdx = tok.wordIndex;
                const jeOznaceno = odpoved.oznaceneIndexy.includes(wIdx);
                const detail = vysledek?.detailSlov;
                let styl =
                  'hover:bg-[#e7eef8] text-[#0f1b2d]';

                if (uzamceno && detail) {
                  if (detail.spravneOznacene.includes(wIdx)) {
                    styl = 'bg-emerald-100 text-emerald-950 font-semibold ring-1 ring-emerald-400';
                  } else if (detail.prehlednute.includes(wIdx)) {
                    styl = 'bg-amber-100 text-amber-950 font-semibold underline decoration-amber-600 decoration-2';
                  } else if (detail.navicOznacene.includes(wIdx)) {
                    styl = 'bg-rose-100 text-rose-900 line-through ring-1 ring-rose-300';
                  }
                } else if (jeOznaceno) {
                  styl = 'bg-[#0062cc] text-white font-semibold';
                }

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={uzamceno}
                    onClick={() => prepniSlovo(wIdx)}
                    aria-pressed={jeOznaceno}
                    className={`trenazer-prechod inline rounded-md px-1 py-0.5 cursor-pointer ${styl}`}
                  >
                    {tok.text}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
              <span>
                Označeno slov:{' '}
                <strong className="trenazer-cisla text-[#0f1b2d]">
                  {odpoved.oznaceneIndexy.length}
                </strong>{' '}
                (hledáte {uloha.chybyVTextu?.length ?? 0})
              </span>
              {!uzamceno && odpoved.oznaceneIndexy.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onZmenaOdpovedi({ ...odpoved, oznaceneIndexy: [], opravySlov: {} })
                  }
                  className="text-slate-500 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                >
                  Zrušit výběr
                </button>
              )}
            </div>

            {/* Volitelná oprava označených slov */}
            {!uzamceno && odpoved.oznaceneIndexy.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-sm font-medium text-slate-600">
                  Oprava označených slov (nepovinná, pomůže ověřit správný tvar):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {odpoved.oznaceneIndexy.map((wIdx) => {
                    const puvodni = slovniTokenyPodleIndexu.get(wIdx) ?? '';
                    return (
                      <label
                        key={wIdx}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      >
                        <span className="font-semibold text-slate-700 shrink-0">
                          {puvodni} →
                        </span>
                        <input
                          type="text"
                          value={odpoved.opravySlov[wIdx] ?? ''}
                          onChange={(e) => nastavOpravuSlova(wIdx, e.target.value)}
                          placeholder="správný tvar"
                          autoComplete="off"
                          spellCheck={false}
                          className="w-full bg-transparent text-[#0f1b2d] focus:outline-none"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Přehled chyb v textu po vyhodnocení */}
            {uzamceno && uloha.chybyVTextu && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-[#0f1b2d]">Rozbor chyb v textu:</p>
                <ul className="space-y-2 text-sm text-slate-700">
                  {uloha.chybyVTextu.map((ch) => {
                    const nalezeno = vysledek?.detailSlov?.spravneOznacene.includes(ch.indexSlova);
                    const spatnaOprava = vysledek?.detailSlov?.spatneOpravene.includes(ch.indexSlova);
                    return (
                      <li
                        key={ch.indexSlova}
                        className={`border-l-2 pl-3 ${
                          nalezeno && !spatnaOprava
                            ? 'border-emerald-500'
                            : 'border-amber-500'
                        }`}
                      >
                        <strong className="text-[#0f1b2d]">
                          {ch.chybneSlovo} → {ch.spravnyTvar}
                        </strong>
                        {!nalezeno && (
                          <span className="text-amber-800"> (přehlédnuto)</span>
                        )}
                        {spatnaOprava && (
                          <span className="text-rose-800">
                            {' '}
                            (zapsaná oprava „{odpoved.opravySlov[ch.indexSlova]}“ nesedí)
                          </span>
                        )}
                        : {ch.pravidlo}
                      </li>
                    );
                  })}
                  {(vysledek?.detailSlov?.navicOznacene ?? []).map((wIdx) => {
                    const slovo = slovniTokenyPodleIndexu.get(wIdx) ?? '';
                    const existujeChyba = chybaPodleIndexu.has(wIdx);
                    if (existujeChyba) return null;
                    return (
                      <li key={`navic-${wIdx}`} className="border-l-2 border-rose-500 pl-3 text-rose-900">
                        Slovo <strong>„{slovo}“</strong> je v textu zapsáno správně, neobsahuje chybu.
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* C1, D2, D1: Výběr jedné ze 4 možností */}
        {uloha.typ === 'vyber' && uloha.moznosti && (
          <div className="grid grid-cols-1 gap-2.5" role="radiogroup" aria-label="Možnosti odpovědi">
            {uloha.moznosti.map((moznost, idx) => {
              const vybrano = odpoved.vybranaMoznost === idx;
              const jeSpravna = uzamceno && idx === uloha.spravnyIndex;
              const jeSpatnaVolba = uzamceno && vybrano && idx !== uloha.spravnyIndex;

              let styl =
                'border-slate-200 bg-white text-[#0f1b2d] hover:border-[#0062cc]/60 hover:bg-[#f5f8fc]';
              if (jeSpravna) {
                styl = 'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-medium';
              } else if (jeSpatnaVolba) {
                styl = 'border-rose-400 bg-rose-50/70 text-rose-950';
              } else if (vybrano) {
                styl = 'border-[#0062cc] bg-[#eef5ff] text-[#0f1b2d] font-medium';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={uzamceno}
                  onClick={() => vyberMoznost(idx)}
                  aria-pressed={vybrano}
                  className={`trenazer-prechod flex items-baseline gap-3.5 rounded-xl border px-4 py-3.5 text-left text-base leading-relaxed cursor-pointer ${styl}`}
                >
                  <span className="font-bold text-sm text-[#0062cc] shrink-0">
                    {PISMENA[idx]})
                  </span>
                  <span>{moznost}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Akční lišta v režimu trénink / pětiminutovka */}
        {rezim === 'trenink' && (
          <div className="space-y-4 pt-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {!uzamceno && onZkontrolovat && (
                <button
                  type="button"
                  onClick={onZkontrolovat}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                >
                  Zkontrolovat
                </button>
              )}

              {!uzamceno && onDalsiNapoveda && zobrazeneNapovedy < pocetKroku && (
                <button
                  type="button"
                  onClick={onDalsiNapoveda}
                  className="trenazer-prechod text-sm font-semibold text-slate-600 hover:text-[#0062cc] cursor-pointer"
                >
                  {zobrazeneNapovedy === 0
                    ? 'Nápověda'
                    : `Další nápověda (${zobrazeneNapovedy}/${pocetKroku})`}
                </button>
              )}

              {uzamceno && vysledek && !vysledek.spravne && onZkusitZnovu && (
                <button
                  type="button"
                  onClick={onZkusitZnovu}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                >
                  Opravit odpověď
                </button>
              )}

              {uzamceno && vysledek && !vysledek.spravne && onDalsiPodobna && (
                <button
                  type="button"
                  onClick={onDalsiPodobna}
                  className="trenazer-prechod text-sm font-semibold text-[#0062cc] hover:underline underline-offset-4 cursor-pointer"
                >
                  Zkusit jinou úlohu na toto téma →
                </button>
              )}

              {uzamceno && vysledek && onDalsiUloha && (
                <button
                  type="button"
                  onClick={onDalsiUloha}
                  className={
                    vysledek.spravne
                      ? 'trenazer-prechod rounded-xl bg-[#0062cc] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#004fa8] cursor-pointer'
                      : 'trenazer-prechod text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] cursor-pointer'
                  }
                >
                  {popisekDalsi}
                </button>
              )}

              {uzamceno && !zobrazitCelyPostup && onZobrazitPostup && (
                <button
                  type="button"
                  onClick={onZobrazitPostup}
                  className="trenazer-prechod text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] cursor-pointer"
                >
                  Ukázat vysvětlení
                </button>
              )}
            </div>

            {/* Zpětná vazba */}
            {vysledek && (
              <div
                role="status"
                className={`border-l-[3px] pl-4 py-1 text-base leading-relaxed ${
                  vysledek.spravne
                    ? 'border-emerald-500 text-emerald-950'
                    : jePrazdnaVyzva
                      ? 'border-amber-500 text-amber-950'
                      : 'border-rose-500 text-rose-950'
                }`}
              >
                <p className="font-semibold">{vysledek.zprava}</p>
              </div>
            )}

            {/* Kroky nápovědy / vysvětlení + odkaz do učebnice */}
            {viditelneKroky.length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <p className="text-sm font-semibold text-[#0f1b2d]">
                  {zobrazitCelyPostup ? 'Vysvětlení' : 'Nápověda'}
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 text-base text-slate-700 leading-relaxed">
                  {viditelneKroky.map((krok, i) => (
                    <li key={i}>{krok}</li>
                  ))}
                </ol>
                {uzamceno && (
                  <p className="text-sm pt-1">
                    <Link
                      href={odkazKapitola}
                      className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
                    >
                      Otevřít kapitolu: {uloha.odkazMaterial.popisek} →
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Read-only rozbor po odevzdání diagnostiky nebo pětiminutovky */}
        {rezim === 'rozbor' && (
          <div className="space-y-4 pt-1">
            {vysledek && (
              <div
                className={`border-l-[3px] pl-4 py-1 text-base leading-relaxed ${
                  vysledek.spravne
                    ? 'border-emerald-500 text-emerald-950'
                    : 'border-rose-500 text-rose-950'
                }`}
              >
                <p className="font-semibold">
                  {vysledek.kodChyby === 'prazdne'
                    ? 'Vynecháno.'
                    : vysledek.zprava.replace(/\s*Doplňte zbývající tvrzení\.$/, '')}
                </p>
              </div>
            )}
            {viditelneKroky.length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <p className="text-sm font-semibold text-[#0f1b2d]">Vysvětlení</p>
                <ol className="list-decimal pl-5 space-y-1.5 text-base text-slate-700 leading-relaxed">
                  {viditelneKroky.map((krok, i) => (
                    <li key={i}>{krok}</li>
                  ))}
                </ol>
                <p className="text-sm pt-1">
                  <Link
                    href={odkazKapitola}
                    className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
                  >
                    Otevřít kapitolu: {uloha.odkazMaterial.popisek} →
                  </Link>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
