import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { zavadec } from './_zavadec.mjs';

const KLIC = Buffer.from('zkusebni-klic').toString('base64');
const POLOZKA = '00000000-0000-4000-8000-000000000001';

/** Pošle podepsanou událost a vrátí, co s ní webhook udělal. */
async function posli(typ, data) {
  process.env.RESEND_WEBHOOK_SECRET = `whsec_${KLIC}`;
  process.env.NOVINKY_SECRET = 'zkusebni';
  const zapsane = [];
  const zrusene = [];
  const dotazy = [];
  const s = { dotaz: async (sql, parametry) => { dotazy.push([sql, parametry]); return { rowCount: 1, rows: [] }; } };
  const { POST } = zavadec(null, {
    'next/server': { NextResponse: { json: (telo, init) => ({ telo, status: init?.status ?? 200 }) } },
    '@/lib/novinky-db': { jeDbNastavena: () => true, dotaz: s.dotaz, vTransakci: (prace) => prace(s) },
    '@/lib/novinky-odber': { zrusPodleAdresy: async (adresa) => { zrusene.push(adresa); return 1; } },
    '@/lib/novinky-token': { otisk: (hodnota) => hodnota },
    '@/lib/novinky-fronta': { zapisVysledekPolozky: async (_s, polozka, _resendId, stav) => { zapsane.push([polozka, stav]); } },
  })('src/app/api/novinky/resend-webhook/route.ts');
  const telo = JSON.stringify({ type: typ, data: { email_id: 'zkusebni', to: ['rodic@example.cz'], ...data } });
  const cas = String(Math.floor(Date.now() / 1000));
  const podpis = createHmac('sha256', Buffer.from(KLIC, 'base64')).update(`udalost.${cas}.${telo}`).digest('base64');
  const odpoved = await POST({
    headers: new Map([['svix-id', 'udalost'], ['svix-timestamp', cas], ['svix-signature', `v1,${podpis}`]]),
    text: async () => telo,
  });
  return { status: odpoved.status, zapsane, zrusene, dotazy };
}

test('značky chodí jako objekt a událost se podle nich spáruje s položkou', async () => {
  const v = await posli('email.delivered', { tags: { polozka: POLOZKA } });
  assert.deepEqual({ status: v.status, zapsane: v.zapsane, zrusene: v.zrusene }, { status: 200, zapsane: [[POLOZKA, 'delivered']], zrusene: [] });
});

test('událost bez značek nebo se značkami jako pole projde také', async () => {
  assert.equal((await posli('email.delivered', {})).status, 200);
  const v = await posli('email.delivered', { tags: [{ name: 'polozka', value: POLOZKA }] });
  assert.deepEqual(v.zapsane, [[POLOZKA, 'delivered']]);
});

test('trvalá nedoručitelnost a stížnost odběr ruší, dočasná ne', async () => {
  const tags = { polozka: POLOZKA };
  assert.deepEqual((await posli('email.bounced', { tags, bounce: { type: 'Permanent' } })).zrusene, ['rodic@example.cz']);
  assert.deepEqual((await posli('email.complained', { tags })).zrusene, ['rodic@example.cz']);
  const docasna = await posli('email.bounced', { tags, bounce: { type: 'Temporary' } });
  assert.deepEqual({ status: docasna.status, zapsane: docasna.zapsane, zrusene: docasna.zrusene }, { status: 200, zapsane: [[POLOZKA, 'bounced']], zrusene: [] });
});

test('dočasný bounce označí účinek za hotový už v transakci, trvalý ne', async () => {
  const tags = { polozka: POLOZKA };
  const oznaceni = (v) => v.dotazy.find(([sql]) => sql.includes('set zpracovano'));
  const docasna = oznaceni(await posli('email.bounced', { tags, bounce: { type: 'Temporary' } }));
  assert.equal(docasna[1][1], false, 'bez rušení se účinek značí hotový hned');
  const trvala = oznaceni(await posli('email.bounced', { tags, bounce: { type: 'Permanent' } }));
  assert.equal(trvala[1][1], true, 'rušení zůstává nedokončené do provedení');
});

test('obnova účinků vyřazuje dočasné bouncy podle typu v těle', async () => {
  const { readFileSync } = await import('node:fs');
  const zdroj = readFileSync('src/lib/novinky-fronta.ts', 'utf8');
  const dotaz = zdroj.slice(zdroj.indexOf('export async function najdiNedokonceneUcinky'));
  assert.ok(dotaz.includes("telo_bez_adresy->'data'->'bounce'->>'type'"));
});
