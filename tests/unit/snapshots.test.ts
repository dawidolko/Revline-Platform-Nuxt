/*
 * Unit tests of the committed snapshots: each file parses, carries a fetch
 * time and keeps the shape the site relies on.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseSafeUrl } from '../../shared/safe-url.ts';

function load(name: string): Record<string, unknown> {
  return JSON.parse(readFileSync(new URL(`../../data/${name}`, import.meta.url), 'utf8'));
}

for (const name of ['news.json', 'recalls-eu.json', 'recalls-us.json']) {
  test(`${name} has a valid generation time and items`, () => {
    const data = load(name);
    assert.ok(!Number.isNaN(Date.parse(String(data.generatedAt))));
    const list = (data.items ?? data.recalls) as unknown[];
    assert.ok(Array.isArray(list) && list.length > 0);
  });
}

test('every link in the snapshots passes the link guard', () => {
  const rules: [string, { hosts?: string[]; allowHttp?: boolean }][] = [
    ['news.json', { allowHttp: true }],
    ['recalls-eu.json', { hosts: ['ec.europa.eu'] }],
    ['recalls-us.json', { hosts: ['www.nhtsa.gov'] }],
  ];
  for (const [name, options] of rules) {
    for (const item of load(name).items as { url: string }[]) {
      assert.notEqual(parseSafeUrl(item.url, options), null, `${name}: ${item.url}`);
    }
  }
});
