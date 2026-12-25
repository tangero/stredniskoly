import test from 'node:test';
import assert from 'node:assert/strict';
import { zavadec } from './_zavadec.mjs';

test('cron čte manifest z veřejné adresy, i když ho Vercel volá na adrese nasazení', async () => {
  process.env.CRON_SECRET = 'zkusebni';
  process.env.NOVINKY_SECRET = 'zkusebni';
  const adresy = [];
  const { GET } = zavadec(null, {
    crypto: { timingSafeEqual: (a, b) => a.equals(b) },
    'next/server': { NextResponse: { json: (telo, init) => ({ telo, status: init?.status ?? 200 }) } },
    '@/lib/novinky-db': { jeDbNastavena: () => true },
    '@/lib/novinky-email': { jeResendNastaven: () => true },
    '@/lib/novinky-odesilac': {
      zajistiRozpocet: async () => {},
      nactiZpravy: async (base) => { adresy.push(base); return []; },
    },
    '@/lib/rejstrik-nazev-skoly': {},
    '@/lib/novinky-servisni': {},
    '@/lib/novinky-odber': {},
    '@/lib/novinky-rozpocet': {
      denniObdobi: () => 'den', mesicniObdobi: () => 'mesic', kvotaTarifu: () => 1, limitRozpoctu: () => 1,
    },
    '@/lib/stav-datovych-sad': { zobrazeneObdobi: async () => '2027' },
    '@/lib/site.mjs': { SITE_URL: 'https://www.prijimackynaskolu.cz' },
  })('src/app/api/novinky/odeslat/route.ts');
  const odpoved = await GET({
    headers: new Map([['authorization', 'Bearer zkusebni'], ['host', 'stredniskoly-abc.vercel.app']]),
    nextUrl: { searchParams: new URLSearchParams('nanecisto=1') },
  });
  assert.equal(odpoved.status, 200);
  assert.deepEqual(adresy, ['https://www.prijimackynaskolu.cz']);
});
