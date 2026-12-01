/*
 * Accessibility audit: axe-core against every main page, in Polish and
 * English and in both themes, because a contrast failure can exist in one
 * theme only. Needs a built site served at TEST_BASE_URL (default
 * http://localhost:3000). Automated checks are a floor, not a certificate.
 */

import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const PAGES = [
  '/',
  '/wiadomosci/',
  '/wycofania/',
  '/garaz/',
  '/kalendarz/',
  '/marki/',
  '/marki/skoda/',
  '/zrodla/',
  '/wsparcie/',
  '/dostepnosc/',
  '/en/',
  '/en/news/',
  '/en/recalls/',
  '/en/garage/',
  '/en/calendar/',
  '/en/makes/',
  '/en/makes/skoda/',
  '/en/sources/',
  '/en/support/',
  '/en/accessibility/',
];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const browser = await chromium.launch();
let failures = 0;
for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce' });
  await context.addInitScript((value) => localStorage.setItem('revline.theme', value), theme);
  const page = await context.newPage();
  for (const path of PAGES) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
    const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    if (result.violations.length) {
      failures += 1;
      console.log(`FAIL ${theme} ${path}`);
      for (const v of result.violations) {
        console.log(
          `  ${v.id} (${v.impact}): ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(' '))
            .join(' | ')}`,
        );
      }
    } else {
      console.log(`PASS ${theme} ${path}`);
    }
  }
  await context.close();
}
await browser.close();
if (failures) process.exit(1);
