import test from 'node:test';
import assert from 'node:assert/strict';
import { vytvorChraneneCteniDb, JISTIC_DB_MS, JISTIC_PRAH } from '../src/lib/db-ochrana.ts';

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

test('každé volání volá nacti samo (značky unstable_cache se registrují volajícímu)', async () => {
  let pocet = 0;
  const { v } = volby(async () => {
    pocet++;
    await new Promise((r) => setTimeout(r, 10));
    return 'db';
  });
  const cti = vytvorChraneneCteniDb(v);
  const r = await Promise.all([cti(), cti(), cti()]);
  assert.deepEqual(r, ['db', 'db', 'db']);
  assert.equal(pocet, 3);
});

test('jediná přechodná chyba jistič neotevře', async () => {
  let pocet = 0;
  let selhat = true;
  const { v } = volby(async () => {
    pocet++;
    if (selhat) { selhat = false; throw new Error('x'); }
    return 'db';
  });
  const puvodni = console.error;
  console.error = () => {};
  try {
    const cti = vytvorChraneneCteniDb(v);
    assert.equal(await cti(), 'zaloha');
    assert.equal(await cti(), 'db');
    assert.equal(pocet, 2);
  } finally {
    console.error = puvodni;
  }
});

test('opakované chyby otevřou jistič, po lhůtě se zkusí znovu', async () => {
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
    for (let i = 0; i < JISTIC_PRAH; i++) assert.equal(await cti(), 'zaloha');
    assert.equal(pocet, JISTIC_PRAH);
    assert.equal(await cti(), 'zaloha');
    assert.equal(pocet, JISTIC_PRAH, 'otevřený jistič nevolá DB');
    posun(JISTIC_DB_MS + 1);
    assert.equal(await cti(), 'zaloha');
    assert.equal(pocet, JISTIC_PRAH + 1, 'zkušební pokus po lhůtě');
    assert.equal(await cti(), 'zaloha');
    assert.equal(pocet, JISTIC_PRAH + 1, 'neúspěšný zkušební pokus jistič znovu otevře');
    selhat = false;
    posun(JISTIC_DB_MS + 1);
    assert.equal(await cti(), 'db');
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
