import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { zavadec } from './_zavadec.mjs';

// #629: jednořádková hlavička podle prototypu trenažéru. Menu má jen čtyři odkazy (#632 přidal trenažér) a zvažované
// obory; ostatní nástroje jsou v bloku „Další nástroje“ na titulní stránce a v patičce.

const vykresli = (cesta) => {
  const load = zavadec(React, {
    'next/navigation': { usePathname: () => cesta, useRouter: () => ({ push() {} }) },
  });
  const { Header, nazevSekce } = load('src/components/Header.tsx');
  return { html: renderToStaticMarkup(React.createElement(Header)), nazevSekce };
};

const odkazyVNavigaci = (html, popisek) => {
  const nav = html.match(new RegExp(`<nav aria-label="${popisek}"[^>]*>(.*?)</nav>`, 's'));
  assert.ok(nav, `chybí navigace ${popisek}`);
  return [...nav[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
};

test('hlavní menu má jen přehled škol, simulátor, testy na přijímačky a kalendář; zvažované obory vedle', () => {
  const { html } = vykresli('/skoly');
  assert.deepEqual(odkazyVNavigaci(html, 'Hlavní navigace'), [
    '/skoly',
    '/simulator',
    '/testy-na-prijimacky',
    '/prijimacky-2027',
  ]);
  assert.match(html, /href="\/simulator\?vyber=1"[^>]*>Zvažované obory</);
  for (const vypustene of ['/veletrhy', '/dostupnost', '/regiony', '/jak-vybrat-skolu', '/novinky']) {
    assert.ok(!html.includes(`href="${vypustene}"`), `${vypustene} nemá být v hlavičce`);
  }
  // Hlavička zůstává při posunu nahoře a hledání je v ní, ne v samostatném pruhu.
  assert.match(html, /<header class="sticky top-0/);
  assert.match(html, /<search /);
  assert.match(html, /aria-current="page"[^>]*>Přehled škol</);

  // Položka Testy na přijímačky je aktivní i na jednotlivých předmětech.
  assert.match(vykresli('/test-z-matematiky').html, /aria-current="page"[^>]*>Testy na přijímačky</);
  assert.match(vykresli('/test-z-cestiny').html, /aria-current="page"[^>]*>Testy na přijímačky</);
});

test('název sekce vedle loga podle adresy, nejdelší předpona vyhrává', () => {
  const { nazevSekce, html } = vykresli('/skola/600170039-nejaka-skola');
  assert.equal(nazevSekce('/skola/600170039-nejaka-skola'), 'Přehled škol');
  assert.equal(nazevSekce('/veletrhy/nahlasit'), 'Veletrhy škol');
  assert.equal(nazevSekce('/simulator'), 'Simulátor přijímaček');
  assert.equal(nazevSekce('/testy-na-prijimacky'), 'Testy na přijímačky');
  assert.equal(nazevSekce('/test-z-matematiky'), 'Test z matematiky');
  assert.equal(nazevSekce('/test-z-cestiny'), 'Test z češtiny');
  assert.equal(nazevSekce('/pasti-a-tahaky/pasti-matematika'), 'Pasti a taháky');
  assert.equal(nazevSekce('/skolni'), null);
  assert.equal(nazevSekce('/'), null);
  assert.equal(nazevSekce(null), null);
  assert.match(html, />Přehled škol<\/span>/);
});

test('titulní stránka má blok Další nástroje se všemi odkazy vypuštěnými z menu', () => {
  const titulka = fs.readFileSync('src/app/page.tsx', 'utf8');
  const blok = titulka.slice(titulka.indexOf('const DALSI_NASTROJE'), titulka.indexOf('function DalsiNastroje'));
  for (const adresa of ['/veletrhy', '/dostupnost', '/regiony', '/jak-vybrat-skolu', '/novinky']) {
    assert.ok(blok.includes(`href: '${adresa}'`), `${adresa} chybí v bloku Další nástroje`);
  }
  assert.match(titulka, /<DalsiNastroje \/>/);
  assert.match(titulka, /id="dalsi-nastroje"/);
});

test('patička dál odkazuje na všechny stránky vypuštěné z menu i na Hlídač státu', () => {
  const paticka = fs.readFileSync('src/components/Footer.tsx', 'utf8');
  for (const adresa of ['/veletrhy', '/dostupnost', '/regiony', '/jak-vybrat-skolu', '/novinky', 'https://www.hlidacstatu.cz']) {
    assert.ok(paticka.includes(adresa), `${adresa} chybí v patičce`);
  }
});

test('hledání v hlavičce jde odeslat i bez Enteru a výsledky se vejdou do výšky okna', () => {
  // Review #630: dotaz kratší než tři znaky nemá nabídku; bez tlačítka by šel odeslat jen Enterem.
  const hledani = fs.readFileSync('src/components/HledaniVHlavicce.tsx', 'utf8');
  assert.match(hledani, /onClick=\{handleSearch\}\s+aria-label="Hledat"/);
  assert.match(hledani, /max-h-\[min\(400px,calc\(100dvh-6rem\)\)\]/);
  assert.match(hledani, /enterKeyHint="search"/);
});

// #632: test z matematiky a pasti a taháky jsou veřejné stránky v sitemapě, prototypy přesměrovávají.
test('testy na přijímačky, čeština, matematika i pasti a taháky jsou veřejné, v sitemapě a prototypy přesměrují', async () => {
  for (const [soubor, adresa] of [
    ['src/app/testy-na-prijimacky/page.tsx', '/testy-na-prijimacky'],
    ['src/app/test-z-matematiky/page.tsx', '/test-z-matematiky'],
    ['src/app/test-z-cestiny/page.tsx', '/test-z-cestiny'],
    ['src/app/pasti-a-tahaky/page.tsx', '/pasti-a-tahaky'],
  ]) {
    const stranka = fs.readFileSync(soubor, 'utf8');
    assert.match(stranka, new RegExp(`canonical:\\s*'${adresa}'`));
    assert.match(stranka, /<Header \/>/);
    assert.doesNotMatch(stranka, /noindex|index:\s*false/);
  }
  const detail = fs.readFileSync('src/app/pasti-a-tahaky/[slug]/page.tsx', 'utf8');
  assert.doesNotMatch(detail, /noindex|index:\s*false/);
  assert.match(fs.readFileSync('src/app/prototyp/trenazer/page.tsx', 'utf8'), /permanentRedirect\('\/test-z-matematiky'\)/);
  assert.match(fs.readFileSync('src/app/prototyp/test-z-cestiny/page.tsx', 'utf8'), /permanentRedirect\('\/test-z-cestiny'\)/);
  assert.match(fs.readFileSync('src/app/prototyp/priprava-cermat/page.tsx', 'utf8'), /permanentRedirect\('\/pasti-a-tahaky'\)/);
  assert.match(fs.readFileSync('src/app/prototyp/ucebnice-cestiny/page.tsx', 'utf8'), /permanentRedirect\('\/pasti-a-tahaky'\)/);
  assert.match(
    fs.readFileSync('src/app/prototyp/priprava-cermat/[slug]/page.tsx', 'utf8'),
    /permanentRedirect\(`\/pasti-a-tahaky\//,
  );
  assert.match(
    fs.readFileSync('src/app/prototyp/ucebnice-cestiny/[slug]/page.tsx', 'utf8'),
    /permanentRedirect\(`\/pasti-a-tahaky\//,
  );
  const { buildSitemapPaths } = await import('../scripts/generate-sitemap.mjs');
  const paths = buildSitemapPaths(
    { a: { id: '100_A', nazev: 'Škola Praha', kraj_kod: 'CZ010' } },
    { 2026: [{ id: '100_A', redizo: '100', obor: 'Gymnázium' }] },
    2026, { schools: {} }, [2026],
  );
  assert.ok(paths.includes('/testy-na-prijimacky'));
  assert.ok(paths.includes('/test-z-cestiny'));
  assert.ok(paths.includes('/pasti-a-tahaky/strategie-cestina'));
  assert.ok(paths.includes('/pasti-a-tahaky/typove-ulohy-cestina'));
  const index = JSON.parse(fs.readFileSync('content/priprava-cermat/index.json', 'utf8'));
  for (const p of ['/test-z-matematiky', '/pasti-a-tahaky', ...index.dokumenty.map((d) => `/pasti-a-tahaky/${d.slug}`)]) {
    assert.ok(paths.includes(p), `${p} chybí v sitemapě`);
  }
  assert.ok(!paths.some((p) => p.startsWith('/prototyp')));
  // Z veřejných stránek už nevede odkaz na prototypové adresy.
  for (const soubor of ['src/components/prototyp/TrenazerMatematiky.tsx', 'src/components/prototyp/PripravaCermatCtecka.tsx', 'src/app/pasti-a-tahaky/page.tsx']) {
    assert.doesNotMatch(fs.readFileSync(soubor, 'utf8'), /href=[{"`]+\/prototyp\//, soubor);
  }
});

test('Next.js vypíná plynulé posouvání při přechodu mezi stránkami (#638)', () => {
  // globals.css dává html scroll-behavior: smooth. Next.js 16 ho při přechodu vypne jen s atributem
  // data-scroll-behavior="smooth" na <html>; bez něj se nová stránka otevřela posunutá, u patičky.
  const css = fs.readFileSync('src/app/globals.css', 'utf8');
  assert.match(css, /scroll-behavior:\s*smooth/);
  assert.match(fs.readFileSync('src/app/layout.tsx', 'utf8'), /<html[^>]*data-scroll-behavior="smooth"/);
});
