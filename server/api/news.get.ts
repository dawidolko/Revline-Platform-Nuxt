/*
 * The first screen of the news page, in the reader's language order
 * (`?lang=pl` puts Polish headlines first): the newest headlines, and for the
 * topic slider each topic's count with its three newest headlines. The full
 * feed for the filters is read from /data/news.json in the browser.
 */

import { newsFirst } from '#shared/order';
import { TOPICS } from '#shared/taxonomy';
import { NEWS } from '../utils/snapshots';

export default defineEventHandler((event) => {
  const ordered = newsFirst(NEWS.items, String(getQuery(event).lang ?? 'pl'));
  return {
    generatedAt: NEWS.generatedAt,
    total: NEWS.items.length,
    totalPl: NEWS.items.filter((item) => item.lang === 'pl').length,
    feedsOk: NEWS.feeds.filter((feed) => feed.ok).length,
    topics: TOPICS.map((topic) => {
      const items = ordered.filter((item) => item.topics.includes(topic));
      return { topic, count: items.length, items: items.slice(0, 3) };
    }).filter((entry) => entry.count > 0),
    items: ordered.slice(0, 40),
  };
});
