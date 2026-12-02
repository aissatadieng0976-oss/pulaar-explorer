// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
/**
 * Authentic Pulaar (Fuuta Tooro / West African standardized orthography) cardinal
 * number engine (0 to 999 999 999 999), pedagogical decomposition, French wording,
 * and curated reference datasets for 0–100, hundreds, thousands, and millions.
 */

export const MAX_SUPPORTED_NUMBER = 999_999_999_999;

const PULAAR_UNITS: readonly string[] = [
  'meere',
  'go’o',
  'ɗiɗi',
  'tati',
  'nayi',
  'joyi',
  'jeegom',
  'jeeɗiɗi',
  'jeetati',
  'jeenayi',
];

export interface NumberBreakdownPart {
  value: number;
  pulaar: string;
  roleFr: string;
  roleFf: string;
}

export interface ReferenceNumberItem {
  value: number;
  pulaar: string;
  french: string;
  noteFr?: string;
  noteFf?: string;
}

/**
 * Formats an integer with narrow non-breaking spaces (French / SI style): 1 250 000.
 */
export function formatNumberDisplay(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const safe = Math.max(0, Math.floor(value));
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
}

function convertUnder100Pulaar(n: number): string {
  if (n < 10) return PULAAR_UNITS[n];
  if (n === 10) return 'sappo';
  if (n < 20) return `sappo e ${PULAAR_UNITS[n - 10]}`;
  if (n === 20) return 'noogas';
  if (n < 30) return `noogas e ${PULAAR_UNITS[n - 20]}`;

  const tens = Math.floor(n / 10);
  const unit = n % 10;
  const tensWord = `cappanɗe ${PULAAR_UNITS[tens]}`;
  return unit === 0 ? tensWord : `${tensWord} e ${PULAAR_UNITS[unit]}`;
}

function convertUnder1000Pulaar(n: number): string {
  if (n < 100) return convertUnder100Pulaar(n);
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const hundredsWord = hundreds === 1 ? 'teemedere' : `teemedde ${PULAAR_UNITS[hundreds]}`;
  return rem === 0 ? hundredsWord : `${hundredsWord} e ${convertUnder100Pulaar(rem)}`;
}

/**
 * Converts any integer from 0 to 999 999 999 999 into written Pulaar words.
 */
export function numberToPulaar(input: number): string {
  if (!Number.isFinite(input) || input < 0) return PULAAR_UNITS[0];
  const n = Math.min(Math.floor(input), MAX_SUPPORTED_NUMBER);
  if (n === 0) return PULAAR_UNITS[0];

  const parts: string[] = [];

  const billions = Math.floor(n / 1_000_000_000);
  const millions = Math.floor((n % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1_000);
  const remainder = n % 1_000;

  if (billions > 0) {
    parts.push(
      billions === 1 ? 'miliyaar' : `miliyaaruuji ${convertUnder1000Pulaar(billions)}`
    );
  }
  if (millions > 0) {
    parts.push(
      millions === 1 ? 'miliyoŋ' : `miliyoŋaaji ${convertUnder1000Pulaar(millions)}`
    );
  }
  if (thousands > 0) {
    parts.push(
      thousands === 1 ? 'ujunere' : `ujunaaje ${convertUnder1000Pulaar(thousands)}`
    );
  }
  if (remainder > 0) {
    parts.push(convertUnder1000Pulaar(remainder));
  }

  return parts.join(' e ');
}

/**
 * Decomposes any integer into its Pulaar structural blocks (billions, millions,
 * thousands, hundreds, tens, units) so learners can see how the phrase is built.
 */
export function decomposePulaarNumber(input: number): NumberBreakdownPart[] {
  if (!Number.isFinite(input) || input <= 0) {
    return [
      {
        value: 0,
        pulaar: 'meere',
        roleFr: 'Zéro',
        roleFf: 'Meere',
      },
    ];
  }

  const n = Math.min(Math.floor(input), MAX_SUPPORTED_NUMBER);
  const parts: NumberBreakdownPart[] = [];

  const billions = Math.floor(n / 1_000_000_000);
  const millions = Math.floor((n % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1_000);
  const hundreds = Math.floor((n % 1_000) / 100);
  const tens = Math.floor((n % 100) / 10);
  const units = n % 10;

  if (billions > 0) {
    parts.push({
      value: billions * 1_000_000_000,
      pulaar: billions === 1 ? 'miliyaar' : `miliyaaruuji ${convertUnder1000Pulaar(billions)}`,
      roleFr: billions === 1 ? 'Milliard' : 'Milliards',
      roleFf: billions === 1 ? 'Miliyaar' : 'Miliyaaruuji',
    });
  }
  if (millions > 0) {
    parts.push({
      value: millions * 1_000_000,
      pulaar: millions === 1 ? 'miliyoŋ' : `miliyoŋaaji ${convertUnder1000Pulaar(millions)}`,
      roleFr: millions === 1 ? 'Million' : 'Millions',
      roleFf: millions === 1 ? 'Miliyoŋ' : 'Miliyoŋaaji',
    });
  }
  if (thousands > 0) {
    parts.push({
      value: thousands * 1_000,
      pulaar: thousands === 1 ? 'ujunere' : `ujunaaje ${convertUnder1000Pulaar(thousands)}`,
      roleFr: thousands === 1 ? 'Millier' : 'Milliers',
      roleFf: thousands === 1 ? 'Ujunere' : 'Ujunaaje',
    });
  }
  if (hundreds > 0) {
    parts.push({
      value: hundreds * 100,
      pulaar: hundreds === 1 ? 'teemedere' : `teemedde ${PULAAR_UNITS[hundreds]}`,
      roleFr: hundreds === 1 ? 'Centaine' : 'Centaines',
      roleFf: hundreds === 1 ? 'Teemedere' : 'Teemedde',
    });
  }
  if (tens > 0) {
    parts.push({
      value: tens * 10,
      pulaar:
        tens === 1
          ? 'sappo'
          : tens === 2
          ? 'noogas'
          : `cappanɗe ${PULAAR_UNITS[tens]}`,
      roleFr: tens === 1 ? 'Dizaine' : 'Dizaines',
      roleFf: tens === 1 ? 'Sappo' : 'Cappanɗe',
    });
  }
  if (units > 0) {
    parts.push({
      value: units,
      pulaar: PULAAR_UNITS[units],
      roleFr: 'Unité',
      roleFf: 'Goote',
    });
  }

  return parts;
}

// --- Deterministic French number-to-words helper (0 to 999 999 999 999) ---

const FR_UNITS = [
  'zéro',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
];

const FR_TENS = [
  '',
  'dix',
  'vingt',
  'trente',
  'quarante',
  'cinquante',
  'soixante',
  'soixante',
  'quatre-vingt',
  'quatre-vingt',
];

function convertUnder100French(n: number): string {
  if (n < 17) return FR_UNITS[n];
  if (n < 20) return `dix-${FR_UNITS[n - 10]}`;

  const tens = Math.floor(n / 10);
  const unit = n % 10;

  if (tens === 7 || tens === 9) {
    const sub = 10 + unit;
    if (tens === 7 && unit === 1) return 'soixante et onze';
    return `${FR_TENS[tens]}-${convertUnder100French(sub)}`;
  }

  if (tens === 8) {
    if (unit === 0) return 'quatre-vingts';
    return `quatre-vingt-${FR_UNITS[unit]}`;
  }

  if (unit === 0) return FR_TENS[tens];
  if (unit === 1) return `${FR_TENS[tens]} et un`;
  return `${FR_TENS[tens]}-${FR_UNITS[unit]}`;
}

function convertUnder1000French(n: number, isFinal: boolean): string {
  if (n < 100) return convertUnder100French(n);
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const centWord = hundreds === 1 ? 'cent' : `${FR_UNITS[hundreds]} cent${rem === 0 && isFinal ? 's' : ''}`;
  if (rem === 0) return centWord;
  return `${centWord} ${convertUnder100French(rem)}`;
}

export function numberToFrench(input: number): string {
  if (!Number.isFinite(input) || input < 0) return 'zéro';
  const n = Math.min(Math.floor(input), MAX_SUPPORTED_NUMBER);
  if (n === 0) return 'zéro';

  const parts: string[] = [];
  const billions = Math.floor(n / 1_000_000_000);
  const millions = Math.floor((n % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1_000);
  const remainder = n % 1_000;

  if (billions > 0) {
    parts.push(
      billions === 1
        ? 'un milliard'
        : `${convertUnder1000French(billions, false)} milliards`
    );
  }
  if (millions > 0) {
    parts.push(
      millions === 1
        ? 'un million'
        : `${convertUnder1000French(millions, false)} millions`
    );
  }
  if (thousands > 0) {
    parts.push(
      thousands === 1
        ? 'mille'
        : `${convertUnder1000French(thousands, false)} mille`
    );
  }
  if (remainder > 0) {
    parts.push(convertUnder1000French(remainder, true));
  }

  return parts.join(' ');
}

function buildReferenceList(values: number[], notes?: Record<number, { fr: string; ff: string }>): ReferenceNumberItem[] {
  return values.map((value) => ({
    value,
    pulaar: numberToPulaar(value),
    french: numberToFrench(value),
    noteFr: notes?.[value]?.fr,
    noteFf: notes?.[value]?.ff,
  }));
}

export const NUMBERS_0_TO_100: ReferenceNumberItem[] = buildReferenceList(
  Array.from({ length: 101 }, (_, idx) => idx),
  {
    0: { fr: 'Zéro (aussi « bolum » selon la région)', ff: 'Meere (walla « bolum » e won e nokkuuji)' },
    6: { fr: 'Système quinaire : 5 + 1', ff: 'Limre joyi + go’o' },
    7: { fr: 'Système quinaire : 5 + 2', ff: 'Limre joyi + ɗiɗi' },
    8: { fr: 'Système quinaire : 5 + 3', ff: 'Limre joyi + tati' },
    9: { fr: 'Système quinaire : 5 + 4', ff: 'Limre joyi + nayi' },
    20: { fr: 'Terme propre au Pulaar pour vingt', ff: 'Helmere Pulaar heeriinde ngam 20' },
    100: { fr: 'Singulier : teemedere · Pluriel : teemedde', ff: 'Gooto : teemedere · Keewal : teemedde' },
  }
);

export const NUMBERS_HUNDREDS: ReferenceNumberItem[] = buildReferenceList(
  [100, 200, 300, 400, 500, 600, 700, 800, 900, 105, 250, 575, 999],
  {
    100: { fr: 'Forme singulière (1 centaine)', ff: 'Mbaydi gooto' },
    200: { fr: 'À partir de 200, « teemedere » devient « teemedde »', ff: 'Gila e 200, « teemedere » wonta « teemedde »' },
    105: { fr: 'Exemple composé : 100 + e + 5', ff: 'Yeru kawraaɗo : 100 + e + 5' },
    250: { fr: 'Exemple composé : 200 + e + 50', ff: 'Yeru kawraaɗo : 200 + e + 50' },
    575: { fr: 'Exemple composé : 500 + e + 70 + e + 5', ff: 'Yeru kawraaɗo : 500 + e + 70 + e + 5' },
    999: { fr: 'Plus grand nombre à trois chiffres', ff: 'Limre ɓurnde mawnude e limooje tati' },
  }
);

export const NUMBERS_THOUSANDS: ReferenceNumberItem[] = buildReferenceList(
  [1_000, 2_000, 3_000, 4_000, 5_000, 10_000, 20_000, 50_000, 100_000, 250_000, 500_000, 900_000],
  {
    1_000: { fr: 'Forme singulière : ujunere', ff: 'Mbaydi gooto : ujunere' },
    2_000: { fr: 'À partir de 2 000, « ujunere » devient « ujunaaje »', ff: 'Gila e 2 000, « ujunere » wonta « ujunaaje »' },
    10_000: { fr: 'Dix milliers', ff: 'Ujunaaje sappo' },
    100_000: { fr: 'Cent milliers', ff: 'Ujunaaje teemedere' },
  }
);

export const NUMBERS_MILLIONS: ReferenceNumberItem[] = buildReferenceList(
  [1_000_000, 2_000_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000, 100_000_000, 500_000_000, 1_000_000_000],
  {
    1_000_000: {
      fr: 'Forme courante : miliyoŋ (traditionnellement aussi « ujunere ujunaaje »)',
      ff: 'Mbaydi huutorteendi : miliyoŋ (walla « ujunere ujunaaje »)',
    },
    2_000_000: {
      fr: 'Pluriel : miliyoŋaaji',
      ff: 'Keewal : miliyoŋaaji',
    },
    1_000_000_000: {
      fr: 'Un milliard (pluriel : miliyaaruuji)',
      ff: 'Miliyaar gooto (keewal : miliyaaruuji)',
    },
  }
);

export const QUICK_CONVERTER_PRESETS: readonly number[] = [
  0,
  7,
  20,
  58,
  100,
  2026,
  15_000,
  1_000_000,
  2_500_000,
];
