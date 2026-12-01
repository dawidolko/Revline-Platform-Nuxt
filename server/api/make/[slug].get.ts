/*
 * One make's page: its headlines and its recalls from both registries.
 */

import { MAKE_BY_SLUG } from '#shared/taxonomy';
import { EU, NEWS, US, latestRecalls, recallMeta } from '../../utils/snapshots';

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug') ?? '';
  const make = MAKE_BY_SLUG[slug];
  if (!make) throw createError({ statusCode: 404, statusMessage: 'Unknown make' });
  const news = NEWS.items.filter((item) => item.makes.includes(slug));
  const recalls = latestRecalls(Infinity, (recall) => recall.makes.includes(slug));
  return {
    make: { slug: make.slug, name: make.name },
    generatedAt: NEWS.generatedAt,
    newsTotal: news.length,
    news: news.slice(0, 24),
    recallsTotal: recalls.length,
    recalls: recalls.slice(0, 20),
    eu: recallMeta(EU),
    us: recallMeta(US),
  };
});
