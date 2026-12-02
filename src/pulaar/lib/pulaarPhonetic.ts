// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
/**
 * Authentic Pulaar / Pular / Fulfulde Phonetic Transcription Layer for Voice Synthesis (Charon / Cedar).
 *
 * IMPORTANT:
 * - Official written Pulaar orthography (ɓ, ɗ, ƴ, ŋ, ñ, j, g, c, u, e, double vowels) is ALWAYS preserved on screen.
 * - `toPulaarPhonetic(text)` is executed strictly right before TTS audio synthesis so the voice engine
 *   articulates authentic West African Pulaar sounds without French phonetic distortion or letter spelling.
 * - `fixPulaarOrthography(text)` fixes known orthography errors (e.g., "Gikku" -> "Jikku").
 */

/**
 * Exact high-priority phonetic overrides for canonical cultural appellations and core terms.
 * Preserves initial capitalization automatically.
 */
const CANONICAL_PULAAR_PHONETICS: Record<string, string> = {
  // Core cultural & people appellations (harmonized)
  pulaaku: 'poulaakou',
  pulaagu: 'poulaagou',
  pulaar: 'poulaar',
  pular: 'poular',
  fulfulde: 'foulfouldé',
  pullo: 'poullo',
  puuloh: 'pouulo',
  puulo: 'pouulo',
  pouulo: 'pouulo',
  fulɓe: 'foulbé',
  fulbe: 'foulbé',
  peulh: 'peul',
  peulhs: 'peul',
  peul: 'peul',
  peuls: 'peul',

  // Core reference examples & greetings
  jikku: 'djikkou',
  gikku: 'djikkou',
  jikkuuji: 'djikkoudji',
  gikkuuji: 'djikkoudji',
  jaaraama: 'djaaraama',
  janngude: 'djanngoudé',
  janngugol: 'djanngougol',
  jannginoowo: 'djannginoowo',
  jokkondiral: 'djokkondiral',
  jabborgo: 'djabborgo',
  jaɓɓorgo: 'djabborgo',
  jaɓɓaama: 'djabbaama',
  jaɓɓaade: 'djabbaadé',
  jaɓɓaago: 'djabbaago',
  gite: 'guité',
  gendo: 'guéndo',
  gundo: 'goundo',
  ceedu: 'tchédou',
  cerno: 'tchérno',
  thierno: 'tchérno',
  suudu: 'soudou',
  debbo: 'débbo',
  neene: 'nééné',
  galle: 'gallé',
  mbadda: 'mbadda',
  ndiyam: 'ndiyam',
  njaayri: 'ndjaayri',
  ɗemngal: 'dèmngal',
  demngal: 'dèmngal',
  ñaam: 'gnaam',
  nyaam: 'gnaam',
  ñaamdu: 'gnaamdou',
  ŋari: 'ngari',
  fuuta: 'fouta',
  tooro: 'tooro',
  tinndi: 'tinndi',
  pinal: 'pinal',
  newaare: 'néwaaré',
  yeewtidde: 'yééwtiddé',
  ƴeewndo: 'yééwndo',
  firo: 'firo',
  golle: 'gollé',
  ñeeñal: 'gnéégnal',
  dumunnaaji: 'doumounnaadji',
  daabaaji: 'daabaadji',
  munyal: 'mougnal',
  semteende: 'sèmtééndé',
  ngoragu: 'ngoragou',
  hakkille: 'hakkillé',
  neɗɗaaku: 'néddaakou',
  neɗɗaagu: 'néddaagou',
  koɗaagu: 'kodaagou',
  goonga: 'goonga',
};

/**
 * Words recognized as Pulaar / Fulfulde / Peul when embedded inside French or English prose
 * so mixed sentences pronounce Pulaar terms authentically while leaving French/English words untouched.
 */
const KNOWN_EMBEDDED_PULAAR_WORDS = new Set<string>([
  ...Object.keys(CANONICAL_PULAAR_PHONETICS),
  'alhamdullilaahi',
  'bisimilla',
  'sehil',
  'baaba',
  'gorko',
  'suka',
  'maayo',
  'leydi',
  'waali',
  'ñalli',
  'mbaydi',
  'wuro',
  'ndonu',
  'aadaaji',
  'miɗo',
  'aɗa',
  'oɗo',
  'eɗen',
  'hiɗen',
  'ngonɗaa',
  'marsuɗaa',
  'fof',
  'tun',
  'gooto',
  'ɗiɗi',
  'tati',
  'nayi',
  'joyi',
  'jeegom',
  'jeeɗiɗi',
  'jeetati',
  'jeenayi',
  'sappo',
  'hiirde',
  'waalde',
  'kumpa',
  'taali',
  'jam',
  'sadel',
]);

/**
 * Corrects known Pulaar orthography mistakes for on-screen display as well as audio.
 * Specifically ensures "Gikku" (character/behavior) is written "Jikku".
 */
export function fixPulaarOrthography(text: string): string {
  if (!text) return '';
  return text.replace(/\b(G|g)ikku(uji)?\b/g, (_match, gChar: string, suffix = '') => {
    const jChar = gChar === 'G' ? 'J' : 'j';
    return `${jChar}ikku${suffix}`;
  });
}

function applyInitialCase(original: string, targetLower: string): string {
  if (!original || !targetLower) return targetLower;
  const firstChar = original[0];
  const isInitialUpper = firstChar !== firstChar.toLowerCase() && firstChar === firstChar.toUpperCase();
  if (!isInitialUpper) return targetLower;
  return targetLower[0].toUpperCase() + targetLower.slice(1);
}

/**
 * Converts a single Pulaar word into authentic phonetic spelling for voice synthesis.
 * Strictly idempotent: calling it twice yields the exact same phonetic output.
 */
function transcribePulaarWord(rawWord: string): string {
  if (!rawWord) return rawWord;

  // Normalize orthography error first ("Gikku" -> "Jikku")
  const corrected = fixPulaarOrthography(rawWord);

  // Strip internal apostrophes inside prenasalized clusters (m'b -> mb, n'd -> nd, n'j -> nj, n'g -> ng)
  const deApostrophed = corrected.replace(/([mn])['’ʼ]([bdjg])/gi, '$1$2');
  const lower = deApostrophed.toLowerCase();

  // Direct canonical lookup (covers Pulaaku, Pulaagu, Pulaar, Fulfulde, Pullo, Puuloh, Fulɓe, Peulh, Ceedu, Jikku, etc.)
  const canonicalHit = CANONICAL_PULAAR_PHONETICS[lower];
  if (canonicalHit) {
    return applyInitialCase(deApostrophed, canonicalHit);
  }

  let w = lower;

  // Rule 7: Special Pulaar letters (implosives & nasals) — never block or spell letters
  w = w
    .replace(/ɓ/g, 'b')
    .replace(/ɗ/g, 'd')
    .replace(/ƴ/g, 'y')
    .replace(/[ñɲ]/g, 'gn')
    .replace(/ny/g, 'gn')
    .replace(/ŋ/g, 'ng')
    .replace(/[ʔʼ]/g, '');

  // Harmonize soft final "-oh" lengthening (e.g. Puuloh -> Pouulo)
  w = w.replace(/uuloh\b/g, 'ouulo');

  // Rule 3: "c" (or "cc") ALWAYS pronounced "tch" (never "s" or "k"), idempotent if already "tch"
  w = w.replace(/(?<!t)c+h?/g, 'tch');

  // Rule 1: "j" (simple or double "jj") ALWAYS pronounced "dj" (never soft French "j"), idempotent if already "dj"
  w = w.replace(/(?<!d)j+/g, 'dj');

  // Rule 4: Vowel "u" / "uu" ALWAYS pronounced "ou" (never French rounded "u")
  // Skips "ou" and skips hard-g marker "gu" before e/é/è/i so the function is 100% idempotent
  w = w.replace(/(?<![og])u+|(?<=g)u+(?![eéèi])/g, 'ou');

  // Rule 5: Vowel "e" / "ee" ALWAYS pronounced clear open "é" (never silent French "e")
  // Before m + consonant (e.g., ɗemngal -> dèmngal), use "èm" to avoid French /ɑ̃/ nasalization
  w = w.replace(/e(?=m[bcdfgklmnpqrstvwyz])/g, 'è');
  w = w.replace(/ee/g, 'éé');
  w = w.replace(/e/g, 'é');

  // Rule 2: "g" (simple or double "gg") ALWAYS hard as in "gare", even before "e"/"é"/"è"/"i"
  // Notice "gn" has "n" after "g", so "gn" is never affected.
  w = w.replace(/(g+)(?=[eéèi])/g, '$1u');

  return applyInitialCase(deApostrophed, w);
}

/**
 * Checks whether a single token inside a French/English sentence is a Pulaar / Peul term
 * that should receive authentic Pulaar phonetic transcription before TTS.
 */
function isEmbeddedPulaarWord(word: string): boolean {
  const lower = word.toLowerCase();
  if (KNOWN_EMBEDDED_PULAAR_WORDS.has(lower)) return true;
  // Uniquely Pulaar Unicode letters (ɓ, ɗ, ƴ, ŋ, ñ, ɲ, ʔ)
  if (/[ɓɗƴŋñɲʔ]/i.test(word)) return true;
  // Classic Pulaar initial prenasalized clusters (mb-, nd-, nj-, ng-) — excluding French loanwords like "ng" acronym
  if (/^(?:mb|nd|nj|ng)[a-zàâéèêîôû]{2,}$/i.test(lower)) return true;
  // Doubled Pulaar long vowels aa or uu (never native in French)
  if (/(aa|uu)/i.test(lower) && !/^(sahel|baobab|vaudou|vacuum)$/i.test(lower)) return true;
  return false;
}

/**
 * Full automatic Pulaar phonetic transcription function executed immediately before voice synthesis (Charon / Cedar).
 *
 * Applies all 7 authentic Pulaar pronunciation rules + harmonized Peul/Fulɓe appellations:
 * 1. j / jj -> dj (Jikku / Gikku -> Djikkou, Jaaraama -> Djaaraama, Janngude -> Djanngoudé, Jokkondiral -> Djokkondiral, Jabborgo -> Djabborgo)
 * 2. g / gg -> always hard (Gite -> Guité, Gendo -> Guéndo, Gundo -> Goundo)
 * 3. c -> tch (Ceedu -> Tchédou, Cerno -> Tchérno)
 * 4. u / uu -> ou (Pulaar -> Poulaar, Pulaaku -> Poulaakou, Pulaagu -> Poulaagou, Suudu -> Soudou, Gundo -> Goundo)
 * 5. e / ee -> clear open é / è (Debbo -> Débbo, Neene -> Nééné, Galle -> Gallé, Ɗemngal -> Dèmngal)
 * 6. mb, nd, nj, ng -> fluidly linked prenasalized clusters (No mbadda, Ndiyam, Njaayri -> Ndjaayri, Ɗemngal -> Dèmngal), never spelled
 * 7. ñ/ny -> gn (Ñaam -> Gnaam), ŋ -> ng (Ŋari -> Ngari), ɓ/ɗ/ƴ -> smooth b/d/y
 * + Canonical appellations: Fulfulde -> Foulfouldé, Pullo -> Poullo, Puuloh -> Pouulo, Fulɓe -> Foulbé, Peulh -> Peul
 */
export function toPulaarPhonetic(text: string): string {
  if (!text) return '';

  // Fix orthography and clean prenasalized apostrophes before tokenizing
  const cleaned = fixPulaarOrthography(text)
    .replace(/([mn])['’ʼ]([bdjg])/gi, '$1$2')
    .replace(/[ʔʼ]/g, '');

  // Tokenize word runs (preserving punctuation, spaces, and numbers untouched)
  return cleaned.replace(/[\p{L}]+/gu, (token) => transcribePulaarWord(token));
}

/**
 * Selectively transcribes Pulaar / Pular / Fulfulde / Peulh words embedded inside French or English prose
 * right before TTS synthesis, leaving regular French/English words completely intact.
 */
export function applyPulaarPhoneticsToMixedText(text: string): string {
  if (!text) return '';
  const cleaned = fixPulaarOrthography(text);
  return cleaned.replace(/[\p{L}]+/gu, (token) => {
    if (!isEmbeddedPulaarWord(token)) return token;
    return transcribePulaarWord(token);
  });
}

/**
 * Unified pre-TTS speech transcription helper used by both client (Charon / audioStreamPlayer)
 * and server (/api/tts & /api/tts/stream).
 */
export function prepareSpeechTextForTts(
  text: string,
  language: 'fr' | 'ff' | 'en' | 'ar' | 'zh' | 'ru' = 'fr'
): string {
  if (!text) return '';
  if (language === 'ff') {
    return toPulaarPhonetic(text);
  }
  if (language === 'fr' || language === 'en') {
    return applyPulaarPhoneticsToMixedText(text);
  }
  return fixPulaarOrthography(text);
}
