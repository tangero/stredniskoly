import { permanentRedirect } from 'next/navigation';

// Prototyp pastí a taháků se přestěhoval na veřejnou adresu (#632).
export default function PrototypPripravaCermatPage() {
  permanentRedirect('/pasti-a-tahaky');
}
