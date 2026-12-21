// Podruhé = kontrola (#559, etapa E3): projde automatická review sloučených PR za posledních 60 dní a najde
// opakované nálezy, tedy nálezy kategorie `pravidla`, `text` nebo `data` ze dvou a více různých PR, které
// v důkazu citují stejné pravidlo, nebo mají podobný popis (`podobnost` ze `stagnace.mjs`, práh 0,6).
// Každý kandidát je podklad pro novou kontrolu v `scripts/pravidla/`; zapíše ho AI jako položku seznamu
// do oddílu `## Etapy` issue #559 (RA48). Skript jen čte GitHub a skládá podklad, nic nezapisuje.
//
//   node scripts/review/opakovane-nalezy.mjs --seznam      kandidáti (JSON)
//   node scripts/review/opakovane-nalezy.mjs --navrh       podklad do issue #559 (Markdown)
//   [--dni 60] [--prah 0.6]
//
// Nález je řádek komentáře automatického review (`scripts/brana/review.mjs`, `radekNalezu`):
//   - N3 **P2** (pravidla) `src/soubor.tsx:12`: popis. Důkaz: CLAUDE.md, pravidlo 4 …

import { pathToFileURL } from 'node:url';
import { REPO, vytvorApi } from '../brana/data.mjs';
import { podobnost } from './stagnace.mjs';
import { odstranOsobni } from '../provoz/triaz.mjs';

const DEN = 24 * 60 * 60 * 1000;
export const OBDOBI_DNI = 60;
export const PRAH = 0.6;
export const KATEGORIE_OPAKOVANI = ['pravidla', 'text', 'data'];
export const MAX_URYVEK = 300;

const RADEK_NALEZU = /^- (?:N\d+ )?\*\*(P[123])\*\*(?: \(([a-z-]+)\))? (?:`([^`]*)`|celý PR): (.*)$/;

/** Nálezy z textu komentáře review: priorita, kategorie, soubor (bez řádku), popis a důkaz. */
export function nalezyReview(telo = '') {
  const vysledek = [];
  let predchozi = false;
  for (const radek of String(telo).split(/\r?\n/)) {
    // Oddíl „Předchozí nálezy“ opakuje nálezy z dřívějšího review téhož PR; nepočítají se znovu.
    if (/^#{2,4}\s/.test(radek)) predchozi = /^#{2,4}\s*Předchozí nálezy/i.test(radek);
    if (predchozi) continue;
    const m = radek.match(RADEK_NALEZU);
    if (!m) continue;
    let popis = m[4];
    let dukaz = '';
    const i = popis.lastIndexOf(' Důkaz: ');
    if (i >= 0) {
      dukaz = popis.slice(i + ' Důkaz: '.length).trim();
      popis = popis.slice(0, i);
    }
    vysledek.push({
      priorita: m[1], kategorie: m[2] || '', soubor: (m[3] || '').replace(/:\d+(?:-\d+)?$/, ''), popis: popis.trim(), dukaz,
    });
  }
  return vysledek;
}

// Dokumenty s číslovanými pravidly; „pravidlo N“ patří k poslednímu dokumentu zmíněnému před ním
// (bez zmínky k CLAUDE.md). V `.claude/claude.md` má každý oddíl vlastní číslování, proto i s oddílem.
const DOKUMENTY = [
  [/\.claude\/claude\.md/g, 'pravidla dat'],
  [/slovnik[- ]pojmu/g, 'slovník pojmů'],
  [/slovnik[- ]ukazatelu/g, 'slovník ukazatelů'],
  [/\bclaude\.md\b/g, 'CLAUDE.md'],
];
const ODDILY = [['zdroje dat', 'zdroje dat'], ['stav datovych sad', 'stav datových sad'], ['slovnik ukazatelu', 'slovník ukazatelů'], ['slovnik pojmu', 'slovník pojmů']];

/** Zmínky dokumentů v textu: { od, do, nazev }; název oddílu („oddíl Slovník ukazatelů“) není zmínka dokumentu. */
function zminkyDokumentu(t) {
  const zminky = [];
  for (const [vzor, nazev] of DOKUMENTY) {
    for (const m of t.matchAll(vzor)) {
      if (t.slice(Math.max(0, m.index - 6), m.index) === 'oddil ') continue;
      if (zminky.some((z) => m.index >= z.od && m.index < z.do)) continue;
      zminky.push({ od: m.index, do: m.index + m[0].length, nazev });
    }
  }
  return zminky.sort((a, b) => a.od - b.od);
}

function dokumentPravidla(t, zminky, od, konec) {
  // „pravidlo 4 v docs/slovnik-pojmu.md“: dokument hned za pravidlem má přednost.
  const za = zminky.find((z) => z.od >= konec && z.od - konec <= 30 && /^\s*(?:v|ve|z|ze)\s/.test(t.slice(konec, z.od)));
  const pred = [...zminky].reverse().find((z) => z.do <= od);
  const dok = za || pred;
  if (!dok) return 'CLAUDE.md';
  if (dok.nazev !== 'pravidla dat') return dok.nazev;
  const usek = dok === za ? t.slice(dok.do, dok.do + 60) : t.slice(dok.do, od);
  const oddil = ODDILY.find(([v]) => usek.includes(`oddil ${v}`));
  return oddil ? `pravidla dat, ${oddil[1]}` : 'pravidla dat';
}

/**
 * Pravidla citovaná v textu (důkaz nebo popis): „pravidlo N“ s dokumentem, ke kterému patří, „RAnn“
 * a citované slovo ze slovníku pojmů nebo ukazatelů.
 */
export function citovanaPravidla(text = '') {
  const t = String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const klice = new Set();
  const zminky = zminkyDokumentu(t);
  for (const m of t.matchAll(/\bpravidl(?:o|a|u|e)?\s+(\d{1,2})(?:\s+a\s+(\d{1,2}))?\b/g)) {
    const dok = dokumentPravidla(t, zminky, m.index, m.index + m[0].length);
    for (const c of [m[1], m[2]].filter(Boolean)) klice.add(`${dok}, pravidlo ${c}`);
  }
  for (const m of t.matchAll(/\bra\s?(\d{2,3})\b/g)) klice.add(`RA${m[1]}`);
  for (const [vzor, nazev] of [[/slovnik[- ]pojmu/, 'slovník pojmů'], [/slovnik[- ]ukazatelu/, 'slovník ukazatelů']]) {
    if (!vzor.test(t)) continue;
    // Bez bližšího určení by do jedné skupiny spadly všechny nálezy ke slovníku; hledá se citované slovo.
    const slovo = t.match(/(?:nepouzivat|slovo|pojem|nazev)[^„"']{0,20}[„"']([^"“”']{2,40})[“"']/);
    if (slovo) klice.add(`${nazev}: ${slovo[1].trim()}`);
  }
  return [...klice];
}

/** Nálezy z komentářů jednoho PR: jen z automatického review a jen kategorie z `KATEGORIE_OPAKOVANI`. */
export function nalezyPr(cislo, komentare = [], { jeReview } = {}) {
  const vse = [];
  for (const k of komentare) {
    if (!jeReview(k)) continue;
    for (const n of nalezyReview(k.telo)) {
      if (!KATEGORIE_OPAKOVANI.includes(n.kategorie)) continue;
      vse.push({ ...n, pr: cislo, url: k.url || '', datum: k.vytvoreno || '', pravidla: citovanaPravidla(`${n.dukaz} ${n.popis}`) });
    }
  }
  // Tentýž nález se v opakovaném review téhož PR vypíše znovu; v jednom PR se počítá jednou.
  const jedinecne = [];
  for (const n of vse) {
    if (!jedinecne.some((x) => x.kategorie === n.kategorie && podobnost(x.popis, n.popis) >= 0.9)) jedinecne.push(n);
  }
  return jedinecne;
}

/** Spojuje dva nálezy z různých PR: společné citované pravidlo, nebo podobný popis. */
export function stejnyDruh(a, b, prah = PRAH) {
  if (a.pr === b.pr) return false;
  if (a.pravidla.some((p) => b.pravidla.includes(p))) return true;
  return podobnost(a.popis, b.popis) >= prah;
}

/** Kandidáti na kontrolu: skupiny nálezů téhož druhu ze dvou a více různých PR, od největší. */
export function kandidati(nalezy = [], prah = PRAH) {
  const rodic = nalezy.map((_, i) => i);
  const koren = (i) => (rodic[i] === i ? i : (rodic[i] = koren(rodic[i])));
  for (let i = 0; i < nalezy.length; i += 1) {
    for (let j = i + 1; j < nalezy.length; j += 1) {
      if (stejnyDruh(nalezy[i], nalezy[j], prah)) rodic[koren(i)] = koren(j);
    }
  }
  const skupiny = new Map();
  nalezy.forEach((n, i) => {
    const k = koren(i);
    if (!skupiny.has(k)) skupiny.set(k, []);
    skupiny.get(k).push(n);
  });
  return [...skupiny.values()]
    .filter((s) => new Set(s.map((n) => n.pr)).size >= 2)
    .map((s) => s.sort((a, b) => a.pr - b.pr))
    .sort((a, b) => new Set(b.map((n) => n.pr)).size - new Set(a.map((n) => n.pr)).size || a[0].pr - b[0].pr);
}

const uryvek = (t) => {
  const s = odstranOsobni(t);
  return s.length > MAX_URYVEK ? `${s.slice(0, MAX_URYVEK - 1)}…` : s;
};

/** Podklad pro issue #559. Název kontroly doplní AI; bez kandidátů jedna věta. */
export function sestavNavrh(skupiny = [], { dni = OBDOBI_DNI } = {}) {
  const radky = [
    '## Podruhé = kontrola (#559)',
    '',
    `Nálezy automatického review kategorie ${KATEGORIE_OPAKOVANI.join(', ')} ze sloučených PR za posledních ${dni} dní,`,
    'které se opakují ve dvou a více PR. Každá skupina je kandidát na kontrolu v `scripts/pravidla/`.',
    '',
  ];
  if (!skupiny.length) {
    radky.push('Žádný opakovaný nález.');
    return `${radky.join('\n')}\n`;
  }
  skupiny.forEach((s, i) => {
    const pravidla = [...new Set(s.flatMap((n) => n.pravidla))];
    radky.push(`### Kandidát ${i + 1}`, '', 'Kontrola: _(doplní AI)_', ...(pravidla.length ? [`Citovaná pravidla: ${pravidla.join(', ')}`] : []), '');
    for (const n of s) {
      radky.push(`- PR #${n.pr} (${n.kategorie}${n.soubor ? `, \`${n.soubor}\`` : ''}${n.url ? `, ${n.url}` : ''})`);
      radky.push(`  - Nález: ${uryvek(n.popis)}`);
      if (n.dukaz) radky.push(`  - Důkaz: ${uryvek(n.dukaz)}`);
    }
    radky.push('');
  });
  return `${radky.join('\n')}\n`;
}

async function vsechnyStrany(api, cesta, max = 20) {
  const vse = [];
  for (let strana = 1; strana <= max; strana += 1) {
    const dil = await api(`${cesta}${cesta.includes('?') ? '&' : '?'}per_page=100&page=${strana}`);
    vse.push(...dil);
    if (dil.length < 100) break;
  }
  return vse;
}

/**
 * Nálezy automatického review ze sloučených PR za `dni` dní. Účet automatiky a značku review lze předat
 * (týdenní ponaučení, #559 E4); jinak se čtou z `rezimy.yml` na `main`.
 */
export async function nactiNalezy(api, { dni = OBDOBI_DNI, ted = new Date(), automatika, znacka } = {}) {
  if (!automatika || !znacka) {
    const yaml = (await import('js-yaml')).default;
    const rezimy = yaml.load(Buffer.from((await api(`repos/${REPO}/contents/.github/rezimy.yml?ref=main`)).content, 'base64').toString('utf8'));
    znacka = rezimy.review?.znacka_automatiky;
    automatika = rezimy.automatika;
  }
  if (!znacka || !automatika) throw new Error('rezimy.yml nemá automatiku ani značku automatického review');
  const jeReview = (k) => k.autor === automatika && (k.telo || '').includes(znacka) && /^#{1,6}\s*Review\b/m.test(k.telo || '');
  const od = new Date(ted.getTime() - dni * DEN);
  const sloucene = (await vsechnyStrany(api, `repos/${REPO}/pulls?state=closed&sort=updated&direction=desc`, 5))
    .filter((p) => p.merged_at && new Date(p.merged_at) >= od);
  const vse = [];
  for (const p of sloucene) {
    const komentare = (await vsechnyStrany(api, `repos/${REPO}/issues/${p.number}/comments`)).map((k) => ({
      autor: k.user?.login, telo: k.body || '', vytvoreno: k.created_at, url: k.html_url,
    }));
    vse.push(...nalezyPr(p.number, komentare, { jeReview }));
  }
  return vse;
}

async function main() {
  const argv = process.argv.slice(2);
  const hodnota = (nazev, vychozi) => {
    const i = argv.indexOf(nazev);
    return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : vychozi;
  };
  const dni = hodnota('--dni', OBDOBI_DNI);
  const prah = hodnota('--prah', PRAH);
  if (!argv.includes('--seznam') && !argv.includes('--navrh')) {
    console.error('Použití: --seznam | --navrh [--dni 60] [--prah 0.6]');
    process.exit(2);
  }
  const skupiny = kandidati(await nactiNalezy(vytvorApi(), { dni }), prah);
  if (argv.includes('--seznam')) return console.log(JSON.stringify(skupiny, null, 2));
  return process.stdout.write(sestavNavrh(skupiny, { dni }));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
