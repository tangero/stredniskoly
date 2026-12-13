import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { TrenazerCestiny } from '@/components/prototyp/TrenazerCestiny';

// Test z češtiny na přijímačky: 9. ročník, 5 hlavních okruhů (B1, C2, C1, D2, D1).
// Vlastní pilotní banka úloh (src/lib/trenazer-cestina), propojená na /pasti-a-tahaky.

const TITULEK = 'Test z češtiny na přijímačky';
const POPISEK =
  'Čeština na jednotnou přijímací zkoušku: porozumění textu, vyhledání pravopisných chyb, věta s chybou, spisovnost a slovní druhy. Zdarma, bez registrace.';

export const metadata: Metadata = {
  title: TITULEK,
  description: POPISEK,
  alternates: { canonical: '/test-z-cestiny' },
  openGraph: {
    title: TITULEK,
    description: POPISEK,
    type: 'website',
    url: '/test-z-cestiny',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITULEK,
    description: POPISEK,
  },
};

export default function TestZCestinyPage() {
  return (
    <>
      <Header />
      <main className="trenazer-platno">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-14 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <Link
              href="/testy-na-prijimacky"
              className="trenazer-prechod font-semibold text-slate-600 hover:text-[#0f1b2d]"
            >
              ← Testy na přijímačky
            </Link>
            <Link
              href="/test-z-matematiky"
              className="trenazer-prechod font-semibold text-[#0062cc] hover:underline underline-offset-4"
            >
              Přejít na matematiku →
            </Link>
          </div>

          <header className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0f1b2d]">
              Čeština na přijímačky
            </h1>
            <p className="max-w-[60ch] text-base text-slate-600 leading-relaxed">
              Dnešní pětiminutovka, krátká diagnostika slabých míst i volný trénink s vysvětlením a
              odkazy do studijních materiálů.
            </p>
          </header>

          <TrenazerCestiny cestaUcebnice="/pasti-a-tahaky" />
        </div>
      </main>
      <Footer />
    </>
  );
}
