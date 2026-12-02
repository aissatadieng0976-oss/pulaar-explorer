// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import {
  DEFAULT_UNIVERSAL_LANG_CODE,
  getUniversalLanguageByCode,
  type UniversalLanguageOption,
} from '../data/universalLanguages';
import { translateInterface } from '@/lib/interface-translation.functions';

const STORAGE_CACHE_PREFIX = 'pulaar_univ_tr_v1_';
const MAX_ENTRIES_PER_LANG = 500;
const BATCH_MAX_SIZE = 32;

const memoryCache = new Map<string, Map<string, string>>();
const inFlightRequests = new Map<string, Promise<string>>();

let currentActiveLang: UniversalLanguageOption = getUniversalLanguageByCode(
  DEFAULT_UNIVERSAL_LANG_CODE
);

export function setActiveUniversalLanguageMeta(lang: UniversalLanguageOption): void {
  currentActiveLang = lang;
}

export function getActiveUniversalLanguageMeta(): UniversalLanguageOption {
  return currentActiveLang;
}

function getLangMap(langCode: string): Map<string, string> {
  let map = memoryCache.get(langCode);
  if (map) return map;
  map = new Map<string, string>();
  try {
    const raw = localStorage.getItem(`${STORAGE_CACHE_PREFIX}${langCode}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (parsed && typeof parsed === 'object') {
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'string') map.set(k, v);
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  memoryCache.set(langCode, map);
  return map;
}

let persistTimers: Record<string, number> = {};

function schedulePersistLangMap(langCode: string): void {
  if (typeof window === 'undefined') return;
  if (persistTimers[langCode]) return;
  persistTimers[langCode] = window.setTimeout(() => {
    delete persistTimers[langCode];
    try {
      const map = memoryCache.get(langCode);
      if (!map) return;
      const entries = Array.from(map.entries()).slice(-MAX_ENTRIES_PER_LANG);
      const obj: Record<string, string> = {};
      for (const [k, v] of entries) {
        obj[k] = v;
      }
      localStorage.setItem(`${STORAGE_CACHE_PREFIX}${langCode}`, JSON.stringify(obj));
    } catch {
      // Ignore quota errors
    }
  }, 900);
}

export function getCachedUniversalTranslation(langCode: string, sourceText: string): string | undefined {
  const clean = sourceText.trim();
  if (!clean) return sourceText;
  return getLangMap(langCode).get(clean);
}

const PROTECTED_EXACT = new Set([
  'Pulaagu',
  'EEH',
  'Charon',
  'Aissata yaya haajii Konte',
  'Papa Malick Dieng',
  'ISO',
  'FCFA',
  'XOF',
  'XAF',
  'EUR',
  'USD',
  'GNF',
  'MRU',
  'GMD',
]);

export function shouldSkipTranslationText(raw: string, targetLangCode: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 2) return true;
  if (PROTECTED_EXACT.has(trimmed)) return true;
  // Pure numbers, prices, timestamps, percentages, symbols, emojis, or 2-3 char uppercase codes
  if (/^[\d\s.,:;+\-–—/€$£¥%°×()[\]{}•·!?@#&*='"`~<>|]+$/.test(trimmed)) return true;
  if (/^[A-Z0-9]{1,3}$/.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^[0-9.,]+\s*(€|FCFA|XOF|XAF|USD|GNF|MRU|km²?|m²|%|×)$/i.test(trimmed)) return true;

  // Skip if text is ALREADY clearly in a non-Latin target script
  if (targetLangCode === 'ar' && /[\u0600-\u06FF]{3,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }
  if (targetLangCode === 'zh' && /[\u4E00-\u9FFF]{2,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }
  if (targetLangCode === 'ru' && /[\u0400-\u04FF]{3,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }
  if (targetLangCode === 'hi' && /[\u0900-\u097F]{2,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }
  if (targetLangCode === 'ja' && /[\u3040-\u30FF\u4E00-\u9FFF]{2,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }
  if (targetLangCode === 'ko' && /[\uAC00-\uD7AF]{2,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }
  if (targetLangCode === 'am' && /[\u1200-\u137F]{2,}/.test(trimmed) && !/[A-Za-zÀ-ÿ]{4,}/.test(trimmed)) {
    return true;
  }

  return false;
}

/**
 * Translates an array of texts into `lang` using `/api/translate/ui-batch`
 * with automatic deduplication, chunking, and memory + localStorage caching.
 */
export async function translateTextsForLanguage(
  texts: string[],
  lang: UniversalLanguageOption,
  signal?: AbortSignal
): Promise<string[]> {
  if (lang.code === 'fr' || texts.length === 0) {
    return texts;
  }

  const langMap = getLangMap(lang.code);
  const results: string[] = new Array(texts.length);
  const uncachedUnique: string[] = [];
  const uncachedSet = new Set<string>();
  const pendingPromises = new Map<string, Promise<string>>();

  for (let i = 0; i < texts.length; i++) {
    const raw = texts[i];
    const trimmed = raw.trim();
    if (!trimmed || shouldSkipTranslationText(trimmed, lang.code)) {
      results[i] = raw;
      continue;
    }
    const cached = langMap.get(trimmed);
    if (cached !== undefined) {
      results[i] = cached;
      continue;
    }
    const flightKey = `${lang.code}|${trimmed}`;
    const existingFlight = inFlightRequests.get(flightKey);
    if (existingFlight) {
      pendingPromises.set(trimmed, existingFlight);
      continue;
    }
    if (!uncachedSet.has(trimmed)) {
      uncachedSet.add(trimmed);
      uncachedUnique.push(trimmed);
    }
  }

  // Batch fetch uncached strings in chunks of BATCH_MAX_SIZE
  for (let offset = 0; offset < uncachedUnique.length; offset += BATCH_MAX_SIZE) {
    if (signal?.aborted) break;
    const batch = uncachedUnique.slice(offset, offset + BATCH_MAX_SIZE);

    const batchPromise = (async (): Promise<string[]> => {
      try {
        const data = await translateInterface({ data: { code: lang.code, texts: batch } });
        const out = Array.isArray(data.translations) ? data.translations : batch;
        if (!data.partialError) {
          for (let j = 0; j < batch.length; j++) {
            const tr = typeof out[j] === 'string' && out[j].trim() ? out[j].trim() : batch[j];
            langMap.set(batch[j], tr);
          }
          schedulePersistLangMap(lang.code);
        }
        return out;
      } catch {
        return batch;
      }
    })();

    // Register per-string in-flight promises so parallel callers share the same request
    batch.forEach((src, j) => {
      const key = `${lang.code}|${src}`;
      const p = batchPromise
        .then((arr) => (typeof arr[j] === 'string' && arr[j].trim() ? arr[j].trim() : src))
        .finally(() => {
          inFlightRequests.delete(key);
        });
      inFlightRequests.set(key, p);
      pendingPromises.set(src, p);
    });
  }

  // Wait for all pending strings
  if (pendingPromises.size > 0) {
    const entries = Array.from(pendingPromises.entries());
    const resolved = await Promise.all(entries.map(([, p]) => p));
    const resolvedMap = new Map<string, string>();
    entries.forEach(([src], idx) => {
      resolvedMap.set(src, resolved[idx]);
    });

    for (let i = 0; i < texts.length; i++) {
      if (results[i] !== undefined) continue;
      const trimmed = texts[i].trim();
      results[i] = resolvedMap.get(trimmed) ?? langMap.get(trimmed) ?? texts[i];
    }
  } else {
    for (let i = 0; i < texts.length; i++) {
      if (results[i] === undefined) {
        results[i] = texts[i];
      }
    }
  }

  return results;
}

/**
 * Translates a single text string into the active universal language if needed
 * (used before Gemini Charon TTS playback so audio matches the selected language/variant).
 */
export async function translateSingleTextForActiveLanguage(
  rawText: string,
  lang: UniversalLanguageOption = currentActiveLang,
  signal?: AbortSignal
): Promise<string> {
  const clean = rawText.trim();
  if (!clean || lang.code === 'fr' || shouldSkipTranslationText(clean, lang.code)) {
    return rawText;
  }
  const cached = getCachedUniversalTranslation(lang.code, clean);
  if (cached) return cached;
  const [translated] = await translateTextsForLanguage([clean], lang, signal);
  return translated || rawText;
}
