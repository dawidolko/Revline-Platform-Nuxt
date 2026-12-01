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
  { name: 'home-full-light', path: '/', theme: 'light', width: 1440, height: 900, full: true },
  { name: 'mobile-light', path: '/', theme: 'light', width: 390, height: 844 },
  { name: 'mobile-dark', path: '/', theme: 'dark', width: 390, height: 844 },
  { name: 'garage-light', path: '/garage/', theme: 'light', width: 1440, height: 900, cars: true },
  { name: 'garage-dark', path: '/garage/', theme: 'dark', width: 1440, height: 900, cars: true },
  { name: 'garage-mobile', path: '/garage/', theme: 'dark', width: 390, height: 844, cars: true },
  { name: 'recalls-light', path: '/recalls/', theme: 'light', width: 1440, height: 900 },
  { name: 'news-dark', path: '/news/', theme: 'dark', width: 1440, height: 900 },
  { name: 'make-light', path: '/makes/bmw/', theme: 'light', width: 1440, height: 900 },
  { name: 'makes-light', path: '/makes/', theme: 'light', width: 1440, height: 900 },
];

const CARS = JSON.stringify([
  { id: 'bmw-a', make: 'bmw', model: 'M3 COMPETITION', year: 2027, service: '2026-12-15' },
  { id: 'skoda-b', make: 'skoda', model: 'Octavia', year: 2020, service: '2027-02-01' },
]);

await mkdir('docs/screenshots', { recursive: true });
const browser = await chromium.launch();
for (const shot of SHOTS) {
  const context = await browser.newContext({
    colorScheme: shot.theme,
    viewport: { width: shot.width, height: shot.height },
    reducedMotion: 'reduce',
  });
  await context.addInitScript(
    ([value, cars]) => {
      localStorage.setItem('revline.theme', value);
      if (cars) localStorage.setItem('revline.garage', cars);
    },
    [shot.theme, shot.cars ? CARS : null],
  );
  const page = await context.newPage();
  await page.goto(`${BASE}${shot.path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const buffer = await page.screenshot({ fullPage: Boolean(shot.full) });
  await sharp(buffer).webp({ quality: 82 }).toFile(`docs/screenshots/${shot.name}.webp`);
  await context.close();
}
await browser.close();
console.log(`${SHOTS.length} screenshots written to docs/screenshots/.`);
