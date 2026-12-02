/*
 * The committed snapshots, loaded once into the prerender server, and the
 * small views of them that the pages ask for. Only slices travel into a page's
 * payload; the browser fetches the full files from /data/ when it filters.
 */

import news from '../../data/news.json';
import recallsEu from '../../data/recalls-eu.json';
import recallsUs from '../../data/recalls-us.json';
import { newsFirst } from '#shared/order';
import type { NewsItem, NewsSnapshot, Recall, RecallSnapshot } from '#shared/types';

export const NEWS = news as NewsSnapshot;
export const EU = recallsEu as RecallSnapshot;
export const US = recallsUs as RecallSnapshot;

export function latestRecalls(limit: number, filter: (recall: Recall) => boolean = () => true) {
  return [...EU.items, ...US.items]
    .filter(filter)
    .sort((a, b) => b.date.localeCompare(a.date) || a.source.localeCompare(b.source))
    .slice(0, limit);
}

export function recallMeta(snapshot: RecallSnapshot) {
  return {
    generatedAt: snapshot.generatedAt,
    sourceUpdated: snapshot.sourceUpdated ?? null,
    lastReport: snapshot.lastReport ?? null,
    total: snapshot.items.length,
  };
}

export function byTopic(
  topic: NewsItem['topics'][number],
  limit: number,
  lang: string,
): NewsItem[] {
  return newsFirst(NEWS.items, lang)
    .filter((item) => item.topics.includes(topic))
    .slice(0, limit);
}
