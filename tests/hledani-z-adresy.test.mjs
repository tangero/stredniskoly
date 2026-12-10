// #571: hledání v hlavičce po Enteru přejde na /skoly?search=<dotaz>; stránka musí dotaz převzít.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dotazZAdresy } from '../src/lib/hledani-z-adresy.ts';

test('dotaz z adresy /skoly?search=… se převezme', () => {
  assert.equal(dotazZAdresy('?search=Gymnazium%20kladni'), 'Gymnazium kladni');
  assert.equal(dotazZAdresy('?search=Gymn%C3%A1zium+Kladno'), 'Gymnázium Kladno');
  assert.equal(dotazZAdresy('?kraj=CZ010&search=%20porg%20'), 'porg');
});

test('bez parametru search zůstane hledání prázdné', () => {
  assert.equal(dotazZAdresy(''), '');
  assert.equal(dotazZAdresy('?kraj=CZ010'), '');
  assert.equal(dotazZAdresy('?search='), '');
});

test('hledání na stránce /skoly čte dotaz z adresy, kam vede hledání v hlavičce', () => {
  // Hledání v hlavičce je od #629 ve vlastní komponentě, kterou Header vkládá.
  assert.match(fs.readFileSync('src/components/Header.tsx', 'utf8'), /<HledaniVHlavicce\b/);
  const hlavicka = fs.readFileSync('src/components/HledaniVHlavicce.tsx', 'utf8');
  assert.match(hlavicka, /\/skoly\?search=/);
  const hledani = fs.readFileSync('src/components/SchoolSearch.tsx', 'utf8');
  // Změna ?search= na již otevřené stránce (bez odmountování) musí dotaz přepsat: dotaz je závislostí efektu.
  assert.match(hledani, /useSearchParams\(\)/);
  assert.match(hledani, /\}, \[dotaz\]\);/);
  assert.doesNotMatch(hledani, /window\.location\.search/);
});
