/*
 * The state of every source for the sources page: each feed's last result and
 * item count, and the update times of both recall registries.
 */

import { EU, NEWS, US, recallMeta } from '../utils/snapshots';

export default defineEventHandler(() => ({
  generatedAt: NEWS.generatedAt,
  feeds: NEWS.feeds.map((feed) => ({
    ...feed,
    items: NEWS.items.filter((item) => item.source === feed.id).length,
  })),
  eu: recallMeta(EU),
  us: recallMeta(US),
}));
