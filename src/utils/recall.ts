/*
 * Presentation helpers for recalls: the title (make and models), a compact
 * model-year range, and the text in the reader's language with English as the
 * fallback, since NHTSA publishes in English only.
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
