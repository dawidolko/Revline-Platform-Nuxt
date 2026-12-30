/*
 * Reads an announced premiere date out of a headline and its description:
 * "debuts in January", "set to reveal it on November 27", "Debiut jeszcze w
 * grudniu".
 *
 * A wrong date on the calendar is worse than a missing one, so a sentence
 * counts only when it looks ahead. The headline must speak of a launch (or the
 * sentence itself must), the sentence with the date must not tell of something
 * that has already happened ("launched in March", "orders opened in July"), a
 * headline that only guesses ("could return") or names a turn of two years is
 * left out, and a month without a year is taken as the next one only when it is
 * at most eight months away. The year is read next to the month, never from a
 * model year elsewhere in the text.
 */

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

const MAX_MONTHS_AHEAD = 8;

const LAUNCH =
  /premier|debiut|debut|unveil|reveal|teas(?:e|ing)|launch|goes on sale|on sale|arriv|showrooms|deliver|zaprezentuj|pokaż|pokaza[nć]|odsłoni|sprzedaż|salon/i;
const GUESS = /\b(?:could|might|reportedly|rumou?red|może|być może|podobno)\b/i;
const GUESSED_LAUNCH =
  /\b(?:could|might|may|może|mogłaby|mógłby)\s+(?:\p{L}+\s+){0,2}?(?:debut|launch|arrive|appear|be (?:unveiled|revealed|shown)|go on sale|zadebiut|trafi|pojawi)/iu;
const YEARS_ONLY = /przełom|turn of/i;
const PAST_EN =
  /\b(?:launched|unveiled|debuted|revealed|introduced|announced|opened|presented|showed|shown|started|began|arrived|appeared|went|took|sold|drove|told|said|was|were|had|since|last|ago|earlier|previous|first seen)\b/i;
const PAST_PL =
  /(?:^|[^\p{L}])(?:\p{L}{3,}(?:ał|ała|ało|ali|ały|ił|iła|iło|ili|iły|ął|ęła|ęło|ęli|ęły)|był\p{L}*|miał\p{L}*|od|ubiegł\p{L}*|zeszł\p{L}*|minion\p{L}*|poprzedni\p{L}*)(?=[^\p{L}]|$)/iu;

const EN_NAME = `(${EN_MONTHS.join('|')}|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\\.?`;
const EN_DAY = new RegExp(
  `\\b(?:on|this|next|from|starting)\\s+${EN_NAME}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(20\\d{2})\\b)?`,
  'i',
);
const EN_DAY_FIRST = new RegExp(
  `\\b(?:on|from)\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s+${EN_NAME}(?:,?\\s+(20\\d{2})\\b)?`,
  'i',
);
const EN_MONTH = new RegExp(
  `\\b(?:in|this|next|by|early|late|until)\\s+(${EN_MONTHS.join('|')})\\b(?:,?\\s+(20\\d{2})\\b)?`,
  'i',
);
const PL_DAY = new RegExp(
  `(?:^|[^\\d.,])(\\d{1,2})\\s+(${PL_GENITIVE.join('|')})(?:\\s+(20\\d{2}))?`,
  'i',
);
const PL_MONTH = new RegExp(`(?:^|\\s)we?\\s+(${PL_LOCATIVE.join('|')})(?:\\s+(20\\d{2}))?`, 'i');

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function monthOfEnglish(name: string): number {
  return EN_MONTHS.findIndex((month) => month.startsWith(name.toLowerCase().slice(0, 3)));
}

function monthOfPolish(names: string[], name: string): number {
  return names.indexOf(name.toLowerCase());
}

function assemble(
  month: number,
  day: number | null,
  explicitYear: string | undefined,
  published: Date,
): string | undefined {
  if (month < 0 || (day !== null && (day < 1 || day > 31))) return undefined;
  const thisYear = published.getUTCFullYear();
  const thisMonth = published.getUTCMonth();
  const year = explicitYear ? Number(explicitYear) : month < thisMonth ? thisYear + 1 : thisYear;
  const ahead = (year - thisYear) * 12 + month - thisMonth;
  if (ahead < 0 || (!explicitYear && ahead > MAX_MONTHS_AHEAD)) return undefined;
  if (day === null) return `${year}-${pad(month + 1)}`;
  if (ahead === 0 && day < published.getUTCDate()) return undefined;
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function dateIn(sentence: string, published: Date): string | undefined {
  const enDay = EN_DAY.exec(sentence);
  if (enDay) return assemble(monthOfEnglish(enDay[1]!), Number(enDay[2]), enDay[3], published);
  const enDayFirst = EN_DAY_FIRST.exec(sentence);
  if (enDayFirst) {
    return assemble(
      monthOfEnglish(enDayFirst[2]!),
      Number(enDayFirst[1]),
      enDayFirst[3],
      published,
    );
  }
  const plDay = PL_DAY.exec(sentence);
  if (plDay) {
    return assemble(monthOfPolish(PL_GENITIVE, plDay[2]!), Number(plDay[1]), plDay[3], published);
  }
  const enMonth = EN_MONTH.exec(sentence);
  if (enMonth) return assemble(monthOfEnglish(enMonth[1]!), null, enMonth[2], published);
  const plMonth = PL_MONTH.exec(sentence);
  if (plMonth) {
    return assemble(monthOfPolish(PL_LOCATIVE, plMonth[1]!), null, plMonth[2], published);
  }
  return undefined;
}

export function findLaunchDate(
  title: string,
  description: string,
  published: Date,
): string | undefined {
  if (GUESS.test(title) || YEARS_ONLY.test(title)) return undefined;
  const titleLaunches = LAUNCH.test(title) && !PAST_EN.test(title) && !PAST_PL.test(title);
  if (titleLaunches) {
    const date = dateIn(title, published);
    if (date) return date;
  }
  for (const sentence of description.split(/(?<=[.!?…])\s+(?=[\p{Lu}„"“])/u)) {
    if (!titleLaunches && !LAUNCH.test(sentence)) continue;
    if (PAST_EN.test(sentence) || PAST_PL.test(sentence) || GUESSED_LAUNCH.test(sentence)) continue;
    const date = dateIn(sentence, published);
    if (date) return date;
  }
  return undefined;
}
