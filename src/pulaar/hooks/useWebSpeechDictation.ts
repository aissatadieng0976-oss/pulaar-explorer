// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';
import { UI_STRINGS } from '../data/i18n';
import { isInEmbeddedIframe, isMicBlockedByIframePolicy } from '../components/VoiceControls';

interface BrowserSpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface BrowserSpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): BrowserSpeechRecognitionAlternative;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionResultList {
  readonly length: number;
  item(index: number): BrowserSpeechRecognitionResult;
  [index: number]: BrowserSpeechRecognitionResult;
}

interface BrowserSpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message?: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((ev: Event) => void) | null;
  onaudiostart: ((ev: Event) => void) | null;
  onspeechstart: ((ev: Event) => void) | null;
  onspeechend: ((ev: Event) => void) | null;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: ((ev: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

/**
 * Maps each Pulaar regional variant to its preferred BCP-47 speech recognition locale chain.
 * Starts with the exact Pulaar regional tag, then generic Fula ('ff'), and falls back to 'fr-FR'
 * ONLY if the browser explicitly rejects Pulaar with 'language-not-supported'.
 */
export function getPulaarSpeechLocales(variantId: PulaarVariantId): string[] {
  switch (variantId) {
    case 'fuuta_tooro':
      return ['ff-SN', 'ff', 'fr-FR'];
    case 'fouta_djalon':
      return ['ff-GN', 'ff', 'fr-FR'];
    case 'mali':
      return ['ff-ML', 'ff', 'fr-FR'];
    case 'niger':
      return ['ff-NE', 'ff', 'fr-FR'];
    case 'cameroun':
      return ['ff-CM', 'ff', 'fr-FR'];
    case 'nigeria':
      return ['ff-NG', 'ff', 'fr-FR'];
    case 'tchad':
      return ['ff-TD', 'ff', 'fr-FR'];
    case 'autres':
    default:
      return ['ff', 'ff-SN', 'fr-FR'];
  }
}

export type DictationLanguage = 'auto' | 'ff' | 'fr' | 'en' | 'ar' | 'zh' | 'ru';

export function getSpeechLocalesForLanguage(
  dictationLanguage: DictationLanguage,
  variantId: PulaarVariantId
): string[] {
  switch (dictationLanguage) {
    case 'fr':
      return ['fr-FR', 'fr'];
    case 'en':
      return ['en-US', 'en-GB', 'en'];
    case 'ar':
      return ['ar-SA', 'ar-MA', 'ar'];
    case 'zh':
      return ['zh-CN', 'zh'];
    case 'ru':
      return ['ru-RU', 'ru'];
    case 'auto': {
      const browserLang =
        typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'fr-FR';
      return Array.from(new Set([browserLang, 'fr-FR', ...getPulaarSpeechLocales(variantId)]));
    }
    case 'ff':
    default:
      return getPulaarSpeechLocales(variantId);
  }
}

function joinDictationParts(base: string, finalText: string, interimText: string): string {
  const parts: string[] = [];
  const trimmedBase = base.trimEnd();
  if (trimmedBase) parts.push(trimmedBase);
  const trimmedFinal = finalText.trim();
  if (trimmedFinal) parts.push(trimmedFinal);
  const trimmedInterim = interimText.trim();
  if (trimmedInterim) parts.push(trimmedInterim);
  return parts.join(' ');
}

export interface UseWebSpeechDictationOptions {
  variantId: PulaarVariantId;
  dictationLanguage?: DictationLanguage;
  uiLanguage: UILanguage;
  onTextChange: (nextText: string) => void;
  onError?: (message: string) => void;
  onNotice?: (message: string) => void;
}

export interface UseWebSpeechDictationReturn {
  isSupported: boolean;
  isListening: boolean;
  isSpeechDetected: boolean;
  interimTranscript: string;
  activeLocale: string;
  usedLocaleFallback: boolean;
  start: (currentText: string) => void;
  stop: () => void;
  abort: () => void;
  syncExternalText: (nextText: string) => void;
}

export function useWebSpeechDictation({
  variantId,
  dictationLanguage = 'ff',
  uiLanguage,
  onTextChange,
  onError,
  onNotice,
}: UseWebSpeechDictationOptions): UseWebSpeechDictationReturn {
  const [isSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionConstructor()));
  const [isListening, setIsListening] = useState(false);
  const [isSpeechDetected, setIsSpeechDetected] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [activeLocale, setActiveLocale] = useState<string>(
    () => getSpeechLocalesForLanguage(dictationLanguage, variantId)[0]
  );
  const [usedLocaleFallback, setUsedLocaleFallback] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const sessionIdRef = useRef(0);
  const baseTextRef = useRef('');
  const finalSegmentsRef = useRef('');
  const lastSeenResultLengthRef = useRef(0);
  const resultStartIndexRef = useRef(0);
  const localeChainRef = useRef<string[]>(
    getSpeechLocalesForLanguage(dictationLanguage, variantId)
  );
  const localeIndexRef = useRef(0);
  const manualStopRef = useRef(false);

  const onTextChangeRef = useRef(onTextChange);
  onTextChangeRef.current = onTextChange;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const onNoticeRef = useRef(onNotice);
  onNoticeRef.current = onNotice;
  const uiLanguageRef = useRef(uiLanguage);
  uiLanguageRef.current = uiLanguage;
  const dictationLanguageRef = useRef<DictationLanguage>(dictationLanguage);
  dictationLanguageRef.current = dictationLanguage;

  // Keep default display locale aligned when dictation language or variant changes while idle
  useEffect(() => {
    const chain = getSpeechLocalesForLanguage(dictationLanguage, variantId);
    localeChainRef.current = chain;
    if (!isListening) {
      setActiveLocale(chain[0]);
      setUsedLocaleFallback(false);
    }
  }, [dictationLanguage, variantId, isListening]);

  const clearRecognitionInstance = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      rec.onstart = null;
      rec.onaudiostart = null;
      rec.onspeechstart = null;
      rec.onspeechend = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      recognitionRef.current = null;
    }
  }, []);

  const abort = useCallback(() => {
    sessionIdRef.current += 1;
    manualStopRef.current = true;
    const rec = recognitionRef.current;
    clearRecognitionInstance();
    if (rec) {
      try {
        rec.abort();
      } catch {
        // Ignore if already stopped
      }
    }
    setIsListening(false);
    setIsSpeechDetected(false);
    setInterimTranscript('');
  }, [clearRecognitionInstance]);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        abort();
      }
    } else {
      setIsListening(false);
      setIsSpeechDetected(false);
      setInterimTranscript('');
    }
  }, [abort]);

  const launchRecognition = useCallback(
    (sessionId: number, localeIdx: number) => {
      const Ctor = getSpeechRecognitionConstructor();
      const t = UI_STRINGS[uiLanguageRef.current];
      if (!Ctor) {
        onErrorRef.current?.(t.webSpeechUnsupported);
        return;
      }

      const chain = localeChainRef.current;
      const locale = chain[localeIdx] || (dictationLanguageRef.current === 'fr' ? 'fr-FR' : 'ff-SN');
      localeIndexRef.current = localeIdx;
      lastSeenResultLengthRef.current = 0;
      resultStartIndexRef.current = 0;

      const isFallbackLocale =
        dictationLanguageRef.current === 'ff' && !locale.toLowerCase().startsWith('ff');
      setActiveLocale(locale);
      setUsedLocaleFallback(isFallbackLocale);

      clearRecognitionInstance();

      const recognition = new Ctor();
      recognition.lang = locale;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        if (sessionIdRef.current !== sessionId) return;
        setIsListening(true);
        if (isFallbackLocale) {
          onNoticeRef.current?.(t.webSpeechFallbackNotice);
        }
      };

      recognition.onspeechstart = () => {
        if (sessionIdRef.current !== sessionId) return;
        setIsSpeechDetected(true);
      };

      recognition.onspeechend = () => {
        if (sessionIdRef.current !== sessionId) return;
        setIsSpeechDetected(false);
      };

      recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
        if (sessionIdRef.current !== sessionId) return;
        setIsSpeechDetected(true);
        lastSeenResultLengthRef.current = event.results.length;

        let sessionFinal = '';
        let sessionInterim = '';
        const startIdx = Math.min(resultStartIndexRef.current, event.results.length);
        for (let i = startIdx; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (!text) continue;
          if (result.isFinal) {
            sessionFinal += `${text} `;
          } else {
            sessionInterim += text;
          }
        }

        finalSegmentsRef.current = sessionFinal.trim();
        const trimmedInterim = sessionInterim.trim();
        setInterimTranscript(trimmedInterim);

        const nextComposed = joinDictationParts(
          baseTextRef.current,
          finalSegmentsRef.current,
          trimmedInterim
        );
        onTextChangeRef.current(nextComposed);
      };

      recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        if (sessionIdRef.current !== sessionId) return;
        const code = event.error || '';
        const strings = UI_STRINGS[uiLanguageRef.current];

        if (code === 'aborted') {
          return;
        }

        // Automatically try the next locale in the Pulaar fallback chain if browser rejects ff-XX
        if (code === 'language-not-supported' && localeIdx + 1 < chain.length) {
          clearRecognitionInstance();
          try {
            recognition.abort();
          } catch {
            // Ignore
          }
          launchRecognition(sessionId, localeIdx + 1);
          return;
        }

        manualStopRef.current = true;
        setIsListening(false);
        setIsSpeechDetected(false);
        setInterimTranscript('');

        if (code === 'not-allowed' || code === 'service-not-allowed') {
          if (isMicBlockedByIframePolicy() || isInEmbeddedIframe()) {
            onErrorRef.current?.(strings.micIframeBlocked);
          } else {
            onErrorRef.current?.(strings.micDeniedHelp);
          }
        } else if (code === 'audio-capture') {
          onErrorRef.current?.(strings.micNotFound);
        } else if (code === 'no-speech') {
          onNoticeRef.current?.(strings.webSpeechNoSpeech);
        } else if (code === 'network') {
          onErrorRef.current?.(strings.webSpeechNetworkError);
        } else {
          onErrorRef.current?.(strings.webSpeechUnsupported);
        }
      };

      recognition.onend = () => {
        if (sessionIdRef.current !== sessionId) return;
        // Commit whatever final text was collected
        if (finalSegmentsRef.current) {
          baseTextRef.current = joinDictationParts(
            baseTextRef.current,
            finalSegmentsRef.current,
            ''
          );
          finalSegmentsRef.current = '';
        }
        clearRecognitionInstance();
        setIsListening(false);
        setIsSpeechDetected(false);
        setInterimTranscript('');
      };

      try {
        recognition.start();
      } catch (err) {
        clearRecognitionInstance();
        setIsListening(false);
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('not allowed')) {
          onErrorRef.current?.(t.micDeniedHelp);
        } else {
          onErrorRef.current?.(t.webSpeechUnsupported);
        }
      }
    },
    [clearRecognitionInstance]
  );

  const start = useCallback(
    (currentText: string) => {
      const t = UI_STRINGS[uiLanguageRef.current];
      const isLocal =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

      if (typeof window !== 'undefined' && !window.isSecureContext && !isLocal) {
        onErrorRef.current?.(t.micInsecureContext);
        return;
      }

      if (!getSpeechRecognitionConstructor()) {
        onErrorRef.current?.(t.webSpeechUnsupported);
        return;
      }

      onErrorRef.current?.('');
      onNoticeRef.current?.('');

      const nextSessionId = sessionIdRef.current + 1;
      sessionIdRef.current = nextSessionId;
      manualStopRef.current = false;
      baseTextRef.current = currentText;
      finalSegmentsRef.current = '';
      localeChainRef.current = getSpeechLocalesForLanguage(dictationLanguage, variantId);

      launchRecognition(nextSessionId, 0);
    },
    [dictationLanguage, launchRecognition, variantId]
  );

  /**
   * Keeps baseTextRef synchronized if the user manually edits or inserts a Pulaar letter
   * (ɓ, ɗ, ŋ, ɲ, ƴ, ʔ) while dictation is active.
   */
  const syncExternalText = useCallback((nextText: string) => {
    baseTextRef.current = nextText;
    finalSegmentsRef.current = '';
    resultStartIndexRef.current = lastSeenResultLengthRef.current;
    setInterimTranscript('');
  }, []);

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      const rec = recognitionRef.current;
      clearRecognitionInstance();
      if (rec) {
        try {
          rec.abort();
        } catch {
          // Ignore on unmount
        }
      }
    };
  }, [clearRecognitionInstance]);

  return {
    isSupported,
    isListening,
    isSpeechDetected,
    interimTranscript,
    activeLocale,
    usedLocaleFallback,
    start,
    stop,
    abort,
    syncExternalText,
  };
}
