/*
 * Generates the brand assets from one SVG definition: favicons, the Apple and
 * PWA icons, the Open Graph image and the README banner. The generated files
 * are committed, so a normal build never runs this.
 *
 *   node .tools/scripts/brand-assets.mjs
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const publicDir = join(root, 'public');
const bannerDir = join(root, 'docs', 'readme');

const ASPHALT = '#16191d';
const SIGNAL = '#f5c518';
const FOG = '#eceef0';

function mark(size, padding = 0.18) {
  const p = size * padding;
  const u = (size - p * 2) / 32;
  const x = (value) => (p + value * u).toFixed(2);
  const lane = (x1, x2) =>
    `<polygon points="${x(x1)},${x(30)} ${x(x1 + 4)},${x(30)} ${x(x2 + 4)},${x(2)} ${x(x2)},${x(2)}" fill="${SIGNAL}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${size * 0.2}" fill="${ASPHALT}"/>${lane(4, 12)}${lane(14, 14)}${lane(24, 16)}</svg>`;
}

function card(width, height, withTitle) {
  const icon = mark(height * 0.42);
  const iconB64 = Buffer.from(icon).toString('base64');
  const s = height / 630;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="${ASPHALT}"/>
<rect x="0" y="${height - 28 * s}" width="${width}" height="${28 * s}" fill="${SIGNAL}"/>
<image href="data:image/svg+xml;base64,${iconB64}" x="${70 * s}" y="${80 * s}" width="${height * 0.42}" height="${height * 0.42}"/>
<text x="${70 * s}" y="${400 * s}" font-family="Barlow Condensed, Arial Narrow, Arial, sans-serif" font-weight="800" font-size="${150 * s}" fill="${FOG}" letter-spacing="-2">Revline</text>
<text x="${74 * s}" y="${470 * s}" font-family="Barlow, Arial, sans-serif" font-size="${40 * s}" fill="${SIGNAL}">${withTitle}</text>
<text x="${74 * s}" y="${530 * s}" font-family="Barlow, Arial, sans-serif" font-size="${30 * s}" fill="#a8b0b9">revline.dawidolko.pl</text>
</svg>`;
}

async function png(svg, file, size) {
  const image = sharp(Buffer.from(svg), { density: 144 });
  await (size ? image.resize(size, size) : image).png().toFile(join(publicDir, file));
}

await mkdir(publicDir, { recursive: true });
await mkdir(bannerDir, { recursive: true });
await writeFile(join(publicDir, 'favicon.svg'), mark(64, 0.1));
await png(mark(512, 0.1), 'icon-512.png', 512);
await png(mark(512, 0.1), 'icon-192.png', 192);
await png(mark(512, 0.1), 'favicon-96.png', 96);
await png(mark(512, 0.1), 'apple-touch-icon.png', 180);
const ico = await sharp(Buffer.from(mark(512, 0.1)))
  .resize(32, 32)
  .png()
  .toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header[6] = 32;
header[7] = 32;
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(ico.length, 14);
header.writeUInt32LE(22, 18);
await writeFile(join(publicDir, 'favicon.ico'), Buffer.concat([header, ico]));
const og = card(1200, 630, 'Motoring news, recalls and your garage');
await sharp(Buffer.from(og), { density: 144 })
  .resize(1200, 630)
  .png({ compressionLevel: 9 })
  .toFile(join(publicDir, 'og-default.png'));
await sharp(Buffer.from(og), { density: 144 })
  .resize(1200, 630)
  .webp({ quality: 88 })
  .toFile(join(bannerDir, 'banner.webp'));
console.log('Brand assets written to public/ and docs/readme/.');
