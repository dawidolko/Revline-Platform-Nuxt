/*
 * Inner pages: pagination keeps its state in the address and marks the current
 * page, and the "On this page" list jumps to a section, marks it with
 * aria-current="location" and updates the hash. Needs a built site at
 * TEST_BASE_URL.
 */

import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
let failures = 0;
function check(name, pass) {
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`);
}

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();

await page.goto(`${BASE}/news/`, { waitUntil: 'networkidle' });
await page.click('.pager-btn:has-text("Następna")');
await page.waitForURL('**page=2**');
check('next page puts ?page=2 in the address', page.url().includes('page=2'));
check(
  'the current page is marked',
  (await page.locator('.pager-number[aria-current="page"]').innerText()) === '2',
);
await page.goto(`${BASE}/news/?page=2&size=10`, { waitUntil: 'networkidle' });
check(
  'page and size are read from the address',
  (await page.locator('.pager-info').innerText()).includes('11'),
);

await page.goto(`${BASE}/sources/`, { waitUntil: 'networkidle' });
await page.click('.toc-desktop a:has-text("Autorzy zdjęć")');
await page.waitForTimeout(900);
check('section link updates the hash', page.url().endsWith('#images'));
check(
  'the section is marked aria-current=location',
  (await page.locator('.toc-desktop a[aria-current="location"]').count()) === 1,
);

await browser.close();
if (failures) process.exit(1);
