import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { compressImages } from '../scripts/compress-images.mjs';
import {
  OG_CACHE_CONTROL,
  compressOgPngBuffer,
  createCompressedOgResponse,
} from '../src/lib/og-compress.ts';

const ROOT_DIR = process.cwd();

test('apple-touch-icon.png existuje a má rozměry 180×180 px', async () => {
  const iconPath = path.join(ROOT_DIR, 'public', 'apple-touch-icon.png');
  assert.equal(existsSync(iconPath), true, 'public/apple-touch-icon.png musí existovat');

  const meta = await sharp(iconPath).metadata();
  assert.equal(meta.format, 'png');
  assert.equal(meta.width, 180);
  assert.equal(meta.height, 180);
});

test('school-illustration.png je zmenšená na 800×800 a menší než 250 KB', async () => {
  const illusPath = path.join(ROOT_DIR, 'public', 'og', 'school-illustration.png');
  assert.equal(existsSync(illusPath), true, 'public/og/school-illustration.png musí existovat');

  const fileStat = await stat(illusPath);
  assert.ok(
    fileStat.size < 250 * 1024 && fileStat.size < 250_000,
    `očekáváno < 250 KB, nalezeno ${fileStat.size} B`,
  );

  const meta = await sharp(illusPath).metadata();
  assert.equal(meta.format, 'png');
  assert.equal(meta.width, 800);
  assert.equal(meta.height, 800);
  assert.equal(meta.isPalette, true);
});

test('obrázky v repozitáři jsou zkomprimované (kontrola bez zápisu)', async () => {
  const repoRun = await compressImages({ rootDir: ROOT_DIR, silent: true, kontrola: true });
  assert.equal(repoRun.writtenCount, 0, 'v public/ je obrázek ke zmenšení: spusťte npm run images:compress');
});

test('kontrola nic nezapíše', async () => {
  const tmpRoot = await mkdtemp(path.join(os.tmpdir(), 'gymnazium-img-kontrola-'));
  try {
    await mkdir(path.join(tmpRoot, 'public'), { recursive: true });
    const cesta = path.join(tmpRoot, 'public', 'banner.png');
    const png = await sharp({
      create: { width: 320, height: 200, channels: 4, background: { r: 0, g: 116, b: 228, alpha: 1 } },
    }).png({ compressionLevel: 0 }).toBuffer();
    await writeFile(cesta, png);
    const vysledek = await compressImages({ rootDir: tmpRoot, silent: true, kontrola: true });
    assert.equal(vysledek.writtenCount, 1);
    assert.equal(Buffer.compare(await readFile(cesta), png), 0, 'kontrola nesmí soubor přepsat');
  } finally {
    await rm(tmpRoot, { recursive: true, force: true });
  }
});

test('compressImages je idempotentní nad testovacím adresářem', async () => {
  const tmpRoot = await mkdtemp(path.join(os.tmpdir(), 'gymnazium-img-test-'));
  try {
    await mkdir(path.join(tmpRoot, 'src', 'app'), { recursive: true });
    await mkdir(path.join(tmpRoot, 'public', 'og'), { recursive: true });
    await cp(
      path.join(ROOT_DIR, 'src', 'app', 'icon.svg'),
      path.join(tmpRoot, 'src', 'app', 'icon.svg'),
    );

    // Velká 960×960 ilustrace a neoptimalizovaný 320×200 PNG bez palety
    const bigIllus = await sharp({
      create: { width: 960, height: 960, channels: 3, background: { r: 245, g: 248, b: 255 } },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    await writeFile(path.join(tmpRoot, 'public', 'og', 'school-illustration.png'), bigIllus);

    const unoptPngPath = path.join(tmpRoot, 'public', 'banner.png');
    const unoptPng = await sharp({
      create: { width: 320, height: 200, channels: 4, background: { r: 0, g: 116, b: 228, alpha: 1 } },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    await writeFile(unoptPngPath, unoptPng);

    const first = await compressImages({ rootDir: tmpRoot, silent: true });
    assert.equal(first.generated.length, 1);
    assert.equal(first.compressed.length, 2);
    assert.equal(first.writtenCount, 3);

    const bannerMeta = await sharp(unoptPngPath).metadata();
    assert.equal(bannerMeta.width, 320, 'běžný obrázek si musí zachovat šířku');
    assert.equal(bannerMeta.height, 200, 'běžný obrázek si musí zachovat výšku');

    const illusMeta = await sharp(
      path.join(tmpRoot, 'public', 'og', 'school-illustration.png'),
    ).metadata();
    assert.equal(illusMeta.width, 800);
    assert.equal(illusMeta.height, 800);

    const beforeSecond = await readFile(unoptPngPath);
    const second = await compressImages({ rootDir: tmpRoot, silent: true });
    const afterSecond = await readFile(unoptPngPath);
    assert.equal(second.writtenCount, 0, 'druhé spuštění nesmí nic přepsat');
    assert.equal(Buffer.compare(beforeSecond, afterSecond), 0);
  } finally {
    await rm(tmpRoot, { recursive: true, force: true });
  }
});

test('kompresní helper OG karet zmenší 1200×630 PNG a nastaví Cache-Control hlavičky', async () => {
  const illusBuf = await readFile(path.join(ROOT_DIR, 'public', 'og', 'school-illustration.png'));
  const rawOgPng = await sharp({
    create: { width: 1200, height: 630, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite([
      {
        input: await sharp(illusBuf).resize(400, 400, { fit: 'contain' }).toBuffer(),
        left: 744,
        top: 115,
      },
    ])
    .png({ compressionLevel: 6 })
    .toBuffer();

  const compressedBuf = await compressOgPngBuffer(rawOgPng);
  assert.ok(
    compressedBuf.length < rawOgPng.length * 0.65,
    `očekávána výrazná úspora velikosti (${rawOgPng.length} B -> ${compressedBuf.length} B)`,
  );

  const rawResponse = new Response(new Uint8Array(rawOgPng), {
    status: 200,
    headers: { 'Content-Type': 'image/png' },
  });
  const response = await createCompressedOgResponse(rawResponse);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'image/png');
  assert.equal(response.headers.get('Cache-Control'), OG_CACHE_CONTROL);

  const bodyBuf = Buffer.from(await response.arrayBuffer());
  const meta = await sharp(bodyBuf).metadata();
  assert.equal(meta.format, 'png');
  assert.equal(meta.width, 1200);
  assert.equal(meta.height, 630);
  assert.equal(meta.isPalette, true);
});
