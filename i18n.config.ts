/*
 * vue-i18n options. Polish needs four plural forms (zero, one, two to four,
 * many: "1 wycofanie, 3 wycofania, 5 wycofań"); English uses three (zero, one,
 * many), which is the default rule.
 */

function polishPlural(choice: number, choicesLength: number): number {
  const n = Math.abs(choice);
  if (choicesLength < 4) return n === 0 ? 0 : n === 1 ? 1 : 2;
  if (n === 0) return 0;
  if (n === 1) return 1;
  const tens = n % 100;
  const units = n % 10;
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return 2;
  return 3;
}

export default defineI18nConfig(() => ({
  fallbackLocale: 'pl',
  pluralRules: { pl: polishPlural },
}));
