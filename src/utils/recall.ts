/*
 * Presentation helpers for recalls: the title (make and models), a compact
 * model-year range, the text in the reader's language with English as the
 * fallback (NHTSA publishes in English only), and the keys that turn the
 * registries' enumerated English values (risk level, notifying country, NHTSA
 * component) into entries of the language files. Country names come from
 * Intl.DisplayNames, so they follow the reader's locale without a list of our
 * own.
 */

import type { Lang, LocalText, Recall, RecallModel } from '#shared/types';

export function yearRange(years: number[] | undefined): string {
  if (!years || years.length === 0) return '';
  const first = years[0];
  const last = years[years.length - 1];
  return first === last ? String(first) : `${first}–${last}`;
}

function titleCase(value: string): string {
  if (!/^[A-Z0-9 \-/.&]+$/.test(value) || value.length <= 3) return value;
  return value
    .toLowerCase()
    .split(' ')
    .map((word) =>
      /\d/.test(word) || word.length <= 2
        ? word.toUpperCase()
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(' ');
}

export function modelLabel(model: RecallModel): string {
  const years = yearRange(model.years);
  return years ? `${titleCase(model.name)} ${years}` : titleCase(model.name);
}

export function recallTitle(recall: Recall): string {
  const makes = recall.makes.length > 0 ? recall.makes.map(makeName).join(', ') : recall.brand;
  if (recall.source === 'eu') {
    const model = recall.models[0]?.name ?? '';
    return model ? `${makes} ${titleCase(model)}` : makes;
  }
  const names = [...new Set(recall.models.map((model) => titleCase(model.name)))];
  const shown = names.slice(0, 3).join(', ');
  return names.length > 3 ? `${makes} ${shown} +${names.length - 3}` : `${makes} ${shown}`;
}

export function recallText(recall: Recall, locale: string): { text: LocalText; lang: Lang } {
  const wanted = locale === 'en' ? 'en' : 'pl';
  const local = recall.text[wanted];
  if (local && local.hazard) return { text: local, lang: wanted };
  return {
    text: recall.text.en ?? (recall.text.pl as LocalText),
    lang: recall.text.en ? 'en' : 'pl',
  };
}

export function termKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

const COUNTRY_CODES: Record<string, string> = {
  austria: 'AT',
  belgium: 'BE',
  bulgaria: 'BG',
  croatia: 'HR',
  cyprus: 'CY',
  czechia: 'CZ',
  czech_republic: 'CZ',
  denmark: 'DK',
  estonia: 'EE',
  finland: 'FI',
  france: 'FR',
  germany: 'DE',
  greece: 'GR',
  hungary: 'HU',
  iceland: 'IS',
  ireland: 'IE',
  italy: 'IT',
  latvia: 'LV',
  liechtenstein: 'LI',
  lithuania: 'LT',
  luxembourg: 'LU',
  malta: 'MT',
  netherlands: 'NL',
  the_netherlands: 'NL',
  norway: 'NO',
  poland: 'PL',
  portugal: 'PT',
  romania: 'RO',
  slovakia: 'SK',
  slovenia: 'SI',
  spain: 'ES',
  sweden: 'SE',
  united_kingdom: 'GB',
};

export function countryLabel(name: string, locale: string): string | null {
  const code = COUNTRY_CODES[termKey(name)];
  if (!code) return null;
  try {
    return (
      new Intl.DisplayNames([locale === 'en' ? 'en-GB' : 'pl-PL'], { type: 'region' }).of(code) ??
      null
    );
  } catch {
    return null;
  }
}

export function componentGroups(recall: Recall): string[] {
  const raw = recall.component ?? recall.text.en?.product ?? '';
  return [
    ...new Set(
      raw
        .split(';')
        .map((part) => part.split(':')[0]?.trim() ?? '')
        .filter(Boolean),
    ),
  ];
}
