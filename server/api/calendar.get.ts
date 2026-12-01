/*
 * The launch calendar: premieres whose date or month a headline announces,
 * from today on, and the reveals and launches reported in the last two weeks.
 */

import { NEWS } from '../utils/snapshots';

export default defineEventHandler(() => {
  const today = NEWS.generatedAt.slice(0, 10);
  const thisMonth = today.slice(0, 7);
  const launches = NEWS.items.filter(
    (item) => item.topics.includes('launch') && item.makes.length > 0,
  );
  const upcoming = launches
    .filter((item) => item.launchDate && !item.topics.includes('motorsport'))
    .filter((item) =>
      item.launchDate!.length === 7 ? item.launchDate! >= thisMonth : item.launchDate! >= today,
    )
    .sort((a, b) => a.launchDate!.localeCompare(b.launchDate!));
  return {
    generatedAt: NEWS.generatedAt,
    upcoming,
    recent: launches.filter((item) => !upcoming.includes(item)).slice(0, 40),
  };
});
