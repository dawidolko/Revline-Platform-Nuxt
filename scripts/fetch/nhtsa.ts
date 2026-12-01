/*
 * Data job: US vehicle recalls from NHTSA.
 *
 *   node scripts/fetch/nhtsa.ts
 *
 * NHTSA publishes every recall campaign since 2010 as one tab-separated flat
 * file, rebuilt daily. The job asks for it with If-Modified-Since, so an hourly
 * run downloads the 15 MB archive only when NHTSA has changed it. It keeps
 * vehicle campaigns (not tyres, child seats or equipment) received in the last
 * two years for the passenger car makes in shared/taxonomy.ts, and groups the
 * per-model rows into one record per campaign with every model and model year.
 * NHTSA data is a US government work in the public domain.
 */

import { spawn } from 'node:child_process';
import { createWriteStream, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { makeFromRegistryName } from '../../shared/taxonomy.ts';
import type { Recall, RecallSnapshot } from '../../shared/types.ts';
import { politeFetch } from '../lib/http.ts';
import { readSnapshot, writeSnapshot } from '../lib/files.ts';

const FLAT_FILE = 'https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_POST_2010.zip';
const KEEP_DAYS = 2 * 365;

const F = {
  campaign: 1,
  make: 2,
  model: 3,
  year: 4,
  component: 6,
  manufacturer: 7,
  type: 10,
  units: 11,
  received: 15,
  defect: 19,
  consequence: 20,
  remedy: 21,
  doNotDrive: 27,
  parkOutside: 28,
} as const;

interface Campaign {
  recall: Recall;
  models: Map<string, { make: string; name: string; years: Set<number> }>;
  components: Set<string>;
}

function isoDate(value: string): string {
  return /^\d{8}$/.test(value)
    ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
    : '';
}

function tidy(value: string | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

export function addRow(campaigns: Map<string, Campaign>, fields: string[], since: string): void {
  if (fields[F.type] !== 'V') return;
  const date = isoDate(fields[F.received] ?? '');
  if (!date || date < since) return;
  const make = makeFromRegistryName(fields[F.make] ?? '');
  if (!make) return;
  const id = tidy(fields[F.campaign]);
  let campaign = campaigns.get(id);
  if (!campaign) {
    const advisory: Recall['advisory'] = [];
    if (fields[F.doNotDrive] === 'Yes') advisory.push('doNotDrive');
    if (fields[F.parkOutside] === 'Yes') advisory.push('parkOutside');
    const recall: Recall = {
      id,
      source: 'us',
      date,
      makes: [],
      brand: tidy(fields[F.manufacturer]),
      models: [],
      text: {
        en: {
          product: '',
          hazard: tidy(fields[F.defect]),
          consequence: tidy(fields[F.consequence]),
          remedy: tidy(fields[F.remedy]),
        },
      },
      url: `https://www.nhtsa.gov/recalls?nhtsaId=${encodeURIComponent(id)}`,
    };
    const units = Number(fields[F.units]);
    if (Number.isFinite(units) && units > 0) recall.units = units;
    if (advisory.length > 0) recall.advisory = advisory;
    campaign = { recall, models: new Map(), components: new Set() };
    campaigns.set(id, campaign);
  }
  const name = tidy(fields[F.model]);
  const key = `${make}|${name}`;
  const model = campaign.models.get(key) ?? { make, name, years: new Set<number>() };
  const year = Number(fields[F.year]);
  if (year > 1900 && year < 9999) model.years.add(year);
  campaign.models.set(key, model);
  const component = tidy(fields[F.component]);
  if (component) campaign.components.add(component);
}

export function finish(campaigns: Map<string, Campaign>): Recall[] {
  return [...campaigns.values()]
    .map(({ recall, models, components }) => {
      const list = [...models.values()].sort((a, b) => a.name.localeCompare(b.name));
      recall.makes = [...new Set(list.map((model) => model.make))];
      recall.models = list.map((model) => ({
        make: model.make,
        name: model.name,
        years: [...model.years].sort((a, b) => a - b),
      }));
      recall.component = [...components].join('; ');
      const english = recall.text.en;
      if (english) english.product = recall.component.split(':')[0]?.trim() ?? '';
      return recall;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

async function readRows(zipPath: string, onRow: (fields: string[]) => void): Promise<void> {
  const child = spawn('unzip', ['-p', zipPath], { stdio: ['ignore', 'pipe', 'inherit'] });
  child.stdout.setEncoding('latin1');
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  for await (const line of lines) onRow(line.split('\t'));
  const code: number = await new Promise((resolve) => child.on('close', resolve));
  if (code !== 0) throw new Error(`unzip exited with ${code}`);
}

async function main(): Promise<void> {
  const now = new Date();
  const previous = readSnapshot<RecallSnapshot>('recalls-us.json');
  const headers: Record<string, string> = {};
  if (previous?.sourceUpdated) headers['If-Modified-Since'] = previous.sourceUpdated;

  const response = await politeFetch(FLAT_FILE, { headers, timeoutMs: 300_000 });
  if (response.status === 304) {
    console.log(`nhtsa: flat file unchanged since ${previous?.sourceUpdated}`);
    return;
  }
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);

  const workDir = mkdtempSync(join(tmpdir(), 'revline-nhtsa-'));
  try {
    const zipPath = join(workDir, 'recalls.zip');
    await pipeline(
      Readable.fromWeb(response.body as WebReadableStream<Uint8Array>),
      createWriteStream(zipPath),
    );
    const since = new Date(now.getTime() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
    const campaigns = new Map<string, Campaign>();
    let rows = 0;
    await readRows(zipPath, (fields) => {
      rows += 1;
      addRow(campaigns, fields, since);
    });
    if (rows < 1000) throw new Error(`only ${rows} rows, the file format may have changed`);
    const items = finish(campaigns);
    if (items.length === 0)
      throw new Error('no campaign matched, the file format may have changed');
    const snapshot: RecallSnapshot = {
      generatedAt: now.toISOString(),
      source: 'us',
      sourceUpdated: response.headers.get('last-modified') ?? undefined,
      items,
    };
    writeSnapshot('recalls-us.json', snapshot);
    console.log(`nhtsa: ${rows} rows read, ${items.length} campaigns since ${since}`);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

if (import.meta.main) await main();
