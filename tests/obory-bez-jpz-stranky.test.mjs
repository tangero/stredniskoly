/**
 * Etapa 3a fáze 2 oborů bez jednotné zkoušky (issue #244): stránka učebního oboru a obory na stránce školy.
 *
 * Hlídá to, co by build ani typy neshodily: že se nezměnila žádná dnešní adresa oboru se zkouškou, že
 * sitemapa a aplikace skládají tytéž adresy, že obtížnost přijetí platí jen nad prahem a ne u C, E, J, P
 * a že na stránce učebního oboru není žádný údaj postavený na bodech.
 */
import fs from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { prerenderToNodeStream } from 'react-dom/static';
import { text } from './_zavadec.mjs';
import { getAllSchoolsForSearch, getSimulatorBezJpz, getNabidkyBezJpzVeMeste, getPolozkyHledani, getProgramsByRedizo, getProgramyBezJpz, getSchoolOverview, getSchoolPageType, getSchoolsByRedizo, getSchoolsData, skolaMimoKatalog } from '../src/lib/data.ts';
import { getCityStats } from '../src/lib/cityData.ts';
import { dalsiOboryVeMeste, nactiIndexRejstriku } from '../src/lib/kontext-prihlasek.ts';
import { sestavKartySkol } from '../src/lib/mesto-karty.ts';
import { mistaPodleDruhu } from '../src/lib/smery-studia.ts';
import { MistaPodleDruhu } from '../src/components/MistaPodleDruhu.tsx';
import { zrizovatelPodleRedizo } from '../src/lib/simulator-filter.ts';
import { nazvySkolKatalogu, kanonickeNazvySkol } from '../src/lib/okruhy-podklad.ts';
import { kohortaZeSkupin, nazevSkupinyKohorty, obtiznostBezJpz, rokBezJpz, typBezJpz } from '../src/lib/obory-bez-jpz.ts';
import { getKrajPrehled } from '../src/lib/krajData.ts';
import { adresaPrehledu, adresyBezJpzMapa, adresySkolyMapa, obsazeneAdresy, zamereniBezKodu } from '../src/lib/adresa-oboru.mjs';
import { buildSitemapPaths } from '../scripts/generate-sitemap.mjs';
import { getProfilUcebnihoOboru } from '../src/lib/ucebni-obor-profil-data.ts';
import { ProfilUcebnihoOboru } from '../src/components/obor/ProfilUcebnihoOboru.tsx';
import { getProfilSkoly } from '../src/lib/skola-profil-data.ts';
import { ProfilSkoly } from '../src/components/skola/ProfilSkoly.tsx';
import { ZARAZENI_POPISEK } from '../src/lib/obor-profil.ts';
import nextConfig from '../next.config.ts';
// Pod tsx přijde konfigurace jako jmenný prostor modulu, pod node --experimental-strip-types přímo.
const config = nextConfig.default ?? nextConfig;

const DATA = JSON.parse(fs.readFileSync('src/data/obory-bez-jpz-2026.json', 'utf8'));
const ANALYZA = JSON.parse(fs.readFileSync('public/school_analysis.json', 'utf8'));
const VE_KATALOGU = new Set(Object.keys(ANALYZA).map(k => k.split('_')[0]));
const SKOLY = [...new Set(DATA.nabidky.map(n => n.redizo))].filter(r => VE_KATALOGU.has(r)).sort();
const NOVE = [...new Set(DATA.nabidky.map(n => n.redizo))].filter(r => !VE_KATALOGU.has(r)).sort();

async function programySkoly(redizo) {
  const skola = (await getSchoolsByRedizo(redizo))[0];
  const jpz = await getProgramsByRedizo(redizo);
  return { skola, jpz, bez: await getProgramyBezJpz(redizo, skola.nazev, jpz) };
}

test('ročník nabídek bez JPZ je ten, který web zobrazuje', async () => {
  const registr = JSON.parse(fs.readFileSync('public/stav_datovych_sad.json', 'utf8'));
  assert.equal(String(await rokBezJpz()), registr.sady['cermat-prihlasky'].zobrazeno.obdobi);
});

test('popis oboru bez JPZ v metadatech bere ročník nabídek, ne výsledků', () => {
  const zdroj = fs.readFileSync('src/app/skola/[slug]/page.tsx', 'utf8');
  const volani = zdroj.match(/popisOboruBezJpz\([^\n]*\)/)?.[0] ?? '';
  assert.match(volani, /await rokBezJpz\(\)/);
  assert.doesNotMatch(volani, /rokVysledku/);
});

test('nabídky bez JPZ škol na webu mají vlastní adresu a žádnou nepřebírají od oborů se zkouškou', async () => {
  let pocet = 0;
  for (const redizo of SKOLY) {
    const { skola, jpz, bez } = await programySkoly(redizo);
    const obsazene = obsazeneAdresy(redizo, skola.nazev, jpz);
    const adresy = bez.map(p => p.adresa);
    assert.equal(new Set(adresy).size, adresy.length, `${redizo}: dvě nabídky na téže adrese`);
    for (const a of adresy) assert.ok(!obsazene.has(a), `${redizo}: ${a} patří oboru se zkouškou`);
    pocet += bez.length;
  }
  assert.equal(pocet, DATA.nabidky.filter(n => VE_KATALOGU.has(n.redizo)).length);
});

test('adresy oborů se zkouškou vedou na tytéž nabídky jako dřív, adresy učebních oborů na učební obor', async () => {
  for (const redizo of SKOLY.filter((_, i) => i % 9 === 0)) {
    const { skola, jpz, bez } = await programySkoly(redizo);
    for (const [adresa, p] of adresySkolyMapa(redizo, skola.nazev, jpz)) {
      const t = await getSchoolPageType(adresa);
      assert.equal(t.program?.id, p.id, adresa);
      assert.equal(t.program?.bezJpz, undefined, adresa);
    }
    for (const p of bez) {
      const t = await getSchoolPageType(p.adresa);
      assert.equal(t.program?.id, p.id, p.adresa);
      assert.equal(t.presmerovatNa, undefined, p.adresa);
    }
  }
});

test('sitemapa nese přesně adresy učebních oborů, které aplikace rozpozná', async () => {
  const schools = JSON.parse(fs.readFileSync('public/schools_data.json', 'utf8'));
  const sBez = new Set(buildSitemapPaths(ANALYZA, schools, '2026', { schools: {} }, [2026], DATA));
  const bez = new Set(buildSitemapPaths(ANALYZA, schools, '2026', { schools: {} }, [2026]));
  const pridane = [...sBez].filter(x => !bez.has(x)).map(x => x.replace('/skola/', '')).sort();
  const aplikace = [];
  for (const redizo of SKOLY) aplikace.push(...(await programySkoly(redizo)).bez.map(p => p.adresa));
  // Nové školy (etapa 3b): přehled a stránky nabídek.
  for (const redizo of NOVE) {
    const skola = await skolaMimoKatalog(redizo);
    aplikace.push(adresaPrehledu(redizo, skola.nazev), ...(await getProgramyBezJpz(redizo, skola.nazev, [])).map(p => p.adresa));
  }
  assert.deepEqual(pridane, aplikace.sort());
  assert.ok([...bez].every(x => sBez.has(x)), 'sitemapa ztratila adresu');
  // Jiný ročník souboru se do sitemapy nedostane.
  assert.equal(buildSitemapPaths(ANALYZA, schools, '2026', { schools: {} }, [2026], { ...DATA, rok: 2025 }).length, bez.size);
});

test('obtížnost přijetí slovy jen nad prahem 10 soutěžících, i pro místo pro všechny, a nikdy u C, E, J a P', () => {
  const n = (kategorie, prijati, nepr_kapacita, zarazeni_obtiznosti) => ({ kategorie, prijati, nepr_kapacita, zarazeni_obtiznosti });
  assert.equal(obtiznostBezJpz(n('H', 9, 0, 'kapacita_nerozhodovala')), null);
  assert.equal(obtiznostBezJpz(n('H', 10, 0, 'kapacita_nerozhodovala')), 'kapacita_nerozhodovala');
  assert.equal(obtiznostBezJpz(n('H', 20, 30, 'tezke')), 'tezke');
  assert.equal(obtiznostBezJpz(n('M', 20, 30, 'tezke')), 'tezke');
  for (const k of ['C', 'E', 'J', 'P']) assert.equal(obtiznostBezJpz(n(k, 20, 30, 'tezke')), null, k);
  assert.equal(obtiznostBezJpz(n('H', null, 3, 'tezke')), null);
  // Rozdělení učebních oborů H, jak ho stránky ukážou (návrh, oddíl 3.6 a 10.1).
  const h = {};
  for (const x of DATA.nabidky.filter(x => x.kategorie === 'H')) { const z = obtiznostBezJpz(x); if (z) h[z] = (h[z] ?? 0) + 1; }
  assert.deepEqual(h, { kapacita_nerozhodovala: 574, vetsina_uspela: 302, stredne_tezke: 164, tezke: 78, velmi_tezke: 17 });
});

async function vykresli(predikat) {
  const n = DATA.nabidky.find(x => VE_KATALOGU.has(x.redizo) && predikat(x));
  const { skola, jpz, bez } = await programySkoly(n.redizo);
  const program = bez.find(p => p.id === n.id);
  const data = await getProfilUcebnihoOboru(program, [...jpz, ...bez]);
  // Veletrh ve městě je asynchronní komponenta serveru; statické vykreslení ji neumí, obec proto prázdná.
  return { n, html: text(renderToStaticMarkup(React.createElement(ProfilUcebnihoOboru, { data, adresa: skola.adresa, obec: '', skolaHref: '/skola/x' }))) };
}

const BODY = /\b(bod[ůy]?|percentil\w*|průměr\w* JPZ)\b/i;

test('stránka učebního oboru: pět otázek, zbylá místa jako první údaj, žádné body', async () => {
  const { n, html } = await vykresli(x => x.kategorie === 'H' && x.zbyla_mista >= 5 && x.kolo_2 !== null);
  for (const nadpis of ['Je tam místo', 'Stojí o obor někdo', 'Kam se hlásí ostatní', 'Co přijde potom', 'Jak se tam dostat']) assert.match(html, new RegExp(nadpis));
  assert.match(html, new RegExp(`Po 1\\. kole \\d{4} zbylo ${n.zbyla_mista} míst`));
  assert.match(html, /učební obor\s*, tedy obor s výučním listem/);
  assert.match(html, /výučním listem\s*, tedy dokladem o vyučení v oboru/);
  assert.doesNotMatch(html.replace('Body tu nejsou', ''), BODY);
});

test('stupeň vetsina_uspela se na stránce učebního oboru vykreslí souvislou větou', async () => {
  const { html } = await vykresli(x => x.kategorie === 'H' && obtiznostBezJpz(x) === 'vetsina_uspela');
  assert.match(html, /V 1\. kole \d{4} se dostala většina soutěžících uchazečů, ale ne všichni: z/);
  assert.doesNotMatch(html, /bylo se dostala/);
});

test('obor E ani konzervatoř nemají obtížnost přijetí; konzervatoř nemá otázku Co přijde potom', async () => {
  for (const [kat, extra] of [['E', /učební obor/], ['P', /talentovou zkouškou/]]) {
    // Konzervatoř je ve školách na webu jediná (ostatní přibudou s novými školami v etapě 3b), bez prahu.
    const { html } = await vykresli(x => x.kategorie === kat && (kat === 'P' || (x.prijati !== null && x.nepr_kapacita !== null && x.prijati + x.nepr_kapacita >= 10)));
    for (const popisek of Object.values(ZARAZENI_POPISEK)) assert.doesNotMatch(html, new RegExp(`bylo ${popisek} se sem dostat`), `${kat}: ${popisek}`);
    assert.doesNotMatch(html, /místo pro všechny, kdo splnili/);
    assert.match(html, extra);
    assert.doesNotMatch(html.replace('Body tu nejsou', ''), BODY, kat);
    if (kat === 'P') assert.doesNotMatch(html, /Co přijde potom/);
  }
});

test('stránka školy řadí učební obory s ostatními podle názvu a dává jim adresu', async () => {
  const redizo = '600014231';
  const { skola, jpz, bez } = await programySkoly(redizo);
  assert.ok(bez.length > 0);
  const profil = await getProfilSkoly(redizo, skola.nazev, jpz, new Set(jpz.map(p => p.id)), bez);
  const nazvy = profil.obory.map(o => o.nazev);
  assert.deepEqual(nazvy, [...nazvy].sort((a, b) => a.localeCompare(b, 'cs')));
  const ucebni = profil.obory.filter(o => o.bezJpz);
  assert.equal(ucebni.length, bez.length);
  assert.ok(ucebni.every(o => o.href.startsWith(`/skola/${redizo}-`) && o.cjPrijati === null && o.umisteniPrijatych === null));
  // Obory se zkouškou mají tytéž odkazy jako bez učebních oborů.
  const bezUcebnich = await getProfilSkoly(redizo, skola.nazev, jpz, new Set(jpz.map(p => p.id)));
  assert.deepEqual(profil.obory.filter(o => !o.bezJpz).map(o => o.href).sort(), bezUcebnich.obory.map(o => o.href).sort());
});

test('trasy, které čtou nabídky bez JPZ za běhu, mají soubor přibalený (jinak by se učební obory na Vercelu tiše přesměrovaly)', () => {
  for (const trasa of ['/skola/[slug]', '/api/skola/[slug]/json', '/api/skola/[slug]/md']) {
    assert.ok((config.outputFileTracingIncludes?.[trasa] ?? []).includes('./src/data/obory-bez-jpz-2026.json'), trasa);
  }
});

// ---------------------------------------------------------------------------
// Etapa 3b: školy jen s obory bez JPZ, které katalog nevede
// ---------------------------------------------------------------------------

test('všech 221 nových škol má přehled a stránky nabídek, které aplikace rozpozná', async () => {
  assert.equal(NOVE.length, 221);
  for (const redizo of NOVE) {
    const skola = await skolaMimoKatalog(redizo);
    assert.ok(skola?.nazev && skola.obec && skola.kraj_kod && skola.zrizovatel && skola.okres, redizo);
    const prehled = await getSchoolPageType(adresaPrehledu(redizo, skola.nazev));
    assert.equal(prehled.type, 'overview', redizo);
    assert.equal(prehled.presmerovatNa, undefined, redizo);
    assert.ok(await getSchoolOverview(redizo), redizo);
  }
  for (const redizo of NOVE.filter((_, i) => i % 7 === 0)) {
    const skola = await skolaMimoKatalog(redizo);
    for (const p of await getProgramyBezJpz(redizo, skola.nazev, [])) {
      const t = await getSchoolPageType(p.adresa);
      assert.equal(t.program?.id, p.id, p.adresa);
    }
  }
});

test('škola bez nabídky bez JPZ záznam mimo katalog nedostane; škola v katalogu se čte z katalogu', async () => {
  assert.equal(await skolaMimoKatalog('000000000'), null);
  // Škola, kterou katalog vede, má přehled ze školy katalogu, ne ze záznamu rejstříku.
  const t = await getSchoolPageType('600014231-stredni-skola-edvarda-benese-breclav-nabr-komenskeho');
  assert.equal(t.school?.id.endsWith('_'), false);
});

test('identita nových škol z rejstříku nenese osobní údaje', () => {
  const text = JSON.stringify(DATA.skoly).toLowerCase();
  for (const zakazano of ['reditel', 'ředitel', '@', 'email', 'datumnarozeni']) assert.ok(!text.includes(zakazano), zakazano);
});

test('kód oboru v zaměření se do názvu ani adresy nedostane', () => {
  assert.equal(zamereniBezKodu('82-44-M/01 Skladba'), 'Skladba');
  assert.equal(zamereniBezKodu('82-46-P/01, 82-46-M/01'), '');
  assert.equal(zamereniBezKodu('zahradník'), 'zahradník');
  assert.equal(zamereniBezKodu('hra na pozoun 82-44-M,P/01'), 'hra na pozoun');
  assert.equal(zamereniBezKodu('Housle (82-44-M/01)'), 'Housle');
  assert.equal(zamereniBezKodu('Odborné zaměření činohra (82-47-M/01)'), 'Odborné zaměření činohra');
  assert.equal(zamereniBezKodu('82-45-M/01, 82-45-P/01; Sólový zpěv – klasický'), 'Sólový zpěv – klasický');
  // Žádné zaměření bez JPZ po vyčištění kód oboru nenese.
  assert.ok(DATA.nabidky.every(n => !/\d{2}-\d{2}-[A-Z]/.test(zamereniBezKodu(n.zamereni))));
});

test('adresy učebních oborů ze 3a, které změnilo vynechání kódu oboru, se přesměrují na adresu téže nabídky', async () => {
  const zmenene = [];
  for (const redizo of SKOLY) {
    const { skola, jpz, bez } = await programySkoly(redizo);
    const vstup = DATA.nabidky.filter(n => n.redizo === redizo)
      .map(n => ({ id: n.id, obor: n.obor, zamereni: n.zamereni || undefined, delka_studia: n.delka ?? 0, nabidka: n }));
    const stare = adresyBezJpzMapa(redizo, skola.nazev, vstup, obsazeneAdresy(redizo, skola.nazev, jpz), true);
    const dnesni = new Map(bez.map(p => [p.id, p.adresa]));
    for (const [adresa, v] of stare) {
      if (dnesni.get(v.id) === adresa) continue;
      zmenene.push(adresa);
      const t = await getSchoolPageType(adresa);
      assert.equal(t.presmerovatNa, `/skola/${dnesni.get(v.id)}`, adresa);
    }
  }
  assert.equal(zmenene.length, 15);
  assert.deepEqual([...new Set(zmenene.map(a => a.split('-')[0]))].sort(), ['600016242', '600017133', '600170853', '610250574']);
});

test('stránka školy nese domovy mládeže a internáty z rejstříku', async () => {
  const redizo = '600014231';
  const { skola, jpz, bez } = await programySkoly(redizo);
  const profil = await getProfilSkoly(redizo, skola.nazev, jpz, new Set(jpz.map(p => p.id)), bez);
  assert.deepEqual(profil.domovy.map(d => d.druh), ['H22']);
});

// ---------------------------------------------------------------------------
// Etapa 3c-3: vyhledávání
// ---------------------------------------------------------------------------

test('vyhledávání nese všechny denní nabídky bez JPZ s adresou, kterou aplikace rozpozná, a obory se zkouškou beze změny', async () => {
  const polozky = await getPolozkyHledani();
  const bez = polozky.filter(p => p.druh_oboru);
  assert.equal(bez.length, DATA.nabidky.length);
  for (const p of bez.filter((_, i) => i % 50 === 0)) {
    const t = await getSchoolPageType(p.adresa_stranky);
    assert.equal(t.program?.id, p.id, p.adresa_stranky);
  }
  const jpz = polozky.filter(p => !p.druh_oboru);
  const dnes = await getAllSchoolsForSearch();
  assert.deepEqual(jpz.map(p => [p.id, p.adresa_stranky ?? null]), dnes.map(s => [s.id, s.adresa_stranky ?? null]));
  // Úsporný tvar: do prohlížeče nejdou bodová ani výsledková pole.
  assert.ok(polozky.every(p => !('min_body' in p) && !('prumer_body' in p) && !('priority_counts' in p)));
});

// ---------------------------------------------------------------------------
// Etapa 3c-1: stránka města
// ---------------------------------------------------------------------------

async function kartyMesta(mesto) {
  const stats = await getCityStats(mesto);
  const dalsi = await dalsiOboryVeMeste(mesto, new Set(stats.schools.map(r => `${r.redizo}_${r.id.split('_')[1] ?? ''}`)));
  const [nazvyKatalogu, kanonickeNazvy, { identifikace }] = await Promise.all([nazvySkolKatalogu(), kanonickeNazvySkol(), nactiIndexRejstriku()]);
  const bezJpz = await getNabidkyBezJpzVeMeste(mesto);
  const karty = sestavKartySkol(stats.schools, dalsi.obory, {
    nazvyKatalogu, kanonickeNazvy, adresySidel: identifikace, zrizovatele: zrizovatelPodleRedizo(await getSchoolsData()), obec: mesto,
  }, bezJpz);
  return { karty, bezJpz, radky: karty.flatMap(k => k.radky) };
}

test('město: nabídky bez JPZ mají řádek s místy, odkazem a skupinou, a z dalších oborů zmizí', async () => {
  const { radky, bezJpz } = await kartyMesta('Brno');
  assert.equal(bezJpz.length, DATA.nabidky.filter(n => n.obec === 'Brno').length);
  const ids = radky.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length, 'řádek dvakrát');
  const klice = new Set(bezJpz.map(x => `${x.redizo}_${x.program.bezJpz.kkov}`));
  assert.ok(!radky.some(r => r.druh !== 'jpz' && r.zbylaMista === null && klice.has(r.id)), 'učební obor zůstal i mezi dalšími obory');
  const ucebni = radky.filter(r => r.zbylaMista !== null);
  assert.ok(ucebni.length > 50);
  assert.ok(ucebni.every(r => r.href?.startsWith('/skola/') && r.mista !== null && r.zbylaMista >= 0));
  assert.ok(ucebni.filter(r => r.vzdelani === 'vyucni').length > 20);
  // Obory E, praktické školy a konzervatoře obtížnost nemají.
  const bezObtiznosti = bezJpz.filter(x => ['C', 'E', 'J', 'P'].includes(x.program.bezJpz.kategorie)).map(x => x.program.id);
  assert.ok(bezObtiznosti.length > 0);
  for (const id of bezObtiznosti) assert.equal(radky.find(r => r.id === id).zarazeni, null, id);
});

test('město: škola, kterou katalog nevede, má kartu s názvem a odkazem na přehled', async () => {
  const { karty } = await kartyMesta('Praha');
  const k = karty.find(x => x.redizo === '600004538');
  assert.ok(k, 'Pražská konzervatoř chybí');
  assert.match(k.nazev, /^Pražská konzervatoř/);
  assert.equal(k.href, '/skola/600004538-prazska-konzervator-na-rejdisti');
  assert.ok(k.radky.every(r => r.href && r.vzdelani === 'ostatni'));
});

// ---------------------------------------------------------------------------
// Etapa 3c-2: přehled kraje
// ---------------------------------------------------------------------------

test('kraj: všechny denní nabídky bez JPZ v kraji jsou v přehledu, bez pořadí, kohorta jen u H, M a L, i školy mimo katalog', async () => {
  const kraj = 'CZ064';
  const prehled = await getKrajPrehled(kraj);
  const nabidky = prehled.skoly.flatMap(s => s.nabidky);
  const bez = nabidky.filter(n => ['UCEBNI', 'UMELECKY', 'KONZ', 'PRAKT'].includes(n.skupina));
  const ocekavane = DATA.nabidky.filter(n => DATA.skoly[n.redizo]?.kraj_kod === kraj);
  assert.equal(bez.length, ocekavane.length);
  assert.ok(bez.every(n => n.poradiZajem === null && n.poradiVysledky === null));
  for (const n of bez) {
    const b = ocekavane.find(x => x.id === n.klic);
    assert.equal(n.skupina, typBezJpz(b.kategorie));
    assert.equal(n.kohorta, 'HML'.includes(b.kategorie) ? kohortaZeSkupin(b, DATA.skupiny_kohorty, DATA.rok).aktualni : null, n.klic);
    assert.equal(n.zarazeni, obtiznostBezJpz(b), n.klic);
  }
  // Nedenní nástavby do přehledu nepatří.
  assert.ok(!nabidky.some(n => DATA.nastavby.some(x => x.id === n.klic)));
  // Škola, kterou katalog nevede, má kartu s adresou přehledu.
  const nove = prehled.skoly.filter(s => !VE_KATALOGU.has(s.redizo));
  assert.ok(nove.length > 0);
  for (const s of nove) assert.equal(s.slug, adresaPrehledu(s.redizo, DATA.skoly[s.redizo].nazev));
});

// ---------------------------------------------------------------------------
// Etapa 3c-4: Místa podle druhu studia (město a kraj)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Etapa 6: pozice na přihlášce (kohorta) u učebních a uměleckých oborů
// ---------------------------------------------------------------------------

test('kohorta bez JPZ: práh 30 nabídek ve skupině, předchozí rok jen s aktuálním, C/E/J/P nikdy', () => {
  const skupiny = { 2026: { H_23: 412, H_21: 2 }, 2025: { H_23: 413 } };
  const n = { skupina_kohorty: 'H_23', kohorta_pozice: 'zalozni_volba', rok_2025: { kohorta_pozice: 'smisena_pozice' } };
  assert.deepEqual(kohortaZeSkupin(n, skupiny, 2026), { aktualni: 'zalozni_volba', predchozi: 'smisena_pozice', skupina: 'H_23' });
  assert.deepEqual(kohortaZeSkupin({ ...n, skupina_kohorty: 'H_21' }, skupiny, 2026), { aktualni: null, predchozi: null, skupina: null });
  assert.equal(kohortaZeSkupin({ ...n, rok_2025: null }, skupiny, 2026).predchozi, null);
  assert.equal(kohortaZeSkupin({ ...n, kohorta_pozice: 'nesmysl' }, skupiny, 2026).aktualni, null);
  assert.equal(nazevSkupinyKohorty('H_23'), 'učebních oborů ze skupiny strojírenství');
  assert.match(nazevSkupinyKohorty('SOS_4'), /čtyřletých oborů středních odborných škol/);
  for (const x of DATA.nabidky.filter(x => 'CEJP'.includes(x.kategorie))) {
    assert.equal(kohortaZeSkupin(x, DATA.skupiny_kohorty, DATA.rok).aktualni, null, x.id);
  }
  // Nad prahem je 11 skupin H (návrh, oddíl 13).
  assert.equal(Object.entries(DATA.skupiny_kohorty[String(DATA.rok)]).filter(([k, v]) => k.startsWith('H_') && v >= 30).length, 11);
});

test('stránka učebního oboru H ve skupině nad prahem ukáže pozici na přihlášce se skupinou srovnání; obor E ne', async () => {
  const { n, html } = await vykresli(x => x.kategorie === 'H' && x.kkov.startsWith('23') && x.kohorta_pozice === 'skola_prvni_volby');
  assert.match(html, /Kam si obor uchazeči píší na přihlášku/);
  assert.match(html, /Škola první volby/);
  assert.match(html, /učebních oborů ze skupiny strojírenství/);
  assert.match(html, /Neříká nic o kvalitě školy/);
  assert.ok(n.kohorta_pozice);
  const e = await vykresli(x => x.kategorie === 'E');
  assert.doesNotMatch(e.html, /Kam si obor uchazeči píší na přihlášku/);
  const malaSkupina = await vykresli(x => x.kategorie === 'H' && (DATA.skupiny_kohorty[String(DATA.rok)][x.skupina_kohorty] ?? 0) < 30);
  assert.doesNotMatch(malaSkupina.html, /Kam si obor uchazeči píší na přihlášku/);
});

test('kraj: místa podle druhu studia sčítají kapacitu všech nabídek, učební obory ve skupině S výučním listem', async () => {
  const prehled = await getKrajPrehled('CZ064');
  const nabidky = prehled.skoly.flatMap(s => s.nabidky);
  const v = mistaPodleDruhu(nabidky.map(n => ({ vzdelani: n.vzdelani, mista: n.kapacita })));
  assert.equal(v.celkem, nabidky.reduce((a, n) => a + (n.kapacita ?? 0), 0));
  assert.equal(v.bezUdaje, nabidky.filter(n => n.kapacita === null).length);
  assert.deepEqual(v.skupiny.map(s => s.id), ['maturita', 'vyucni', 'po_vyuceni', 'ostatni']);
  // Učební obory H a E jsou ve skupině S výučním listem, konzervatoře mezi ostatními.
  for (const n of nabidky.filter(n => n.skupina === 'UCEBNI')) assert.equal(n.vzdelani, 'vyucni', n.klic);
  for (const n of nabidky.filter(n => n.skupina === 'KONZ')) assert.equal(n.vzdelani, 'ostatni', n.klic);
  // Gymnázia ze souhrnů 1. kola jsou ve skupině S maturitou.
  for (const n of nabidky.filter(n => n.skupina.startsWith('GY'))) assert.equal(n.vzdelani, 'maturita', n.klic);
});

test('město: souhrn míst v záhlaví ukáže skupiny v pevném pořadí s počtem míst a podílem', () => {
  const html = renderToStaticMarkup(React.createElement(MistaPodleDruhu, {
    ...mistaPodleDruhu([
      { vzdelani: 'vyucni', mista: 3 }, { vzdelani: 'maturita', mista: 300 }, { vzdelani: 'ostatni', mista: null },
    ]),
    rok: 2026,
  }));
  const t = text(html);
  assert.match(t, /Místa v 1\. kole 2026 podle toho, čím studium končí: 303 míst/);
  assert.ok(t.indexOf('S maturitou') < t.indexOf('S výučním listem'));
  assert.match(t, /S výučním listem 3 \(méně než 1 %\)/);
  assert.match(t, /U 1 oboru počet míst neznáme/);
  assert.equal(renderToStaticMarkup(React.createElement(MistaPodleDruhu, { skupiny: [], celkem: 0, bezUdaje: 2, rok: 2026 })), '');
});

// ---------------------------------------------------------------------------
// Etapa 5: katalog simulátoru (učební obor jako pojistka bez bodů)
// ---------------------------------------------------------------------------

test('simulátor: katalog nese všechny denní nabídky bez JPZ s údaji 1. kola po celém id nabídky', async () => {
  const katalog = await getSimulatorBezJpz();
    const podleId = new Map(katalog.map(k => [k.id, k]));
  for (const n of DATA.nabidky) {
    const k = podleId.get(n.id);
    if (!k) continue;
    assert.deepEqual(k.bez_jpz, { kategorie: n.kategorie, prijati: n.prijati, nepr_kapacita: n.nepr_kapacita, nepr_podminky: n.nepr_podminky, prihlasky: n.prihlasky }, n.id);
    assert.ok(k.adresa_stranky, n.id);
  }
  assert.ok(katalog.length >= DATA.nabidky.length - 5, `${katalog.length} z ${DATA.nabidky.length}`);
  // Dvě zaměření téhož oboru na jedné škole s různými počty: každé má své údaje, ne společné pod REDIZO_KKOV.
  const skupiny = new Map();
  for (const k of katalog) { const z = k.id.split('_').slice(0, 2).join('_'); skupiny.set(z, [...(skupiny.get(z) ?? []), k]); }
  const ruzne = [...skupiny.values()].find(v => v.length > 1 && new Set(v.map(k => JSON.stringify(k.bez_jpz))).size > 1);
  assert.ok(ruzne, 'v datech je obor se dvěma zaměřeními a různými počty');
  assert.notDeepEqual(ruzne[0].bez_jpz, ruzne[1].bez_jpz);
});

test('stránka školy nese nedenní nástavby školy (#425): Strážnice má dálkové Podnikání, škola bez nich prázdný seznam', async () => {
  const redizo = '600014690';
  const { skola, jpz, bez } = await programySkoly(redizo);
  const profil = await getProfilSkoly(redizo, skola.nazev, jpz, new Set(jpz.map(p => p.id)), bez);
  const podnikani = profil.nedenniNastavby.find(n => /Podnikání/.test(n.obor));
  assert.ok(podnikani, 'dálková nástavba Podnikání chybí');
  assert.equal(podnikani.forma, 'dálková');
  assert.equal(podnikani.kapacita, 30);
  assert.equal(podnikani.delka, 3);
  const bezNastaveb = await programySkoly('600014231');
  const jinaProfil = await getProfilSkoly('600014231', bezNastaveb.skola.nazev, bezNastaveb.jpz, new Set(bezNastaveb.jpz.map(p => p.id)), bezNastaveb.bez);
  assert.ok(jinaProfil.nedenniNastavby.every(n => n.forma !== 'denní'));
});

test('stránka školy nese nedenní nabídky školy (#593, E2): všechny z dat, jen povolené ukazatele, formy slovy', async () => {
  for (const redizo of ['600004856', ...[...new Set(DATA.nedenni.map(n => n.redizo))].filter(r => VE_KATALOGU.has(r) && r !== '600004856').slice(0, 5)]) {
    const { skola, jpz, bez } = await programySkoly(redizo);
    const profil = await getProfilSkoly(redizo, skola.nazev, jpz, new Set(jpz.map(p => p.id)), bez);
    const zDat = DATA.nedenni.filter(n => n.redizo === redizo);
    assert.equal(profil.nedenniNabidky.length, zDat.length, redizo);
    for (const n of profil.nedenniNabidky) {
      assert.ok(['dálková', 'kombinovaná', 'distanční', 'večerní'].includes(n.forma), `${redizo}: ${n.forma}`);
      assert.deepEqual(Object.keys(n).sort(), ['delka', 'forma', 'kapacita', 'kapacita2', 'obor', 'prihlasky', 'prijati', 'zamereni', 'zkracene']);
    }
  }
  const { skola, jpz, bez } = await programySkoly('600004856');
  const profil = await getProfilSkoly('600004856', skola.nazev, jpz, new Set(jpz.map(p => p.id)), bez);
  // Dvě zaměření téhož dálkového oboru zůstávají dva řádky, seřazené podle zaměření; 2. kolo nese jen místa.
  assert.deepEqual(profil.nedenniNabidky.map(n => n.zamereni), [...profil.nedenniNabidky.map(n => n.zamereni)].sort((a, b) => a.localeCompare(b, 'cs')));
  assert.ok(profil.nedenniNabidky.every(n => n.obor === 'Technologie potravin' && n.forma === 'dálková' && n.kapacita === 15 && n.kapacita2 === 15));
  const bezNedennich = await programySkoly('600014231');
  const jina = await getProfilSkoly('600014231', bezNedennich.skola.nazev, bezNedennich.jpz, new Set(bezNedennich.jpz.map(p => p.id)), bezNedennich.bez);
  assert.equal(jina.nedenniNabidky.length, DATA.nedenni.filter(n => n.redizo === '600014231').length);
});

test('stránka školy nese u nedenní nabídky příznak zkráceného studia (#593, E2, review N1)', async () => {
  // Elektrikář - silnoproud (600005381): zaměření „délka studia dva roky“, v datech délka oboru 4 roky a zkrácené studium.
  const { skola, jpz, bez } = await programySkoly('600005381');
  const profil = await getProfilSkoly('600005381', skola.nazev, jpz, new Set(jpz.map(p => p.id)), bez);
  const elektrikar = profil.nedenniNabidky.find(n => n.obor === 'Elektrikář - silnoproud');
  assert.ok(elektrikar, 'nabídka Elektrikář - silnoproud chybí');
  assert.equal(elektrikar.zkracene, true);
  // Vykreslený řádek: místo délky oboru (4 roky) stojí „zkrácené studium“.
  // ProfilSkoly má líně načítané části, synchronní renderToStaticMarkup by je nedokončil.
  const { prelude } = await prerenderToNodeStream(React.createElement(ProfilSkoly, {
    data: profil,
    skola: { nazev: skola.nazev, adresa: '', obec: '', okres: '', kraj: '', zrizovatel: '' },
    odkazy: { prehled: '/skola/x', kraj: '/regiony/x', inspekce: null },
  }));
  let surove = '';
  for await (const kus of prelude) surove += kus;
  const html = text(surove);
  const oddil = html.slice(html.indexOf('Studium při práci a pro dospělé'));
  const radek = oddil.slice(oddil.indexOf('Elektrikář - silnoproud'), oddil.indexOf('Elektrikář - silnoproud') + 200);
  assert.match(radek, /zkrácené studium/);
  assert.doesNotMatch(radek, /4 roky/);
  const zDat = DATA.nedenni.filter(n => n.redizo === '600005381');
  assert.equal(profil.nedenniNabidky.filter(n => n.zkracene).length, zDat.filter(n => n.zkracene).length);
  const nezkracena = DATA.nedenni.find(n => !n.zkracene && VE_KATALOGU.has(n.redizo));
  if (nezkracena) {
    const p = await programySkoly(nezkracena.redizo);
    const pr = await getProfilSkoly(nezkracena.redizo, p.skola.nazev, p.jpz, new Set(p.jpz.map(x => x.id)), p.bez);
    assert.ok(pr.nedenniNabidky.some(n => n.zkracene === false));
  }
});

test('návrh nedenních forem uvádí počet škol, které pole nedenni skutečně pokrývá', () => {
  // Číslo 137 z E1 počítalo i školy jen s nástavbami (#425); pole nedenni je nevede (#593, poznámka k E2).
  const data = JSON.parse(fs.readFileSync('src/data/obory-bez-jpz-2026.json', 'utf8'));
  const skol = new Set(data.nedenni.map((n) => n.redizo)).size;
  const navrh = fs.readFileSync('docs/navrh-nedenni-formy-2027.md', 'utf8');
  assert.ok(navrh.includes(`patří **${skol} školám**`), `návrh má uvádět ${skol} škol s vydanými nedenními nabídkami`);
});
