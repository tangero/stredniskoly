import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nalezyReview, citovanaPravidla, nalezyPr, kandidati, sestavNavrh,
} from '../scripts/review/opakovane-nalezy.mjs';

// Podruhé = kontrola (#559, etapa E3). Smyšlená data, bez sítě.
const BOT = 'automatika-ucet';
const ZNACKA = '<!-- review:test -->';
const jeReview = (k) => k.autor === BOT && k.telo.includes(ZNACKA) && /^## Review/m.test(k.telo);

const review = (radky) => `## Review\n\nVerdikt: Nálezy k opravě (P2)\nCommit: abc1234\n\nShrnutí.\n\n### Nálezy\n\n${radky.join('\n')}\n\n---\n_Automatické review_\n${ZNACKA}`;
const LETOPOCET_A = '- N1 **P2** (pravidla) `src/app/stranka/page.tsx:12`: Text má rok 2027 napevno místo období z registru. Důkaz: `.claude/claude.md`, oddíl Stav datových sad, pravidlo 1: „Nikdy nepiš letopočet dat napevno.“';
const LETOPOCET_B = '- N2 **P2** (text) `src/components/Karta.tsx:40`: Popisek uvádí školní rok napevno. Důkaz: `.claude/claude.md`, oddíl Stav datových sad, pravidlo 1.';
const STYL = '- N3 **P3** (styl) `src/components/Karta.tsx:41`: Zbytečně dlouhý řádek.';
const JINY = '- N4 **P2** (data) `scripts/build.py:5`: Generátor nevynechá prázdné řádky zdroje, součet míst je o jedna vyšší.';

const k = (telo, den = 1, autor = BOT) => ({ autor, telo, vytvoreno: `2026-11-${String(den).padStart(2, '0')}T08:00:00Z`, url: `https://example.cz/k/${den}` });

test('řádek nálezu: priorita, kategorie, soubor bez čísla řádku, popis a důkaz', () => {
  const [n] = nalezyReview(review([LETOPOCET_A]));
  assert.equal(n.priorita, 'P2');
  assert.equal(n.kategorie, 'pravidla');
  assert.equal(n.soubor, 'src/app/stranka/page.tsx');
  assert.equal(n.popis, 'Text má rok 2027 napevno místo období z registru.');
  assert.match(n.dukaz, /^`\.claude\/claude\.md`, oddíl Stav/);
});

test('oddíl Předchozí nálezy se nepočítá znovu', () => {
  const telo = `## Review\n\n### Předchozí nálezy\n\n${LETOPOCET_A} | stav: trvá\n\n### Nálezy\n\n${JINY}`;
  assert.deepEqual(nalezyReview(telo).map((n) => n.kategorie), ['data']);
});

test('citované pravidlo nese dokument, ke kterému patří', () => {
  assert.deepEqual(citovanaPravidla('CLAUDE.md, pravidlo 4 zakazuje osobní údaje'), ['CLAUDE.md, pravidlo 4']);
  assert.deepEqual(citovanaPravidla('Pravidlo 4 v `docs/slovnik-pojmu.md:12` říká'), ['slovník pojmů, pravidlo 4']);
  assert.deepEqual(citovanaPravidla('`.claude/claude.md`, oddíl Slovník ukazatelů, pravidla 1 a 2'), [
    'pravidla dat, slovník ukazatelů, pravidlo 1', 'pravidla dat, slovník ukazatelů, pravidlo 2',
  ]);
  assert.deepEqual(citovanaPravidla('podle pravidla 7 a RA41'), ['CLAUDE.md, pravidlo 7', 'RA41']);
  assert.deepEqual(citovanaPravidla('Slovník pojmů má ve sloupci Nepoužívat slovo „zájemci“.'), ['slovník pojmů: zajemci']);
  assert.deepEqual(citovanaPravidla('Bez odkazu na pravidla.'), []);
});

test('z PR se berou jen automatická review a kategorie pravidla, text, data; opakované review jednou', () => {
  const komentare = [
    k(review([LETOPOCET_A, STYL]), 1),
    k(review([LETOPOCET_A]), 2),
    k(review([JINY]), 3, 'cizi-ucet'),
    k(`## Review\n\n${JINY}`, 4),
  ];
  const n = nalezyPr(101, komentare, { jeReview });
  assert.equal(n.length, 1);
  assert.equal(n[0].pr, 101);
  assert.deepEqual(n[0].pravidla, ['pravidla dat, stav datových sad, pravidlo 1']);
});

test('nález ve dvou PR je kandidát, nález v jednom PR ne (K4)', () => {
  const v101 = nalezyPr(101, [k(review([LETOPOCET_A]), 1)], { jeReview });
  const v102 = nalezyPr(102, [k(review([LETOPOCET_B, JINY]), 2)], { jeReview });
  const skupiny = kandidati([...v101, ...v102]);
  assert.equal(skupiny.length, 1);
  assert.deepEqual(skupiny[0].map((n) => n.pr), [101, 102]);

  const jedenPr = nalezyPr(103, [k(review([LETOPOCET_A, LETOPOCET_B]), 3)], { jeReview });
  assert.equal(jedenPr.length, 2);
  assert.deepEqual(kandidati(jedenPr), []);
});

test('podobný popis bez citovaného pravidla stačí, nepodobný ne', () => {
  const a = { pr: 1, kategorie: 'data', popis: 'Generátor nevynechá prázdné řádky zdroje, součet míst je o jedna vyšší.', pravidla: [] };
  const b = { ...a, pr: 2, popis: 'Generátor nevynechá prázdné řádky zdroje, součet míst je vyšší.' };
  const c = { ...a, pr: 3, popis: 'Odkaz na stránku města vede na neexistující adresu.' };
  assert.deepEqual(kandidati([a, b, c]).map((s) => s.map((n) => n.pr)), [[1, 2]]);
});

test('podklad pro issue: kandidáti s odkazy, bez kandidátů jedna věta', () => {
  const v = [...nalezyPr(101, [k(review([LETOPOCET_A]), 1)], { jeReview }), ...nalezyPr(102, [k(review([LETOPOCET_B]), 2)], { jeReview })];
  const navrh = sestavNavrh(kandidati(v));
  assert.match(navrh, /### Kandidát 1/);
  assert.match(navrh, /Citovaná pravidla: pravidla dat, stav datových sad, pravidlo 1/);
  assert.match(navrh, /- PR #101 \(pravidla, `src\/app\/stranka\/page\.tsx`, https:\/\/example\.cz\/k\/1\)/);
  assert.match(sestavNavrh([]), /Žádný opakovaný nález\./);
});
