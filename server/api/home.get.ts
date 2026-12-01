/*
 * Data for the front page: the lead story and the stories next to it, the
 * hero figures and sparklines, the recall ticker, the makes with the most
 * recalls and headlines, three short topic lists, the next launches, the
 * state of the sources and the update times every screen shows.
 */

import { computeHomeStats } from '#shared/stats';
import { EU, NEWS, US, byTopic, latestRecalls, recallMeta } from '../utils/snapshots';

export default defineEventHandler(() => {
  const dayAgo = new Date(new Date(NEWS.generatedAt).getTime() - 86_400_000).toISOString();
  const fresh = NEWS.items.filter((item) => item.published >= dayAgo);
  const lead = fresh.find((item) => item.lead && item.makes.length > 0) ?? NEWS.items[0];
  const rest = NEWS.items.filter((item) => item.id !== lead?.id);
  const today = NEWS.generatedAt.slice(0, 10);
  const thisMonth = today.slice(0, 7);
  const upcoming = NEWS.items
    .filter(
      (item) =>
        item.topics.includes('launch') &&
        item.makes.length > 0 &&
        item.launchDate &&
        !item.topics.includes('motorsport'),
    )
    .filter((item) =>
      item.launchDate!.length === 7 ? item.launchDate! >= thisMonth : item.launchDate! >= today,
    )
    .sort((a, b) => a.launchDate!.localeCompare(b.launchDate!))
    .slice(0, 3);
  return {
    generatedAt: NEWS.generatedAt,
    feedsOk: NEWS.feeds.filter((feed) => feed.ok).length,
    feedsTotal: NEWS.feeds.length,
    feeds: NEWS.feeds.map(({ id, ok, count }) => ({ id, ok, count })),
    lead: lead ?? null,
    stories: rest.slice(0, 8),
    ticker: NEWS.items
      .slice(0, 12)
      .map(({ id, title, url, source }) => ({ id, title, url, source })),
    stats: computeHomeStats(NEWS.items, [...EU.items, ...US.items], NEWS.generatedAt),
    recallTicker: latestRecalls(10),
    upcoming,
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
