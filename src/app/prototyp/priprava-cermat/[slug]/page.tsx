import { permanentRedirect } from 'next/navigation';

// Prototyp pastí a taháků se přestěhoval na veřejnou adresu (#632).
export default async function PrototypPripravaCermatDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/pasti-a-tahaky/${encodeURIComponent(slug)}`);
}
