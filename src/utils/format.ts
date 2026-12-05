/*
 * Formatting helpers shared by the pages. Dates are always shown in the
 * Europe/Warsaw time zone, so the prerendered HTML and the browser agree and a
 * page never changes its dates while it hydrates. fitLength picks the first,
 * longest wording of a title or description that fits the search snippet.
 */

import { FEED_BY_ID } from '#shared/sources';
import { MAKE_BY_SLUG } from '#shared/taxonomy';

const ZONE = 'Europe/Warsaw';

function localeTag(locale: string): string {
  return locale === 'en' ? 'en-GB' : 'pl-PL';
}

export function formatDate(value: string | null | undefined, locale: string): string {
  if (!value) return '';
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: ZONE,
  }).format(date);
}

export function formatShortDate(value: string, locale: string): string {
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'short',
    timeZone: ZONE,
  }).format(date);
}

export function formatTime(value: string, locale: string): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: ZONE,
  }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined, locale: string): string {
  if (!value) return '';
  return new Intl.DateTimeFormat(localeTag(locale), {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: ZONE,
  }).format(new Date(value));
}

export function formatMonth(value: string, locale: string): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    month: 'long',
    year: 'numeric',
    timeZone: ZONE,
  }).format(new Date(`${value.slice(0, 7)}-15T12:00:00Z`));
}

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(localeTag(locale)).format(value);
}

export function dayKey(value: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date(value));
}

export function makeName(slug: string): string {
  return MAKE_BY_SLUG[slug]?.name ?? slug;
}

export function feedName(id: string): string {
  return FEED_BY_ID[id]?.name ?? id;
}

export function withSlash(path: string): string {
  const [pathname, rest] = path.split(/(?=[?#])/);
  const clean = pathname?.endsWith('/') ? pathname : `${pathname}/`;
  return `${clean}${rest ?? ''}`;
}

export function fitLength(candidates: string[], min: number, max: number): string {
  return (
    candidates.find((text) => text.length >= min && text.length <= max) ??
    candidates.find((text) => text.length <= max) ??
    candidates.at(-1) ??
    ''
  );
}
