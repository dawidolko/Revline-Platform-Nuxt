/*
 * Per-page head tags: the title, the description, the canonical address with
 * its trailing slash, hreflang links to both languages and x-default, Open
 * Graph and Twitter cards with the shared 1200x630 image, the html lang, and
 * one JSON-LD @graph with the items the page passes in plus a BreadcrumbList
 * built from the same trail as the visible breadcrumb. The graph goes through
 * serializeJsonLd, so no value can close the script element.
 */

import { serializeJsonLd } from '#shared/json-ld';
import { SITE_NAME, SITE_URL } from '~/config/site';
import type { Crumb } from './useTrail';

export interface SeoInput {
  title: string;
  description: string;
  jsonLd?: Record<string, unknown>[];
  breadcrumbs?: Crumb[];
  noindex?: boolean;
}

function breadcrumbList(trail: Crumb[] | undefined): Record<string, unknown>[] {
  if (!trail || trail.length < 2) return [];
  return [
    {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: `${SITE_URL}${crumb.path}`,
      })),
    },
  ];
}

export function useSeo(input: SeoInput | (() => SeoInput)) {
  const { locale } = useI18n();
  const switchLocalePath = useSwitchLocalePath();
  const route = useRoute();
  const read = () => (typeof input === 'function' ? input() : input);

  useHead(() => {
    const data = read();
    const plPath = withSlash(switchLocalePath('pl') || '/');
    const enPath = withSlash(switchLocalePath('en') || '/en/');
    const canonical = `${SITE_URL}${withSlash(route.path)}`;
    const fullTitle = data.title.includes(SITE_NAME) ? data.title : `${data.title} | ${SITE_NAME}`;
    const image = `${SITE_URL}/og-default.png`;
    const graph = [...(data.jsonLd ?? []), ...breadcrumbList(data.breadcrumbs)];
    return {
      title: fullTitle,
      htmlAttrs: { lang: locale.value },
      link: [
        { rel: 'canonical', href: canonical, key: 'canonical' },
        { rel: 'alternate', hreflang: 'pl', href: `${SITE_URL}${plPath}`, key: 'hl-pl' },
        { rel: 'alternate', hreflang: 'en', href: `${SITE_URL}${enPath}`, key: 'hl-en' },
        { rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}${plPath}`, key: 'hl-x' },
      ],
      meta: [
        { name: 'description', content: data.description, key: 'description' },
        ...(data.noindex ? [{ name: 'robots', content: 'noindex', key: 'robots' }] : []),
        { property: 'og:type', content: 'website', key: 'og:type' },
        { property: 'og:site_name', content: SITE_NAME, key: 'og:site_name' },
        { property: 'og:title', content: fullTitle, key: 'og:title' },
        { property: 'og:description', content: data.description, key: 'og:description' },
        { property: 'og:url', content: canonical, key: 'og:url' },
        { property: 'og:image', content: image, key: 'og:image' },
        { property: 'og:image:width', content: '1200', key: 'og:image:width' },
        { property: 'og:image:height', content: '630', key: 'og:image:height' },
        {
          property: 'og:image:alt',
          content:
            locale.value === 'pl'
              ? 'Strona główna Revline: wiadomości motoryzacyjne i wycofania z licznikami źródeł'
              : 'The home page of Revline in Polish: motoring news and recalls with counts of its sources',
          key: 'og:image:alt',
        },
        {
          property: 'og:locale',
          content: locale.value === 'en' ? 'en_GB' : 'pl_PL',
          key: 'og:locale',
        },
        {
          property: 'og:locale:alternate',
          content: locale.value === 'en' ? 'pl_PL' : 'en_GB',
          key: 'og:locale:alternate',
        },
        { name: 'twitter:card', content: 'summary_large_image', key: 'twitter:card' },
        { name: 'twitter:title', content: fullTitle, key: 'twitter:title' },
        { name: 'twitter:description', content: data.description, key: 'twitter:description' },
        { name: 'twitter:image', content: image, key: 'twitter:image' },
      ],
      script: graph.length
        ? [
            {
              type: 'application/ld+json',
              key: 'ld',
              innerHTML: serializeJsonLd({ '@context': 'https://schema.org', '@graph': graph }),
            },
          ]
        : [],
    };
  });
}
