import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { PrehledHistorieRozcestnik } from '@/components/prototyp/PrehledHistorieRozcestnik';
import '@/components/prototyp/trenazer.css';

// Rozcestník pro procvičování přijímaček z matematiky a češtiny + navazující materiály.

const TITULEK = 'Testy na přijímačky z matematiky a češtiny';
const POPISEK =
  'Procvičování na jednotnou přijímací zkoušku z matematiky i českého jazyka: dnešní pětiminutovka, krátká diagnostika slabých míst a volný trénink bez registrace.';

export const metadata: Metadata = {
  title: TITULEK,
  description: POPISEK,
  alternates: { canonical: '/testy-na-prijimacky' },
  openGraph: {
    title: TITULEK,
    description: POPISEK,
    type: 'website',
    url: '/testy-na-prijimacky',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITULEK,
    description: POPISEK,
  },
};

export default function TestyNaPrijimackyPage() {
  return (
    <>
      <Header />
      <main className="trenazer-platno">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-8 pb-14 space-y-8">
          <header className="space-y-2.5">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0f1b2d]">
              Testy na přijímačky
            </h1>
            <p className="max-w-[60ch] text-base text-slate-600 leading-relaxed">
              Dnešní pětiminutovka, krátká diagnostika slabých míst i volný trénink s vysvětlením po
              krocích. Zdarma a bez registrace.
            </p>
          </header>

          <PrehledHistorieRozcestnik />

          {/* Jednotný pracovní list: Matematika a Čeština + Pasti a taháky */}
          <div className="rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] divide-y divide-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
              {/* Matematika */}
              <section className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="border-l-[3px] border-[#0062cc] pl-4 space-y-1">
                    <h2 className="text-xl font-bold text-[#0f1b2d]">Matematika na přijímačky</h2>
                    <p className="text-sm text-slate-500">5., 7. a 9. ročník · 16 okruhů</p>
                  </div>
                  <p className="text-base text-slate-600 leading-relaxed">
                    Zlomky, procenta, rovnice, výrazy, slovní úlohy i geometrické náčrtky. Vždy nová
                    zadání s přesným vyhodnocením zlomků a postupnou nápovědou.
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                    <li>Dnešní pětiminutovka (5 úloh, stopky až po spuštění)</li>
                    <li>Krátká diagnostika všech okruhů s doporučením slabých míst</li>
                    <li>Volný trénink vybraného okruhu s opravným pokusem</li>
                  </ul>
                </div>

                <div>
                  <Link
                    href="/test-z-matematiky"
                    className="trenazer-prechod inline-flex items-center rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8]"
                  >
                    Spustit test z matematiky →
                  </Link>
                </div>
              </section>

              {/* Čeština */}
              <section className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="border-l-[3px] border-amber-500 pl-4 space-y-1">
                    <h2 className="text-xl font-bold text-[#0f1b2d]">Čeština na přijímačky</h2>
                    <p className="text-sm text-slate-500">9. ročník · 5 hlavních okruhů</p>
                  </div>
                  <p className="text-base text-slate-600 leading-relaxed">
                    Porozumění výchozímu textu (ANO/NE se zvýrazněním opory), vyhledání pravopisných
                    chyb přímo v textu, věta s chybou, spisovnost a slovní druhy.
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
                    <li>Dnešní pětiminutovka a krátká diagnostika hlavních okruhů</li>
                    <li>Rozbor chyb v textu včetně pravidel a odkazu do učebnice</li>
                    <li>Okamžité ověření pochopení na další podobné úloze</li>
                  </ul>
                </div>

                <div>
                  <Link
                    href="/test-z-cestiny"
                    className="trenazer-prechod inline-flex items-center rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8]"
                  >
                    Spustit test z češtiny →
                  </Link>
                </div>
              </section>
            </div>

            {/* Navazující materiály: Pasti, taháky a strategie */}
            <section className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0f1b2d]">
                  Pasti, taháky a strategie k přijímačkám
                </h2>
                <p className="text-sm text-slate-600 max-w-[56ch]">
                  Přehledy učiva, opakující se chytáky z ostrých testů, zásobník strategií i typové
                  úlohy pro rychlé čtení na mobilu i tisk.
                </p>
              </div>
              <Link
                href="/pasti-a-tahaky"
                className="trenazer-prechod shrink-0 text-sm font-semibold text-[#0062cc] hover:underline underline-offset-4"
              >
                Otevřít pasti a taháky →
              </Link>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
