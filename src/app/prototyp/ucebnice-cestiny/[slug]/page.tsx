import { permanentRedirect } from 'next/navigation';

// Prototypové kapitoly češtiny se přestěhovaly pod /pasti-a-tahaky/<slug>.
export default async function PrototypUcebniceCestinyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/pasti-a-tahaky/${slug}`);
}
