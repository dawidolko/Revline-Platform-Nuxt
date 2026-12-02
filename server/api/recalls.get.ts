/*
 * The first screen of the recalls page: the newest alerts in the reader's
 * language order (`?lang=pl` puts alerts with a Polish text first), the makes
 * with the most recalls in the snapshots for the slider, and the snapshot
 * times. The filters load the full files from /data/.
 */

import { recallsFirst } from '#shared/order';
import { MAKE_BY_SLUG } from '#shared/taxonomy';
import { EU, US, latestRecalls, recallMeta } from '../utils/snapshots';

function topMakes(limit: number) {
  const counts = new Map<string, { eu: number; us: number }>();
  for (const recall of [...EU.items, ...US.items]) {
    for (const slug of new Set(recall.makes)) {
      const entry = counts.get(slug) ?? { eu: 0, us: 0 };
      entry[recall.source] += 1;
      counts.set(slug, entry);
    }
  }
  return [...counts]
    .filter(([slug]) => MAKE_BY_SLUG[slug])
    .sort((a, b) => b[1].eu + b[1].us - (a[1].eu + a[1].us) || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([slug, count]) => ({ slug, name: MAKE_BY_SLUG[slug]!.name, ...count }));
}

export default defineEventHandler((event) => ({
  eu: recallMeta(EU),
  us: recallMeta(US),
  topMakes: topMakes(12),
  items: recallsFirst(latestRecalls(Infinity), String(getQuery(event).lang ?? 'pl')).slice(0, 24),
}));
