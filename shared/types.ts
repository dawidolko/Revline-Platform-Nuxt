/*
 * The shapes of the JSON snapshots in data/, written by the jobs in
 * scripts/fetch/ and read by the site. A change here is a change of the
 * snapshot format, so scripts/check-data.ts checks every file against it.
 */

import type { Topic } from './taxonomy';

export type Lang = 'pl' | 'en';

export interface FeedStatus {
  id: string;
  ok: boolean;
  count: number;
  error?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  lead?: string;
  url: string;
  source: string;
  lang: Lang;
  published: string;
  makes: string[];
  topics: Topic[];
  launchDate?: string;
}

export interface NewsSnapshot {
  generatedAt: string;
  feeds: FeedStatus[];
  items: NewsItem[];
}

export interface RecallModel {
  make?: string;
  name: string;
  years?: number[];
}

export interface LocalText {
  product: string;
  hazard: string;
  remedy: string;
  consequence?: string;
  riskType?: string;
}

export interface Recall {
  id: string;
  source: 'eu' | 'us';
  date: string;
  makes: string[];
  brand: string;
  models: RecallModel[];
  text: Partial<Record<Lang, LocalText>>;
  level?: string;
  country?: string;
  production?: string;
  component?: string;
  units?: number;
  advisory?: ('doNotDrive' | 'parkOutside')[];
  url: string;
}

export interface RecallSnapshot {
  generatedAt: string;
  source: 'eu' | 'us';
  sourceUpdated?: string;
  lastReport?: string;
  items: Recall[];
}
