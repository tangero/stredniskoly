import sharp from 'sharp';

export const OG_CACHE_CONTROL =
  'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000';

export async function compressOgPngBuffer(rawBuf: Buffer): Promise<Buffer> {
  return sharp(rawBuf)
    .png({ palette: true, quality: 95, compressionLevel: 9, effort: 10 })
    .toBuffer();
}

export async function createCompressedOgResponse(raw: Response): Promise<Response> {
  const rawBuf = Buffer.from(await raw.arrayBuffer());
  const compressed = await compressOgPngBuffer(rawBuf);
  return new Response(new Uint8Array(compressed), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': OG_CACHE_CONTROL,
    },
  });
}
