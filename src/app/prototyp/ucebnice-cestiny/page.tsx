import { permanentRedirect } from 'next/navigation';

// Prototyp učebnice češtiny se sloučil do veřejného přehledu /pasti-a-tahaky.
export default function PrototypUcebniceCestinyPage() {
  permanentRedirect('/pasti-a-tahaky');
}
