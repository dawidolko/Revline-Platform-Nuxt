/*
 * Theme persistence: the system preference is followed without a stored
 * choice, an explicit choice wins over it, and the choice survives the
 * language switch. Needs a built site served at TEST_BASE_URL.
 */

import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
let failures = 0;
function check(name, pass, detail = '') {
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` - ${detail}` : ''}`);
}

const browser = await chromium.launch();

for (const scheme of ['dark', 'light']) {
  const context = await browser.newContext({ colorScheme: scheme });
  const page = await context.newPage();
  await page.goto(`${BASE}/`);
  const theme = await page.getAttribute('html', 'data-theme');
  check(`${scheme} system preference is followed`, theme === scheme, theme ?? 'none');
  await context.close();
}

{
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.click('header button.icon-btn[aria-pressed]');
  const toggled = await page.getAttribute('html', 'data-theme');
  check('toggle switches dark to light', toggled === 'light', toggled ?? 'none');
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  const kept = await page.getAttribute('html', 'data-theme');
  check(
    'explicit light survives the language switch on a dark system',
    kept === 'light',
    kept ?? 'none',
  );
  await context.close();
}

await browser.close();
if (failures) process.exit(1);
