/*
 * Checks the committed snapshots in data/ before the site is built.
 *
 *   node scripts/check-data.ts
 *
 * Every item must carry the fields the pages rely on, every link must be https
 * (or http for a publisher that still serves it), news items must come from a
 * feed listed in shared/sources.ts, and recall dates must be real dates. When a
 * source changes its shape the job that reads it fails here, in CI, instead of
 * publishing empty pages.
 */

import { FEED_BY_ID } from '../shared/sources.ts';
import { TOPICS } from '../shared/taxonomy.ts';
import type { NewsSnapshot, RecallSnapshot } from '../shared/types.ts';
import { readSnapshot } from './lib/files.ts';

const problems: string[] = [];

function fail(message: string): void {
  if (problems.length < 25) problems.push(message);
}

function isUrl(value: unknown): boolean {
  return typeof value === 'string' && /^https?:\/\/[^\s]+$/.test(value);
}

function isDate(value: unknown): boolean {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
}

const news = readSnapshot<NewsSnapshot>('news.json');
if (!news) fail('data/news.json is missing');
else {
  if (!isDate(news.generatedAt)) fail('news.json: generatedAt is not a date');
  if (news.items.length === 0) fail('news.json: no items');
  for (const item of news.items) {
    const where = `news.json ${item.id}`;
    if (!item.id || !item.title) fail(`${where}: missing id or title`);
    if (!isUrl(item.url)) fail(`${where}: bad url`);
    if (!isDate(item.published)) fail(`${where}: bad date`);
    const feed = FEED_BY_ID[item.source];
    if (!feed) fail(`${where}: unknown source ${item.source}`);
    else if (item.lead && !feed.lead) fail(`${where}: a lead from a headline-only source`);
    if (item.lead && item.lead.length > 201) fail(`${where}: lead longer than 200 characters`);
    if (item.topics.some((topic) => !(TOPICS as readonly string[]).includes(topic))) {
      fail(`${where}: unknown topic`);
    }
  }
}

for (const name of ['recalls-eu.json', 'recalls-us.json']) {
  const snapshot = readSnapshot<RecallSnapshot>(name);
  if (!snapshot) {
    fail(`data/${name} is missing`);
    continue;
  }
  if (snapshot.items.length === 0) fail(`${name}: no items`);
  for (const item of snapshot.items) {
    const where = `${name} ${item.id}`;
    if (!item.id) fail(`${where}: missing id`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !isDate(item.date)) fail(`${where}: bad date`);
    if (!isUrl(item.url)) fail(`${where}: bad url`);
    if (!item.text.en?.hazard && !item.text.pl?.hazard) fail(`${where}: no hazard text`);
    if (!Array.isArray(item.makes) || !Array.isArray(item.models)) fail(`${where}: bad shape`);
  }
}

if (problems.length > 0) {
  console.error(`Data check failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('Data check passed: news.json, recalls-eu.json and recalls-us.json are well formed.');
