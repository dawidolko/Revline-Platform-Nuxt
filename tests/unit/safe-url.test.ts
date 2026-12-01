/*
 * Unit tests of the link guard: script, data and plain http addresses are
 * refused, EU recall links must stay on ec.europa.eu, and good https links
 * pass unchanged.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EU_RECALL_HOSTS, SAFETY_GATE_FALLBACK, safeHref } from '../../shared/safe-url.ts';

test('javascript: and data: URLs fall back', () => {
  assert.equal(safeHref('javascript:alert(1)'), '#');
  assert.equal(safeHref('JaVaScRiPt:alert(1)'), '#');
  assert.equal(safeHref('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(safeHref('  javascript:alert(1)'), '#');
  assert.equal(safeHref('//evil.example/x'), '#');
  assert.equal(safeHref(null), '#');
});

test('http passes only when allowed', () => {
  assert.equal(safeHref('http://example.com/a'), '#');
  assert.equal(safeHref('http://example.com/a', '#', { allowHttp: true }), 'http://example.com/a');
});

test('https links pass', () => {
  assert.equal(safeHref('https://example.com/a?b=1'), 'https://example.com/a?b=1');
});

test('EU recalls must stay on ec.europa.eu', () => {
  const options = { hosts: EU_RECALL_HOSTS };
  assert.equal(
    safeHref(
      'https://ec.europa.eu/safety-gate-alerts/screen/webReport/alertDetail/1',
      SAFETY_GATE_FALLBACK,
      options,
    ),
    'https://ec.europa.eu/safety-gate-alerts/screen/webReport/alertDetail/1',
  );
  assert.equal(
    safeHref('https://evil.example/x', SAFETY_GATE_FALLBACK, options),
    SAFETY_GATE_FALLBACK,
  );
  assert.equal(
    safeHref('https://ec.europa.eu.evil.example/x', SAFETY_GATE_FALLBACK, options),
    SAFETY_GATE_FALLBACK,
  );
  assert.equal(
    safeHref('https://user:pw@ec.europa.eu/x', SAFETY_GATE_FALLBACK, options),
    SAFETY_GATE_FALLBACK,
  );
});
