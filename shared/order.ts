/*
 * Reader's language first. On the Polish version Polish headlines and recalls
 * with a Polish text come before English-only ones, each group keeping its own
 * newest-first order; the English version keeps the plain newest-first order.
 * Pure functions, shared by the prerender server and the browser filters.
 */

import type { Lang, NewsItem, Recall } from './types';

export function readerLang(locale: string): Lang {
  return locale === 'en' ? 'en' : 'pl';
}

export function readerFirst<T>(items: T[], locale: string, langOf: (item: T) => Lang): T[] {
  if (readerLang(locale) !== 'pl') return items;
  return [
    ...items.filter((item) => langOf(item) === 'pl'),
    ...items.filter((item) => langOf(item) !== 'pl'),
  ];
}

export function recallLang(recall: Recall): Lang {
  return recall.text.pl?.hazard ? 'pl' : 'en';
}

export function newsFirst(items: NewsItem[], locale: string): NewsItem[] {
  return readerFirst(items, locale, (item) => item.lang);
}

export function recallsFirst(items: Recall[], locale: string): Recall[] {
  return readerFirst(items, locale, recallLang);
}
