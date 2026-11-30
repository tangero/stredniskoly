import { NextRequest, NextResponse } from 'next/server';
import { jeTokenPlatny } from '@/lib/veletrhy-api';
import { obnovVsechnySkolniNovinky } from '@/lib/skolni-novinky-verejne';

// ============================================================================
// Zneplatnění 12h kyblíkové cache školních novinek po sklizni nebo ruční
// změně přepínačů v databázi (obdoba `/api/veletrhy/revalidace`).
//
// POST = zavolá obnovVsechnySkolniNovinky(). Nic nečte ani nezapisuje do DB.
// Chráněno `CRON_SECRET` (hlavička Authorization: Bearer).
// ============================================================================

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const dodany = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!jeTokenPlatny(dodany, process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'Neautorizováno.' }, { status: 401 });
  }
  obnovVsechnySkolniNovinky();
  return NextResponse.json({ ok: true });
}
