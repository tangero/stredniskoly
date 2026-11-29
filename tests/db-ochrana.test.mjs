import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorChraneneCteniDb, JISTIC_DB_MS } from '../src/lib/db-ochrana.ts';

function volby(nacti, extra = {}) {
  let cas = 1000;
  const v = {
    jeDbNastavena: () => true,
    nacti,
    zaloha: () => 'zaloha',
    zpravaChyby: 'test',
    ted: () => cas,
    vynutitJisticVTestu: true,
    ...extra,
  };
  return { v, posun: (ms) => { cas += ms; } };
}

test('souběžná volání sdílejí jediný dotaz', async () => {
  let pocet = 0;
  const { v } = volby(async () => {
    pocet++;
    await new Promise((r) => setTimeout(r, 10));
    return 'db';
  });
  const cti = vytvorChraneneCteniDb(v);
  const r = await Promise.all([cti(), cti(), cti()]);
  assert.deepEqual(r, ['db', 'db', 'db']);
  assert.equal(pocet, 1);
});

test('chyba otevře jistič, vrátí zálohu a po lhůtě zkusí znovu', async () => {
  let pocet = 0;
  let selhat = true;
  const { v, posun } = volby(async () => {
    pocet++;
    if (selhat) throw new Error('x');
    return 'db';
  });
  const puvodni = console.error;
  console.error = () => {};
  try {
    const cti = vytvorChraneneCteniDb(v);
    assert.equal(await cti(), 'zaloha');
    assert.equal(await cti(), 'zaloha');
    assert.equal(pocet, 1);
    selhat = false;
    posun(JISTIC_DB_MS + 1);
    assert.equal(await cti(), 'db');
    assert.equal(pocet, 2);
  } finally {
    console.error = puvodni;
  }
});

test('ignorovaná chyba neotevře jistič', async () => {
  let pocet = 0;
  const { v } = volby(
    async () => {
      pocet++;
      throw new Error('seed');
    },
    { ignorovanaChyba: () => true },
  );
  const cti = vytvorChraneneCteniDb(v);
  assert.equal(await cti(), 'zaloha');
  assert.equal(await cti(), 'zaloha');
  assert.equal(pocet, 2);
});

test('bez nastavené DB se rovnou vrací záloha', async () => {
  let pocet = 0;
  const { v } = volby(async () => { pocet++; return 'db'; }, { jeDbNastavena: () => false });
  assert.equal(await vytvorChraneneCteniDb(v)(), 'zaloha');
  assert.equal(pocet, 0);
});
