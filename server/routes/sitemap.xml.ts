/*
 * sitemap.xml with every page in both languages and its hreflang alternates,
 * prerendered into the static output.
 */

import { MAKES } from '#shared/taxonomy';
import { SITE_URL } from '../../src/config/site';
import { NEWS } from '../utils/snapshots';

const PAGES: string[] = [
  '/',
  '/news/',
  '/recalls/',
  '/garage/',
  '/calendar/',
  '/makes/',
  '/sources/',
  '/support/',
  '/accessibility/',
  ...MAKES.map((make) => `/makes/${make.slug}/`),
];

export default defineEventHandler((event) => {
  const lastmod = NEWS.generatedAt.slice(0, 10);
  const urls = PAGES.flatMap((path) =>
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
