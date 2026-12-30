/*
 * Text helpers for feed items: turn an HTML fragment from a feed into plain
 * text, shorten a lead to a quotation-sized excerpt and make a stable id.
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
