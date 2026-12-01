/*
 * The first screen of the recalls page: the newest alerts from each registry
 * and the snapshot times. The filters load the full files from /data/.
 */

import { EU, US, latestRecalls, recallMeta } from '../utils/snapshots';

export default defineEventHandler(() => ({
  eu: recallMeta(EU),
  us: recallMeta(US),
  items: latestRecalls(24),
}));
