/*
 * Data job: motoring headlines from the publisher feeds in shared/sources.ts.
 *
 *   node scripts/fetch/news.ts
 *
 * Reads each RSS or Atom feed one after another with a pause between them,
 * keeps the headline, the link, the date and, only where the publisher's terms
 * allow it, a lead of at most 200 characters. Tags every item with the makes
 * and topics it mentions and an announced premiere date when the headline gives
 * one. Items from earlier runs are kept for 14 days, so a feed that lists only
 * its last ten articles still fills the week. A feed that fails keeps its
 * previous items; the job fails only when every feed fails.
 */

import { XMLParser } from 'fast-xml-parser';
import { FEEDS, type FeedSource } from '../../shared/sources.ts';
import { findMakes, findTopics } from '../../shared/taxonomy.ts';
import type { FeedStatus, NewsItem, NewsSnapshot } from '../../shared/types.ts';
import { pause, politeFetch } from '../lib/http.ts';
import { readSnapshot, writeSnapshot } from '../lib/files.ts';
import { findLaunchDate } from '../lib/launch-date.ts';
import { cleanLead, excerpt, plainText, stableId } from '../lib/text.ts';

const KEEP_DAYS = 14;
const MAX_ITEMS = 900;
const LEAD_LENGTH = 200;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  textNodeName: '#text',
  cdataPropName: '#cdata',
  processEntities: false,
  htmlEntities: false,
});

type Node = Record<string, unknown>;

function asArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function textOf(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return textOf(value[0]);
  const node = value as Node;
  return textOf(node['#cdata'] ?? node['#text'] ?? '');
}

function linkOf(entry: Node): string {
  const link = entry.link;
  if (typeof link === 'string') return link.trim();
  for (const candidate of asArray(link as Node | string | (Node | string)[])) {
    if (typeof candidate === 'string') return candidate.trim();
    const rel = candidate['@rel'];
    if (!rel || rel === 'alternate') return String(candidate['@href'] ?? textOf(candidate)).trim();
  }
  return textOf(entry.guid).trim();
}

function cleanUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|ref$)/i.test(key)) url.searchParams.delete(key);
    }
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

export function parseFeed(xml: string, source: FeedSource, now: Date): NewsItem[] {
  const document = parser.parse(xml) as Node;
  const rss = document.rss as Node | undefined;
  const channel = (rss?.channel ?? (document['rdf:RDF'] as Node | undefined)) as Node | undefined;
  const feed = document.feed as Node | undefined;
  const entries = asArray((channel?.item ?? feed?.entry) as Node | Node[] | undefined);
  const oldest = now.getTime() - KEEP_DAYS * 86_400_000;
  const items: NewsItem[] = [];

  for (const entry of entries) {
    const title = plainText(textOf(entry.title));
    const url = cleanUrl(linkOf(entry));
    const dateText = textOf(entry.pubDate ?? entry.published ?? entry.updated ?? entry['dc:date']);
    const published = new Date(dateText);
    if (!title || !url || Number.isNaN(published.getTime())) continue;
    if (published.getTime() < oldest || published.getTime() > now.getTime() + 3_600_000) continue;

    const description = cleanLead(
      plainText(textOf(entry.description ?? entry.summary ?? entry.content)),
      title,
    );
    const context = `${title} ${description}`;
    const topics = findTopics(context);
    const item: NewsItem = {
      id: stableId(url),
      title,
      url,
      source: source.id,
      lang: source.lang,
      published: published.toISOString(),
      makes: findMakes(context),
      topics,
    };
    if (source.lead && description.length > 20) item.lead = excerpt(description, LEAD_LENGTH);
    if (topics.includes('launch') && !topics.includes('motorsport')) {
      const launchDate = findLaunchDate(title, description, published);
      if (launchDate) item.launchDate = launchDate;
    }
    items.push(item);
  }
  return items;
}

async function readFeed(source: FeedSource, now: Date): Promise<NewsItem[]> {
  const response = await politeFetch(source.feed, {
    headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  if (!/<(rss|feed|rdf:RDF)[\s>]/.test(xml)) throw new Error('not an RSS or Atom document');
  return parseFeed(xml, source, now);
}

async function main(): Promise<void> {
  const now = new Date();
  const previous = readSnapshot<NewsSnapshot>('news.json');
  const oldest = now.getTime() - KEEP_DAYS * 86_400_000;
  const known = new Set(FEEDS.map((feed) => feed.id));
  const byId = new Map<string, NewsItem>();

  for (const item of previous?.items ?? []) {
    if (known.has(item.source) && new Date(item.published).getTime() >= oldest) {
      byId.set(item.id, item);
    }
  }

  const feeds: FeedStatus[] = [];
  for (const source of FEEDS) {
    try {
      const items = await readFeed(source, now);
      for (const item of items) byId.set(item.id, item);
      feeds.push({ id: source.id, ok: true, count: items.length });
      console.log(`news: ${source.id} ${items.length} items`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      feeds.push({ id: source.id, ok: false, count: 0, error: message.slice(0, 120) });
      console.warn(`news: ${source.id} failed (${message}), keeping its previous items`);
    }
    await pause(1_000);
  }

  const seenTitles = new Set<string>();
  const items = [...byId.values()]
    .sort((a, b) => b.published.localeCompare(a.published))
    .filter((item) => {
      const key = `${item.source}:${item.title.toLowerCase().replace(/\W+/g, ' ').trim()}`;
      if (seenTitles.has(key)) return false;
      seenTitles.add(key);
      return true;
    })
    .slice(0, MAX_ITEMS);

  if (feeds.every((feed) => !feed.ok)) {
    console.error('news: every feed failed, the snapshot was not changed');
    process.exit(1);
  }

  const snapshot: NewsSnapshot = { generatedAt: now.toISOString(), feeds, items };
  writeSnapshot('news.json', snapshot);
  console.log(`news: wrote ${items.length} items from ${feeds.filter((f) => f.ok).length} feeds`);
}

if (import.meta.main) await main();
