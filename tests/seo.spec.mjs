/*
 * SEO checks on the prerendered pages in .output/public, no browser or server
 * needed: every indexable page has a unique title (50-60 characters) and
 * description (140-160 characters), a self-referencing absolute canonical,
 * hreflang pl, en and x-default that point at real pages, Open Graph tags,
 * and JSON-LD that parses, holds no script tag and follows the schema.org
 * rules checked here (breadcrumb positions, names and URLs equal to the
 * visible breadcrumb, FAQ answers equal to the visible questions, the Person
 * job title). The home pages carry WebSite, Person and FAQPage, every inner
 * page a BreadcrumbList. The sitemap lists every indexable page once with a
 * lastmod date, robots.txt names it and blocks nothing, and the Search
 * Console file is copied byte for byte. The SPA shells (200.html, 404.html)
 * and the noindex redirect pages are not indexable and are skipped.
 *
 *   npm run build && node tests/seo.spec.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { MAKES } from '../shared/taxonomy.ts';

const root = join(import.meta.dirname, '..');
const OUT = join(root, '.output/public');
const SITE = 'https://revline.dawidolko.pl';
const VERIFY = 'google3466ac2ab7db6d70.html';
const SHELLS = new Set(['200.html', '404.html', VERIFY]);
const HOME = new Set(['/', '/en/']);
const HOME_TYPES = ['WebSite', 'Person', 'FAQPage'];
const PAGES_EXPECTED = (9 + MAKES.length) * 2;
const dict = {
  pl: JSON.parse(readFileSync(join(root, 'lang/pl.json'), 'utf8')),
  en: JSON.parse(readFileSync(join(root, 'lang/en.json'), 'utf8')),
};
const problems = [];

function htmlFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) {
      return ['_nuxt', 'data', '_i18n', 'a11y'].includes(name) ? [] : htmlFiles(path);
    }
    return name.endsWith('.html') ? [path] : [];
  });
}

const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const attr = (tag, name) => decode(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '');
const tags = (html, element) =>
  [...html.matchAll(new RegExp(`<${element}\\s[^>]*>`, 'g'))].map((m) => m[0]);
const meta = (html, key, name) =>
  attr(tags(html, 'meta').find((tag) => attr(tag, key) === name) ?? '', 'content');
const links = (html, rel) => tags(html, 'link').filter((tag) => attr(tag, 'rel') === rel);
const hreflang = (html, code) =>
  attr(links(html, 'alternate').find((tag) => attr(tag, 'hreflang') === code) ?? '', 'href');

const pages = new Map();
for (const file of htmlFiles(OUT)) {
  const rel = relative(OUT, file);
  if (SHELLS.has(rel)) continue;
  const html = readFileSync(file, 'utf8');
  if (/<meta name="robots" content="noindex/.test(html)) continue;
  pages.set(`/${rel.replace(/index\.html$/, '')}`, html);
}

function visibleCrumbs(html) {
  const nav = html.match(/<nav class="crumbs[^"]*"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
  return [...nav.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => ({
    name: decode(m[1].replace(/<[^>]+>/g, '').trim()),
    path: m[1].match(/href="([^"]*)"/)?.[1] ?? null,
  }));
}

function ldItems(html, path) {
  const items = [];
  for (const block of html.matchAll(
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    if (/<\/?script/i.test(block[1])) problems.push(`${path}: a JSON-LD block holds a script tag`);
    try {
      const data = JSON.parse(block[1]);
      if (data['@context'] !== 'https://schema.org') {
        problems.push(`${path}: JSON-LD without the schema.org @context`);
      }
      items.push(...(data['@graph'] ?? [data]));
    } catch {
      problems.push(`${path}: a JSON-LD block does not parse`);
    }
  }
  return items;
}

function validate(path, lang, html, item) {
  const type = item['@type'];
  if (typeof type !== 'string') {
    problems.push(`${path}: a JSON-LD item has no @type`);
    return;
  }
  if (type === 'BreadcrumbList') {
    const list = item.itemListElement ?? [];
    list.forEach((entry, index) => {
      if (entry.position !== index + 1 || !entry.name || !entry.item?.startsWith(`${SITE}/`)) {
        problems.push(`${path}: breadcrumb item ${index + 1} is incomplete`);
      }
    });
    if (list.length < 2 || list.at(-1)?.item !== `${SITE}${path}`) {
      problems.push(`${path}: the breadcrumb does not end at the page itself`);
    }
    const shown = visibleCrumbs(html);
    const same =
      shown.length === list.length &&
      shown.every(
        (crumb, index) =>
          crumb.name === list[index].name &&
          (index === shown.length - 1 || `${SITE}${crumb.path}` === list[index].item),
      );
    if (!same) problems.push(`${path}: the visible breadcrumb differs from the BreadcrumbList`);
  }
  if (type === 'FAQPage') {
    const faq = dict[lang].home.faq;
    const visible = Object.keys(faq).filter((key) => /^q\d+$/.test(key));
    const questions = item.mainEntity ?? [];
    if (questions.length !== visible.length) {
      problems.push(
        `${path}: FAQPage has ${questions.length} questions, the page ${visible.length}`,
      );
    }
    for (const question of questions) {
      const key = visible.find((name) => faq[name] === question.name);
      if (!key || faq[key.replace('q', 'a')] !== question.acceptedAnswer?.text) {
        problems.push(`${path}: FAQ "${question.name}" does not match the visible text`);
      } else if (!decode(html).includes(question.name)) {
        problems.push(`${path}: FAQ "${question.name}" is not on the page`);
      }
    }
  }
  if (
    type === 'Person' &&
    (item.name !== 'Dawid Olko' || item.jobTitle !== 'Fullstack / AI Developer')
  ) {
    problems.push(`${path}: the Person has the wrong name or job title`);
  }
  if (
    type === 'Dataset' &&
    (!item.name || !item.description || !item.url?.startsWith(`${SITE}/`))
  ) {
    problems.push(`${path}: the Dataset misses name, description or url`);
  }
  if (
    ['WebSite', 'WebApplication', 'CollectionPage'].includes(type) &&
    !item.url?.startsWith(`${SITE}/`)
  ) {
    problems.push(`${path}: the ${type} url is not absolute`);
  }
}

const seen = { title: new Map(), description: new Map() };
check(
  pages.size === PAGES_EXPECTED,
  `${pages.size} indexable pages were found (${PAGES_EXPECTED} expected)`,
);
for (const [path, html] of pages) {
  const lang = path.startsWith('/en/') ? 'en' : 'pl';
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = meta(html, 'name', 'description');
  if (title.length < 50 || title.length > 60) {
    problems.push(`${path}: title is ${title.length} characters: ${title}`);
  }
  if (description.length < 140 || description.length > 160) {
    problems.push(`${path}: description is ${description.length} characters: ${description}`);
  }
  seen.title.set(title, [...(seen.title.get(title) ?? []), path]);
  seen.description.set(description, [...(seen.description.get(description) ?? []), path]);
  if (!new RegExp(`<html[^>]* lang="${lang}"`).test(html)) {
    problems.push(`${path}: <html lang> is not ${lang}`);
  }
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`${path}: not exactly one h1`);
  const canonicals = links(html, 'canonical').map((tag) => attr(tag, 'href'));
  if (canonicals.length !== 1 || canonicals[0] !== `${SITE}${path}`) {
    problems.push(`${path}: canonical is ${canonicals.join(', ') || 'missing'}`);
  }
  for (const code of ['pl', 'en', 'x-default']) {
    const href = hreflang(html, code);
    if (!href.startsWith(`${SITE}/`) || !pages.has(href.slice(SITE.length))) {
      problems.push(`${path}: hreflang ${code} points at ${href || 'nothing'}`);
    }
  }
  if (
    meta(html, 'property', 'og:url') !== `${SITE}${path}` ||
    !meta(html, 'property', 'og:locale')
  ) {
    problems.push(`${path}: og:url does not match the canonical or og:locale is missing`);
  }
  if (!/^https:\/\//.test(meta(html, 'property', 'og:image'))) {
    problems.push(`${path}: og:image is not an absolute https URL`);
  }
  const items = ldItems(html, path);
  items.forEach((item) => validate(path, lang, html, item));
  const types = items.map((item) => item['@type']);
  if (HOME.has(path) && !HOME_TYPES.every((type) => types.includes(type))) {
    problems.push(`${path}: the home page lacks one of ${HOME_TYPES.join(', ')}`);
  }
  if (!HOME.has(path) && !types.includes('BreadcrumbList')) {
    problems.push(`${path}: no BreadcrumbList`);
  }
}
for (const [kind, map] of Object.entries(seen)) {
  for (const [text, where] of map) {
    if (where.length > 1) problems.push(`duplicate ${kind} on ${where.join(', ')}: ${text}`);
  }
}
problems.slice(0, 25).forEach((problem) => console.log(`  - ${problem}`));
check(
  problems.length === 0,
  `every page passes the head and JSON-LD rules (${problems.length} problems)`,
);

const sitemap = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
const expected = [...pages.keys()].map((path) => `${SITE}${path}`);
check(
  listed.length === new Set(listed).size &&
    listed.length === expected.length &&
    expected.every((url) => listed.includes(url)),
  `the sitemap lists all ${expected.length} indexable pages once (${listed.length} entries)`,
);
check(
  lastmods.length === listed.length && lastmods.every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)),
  'every sitemap entry has a lastmod date',
);
const robots = readFileSync(join(OUT, 'robots.txt'), 'utf8');
check(
  robots.includes(`Sitemap: ${SITE}/sitemap.xml`) && !/Disallow:\s*\S/.test(robots),
  'robots.txt names the full sitemap URL and blocks nothing',
);
check(
  readFileSync(join(OUT, VERIFY), 'utf8') === readFileSync(join(root, 'public', VERIFY), 'utf8'),
  'the Search Console file is copied unchanged',
);

function check(condition, message) {
  console.log(`  ${condition ? 'ok  ' : 'FAIL'} ${message}`);
  if (!condition) process.exitCode = 1;
}
console.log(process.exitCode ? '\nSEO checks failed.' : '\nSEO checks passed.');
