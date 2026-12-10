import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import katex from 'katex';
import { zavadec } from './_zavadec.mjs';

const load = zavadec(React);
const { GENERATORY, generatoryProRocnik, vygenerujUlohu } = load('src/lib/trenazer/generatory.ts');
const { vstupNaLatex } = load('src/lib/trenazer/latex.ts');
const { parsujCislo, parsujPolynom, polynomyRovny, vyhodnotOdpoved, zlomkyRovny } = load(
  'src/lib/trenazer/vyhodnoceni.ts',
);
const {
  sestavDiagnostiku,
  sestavPetiminutovku,
  sestavSlabaMista,
  vyhodnotDiagnostiku,
} = load('src/lib/trenazer/sady.ts');

const SPATNY_TOKEN = /undefined|NaN|Infinity|\[object|(?<![,\d])[-−]0(?![,\d])/;

test('racionální vyhodnocovač rozpozná českou čárku, zlomky, smíšená čísla i jednotky', () => {
  assert.ok(zlomkyRovny(parsujCislo('1,5'), parsujCislo('3/2')));
  assert.ok(zlomkyRovny(parsujCislo('1 1/2'), parsujCislo('1.5')));
  assert.ok(zlomkyRovny(parsujCislo('−3/4'), parsujCislo('-0,75')));
  assert.ok(zlomkyRovny(parsujCislo('1 200 m', 'm'), parsujCislo('1200')));
  assert.ok(zlomkyRovny(parsujCislo('500 Kc', 'Kč'), parsujCislo('500')));
  assert.ok(zlomkyRovny(parsujCislo('144 cm2', 'cm²'), parsujCislo('144')));
  assert.equal(parsujCislo('ahoj'), null);
  assert.equal(parsujCislo('3/0'), null);
});

test('symbolický vyhodnocovač polynomů uzná ekvivalentní tvar a odmítne neroznásobené závorky', () => {
  const a = parsujPolynom('2x + 6');
  const b = parsujPolynom('6 + 2*x');
  assert.ok(a && b && polynomyRovny(a.polynom, b.polynom));

  const q1 = parsujPolynom('x² - 4x + 4');
  const q2 = parsujPolynom('4 − 4x + x^2');
  assert.ok(q1 && q2 && polynomyRovny(q1.polynom, q2.polynom));

  const mockUloha = {
    generatorId: 'test',
    seed: 1,
    rocnik: 9,
    okruh: 'vyrazy',
    nazevOkruhu: 'Test',
    typ: 'vyraz',
    zadani: 'Zjednodušte 2(x + 3)',
    spravnaOdpoved: '2x + 6',
    vyzadujeRoznasobeni: true,
    krokyReseni: ['a', 'b'],
  };

  assert.equal(vyhodnotOdpoved(mockUloha, '6 + 2x').spravne, true);
  assert.equal(vyhodnotOdpoved(mockUloha, '2(x + 3)').kodChyby, 'neroznasobeno');
  assert.equal(vyhodnotOdpoved(mockUloha, '2a + 6').kodChyby, 'jina_promenna');
  assert.equal(vyhodnotOdpoved(mockUloha, '2x + 5').kodChyby, 'chybna_hodnota');
});

test('vstupNaLatex převádí zlomky, smíšená čísla a mocniny na platný KaTeX', () => {
  assert.equal(vstupNaLatex('3/4', 'cislo'), '\\frac{3}{4}');
  assert.equal(vstupNaLatex('-3/4', 'cislo'), '-\\frac{3}{4}');
  assert.equal(vstupNaLatex('1 1/2', 'cislo'), '1\\frac{1}{2}');
  assert.equal(vstupNaLatex('42', 'cislo'), null);
  const polyTex = vstupNaLatex('x^2 - 4x + 4', 'vyraz');
  assert.equal(polyTex, 'x^{2} - 4x + 4');
  assert.ok(katex.renderToString(polyTex, { throwOnError: true }).includes('katex'));
});

test('všech 16 generátorů pokrývá 5., 7. (po 4) a 9. ročník (8 okruhů)', () => {
  assert.equal(GENERATORY.length, 16);
  assert.equal(generatoryProRocnik(5).length, 4);
  assert.equal(generatoryProRocnik(7).length, 4);
  assert.equal(generatoryProRocnik(9).length, 8);
});

test('Dnešní pětiminutovka je deterministická pro dané datum a diagnostika řadí priority', () => {
  const sadaA = sestavPetiminutovku('2026-12-09', 9);
  const sadaB = sestavPetiminutovku('2026-12-09', 9);
  const sadaJinyDen = sestavPetiminutovku('2026-12-10', 9);
  assert.equal(sadaA.length, 5);
  assert.deepEqual(sadaA, sadaB);
  assert.notDeepEqual(
    sadaA.map((u) => `${u.generatorId}:${u.seed}`),
    sadaJinyDen.map((u) => `${u.generatorId}:${u.seed}`),
  );

  const diag = sestavDiagnostiku(9, 202);
  assert.equal(diag.length, 8);

  // Simulace: 0 správně rychle, 1 špatně, 2 vynecháno, 3 správně s nápovědou, zbytek správně
  const odpovedi = diag.map((u, idx) => {
    if (idx === 1) {
      return { text: '999999', vybranaMoznost: ((u.spravnyIndex ?? 0) + 1) % 4, casSekundy: 45, pouziteNapovedy: 0 };
    }
    if (idx === 2) {
      return { text: '', vybranaMoznost: null, casSekundy: 12, pouziteNapovedy: 0 };
    }
    if (idx === 3) {
      return {
        text: u.spravnaOdpoved,
        vybranaMoznost: u.spravnyIndex ?? null,
        casSekundy: 50,
        pouziteNapovedy: 1,
      };
    }
    return {
      text: u.spravnaOdpoved,
      vybranaMoznost: u.spravnyIndex ?? null,
      casSekundy: 35,
      pouziteNapovedy: 0,
    };
  });

  const vysl = vyhodnotDiagnostiku('2026-12-09', 9, 'diagnostika', diag, odpovedi);
  assert.equal(vysl.celkem, 8);
  assert.equal(vysl.spravne, 6);
  assert.equal(vysl.vynechano, 1);
  assert.equal(vysl.doporuceni.length, 3);
  assert.equal(vysl.doporuceni[0].generatorId, diag[1].generatorId);
  assert.equal(vysl.slabeGeneratory.length, 3);
  assert.equal(vysl.anonymniSouhrn.polozky.length, 8);

  const slaba = sestavSlabaMista(9, vysl.slabeGeneratory, 500);
  assert.ok(slaba.length >= 4 && slaba.length <= 6);
  for (const u of slaba) {
    assert.ok(vysl.slabeGeneratory.includes(u.generatorId));
  }
});

test('fuzz test: 1 000 seedů pro každý ze 16 generátorů (16 000 úloh) + přísný KaTeX', () => {
  for (const gen of GENERATORY) {
    for (let seed = 1; seed <= 1000; seed++) {
      const uloha = vygenerujUlohu(gen.id, seed);

      if (seed <= 5) {
        assert.deepEqual(vygenerujUlohu(gen.id, seed), uloha, `${gen.id}#${seed} není deterministický`);
      }

      const texty = [
        uloha.zadani,
        uloha.spravnaOdpoved,
        ...(uloha.vyrazZadani ? [uloha.vyrazZadani] : []),
        ...(uloha.moznosti ?? []),
        ...uloha.krokyReseni,
      ];
      for (const t of texty) {
        assert.equal(typeof t, 'string');
        assert.ok(t.trim().length > 0, `${gen.id}#${seed}: prázdný text`);
        assert.equal(SPATNY_TOKEN.test(t), false, `${gen.id}#${seed}: neplatný token v "${t}"`);
        assert.equal(/ {2}/.test(t), false, `${gen.id}#${seed}: dvojitá mezera v "${t}"`);
      }

      if (seed <= 50) {
        if (uloha.vyrazZadani) {
          katex.renderToString(uloha.vyrazZadani, { displayMode: true, throwOnError: true, strict: 'ignore' });
        }
        for (const t of [uloha.zadani, ...uloha.krokyReseni]) {
          const dolary = (t.match(/\$/g) || []).length;
          assert.equal(dolary % 2, 0, `${gen.id}#${seed}: lichý počet znaků $ v "${t}"`);
          for (const m of t.matchAll(/\$([^$]+)\$/g)) {
            katex.renderToString(m[1], { displayMode: false, throwOnError: true, strict: 'ignore' });
          }
        }
      }

      assert.ok(uloha.krokyReseni.length >= 2, `${gen.id}#${seed}: málo kroků řešení`);

      if (uloha.typ === 'vyber') {
        assert.equal(uloha.moznosti?.length, 4, `${gen.id}#${seed}: musí mít 4 možnosti`);
        assert.equal(new Set(uloha.moznosti).size, 4, `${gen.id}#${seed}: duplicitní možnosti`);
        assert.ok(
          uloha.spravnyIndex !== undefined && uloha.spravnyIndex >= 0 && uloha.spravnyIndex < 4,
          `${gen.id}#${seed}: neplatný spravnyIndex`,
        );
        assert.equal(uloha.moznosti[uloha.spravnyIndex], uloha.spravnaOdpoved);

        for (let i = 0; i < 4; i++) {
          const res = vyhodnotOdpoved(uloha, i);
          assert.equal(
            res.spravne,
            i === uloha.spravnyIndex,
            `${gen.id}#${seed}: špatné vyhodnocení možnosti ${i}`,
          );
        }
      } else {
        const res = vyhodnotOdpoved(uloha, uloha.spravnaOdpoved);
        assert.equal(
          res.spravne,
          true,
          `${gen.id}#${seed}: vlastní kanonická odpověď "${uloha.spravnaOdpoved}" neprošla (${res.zprava})`,
        );
      }

      if (uloha.nacrtek) {
        assert.ok(uloha.nacrtek.sirka > 0 && uloha.nacrtek.vyska > 0);
        assert.ok(
          uloha.nacrtek.vnitrekSvg.includes('<polygon') || uloha.nacrtek.vnitrekSvg.includes('<rect'),
        );
        assert.ok(uloha.nacrtek.popis.length > 10);
      }
    }
  }
});

test('předgenerovaná stránka trenažéru neobsahuje datum ani denní sadu z doby buildu', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  // Při buildu (a v každém serverovém renderu) se datum nesmí spočítat: v HTML
  // by zůstalo datum buildu a v další dny by se neshodovalo s prohlížečem.
  // Podstrčený `Date` ukazuje jiný den než dnešek, aby se otisk nedal splést.
  class PevneDatum extends Date {
    constructor(...args) {
      super(...(args.length ? args : ['2031-03-15T22:30:00Z']));
    }
  }
  const nacti = zavadec(
    React,
    { './trenazer.css': {}, 'katex/dist/katex.min.css': {} },
    { Date: PevneDatum },
  );
  const { TrenazerMatematiky } = nacti('src/components/prototyp/TrenazerMatematiky.tsx');
  const html = renderToStaticMarkup(React.createElement(TrenazerMatematiky));
  assert.match(html, /připravuji dnešní sadu/);
  assert.doesNotMatch(html, /sada ze dne/);
  assert.doesNotMatch(html, /2031-03-1[56]/);
  assert.match(html, /disabled=""[^>]*>Spustit dnešní pětiminutovku/);
});

test('zadání a kroky řešení skloňují počty správně a zlomek v zadání je v základním tvaru', () => {
  const texty = (u) => [u.zadani, ...(u.krokyReseni ?? []), u.nacrtek?.popis ?? ''].join(' ');
  for (let seed = 1; seed <= 1500; seed++) {
    const cerpadla = texty(vygenerujUlohu('m7-neprima-umernost', seed));
    assert.doesNotMatch(cerpadla, /\b([5-9]|\d\d+) stejná čerpadla/, `seed ${seed}: ${cerpadla}`);
    assert.doesNotMatch(cerpadla, /zvládne stejnou práci [2-4] brigádníci/, `seed ${seed}: ${cerpadla}`);
    assert.doesNotMatch(cerpadla, /zvládnou stejnou práci (1|[5-9]|\d\d+) /, `seed ${seed}: ${cerpadla}`);

    const obrazce = texty(vygenerujUlohu('m9-rostouci-obrazec', seed));
    assert.doesNotMatch(obrazce, /(?<![\d,])[2-4] kostiček/, `seed ${seed}: ${obrazce}`);
    assert.doesNotMatch(obrazce, /(?<![\d,])([5-9]|\d\d+) kostičky/, `seed ${seed}: ${obrazce}`);

    const nakup = texty(vygenerujUlohu('m5-slovni-dvoukrok', seed));
    assert.doesNotMatch(nakup, /Za (sešitů|fixů):/, `seed ${seed}: ${nakup}`);

    const zlomek = vygenerujUlohu('m5-zlomek-z-celku', seed).zadani;
    const m = zlomek.match(/\\frac\{(\d+)\}\{(\d+)\}/);
    assert.ok(m, `seed ${seed}: ${zlomek}`);
    const [c, j] = [Number(m[1]), Number(m[2])];
    let [a, b] = [c, j];
    while (b) [a, b] = [b, a % b];
    assert.equal(a, 1, `seed ${seed}: zlomek ${c}/${j} není v základním tvaru`);
  }
});
