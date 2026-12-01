/*
 * Reading and writing the JSON snapshots in data/. A snapshot is written to a
 * temporary file and renamed into place, so a job that dies half way never
 * leaves a truncated file for the site build to choke on.
 */

import { existsSync, readFileSync, renameSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = resolve(ROOT, 'data');

export function readSnapshot<T>(name: string): T | null {
  const path = resolve(DATA_DIR, name);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export function writeSnapshot(name: string, value: unknown): void {
  const path = resolve(DATA_DIR, name);
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(value, null, 1)}\n`);
  renameSync(temporary, path);
}
