/*
 * Production periods of a recall. The EU registry often glues several periods
 * into one string ("28.10.202604.02.2026"); productionPeriods puts them back
 * apart, and only where the border is certain: after a four-digit year, a
 * closing bracket, a word, a model generation (V2) or a full 17-character VIN.
 * No lookbehind here: Safari before 16.4 rejects it and the page would not start.
 */

const FULL_DATE = String.raw`(?:\d{1,2}[./]\s?)?\d{1,2}[./]\s?(?:19|20)\d{2}`;
const DATE_START = String.raw`\d{1,2}[./]\d{1,2}[./]\s?\d{2,4}`;
const VIN = String.raw`\b[A-HJ-NPR-Z0-9]{17}`;
const GLUED_PERIODS = [
  new RegExp(String.raw`(${FULL_DATE})(?=\p{L}|\d{2,4}|\d[./])`, 'gu'),
  new RegExp(
    String.raw`(\)|\p{Ll}|\p{L}{2}|\d\p{Lu}|\p{Ll} [LX]|\bV\d|${VIN})(?=${DATE_START})`,
    'gu',
  ),
  new RegExp(String.raw`(${VIN})(?=\p{Lu}\p{Ll}|\d{3,4} V\d:)`, 'gu'),
];

export function productionPeriods(production: string): string[] {
  return GLUED_PERIODS.reduce((text, border) => text.replace(border, '$1\n'), production)
    .split('\n')
    .map((period) => period.trim())
    .filter(Boolean);
}
