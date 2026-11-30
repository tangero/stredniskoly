/**
 * Jednotkové testy kompaktního sloupcového formátu pro `/api/hledani`.
 *
 * Spuštění: node --experimental-strip-types --test tests/hledani-kompakt.test.mjs
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { zabalPolozkyHledani, rozbalPolozkyHledani } from '../src/lib/hledani-kompakt.ts';

const VZOREK = [
  // Běžná nabídka s JPZ bez zaměření a bez druh_oboru
  {
    id: '600004686_79-41-K/41',
    nazev: 'Gymnázium Jana Keplera',
    obor: 'Gymnázium',
    obec: 'Praha',
    kraj: 'Hlavní město Praha',
    kraj_kod: 'CZ010',
    okres: 'Praha 6',
    adresa: 'Parléřova 118/2, Praha 6',
    typ: 'GY4',
    delka_studia: 4,
    nazev_display: 'Gymnázium Jana Keplera · Parléřova 118/2',
    adresa_stranky: '600004686-gymnazium-jana-keplera-gymnazium-4lete',
  },
  // Nabídka se zaměřením i aliasem (nazev_display se shoduje s nazev)
  {
    id: '600006018_79-41-K/81_PORG Libeň',
    nazev: 'PORG - gymnázium a základní škola, o.p.s.',
    nazev_display: 'PORG - gymnázium a základní škola, o.p.s.',
    obor: 'Gymnázium',
    zamereni: 'PORG Libeň (Praha 8)',
    obec: 'Praha',
    kraj: 'Hlavní město Praha',
    kraj_kod: 'CZ010',
    okres: 'Praha 8',
    adresa: 'Lindnerova 517/3, Praha 8',
    typ: 'GY8',
    delka_studia: 8,
    adresa_stranky: '600006018-porg-gymnazium-pod-krcskym-lesem-gymnazium-8lete-porg-liben-praha-8',
  },
  // Učební obor bez JPZ s druh_oboru a bez zaměření
  {
    id: '600013715_65-51-H/01',
    nazev: 'Střední škola gastronomie, hotelnictví a lesnictví Bzenec',
    nazev_display: 'Střední škola gastronomie, hotelnictví a lesnictví Bzenec',
    obor: 'Kuchař - číšník',
    obec: 'Brno',
    kraj: 'Jihomoravský',
    kraj_kod: 'CZ064',
    okres: 'Brno-město',
    adresa: 'Křenová 304, Brno',
    typ: 'SOU',
    delka_studia: 3,
    adresa_stranky: '600013715-kuchar-cisnik',
    druh_oboru: 'učební obor',
  },
  // Minimální položka jen s povinnými poli a prázdnými řetězci (žádná volitelná pole)
  {
    id: '600999999_79-41-K/41',
    nazev: 'Testovací škola',
    obor: 'Gymnázium',
    obec: '',
    kraj: '',
    kraj_kod: '',
    okres: '',
    adresa: '',
    typ: 'GY4',
    delka_studia: 4,
  },
  // Položka s explicitními prázdnými řetězci u volitelných polí
  {
    id: '600999998_82-44-P/01',
    nazev: 'Konzervatoř test',
    nazev_display: '',
    obor: 'Hudba',
    zamereni: '',
    obec: 'Pardubice',
    kraj: 'Pardubický',
    kraj_kod: 'CZ053',
    okres: 'Pardubice',
    adresa: 'Sukova třída 1260, Pardubice',
    typ: 'KONZ',
    delka_studia: 6,
    adresa_stranky: '',
    druh_oboru: 'konzervatoř',
  },
];

test('bezztrátový roundtrip všech tvarů položek (JPZ, zaměření, učební obory, prázdná pole)', () => {
  const zabaleno = zabalPolozkyHledani(VZOREK);
  assert.equal(zabaleno.v, 1);
  assert.equal(zabaleno.r.length, VZOREK.length);

  // Minimální položka (index 3) bez volitelných polí má přesně 10 sloupců (koncové null oříznuty).
  assert.equal(zabaleno.r[3].length, 10);

  // Přes JSON serializaci (přesně jak prochází po síti z /api/hledani-v1)
  const presSit = JSON.parse(JSON.stringify(zabaleno));
  const rozbaleno = rozbalPolozkyHledani(presSit);
  assert.deepEqual(rozbaleno, VZOREK);
});

test('explicitní undefined u volitelných polí nezanechá koncové null a nepokazí roundtrip', () => {
  const vstup = [{
    ...VZOREK[3],
    nazev_display: undefined,
    zamereni: undefined,
    adresa_stranky: undefined,
    druh_oboru: undefined,
  }];
  const zabaleno = zabalPolozkyHledani(vstup);
  assert.equal(zabaleno.r[0].length, 10);
  const rozbaleno = rozbalPolozkyHledani(JSON.parse(JSON.stringify(zabaleno)));
  assert.deepEqual(rozbaleno, JSON.parse(JSON.stringify(vstup)));
});

test('rozbalPolozkyHledani zachová zpětnou kompatibilitu pro prosté pole a odmítne neplatný vstup', () => {
  assert.deepEqual(rozbalPolozkyHledani(VZOREK), VZOREK);
  assert.deepEqual(rozbalPolozkyHledani([]), []);
  assert.throws(() => rozbalPolozkyHledani(null), /Neplatný formát/);
  assert.throws(() => rozbalPolozkyHledani({ v: 2, r: [] }), /Neplatný formát/);
});

test('měření úspory bajtů na reálném katalogu aplikací 2026', () => {
  const zdroj = JSON.parse(readFileSync(new URL('../public/applications_2026.json', import.meta.url), 'utf-8'));
  const aplikace = Array.isArray(zdroj) ? zdroj : zdroj.data;
  const polozky = aplikace.map((s, idx) => ({
    id: s.id,
    nazev: s.nazev || '',
    obor: s.obor || '',
    obec: s.obec || '',
    kraj: s.kraj || '',
    kraj_kod: s.kraj_kod || '',
    okres: s.okres || '',
    adresa: [s.ulice, s.obec].filter(Boolean).join(', '),
    typ: s.typ || '',
    delka_studia: s.delka_studia ?? 4,
    ...(s.ulice ? { nazev_display: `${s.nazev} · ${s.ulice}` } : {}),
    ...(s.zamereni ? { zamereni: s.zamereni } : {}),
    adresa_stranky: `${String(s.id).split('_')[0]}-obor-${idx}`,
    ...(idx % 3 === 0 ? { druh_oboru: 'učební obor' } : {}),
  }));

  const puvodniJson = JSON.stringify(polozky);
  const zabaleno = zabalPolozkyHledani(polozky);
  const kompaktniJson = JSON.stringify(zabaleno);

  // Bezztrátovost na celém datasetu
  const rozbaleno = rozbalPolozkyHledani(JSON.parse(kompaktniJson));
  assert.deepEqual(rozbaleno, polozky);

  const puvodniByty = Buffer.byteLength(puvodniJson, 'utf8');
  const kompaktniByty = Buffer.byteLength(kompaktniJson, 'utf8');
  const usporaProcent = ((1 - kompaktniByty / puvodniByty) * 100);

  const puvodniGzip = gzipSync(puvodniJson).length;
  const kompaktniGzip = gzipSync(kompaktniJson).length;
  const usporaGzipProcent = ((1 - kompaktniGzip / puvodniGzip) * 100);

  console.log(
    `[hledani-kompakt] ${polozky.length} položek: raw ${puvodniByty} B → ${kompaktniByty} B (-${usporaProcent.toFixed(1)} %), ` +
    `gzip ${puvodniGzip} B → ${kompaktniGzip} B (-${usporaGzipProcent.toFixed(1)} %)`,
  );

  // Musí přinést zásadní úsporu (očekáváme > 50 % raw)
  assert.ok(usporaProcent > 50, `Úspora raw je jen ${usporaProcent.toFixed(1)} %, čekáno > 50 %`);
  assert.ok(kompaktniGzip < puvodniGzip, `Gzip se nezmenšil: ${kompaktniGzip} >= ${puvodniGzip}`);
});
