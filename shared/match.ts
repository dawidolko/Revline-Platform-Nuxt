/*
 * Matching a car from the garage against the recall snapshots.
 *
 * NHTSA lists every model and model year a campaign covers, so a US recall
 * either matches the car or does not. Safety Gate alerts name models in free
 * text and give production dates instead of model years, so an EU match is
 * only ever "possible": the owner confirms it with the VIN at a dealer. Model
 * names are compared as whole words, so "Octavia" matches "OCTAVIA COMBI" but
 * "Ka" does not match "Kamiq".
 */

import type { Recall } from './types';

export interface GarageCar {
  id: string;
  make: string;
  model: string;
  year: number;
  service?: string;
}

export type MatchKind = 'match' | 'possible';

export interface RecallMatch {
  recall: Recall;
  kind: MatchKind;
}

export function normalizeModel(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function containsWords(haystack: string, needle: string): boolean {
  if (!needle || !haystack) return false;
  return ` ${haystack} `.includes(` ${needle} `);
}

export function modelMatches(carModel: string, recallModel: string): boolean {
  const car = normalizeModel(carModel);
  const recall = normalizeModel(recallModel);
  if (!car || !recall) return false;
  return containsWords(recall, car) || containsWords(car, recall);
}

export function productionYears(production: string | undefined): [number, number] | null {
  if (!production) return null;
  const years = [...production.matchAll(/(19|20)\d{2}/g)].map((match) => Number(match[0]));
  if (years.length === 0) return null;
  return [Math.min(...years), Math.max(...years)];
}

export function matchRecall(car: GarageCar, recall: Recall): MatchKind | null {
  if (!recall.makes.includes(car.make)) return null;
  if (recall.source === 'us') {
    const hit = recall.models.some(
      (model) =>
        (!model.make || model.make === car.make) &&
        modelMatches(car.model, model.name) &&
        (!model.years || model.years.length === 0 || model.years.includes(car.year)),
    );
    return hit ? 'match' : null;
  }
  const names = recall.models.flatMap((model) => model.name.split(/\s*[,;/]\s*|\s+and\s+|\s+i\s+/));
  if (!names.some((name) => modelMatches(car.model, name))) return null;
  const range = productionYears(recall.production);
  if (range && (car.year < range[0] - 1 || car.year > range[1] + 1)) return null;
  return 'possible';
}

export function matchGarage(car: GarageCar, recalls: Recall[]): RecallMatch[] {
  return recalls
    .map((recall) => ({ recall, kind: matchRecall(car, recall) }))
    .filter((entry): entry is RecallMatch => entry.kind !== null)
    .sort((a, b) => b.recall.date.localeCompare(a.recall.date));
}
