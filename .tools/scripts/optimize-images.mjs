/*
 * Builds the responsive photo set in public/img/ from the licensed originals:
 * for each source JPEG four widths (480, 720, 960 and 1600 px) in AVIF and WebP, plus one
 * 960 px JPEG as the fallback. The originals are not kept in the repository; their source pages and
 * licences are listed in public/credits.json. Pass the folder holding them:
 *
 *   node .tools/scripts/optimize-images.mjs /path/to/originals
 */

import { mkdir, readdir } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import sharp from 'sharp';

const source = resolve(process.argv[2] ?? '');
const target = resolve('public/img');
const WIDTHS = [480, 720, 960, 1600];

await mkdir(target, { recursive: true });
for (const file of await readdir(source)) {
  if (!/\.jpe?g$/i.test(file)) continue;
  const name = basename(file, extname(file));
  for (const width of WIDTHS) {
    const image = sharp(join(source, file)).resize({ width, withoutEnlargement: true });
    await image
      .clone()
      .avif({ quality: 36, effort: 6 })
      .toFile(join(target, `${name}-${width}.avif`));
    await image
      .clone()
      .webp({ quality: 66 })
      .toFile(join(target, `${name}-${width}.webp`));
  }
  await sharp(join(source, file))
    .resize({ width: 960, withoutEnlargement: true })
    .jpeg({ quality: 72, mozjpeg: true })
    .toFile(join(target, `${name}.jpg`));
  const meta = await sharp(join(source, file)).metadata();
  console.log(`${name}: source ${meta.width}x${meta.height}`);
}
