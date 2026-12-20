import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  talentoveZkousky,
  vetaPrihlasky,
  nadpisKonzervatore,
  textKonzervatore,
  terminUdalosti,
  veletrhyProbihaji,
  zobrazeniUdalosti,
  uvodSkupiny,
} from '../src/lib/sezonni-upozorneni.ts';

// Sezónní upozornění na titulce a /prijimacky-2027 (#651): termíny i viditelnost z kalendáře MŠMT.
const kalendar = JSON.parse(fs.readFileSync('src/data/admissions-2027.json', 'utf8'));
const veletrhy = JSON.parse(fs.readFileSync('src/data/veletrhy-2027.json', 'utf8'));
const udalost = (id) => kalendar.groups.flatMap((g) => g.events).find((e) => e.id === id);
const den = (iso, posun) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + posun);
  return d.toISOString().slice(0, 10);
};
const konecKon = udalost('kon-nahradni').end;
const konecSs = udalost('ss-skolni-nahradni').end;
const konecPrihlasekKon = udalost('kon-prihlasky').end;

test('termín události má vždy rok a nemá den v týdnu', () => {
  assert.equal(terminUdalosti(udalost('ss-kriteria')), `${udalost('ss-kriteria').date} ${udalost('ss-kriteria').start.slice(0, 4)}`);
  assert.doesNotMatch(terminUdalosti(udalost('kon-vysledky')), /·/);
  assert.match(terminUdalosti(udalost('kon-vysledky')), /\d{4}$/);
});

test('po konci přihlášek na konzervatoře ukazuje titulka obě části upozornění', () => {
  const t = talentoveZkousky(kalendar, den(konecPrihlasekKon, 20));
  assert.ok(t?.konzervatore && t.ostatni);
  assert.equal(t.konzervatore.zkousky, terminUdalosti(udalost('kon-zkousky')));
  assert.equal(t.konzervatore.nahradni, terminUdalosti(udalost('kon-nahradni')));
  assert.equal(t.konzervatore.vysledky, terminUdalosti(udalost('kon-vysledky')));
  assert.equal(t.ostatni.kriteria, terminUdalosti(udalost('ss-kriteria')));
  assert.equal(t.ostatni.prihlasky, terminUdalosti(udalost('ss-prihlasky')));
  assert.equal(t.ostatni.zkousky, terminUdalosti(udalost('ss-skolni')));
  assert.equal(t.ostatni.nahradni, terminUdalosti(udalost('ss-skolni-nahradni')));
});

test('část o konzervatořích platí do konce náhradního termínu, pak zmizí', () => {
  assert.ok(talentoveZkousky(kalendar, konecKon)?.konzervatore);
  const po = talentoveZkousky(kalendar, den(konecKon, 1));
  assert.equal(po?.konzervatore, null);
  assert.ok(po?.ostatni);
});

test('po konci náhradních talentových zkoušek SŠ zmizí celé upozornění', () => {
  assert.ok(talentoveZkousky(kalendar, konecSs)?.ostatni);
  assert.equal(talentoveZkousky(kalendar, den(konecSs, 1)), null);
});

test('po konci přihlášek nevyzývá žádný text k podání přihlášky na konzervatoř', () => {
  const dnes = den(konecPrihlasekKon, 1);
  const texty = [vetaPrihlasky(kalendar, dnes), nadpisKonzervatore(kalendar, dnes), textKonzervatore(kalendar, dnes)];
  for (const text of texty) {
    assert.doesNotMatch(text ?? '', /[Pp]odej|Konzervatoře už/);
  }
  assert.match(vetaPrihlasky(kalendar, dnes), /konzervatoře už skončily/);
  assert.match(nadpisKonzervatore(kalendar, dnes), /talentové zkoušky jsou/);
  assert.equal(textKonzervatore(kalendar, den(konecKon, 1)), null);
});

test('po konci přihlášek nevyzývá k podání přihlášky ani kalendář na /prijimacky-2027', () => {
  const dnes = den(konecPrihlasekKon, 1);
  const skupina = kalendar.groups.find((g) => g.id === 'konzervatore');
  const texty = [uvodSkupiny(skupina.id, skupina.intro, kalendar, dnes)];
  for (const e of skupina.events) {
    const z = zobrazeniUdalosti(e, kalendar, dnes);
    texty.push(z.title, z.note);
  }
  for (const text of texty) assert.doesNotMatch(text, /[Pp]odej|Nečekej/);
  const pred = zobrazeniUdalosti(udalost('kon-prihlasky'), kalendar, konecPrihlasekKon);
  assert.match(pred.title, /Podej přihlášky/);
});

test('úvod skupiny konzervatoří po zkouškách netvrdí, že zkoušky teprve následují', () => {
  const skupina = kalendar.groups.find((g) => g.id === 'konzervatore');
  const vysledky = udalost('kon-vysledky');
  const poZkouskach = den(konecKon, 1);
  const uvod = (dnes) => uvodSkupiny(skupina.id, skupina.intro, kalendar, dnes);
  assert.match(uvod(den(konecPrihlasekKon, 1)), /Teď následují talentové zkoušky/);
  assert.doesNotMatch(uvod(poZkouskach), /Teď následují/);
  assert.doesNotMatch(uvod(den(vysledky.end ?? vysledky.start, 1)), /Teď následují|se zveřejní/);
  assert.match(uvod(den(vysledky.end ?? vysledky.start, 1)), /jsou zveřejněné/);
});

test('před koncem přihlášek nadpis k podání přihlášky na konzervatoř vyzývá', () => {
  assert.match(nadpisKonzervatore(kalendar, konecPrihlasekKon), /Přihlášku podej/);
});

test('stránky nemají prošlé výzvy napevno a berou termíny z kalendáře', () => {
  const titulka = fs.readFileSync('src/app/page.tsx', 'utf8');
  const kalendarStranka = fs.readFileSync('src/app/prijimacky-2027/page.tsx', 'utf8');
  assert.doesNotMatch(titulka, /Konzervatoře už 1\.–30\. listopadu/);
  assert.doesNotMatch(kalendarStranka, /Přihlášku podej už v listopadu/);
  assert.match(titulka, /talentoveZkousky\(calendar, dnes\)/);
  assert.match(kalendarStranka, /nadpisKonzervatore\(calendar, dnes\)/);
});

test('veletrhy: sezóna probíhá, dokud nějaká potvrzená akce neskončila', () => {
  const potvrzene = veletrhy.akce.filter((a) => a.terminPotvrzen);
  const posledni = potvrzene.map((a) => a.end || a.start).sort().at(-1);
  assert.equal(veletrhyProbihaji(potvrzene, posledni), true);
  assert.equal(veletrhyProbihaji(potvrzene, den(posledni, 1)), false);
  assert.equal(veletrhyProbihaji([{ start: null, end: null }], '2026-01-01'), false);
});
