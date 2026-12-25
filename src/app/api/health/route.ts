import { NextResponse } from 'next/server';
import { dotaz, jeDbNastavena } from '@/lib/novinky-db';
import { nactiStavOdesilace, vyhodnotZdravi, type Zdravi } from '@/lib/kontrola-zdravi';

export const dynamic = 'force-dynamic';

/** Kratší než limit hlídače (10 s), aby dostal odpověď, a ne přerušené spojení. */
const LIMIT_MS = 8000;

/**
 * GET /api/health: databáze a odesílač novinek (docs/monitoring-produkce.md).
 *
 * V pořádku se odpověď drží hodinu na CDN, ať častý dotaz hlídače nebudí
 * databázi. Problém se neukládá, aby bylo hned vidět, že pominul.
 */
export async function GET() {
  const zdravi = await zjistiZdravi();
  return NextResponse.json(zdravi, {
    status: zdravi.status === 'unhealthy' ? 503 : 200,
    headers: {
      'Cache-Control': zdravi.status === 'healthy' ? 'public, max-age=0, s-maxage=3600' : 'no-store',
    },
  });
}

async function zjistiZdravi(): Promise<Zdravi> {
  if (!jeDbNastavena()) return { status: 'unhealthy', issues: ['Databáze není nastavená'] };
  const kdy = new Date();
  let casovac: ReturnType<typeof setTimeout> | undefined;
  try {
    const limit = new Promise<never>((_, zamitni) => {
      casovac = setTimeout(() => zamitni(new Error(`databáze neodpověděla do ${LIMIT_MS} ms`)), LIMIT_MS);
    });
    return vyhodnotZdravi(await Promise.race([nactiStavOdesilace({ dotaz }, kdy), limit]), kdy);
  } catch (chyba) {
    console.error('❌ Kontrola zdraví: databáze selhala:', chyba);
    return { status: 'unhealthy', issues: ['Databáze neodpovídá'] };
  } finally {
    clearTimeout(casovac);
  }
}
