import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { PripravaCermatCtecka } from '@/components/prototyp/PripravaCermatCtecka';
import { TrenazerHeader } from '@/components/prototyp/TrenazerHeader';
import { nactiPripravaDokument, nactiPripravaIndex } from '@/lib/priprava-cermat';

export async function generateStaticParams() {
  const index = await nactiPripravaIndex();
  return index.dokumenty.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dok = await nactiPripravaDokument(slug);
  return {
    title: dok ? `Prototyp: ${dok.titulek}` : 'Prototyp: studijní materiál',
    robots: { index: false, follow: false },
  };
}

export default async function PrototypPripravaCermatDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [dokument, index] = await Promise.all([
    nactiPripravaDokument(slug),
    nactiPripravaIndex(),
  ]);

  if (!dokument) {
    notFound();
  }

  return (
    <>
      <TrenazerHeader sekce="materialy" />
      <main className="trenazer-platno">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-7 pb-14">
          <PripravaCermatCtecka dokument={dokument} index={index} />
        </div>
      </main>
      <Footer />
    </>
  );
}
