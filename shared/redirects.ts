/*
 * The one redirect table: the Polish paths the site used before it moved to
 * English slugs, each with the page that replaced it. The build turns every
 * entry into a small static page (see .tools/scripts/add-redirects.mjs), so
 * old links and bookmarks keep working. The redirect pages are not in the
 * sitemap.
 */

import { MAKES } from './taxonomy.ts';

const PAGES: [string, string][] = [
  ['/wiadomosci/', '/news/'],
  ['/wycofania/', '/recalls/'],
  ['/garaz/', '/garage/'],
  ['/kalendarz/', '/calendar/'],
  ['/marki/', '/makes/'],
  ['/zrodla/', '/sources/'],
  ['/wsparcie/', '/support/'],
  ['/dostepnosc/', '/accessibility/'],
];

export const REDIRECTS: [string, string][] = [
  ...PAGES,
  ...MAKES.map((make): [string, string] => [`/marki/${make.slug}/`, `/makes/${make.slug}/`]),
];
