/*
 * Data job: motor vehicle alerts from the EU Safety Gate weekly reports.
 *
 *   node scripts/fetch/safety-gate.ts
 *
 * The European Commission publishes a report of new Safety Gate alerts every
 * Friday as XML, in English and in Polish. The job reads the list of reports,
 * downloads only the reports it has not seen yet (the first run goes back two
 * years), keeps the alerts in the "Motor vehicles" category and stores each with
 * its English and Polish text: product, hazard, measures taken, risk level and
 * the notifying country. Pictures are not copied; every alert links to its page
 * on the Safety Gate portal. Reuse follows the Commission's reuse policy
 * (Decision 2011/833/EU) with the source named on every screen.
 */

import { XMLParser } from 'fast-xml-parser';
import { EU_RECALL_HOSTS, SAFETY_GATE_FALLBACK, safeHref } from '../../shared/safe-url.ts';
import { makeFromRegistryName } from '../../shared/taxonomy.ts';
import type { LocalText, Recall, RecallSnapshot } from '../../shared/types.ts';
import { pause, politeFetch } from '../lib/http.ts';
import { readSnapshot, writeSnapshot } from '../lib/files.ts';
import { plainText } from '../lib/text.ts';

const LIST_URL = 'https://ec.europa.eu/safety-gate-alerts/api/download/weeklyReport/list/xml/en';
const FIRST_RUN_WEEKS = 104;
const KEEP_DAYS = 3 * 365;
const CATEGORY = 'Motor vehicles';

const parser = new XMLParser({
  ignoreAttributes: true,
  cdataPropName: '#cdata',
  parseTagValue: false,
  isArray: (name) => ['weeklyReport', 'notifications', 'picture'].includes(name),
});

type Node = Record<string, unknown>;

interface ReportRef {
  reference: string;
  date: string;
  url: string;
}

function text(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  const node = value as Node;
  if ('#cdata' in node) return text(node['#cdata']);
  return '';
}

function isoFromDayFirst(value: string): string {
  const match = value.match(/(\d{2})[-/](\d{2})[-/](\d{4})/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : '';
}

export function splitMeasures(value: string): string {
  return value
    .replace(/([a-ząćęłńóśźż)\d])([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+ [a-ząćęłńóśźż]+)/g, '$1\n$2')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

export function parseReportList(xml: string): ReportRef[] {
  const document = parser.parse(xml) as Node;
  const root = document['Safety-Gate'] as Node;
  return ((root.weeklyReport as Node[]) ?? [])
    .map((report) => ({
      reference: text(report.reference),
      date: isoFromDayFirst(text(report.publicationDate)),
      url: text(report.URL),
    }))
    .filter((report) => report.reference && report.date && report.url.startsWith('https://'));
}

interface ParsedAlert {
  id: string;
  date: string;
  brand: string;
  model: string;
  level: string;
  country: string;
  production: string;
  url: string;
  text: LocalText;
}

export function parseReport(xml: string): ParsedAlert[] {
  const document = parser.parse(xml) as Node;
  const root = document['Safety-Gate'] as Node;
  const container = root.notifications as Node[] | undefined;
  const notifications = (container ?? []).flatMap((node) =>
    Array.isArray(node.notifications) ? (node.notifications as Node[]) : [node],
  );
  return notifications
    .filter(
      (alert) =>
        text(alert.category) === CATEGORY || /motor\s?vehicle|pojazd/i.test(text(alert.category)),
    )
    .map((alert) => ({
      id: text(alert.caseNumber),
      date: isoFromDayFirst(text(alert.publicationDate)),
      brand: text(alert.brand),
      model: text(alert.name),
      level: text(alert.level),
      country: text(alert.notifyingCountry),
      production: text(alert.productionDates),
      url: text(alert.reference),
      text: {
        product: plainText(text(alert.product)),
        hazard: plainText(text(alert.danger)),
        remedy: splitMeasures(plainText(text(alert.measures))),
        riskType: plainText(text(alert.riskType)),
      },
    }))
    .filter((alert) => alert.id && alert.date);
}

export function makesFromBrand(brand: string): string[] {
  const parts = brand.split(/\s*(?:,|\/|&|\+|\band\b|\bi\b)\s*/i).filter(Boolean);
  return [...new Set([brand, ...parts].map(makeFromRegistryName).filter((slug) => slug !== null))];
}

async function download(url: string): Promise<string> {
  const response = await politeFetch(url, {
    headers: { Accept: 'application/xml' },
    timeoutMs: 90_000,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

function toRecall(english: ParsedAlert, polish: ParsedAlert | undefined): Recall {
  const recall: Recall = {
    id: english.id,
    source: 'eu',
    date: english.date,
    makes: makesFromBrand(english.brand),
    brand: english.brand,
    models: english.model ? [{ name: english.model }] : [],
    text: { en: english.text },
    url: safeHref(english.url, SAFETY_GATE_FALLBACK, { hosts: EU_RECALL_HOSTS }),
  };
  if (polish) recall.text.pl = polish.text;
  if (english.level) recall.level = english.level;
  if (english.country) recall.country = english.country;
  if (english.production) recall.production = english.production;
  return recall;
}

async function main(): Promise<void> {
  const now = new Date();
  const previous = readSnapshot<RecallSnapshot>('recalls-eu.json');
  const reports = parseReportList(await download(LIST_URL)).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  if (reports.length === 0)
    throw new Error('the report list is empty, the format may have changed');

  const since = previous?.lastReport
    ? (reports.find((report) => report.reference === previous.lastReport)?.date ?? '')
    : '';
  const fresh = since
    ? reports.filter((report) => report.date > since)
    : reports.slice(-FIRST_RUN_WEEKS);

  const byId = new Map<string, Recall>();
  for (const item of previous?.items ?? [])
    byId.set(item.id, { ...item, makes: makesFromBrand(item.brand) });

  if (fresh.length === 0) {
    console.log(`safety-gate: no new weekly report since ${previous?.lastReport}`);
  }

  for (const report of fresh) {
    const english = parseReport(await download(report.url));
    await pause(1_500);
    const polishXml = await download(report.url.replace('language=en', 'language=pl')).catch(
      () => '',
    );
    const polish = new Map(
      polishXml ? parseReport(polishXml).map((alert) => [alert.id, alert]) : [],
    );
    for (const alert of english) byId.set(alert.id, toRecall(alert, polish.get(alert.id)));
    console.log(`safety-gate: ${report.reference} ${english.length} motor vehicle alerts`);
    await pause(1_500);
  }

  const oldest = new Date(now.getTime() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
  const items = [...byId.values()]
    .filter((item) => item.date >= oldest)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const latest = reports.at(-1);
  const snapshot: RecallSnapshot = {
    generatedAt: fresh.length > 0 || !previous ? now.toISOString() : previous.generatedAt,
    source: 'eu',
    sourceUpdated: latest?.date,
    lastReport: latest?.reference,
    items,
  };
  const retagged = JSON.stringify(items) !== JSON.stringify(previous?.items ?? []);
  if (fresh.length > 0 || !previous || retagged) writeSnapshot('recalls-eu.json', snapshot);
  console.log(`safety-gate: ${items.length} alerts in the snapshot`);
}

if (import.meta.main) await main();
