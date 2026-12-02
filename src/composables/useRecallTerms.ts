/*
 * The registries' enumerated values in the reader's language: risk level,
 * notifying country and NHTSA component groups. Each value is looked up in
 * the language file (`terms.*`); a value the dictionary does not know yet is
 * shown as the registry wrote it and marked as English, so it is never passed
 * off as a translation.
 */

import type { Recall } from '#shared/types';

export interface Term {
  text: string;
  lang?: 'en';
}

export function useRecallTerms() {
  const { t, te, locale } = useI18n();

  function lookup(group: string, value: string, fallback?: string | null): Term {
    const key = `terms.${group}.${termKey(value)}`;
    if (te(key)) return { text: t(key) };
    if (fallback) return { text: fallback };
    return locale.value === 'en' ? { text: value } : { text: value, lang: 'en' };
  }

  function level(recall: Recall): Term | null {
    return recall.level ? lookup('level', recall.level) : null;
  }

  function country(recall: Recall): Term | null {
    if (!recall.country) return null;
    return lookup('country', recall.country, countryLabel(recall.country, locale.value));
  }

  function components(recall: Recall): Term[] {
    if (recall.source !== 'us') return [];
    return componentGroups(recall).map((group) => lookup('component', group));
  }

  return { level, country, components };
}
