import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TrenazerMatematiky } from '@/components/prototyp/TrenazerMatematiky';

// Test z matematiky na přijímačky (#632), dřív „trenažér“. Úlohy generuje web sám (src/lib/trenazer),
// nepřebírá zkušební dokumentaci CERMAT. Dřív nezalistovaný prototyp na /prototyp/trenazer,
// odkud se teď trvale přesměrovává.

const TITULEK = 'Test z matematiky na přijímačky';
const POPISEK =
  'Matematika na jednotnou přijímací zkoušku: dnešní pětiminutovka, krátká diagnostika slabých míst a volný trénink s nápovědou po krocích. Zdarma, bez registrace.';

export const metadata: Metadata = {
  title: TITULEK,
  description: POPISEK,
  alternates: { canonical: '/test-z-matematiky' },
  openGraph: {
    title: TITULEK,
    description: POPISEK,
    type: 'website',
    url: '/test-z-matematiky',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITULEK,
    description: POPISEK,
  },
};

export default function TestZMatematikyPage() {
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
              href="/test-z-cestiny"
              className="trenazer-prechod font-semibold text-[#0062cc] hover:underline underline-offset-4"
            >
              Přejít na češtinu →
            </Link>
          </div>

          <header className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0f1b2d]">
              Matematika na přijímačky
            </h1>
            <p className="max-w-[58ch] text-base text-slate-600 leading-relaxed">
              Dnešní pětiminutovka, krátká diagnostika slabých míst i volný trénink s nápovědou po
              krocích.
            </p>
          </header>

          <TrenazerMatematiky />
        </div>
      </main>
      <Footer />
    </>
  );
}
