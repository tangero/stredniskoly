import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { zavadec } from './_zavadec.mjs';
import { nactiStavOdesilace, ocekavanyDen, vyhodnotZdravi } from '../src/lib/kontrola-zdravi.ts';
import { zpravaHlidani } from '../src/lib/novinky-hlidani.ts';

const POLEDNE = new Date('2027-01-12T12:00:00Z');

test('ráno před během odesílače stačí včerejší běh, potom se čeká dnešní', () => {
  assert.equal(ocekavanyDen(new Date('2027-01-12T07:59:00Z')), '2027-01-11');
  assert.equal(ocekavanyDen(new Date('2027-01-12T08:00:00Z')), '2027-01-12');
  assert.equal(ocekavanyDen(new Date('2027-01-01T00:10:00Z')), '2026-12-31');
});

test('zastavený odesílač je chyba, uvízlá zpráva varování', () => {
  const stav = (posledniBeh, uvizleZpravy = false) => vyhodnotZdravi({ posledniBeh, uvizleZpravy }, POLEDNE).status;
  assert.equal(stav('2027-01-12'), 'healthy');
  assert.equal(stav('2027-01-12', true), 'degraded');
  assert.equal(stav('2027-01-11'), 'unhealthy');
  assert.equal(stav(null), 'unhealthy');
});

test('dotaz nad skutečným Postgresem: poslední běh a uvízlé zprávy', async () => {
  const db = new PGlite();
  await db.exec(`
    create table zprava_verze (zprava text, splatnost date);
    create table odberatel (id int, email text);
    create table zadost_o_potvrzeni (jti text, email text);
    create table polozka_odeslani (stav text, ucel text, odberatel_id int, zadost_jti text, vlozeno timestamptz);
    insert into zadost_o_potvrzeni values ('a', 'rodic@skola.test'), ('b', 'robot@example.com');
    insert into zprava_verze values ('novinky/2027/kriteria', '2027-03-01');`);
  const s = { dotaz: async (sql, hodnoty) => db.query(sql, hodnoty) };
  try {
    assert.deepEqual(await nactiStavOdesilace(s, POLEDNE), { posledniBeh: null, uvizleZpravy: false });
    await db.query('insert into zprava_verze values ($1, $2)', [zpravaHlidani('2027-01-12'), '2027-01-12']);
    await db.exec(`insert into polozka_odeslani values
      ('ceka', 'potvrzeni', null, 'b', '2027-01-01T00:00:00Z'),
      ('ceka', 'potvrzeni', null, null, '2027-01-01T00:00:00Z'),
      ('odeslana', 'potvrzeni', null, 'a', '2027-01-01T00:00:00Z'),
      ('ceka', 'potvrzeni', null, 'a', '2027-01-12T06:30:00Z')`);
    assert.deepEqual(await nactiStavOdesilace(s, POLEDNE), { posledniBeh: '2027-01-12', uvizleZpravy: false });
    await db.exec(`insert into polozka_odeslani values ('ceka', 'potvrzeni', null, 'a', '2027-01-11T06:30:00Z')`);
    assert.equal((await nactiStavOdesilace(s, POLEDNE)).uvizleZpravy, true);
  } finally {
    await db.close();
  }
});

async function odpoved({ nastavena = true, nacti }) {
  const { GET } = zavadec(null, {
    'next/server': {
      NextResponse: { json: (telo, init) => ({ telo, status: init.status, cache: init.headers['Cache-Control'] }) },
    },
    '@/lib/novinky-db': { jeDbNastavena: () => nastavena, dotaz: async () => ({ rows: [], rowCount: 0 }) },
    '@/lib/kontrola-zdravi': { nactiStavOdesilace: nacti, vyhodnotZdravi },
  })('src/app/api/health/route.ts');
  const puvodni = console.error;
  console.error = () => {};
  try {
    return await GET();
  } finally {
    console.error = puvodni;
  }
}

test('route: v pořádku 200 s hodinou na CDN', async () => {
  const dnes = new Date().toISOString().slice(0, 10);
  const o = await odpoved({ nacti: async () => ({ posledniBeh: dnes, uvizleZpravy: false }) });
  assert.deepEqual(o, {
    telo: { status: 'healthy', issues: [] }, status: 200, cache: 'public, max-age=0, s-maxage=3600',
  });
});

test('route: výpadek databáze je 503, neukládá se a neprozradí podrobnosti', async () => {
  const o = await odpoved({ nacti: async () => { throw new Error('postgres://tajne'); } });
  assert.deepEqual(o, {
    telo: { status: 'unhealthy', issues: ['Databáze neodpovídá'] }, status: 503, cache: 'no-store',
  });
  assert.equal((await odpoved({ nastavena: false })).status, 503);
});
