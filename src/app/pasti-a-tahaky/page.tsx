import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { nactiPripravaIndex } from '@/lib/priprava-cermat';
import '@/components/prototyp/trenazer.css';

// Pasti a taháky k přijímačkám (#632): webová podoba studijních materiálů
// zdenekmach/prijimacky-cermat (CC BY-NC 4.0, atribuce dole na stránce).

const TITULEK = 'Pasti a taháky k přijímačkám z češtiny a matematiky';
const POPISEK =
  'Opakující se chytáky z testů jednotné přijímací zkoušky a přehledy učiva z češtiny a matematiky pro rychlé čtení na mobilu i tisk.';

export const metadata: Metadata = {
  title: TITULEK,
  description: POPISEK,
  alternates: { canonical: '/pasti-a-tahaky' },
  openGraph: { title: TITULEK, description: POPISEK, type: 'website', url: '/pasti-a-tahaky' },
  twitter: { card: 'summary_large_image', title: TITULEK, description: POPISEK },
};

export default async function PastiATahakyPage() {
  const index = await nactiPripravaIndex();
  const pasti = index.dokumenty.filter((d) => d.typ === 'pasti');
  const tahaky = index.dokumenty.filter((d) => d.typ === 'tahak');
  const strategieATypove = index.dokumenty.filter(
    (d) => d.typ === 'strategie' || d.typ === 'typove-ulohy',
  );

  return (
    <>
      <Header />
      <main className="trenazer-platno">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-8 pb-14 space-y-8">
          <header className="space-y-2.5">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0f1b2d]">
              Pasti a taháky k přijímačkám
            </h1>
            <p className="max-w-[60ch] text-base text-slate-600 leading-relaxed">
              Opakující se chytáky z ostrých testů CERMAT a přehledy učiva z češtiny a matematiky
              připravené pro rychlé čtení na mobilu i tisk.
            </p>
          </header>

          {/* Jednotný pracovní list rozdělený jemnými linkami (bez vnořených boxů) */}
          <div className="rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] divide-y divide-slate-100">
            {/* Sekce 1: Pasti */}
            <section className="p-6 sm:p-8 space-y-5">
              <div className="border-l-[3px] border-amber-500 pl-4 space-y-1">
                <h2 className="text-xl font-bold text-[#0f1b2d]">Pasti z ostrých testů</h2>
                <p className="max-w-[62ch] text-base text-slate-600">
                  Konkrétní chyby, které se v testech vracejí rok co rok. Ideální projít před
                  cvičnými testy.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                {pasti.map((dok) => (
                  <article
                    key={dok.slug}
                    className="flex flex-col justify-between space-y-3 border-t border-slate-100 pt-4"
                  >
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-amber-800">{dok.predmetNazev}</p>
                      <h3 className="text-base font-bold text-[#0f1b2d]">
                        <Link
                          href={`/pasti-a-tahaky/${dok.slug}`}
                          className="trenazer-prechod hover:text-[#0062cc]"
                        >
                          {dok.titulek}
                        </Link>
                      </h3>
                      <p className="text-base text-slate-600 leading-relaxed">{dok.kratkyPopis}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm">
                      <Link
                        href={`/pasti-a-tahaky/${dok.slug}`}
                        className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
                      >
                        Číst na webu →
                      </Link>
                      <span className="trenazer-cisla text-slate-500">
                        {dok.pocetSekci} kapitol
                        {dok.pocetRovnic > 0 ? ` · ${dok.pocetRovnic} vzorců` : ''}
                        {' · '}
                        <a
                          href={dok.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 underline hover:text-[#0f1b2d]"
                        >
                          PDF
                        </a>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Sekce 2: Taháky */}
            <section className="p-6 sm:p-8 space-y-5">
              <div className="border-l-[3px] border-[#0062cc] pl-4 space-y-1">
                <h2 className="text-xl font-bold text-[#0f1b2d]">Taháky k rychlému opakování</h2>
                <p className="max-w-[62ch] text-base text-slate-600">
                  Dvanáct stručných přehledů pravidel, tabulek a vzorců pro poslední dny před
                  zkouškou.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                {tahaky.map((dok) => (
                  <article
                    key={dok.slug}
                    className="flex flex-col justify-between space-y-3 border-t border-slate-100 pt-4"
                  >
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-[#0062cc]">{dok.predmetNazev}</p>
                      <h3 className="text-base font-bold text-[#0f1b2d]">
                        <Link
                          href={`/pasti-a-tahaky/${dok.slug}`}
                          className="trenazer-prechod hover:text-[#0062cc]"
                        >
                          {dok.titulek}
                        </Link>
                      </h3>
                      <p className="text-base text-slate-600 leading-relaxed">{dok.kratkyPopis}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm">
                      <Link
                        href={`/pasti-a-tahaky/${dok.slug}`}
                        className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
                      >
                        Číst na webu →
                      </Link>
                      <span className="trenazer-cisla text-slate-500">
                        {dok.pocetSekci} kapitol
                        {dok.pocetRovnic > 0 ? ` · ${dok.pocetRovnic} vzorců` : ''}
                        {' · '}
                        <a
                          href={dok.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 underline hover:text-[#0f1b2d]"
                        >
                          PDF
                        </a>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Sekce 3: Strategie a typové úlohy z češtiny */}
            {strategieATypove.length > 0 && (
              <section className="p-6 sm:p-8 space-y-5">
                <div className="border-l-[3px] border-emerald-600 pl-4 space-y-1">
                  <h2 className="text-xl font-bold text-[#0f1b2d]">
                    Strategie a typové úlohy z češtiny
                  </h2>
                  <p className="max-w-[62ch] text-base text-slate-600">
                    Podrobná pravidla, postupy řešení a rozbor typů úloh z českého jazyka pro 9.
                    ročník.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                  {strategieATypove.map((dok) => (
                    <article
                      key={dok.slug}
                      className="flex flex-col justify-between space-y-3 border-t border-slate-100 pt-4"
                    >
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-emerald-800">{dok.typNazev}</p>
                        <h3 className="text-base font-bold text-[#0f1b2d]">
                          <Link
                            href={`/pasti-a-tahaky/${dok.slug}`}
                            className="trenazer-prechod hover:text-[#0062cc]"
                          >
                            {dok.titulek}
                          </Link>
                        </h3>
                        <p className="text-base text-slate-600 leading-relaxed">
                          {dok.kratkyPopis}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm">
                        <Link
                          href={`/pasti-a-tahaky/${dok.slug}`}
                          className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
                        >
                          Číst na webu →
                        </Link>
                        <span className="trenazer-cisla text-slate-500">
                          {dok.pocetSekci} kapitol ·{' '}
                          <a
                            href={dok.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-600 underline hover:text-[#0f1b2d]"
                          >
                            PDF
                          </a>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Sekce 4: Stažení a propojení do testů */}
            <section className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0f1b2d]">
                  Hned si učivo vyzkoušejte v testech
                </h2>
                <p className="text-sm text-slate-600 max-w-[52ch]">
                  Ke každému okruhu v testech z matematiky i češtiny vedou přímé odkazy zpět do
                  těchto materiálů.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <Link
                  href="/testy-na-prijimacky"
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8]"
                >
                  Otevřít testy na přijímačky →
                </Link>
                <a
                  href={index.zipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-slate-700 hover:text-[#0f1b2d] underline underline-offset-4"
                >
                  Celý balík ZIP
                </a>
              </div>
            </section>
          </div>

          {/* Odkazy na úplný repozitář a víceletá gymnázia */}
          <div className="space-y-3 border-t border-slate-200/80 pt-5 text-sm text-slate-600">
            <p className="max-w-[65ch] leading-relaxed">
              V původním repozitáři jsou navíc obsáhlé zásobníky strategií s obrázky, typové úlohy a
              samostatné sady pro{' '}
              <a
                href="https://github.com/zdenekmach/prijimacky-cermat-7-trida"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0062cc] hover:underline"
              >
                šestiletá gymnázia
              </a>{' '}
              i{' '}
              <a
                href="https://github.com/zdenekmach/prijimacky-cermat-5-trida"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0062cc] hover:underline"
              >
                osmiletá gymnázia
              </a>
              .
            </p>
            <p className="max-w-[65ch] leading-relaxed text-slate-500">
              Autor původních materiálů:{' '}
              <strong className="text-slate-700">{index.autor}</strong> (
              <a
                href={index.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#0f1b2d]"
              >
                GitHub
              </a>
              , revize {index.commitZdroje}), licence{' '}
              <a
                href={index.licenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#0f1b2d]"
              >
                {index.licenceNazev}
              </a>
              . {index.poznamkaUpravy} Materiál je poskytován tak, jak je, bez záruky.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
