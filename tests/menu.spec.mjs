/*
 * Mobile menu: opens from the Menu button, traps focus inside the dialog,
 * closes on Escape and on navigation, and the footer's back-to-top button
 * returns to the top of the page. After a navigation the router scrolls to the
 * top by itself, smoothly. While that runs, Chromium drops a second smooth scroll
 * to the same place, so the test goes to the footer only after the router's scroll.
 * Needs a built site at TEST_BASE_URL.
 */

import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
let failures = 0;
function check(name, pass) {
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

await page.click('.menu-btn:not(.drawer-close)');
check('menu opens', await page.evaluate(() => document.querySelector('dialog.drawer').open));
for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
check(
  'focus stays inside the open menu',
  await page.evaluate(() =>
    document.querySelector('dialog.drawer').contains(document.activeElement),
  ),
);
await page.keyboard.press('Escape');
check(
  'Escape closes the menu',
  await page.evaluate(() => !document.querySelector('dialog.drawer').open),
);

await page.evaluate(() => {
  const scrollTo = window.scrollTo;
  window.routerScrolled = new Promise((resolve) => {
    window.scrollTo = (...args) => {
      window.scrollTo = scrollTo;
      window.scrollTo(...args);
      resolve();
    };
  });
});
await page.click('.menu-btn:not(.drawer-close)');
await page.click('dialog.drawer a.drawer-link >> nth=1');
await page.waitForURL('**/recalls/');
check(
  'navigation closes the menu',
  await page.evaluate(() => !document.querySelector('dialog.drawer').open),
);

await page.evaluate(() => window.routerScrolled);
await page.waitForFunction(() => window.scrollY === 0);
await page.evaluate(() =>
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
);
await page.click('.to-top');
await page.waitForFunction(() => window.scrollY === 0);
check('back to top scrolls to the top', true);

await browser.close();
if (failures) process.exit(1);
