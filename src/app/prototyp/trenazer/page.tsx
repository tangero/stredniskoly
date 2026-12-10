import { permanentRedirect } from 'next/navigation';

// Prototyp trenažéru se přestěhoval na veřejnou adresu (#632).
export default function PrototypTrenazerPage() {
  permanentRedirect('/trenazer-matematiky');
}
