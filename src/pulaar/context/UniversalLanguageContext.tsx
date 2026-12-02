import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_UNIVERSAL_LANG_CODE,
  getUniversalLanguageByCode,
  type UniversalLanguageOption,
} from '../data/universalLanguages';
import {
  getCachedUniversalTranslation,
  setActiveUniversalLanguageMeta,
  shouldSkipTranslationText,
  translateTextsForLanguage,
} from '../lib/universalTranslator';

const STORAGE_KEY_UNIVERSAL_LANG = 'pulaar_universal_lang_v1';

interface UniversalLanguageContextValue {
  universalLangCode: string;
  activeLang: UniversalLanguageOption;
  setUniversalLangCode: (code: string) => void;
  isTranslatingScreen: boolean;
}

const UniversalLanguageContext = createContext<UniversalLanguageContextValue>({
  universalLangCode: DEFAULT_UNIVERSAL_LANG_CODE,
  activeLang: getUniversalLanguageByCode(DEFAULT_UNIVERSAL_LANG_CODE),
  setUniversalLangCode: () => undefined,
  isTranslatingScreen: false,
});

interface TrackedTextRecord {
  original: string;
  lastApplied: string;
}

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'SVG',
  'PATH',
  'CODE',
  'PRE',
  'TEXTAREA',
  'INPUT',
  'IFRAME',
]);

const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'] as const;

function isInsideNoTranslate(node: Node | null): boolean {
  let el: HTMLElement | null =
    node instanceof HTMLElement ? node : node?.parentElement || null;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.getAttribute('data-no-translate') === 'true') return true;
    if (el.getAttribute('translate') === 'no') return true;
    // Personal tributes and the founder's exact wording must never be rewritten.
    if (el.classList.contains('livre-dor') || el.classList.contains('founder-section')) return true;
    if (el.isContentEditable) return true;
    el = el.parentElement;
  }
  return false;
}

function preserveEdgeWhitespace(original: string, translatedCore: string): string {
  const lead = original.match(/^\s*/)?.[0] || '';
  const trail = original.match(/\s*$/)?.[0] || '';
  return `${lead}${translatedCore}${trail}`;
}

export const UniversalLanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [universalLangCode, setUniversalLangCodeState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNIVERSAL_LANG);
      if (saved) return getUniversalLanguageByCode(saved).code;
      const legacy = localStorage.getItem('pulaar_gpt_ui_lang_v1');
      if (legacy) return getUniversalLanguageByCode(legacy).code;
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_UNIVERSAL_LANG_CODE;
  });

  const [isTranslatingScreen, setIsTranslatingScreen] = useState(false);

  const activeLang = getUniversalLanguageByCode(universalLangCode);
  setActiveUniversalLanguageMeta(activeLang);

  const trackedTextsRef = useRef(new WeakMap<Text, TrackedTextRecord>());
  const trackedNodesListRef = useRef<Set<Text>>(new Set());
  const trackedAttrsRef = useRef(
    new WeakMap<Element, Record<string, TrackedTextRecord>>()
  );
  const trackedAttrElsRef = useRef<Set<Element>>(new Set());
  const abortRef = useRef<AbortController | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const isApplyingDomRef = useRef(false);

  const setUniversalLangCode = useCallback((code: string) => {
    const resolved = getUniversalLanguageByCode(code);
    setActiveUniversalLanguageMeta(resolved);
    setUniversalLangCodeState(resolved.code);
    try {
      localStorage.setItem(STORAGE_KEY_UNIVERSAL_LANG, resolved.code);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Sync HTML lang and RTL direction immediately
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = activeLang.code.startsWith('ff') ? 'ff' : activeLang.code.startsWith('custom:') ? 'fr' : activeLang.code;
    document.documentElement.dir = activeLang.dir;
  }, [activeLang.code, activeLang.dir]);

  // React-safe full-app live DOM translation engine
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    const restoreAllToOriginal = () => {
      isApplyingDomRef.current = true;
      try {
        for (const node of Array.from(trackedNodesListRef.current)) {
          if (!node.isConnected) {
            trackedNodesListRef.current.delete(node);
            continue;
          }
          const rec = trackedTextsRef.current.get(node);
          if (rec && node.nodeValue === rec.lastApplied) {
            node.nodeValue = rec.original;
            rec.lastApplied = rec.original;
          }
        }
        for (const el of Array.from(trackedAttrElsRef.current)) {
          if (!el.isConnected) {
            trackedAttrElsRef.current.delete(el);
            continue;
          }
          const recMap = trackedAttrsRef.current.get(el);
          if (!recMap) continue;
          for (const attr of TRANSLATABLE_ATTRS) {
            const rec = recMap[attr];
            if (rec && el.getAttribute(attr) === rec.lastApplied) {
              el.setAttribute(attr, rec.original);
              rec.lastApplied = rec.original;
            }
          }
        }
      } finally {
        isApplyingDomRef.current = false;
      }
    };

    // Base French mode: restore original text instantly
    if (activeLang.code === 'fr') {
      restoreAllToOriginal();
      setIsTranslatingScreen(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    const scanAndTranslate = async () => {
      if (controller.signal.aborted) return;
      const root = document.getElementById('root') || document.body;
      if (!root) return;

      const textTargets: Array<{ node: Text; rec: TrackedTextRecord; core: string; inViewport: boolean }> = [];
      const attrTargets: Array<{
        el: Element;
        attr: (typeof TRANSLATABLE_ATTRS)[number];
        rec: TrackedTextRecord;
        core: string;
      }> = [];

      const viewportH = window.innerHeight || 900;

      // 1. Collect eligible text nodes
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        const val = textNode.nodeValue || '';
        if (val.trim().length >= 2 && !isInsideNoTranslate(textNode)) {
          let rec = trackedTextsRef.current.get(textNode);
          if (!rec) {
            rec = { original: val, lastApplied: val };
            trackedTextsRef.current.set(textNode, rec);
            trackedNodesListRef.current.add(textNode);
          } else if (val !== rec.lastApplied) {
            // React updated this node with fresh content; update original source
            rec.original = val;
            rec.lastApplied = val;
          }

          const core = rec.original.trim();
          if (!shouldSkipTranslationText(core, activeLang.code)) {
            const cached = getCachedUniversalTranslation(activeLang.code, core);
            if (cached !== undefined) {
              const formatted = preserveEdgeWhitespace(rec.original, cached);
              if (textNode.nodeValue !== formatted) {
                isApplyingDomRef.current = true;
                textNode.nodeValue = formatted;
                rec.lastApplied = formatted;
                isApplyingDomRef.current = false;
              }
            } else {
              const parentEl = textNode.parentElement;
              let inViewport = false;
              if (parentEl) {
                const rect = parentEl.getBoundingClientRect();
                inViewport = rect.bottom >= -100 && rect.top <= viewportH + 200;
              }
              textTargets.push({ node: textNode, rec, core, inViewport });
            }
          }
        }
        current = walker.nextNode();
      }

      // 2. Collect translatable placeholder & title attributes
      const elementsWithAttrs = root.querySelectorAll('[placeholder],[title],[aria-label],[alt]');
      elementsWithAttrs.forEach((el) => {
        if (isInsideNoTranslate(el)) return;
        let recMap = trackedAttrsRef.current.get(el);
        if (!recMap) {
          recMap = {};
          trackedAttrsRef.current.set(el, recMap);
          trackedAttrElsRef.current.add(el);
        }
        for (const attr of TRANSLATABLE_ATTRS) {
          const val = el.getAttribute(attr);
          if (!val || val.trim().length < 2) continue;
          let rec = recMap[attr];
          if (!rec) {
            rec = { original: val, lastApplied: val };
            recMap[attr] = rec;
          } else if (val !== rec.lastApplied) {
            rec.original = val;
            rec.lastApplied = val;
          }
          const core = rec.original.trim();
          if (shouldSkipTranslationText(core, activeLang.code)) continue;
          const cached = getCachedUniversalTranslation(activeLang.code, core);
          if (cached !== undefined) {
            if (el.getAttribute(attr) !== cached) {
              isApplyingDomRef.current = true;
              el.setAttribute(attr, cached);
              rec.lastApplied = cached;
              isApplyingDomRef.current = false;
            }
          } else {
            attrTargets.push({ el, attr, rec, core });
          }
        }
      });

      if (textTargets.length === 0 && attrTargets.length === 0) {
        return;
      }

      // Prioritize visible viewport strings first for instant perceived speed
      textTargets.sort((a, b) => Number(b.inViewport) - Number(a.inViewport));

      const uniqueQueue: string[] = [];
      const seen = new Set<string>();
      for (const t of textTargets) {
        if (!seen.has(t.core)) {
          seen.add(t.core);
          uniqueQueue.push(t.core);
        }
      }
      for (const a of attrTargets) {
        if (!seen.has(a.core)) {
          seen.add(a.core);
          uniqueQueue.push(a.core);
        }
      }

      setIsTranslatingScreen(true);
      try {
        // Translate in progressive waves of 32 strings so visible text updates immediately
        for (let i = 0; i < uniqueQueue.length; i += 32) {
          if (controller.signal.aborted) break;
          const slice = uniqueQueue.slice(i, i + 32);
          const translatedSlice = await translateTextsForLanguage(
            slice,
            activeLang,
            controller.signal
          );
          if (controller.signal.aborted) break;

          const resultMap = new Map<string, string>();
          slice.forEach((src, idx) => {
            if (translatedSlice[idx]) resultMap.set(src, translatedSlice[idx]);
          });

          isApplyingDomRef.current = true;
          try {
            for (const t of textTargets) {
              if (!t.node.isConnected) continue;
              const tr = resultMap.get(t.core);
              if (!tr) continue;
              // Only apply if React hasn't replaced the text node with something new
              if (t.node.nodeValue === t.rec.lastApplied || t.node.nodeValue === t.rec.original) {
                const formatted = preserveEdgeWhitespace(t.rec.original, tr);
                t.node.nodeValue = formatted;
                t.rec.lastApplied = formatted;
              }
            }
            for (const a of attrTargets) {
              if (!a.el.isConnected) continue;
              const tr = resultMap.get(a.core);
              if (!tr) continue;
              const cur = a.el.getAttribute(a.attr);
              if (cur === a.rec.lastApplied || cur === a.rec.original) {
                a.el.setAttribute(a.attr, tr);
                a.rec.lastApplied = tr;
              }
            }
          } finally {
            isApplyingDomRef.current = false;
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsTranslatingScreen(false);
        }
      }
    };

    const scheduleScan = (delayMs = 110) => {
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
      scanTimerRef.current = window.setTimeout(() => {
        scanTimerRef.current = null;
        void scanAndTranslate();
      }, delayMs);
    };

    // First restore any previously translated nodes back to source before translating to new language
    restoreAllToOriginal();
    scheduleScan(40);

    const root = document.getElementById('root') || document.body;
    const observer = new MutationObserver(() => {
      if (isApplyingDomRef.current || controller.signal.aborted) return;
      scheduleScan(140);
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      controller.abort();
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
        scanTimerRef.current = null;
      }
    };
  }, [activeLang]);

  return (
    <UniversalLanguageContext.Provider
      value={{
        universalLangCode,
        activeLang,
        setUniversalLangCode,
        isTranslatingScreen,
      }}
    >
      {children}
    </UniversalLanguageContext.Provider>
  );
};

export function useUniversalLanguage(): UniversalLanguageContextValue {
  return useContext(UniversalLanguageContext);
}
