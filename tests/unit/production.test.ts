/*
 * Unit tests of the production periods of a recall: strings the EU registry
 * glues together are split on certain borders, the rest stays as published.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productionPeriods } from '../../shared/production.ts';

test('productionPeriods splits periods glued after a year', () => {
  assert.deepEqual(productionPeriods('01.09.2026 - 28.10.202604.02.2026 - 31.08.2026'), [
    '01.09.2026 - 28.10.2026',
    '04.02.2026 - 31.08.2026',
  ]);
  assert.deepEqual(
    productionPeriods('3008 V3: 09.10.2023 - 09.07.2025308 V3: 01.11.2023 - 12.02.2026'),
    ['3008 V3: 09.10.2023 - 09.07.2025', '308 V3: 01.11.2023 - 12.02.2026'],
  );
});

test('productionPeriods splits after a bracket, a generation and a VIN', () => {
  assert.deepEqual(productionPeriods('1.4.2022 - 31.8.2023 (C4)05.07.2022 - 04.10.2023 (C4X)'), [
    '1.4.2022 - 31.8.2023 (C4)',
    '05.07.2022 - 04.10.2023 (C4X)',
  ]);
  assert.deepEqual(productionPeriods('11.4.2023 - 22.4.2025 208 V22.4.2024 - 17.4.2025 308 V3'), [
    '11.4.2023 - 22.4.2025 208 V2',
    '2.4.2024 - 17.4.2025 308 V3',
  ]);
  assert.deepEqual(
    productionPeriods('26.01.2023 // VIN: VR7BAHNEANE084474 - VR7BAHNSAPE01329127.01.2023'),
    ['26.01.2023 // VIN: VR7BAHNEANE084474 - VR7BAHNSAPE013291', '27.01.2023'],
  );
});

test('productionPeriods leaves ordinary and unclear texts as published', () => {
  for (const value of ['10.2023 - 06.2026', '2024 - 2027', '2.4.2024 - 17.4.2025 40826.10.2022'])
    assert.deepEqual(productionPeriods(value), [value]);
  assert.deepEqual(productionPeriods(''), []);
});
