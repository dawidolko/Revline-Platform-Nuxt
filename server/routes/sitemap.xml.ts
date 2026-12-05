/*
 * sitemap.xml with every page in both languages and its hreflang alternates,
 * prerendered into the static output. Each page's lastmod is the date of the
 * data it shows: the news snapshot for the feed, makes and calendar pages, the
 * newer recall snapshot for the recalls and garage pages, the newest of all
 * three for the sources page, and the last commit of the page file for the
 * support and accessibility pages (the news date if git is not available).
 */

import { execFileSync } from 'node:child_process';
import { MAKES } from '#shared/taxonomy';
import { SITE_URL } from '../../src/config/site';
import { EU, NEWS, US } from '../utils/snapshots';

const day = (value: string) => value.slice(0, 10);
const newest = (...dates: string[]) => dates.map(day).sort().at(-1) ?? '';

function committed(file: string, fallback: string): string {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {
      encoding: 'utf8',
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : fallback;
  } catch {
    return fallback;
  }
}

export default defineEventHandler((event) => {
  const news = day(NEWS.generatedAt);
  const recalls = newest(EU.generatedAt, US.generatedAt);
  const pages: [string, string][] = [
    ['/', newest(news, recalls)],
    ['/news/', news],
    ['/recalls/', recalls],
    ['/garage/', recalls],
    ['/calendar/', news],
    ['/makes/', newest(news, recalls)],
    ['/sources/', newest(news, recalls)],
    ['/support/', committed('src/pages/support.vue', news)],
    ['/accessibility/', committed('src/pages/accessibility.vue', news)],
    ...MAKES.map((make): [string, string] => [`/makes/${make.slug}/`, newest(news, recalls)]),
  ];
  const urls = pages.flatMap(([path, lastmod]) =>
    [path, `/en${path}`].map(
      (loc) => `  <url>
    <loc>${SITE_URL}${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="pl" href="${SITE_URL}${path}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}/en${path}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${path}"/>
  </url>`,
    ),
  );
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
});
