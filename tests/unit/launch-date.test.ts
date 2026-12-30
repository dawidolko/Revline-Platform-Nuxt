/*
 * Unit tests of the launch calendar's date reader, on headlines the feeds
 * published in November and December 2026: announced premieres are kept, and
 * things that have already happened, guesses and race dates are not.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findLaunchDate } from '../../scripts/lib/launch-date.ts';
import { findTopics } from '../../shared/taxonomy.ts';

const read = (published: string, title: string, description = '') =>
  findLaunchDate(title, description, new Date(`${published}T09:00:00Z`));

test('keeps a day or a month a maker has announced', () => {
  assert.equal(
    read(
      '2026-11-25',
      'Toyota is about to unveil its first extended-range EV, and it looks like the Highlander',
      'Toyota is set to reveal its first extended-range electric vehicle (EREV) on November 27, and from the first look, it could be based on its flagship Highlander SUV.',
    ),
    '2026-11-27',
  );
  assert.equal(
    read(
      '2026-12-24',
      "Honda's HRC Civic Type R Is Headed For Production, And It Debuts In January",
    ),
    '2027-01',
  );
  assert.equal(
    read('2026-12-04', 'Hyundai Santa Fe po dużych zmianach. Debiut jeszcze w grudniu'),
    '2026-12',
  );
});

test('takes the date from the description when the headline speaks of the premiere', () => {
  assert.equal(
    read(
      '2026-12-29',
      'Fiat Teases Yet Another Small Car For Brussels Debut',
      'Fiat is bringing a mystery model to the Brussels Motor Show on January 8. A teaser shows its shape under a sheet.',
    ),
    '2027-01-08',
  );
  assert.equal(
    read(
      '2026-12-24',
      'Elektryczne Porsche 718 Boxster z datą premiery',
      'Pierwszy w historii elektryczny roadster marki ma zostać oficjalnie pokazany 23 lutego 2027 r.',
    ),
    '2027-02-23',
  );
});

test('leaves out what has already happened', () => {
  assert.equal(
    read(
      '2026-12-22',
      'The NIO All-New ET5T Unveiled, Starting at RMB 278,800 ($41,575)',
      'On December 19, at NIO Day 2026 in Wuhan, NIO officially launched the All-New ET5T.',
    ),
    undefined,
  );
  assert.equal(
    read(
      '2026-12-08',
      "Europe's New Hyundai i20 Will Still Be A Hatch, Unlike Brazil's Model",
      'It seems as though the European model will ditch the black body cladding of the new i20 unveiled in Brazil in June.',
    ),
    undefined,
  );
  assert.equal(
    read(
      '2026-12-14',
      'Tesla Model Y L now costs $64,000, and you’ll wait until spring for one',
      'Tesla’s six-seat Model Y L now lists at $63,990 in the US, $2,000 more than when orders opened in July.',
    ),
    undefined,
  );
  assert.equal(
    read(
      '2026-12-12',
      'Premiera nowej opony Michelin',
      'Michelin pokazał następcę modelu Pilot Sport 4 S 10 grudnia.',
    ),
    undefined,
  );
});

test('leaves out guesses, a turn of two years and months too far away', () => {
  assert.equal(
    read(
      '2026-12-28',
      "Mazda's Smallest SUV Could Return With Hybrid Power",
      'The next-generation Mazda CX-3 could debut in July 2027 with a mild-hybrid powertrain.',
    ),
    undefined,
  );
  assert.equal(
    read(
      '2026-12-15',
      'Audi szykuje elektryczne Q7. Debiut na przełomie 2027 i 2028 roku',
      'Pierwsze zdjęcia mają pojawić się w lutym.',
    ),
    undefined,
  );
  assert.equal(read('2026-12-21', 'New hatch debuts in November'), undefined);
  assert.equal(read('2026-12-21', 'New hatch debuts in November 2027'), '2027-11');
});

test('does not take a model year for the year of the premiere', () => {
  assert.equal(read('2026-12-10', 'The 2026 Audi Q3 debuts in January'), '2027-01');
});

test('counts the Daytona races as motorsport', () => {
  assert.ok(
    findTopics('Verstappen names the main challenge of the Daytona 24 Hours').includes(
      'motorsport',
    ),
  );
  assert.ok(findTopics('Lamborghini Temerario GT3’s Rolex 24 debut').includes('motorsport'));
});
