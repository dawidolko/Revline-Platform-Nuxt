/*
 * The twelve newest headlines for the ticker at the top of every page.
 */

import { NEWS } from '../utils/snapshots';

export default defineEventHandler(() => ({
  generatedAt: NEWS.generatedAt,
  items: NEWS.items
    .slice(0, 12)
    .map(({ id, title, url, source, lang }) => ({ id, title, url, source, lang })),
}));
