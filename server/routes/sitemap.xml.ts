/*
 * sitemap.xml with every page in both languages and its hreflang alternates,
 * prerendered into the static output.
 */

import { MAKES } from '#shared/taxonomy';
import { SITE_URL } from '../../src/config/site';
import { NEWS } from '../utils/snapshots';

const PAGES: [string, string][] = [
  ['/', '/en/'],
  ['/wiadomosci/', '/en/news/'],
  ['/wycofania/', '/en/recalls/'],
  ['/garaz/', '/en/garage/'],
  ['/kalendarz/', '/en/calendar/'],
  ['/marki/', '/en/makes/'],
  ['/zrodla/', '/en/sources/'],
  ['/wsparcie/', '/en/support/'],
  ['/dostepnosc/', '/en/accessibility/'],
  ...MAKES.map((make): [string, string] => [`/marki/${make.slug}/`, `/en/makes/${make.slug}/`]),
];

export default defineEventHandler((event) => {
  const lastmod = NEWS.generatedAt.slice(0, 10);
  const urls = PAGES.flatMap(([pl, en]) =>
    [pl, en].map(
      (path) => `  <url>
    <loc>${SITE_URL}${path}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="pl" href="${SITE_URL}${pl}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${pl}"/>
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
