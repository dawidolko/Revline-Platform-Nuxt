/*
 * Layout check: at six widths and in both themes no page scrolls
 * horizontally and no absolutely or fixed positioned element sits outside the
 * viewport. Needs a built site served at TEST_BASE_URL.
 */

import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const WIDTHS = [320, 360, 390, 768, 1024, 1440];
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
];

const browser = await chromium.launch();
let failures = 0;
for (const theme of ['light', 'dark']) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({
      colorScheme: theme,
      viewport: { width, height: 800 },
    });
    await context.addInitScript((value) => localStorage.setItem('revline.theme', value), theme);
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
      const problems = await page.evaluate(() => {
        const out = [];
        const w = window.innerWidth;
        if (document.documentElement.scrollWidth > w)
          out.push(`scrollWidth ${document.documentElement.scrollWidth} > ${w}`);
        for (const el of document.querySelectorAll('*')) {
          const position = getComputedStyle(el).position;
          if (position !== 'absolute' && position !== 'fixed') continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          let clipped = false;
          for (let up = el.parentElement; up; up = up.parentElement) {
            const overflow = getComputedStyle(up).overflowX;
            if (overflow === 'auto' || overflow === 'scroll' || overflow === 'hidden')
              clipped = true;
          }
          if (clipped) continue;
          if (r.left < -1 || r.right > w + 1)
            out.push(
              `${el.tagName.toLowerCase()}.${el.className} [${Math.round(r.left)},${Math.round(r.right)}]`,
            );
        }
        return out;
      });
      if (problems.length) {
        failures += 1;
        console.log(`FAIL ${theme} ${width} ${path}: ${problems.slice(0, 4).join('; ')}`);
      }
    }
    await context.close();
  }
}
await browser.close();
console.log(
  failures ? `${failures} failing combinations` : 'No overflow at any width in either theme.',
);
if (failures) process.exit(1);
