import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Cesty, které `COPY` v Dockerfile.sklizec vloží do obrazu (zdroje, ne cíl). */
function zdrojeCopy(dockerfile) {
  const zdroje = [];
  for (const radek of dockerfile.split('\n')) {
    const text = radek.trim();
    if (!text.startsWith('COPY ')) continue;
    const casti = text.slice('COPY '.length).split(/\s+/).filter((p) => !p.startsWith('--'));
    zdroje.push(...casti.slice(0, -1));
  }
  return zdroje;
}

function statickeImporty(text) {
  const nalezene = [];
  const re = /from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(text))) nalezene.push(m[1] || m[2]);
  return nalezene;
}

/** Relativní importy od vstupního souboru, včetně modulů, které samy importují dál. */
function lokalniModuly(vstup) {
  const videno = new Set();
  const fronta = [vstup];
  while (fronta.length) {
    const soubor = fronta.pop();
    if (videno.has(soubor)) continue;
    videno.add(soubor);
    const text = readFileSync(join(KOREN, soubor), 'utf8');
    for (const spec of statickeImporty(text)) {
      if (!spec.startsWith('.')) continue;
      const cil = normalize(join(dirname(soubor), spec)).replaceAll('\\', '/');
      fronta.push(cil);
    }
  }
  videno.delete(vstup);
  return [...videno];
}

function jeVObraze(cesta, zdroje) {
  return zdroje.some((zdroj) => {
    const abs = join(KOREN, zdroj);
    if (!existsSync(abs)) return false;
    if (statSync(abs).isDirectory()) return cesta === zdroj || cesta.startsWith(`${zdroj}/`);
    return cesta === zdroj;
  });
}

test('obraz sklízeče obsahuje moduly, které zapisovač importuje mimo scripts/', () => {
  const dockerfile = readFileSync(join(KOREN, 'Dockerfile.sklizec'), 'utf8');
  const zdroje = zdrojeCopy(dockerfile);
  const chybi = lokalniModuly('scripts/skolni-novinky-zapis.mjs').filter((cesta) => !jeVObraze(cesta, zdroje));
  assert.deepEqual(chybi, [], `Dockerfile.sklizec nekopíruje: ${chybi.join(', ')}`);
});
