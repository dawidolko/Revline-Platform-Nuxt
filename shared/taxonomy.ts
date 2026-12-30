/*
 * The makes and topics Revline knows, shared by the data jobs and the site.
 *
 * A make has a slug (used in URLs and in the garage), a display name, the names
 * the recall registries use for it, and the patterns that find it in a headline,
 * including the Polish case endings. Short or ambiguous names (Mini, Ram, Seat,
 * Smart) only match in forms that cannot be an ordinary word.
 * Topics are tagged from keywords in the headline and the lead, in both languages.
 */

export interface Make {
  slug: string;
  name: string;
  patterns: string[];
  caseSensitive?: string[];
  ids?: string[];
}

export const MAKES: Make[] = [
  { slug: 'abarth', name: 'Abarth', patterns: ['abarth\\w*'] },
  { slug: 'acura', name: 'Acura', patterns: ['acura\\w*'] },
  {
    slug: 'alfa-romeo',
    name: 'Alfa Romeo',
    patterns: ['alf\\w* romeo', 'giulia', 'stelvio', 'tonale'],
    ids: ['alfa-romeo', 'alfa'],
  },
  { slug: 'alpine', name: 'Alpine', patterns: ['alpine a\\d{3}\\w*'], caseSensitive: ['Alpine'] },
  { slug: 'aston-martin', name: 'Aston Martin', patterns: ['aston martin\\w*'] },
  { slug: 'audi', name: 'Audi', patterns: ['audi\\w*', 'e-tron'] },
  { slug: 'bentley', name: 'Bentley', patterns: ['bentley\\w*'] },
  { slug: 'bmw', name: 'BMW', patterns: ['bmw\\w*'], ids: ['alpina', 'bmw-alpina'] },
  { slug: 'bugatti', name: 'Bugatti', patterns: ['bugatti\\w*'] },
  { slug: 'buick', name: 'Buick', patterns: ['buick\\w*'] },
  { slug: 'byd', name: 'BYD', patterns: ['byd\\w*'] },
  { slug: 'cadillac', name: 'Cadillac', patterns: ['cadillac\\w*'] },
  { slug: 'chery', name: 'Chery', patterns: ['chery\\w*'] },
  {
    slug: 'chevrolet',
    name: 'Chevrolet',
    patterns: ['chevrolet\\w*', 'chevy', 'corvette\\w*', 'silverado'],
  },
  { slug: 'chrysler', name: 'Chrysler', patterns: ['chrysler\\w*'] },
  { slug: 'citroen', name: 'Citroën', patterns: ['citro[eë]n\\w*'] },
  { slug: 'cupra', name: 'Cupra', patterns: ['cupr\\w*'] },
  { slug: 'dacia', name: 'Dacia', patterns: ['daci\\w*', 'duster\\w*', 'sandero'] },
  { slug: 'dodge', name: 'Dodge', patterns: ['dodge\\w*'] },
  { slug: 'ds', name: 'DS', patterns: [], caseSensitive: ['DS Automobiles', 'DS \\d'] },
  { slug: 'ferrari', name: 'Ferrari', patterns: ['ferrari\\w*'] },
  { slug: 'fiat', name: 'Fiat', patterns: ['fiat\\w*'] },
  {
    slug: 'ford',
    name: 'Ford',
    patterns: ['ford(a|em|zie|owi|ów|y|s)?', 'mustang\\w*', 'f-150', 'bronco'],
  },
  {
    slug: 'genesis',
    name: 'Genesis',
    patterns: ['genesis gv?\\d{2}'],
    caseSensitive: ['Genesis'],
  },
  { slug: 'gmc', name: 'GMC', patterns: ['gmc'] },
  { slug: 'honda', name: 'Honda', patterns: ['hond\\w*', 'civic\\w*'] },
  { slug: 'hyundai', name: 'Hyundai', patterns: ['hyundai\\w*', 'ioniq\\w*'] },
  { slug: 'ineos', name: 'Ineos', patterns: ['ineos\\w*'] },
  { slug: 'infiniti', name: 'Infiniti', patterns: ['infiniti\\w*'] },
  {
    slug: 'jaguar',
    name: 'Jaguar',
    patterns: ['jaguar (land rover|f-type|i-pace|type 00)'],
    caseSensitive: ['Jaguar', 'JLR'],
  },
  { slug: 'jeep', name: 'Jeep', patterns: ['jeep\\w*', 'wrangler\\w*'] },
  {
    slug: 'kgm',
    name: 'KGM',
    patterns: ['kgm', 'ssangyong\\w*'],
    ids: ['ssangyong', 'kg-mobility'],
  },
  { slug: 'kia', name: 'Kia', patterns: ['kia', 'kii', 'kią', 'kię', 'sportage\\w*'] },
  { slug: 'lamborghini', name: 'Lamborghini', patterns: ['lamborghini\\w*'] },
  {
    slug: 'land-rover',
    name: 'Land Rover',
    patterns: ['land rover\\w*', 'range rover\\w*', 'defender\\w*'],
  },
  { slug: 'lancia', name: 'Lancia', patterns: ['lanci\\w*', 'ypsilon'] },
  { slug: 'leapmotor', name: 'Leapmotor', patterns: ['leapmotor\\w*'] },
  { slug: 'lexus', name: 'Lexus', patterns: ['lexus\\w*'] },
  {
    slug: 'lincoln',
    name: 'Lincoln',
    patterns: ['lincoln (navigator|aviator|nautilus|corsair)'],
  },
  {
    slug: 'lotus',
    name: 'Lotus',
    patterns: ['lotus (emira|eletre|emeya|evija)'],
    caseSensitive: ['Lotus'],
  },
  { slug: 'lucid', name: 'Lucid', patterns: ['lucid (air|gravity|motors)'] },
  { slug: 'maserati', name: 'Maserati', patterns: ['maserati\\w*'] },
  { slug: 'mazda', name: 'Mazda', patterns: ['mazd\\w*', 'mx-5', 'miata'] },
  { slug: 'mclaren', name: 'McLaren', patterns: ['mclaren\\w*'] },
  {
    slug: 'mercedes-benz',
    name: 'Mercedes-Benz',
    patterns: ['mercedes\\w*', 'mercedes-benz', 'mercedes-amg', 'maybach'],
    ids: ['mercedes', 'mercedes-benz', 'mercedes-amg', 'daimler'],
  },
  { slug: 'mg', name: 'MG', patterns: [], caseSensitive: ['MG', 'MG\\d', 'MGS\\d'] },
  {
    slug: 'mini',
    name: 'Mini',
    patterns: ['mini (cooper|countryman|aceman|john cooper works)'],
    caseSensitive: ['MINI'],
  },
  { slug: 'mitsubishi', name: 'Mitsubishi', patterns: ['mitsubishi\\w*'] },
  { slug: 'nio', name: 'Nio', patterns: [], caseSensitive: ['NIO', 'Nio'] },
  { slug: 'nissan', name: 'Nissan', patterns: ['nissan\\w*', 'skyline'] },
  { slug: 'omoda', name: 'Omoda', patterns: ['omod\\w*', 'jaecoo\\w*'] },
  {
    slug: 'opel',
    name: 'Opel',
    patterns: ['opl(a|em|u|owi)', 'opel\\w*', 'vauxhall\\w*'],
    ids: ['vauxhall'],
  },
  { slug: 'peugeot', name: 'Peugeot', patterns: ['peugeot\\w*'] },
  { slug: 'polestar', name: 'Polestar', patterns: ['polestar\\w*'] },
  { slug: 'porsche', name: 'Porsche', patterns: ['porsche\\w*', 'taycan\\w*', 'cayenne\\w*'] },
  {
    slug: 'ram',
    name: 'Ram',
    patterns: [],
    caseSensitive: ['RAM', 'Ram (1500|2500|3500|ProMaster|Rampage|Dakota|TRX|REV)'],
  },
  { slug: 'renault', name: 'Renault', patterns: ['renault\\w*'] },
  { slug: 'rivian', name: 'Rivian', patterns: ['rivian\\w*'] },
  { slug: 'rolls-royce', name: 'Rolls-Royce', patterns: ['rolls-royce\\w*', 'rolls royce'] },
  {
    slug: 'seat',
    name: 'Seat',
    patterns: ['seat (leon|ibiza|arona|ateca|tarraco)'],
    caseSensitive: ['SEAT'],
  },
  {
    slug: 'skoda',
    name: 'Škoda',
    patterns: ['[sš]kod\\w*', 'octavi\\w*', 'superb\\w*', 'enyaq\\w*', 'elroq\\w*'],
  },
  {
    slug: 'smart',
    name: 'Smart',
    patterns: ['smart #\\d', 'smart fortwo'],
    caseSensitive: ['Smarta'],
  },
  { slug: 'subaru', name: 'Subaru', patterns: ['subaru\\w*'] },
  { slug: 'suzuki', name: 'Suzuki', patterns: ['suzuki\\w*'] },
  { slug: 'tesla', name: 'Tesla', patterns: ['tesl\\w*', 'cybertruck\\w*', 'model [3ysx]'] },
  { slug: 'toyota', name: 'Toyota', patterns: ['toyot\\w*', 'corolli?\\w*', 'rav4', 'yaris\\w*'] },
  {
    slug: 'volkswagen',
    name: 'Volkswagen',
    patterns: [
      'volkswagen\\w*',
      'vw',
      'id\\.\\s?\\d',
      'golf\\w* (gti|r|gte)',
      'passat\\w*',
      'tiguan\\w*',
    ],
    ids: ['vw', 'volkswagen-ag'],
  },
  { slug: 'volvo', name: 'Volvo', patterns: ['volvo\\w*', 'ex30', 'ex90', 'xc\\d{2}'] },
  { slug: 'xpeng', name: 'Xpeng', patterns: ['xpeng\\w*'] },
  { slug: 'zeekr', name: 'Zeekr', patterns: ['zeekr\\w*'] },
];

export const MAKE_BY_SLUG: Record<string, Make> = Object.fromEntries(
  MAKES.map((make) => [make.slug, make]),
);

export const TOPICS = ['launch', 'test', 'ev', 'motorsport', 'recall'] as const;
export type Topic = (typeof TOPICS)[number];

const TOPIC_PATTERNS: Record<Topic, string[]> = {
  launch: [
    'premier\\w*',
    'debiut\\w*',
    'debut\\w*',
    'unveil\\w*',
    'revealed',
    'reveals?',
    'nowy model',
    'nowa generacja',
    'new generation',
    'launch(es|ed)?',
    'teaser\\w*',
    'teases?',
    'zadebiutuje',
    'odsłon\\w*',
    'wchodzi na rynek',
    'goes on sale',
  ],
  test: [
    'test\\w*',
    'teści\\w*',
    'review\\w*',
    'first drive',
    'driven',
    'jazda próbna',
    'jeździliśmy',
    'sprawdziliśmy',
    'recenzj\\w*',
    'we drove',
  ],
  ev: [
    'ev',
    'evs',
    'bev',
    'electric',
    'electrified',
    'elektryfik\\w*',
    'elektryk\\w*',
    'elektryczn\\w*',
    'battery',
    'batteries',
    'bateri\\w*',
    'akumulator\\w*',
    'charging',
    'charger\\w*',
    'ładowa\\w*',
    'plug-in',
    'phev',
    'hybrid\\w*',
    'hybryd\\w*',
  ],
  motorsport: [
    'f1',
    'formula 1',
    'formula one',
    'formuł\\w* 1',
    'grand prix',
    'nascar',
    'indycar',
    'wrc',
    'rally\\w*',
    'rajd\\w*',
    'le mans',
    'rolex 24',
    '24 hours',
    'daytona (?:24|500)',
    'motogp',
    'wec',
    'dakar',
    'wyścig\\w*',
    'motorsport\\w*',
  ],
  recall: [
    'recall\\w*',
    'akcj\\w* serwisow\\w*',
    'wezwani\\w* do serwisu',
    'akcj\\w* przywoławcz\\w*',
  ],
};

const WORD_START = '(?<![\\p{L}\\p{N}])';
const WORD_END = '(?![\\p{L}\\p{N}])';

function compile(patterns: string[], flags: string): RegExp | null {
  if (patterns.length === 0) return null;
  const body = patterns.map((pattern) => pattern.replace(/\\w/g, '[\\p{L}\\p{N}]')).join('|');
  return new RegExp(`${WORD_START}(?:${body})${WORD_END}`, flags);
}

const MAKE_MATCHERS = MAKES.map((make) => ({
  slug: make.slug,
  loose: compile(make.patterns, 'iu'),
  strict: compile(make.caseSensitive ?? [], 'u'),
}));

const TOPIC_MATCHERS = TOPICS.map((topic) => ({
  topic,
  regex: compile(TOPIC_PATTERNS[topic], 'iu') as RegExp,
}));

export function findMakes(text: string): string[] {
  return MAKE_MATCHERS.filter(
    ({ loose, strict }) => (loose?.test(text) ?? false) || (strict?.test(text) ?? false),
  ).map(({ slug }) => slug);
}

export function findTopics(text: string): Topic[] {
  return TOPIC_MATCHERS.filter(({ regex }) => regex.test(text)).map(({ topic }) => topic);
}

export function slugify(value: string): string {
  return value
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const MAKE_IDS: Record<string, string> = Object.fromEntries(
  MAKES.flatMap((make) => [
    [make.slug, make.slug],
    [slugify(make.name), make.slug],
    ...(make.ids ?? []).map((id) => [id, make.slug]),
  ]),
);

export function makeFromRegistryName(raw: string): string | null {
  const slug = slugify(raw);
  if (MAKE_IDS[slug]) return MAKE_IDS[slug];
  const firstWord = slug.split('-')[0] ?? '';
  return MAKE_IDS[firstWord] ?? null;
}
