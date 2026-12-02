import type { PulaarVariantId } from '../types/pulaar';

export interface PulaarSpecialCharInfo {
  lower: string;
  upper: string;
  nameFr: string;
  nameEn: string;
  shortcuts: string[];
  examplePulaar: string;
  exampleFr: string;
}

export const PULAAR_SPECIAL_LETTERS: PulaarSpecialCharInfo[] = [
  {
    lower: 'ɓ',
    upper: 'Ɓ',
    nameFr: 'b implosif (b croisé)',
    nameEn: 'Implosive b',
    shortcuts: ["b'", 'bh'],
    examplePulaar: 'ɓiɗɗo',
    exampleFr: 'enfant',
  },
  {
    lower: 'ɗ',
    upper: 'Ɗ',
    nameFr: 'd implosif (d croisé)',
    nameEn: 'Implosive d',
    shortcuts: ["d'", 'dh'],
    examplePulaar: 'ɗemngal',
    exampleFr: 'langue',
  },
  {
    lower: 'ŋ',
    upper: 'Ŋ',
    nameFr: 'eng (n vélaire)',
    nameEn: 'Velar nasal eng',
    shortcuts: ["ng'", 'nh'],
    examplePulaar: 'ŋari',
    exampleFr: 'beauté, élégance',
  },
  {
    lower: 'ñ',
    upper: 'Ñ',
    nameFr: 'n palatal (ny / ɲ)',
    nameEn: 'Palatal nasal',
    shortcuts: ['ny', "n'", 'ɲ'],
    examplePulaar: 'ñaamde',
    exampleFr: 'manger',
  },
  {
    lower: 'ƴ',
    upper: 'Ƴ',
    nameFr: 'y glottalisé (y croisé)',
    nameEn: 'Glottalized y',
    shortcuts: ["y'", 'yh'],
    examplePulaar: 'ƴiiƴam',
    exampleFr: 'sang',
  },
];

export interface OrthographyConversionResult {
  output: string;
  replacementsCount: number;
  appliedRules: Array<{ from: string; to: string; count: number }>;
}

interface ConversionRule {
  pattern: RegExp;
  replacement: string;
  labelFrom: string;
  labelTo: string;
}

/**
 * Règles orthographiques déterministes (SANS invention de mots).
 * Convertit uniquement les digrammes/raccourcis usuels de saisie clavier ASCII
 * vers les véritables caractères Unicode de l'alphabet pulaar officiel (UNESCO / Bamako 1966).
 */
const CONVERSION_RULES: ConversionRule[] = [
  // Apostrophe / h-digraphs (explicit markers first)
  { pattern: /NG['’]/g, replacement: 'Ŋ', labelFrom: "NG'", labelTo: 'Ŋ' },
  { pattern: /Ng['’]/g, replacement: 'Ŋ', labelFrom: "Ng'", labelTo: 'Ŋ' },
  { pattern: /ng['’]/g, replacement: 'ŋ', labelFrom: "ng'", labelTo: 'ŋ' },
  { pattern: /B['’]/g, replacement: 'Ɓ', labelFrom: "B'", labelTo: 'Ɓ' },
  { pattern: /b['’]/g, replacement: 'ɓ', labelFrom: "b'", labelTo: 'ɓ' },
  { pattern: /D['’]/g, replacement: 'Ɗ', labelFrom: "D'", labelTo: 'Ɗ' },
  { pattern: /d['’]/g, replacement: 'ɗ', labelFrom: "d'", labelTo: 'ɗ' },
  { pattern: /Y['’]/g, replacement: 'Ƴ', labelFrom: "Y'", labelTo: 'Ƴ' },
  { pattern: /y['’]/g, replacement: 'ƴ', labelFrom: "y'", labelTo: 'ƴ' },
  { pattern: /N['’]/g, replacement: 'Ñ', labelFrom: "N'", labelTo: 'Ñ' },
  { pattern: /n['’]/g, replacement: 'ñ', labelFrom: "n'", labelTo: 'ñ' },
  // Classical bh / dh / yh / nh / ny / ɲ conventions (optional mode or default)
  { pattern: /BH/g, replacement: 'Ɓ', labelFrom: 'BH', labelTo: 'Ɓ' },
  { pattern: /Bh/g, replacement: 'Ɓ', labelFrom: 'Bh', labelTo: 'Ɓ' },
  { pattern: /bh/g, replacement: 'ɓ', labelFrom: 'bh', labelTo: 'ɓ' },
  { pattern: /DH/g, replacement: 'Ɗ', labelFrom: 'DH', labelTo: 'Ɗ' },
  { pattern: /Dh/g, replacement: 'Ɗ', labelFrom: 'Dh', labelTo: 'Ɗ' },
  { pattern: /dh/g, replacement: 'ɗ', labelFrom: 'dh', labelTo: 'ɗ' },
  { pattern: /YH/g, replacement: 'Ƴ', labelFrom: 'YH', labelTo: 'Ƴ' },
  { pattern: /Yh/g, replacement: 'Ƴ', labelFrom: 'Yh', labelTo: 'Ƴ' },
  { pattern: /yh/g, replacement: 'ƴ', labelFrom: 'yh', labelTo: 'ƴ' },
  { pattern: /NH/g, replacement: 'Ŋ', labelFrom: 'NH', labelTo: 'Ŋ' },
  { pattern: /Nh/g, replacement: 'Ŋ', labelFrom: 'Nh', labelTo: 'Ŋ' },
  { pattern: /nh/g, replacement: 'ŋ', labelFrom: 'nh', labelTo: 'ŋ' },
  { pattern: /NY/g, replacement: 'Ñ', labelFrom: 'NY', labelTo: 'Ñ' },
  { pattern: /Ny/g, replacement: 'Ñ', labelFrom: 'Ny', labelTo: 'Ñ' },
  { pattern: /ny/g, replacement: 'ñ', labelFrom: 'ny', labelTo: 'ñ' },
];

export function convertToPulaarOrthography(
  input: string,
  options: { useDigraphs?: boolean; palatalStyle?: 'ñ' | 'ɲ' } = {}
): OrthographyConversionResult {
  const { useDigraphs = true, palatalStyle = 'ñ' } = options;
  let current = input;
  let totalCount = 0;
  const ruleCounts = new Map<string, { from: string; to: string; count: number }>();

  const activeRules = useDigraphs ? CONVERSION_RULES : CONVERSION_RULES.slice(0, 11);

  for (const rule of activeRules) {
    const targetReplacement =
      palatalStyle === 'ɲ' && rule.replacement === 'ñ'
        ? 'ɲ'
        : palatalStyle === 'ɲ' && rule.replacement === 'Ñ'
        ? 'Ɲ'
        : rule.replacement;

    const matches = current.match(rule.pattern);
    if (matches && matches.length > 0) {
      current = current.replace(rule.pattern, targetReplacement);
      totalCount += matches.length;
      const key = `${rule.labelFrom}->${targetReplacement}`;
      const existing = ruleCounts.get(key);
      if (existing) {
        existing.count += matches.length;
      } else {
        ruleCounts.set(key, {
          from: rule.labelFrom,
          to: targetReplacement,
          count: matches.length,
        });
      }
    }
  }

  // Normalize existing ɲ <-> ñ if user explicitly toggles palatal convention
  if (palatalStyle === 'ñ') {
    const matchesLower = current.match(/ɲ/g);
    const matchesUpper = current.match(/Ɲ/g);
    if (matchesLower) {
      current = current.replace(/ɲ/g, 'ñ');
      totalCount += matchesLower.length;
      ruleCounts.set('ɲ->ñ', { from: 'ɲ', to: 'ñ', count: matchesLower.length });
    }
    if (matchesUpper) {
      current = current.replace(/Ɲ/g, 'Ñ');
      totalCount += matchesUpper.length;
      ruleCounts.set('Ɲ->Ñ', { from: 'Ɲ', to: 'Ñ', count: matchesUpper.length });
    }
  } else if (palatalStyle === 'ɲ') {
    const matchesLower = current.match(/ñ/g);
    const matchesUpper = current.match(/Ñ/g);
    if (matchesLower) {
      current = current.replace(/ñ/g, 'ɲ');
      totalCount += matchesLower.length;
      ruleCounts.set('ñ->ɲ', { from: 'ñ', to: 'ɲ', count: matchesLower.length });
    }
    if (matchesUpper) {
      current = current.replace(/Ñ/g, 'Ɲ');
      totalCount += matchesUpper.length;
      ruleCounts.set('Ñ->Ɲ', { from: 'Ñ', to: 'Ɲ', count: matchesUpper.length });
    }
  }

  return {
    output: current,
    replacementsCount: totalCount,
    appliedRules: Array.from(ruleCounts.values()),
  };
}

export function convertPulaarToAsciiShortcuts(input: string): string {
  return input
    .replace(/Ɓ/g, "B'")
    .replace(/ɓ/g, "b'")
    .replace(/Ɗ/g, "D'")
    .replace(/ɗ/g, "d'")
    .replace(/Ŋ/g, "Ng'")
    .replace(/ŋ/g, "ng'")
    .replace(/Ñ|Ɲ/g, 'Ny')
    .replace(/ñ|ɲ/g, 'ny')
    .replace(/Ƴ/g, "Y'")
    .replace(/ƴ/g, "y'");
}

export const VERIFIED_CONVERTER_SAMPLES: Array<{
  label: string;
  asciiInput: string;
  glossFr: string;
}> = [
  {
    label: 'Salutation & apprentissage',
    asciiInput: "A jaaraama ! Mid'o yid'i janngude d'emngal pulaar.",
    glossFr: 'Merci / Bienvenue ! Je veux apprendre la langue pulaar.',
  },
  {
    label: 'Humanité & patience',
    asciiInput: "Ned'd'aaku e munyal ko d'ad'i pulaagu.",
    glossFr: 'L’humanité et la patience sont les racines du pulaagu.',
  },
  {
    label: 'Enfants & repas',
    asciiInput: "B'ib'b'e men ina nyaama e jam.",
    glossFr: 'Nos enfants mangent en paix.',
  },
  {
    label: 'Question polie',
    asciiInput: "Hol no mbad'd'aa ? Jam tan, on jaaraama.",
    glossFr: 'Comment vas-tu ? En paix seulement, merci.',
  },
];

export interface VerifiedRegionalEquivalence {
  id: string;
  conceptFr: string;
  conceptEn: string;
  category: 'greeting' | 'gratitude' | 'daily' | 'values';
  forms: Partial<Record<PulaarVariantId, string>>;
  noteFr: string;
  noteEn: string;
}

/**
 * Équivalences régionales STRICTEMENT VÉRIFIÉES entre variantes Pulaar / Fulfulde.
 * Aucune cellule incertaine n'est remplie : les cases sans forme attestée restent
 * volontairement absentes (et jamais inventées).
 */
export const VERIFIED_REGIONAL_EQUIVALENCES: VerifiedRegionalEquivalence[] = [
  {
    id: 'eq-how-are-you',
    conceptFr: 'Comment vas-tu ?',
    conceptEn: 'How are you?',
    category: 'greeting',
    forms: {
      fuuta_tooro: 'No mbadda ? / Aɗa e jam ?',
      fouta_djalon: 'No marsuɗaa ? / Hiɗa selli ?',
      mali: 'Jam waali ? / No ngonɗaa ?',
      cameroun: 'No mbaddaa ? / Jam na ?',
      niger: 'Jam waali ? / Aɗa e jam ?',
    },
    noteFr: 'Les formules varient fortement entre Fuuta Tooro et Fouta-Djalon, tout en restant ancrées dans la paix (jam).',
    noteEn: 'Greetings vary noticeably between Fuuta Tooro and Fouta-Djalon, while staying rooted in peace (jam).',
  },
  {
    id: 'eq-peace-only',
    conceptFr: 'La paix seulement (très bien)',
    conceptEn: 'Peace only (I am well)',
    category: 'greeting',
    forms: {
      fuuta_tooro: 'Jam tan',
      fouta_djalon: 'Jam tun',
      mali: 'Jam tan',
      cameroun: 'Jam tan',
      niger: 'Jam tan',
    },
    noteFr: 'Réponse universelle dans tout l’espace peul : « tan » (Fuuta Tooro/Maasina) correspond à « tun » au Fouta-Djalon.',
    noteEn: 'Universal response across Fulfulde/Pulaar: "tan" corresponds to "tun" in Fouta-Djalon.',
  },
  {
    id: 'eq-thank-you-much',
    conceptFr: 'Merci beaucoup',
    conceptEn: 'Thank you very much',
    category: 'gratitude',
    forms: {
      fuuta_tooro: 'A jaaraama sanne',
      fouta_djalon: 'On jaaraama buy / A jaaraama buy',
      mali: 'A jaaraama sanne / Usoko',
      cameroun: 'Useko / A jaaraama masin',
    },
    noteFr: '« Sanne » (Fuuta Tooro), « buy » (Fouta-Djalon) et « masin » (Adamawa / Cameroun) marquent l’intensité (« beaucoup »).',
    noteEn: '"Sanne" (Fuuta Tooro), "buy" (Fouta-Djalon), and "masin" (Adamawa / Cameroon) express "very much".',
  },
  {
    id: 'eq-i-want',
    conceptFr: 'Je veux / Je souhaite',
    conceptEn: 'I want / I wish',
    category: 'daily',
    forms: {
      fuuta_tooro: 'Miɗo yiɗi',
      fouta_djalon: 'Miɗo faalaa',
      mali: 'Miɗo yiɗi',
      cameroun: 'Mi yiɗi',
      niger: 'Miɗo yiɗi',
    },
    noteFr: '« Yiɗde » (aimer/vouloir) est pan-pulaar ; « faalaade » est caractéristique du Pular du Fouta-Djalon.',
    noteEn: '"Yiɗde" is pan-Pulaar, whereas "faalaade" is characteristic of Fouta-Djalon Pular.',
  },
  {
    id: 'eq-welcome',
    conceptFr: 'Bienvenue',
    conceptEn: 'Welcome',
    category: 'greeting',
    forms: {
      fuuta_tooro: 'Bisimilla / A jaaraama',
      fouta_djalon: 'On jaɓɓaama / Bisimillaa',
      mali: 'Bisimilla / A jaɓɓaama',
      cameroun: 'A jaɓɓaama / Marhaba',
    },
    noteFr: 'L’hospitalité (koɗaagu) s’exprime avec chaleur dès l’accueil.',
    noteEn: 'Hospitality (koɗaagu) is expressed warmly upon arrival.',
  },
  {
    id: 'eq-water',
    conceptFr: 'Eau',
    conceptEn: 'Water',
    category: 'daily',
    forms: {
      fuuta_tooro: 'Ndiyam',
      fouta_djalon: 'Ndiyan',
      mali: 'Ndiyam',
      cameroun: 'Ndiyam',
      niger: 'Ndiyam',
    },
    noteFr: 'La finale nasale « -m » devient régulièrement « -n » en Pular du Fouta-Djalon (ndiyam → ndiyan).',
    noteEn: 'Final "-m" regularly shifts to "-n" in Fouta-Djalon Pular (ndiyam → ndiyan).',
  },
  {
    id: 'eq-humanity',
    conceptFr: 'Humanité / Dignité',
    conceptEn: 'Humanity / Dignity',
    category: 'values',
    forms: {
      fuuta_tooro: 'Neɗɗaaku',
      fouta_djalon: 'Neɗɗaaku',
      mali: 'Neɗɗaaku',
      cameroun: 'Neɗɗaaku',
      niger: 'Neɗɗaaku',
    },
    noteFr: 'Terme fondamental partagé dans tout le monde peul, socle éthique du Pulaagu.',
    noteEn: 'Core shared term across the Fulani world, ethical pillar of Pulaagu.',
  },
  {
    id: 'eq-patience',
    conceptFr: 'Patience / Maîtrise de soi',
    conceptEn: 'Patience / Self-control',
    category: 'values',
    forms: {
      fuuta_tooro: 'Munyal',
      fouta_djalon: 'Muñal / Munyal',
      mali: 'Munyal',
      cameroun: 'Munyal',
      niger: 'Munyal',
    },
    noteFr: 'Valeur cardinale partagée par toutes les variantes régionales.',
    noteEn: 'Cardinal value shared across all regional variants.',
  },
];
