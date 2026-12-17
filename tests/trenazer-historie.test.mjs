import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { zavadec } from './_zavadec.mjs';

const load = zavadec(React);
const {
  jeDnesSplnenaPetiminutovka,
  parsujHistorii,
  prazdnaHistorie,
  pridejDnyIso,
  rozdilDnuIso,
  smazPredmetZHistorie,
  spocitejSeriiDnu,
  vyberKOpakovani,
  zaznamenejPokus,
  zaznamenejRelaci,
} = load('src/lib/trenazer-historie.ts');

test('datumová aritmetika přičítá 3 dny i přes konec měsíce a roku', () => {
  assert.equal(pridejDnyIso('2026-12-30', 3), '2027-01-02');
  assert.equal(pridejDnyIso('2026-02-27', 3), '2026-03-02');
  assert.equal(rozdilDnuIso('2026-12-16', '2026-12-19'), 3);
  assert.equal(rozdilDnuIso('2026-12-19', '2026-12-16'), -3);
});

test('sešit chyb naplánuje opakování za 3 dny a odškrtne až jinou úlohu', () => {
  let h = prazdnaHistorie();
  h = zaznamenejPokus(h, {
    datum: '2026-12-16',
    predmet: 'cestina',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    nazevOkruhu: 'Co vyplývá z textu',
    ulohaId: 'cj9-b1-01',
    spravneNapoprve: false,
    duvod: 'Část tvrzení seděla, část ne.',
  });

  // Tentýž den je položka mezi čekajícími, ne mezi zralými
  assert.equal(vyberKOpakovani(h, 'cestina', '2026-12-16', 9).zrale.length, 0);
  assert.equal(vyberKOpakovani(h, 'cestina', '2026-12-16', 9).cekajici.length, 1);
  assert.equal(h.sesitChyb[0].opakovatOdDatum, '2026-12-19');

  // Za 3 dny je zralá k opakování
  assert.equal(vyberKOpakovani(h, 'cestina', '2026-12-19', 9).zrale.length, 1);

  // Vyřešení TÉŽE úlohy (stejné ulohaId) položku ze sešitu chyb neodstraní
  h = zaznamenejPokus(h, {
    datum: '2026-12-19',
    predmet: 'cestina',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    nazevOkruhu: 'Co vyplývá z textu',
    ulohaId: 'cj9-b1-01',
    spravneNapoprve: true,
    jeOpakovani: true,
  });
  assert.equal(h.sesitChyb.length, 1);

  // Samostatné vyřešení JINÉ úlohy ze stejného okruhu položku odškrtne
  h = zaznamenejPokus(h, {
    datum: '2026-12-19',
    predmet: 'cestina',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    nazevOkruhu: 'Co vyplývá z textu',
    ulohaId: 'cj9-b1-02',
    spravneNapoprve: true,
    jeOpakovani: true,
  });
  assert.equal(h.sesitChyb.length, 0);
  assert.equal(h.statistikyOkruhu['cestina:9:b1-porozumeni'].celkemPokusu, 3);
  assert.equal(h.statistikyOkruhu['cestina:9:b1-porozumeni'].spravneNapoprve, 2);
});

test('série dnů, dnešní pětiminutovka a smazání jednoho předmětu', () => {
  let h = prazdnaHistorie();
  h = zaznamenejRelaci(h, {
    datum: '2026-12-14',
    predmet: 'matematika',
    rocnik: 9,
    rezim: 'petiminutovka',
    spravne: 4,
    celkem: 5,
    casSekundy: 210,
  });
  h = zaznamenejRelaci(h, {
    datum: '2026-12-15',
    predmet: 'cestina',
    rocnik: 9,
    rezim: 'petiminutovka',
    spravne: 5,
    celkem: 5,
    casSekundy: 195,
  });

  // 16. 12. ráno před testem se zachová včerejší 2denní série
  assert.equal(spocitejSeriiDnu(h, '2026-12-16'), 2);
  assert.equal(jeDnesSplnenaPetiminutovka(h, 'cestina', '2026-12-16', 9), false);

  // Po splnění 16. 12. série naroste na 3 dny
  h = zaznamenejRelaci(h, {
    datum: '2026-12-16',
    predmet: 'cestina',
    rocnik: 9,
    rezim: 'petiminutovka',
    spravne: 5,
    celkem: 5,
    casSekundy: 180,
  });
  assert.equal(spocitejSeriiDnu(h, '2026-12-16'), 3);
  assert.equal(jeDnesSplnenaPetiminutovka(h, 'cestina', '2026-12-16', 9), true);

  // Smazání češtiny nechá matematiku netknutou
  const poSmazani = smazPredmetZHistorie(h, 'cestina');
  assert.equal(poSmazani.relace.length, 1);
  assert.equal(poSmazani.relace[0].predmet, 'matematika');

  // Neplatný JSON vrátí čistou prázdnou historii
  assert.deepEqual(parsujHistorii('{rozbite'), prazdnaHistorie());
});

test('série cvičení přežije ořez relací na 60 záznamů', () => {
  let h = prazdnaHistorie();
  let den = '2026-01-01';
  for (let i = 0; i < 31; i++) {
    for (const predmet of ['matematika', 'cestina']) {
      h = zaznamenejRelaci(h, {
        datum: den,
        predmet,
        rocnik: 9,
        rezim: 'petiminutovka',
        spravne: 3,
        celkem: 5,
        casSekundy: 60,
      });
    }
    den = pridejDnyIso(den, 1);
  }
  assert.equal(h.relace.length, 60);
  assert.equal(spocitejSeriiDnu(h, '2026-01-31'), 31);
  assert.equal(spocitejSeriiDnu(h, '2026-01-31', 'matematika'), 31);
});
