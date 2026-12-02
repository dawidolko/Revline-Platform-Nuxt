/*
 * The twelve newest headlines for the ticker at the top of every page, once
 * for each language: the Polish list puts Polish headlines first, the English
 * list keeps the plain newest-first order.
 */

import { newsFirst } from '#shared/order';
import type { NewsItem } from '#shared/types';
import { NEWS } from '../utils/snapshots';

function pick(items: NewsItem[]) {
  return items.slice(0, 12).map(({ id, title, url, source, lang }) => ({
    id,
    title,
    url,
    source,
    lang,
  }));
}

export default defineEventHandler(() => ({
  generatedAt: NEWS.generatedAt,
  pl: pick(newsFirst(NEWS.items, 'pl')),
  en: pick(NEWS.items),
}));
