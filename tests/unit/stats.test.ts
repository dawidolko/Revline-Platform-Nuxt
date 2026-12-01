/*
 * Unit tests of the front page figures: rolling windows end at the snapshot
 * time, the recall windows count by report date and the rankings are stable.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeHomeStats, windowSeries } from '../../shared/stats.ts';
import type { NewsItem, Recall } from '../../shared/types.ts';

const NOW = '2026-12-01T12:00:00.000Z';

function news(id: string, published: string, makes: string[] = []): NewsItem {
  return {
    id,
    title: id,
    url: 'https://example.com/',
    source: 'x',
    lang: 'en',
    published,
    makes,
    topics: [],
  };
}

function recall(id: string, date: string, make: string, source: 'eu' | 'us' = 'eu'): Recall {
  return {
    id,
    source,
    date,
    makes: [make],
    brand: make,
    models: [],
    text: {},
    url: 'https://example.com/',
  };
}

test('windowSeries counts each rolling window, oldest first', () => {
  const end = Date.parse(NOW);
  const items = [end - 1000, end - 25 * 3_600_000, end - 26 * 3_600_000];
  assert.deepEqual(
    windowSeries(items, (value) => value, end, 86_400_000, 3),
    [0, 2, 1],
  );
});

test('news counts compare the last 24 hours with the same window a week ago', () => {
  const stats = computeHomeStats(
    [
      news('a', '2026-12-01T10:00:00Z'),
      news('b', '2026-12-01T01:00:00Z'),
      news('c', '2026-11-24T06:00:00Z'),
    ],
    [],
    NOW,
  );
  assert.equal(stats.news.last24h, 2);
  assert.equal(stats.news.compare.before, 1);
  assert.equal(stats.news.perDay.length, 14);
});

test('recalls are counted by report date and ranked by make', () => {
  const stats = computeHomeStats(
    [],
    [
      recall('1', '2026-11-30', 'bmw'),
      recall('2', '2026-11-29', 'bmw', 'us'),
      recall('3', '2026-11-20', 'audi'),
      recall('4', '2026-06-01', 'fiat'),
    ],
    NOW,
  );
  assert.equal(stats.recalls.last30d, 3);
  assert.equal(stats.recalls.eu30d, 2);
  assert.equal(stats.recalls.us30d, 1);
  assert.deepEqual(stats.topRecallMakes, [
    { slug: 'bmw', count: 2 },
    { slug: 'audi', count: 1 },
  ]);
  assert.equal(stats.recalls.perWeek.length, 8);
});

test('news by make lists the two newest headlines of the busiest makes first', () => {
  const stats = computeHomeStats(
    [
      news('a', '2026-12-01T10:00:00Z', ['bmw']),
      news('b', '2026-12-01T09:00:00Z', ['bmw']),
      news('c', '2026-12-01T08:00:00Z', ['bmw']),
      news('d', '2026-12-01T07:00:00Z', ['audi']),
    ],
    [],
    NOW,
  );
  assert.equal(stats.topNewsMakes[0]?.slug, 'bmw');
  assert.equal(stats.topNewsMakes[0]?.count, 3);
  assert.deepEqual(
    stats.topNewsMakes[0]?.items.map((item) => item.id),
    ['a', 'b'],
  );
});
