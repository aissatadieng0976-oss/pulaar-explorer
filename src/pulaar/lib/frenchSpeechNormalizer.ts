/**
 * Natural French speech text normalizer & OS voice ranker.
 *
 * Goals:
 * - Never read raw Markdown tokens (#, **, `, |, URLs) aloud.
 * - Never spell abbreviations or symbols letter-by-letter unless requested.
 * - Read French numbers, currencies, hours, units, and honorifics smoothly and naturally.
 * - Preserve Pulaar orthography (ɓ, ɗ, ƴ, ŋ, ñ, ʔ, doubled vowels) untouched.
 */

import { fixPulaarOrthography } from './pulaarPhonetic.ts';

export function normalizeTextForSpeech(
  raw: string,
  language: 'fr' | 'ff' | 'en' | 'ar' | 'zh' | 'ru' = 'fr'
): string {
  if (!raw) return '';

  let text = fixPulaarOrthography(raw)
    // Strip code blocks & inline code backticks
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    // Strip markdown images and keep link labels only
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove raw URLs so TTS never spells "https deux points barre oblique..."
    .replace(/https?:\/\/[^\s)]+/gi, '')
    // Clean markdown headings, blockquotes, horizontal rules, table pipes, list markers
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
    .replace(/^[ \t]*>[ \t]?/gm, '')
    .replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, ' ')
    .replace(/^[ \t]*[-*•▪▸]\s+/gm, '')
    .replace(/\|/g, ', ')
    .replace(/(\*\*|__|\*|~~)/g, '')
    // Replace middots used as UI separators with gentle comma pauses
    .replace(/\s*·\s*/g, ', ')
    // Normalize typographic arrows
    .replace(/\s*[→➔➜]\s*/g, ', ')
    .replace(/\s*[—–]\s*/g, ', ');

  if (language === 'fr') {
    text = normalizeFrenchProse(text);
  }

  return text
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/,{2,}/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeFrenchProse(input: string): string {
  let text = input;

  // Compact French spaced thousands (e.g., "3 750", "1 250 000") so TTS reads a whole number
  // instead of pausing between digits ("trois... sept cent cinquante").
  text = text.replace(/(\d)[\u00A0\u202F ](\d{3})(?=\b|[\s,.;:!?€$%])/g, '$1$2');
  text = text.replace(/(\d)[\u00A0\u202F ](\d{3})(?=\b|[\s,.;:!?€$%])/g, '$1$2');

  // Currencies with decimals: "29,90 €" or "29.90 €" -> "9 euros 99"
  text = text.replace(/(\d+)[,.](\d{2})\s*€/g, '$1 euros $2');
  text = text.replace(/(\d+)\s*€/g, (_, n: string) =>
    Number(n) === 1 ? '1 euro' : `${n} euros`
  );
  text = text.replace(/€/g, ' euros ');

  // West/Central African & common currencies
  text = text.replace(/\bF\s*CFA\b/gi, 'francs CFA');
  text = text.replace(/\bFCFA\b/gi, 'francs CFA');
  text = text.replace(/\bXOF\b/g, 'francs CFA');
  text = text.replace(/\bXAF\b/g, 'francs CFA');
  text = text.replace(/\bGNF\b/g, 'francs guinéens');
  text = text.replace(/\bMRU\b/g, 'ouguiyas');
  text = text.replace(/\bGMD\b/g, 'dalasis');
  text = text.replace(/(\d+)[,.](\d{2})\s*\$/g, '$1 dollars $2');
  text = text.replace(/(\d+)\s*\$/g, '$1 dollars');

  // Hours: "14h30" -> "14 heures 30", "8h" -> "8 heures"
  text = text.replace(/\b(\d{1,2})\s*h\s*(\d{2})\b/gi, '$1 heures $2');
  text = text.replace(/\b(\d{1,2})\s*h\b/gi, '$1 heures');

  // Common French units & symbols
  text = text.replace(/\bkm²(?=\s|$|[.,;:!?])/gi, 'kilomètres carrés');
  text = text.replace(/\bm²(?=\s|$|[.,;:!?])/gi, 'mètres carrés');
  text = text.replace(/(\d+)\s*km(?=\s|$|[.,;:!?])/gi, '$1 kilomètres');
  text = text.replace(/(\d+)\s*cm\b/gi, '$1 centimètres');
  text = text.replace(/(\d+)\s*kg\b/gi, '$1 kilogrammes');
  text = text.replace(/(\d+)\s*°\s*C\b/gi, '$1 degrés Celsius');
  text = text.replace(/(\d+(?:[,.]\d+)?)\s*%/g, '$1 pour cent');
  text = text.replace(/\s*\/\s*mois\b/gi, ' par mois');
  text = text.replace(/\s*\/\s*jour\b/gi, ' par jour');
  text = text.replace(/\s*\/\s*an\b/gi, ' par an');

  // Common French honorifics & abbreviations (prevent awkward letter spelling)
  text = text.replace(/\bMmes\.\s*/g, 'Mesdames ');
  text = text.replace(/\bMme\.\s*/g, 'Madame ');
  text = text.replace(/\bMme\s+/g, 'Madame ');
  text = text.replace(/\bMlle\.\s*/g, 'Mademoiselle ');
  text = text.replace(/\bM\.\s+/g, 'Monsieur ');
  text = text.replace(/\bDr\.?\s+/g, 'Docteur ');
  text = text.replace(/\bPr\.?\s+/g, 'Professeur ');
  text = text.replace(/\benv\.\s*/gi, 'environ ');
  text = text.replace(/\bex\.\s*:/gi, 'par exemple :');
  text = text.replace(/\betc\./gi, 'et cetera');
  text = text.replace(/\b1er\b/g, 'premier');
  text = text.replace(/\b1ère\b/g, 'première');
  text = text.replace(/\b1re\b/g, 'première');
  text = text.replace(/\b2e\b/g, 'deuxième');
  text = text.replace(/\b3e\b/g, 'troisième');

  // Gentle pronunciation cue for "Pulaar" when embedded in French OS TTS
  // (leave "Pulaar" intact so native speakers recognize it, do not alter spelling)

  return text;
}

