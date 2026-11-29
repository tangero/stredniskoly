import { NextResponse } from 'next/server';
import { getPolozkyHledani } from '@/lib/data';
import { zabalPolozkyHledani } from '@/lib/hledani-kompakt';

// Kompaktní sloupcový formát položek hledání (`src/lib/hledani-kompakt.ts`). Leží na vlastní adrese,
// aby klientský bundle z předchozího nasazení, který čte z `/api/hledani` prosté pole, nespadl
// (docs/gotchas.md). Vzniká při buildu jako statický soubor.
export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json(zabalPolozkyHledani(await getPolozkyHledani()), {
    headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
  });
}
