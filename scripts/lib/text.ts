/*
 * Text helpers for feed items: turn an HTML fragment from a feed into plain
 * text, shorten a lead to a quotation-sized excerpt, make a stable id, and read
 * an announced premiere month out of a headline ("debuts in March", "premiera
 * w grudniu", "on December 4"). A date is only read when the text also speaks
 * of a premiere, so an ordinary month in a headline does not become a launch.
 */

import { createHash } from 'node:crypto';

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  bdquo: '„',
  oacute: 'ó',
  Oacute: 'Ó',
  eacute: 'é',
  uuml: 'ü',
  ouml: 'ö',
  auml: 'ä',
};

export function decodeEntities(value: string): string {
  let text = value;
  for (let pass = 0; pass < 2; pass += 1) {
    text = text
      .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
      .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name] ?? match);
  }
  return text;
}

export function plainText(html: string): string {
  return decodeEntities(
    html
      .replace(/<!\[CDATA\[|\]\]>/g, '')
      .replace(/<(script|style|figure|figcaption)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanLead(text: string, title: string): string {
  return text
    .replace(/\s*(The post|Artykuł|Wpis)\s.+?\s(appeared first on|pochodzi z|pojawił się).*$/i, '')
    .replace(/\s*(Read more|Czytaj (więcej|dalej)|Continue reading)\s*[.…»›]*\s*$/i, '')
    .replace(/\s*more\s*(…|\.\.\.)\s*$/i, '')
    .replace(new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:.\\-–]?\\s*`), '')
    .trim();
}

export function excerpt(text: string, max = 200): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).replace(/[\s,;:.–-]+$/, '')}…`;
}

export function stableId(value: string): string {
  return createHash('sha1').update(value).digest('hex').slice(0, 12);
}

const EN_MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
const EN_SHORT = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
];
const PL_GENITIVE = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];
const PL_LOCATIVE = [
  'styczniu',
  'lutym',
  'marcu',
  'kwietniu',
  'maju',
  'czerwcu',
  'lipcu',
  'sierpniu',
  'wrześniu',
  'październiku',
  'listopadzie',
  'grudniu',
];

const LAUNCH_WORDS =
  /(premier|debiut|debut|unveil|reveal|zadebiutuje|pokaże|będzie pokazan|arrives|goes on sale|launch|wejdzie do sprzedaży)/i;

function resolveYear(month: number, explicitYear: number | null, published: Date): number {
  if (explicitYear) return explicitYear;
  const year = published.getUTCFullYear();
  return month < published.getUTCMonth() ? year + 1 : year;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function findLaunchDate(text: string, published: Date): string | undefined {
  if (!LAUNCH_WORDS.test(text)) return undefined;
  const lower = text.toLowerCase();
  const yearMatch = lower.match(/\b(20\d{2})\b/);
  const explicitYear = yearMatch ? Number(yearMatch[1]) : null;

  const enDay = lower.match(
    /\b(?:on|this|next|from)\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/,
  );
  if (enDay) {
    const token = enDay[1] ?? '';
    const month =
      EN_MONTHS.indexOf(token) >= 0
        ? EN_MONTHS.indexOf(token)
        : EN_SHORT.indexOf(token.slice(0, 3));
    const year = resolveYear(month, explicitYear, published);
    return `${year}-${pad(month + 1)}-${pad(Number(enDay[2]))}`;
  }

  const plDay = lower.match(new RegExp(`\\b(\\d{1,2})\\s+(${PL_GENITIVE.join('|')})`));
  if (plDay) {
    const month = PL_GENITIVE.indexOf(plDay[2] ?? '');
    const year = resolveYear(month, explicitYear, published);
    return `${year}-${pad(month + 1)}-${pad(Number(plDay[1]))}`;
  }

  const enMonth = lower.match(
    new RegExp(`\\b(?:in|this|next|by|early|late|until)\\s+(${EN_MONTHS.join('|')})\\b`),
  );
  if (enMonth) {
    const month = EN_MONTHS.indexOf(enMonth[1] ?? '');
    return `${resolveYear(month, explicitYear, published)}-${pad(month + 1)}`;
  }

  const plMonth = lower.match(new RegExp(`\\bw\\s+(${PL_LOCATIVE.join('|')})\\b`));
  if (plMonth) {
    const month = PL_LOCATIVE.indexOf(plMonth[1] ?? '');
    return `${resolveYear(month, explicitYear, published)}-${pad(month + 1)}`;
  }
  return undefined;
}
