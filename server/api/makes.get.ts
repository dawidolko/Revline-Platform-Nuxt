/*
 * Every make Revline knows, with how many headlines and recalls each has in
 * the current snapshots, for the makes index.
 */

import { MAKES } from '#shared/taxonomy';
import { EU, NEWS, US } from '../utils/snapshots';

export default defineEventHandler(() => {
  const recalls = [...EU.items, ...US.items];
  return {
    generatedAt: NEWS.generatedAt,
    makes: MAKES.map((make) => ({
      slug: make.slug,
      name: make.name,
      news: NEWS.items.filter((item) => item.makes.includes(make.slug)).length,
      recalls: recalls.filter((recall) => recall.makes.includes(make.slug)).length,
    })),
  };
});
