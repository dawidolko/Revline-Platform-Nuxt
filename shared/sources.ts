/*
 * The publisher feeds Revline reads, and what it may show from each.
 *
 * Every feed was kept only after its publisher's terms were read on 2026-12-01
 * (see .docs/data-sources.md). `lead` is true only where the terms allow a short
 * quotation with a link back, or say nothing about it at all; elsewhere the site
 * shows the headline and the link alone. Feeds whose terms forbid aggregation,
 * deep links or showing headlines, and feeds blocked by robots.txt, are left out.
 */

import type { Lang } from './types';

export interface FeedSource {
  id: string;
  name: string;
  lang: Lang;
  homepage: string;
  feed: string;
  lead: boolean;
  terms: string;
}

export const FEEDS: FeedSource[] = [
  {
    id: 'auto-swiat',
    name: 'Auto Świat',
    lang: 'pl',
    homepage: 'https://www.auto-swiat.pl/',
    feed: 'https://www.auto-swiat.pl/.feed',
    lead: false,
    terms: 'https://premium.onet.pl/regulamin',
  },
  {
    id: 'interia-moto',
    name: 'Interia Motoryzacja',
    lang: 'pl',
    homepage: 'https://motoryzacja.interia.pl/',
    feed: 'https://motoryzacja.interia.pl/feed',
    lead: false,
    terms: 'https://prywatnosc.interia.pl/regulamin',
  },
  {
    id: 'wp-moto',
    name: 'WP Moto',
    lang: 'pl',
    homepage: 'https://moto.wp.pl/',
    feed: 'https://moto.wp.pl/rss.xml',
    lead: false,
    terms: 'https://holding.wp.pl/zasady',
  },
  {
    id: 'elektrowoz',
    name: 'elektrowoz.pl',
    lang: 'pl',
    homepage: 'https://elektrowoz.pl/',
    feed: 'https://elektrowoz.pl/feed/',
    lead: true,
    terms: 'https://elektrowoz.pl/',
  },
  {
    id: 'autokult',
    name: 'Autokult',
    lang: 'pl',
    homepage: 'https://autokult.pl/',
    feed: 'https://www.autokult.pl/rss.xml',
    lead: false,
    terms: 'https://holding.wp.pl/zasady',
  },
  {
    id: 'onet-moto',
    name: 'Onet Moto',
    lang: 'pl',
    homepage: 'https://moto.onet.pl/',
    feed: 'https://moto.onet.pl/.feed',
    lead: false,
    terms: 'https://premium.onet.pl/regulamin',
  },
  {
    id: 'spidersweb-autoblog',
    name: "Spider's Web Autoblog",
    lang: 'pl',
    homepage: 'https://autoblog.spidersweb.pl/',
    feed: 'https://autoblog.spidersweb.pl/feed',
    lead: false,
    terms: 'https://cdn-sw.spidersweb.pl/2024/11/regulamin.pdf',
  },
  {
    id: 'elektromobilni',
    name: 'Elektromobilni.pl',
    lang: 'pl',
    homepage: 'https://elektromobilni.pl/',
    feed: 'https://elektromobilni.pl/feed/',
    lead: false,
    terms: 'https://elektromobilni.pl/regulamin/',
  },
  {
    id: 'motocaina',
    name: 'Motocaina',
    lang: 'pl',
    homepage: 'https://www.motocaina.pl/',
    feed: 'https://www.motocaina.pl/feed',
    lead: false,
    terms: 'https://www.motocaina.pl/regulamin',
  },
  {
    id: 'francuskie',
    name: 'Francuskie.pl',
    lang: 'pl',
    homepage: 'https://francuskie.pl/',
    feed: 'https://francuskie.pl/feed',
    lead: false,
    terms: 'https://francuskie.pl/redakcja/polityka-redakcyjna-francuskie-pl/',
  },
  {
    id: 'carscoops',
    name: 'Carscoops',
    lang: 'en',
    homepage: 'https://www.carscoops.com/',
    feed: 'https://www.carscoops.com/feed/',
    lead: true,
    terms: 'https://www.static.com/terms',
  },
  {
    id: 'jalopnik',
    name: 'Jalopnik',
    lang: 'en',
    homepage: 'https://jalopnik.com/',
    feed: 'https://jalopnik.com/rss',
    lead: true,
    terms: 'https://www.static.com/terms',
  },
  {
    id: 'cleantechnica',
    name: 'CleanTechnica',
    lang: 'en',
    homepage: 'https://cleantechnica.com/',
    feed: 'https://cleantechnica.com/category/clean-transport-2/feed/',
    lead: true,
    terms: 'https://cleantechnica.com/syndicate-our-content/',
  },
  {
    id: 'electrek',
    name: 'Electrek',
    lang: 'en',
    homepage: 'https://electrek.co/',
    feed: 'https://electrek.co/feed/',
    lead: true,
    terms: 'https://electrek.co/about/',
  },
  {
    id: 'motor1',
    name: 'Motor1',
    lang: 'en',
    homepage: 'https://www.motor1.com/',
    feed: 'https://www.motor1.com/rss/news/all/',
    lead: false,
    terms: 'https://www.motor1.com/info/terms-of-use/',
  },
  {
    id: 'insideevs',
    name: 'InsideEVs',
    lang: 'en',
    homepage: 'https://insideevs.com/',
    feed: 'https://insideevs.com/rss/articles/all/',
    lead: false,
    terms: 'https://insideevs.com/info/terms-of-use/',
  },
  {
    id: 'motorsport',
    name: 'Motorsport.com',
    lang: 'en',
    homepage: 'https://www.motorsport.com/',
    feed: 'https://www.motorsport.com/rss/all/news/',
    lead: false,
    terms: 'https://www.motorsport.com/info/terms-of-use/',
  },
];

export const FEED_BY_ID: Record<string, FeedSource> = Object.fromEntries(
  FEEDS.map((feed) => [feed.id, feed]),
);

export const RECALL_SOURCES = {
  eu: {
    name: 'EU Safety Gate',
    homepage: 'https://ec.europa.eu/safety-gate-alerts/screen/webReport',
    terms: 'https://commission.europa.eu/legal-notice_en',
  },
  us: {
    name: 'NHTSA',
    homepage: 'https://www.nhtsa.gov/recalls',
    terms: 'https://www.nhtsa.gov/about-nhtsa/website-policies',
  },
} as const;
