// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  PenLine,
  Search,
  X,
} from 'lucide-react';
import type { CorpusEntry, PulaarVariantId, UILanguage } from '../types/pulaar';
import { UI_STRINGS } from '../data/i18n';
import {
  normalizeLoosePulaar,
  searchCorpusQuick,
  type WordLookupMatch,
} from '../lib/pulaarCorpusLookup';
import { UnverifiedInfoNotice } from './UnverifiedInfoNotice';

interface HeaderCorpusSearchProps {
  corpusEntries: CorpusEntry[];
  variantId: PulaarVariantId;
  uiLanguage: UILanguage;
  onOpenCorpusTab: () => void;
  onProposeContribution: (pulaarText: string) => void;
}

function renderHighlightedMatch(text: string, rawQuery: string): React.ReactNode {
  const queryLoose = normalizeLoosePulaar(rawQuery);
  if (!queryLoose || queryLoose.length < 2) return text;
  const queryTokens = queryLoose.split(/\s+/).filter((tok) => tok.length >= 2);
  if (queryTokens.length === 0) return text;

  const parts = text.split(/([\p{L}\p{M}]+(?:['’ʼʔ-][\p{L}\p{M}]+)*)/gu);
  return parts.map((part, idx) => {
    const partLoose = normalizeLoosePulaar(part);
    const isHit =
      partLoose.length >= 2 &&
      queryTokens.some((qt) => partLoose.includes(qt) || (partLoose.length >= 3 && qt.includes(partLoose)));
    if (isHit) {
      return (
        <mark
          key={idx}
          className="bg-[#FEF3C7] dark:bg-[#D4AF37]/30 text-[#064E3B] dark:text-[#FDE047] rounded px-0.5 font-semibold"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const HeaderCorpusSearch: React.FC<HeaderCorpusSearchProps> = ({
  corpusEntries,
  variantId,
  uiLanguage,
  onOpenCorpusTab,
  onProposeContribution,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const desktopInputRef = useRef<HTMLInputElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(
    () => searchCorpusQuick(query, corpusEntries, variantId, uiLanguage, 8),
    [query, corpusEntries, variantId, uiLanguage]
  );

  const trimmedQuery = query.trim();

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  // Global Ctrl+K / Cmd+K shortcut to focus quick corpus search without leaving chat
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          setOpen(true);
          desktopInputRef.current?.focus();
          desktopInputRef.current?.select();
        } else {
          setMobileOpen(true);
          window.setTimeout(() => mobileInputRef.current?.focus(), 40);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Outside click / Escape closes dropdown cleanly
  useEffect(() => {
    if (!open && !mobileOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setMobileOpen(false);
        desktopInputRef.current?.blur();
        mobileInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, mobileOpen]);

  const handleCopyEntry = useCallback(async (match: WordLookupMatch) => {
    try {
      await navigator.clipboard.writeText(match.pulaarText);
      setCopiedId(match.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === match.id ? null : prev));
      }, 1500);
    } catch {
      // Clipboard API unavailable
    }
  }, []);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      e.preventDefault();
      void handleCopyEntry(results[activeIndex]);
    }
  };

  const renderResultsContent = () => (
    <>
      <div className="px-3.5 py-2 bg-[#FAF7F0] dark:bg-[#182C25] border-b border-[#E7E1D4] dark:border-[#21362D] flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#0D3B2E] dark:text-[#D4B059] truncate">
          {trimmedQuery
            ? t.wordLookupMatchesCount(results.length)
            : t.headerSearchSuggestionsTitle}
        </span>
        <span className="text-[10px] font-medium text-[#56655F] dark:text-[#9EB3A9] shrink-0">
          {uiLanguage === 'ff' ? 'Korpus Pulaar' : 'Corpus Pulaar'}
        </span>
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-[#E7E1D4]/70 dark:divide-[#21362D]">
        {results.length > 0 ? (
          results.map((match, idx) => {
            const isActive = idx === activeIndex;
            const isCopied = copiedId === match.id;
            return (
              <div
                key={match.id}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`px-3.5 py-2.5 transition-colors ${
                  isActive
                    ? 'bg-[#F6EFE0]/70 dark:bg-[#182C25]'
                    : 'hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs sm:text-[13px] font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] leading-snug">
                      {renderHighlightedMatch(match.pulaarText, query)}
                    </div>
                    <div className="text-xs text-[#182420] dark:text-[#C5D4CC] leading-relaxed">
                      {renderHighlightedMatch(match.translation, query)}
                    </div>
                    {match.notes && (
                      <div className="text-[11px] text-[#475569] dark:text-[#9AB2A7] leading-snug">
                        {renderHighlightedMatch(match.notes, query)}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-[10px]">
                      <span className="font-medium text-[#92400E] dark:text-[#FDE047]">
                        {match.variantLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#475569] dark:text-[#9AB2A7]">
                        {match.source === 'corpus_validated' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-[#059669] dark:text-[#34D399]" />
                            <span className="text-[#065F46] dark:text-[#6EE7B7]">
                              {t.wordLookupSourceValidated}
                            </span>
                          </>
                        ) : match.source === 'corpus_pending' ? (
                          <>
                            <Clock className="w-3 h-3 text-[#B45309] dark:text-[#FDE047]" />
                            <span>{t.wordLookupSourcePending}</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="w-3 h-3 text-[#064E3B] dark:text-[#6EE7B7]" />
                            <span>{t.wordLookupSourceLexicon}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyEntry(match)}
                    title={isCopied ? t.headerSearchCopied : t.headerSearchCopy}
                    aria-label={`${t.headerSearchCopy}: ${match.pulaarText}`}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors shrink-0 ${
                      isCopied
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#059669]/40 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-white dark:bg-[#10201B] border-[#E2EBE6] dark:border-[#2C4D41] text-[#334155] dark:text-[#B4C8BF] hover:border-[#064E3B]/35 hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>{t.headerSearchCopied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span className="hidden sm:inline">{t.headerSearchCopy}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-3">
            <UnverifiedInfoNotice
              uiLanguage={uiLanguage}
              term={trimmedQuery}
              compact
              onProposeVerification={
                trimmedQuery
                  ? () => {
                      const word = trimmedQuery;
                      setOpen(false);
                      setMobileOpen(false);
                      onProposeContribution(word);
                    }
                  : undefined
              }
            />
          </div>
        )}
      </div>

      <div className="px-3 py-2 bg-[#F8FAF9] dark:bg-[#0D1B16] border-t border-[#E2EBE6] dark:border-[#223B32] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            const word = trimmedQuery;
            setOpen(false);
            setMobileOpen(false);
            onProposeContribution(word);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#92400E] dark:text-[#FDE047] bg-[#FEF3C7]/70 dark:bg-[#D4AF37]/20 hover:bg-[#FEF3C7] dark:hover:bg-[#D4AF37]/30 border border-[#D4AF37]/30 transition-colors"
        >
          <PenLine className="w-3.5 h-3.5" />
          <span>{t.wordLookupAddToCorpus}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setMobileOpen(false);
            onOpenCorpusTab();
          }}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline whitespace-nowrap"
        >
          <span>{t.headerSearchOpenCorpus}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  );

  return (
    <div ref={containerRef} className="relative flex items-center md:flex-1 md:max-w-xs lg:max-w-sm">
      {/* Desktop / Tablet inline quick search bar */}
      <div className="hidden md:flex items-center w-full relative">
        <Search
          className="w-3.5 h-3.5 text-[#64748B] dark:text-[#86A195] absolute left-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={desktopInputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-label={t.headerSearchAria}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={t.headerSearchPlaceholder}
          className="w-full h-9 pl-8 pr-12 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#182C25] text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#56655F] dark:placeholder:text-[#9EB3A9] border border-[#E7E1D4] dark:border-[#21362D] focus:bg-white dark:focus:bg-[#1A2F27] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E]/30 dark:focus:ring-[#D4B059]/40 transition-colors"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              desktopInputRef.current?.focus();
            }}
            aria-label={t.headerSearchClear}
            className="absolute right-2 p-1 rounded-md text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-[#56655F] dark:text-[#9EB3A9] bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded absolute right-2 pointer-events-none"
          >
            ⌘K
          </kbd>
        )}

        <AnimatePresence>
          {open && (
            <motion.div
              key="desktop-corpus-dropdown"
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-full left-0 mt-2 w-[min(420px,calc(100vw-32px))] rounded-2xl border border-[#E7E1D4] dark:border-[#21362D] bg-white dark:bg-[#11221C] shadow-xl overflow-hidden z-50"
            >
              {renderResultsContent()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile trigger icon button + floating dropdown search bar */}
      <button
        type="button"
        onClick={() => {
          setMobileOpen((prev) => {
            const next = !prev;
            if (next) {
              window.setTimeout(() => mobileInputRef.current?.focus(), 40);
            }
            return next;
          });
        }}
        aria-label={t.headerSearchAria}
        aria-expanded={mobileOpen}
        title={t.headerSearchAria}
        className={`md:hidden inline-flex items-center justify-center p-2 rounded-xl text-xs font-semibold border transition-colors min-h-[36px] min-w-[36px] shrink-0 ${
          mobileOpen
            ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-transparent'
            : 'bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#D4B059] dark:border-[#21362D]'
        }`}
      >
        <Search className="w-4 h-4 shrink-0" />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-corpus-dropdown"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden fixed top-[60px] left-3 right-3 z-50 rounded-2xl border border-[#E7E1D4] dark:border-[#21362D] bg-white dark:bg-[#11221C] shadow-2xl overflow-hidden"
          >
            <div className="p-2.5 border-b border-[#E7E1D4] dark:border-[#21362D] flex items-center gap-2 bg-white dark:bg-[#11221C]">
              <div className="relative flex-1 flex items-center">
                <Search
                  className="w-4 h-4 text-[#64748B] dark:text-[#86A195] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={mobileInputRef}
                  type="text"
                  aria-label={t.headerSearchAria}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={t.headerSearchPlaceholder}
                  className="w-full h-10 pl-9 pr-8 rounded-xl text-sm bg-[#F4F8F6] dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] border border-[#DCE8E2] dark:border-[#2C4D41] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/40 dark:focus:ring-[#34D399]/50"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      mobileInputRef.current?.focus();
                    }}
                    aria-label={t.headerSearchClear}
                    className="absolute right-2 p-1 rounded-md text-[#64748B] dark:text-[#86A195] hover:text-[#064E3B] dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t.wordLookupClose}
                className="p-2 rounded-xl text-[#475569] dark:text-[#9AB2A7] hover:bg-[#EEF4F1] dark:hover:bg-[#172B24] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderResultsContent()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
