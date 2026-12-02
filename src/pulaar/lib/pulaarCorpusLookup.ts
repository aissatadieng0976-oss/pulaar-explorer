// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type { CorpusEntry, PulaarVariantId, UILanguage } from '../types/pulaar';
import { PULAAR_VARIANTS } from '../data/variants';
import { PULAAR_GRAMMAR_TOPICS, PULAAR_VOCABULARY, READING_PASSAGES } from '../data/education';

export interface WordLookupMatch {
  id: string;
  corpusEntryId?: string;
  variantId?: PulaarVariantId;
  category?: string;
  pulaarText: string;
  translation: string;
  notes?: string;
  variantLabel: string;
  source: 'corpus_validated' | 'corpus_pending' | 'lexicon';
  validationsCount?: number;
  contributorName?: string;
  score: number;
}

export interface ExtractedWordSelection {
  word: string;
  rect: {
    top: number;
    bottom: number;
    left: number;
    right: number;
    width: number;
    height: number;
  };
}

/** Matches Pulaar letters (including ɓ, ɗ, ƴ, ŋ, ñ, ɲ, accents), glottal stops and intra-word apostrophes/hyphens */
const PULAAR_WORD_CHAR_RE = /[\p{L}\p{M}'’ʼʔ-]/u;

function cleanEdgePunctuation(raw: string): string {
  return raw
    .trim()
    .replace(/^[^a-zA-Z0-9\p{L}]+/u, '')
    .replace(/[^a-zA-Z0-9\p{L}’'ʔ]+$/u, '')
    .replace(/^['’-]+|['’-]+$/g, '')
    .trim();
}

/**
 * Normalizes case and apostrophes while keeping Pulaar orthographic distinctions (ɓ, ɗ, ƴ, ŋ, ñ, ɲ).
 */
export function normalizeStrictPulaar(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[’ʼ`]/g, "'")
    .trim();
}

/**
 * Folded phonetic/ASCII-tolerant normalizer so e.g. "jabbama" or "mbadda" matches "jaɓɓaama" / "mbadda".
 */
export function normalizeLoosePulaar(text: string): string {
  return normalizeStrictPulaar(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ɓ/g, 'b')
    .replace(/ɗ/g, 'd')
    .replace(/ƴ/g, 'y')
    .replace(/ŋ/g, 'n')
    .replace(/ɲ/g, 'n')
    .replace(/ñ/g, 'n')
    .replace(/ʔ/g, "'")
    .replace(/'/g, '');
}

function tokenizeWords(text: string): string[] {
  const matches = text.match(/[\p{L}\p{M}]+(?:['’ʼʔ-][\p{L}\p{M}]+)*/gu);
  return matches ? matches.map((w) => cleanEdgePunctuation(w)).filter(Boolean) : [];
}

/**
 * Extracts the complete Pulaar word selected by a double-click event inside a chat bubble,
 * expanding across glottal stops (’, ʔ) or special Pulaar characters if the browser split the word.
 */
export function extractWordFromDoubleClick(
  containerEl: HTMLElement | null
): ExtractedWordSelection | null {
  if (typeof window === 'undefined') return null;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;

  const range = sel.getRangeAt(0);
  if (containerEl && !containerEl.contains(range.commonAncestorContainer)) {
    return null;
  }

  let word = cleanEdgePunctuation(sel.toString());
  let effectiveRect = range.getBoundingClientRect();

  // Expand within a single text node if the browser broke a Pulaar word at ’ / ' / ʔ / -
  if (
    range.startContainer === range.endContainer &&
    range.startContainer.nodeType === Node.TEXT_NODE
  ) {
    const text = range.startContainer.textContent || '';
    let start = range.startOffset;
    let end = range.endOffset;

    while (start > 0 && PULAAR_WORD_CHAR_RE.test(text[start - 1])) {
      start -= 1;
    }
    while (end < text.length && PULAAR_WORD_CHAR_RE.test(text[end])) {
      end += 1;
    }

    const expanded = cleanEdgePunctuation(text.slice(start, end));
    if (expanded.length >= 2) {
      word = expanded;
      try {
        const expandedRange = document.createRange();
        expandedRange.setStart(range.startContainer, start);
        expandedRange.setEnd(range.startContainer, end);
        const nextRect = expandedRange.getBoundingClientRect();
        if (nextRect.width > 0 || nextRect.height > 0) {
          effectiveRect = nextRect;
        }
      } catch {
        // Keep original range rect
      }
    }
  }

  // Ignore single punctuation/digits or multi-sentence selections
  if (!word || word.length < 2 || word.length > 48 || /\s/.test(word)) {
    return null;
  }
  if (!/\p{L}/u.test(word)) {
    return null;
  }

  return {
    word,
    rect: {
      top: effectiveRect.top,
      bottom: effectiveRect.bottom,
      left: effectiveRect.left,
      right: effectiveRect.right,
      width: effectiveRect.width,
      height: effectiveRect.height,
    },
  };
}

function scoreTextMatch(
  queryStrict: string,
  queryLoose: string,
  targetText: string
): number {
  const targetTokens = tokenizeWords(targetText);
  let best = 0;

  for (const tok of targetTokens) {
    const tokStrict = normalizeStrictPulaar(tok);
    const tokLoose = normalizeLoosePulaar(tok);

    if (tokStrict === queryStrict) {
      best = Math.max(best, 100);
    } else if (tokLoose === queryLoose && queryLoose.length >= 2) {
      best = Math.max(best, 88);
    } else if (
      queryStrict.length >= 3 &&
      (tokStrict.startsWith(queryStrict) || queryStrict.startsWith(tokStrict)) &&
      Math.min(tokStrict.length, queryStrict.length) >= 3
    ) {
      best = Math.max(best, 70);
    } else if (
      queryLoose.length >= 4 &&
      (tokLoose.startsWith(queryLoose) || queryLoose.startsWith(tokLoose)) &&
      Math.min(tokLoose.length, queryLoose.length) >= 4
    ) {
      best = Math.max(best, 56);
    } else if (queryLoose.length >= 4 && tokLoose.includes(queryLoose)) {
      best = Math.max(best, 40);
    }
  }

  return best;
}

function getVariantDisplayName(variantId: PulaarVariantId, uiLanguage: UILanguage): string {
  const found = PULAAR_VARIANTS.find((v) => v.id === variantId);
  if (!found) return variantId;
  return uiLanguage === 'ff' ? found.nameFf : found.nameFr;
}

/**
 * Looks up a double-clicked Pulaar word across the live community corpus first,
 * complemented by PULAAR's built-in educational lexicon for core terms.
 */
export function lookupPulaarWordInCorpus(
  rawWord: string,
  corpusEntries: CorpusEntry[],
  activeVariantId: PulaarVariantId,
  uiLanguage: UILanguage
): WordLookupMatch[] {
  const queryStrict = normalizeStrictPulaar(rawWord);
  const queryLoose = normalizeLoosePulaar(rawWord);
  if (!queryStrict || queryStrict.length < 2) return [];

  const matches: WordLookupMatch[] = [];
  const seenKeys = new Set<string>();

  // 1. Search community corpus entries (primary source)
  for (const entry of corpusEntries) {
    const pulaarScore = scoreTextMatch(queryStrict, queryLoose, entry.pulaarText);
    const notesScore = entry.notes
      ? Math.round(scoreTextMatch(queryStrict, queryLoose, entry.notes) * 0.72)
      : 0;
    const sourceScore = Math.round(
      scoreTextMatch(queryStrict, queryLoose, entry.sourceText) * 0.55
    );

    const baseScore = Math.max(pulaarScore, notesScore, sourceScore);
    if (baseScore < 40) continue;

    let totalScore = baseScore + 25; // Prioritize community corpus
    if (entry.status === 'validated') totalScore += 14;
    if (entry.variantId === activeVariantId) totalScore += 10;
    if (pulaarScore > 0) totalScore += 8;

    const dedupeKey = `${normalizeLoosePulaar(entry.pulaarText)}|${normalizeLoosePulaar(entry.sourceText)}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    matches.push({
      id: `corpus-${entry.id}`,
      corpusEntryId: entry.id,
      variantId: entry.variantId,
      category: entry.category,
      pulaarText: entry.pulaarText,
      translation: entry.sourceText,
      notes: entry.notes || undefined,
      variantLabel: getVariantDisplayName(entry.variantId, uiLanguage),
      source: entry.status === 'validated' ? 'corpus_validated' : 'corpus_pending',
      validationsCount: entry.validationsCount,
      contributorName: entry.contributorName,
      score: totalScore,
    });
  }

  // 2. Search built-in Pulaar educational lexicon (vocab, reading highlights, grammar examples)
  for (const item of PULAAR_VOCABULARY) {
    const forms: { text: string; label: string; isPreferred: boolean }[] = [
      { text: item.fuutaTooro, label: 'Fuuta Tooro', isPreferred: activeVariantId === 'fuuta_tooro' },
      ...(item.foutaDjalon
        ? [{ text: item.foutaDjalon, label: 'Fouta-Djalon', isPreferred: activeVariantId === 'fouta_djalon' }]
        : []),
      ...(item.fulfuldeEast
        ? [
            {
              text: item.fulfuldeEast,
              label: 'Fulfulde (Est)',
              isPreferred: activeVariantId !== 'fuuta_tooro' && activeVariantId !== 'fouta_djalon',
            },
          ]
        : []),
    ];

    let bestForm = forms[0];
    let bestFormScore = 0;
    for (const form of forms) {
      const s = scoreTextMatch(queryStrict, queryLoose, form.text) + (form.isPreferred ? 4 : 0);
      if (s > bestFormScore) {
        bestFormScore = s;
        bestForm = form;
      }
    }

    const frScore = Math.round(scoreTextMatch(queryStrict, queryLoose, item.fr) * 0.5);
    const noteScore = item.noteFr
      ? Math.round(scoreTextMatch(queryStrict, queryLoose, item.noteFr) * 0.65)
      : 0;
    const rawScore = Math.max(bestFormScore, frScore, noteScore);

    if (rawScore >= 40) {
      const dedupeKey = `${normalizeLoosePulaar(bestForm.text)}|${normalizeLoosePulaar(item.fr)}`;
      if (!seenKeys.has(dedupeKey)) {
        seenKeys.add(dedupeKey);
        matches.push({
          id: `vocab-${item.id}`,
          pulaarText: bestForm.text,
          translation: item.fr,
          notes: item.noteFr,
          variantLabel: bestForm.label,
          source: 'lexicon',
          score: rawScore,
        });
      }
    }
  }

  for (const passage of READING_PASSAGES) {
    for (const hl of passage.vocabHighlights) {
      const s = scoreTextMatch(queryStrict, queryLoose, hl.word);
      if (s >= 45) {
        const dedupeKey = `${normalizeLoosePulaar(hl.word)}|${normalizeLoosePulaar(hl.meaningFr)}`;
        if (!seenKeys.has(dedupeKey)) {
          seenKeys.add(dedupeKey);
          matches.push({
            id: `reading-${passage.id}-${hl.word}`,
            pulaarText: hl.word,
            translation: hl.meaningFr,
            variantLabel: passage.variantLabel,
            source: 'lexicon',
            score: s + 12,
          });
        }
      }
    }
  }

  for (const lesson of PULAAR_GRAMMAR_TOPICS) {
    for (const ex of lesson.examples) {
      const s = scoreTextMatch(queryStrict, queryLoose, ex.pulaar);
      if (s >= 56) {
        const dedupeKey = `${normalizeLoosePulaar(ex.pulaar)}|${normalizeLoosePulaar(ex.fr)}`;
        if (!seenKeys.has(dedupeKey)) {
          seenKeys.add(dedupeKey);
          matches.push({
            id: `grammar-${lesson.id}-${ex.pulaar}`,
            pulaarText: ex.pulaar,
            translation: ex.fr,
            notes: uiLanguage === 'ff' ? ex.noteFf : ex.noteFr,
            variantLabel: uiLanguage === 'ff' ? lesson.titleFf : lesson.titleFr,
            source: 'lexicon',
            score: s + 4,
          });
        }
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 4);
}

function scoreQuickSearchField(
  queryStrict: string,
  queryLoose: string,
  queryTokens: string[],
  fieldText: string
): number {
  if (!fieldText) return 0;
  const fieldStrict = normalizeStrictPulaar(fieldText);
  const fieldLoose = normalizeLoosePulaar(fieldText);

  if (fieldStrict === queryStrict) return 120;
  if (fieldLoose === queryLoose) return 110;
  if (fieldStrict.startsWith(queryStrict)) return 96;
  if (fieldLoose.startsWith(queryLoose)) return 88;

  // Word-level exact/prefix match
  const tokenScore = scoreTextMatch(queryStrict, queryLoose, fieldText);
  if (tokenScore >= 70) return tokenScore;

  // Substring match for phrases or partial words (e.g. "jaara", "mbad", "bonj")
  if (fieldStrict.includes(queryStrict)) return 76;
  if (fieldLoose.includes(queryLoose)) return 68;

  // Multi-word query: check if all query tokens match somewhere in the field
  if (queryTokens.length > 1) {
    let matchedCount = 0;
    for (const qt of queryTokens) {
      if (qt.length >= 2 && fieldLoose.includes(qt)) {
        matchedCount += 1;
      }
    }
    if (matchedCount === queryTokens.length) return 72;
    if (matchedCount > 0) return Math.round((matchedCount / queryTokens.length) * 52);
  }

  return tokenScore;
}

/**
 * Instant multi-word search across the community corpus + built-in Pulaar lexicon
 * designed for the header quick-search dropdown without leaving the active chat.
 */
export function searchCorpusQuick(
  rawQuery: string,
  corpusEntries: CorpusEntry[],
  activeVariantId: PulaarVariantId,
  uiLanguage: UILanguage,
  limit = 8
): WordLookupMatch[] {
  const queryStrict = normalizeStrictPulaar(rawQuery);
  const queryLoose = normalizeLoosePulaar(rawQuery);

  // Empty query -> surface top validated entries (prioritizing active regional variant)
  if (!queryStrict) {
    const featured: WordLookupMatch[] = corpusEntries.map((entry) => {
      let score = entry.status === 'validated' ? 60 : 30;
      if (entry.variantId === activeVariantId) score += 25;
      score += Math.min(20, entry.validationsCount || 0);
      return {
        id: `corpus-${entry.id}`,
        pulaarText: entry.pulaarText,
        translation: entry.sourceText,
        notes: entry.notes || undefined,
        variantLabel: getVariantDisplayName(entry.variantId, uiLanguage),
        source: entry.status === 'validated' ? 'corpus_validated' : 'corpus_pending',
        validationsCount: entry.validationsCount,
        contributorName: entry.contributorName,
        score,
      };
    });
    return featured.sort((a, b) => b.score - a.score).slice(0, Math.min(5, limit));
  }

  const queryTokens = queryLoose.split(/\s+/).filter(Boolean);
  const matches: WordLookupMatch[] = [];
  const seenKeys = new Set<string>();

  for (const entry of corpusEntries) {
    const pScore = scoreQuickSearchField(queryStrict, queryLoose, queryTokens, entry.pulaarText);
    const sScore = Math.round(
      scoreQuickSearchField(queryStrict, queryLoose, queryTokens, entry.sourceText) * 0.92
    );
    const nScore = entry.notes
      ? Math.round(scoreQuickSearchField(queryStrict, queryLoose, queryTokens, entry.notes) * 0.72)
      : 0;

    const baseScore = Math.max(pScore, sScore, nScore);
    if (baseScore < 35) continue;

    let totalScore = baseScore + 24;
    if (entry.status === 'validated') totalScore += 12;
    if (entry.variantId === activeVariantId) totalScore += 10;
    if (pScore > 0) totalScore += 6;

    const dedupeKey = `${normalizeLoosePulaar(entry.pulaarText)}|${normalizeLoosePulaar(entry.sourceText)}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    matches.push({
      id: `corpus-${entry.id}`,
      pulaarText: entry.pulaarText,
      translation: entry.sourceText,
      notes: entry.notes || undefined,
      variantLabel: getVariantDisplayName(entry.variantId, uiLanguage),
      source: entry.status === 'validated' ? 'corpus_validated' : 'corpus_pending',
      validationsCount: entry.validationsCount,
      contributorName: entry.contributorName,
      score: totalScore,
    });
  }

  for (const item of PULAAR_VOCABULARY) {
    const forms: { text: string; label: string; isPreferred: boolean }[] = [
      { text: item.fuutaTooro, label: 'Fuuta Tooro', isPreferred: activeVariantId === 'fuuta_tooro' },
      ...(item.foutaDjalon
        ? [{ text: item.foutaDjalon, label: 'Fouta-Djalon', isPreferred: activeVariantId === 'fouta_djalon' }]
        : []),
      ...(item.fulfuldeEast
        ? [
            {
              text: item.fulfuldeEast,
              label: 'Fulfulde (Est)',
              isPreferred: activeVariantId !== 'fuuta_tooro' && activeVariantId !== 'fouta_djalon',
            },
          ]
        : []),
    ];

    let bestForm = forms[0];
    let bestFormScore = 0;
    for (const form of forms) {
      const s =
        scoreQuickSearchField(queryStrict, queryLoose, queryTokens, form.text) +
        (form.isPreferred ? 4 : 0);
      if (s > bestFormScore) {
        bestFormScore = s;
        bestForm = form;
      }
    }

    const frScore = Math.round(
      scoreQuickSearchField(queryStrict, queryLoose, queryTokens, item.fr) * 0.9
    );
    const enScore = Math.round(
      scoreQuickSearchField(queryStrict, queryLoose, queryTokens, item.en) * 0.78
    );
    const noteScore = item.noteFr
      ? Math.round(scoreQuickSearchField(queryStrict, queryLoose, queryTokens, item.noteFr) * 0.65)
      : 0;
    const rawScore = Math.max(bestFormScore, frScore, enScore, noteScore);

    if (rawScore >= 38) {
      const dedupeKey = `${normalizeLoosePulaar(bestForm.text)}|${normalizeLoosePulaar(item.fr)}`;
      if (!seenKeys.has(dedupeKey)) {
        seenKeys.add(dedupeKey);
        matches.push({
          id: `vocab-${item.id}`,
          pulaarText: bestForm.text,
          translation: item.fr,
          notes: item.noteFr,
          variantLabel: bestForm.label,
          source: 'lexicon',
          score: rawScore,
        });
      }
    }
  }

  for (const passage of READING_PASSAGES) {
    for (const hl of passage.vocabHighlights) {
      const pScore = scoreQuickSearchField(queryStrict, queryLoose, queryTokens, hl.word);
      const mScore = Math.round(
        scoreQuickSearchField(queryStrict, queryLoose, queryTokens, hl.meaningFr) * 0.85
      );
      const s = Math.max(pScore, mScore);
      if (s >= 42) {
        const dedupeKey = `${normalizeLoosePulaar(hl.word)}|${normalizeLoosePulaar(hl.meaningFr)}`;
        if (!seenKeys.has(dedupeKey)) {
          seenKeys.add(dedupeKey);
          matches.push({
            id: `reading-${passage.id}-${hl.word}`,
            pulaarText: hl.word,
            translation: hl.meaningFr,
            variantLabel: passage.variantLabel,
            source: 'lexicon',
            score: s + 8,
          });
        }
      }
    }
  }

  for (const lesson of PULAAR_GRAMMAR_TOPICS) {
    for (const ex of lesson.examples) {
      const pScore = scoreQuickSearchField(queryStrict, queryLoose, queryTokens, ex.pulaar);
      const fScore = Math.round(
        scoreQuickSearchField(queryStrict, queryLoose, queryTokens, ex.fr) * 0.85
      );
      const s = Math.max(pScore, fScore);
      if (s >= 48) {
        const dedupeKey = `${normalizeLoosePulaar(ex.pulaar)}|${normalizeLoosePulaar(ex.fr)}`;
        if (!seenKeys.has(dedupeKey)) {
          seenKeys.add(dedupeKey);
          matches.push({
            id: `grammar-${lesson.id}-${ex.pulaar}`,
            pulaarText: ex.pulaar,
            translation: ex.fr,
            notes: uiLanguage === 'ff' ? ex.noteFf : ex.noteFr,
            variantLabel: uiLanguage === 'ff' ? lesson.titleFf : lesson.titleFr,
            source: 'lexicon',
            score: s + 2,
          });
        }
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, limit);
}
