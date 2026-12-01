/*
 * Crawl of the built site: starts from the sitemap, follows every internal link
 * and checks that none returns 404, that every old Polish path (the redirect
 * table in shared/redirects.ts) answers with a page that refreshes to the right
 * new address and carries noindex, and that hreflang alternates are reciprocal.
 * Needs a built site served at TEST_BASE_URL.
 */

import { REDIRECTS } from '../shared/redirects.ts';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const SITE = 'https://revline.dawidolko.pl';
const problems = [];

async function get(path) {
  const response = await fetch(`${BASE}${path}`, { redirect: 'manual' });
  return { status: response.status, body: await response.text() };
}

const sitemap = (await get('/sitemap.xml')).body;
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
const seen = new Set();
const queue = [...pages];
const alternates = new Map();

while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);
  const { status, body } = await get(path);
  if (status !== 200) {
    problems.push(`${status} ${path}`);
    continue;
  }
  if (!body.includes('<html')) continue;
  const links = {};
  for (const m of body.matchAll(/<link[^>]+rel="alternate"[^>]*>/g)) {
    const hreflang = m[0].match(/hreflang="([^"]+)"/)?.[1];
    const href = m[0].match(/href="([^"]+)"/)?.[1];
    if (hreflang && href) links[hreflang] = href.replace(SITE, '');
  }
  alternates.set(path, links);
  for (const m of body.matchAll(/<a [^>]*href="(\/[^"#?]*)[^"]*"/g)) {
    const target = m[1];
    if (/\.[a-z0-9]+$/i.test(target) || target.startsWith('/_nuxt/')) continue;
    if (!seen.has(target)) queue.push(target);
  }
}

for (const [path, links] of alternates) {
  for (const lang of ['pl', 'en']) {
    const other = links[lang];
    if (!other) {
      problems.push(`no hreflang ${lang} on ${path}`);
      continue;
    }
    const back = alternates.get(other);
    if (!back) continue;
    const here = path.startsWith('/en/') || path === '/en' ? 'en' : 'pl';
    if (back[here] !== path)
      problems.push(`hreflang ${here} on ${other} is ${back[here]}, not ${path}`);
  }
}

for (const [from, to] of REDIRECTS) {
  const { status, body } = await get(from);
  if (status !== 200) problems.push(`old path ${from} answers ${status}`);
  else if (
    !body.includes(`url=${to}`) ||
    !body.includes('noindex') ||
    !body.includes(`${SITE}${to}`)
  )
    problems.push(`old path ${from} does not point to ${to}`);
  if ((await get(to)).status !== 200) problems.push(`new path ${to} answers 404`);
  if (sitemap.includes(`${SITE}${from}`)) problems.push(`old path ${from} is in the sitemap`);
}

console.log(`Crawled ${seen.size} pages, checked ${REDIRECTS.length} redirects.`);
if (problems.length) {
  console.log(problems.slice(0, 30).join('\n'));
  process.exit(1);
}
console.log('No broken internal links, redirects correct, hreflang reciprocal.');
