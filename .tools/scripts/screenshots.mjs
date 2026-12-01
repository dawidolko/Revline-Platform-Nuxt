/*
 * Takes the README screenshots from the built site with Playwright: desktop
 * and mobile, light and dark. Serve the build first and pass its address:
 *
 *   TEST_BASE_URL=http://localhost:3055 node .tools/scripts/screenshots.mjs
 */

import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const SHOTS = [
  { name: 'home-light', path: '/', theme: 'light', width: 1440, height: 900 },
  { name: 'home-dark', path: '/', theme: 'dark', width: 1440, height: 900 },
  { name: 'recalls-light', path: '/en/recalls/', theme: 'light', width: 1440, height: 900 },
  { name: 'garage-dark', path: '/en/garage/', theme: 'dark', width: 1440, height: 900 },
  { name: 'mobile-light', path: '/', theme: 'light', width: 390, height: 844 },
  { name: 'mobile-dark', path: '/en/news/', theme: 'dark', width: 390, height: 844 },
];

await mkdir('docs/screenshots', { recursive: true });
const browser = await chromium.launch();
for (const shot of SHOTS) {
  const context = await browser.newContext({
    colorScheme: shot.theme,
    viewport: { width: shot.width, height: shot.height },
    reducedMotion: 'reduce',
  });
  await context.addInitScript((value) => localStorage.setItem('revline.theme', value), shot.theme);
  const page = await context.newPage();
  await page.goto(`${BASE}${shot.path}`, { waitUntil: 'networkidle' });
  const buffer = await page.screenshot();
  await sharp(buffer).webp({ quality: 82 }).toFile(`docs/screenshots/${shot.name}.webp`);
  await context.close();
}
await browser.close();
console.log(`${SHOTS.length} screenshots written to docs/screenshots/.`);
