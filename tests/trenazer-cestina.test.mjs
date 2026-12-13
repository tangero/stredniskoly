import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import React from 'react';
import { zavadec } from './_zavadec.mjs';

const load = zavadec(React);
const { BANKA_ULOH_CESTINA, OKRUHY_CESTINY } = load('src/lib/trenazer-cestina/banka.ts');
const {
  dalsiPodobnaUlohaCestina,
  sestavDiagnostikuCestina,
  sestavPetiminutovkuCestina,
  sestavSlabaMistaCestina,
  vyhodnotDiagnostikuCestina,
} = load('src/lib/trenazer-cestina/sady.ts');
const { prazdnaOdpovedCestina } = load('src/lib/trenazer-cestina/typy.ts');
const { tokenizujText, vyhodnotOdpovedCestina } = load('src/lib/trenazer-cestina/vyhodnoceni.ts');

test('banka češtiny: 36 unikátních úloh, platné opory, indexy slov i kotvy v učebnici', () => {
  assert.equal(OKRUHY_CESTINY.length, 5);
  assert.equal(BANKA_ULOH_CESTINA.length, 36);

  const ids = new Set();
  const sekcePodleSlugu = new Map();

  for (const slug of [
    'strategie-cestina',
    'typove-ulohy-cestina',
    'pasti-cestina',
    'tahak-cestina',
  ]) {
    const cesta = path.join(process.cwd(), 'content', 'priprava-cermat', `${slug}.json`);
    const data = JSON.parse(readFileSync(cesta, 'utf-8'));
    sekcePodleSlugu.set(slug, new Set(data.sekce.map((s) => s.id)));
  }

  for (const u of BANKA_ULOH_CESTINA) {
    assert.ok(!ids.has(u.id), `Duplicitní ID ${u.id}`);
    ids.add(u.id);
    assert.ok(u.krokyReseni.length > 0, `Chybí kroky řešení u ${u.id}`);

    const kotvy = sekcePodleSlugu.get(u.odkazMaterial.slug);
    assert.ok(kotvy, `Neexistující dokument učebnice ${u.odkazMaterial.slug} u ${u.id}`);
    if (u.odkazMaterial.kotva) {
      assert.ok(
        kotvy.has(u.odkazMaterial.kotva),
        `Neexistující kotva #${u.odkazMaterial.kotva} v ${u.odkazMaterial.slug} u ${u.id}`,
      );
    }

    if (u.typ === 'ano_ne') {
      assert.ok(u.vychoziText && u.vychoziText.length > 40);
      assert.equal(u.tvrzeni?.length, 4, `B1 ${u.id} musí mít 4 tvrzení`);
      for (const t of u.tvrzeni) {
        if (t.opora) {
          assert.ok(
            u.vychoziText.includes(t.opora),
            `Opora „${t.opora}“ nebyla nalezena ve výchozím textu úlohy ${u.id}`,
          );
        }
      }
    } else if (u.typ === 'oznaceni_slov') {
      assert.ok(u.vychoziText);
      assert.ok(u.chybyVTextu && u.chybyVTextu.length >= 2);
      const tokeny = tokenizujText(u.vychoziText);
      const slova = new Map(
        tokeny.filter((t) => t.jeSlovo && t.wordIndex !== null).map((t) => [t.wordIndex, t.text]),
      );
      for (const ch of u.chybyVTextu) {
        assert.equal(
          slova.get(ch.indexSlova),
          ch.chybneSlovo,
          `Index ${ch.indexSlova} v ${u.id} nesedí na „${ch.chybneSlovo}“`,
        );
        assert.notEqual(ch.chybneSlovo, ch.spravnyTvar);
      }
    } else if (u.typ === 'vyber') {
      assert.equal(u.moznosti?.length, 4);
      assert.ok(
        typeof u.spravnyIndex === 'number' && u.spravnyIndex >= 0 && u.spravnyIndex < 4,
      );
    }
  }
});

test('vyhodnocovač ano_ne: prázdná, částečná a plně správná odpověď', () => {
  const b1 = BANKA_ULOH_CESTINA.find((u) => u.typ === 'ano_ne');
  assert.ok(b1 && b1.tvrzeni);

  assert.equal(vyhodnotOdpovedCestina(b1, prazdnaOdpovedCestina()).kodChyby, 'prazdne');

  const spravneMap = Object.fromEntries(b1.tvrzeni.map((t) => [t.id, t.spravne]));
  const ok = vyhodnotOdpovedCestina(b1, { ...prazdnaOdpovedCestina(), anoNe: spravneMap });
  assert.equal(ok.spravne, true);
  assert.equal(ok.kodChyby, 'spravne');

  const castecneMap = { ...spravneMap, [b1.tvrzeni[0].id]: !b1.tvrzeni[0].spravne };
  const castecne = vyhodnotOdpovedCestina(b1, { ...prazdnaOdpovedCestina(), anoNe: castecneMap });
  assert.equal(castecne.spravne, false);
  assert.equal(castecne.kodChyby, 'castecne');
});

test('vyhodnocovač oznaceni_slov: rozliší přehlédnutou chybu, neoprávněnou opravu i chybnou opravu', () => {
  const c2 = BANKA_ULOH_CESTINA.find((u) => u.id === 'cj9-c2-01');
  assert.ok(c2 && c2.chybyVTextu);
  const spravneIndexy = c2.chybyVTextu.map((c) => c.indexSlova);

  // Vše správně bez dopsaných oprav
  const ok = vyhodnotOdpovedCestina(c2, {
    ...prazdnaOdpovedCestina(),
    oznaceneIndexy: spravneIndexy,
  });
  assert.equal(ok.spravne, true);

  // Vše správně + správné opravy
  const opravyOk = Object.fromEntries(c2.chybyVTextu.map((c) => [c.indexSlova, c.spravnyTvar]));
  assert.equal(
    vyhodnotOdpovedCestina(c2, {
      ...prazdnaOdpovedCestina(),
      oznaceneIndexy: spravneIndexy,
      opravySlov: opravyOk,
    }).spravne,
    true,
  );

  // Neoprávněná oprava správného slova (Past 10)
  const navic = vyhodnotOdpovedCestina(c2, {
    ...prazdnaOdpovedCestina(),
    oznaceneIndexy: [...spravneIndexy, 0],
  });
  assert.equal(navic.spravne, false);
  assert.equal(navic.kodChyby, 'neopravnena_oprava');
  assert.deepEqual(navic.detailSlov?.navicOznacene, [0]);

  // Chybná oprava u správně označeného slova
  const spatnaOprava = vyhodnotOdpovedCestina(c2, {
    ...prazdnaOdpovedCestina(),
    oznaceneIndexy: spravneIndexy,
    opravySlov: { [spravneIndexy[0]]: 'nesmysl' },
  });
  assert.equal(spatnaOprava.spravne, false);
  assert.equal(spatnaOprava.kodChyby, 'chybna_oprava');

  // Přehlédnutá chyba
  const prehlednuto = vyhodnotOdpovedCestina(c2, {
    ...prazdnaOdpovedCestina(),
    oznaceneIndexy: spravneIndexy.slice(0, 1),
  });
  assert.equal(prehlednuto.spravne, false);
  assert.equal(prehlednuto.kodChyby, 'prehlednuta_chyba');
});

test('sady, podobná úloha a diagnostika z češtiny', () => {
  const petiA = sestavPetiminutovkuCestina('2026-12-13');
  const petiB = sestavPetiminutovkuCestina('2026-12-13');
  assert.equal(petiA.length, 5);
  assert.deepEqual(
    petiA.map((u) => u.id),
    petiB.map((u) => u.id),
  );

  const diag = sestavDiagnostikuCestina(42);
  assert.equal(diag.length, 5);
  assert.equal(new Set(diag.map((u) => u.okruhId)).size, 5);

  const jina = dalsiPodobnaUlohaCestina(diag[0].okruhId, diag[0].id);
  assert.ok(jina && jina.id !== diag[0].id && jina.okruhId === diag[0].okruhId);

  const slabe = sestavSlabaMistaCestina(['b1-porozumeni', 'c2-chyby-v-textu'], 99);
  assert.ok(slabe.length >= 4 && slabe.length <= 6);

  const vysl = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'diagnostika',
    diag,
    diag.map(() => prazdnaOdpovedCestina()),
  );
  assert.equal(vysl.vynechano, 5);
  assert.equal(vysl.doporuceni.length, 3);
  assert.equal(vysl.anonymniSouhrn.predmet, 'cestina');
});
