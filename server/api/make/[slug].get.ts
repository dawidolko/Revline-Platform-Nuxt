/*
 * One make's page: its headlines and its recalls from both registries, in
 * the reader's language order (`?lang=pl` puts Polish items first), and the
 * ten other makes with the most headlines for the slider at the end.
 */

import { newsFirst, recallsFirst } from '#shared/order';
import { MAKES, MAKE_BY_SLUG } from '#shared/taxonomy';
import { EU, NEWS, US, latestRecalls, recallMeta } from '../../utils/snapshots';

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug') ?? '';
  const make = MAKE_BY_SLUG[slug];
  if (!make) throw createError({ statusCode: 404, statusMessage: 'Unknown make' });
  const lang = String(getQuery(event).lang ?? 'pl');
  const news = newsFirst(
    NEWS.items.filter((item) => item.makes.includes(slug)),
    lang,
  );
  const recalls = recallsFirst(
    latestRecalls(Infinity, (recall) => recall.makes.includes(slug)),
    lang,
  );
  const related = MAKES.filter((other) => other.slug !== slug)
    .map((other) => ({
      slug: other.slug,
      name: other.name,
      news: NEWS.items.filter((item) => item.makes.includes(other.slug)).length,
    }))
    .filter((other) => other.news > 0)
    .sort((a, b) => b.news - a.news || a.name.localeCompare(b.name))
    .slice(0, 10);
  return {
    make: { slug: make.slug, name: make.name },
    related,
    generatedAt: NEWS.generatedAt,
    newsTotal: news.length,
    news: news.slice(0, 24),
    recallsTotal: recalls.length,
    recalls: recalls.slice(0, 20),
    eu: recallMeta(EU),
    us: recallMeta(US),
  };
});
