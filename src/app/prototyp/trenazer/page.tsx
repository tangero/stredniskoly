import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { TrenazerHeader } from '@/components/prototyp/TrenazerHeader';
import { TrenazerMatematiky } from '@/components/prototyp/TrenazerMatematiky';

// ============================================================================
// Prototyp parametrického trenažéru matematiky (/prototyp/trenazer).
//
// Nezalistovaná stránka (`robots: noindex, nofollow`), nikde na ni nevede
// veřejný odkaz a není v sitemapě. Používá vlastní odlehčenou hlavičku
// `TrenazerHeader` bez plné navigace portálu a bez ukládání do localStorage.
// ============================================================================

export const metadata: Metadata = {
  title: 'Prototyp: trenažér matematiky',
  robots: { index: false, follow: false },
};

export default function PrototypTrenazerPage() {
  return (
    <>
      <TrenazerHeader />
      <main className="trenazer-platno">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-14 space-y-6">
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
