'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { PripravaDokument, PripravaIndex } from '@/lib/priprava-cermat';
import './trenazer.css';
import './priprava-cermat.css';

function normalizuj(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const STITEK_TYPU: Record<PripravaDokument['typ'], string> = {
  pasti: 'Pasti',
  tahak: 'Tahák',
  strategie: 'Strategie',
  'typove-ulohy': 'Typové úlohy',
};

export function PripravaCermatCtecka({
  dokument,
  index,
  zakladniCesta = '/pasti-a-tahaky',
  cestaTrenazeru,
  popisekTrenazeru,
}: {
  dokument: PripravaDokument;
  index: PripravaIndex;
  zakladniCesta?: string;
  cestaTrenazeru?: string;
  popisekTrenazeru?: string;
}) {
  const cilTrenazeru =
    cestaTrenazeru ??
    (dokument.predmet === 'cestina' ? '/test-z-cestiny' : '/test-z-matematiky');
  const textTrenazeru =
    popisekTrenazeru ??
    (dokument.predmet === 'cestina'
      ? 'Otevřít test z češtiny →'
      : 'Otevřít test z matematiky →');
  const [dotaz, setDotaz] = useState('');
  const [sbalenoVse, setSbalenoVse] = useState(false);
  const [rucneRozbalene, setRucneRozbalene] = useState<Record<string, boolean>>({});

  const filtrovaneSekce = useMemo(() => {
    const slova = normalizuj(dotaz).split(/\s+/).filter(Boolean);
    if (!slova.length) return dokument.sekce;
    return dokument.sekce.filter((s) => {
      const prohledat = normalizuj(s.plainText);
      return slova.every((w) => prohledat.includes(w));
    });
  }, [dokument.sekce, dotaz]);

  const maFiltr = dotaz.trim().length > 0;
  const jePasti = dokument.typ === 'pasti';

  function jeSekceOtevrena(id: string): boolean {
    if (maFiltr) return true;
    if (id in rucneRozbalene) return rucneRozbalene[id];
    return !sbalenoVse;
  }

  function prepniSekci(id: string) {
    const ted = jeSekceOtevrena(id);
    setRucneRozbalene((prev) => ({ ...prev, [id]: !ted }));
  }

  function prepniRezimRozbaleni(sbalit: boolean) {
    setSbalenoVse(sbalit);
    setRucneRozbalene({});
  }

  function skocNaKapitolu(id: string) {
    setRucneRozbalene((prev) => ({ ...prev, [id]: true }));
  }

  return (
    <div className="space-y-6">
      {/* Horní navigace: návrat na přehled + propojený segmentový přepínač materiálů */}
      <div className="cermat-no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={zakladniCesta}
          className="trenazer-prechod text-sm font-semibold text-slate-600 hover:text-[#0f1b2d]"
        >
          ← Všechny materiály
        </Link>

        <nav
          aria-label="Přepínač studijních materiálů"
          className="inline-flex flex-wrap rounded-xl bg-[#e7eef8] p-1 self-start sm:self-auto"
        >
          {index.dokumenty.map((polozka) => {
            const aktivni = polozka.slug === dokument.slug;
            const vicePredmetu = new Set(index.dokumenty.map((d) => d.predmet)).size > 1;
            const zkracenyPredmet = polozka.predmet === 'matematika' ? 'MAT' : 'ČJ';
            const typNazev = STITEK_TYPU[polozka.typ];
            const stitek = vicePredmetu ? `${zkracenyPredmet}: ${typNazev}` : typNazev;
            return (
              <Link
                key={polozka.slug}
                href={`${zakladniCesta}/${polozka.slug}`}
                aria-current={aktivni ? 'page' : undefined}
                className={`trenazer-prechod rounded-lg px-3 py-1.5 text-sm font-semibold ${
                  aktivni
                    ? 'bg-white text-[#0f1b2d] shadow-xs'
                    : 'text-slate-600 hover:text-[#0f1b2d]'
                }`}
              >
                {stitek}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Hlavička dokumentu + vyhledávání a režim zobrazení */}
      <header className="space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0f1b2d]">
            {dokument.titulek}
          </h1>
          <p className="trenazer-cisla text-sm text-slate-600">
            {dokument.predmetNazev} · {dokument.pocetSekci} kapitol
            {dokument.pocetRovnic > 0 ? ` · ${dokument.pocetRovnic} vzorců` : ''}
            {dokument.pocetTabulek > 0 ? ` · ${dokument.pocetTabulek} tabulek` : ''}
            {dokument.podtitulek ? ` · ${dokument.podtitulek}` : ''}
          </p>
        </div>

        <div className="cermat-no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="cermat-filtr" className="sr-only">
              Hledat v kapitolách tohoto materiálu
            </label>
            <input
              id="cermat-filtr"
              type="search"
              value={dotaz}
              onChange={(e) => setDotaz(e.target.value)}
              placeholder="Najít téma, např. procenta, zlomky, čárky…"
              className="trenazer-prechod w-full rounded-xl border border-[#cfd9e6] bg-white px-4 py-2.5 text-sm text-[#0f1b2d] placeholder:text-slate-400 focus:border-[#0062cc] focus:outline-none focus:ring-3 focus:ring-[#0062cc]/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div
              role="group"
              aria-label="Rozbalení kapitol"
              className="inline-flex rounded-xl bg-[#e7eef8] p-1"
            >
              <button
                type="button"
                onClick={() => prepniRezimRozbaleni(false)}
                className={`trenazer-prechod rounded-lg px-3 py-1 text-sm font-semibold cursor-pointer ${
                  !sbalenoVse
                    ? 'bg-white text-[#0f1b2d] shadow-xs'
                    : 'text-slate-600 hover:text-[#0f1b2d]'
                }`}
              >
                Rozbalit vše
              </button>
              <button
                type="button"
                onClick={() => prepniRezimRozbaleni(true)}
                className={`trenazer-prechod rounded-lg px-3 py-1 text-sm font-semibold cursor-pointer ${
                  sbalenoVse
                    ? 'bg-white text-[#0f1b2d] shadow-xs'
                    : 'text-slate-600 hover:text-[#0f1b2d]'
                }`}
              >
                Přehled názvů
              </button>
            </div>

            <a
              href={dokument.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4"
            >
              PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
            >
              Tisk
            </button>
          </div>
        </div>

        {maFiltr && (
          <p className="cermat-no-print trenazer-cisla text-sm text-slate-600">
            Nalezeno {filtrovaneSekce.length} z {dokument.pocetSekci} kapitol.{' '}
            <button
              type="button"
              onClick={() => setDotaz('')}
              className="font-semibold text-[#0062cc] hover:underline cursor-pointer"
            >
              Zobrazit vše
            </button>
          </p>
        )}
      </header>

      {/* Mobilní rozbalovací obsah */}
      <details className="cermat-no-print lg:hidden rounded-xl border border-[#dce4ef] bg-white px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-[#0f1b2d]">
          Rychlý skok na kapitolu ({filtrovaneSekce.length})
        </summary>
        <ol className="mt-3 space-y-1 text-sm list-none p-0">
          {filtrovaneSekce.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={() => skocNaKapitolu(s.id)}
                className="block rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-[#f4f8fe] hover:text-[#0062cc]"
              >
                {s.nadpis}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {/* Hlavní dvousloupcové rozložení: klidný obsah vlevo + jediný souvislý čtecí list vpravo */}
      <div className="grid grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)] gap-8 items-start">
        <aside className="cermat-no-print hidden lg:block sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
          <p className="text-sm font-bold text-[#0f1b2d] mb-3">Kapitoly</p>
          <ol className="space-y-0.5 text-sm list-none p-0 border-l border-[#dce4ef]">
            {filtrovaneSekce.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => skocNaKapitolu(s.id)}
                  className="trenazer-prechod block -ml-px border-l-2 border-transparent py-1.5 pl-3.5 text-slate-600 hover:border-[#0062cc] hover:text-[#0f1b2d] leading-snug"
                >
                  {s.nadpis}
                </a>
              </li>
            ))}
          </ol>
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] divide-y divide-slate-100">
            {/* Úvodní poznámka autora */}
            {dokument.uvodHtml && !maFiltr && (
              <section
                aria-label="Jak s materiálem pracovat"
                className="p-6 sm:p-8"
              >
                <div
                  className={`border-l-[3px] pl-4 ${jePasti ? 'border-amber-500' : 'border-[#0062cc]'}`}
                >
                  <div
                    className="cermat-prose"
                    dangerouslySetInnerHTML={{ __html: dokument.uvodHtml }}
                  />
                </div>
              </section>
            )}

            {/* Kapitoly oddělené jemnými linkami s možností sbalení */}
            {filtrovaneSekce.length === 0 ? (
              <div className="p-8 text-center text-base text-slate-600">
                Hledanému výrazu neodpovídá žádná kapitola v tomto materiálu.
              </div>
            ) : (
              filtrovaneSekce.map((sekce) => {
                const otevreno = jeSekceOtevrena(sekce.id);
                return (
                  <article
                    key={sekce.id}
                    id={sekce.id}
                    className="cermat-sekce-blok scroll-mt-24 px-6 py-5 sm:px-8 sm:py-6"
                  >
                    <button
                      type="button"
                      aria-expanded={otevreno}
                      onClick={() => prepniSekci(sekce.id)}
                      className="flex w-full items-baseline justify-between gap-4 text-left cursor-pointer group"
                    >
                      <h2 className="text-xl font-bold text-[#0f1b2d] group-hover:text-[#0062cc] trenazer-prechod">
                        {sekce.nadpis}
                      </h2>
                      <span
                        aria-hidden="true"
                        className="cermat-no-print shrink-0 text-sm font-semibold text-slate-400 group-hover:text-[#0062cc]"
                      >
                        {otevreno ? 'Skrýt' : 'Zobrazit'}
                      </span>
                    </button>

                    {otevreno && (
                      <div
                        className="cermat-prose mt-4"
                        dangerouslySetInnerHTML={{ __html: sekce.html }}
                      />
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* Navazující akce: propojení zpět do testu z matematiky a simulátoru */}
          <div className="cermat-no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#dce4ef] bg-white px-6 py-5">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-[#0f1b2d]">
                Chcete si postupy hned otestovat?
              </h2>
              <p className="text-sm text-slate-600">
                Zkuste dnešní pětiminutovku nebo diagnostiku slabých míst bez registrace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                href={cilTrenazeru}
                className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8]"
              >
                {textTrenazeru}
              </Link>
              <Link
                href="/testy-na-prijimacky"
                className="text-sm font-semibold text-[#0062cc] hover:underline underline-offset-4"
              >
                Všechny testy →
              </Link>
            </div>
          </div>

          {/* Atribuce CC BY-NC 4.0 */}
          <footer className="border-t border-slate-200/80 pt-5 text-sm text-slate-500 space-y-1.5 leading-relaxed">
            <p>
              Původní studijní materiál zveřejnil autor{' '}
              <strong className="text-slate-700">{index.autor}</strong> v repozitáři{' '}
              <a
                href={index.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#0f1b2d]"
              >
                {index.repoUrl}
              </a>{' '}
              (revize {dokument.commitZdroje}, soubor {dokument.zdrojSoubor}).
            </p>
            <p>
              Licence:{' '}
              <a
                href={index.licenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#0f1b2d]"
              >
                Creative Commons Uveďte původ, Neužívejte komerčně 4.0 ({index.licenceNazev})
              </a>
              . {index.poznamkaUpravy} Materiál je poskytován tak, jak je, bez záruky.
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
