/*
 * Unit tests of the garage matching and the make taxonomy: whole-word model
 * comparison, accent folding, slugs and make detection in headlines.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { modelMatches, normalizeModel } from '../../shared/match.ts';
import { findMakes, slugify, makeFromRegistryName } from '../../shared/taxonomy.ts';

test('normalizeModel folds accents, case and punctuation', () => {
  assert.equal(normalizeModel('  Škoda-Octavia  '), 'skoda octavia');
});

test('modelMatches compares whole words only', () => {
  assert.equal(modelMatches('Octavia', 'OCTAVIA COMBI'), true);
  assert.equal(modelMatches('Ka', 'Kamiq'), false);
  assert.equal(modelMatches('', 'Golf'), false);
});

test('slugify handles Polish letters', () => {
  assert.equal(slugify('Łódź Auto'), 'lodz-auto');
});

test('findMakes detects a make in a headline', () => {
  assert.ok(findMakes('Nowa Skoda Octavia na rynku').includes('skoda'));
  assert.deepEqual(findMakes('Pogoda na weekend'), []);
});

test('makeFromRegistryName resolves registry spellings', () => {
  assert.equal(makeFromRegistryName('VOLKSWAGEN'), 'volkswagen');
  assert.equal(makeFromRegistryName('Zzzz Unknown'), null);
});
