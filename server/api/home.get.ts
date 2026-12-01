/*
 * Data for the front page: the lead story and the stories next to it, the
 * ticker, three short topic lists, the newest recalls from both registries and
 * the update times every screen shows.
 */

import { EU, NEWS, US, byTopic, latestRecalls, recallMeta } from '../utils/snapshots';

export default defineEventHandler(() => {
  const dayAgo = new Date(new Date(NEWS.generatedAt).getTime() - 86_400_000).toISOString();
  const fresh = NEWS.items.filter((item) => item.published >= dayAgo);
  const lead = fresh.find((item) => item.lead && item.makes.length > 0) ?? NEWS.items[0];
  const rest = NEWS.items.filter((item) => item.id !== lead?.id);
  return {
    generatedAt: NEWS.generatedAt,
    feedsOk: NEWS.feeds.filter((feed) => feed.ok).length,
    lead: lead ?? null,
    stories: rest.slice(0, 8),
    ticker: NEWS.items
      .slice(0, 12)
      .map(({ id, title, url, source }) => ({ id, title, url, source })),
    topics: {
      ev: byTopic('ev', 5),
      motorsport: byTopic('motorsport', 5),
      launch: byTopic('launch', 5),
    },
    recalls: latestRecalls(6),
    eu: recallMeta(EU),
    us: recallMeta(US),
  };
});
