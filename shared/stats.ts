/*
 * The numbers behind the front page widgets, computed from the committed
 * snapshots and nothing else: counts of headlines and recalls in rolling
 * windows that end at the snapshot time, the series drawn as sparklines, the
 * makes with the most recalls and the makes with the most headlines (ten, for the slider). Pure
 * functions, so the unit tests can run them on small fixtures.
 */

import type { NewsItem, Recall } from './types';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export interface Comparison {
  now: number;
  before: number;
}

export interface HomeStats {
  news: { last24h: number; perDay: number[]; compare: Comparison };
  recalls: {
    last30d: number;
    perWeek: number[];
    compare: Comparison;
    eu30d: number;
    us30d: number;
  };
  topRecallMakes: { slug: string; count: number }[];
  topNewsMakes: { slug: string; count: number; items: NewsItem[] }[];
}

function countIn<T>(items: T[], at: (item: T) => number, from: number, to: number): number {
  return items.filter((item) => {
    const time = at(item);
    return time > from && time <= to;
  }).length;
}

export function windowSeries<T>(
  items: T[],
  at: (item: T) => number,
  end: number,
  size: number,
  steps: number,
): number[] {
  return Array.from({ length: steps }, (_, index) => {
    const to = end - (steps - 1 - index) * size;
    return countIn(items, at, to - size, to);
  });
}

function rank(counts: Map<string, number>, limit: number): { slug: string; count: number }[] {
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([slug, count]) => ({ slug, count }));
}

function recallTime(recall: Recall): number {
  return Date.parse(`${recall.date}T23:59:59Z`);
}

export function computeHomeStats(
  news: NewsItem[],
  recalls: Recall[],
  generatedAt: string,
): HomeStats {
  const end = Date.parse(generatedAt);
  const newsAt = (item: NewsItem) => Date.parse(item.published);
  const perDay = windowSeries(news, newsAt, end, DAY, 14);
  const perWeek = windowSeries(recalls, recallTime, end, 7 * DAY, 8);

  const recallCounts = new Map<string, number>();
  for (const recall of recalls) {
    if (recallTime(recall) <= end - 90 * DAY || recallTime(recall) > end) continue;
    for (const slug of new Set(recall.makes)) {
      recallCounts.set(slug, (recallCounts.get(slug) ?? 0) + 1);
    }
  }

  const newsByMake = new Map<string, NewsItem[]>();
  for (const item of news) {
    for (const slug of new Set(item.makes)) {
      newsByMake.set(slug, [...(newsByMake.get(slug) ?? []), item]);
    }
  }
  const topNewsMakes = [...newsByMake]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([slug, items]) => ({ slug, count: items.length, items: items.slice(0, 2) }));

  const in30 = recalls.filter((r) => recallTime(r) > end - 30 * DAY && recallTime(r) <= end);
  return {
    news: {
      last24h: perDay[13] ?? 0,
      perDay,
      compare: {
        now: perDay[13] ?? 0,
        before: countIn(news, newsAt, end - 8 * DAY, end - 7 * DAY),
      },
    },
    recalls: {
      last30d: in30.length,
      perWeek,
      compare: { now: perWeek[7] ?? 0, before: perWeek[6] ?? 0 },
      eu30d: in30.filter((r) => r.source === 'eu').length,
      us30d: in30.filter((r) => r.source === 'us').length,
    },
    topRecallMakes: rank(recallCounts, 5),
    topNewsMakes,
  };
}
