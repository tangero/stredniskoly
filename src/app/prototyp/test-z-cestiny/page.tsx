import { permanentRedirect } from 'next/navigation';

// Prototyp testu z češtiny se přestěhoval na veřejnou adresu /test-z-cestiny.
export default function PrototypTestZCestinyPage() {
  permanentRedirect('/test-z-cestiny');
}
