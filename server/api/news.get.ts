/*
 * The first screen of the news page. The full feed for the filters is read
 * from /data/news.json in the browser.
 */

import { NEWS } from '../utils/snapshots';

export default defineEventHandler(() => ({
  generatedAt: NEWS.generatedAt,
  total: NEWS.items.length,
  feedsOk: NEWS.feeds.filter((feed) => feed.ok).length,
  items: NEWS.items.slice(0, 40),
}));
