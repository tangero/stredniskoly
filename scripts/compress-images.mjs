#!/usr/bin/env node

import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const RASTER_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const MAX_OG_ILLUSTRATION_DIM = 800;
const MAX_OG_ILLUSTRATION_BYTES = 250_000;
const MIN_SAVINGS_RATIO = 0.05;

export const PNG_COMPRESSION_OPTIONS = {
  palette: true,
  quality: 95,
  compressionLevel: 9,
  effort: 10,
};

async function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

async function compressRasterBuffer(buf, ext) {
  if (ext === '.png') {
    const meta = await sharp(buf).metadata();
    if (meta.isPalette) return buf;
    return sharp(buf).png(PNG_COMPRESSION_OPTIONS).toBuffer();
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return sharp(buf).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  }
  if (ext === '.webp') {
    return sharp(buf).webp({ quality: 85, effort: 6 }).toBuffer();
  }
  return buf;
}

async function optimizeOgIllustration(filePath, zapsat) {
  const origBuf = await readFile(filePath);
  const meta = await sharp(origBuf).metadata();
  const needsResize =
    (meta.width ?? 0) > MAX_OG_ILLUSTRATION_DIM ||
    (meta.height ?? 0) > MAX_OG_ILLUSTRATION_DIM;
  const tooLarge = origBuf.length >= MAX_OG_ILLUSTRATION_BYTES;

  if (!needsResize && !tooLarge) {
    return null;
  }

  const baseBuf = needsResize
    ? await sharp(origBuf)
        .resize({
          width: MAX_OG_ILLUSTRATION_DIM,
          height: MAX_OG_ILLUSTRATION_DIM,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .toBuffer()
    : origBuf;

  let outBuf = await sharp(baseBuf).png(PNG_COMPRESSION_OPTIONS).toBuffer();
  for (const fallbackQuality of [80, 72, 68, 60]) {
    if (outBuf.length < MAX_OG_ILLUSTRATION_BYTES) break;
    outBuf = await sharp(baseBuf)
      .png({ ...PNG_COMPRESSION_OPTIONS, quality: fallbackQuality })
      .toBuffer();
  }

  if (needsResize || outBuf.length < origBuf.length) {
    if (zapsat) await writeFile(filePath, outBuf);
    return { before: origBuf.length, after: outBuf.length };
  }

  return null;
}

/**
 * Ruční krok (`npm run images:compress`), ne součást `npm run build`: ztrátově přepisuje sledované
 * zdroje v `public/`, výsledek se proto commituje a kontroluje v diffu. `kontrola: true`
 * (`npm run images:kontrola`) jen spočítá, co by se zapsalo, a nic nemění (docs/gotchas.md).
 */
export async function compressImages({ rootDir = process.cwd(), silent = false, kontrola = false } = {}) {
  const zapsat = !kontrola;
  const startMs = performance.now();
  const publicDir = path.join(rootDir, 'public');
  const iconSvgPath = path.join(rootDir, 'src', 'app', 'icon.svg');
  const appleTouchIconPath = path.join(publicDir, 'apple-touch-icon.png');
  const ogIllustrationPath = path.join(publicDir, 'og', 'school-illustration.png');

  const generated = [];
  const compressed = [];
  const processedInRun = new Set();
  let skippedCount = 0;

  // a) Vygenerování chybějící public/apple-touch-icon.png (180×180) ze src/app/icon.svg
  if (!existsSync(appleTouchIconPath) && existsSync(iconSvgPath)) {
    const svgBuf = await readFile(iconSvgPath);
    const iconBuf = await sharp(svgBuf, { density: 405 })
      .resize(180, 180)
      .png(PNG_COMPRESSION_OPTIONS)
      .toBuffer();
    if (zapsat) {
      await mkdir(path.dirname(appleTouchIconPath), { recursive: true });
      await writeFile(appleTouchIconPath, iconBuf);
    }
    const rel = path.relative(rootDir, appleTouchIconPath);
    generated.push({ file: rel, bytes: iconBuf.length });
    processedInRun.add(appleTouchIconPath);
  }

  // b) Optimalizace public/og/school-illustration.png na max. 800×800
  if (existsSync(ogIllustrationPath)) {
    const ogResult = await optimizeOgIllustration(ogIllustrationPath, zapsat);
    if (ogResult) {
      const rel = path.relative(rootDir, ogIllustrationPath);
      compressed.push({ file: rel, ...ogResult });
      processedInRun.add(ogIllustrationPath);
    }
  }

  // c) Rekurzivní průchod public/ pro .png, .jpg, .jpeg, .webp (přepis pouze při úspoře >= 5 %)
  const allFiles = await walkFiles(publicDir);
  for (const filePath of allFiles) {
    if (processedInRun.has(filePath)) continue;
    const ext = path.extname(filePath).toLowerCase();
    if (!RASTER_EXTENSIONS.has(ext)) continue;

    const origBuf = await readFile(filePath);
    if (origBuf.length === 0) {
      skippedCount++;
      continue;
    }

    const outBuf = await compressRasterBuffer(origBuf, ext);
    const savedBytes = origBuf.length - outBuf.length;
    if (savedBytes >= Math.ceil(origBuf.length * MIN_SAVINGS_RATIO)) {
      if (zapsat) await writeFile(filePath, outBuf);
      const rel = path.relative(rootDir, filePath);
      compressed.push({ file: rel, before: origBuf.length, after: outBuf.length });
    } else {
      skippedCount++;
    }
  }

  const durationMs = Math.round(performance.now() - startMs);
  const writtenCount = generated.length + compressed.length;

  if (!silent) {
    for (const item of generated) {
      console.log(`[compress-images] generated ${item.file} (${item.bytes} B)`);
    }
    for (const item of compressed) {
      const pct = (((item.before - item.after) / item.before) * 100).toFixed(1);
      console.log(
        `[compress-images] compressed ${item.file}: ${item.before} B -> ${item.after} B (-${pct}%)`,
      );
    }
    if (writtenCount === 0) {
      console.log(
        `[compress-images] nothing to optimize (${skippedCount} file(s) already optimal, ${durationMs} ms)`,
      );
    } else {
      console.log(
        `[compress-images] done: ${writtenCount} written, ${skippedCount} unchanged (${durationMs} ms)`,
      );
    }
  }

  return { generated, compressed, skippedCount, writtenCount, durationMs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const kontrola = process.argv.includes('--kontrola');
  const vysledek = await compressImages({ kontrola });
  if (kontrola && vysledek.writtenCount > 0) {
    console.error(`[compress-images] kontrola: ${vysledek.writtenCount} obrázků jde zmenšit; spusťte npm run images:compress`);
    process.exitCode = 1;
  }
}
