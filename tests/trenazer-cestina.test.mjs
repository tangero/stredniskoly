import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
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
const { KartaUlohyCestina } = load('src/components/prototyp/KartaUlohyCestina.tsx');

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

test('regrese: C2 doporučení nehlásí nalezené chyby při nulové úspěšnosti', () => {
  const c2 = BANKA_ULOH_CESTINA.find((u) => u.id === 'cj9-c2-01');
  assert.ok(c2 && c2.chybyVTextu);

  // Smíšený případ: označena jen první 4 správná slova (indexy 0..3), všechny chyby přehlédnuté
  const smisene = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'diagnostika',
    [c2],
    [{ ...prazdnaOdpovedCestina(), oznaceneIndexy: [0, 1, 2, 3] }],
  );
  assert.equal(smisene.doporuceni.length, 1);
  assert.doesNotMatch(smisene.doporuceni[0].duvod, /Chyby v textu jste našli/);
  assert.match(smisene.doporuceni[0].duvod, /unikla.*navíc/);

  // Všechny chyby nalezeny + 1 správné slovo navíc
  const vsechnyPlusJedno = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'diagnostika',
    [c2],
    [
      {
        ...prazdnaOdpovedCestina(),
        oznaceneIndexy: [...c2.chybyVTextu.map((c) => c.indexSlova), 0],
      },
    ],
  );
  assert.match(vsechnyPlusJedno.doporuceni[0].duvod, /Chyby v textu jste našli/);
});

test('regrese: procvičení slabých míst po pětiminutovce vyloučí úlohy z právě dokončené sady', () => {
  const peti = sestavPetiminutovkuCestina('2026-12-13');
  const petiC1 = peti.find((u) => u.okruhId === 'c1-veta-s-chybou');
  assert.ok(petiC1);

  const slabe = sestavSlabaMistaCestina(
    ['c1-veta-s-chybou'],
    48,
    peti.map((u) => u.id),
  );
  assert.ok(slabe.length >= 4);
  assert.notEqual(slabe[0].id, petiC1.id);
});

test('regrese: oprava po nápovědě/odhalení klíče není samostatné Zvládnuto', () => {
  const c1 = BANKA_ULOH_CESTINA.find((u) => u.id === 'cj9-c1-01');
  assert.ok(c1 && typeof c1.spravnyIndex === 'number');

  const primo = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'petiminutovka',
    [c1],
    [{ ...prazdnaOdpovedCestina(), vybranaMoznost: c1.spravnyIndex, pouziteNapovedy: 0 }],
  );
  assert.equal(primo.polozky[0].stav, 'zvladnuto');

  const poOdhaleni = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'petiminutovka',
    [c1],
    [{ ...prazdnaOdpovedCestina(), vybranaMoznost: c1.spravnyIndex, pouziteNapovedy: 1 }],
  );
  assert.equal(poOdhaleni.polozky[0].stav, 'pomale');
});

test('regrese: KartaUlohyCestina u prázdné odpovědi a před odevzdáním neprozradí klíč, v rozboru ano', () => {
  const b1 = BANKA_ULOH_CESTINA.find((u) => u.id === 'cj9-b1-01');
  assert.ok(b1);

  // Prázdná odpověď v tréninku: jen výzva, žádné vysvětlení ani tlačítko Opravit odpověď
  const prazdnaVysl = vyhodnotOdpovedCestina(b1, prazdnaOdpovedCestina());
  const htmlPrazdna = renderToStaticMarkup(
    React.createElement(KartaUlohyCestina, {
      uloha: b1,
      odpoved: prazdnaOdpovedCestina(),
      onZmenaOdpovedi: () => {},
      rezim: 'trenink',
      vysledek: prazdnaVysl,
      zobrazeneNapovedy: 0,
      zobrazitCelyPostup: false,
      onZkontrolovat: () => {},
      onZkusitZnovu: () => {},
    }),
  );
  assert.match(htmlPrazdna, /Nejprve zadejte nebo vyberte odpověď/);
  assert.doesNotMatch(htmlPrazdna, /Opravit odpověď/);
  assert.doesNotMatch(htmlPrazdna, /<mark/);

  // Režim test (diagnostika před odevzdáním): bez klíče a bez vysvětlení
  const htmlTest = renderToStaticMarkup(
    React.createElement(KartaUlohyCestina, {
      uloha: b1,
      odpoved: prazdnaOdpovedCestina(),
      onZmenaOdpovedi: () => {},
      rezim: 'test',
      vysledek: null,
      zobrazeneNapovedy: 0,
      zobrazitCelyPostup: false,
    }),
  );
  assert.doesNotMatch(htmlTest, /Vysvětlení/);
  assert.doesNotMatch(htmlTest, /<mark/);

  // Režim rozbor (po odevzdání diagnostiky): zobrazí vysvětlení, oporu v textu i odkaz do kapitoly
  const spatnaOdp = {
    ...prazdnaOdpovedCestina(),
    anoNe: { t1: true, t2: true, t3: false, t4: true },
  };
  const htmlRozbor = renderToStaticMarkup(
    React.createElement(KartaUlohyCestina, {
      uloha: b1,
      odpoved: spatnaOdp,
      onZmenaOdpovedi: () => {},
      rezim: 'rozbor',
      vysledek: vyhodnotOdpovedCestina(b1, spatnaOdp),
      zobrazeneNapovedy: b1.krokyReseni.length,
      zobrazitCelyPostup: true,
      cestaUcebnice: '/pasti-a-tahaky',
    }),
  );
  assert.match(htmlRozbor, /Vysvětlení/);
  assert.match(htmlRozbor, /<mark/);
  assert.match(htmlRozbor, /Správně: NE\./);
  assert.match(htmlRozbor, /\/pasti-a-tahaky\/pasti-cestina#past-2-letopocty-stoleti-a-desetileti/);

  // Vynechaná B1 po odevzdání (režim rozbor): ukáže Vynecháno a klíč všech 4 tvrzení
  const htmlVynechana = renderToStaticMarkup(
    React.createElement(KartaUlohyCestina, {
      uloha: b1,
      odpoved: prazdnaOdpovedCestina(),
      onZmenaOdpovedi: () => {},
      rezim: 'rozbor',
      vysledek: vyhodnotOdpovedCestina(b1, prazdnaOdpovedCestina()),
      zobrazeneNapovedy: b1.krokyReseni.length,
      zobrazitCelyPostup: true,
      cestaUcebnice: '/pasti-a-tahaky',
    }),
  );
  assert.match(htmlVynechana, /Vynecháno\./);
  assert.doesNotMatch(htmlVynechana, /Nejprve zadejte/);
  assert.match(htmlVynechana, /Vynecháno\. Správně: NE\./);
  assert.match(htmlVynechana, /Vynecháno\. Správně: ANO\./);
});

test('regrese: správná C2 ve stavu pomale (čas i nápověda) dostane přesné doporučení', () => {
  const c2 = BANKA_ULOH_CESTINA.find((u) => u.id === 'cj9-c2-02');
  assert.ok(c2 && c2.chybyVTextu);
  const spravneIndexy = c2.chybyVTextu.map((c) => c.indexSlova);

  const pomalyCas = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'diagnostika',
    [c2],
    [{ ...prazdnaOdpovedCestina(), oznaceneIndexy: spravneIndexy, casSekundy: 183 }],
  );
  assert.equal(pomalyCas.polozky[0].stav, 'pomale');
  assert.match(pomalyCas.doporuceni[0].duvod, /Správně, ale trvalo 183 s/);

  const sNapovedou = vyhodnotDiagnostikuCestina(
    '2026-12-13',
    'diagnostika',
    [c2],
    [
      {
        ...prazdnaOdpovedCestina(),
        oznaceneIndexy: spravneIndexy,
        casSekundy: 45,
        pouziteNapovedy: 1,
      },
    ],
  );
  assert.equal(sNapovedou.polozky[0].stav, 'pomale');
  assert.match(sNapovedou.doporuceni[0].duvod, /Zvládnuto až s nápovědou/);
});

test('regrese: neúplná B1 s 0 správných odpovědí nehlásí část správně a rozbor nežádá doplnění', () => {
  const b1 = BANKA_ULOH_CESTINA.find((u) => u.id === 'cj9-b1-01');
  assert.ok(b1 && b1.tvrzeni);

  const odp = {
    ...prazdnaOdpovedCestina(),
    anoNe: { [b1.tvrzeni[0].id]: !b1.tvrzeni[0].spravne },
  };
  const diag = vyhodnotDiagnostikuCestina('2026-12-13', 'diagnostika', [b1], [odp]);
  assert.doesNotMatch(diag.doporuceni[0].duvod, /Část tvrzení seděla/);
  assert.match(diag.doporuceni[0].duvod, /Žádné z tvrzení nesedělo/);

  const htmlRozbor = renderToStaticMarkup(
    React.createElement(KartaUlohyCestina, {
      uloha: b1,
      odpoved: odp,
      onZmenaOdpovedi: () => {},
      rezim: 'rozbor',
      vysledek: diag.polozky[0].vysledek,
      zobrazeneNapovedy: b1.krokyReseni.length,
      zobrazitCelyPostup: true,
    }),
  );
  assert.doesNotMatch(htmlRozbor, /Doplňte zbývající tvrzení/);
});
