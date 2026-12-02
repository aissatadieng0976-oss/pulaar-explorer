// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, CheckCircle2, Clock, Mic, Plus, Search, Star, TrendingUp, X } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { PULAAR_SPECIAL_CHARS, PULAAR_VARIANTS } from '../data/variants';
import { UI_STRINGS } from '../data/i18n';
import {
  APP_EASE,
  STAGGER_ITEM_VARIANTS,
  STAGGER_LIST_VARIANTS,
} from '../lib/motion';
import { SpeakButton } from './VoiceControls';
import type {
  CorpusEntry,
  NativeVoiceMeta,
  PulaarVariant,
  PulaarVariantId,
  UILanguage,
} from '../types/pulaar';

const CORPUS_CATEGORIES: CorpusEntry['category'][] = [
  'salutation',
  'conversation',
  'traduction',
  'education',
  'culture',
];

const VARIANT_BY_ID: Record<PulaarVariantId, PulaarVariant> = PULAAR_VARIANTS.reduce(
  (acc, variant) => {
    acc[variant.id] = variant;
    return acc;
  },
  {} as Record<PulaarVariantId, PulaarVariant>
);

const VIRTUAL_ROW_ESTIMATE_PX = 126;
const VIRTUAL_ROW_GAP_PX = 12;
const VIRTUAL_OVERSCAN_COUNT = 6;

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const CorpusEntrySkeletonList: React.FC<{ count?: number; label: string }> = ({
  count = 3,
  label,
}) => (
  <div
    className="space-y-3"
    role="status"
    aria-busy="true"
    aria-live="polite"
    aria-label={label}
  >
    <span className="sr-only">{label}</span>
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={`corpus-skeleton-${idx}`}
        className="min-h-[118px] sm:min-h-[108px] bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse"
      >
        <div className="space-y-2.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="h-3.5 w-28 rounded-md bg-[#E2EBE6] dark:bg-[#1E362D]" />
            <div className="h-3.5 w-16 rounded-md bg-[#EEF4F1] dark:bg-[#172B24]" />
            <div className="h-3.5 w-20 rounded-md bg-[#EEF4F1] dark:bg-[#172B24]" />
          </div>
          <div className="h-5 w-4/5 max-w-md rounded-md bg-[#E2EBE6] dark:bg-[#1E362D]" />
          <div className="h-4 w-3/5 max-w-sm rounded-md bg-[#EEF4F1] dark:bg-[#172B24]" />
        </div>
        <div className="h-[40px] w-full sm:w-44 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] shrink-0" />
      </div>
    ))}
  </div>
);

interface CorpusEntryCardProps {
  entry: CorpusEntry;
  uiLanguage: UILanguage;
  favorited: boolean;
  isValidating: boolean;
  staggerIndex: number;
  prefersReducedMotion: boolean;
  onToggleFavorite: (entry: CorpusEntry) => void;
  onValidate: (id: string) => void;
}

const CorpusEntryCard = React.memo<CorpusEntryCardProps>(
  ({
    entry,
    uiLanguage,
    favorited,
    isValidating,
    staggerIndex,
    prefersReducedMotion,
    onToggleFavorite,
    onValidate,
  }) => {
    const t = UI_STRINGS[uiLanguage];
    const v = VARIANT_BY_ID[entry.variantId];

    return (
      <motion.article
        custom={staggerIndex}
        variants={prefersReducedMotion ? undefined : STAGGER_ITEM_VARIANTS}
        initial={prefersReducedMotion ? { opacity: 0 } : 'hidden'}
        animate={prefersReducedMotion ? { opacity: 1 } : 'visible'}
        transition={prefersReducedMotion ? { duration: 0.12 } : undefined}
        className="min-h-[118px] sm:min-h-[108px] bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] hover:border-[#064E3B]/30 dark:hover:border-[#10B981]/45 hover:shadow-xs rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors transition-shadow"
      >
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-[#9AB2A7]">
            <span className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
              {v ? (uiLanguage === 'ff' ? v.nameFf : v.nameFr) : entry.variantId}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#92400E] dark:text-[#FDE047]">
              {t.corpusCategories[entry.category] || entry.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium">
              {entry.status === 'validated' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
                  <span className="text-[#065F46] dark:text-[#6EE7B7]">{t.corpusValidatedTag}</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FDE047]" />
                  <span className="text-[#92400E] dark:text-[#FDE047]">{t.corpusPendingTag}</span>
                </>
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {entry.validationsCount}× {entry.contributorName}
              {entry.contributorRegion ? ` (${entry.contributorRegion})` : ''}
            </span>
          </div>

          <div className="text-sm sm:text-base font-semibold text-[#0F1F1A] dark:text-[#ECFDF5] break-words">
            {entry.pulaarText}
          </div>
          <div className="text-sm text-[#334155] dark:text-[#B4C8BF] break-words">{entry.sourceText}</div>
          {entry.notes && <div className="text-xs text-[#64748B] dark:text-[#86A195] break-words">{entry.notes}</div>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(entry)}
            aria-pressed={favorited}
            aria-label={favorited ? t.favRemoveAria : t.favAddAria}
            title={favorited ? t.favRemoveAria : t.favAddAria}
            className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border transition-colors shrink-0 ${
              favorited
                ? 'border-[#D4AF37]/60 dark:border-[#D4AF37]/50 bg-[#FEF3C7]/80 dark:bg-[#D4AF37]/25 text-[#B45309] dark:text-[#FDE047]'
                : 'border-[#E2EBE6] dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] text-[#64748B] dark:text-[#9AB2A7] hover:border-[#D4AF37]/50 hover:text-[#B45309] dark:hover:text-[#FDE047] hover:bg-[#FEF3C7]/40 dark:hover:bg-[#D4AF37]/15'
            }`}
          >
            <Star
              className={`w-4 h-4 ${favorited ? 'fill-[#D4AF37] text-[#B45309] dark:text-[#FDE047]' : ''}`}
            />
          </button>

          <button
            type="button"
            disabled={isValidating}
            onClick={() => onValidate(entry.id)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#064E3B]/25 dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] text-[#064E3B] dark:text-[#6EE7B7] text-xs font-semibold min-h-[40px] whitespace-nowrap shrink-0 flex-1 sm:flex-initial transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t.corpusValidateBtn}</span>
          </button>
        </div>
      </motion.article>
    );
  }
);
CorpusEntryCard.displayName = 'CorpusEntryCard';

interface VirtualizedCorpusListProps {
  entries: CorpusEntry[];
  uiLanguage: UILanguage;
  validatingId: string | null;
  prefersReducedMotion: boolean;
  workspaceRef: React.RefObject<HTMLDivElement | null>;
  isFavorite: (type: 'corpus' | 'culture', itemId: string) => boolean;
  onToggleFavorite: (entry: CorpusEntry) => void;
  onValidate: (id: string) => void;
}

const VirtualizedCorpusList: React.FC<VirtualizedCorpusListProps> = ({
  entries,
  uiLanguage,
  validatingId,
  prefersReducedMotion,
  workspaceRef,
  isFavorite,
  onToggleFavorite,
  onValidate,
}) => {
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollElement, setScrollElement] = useState<HTMLElement | null>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const hasScrolledPastTopRef = useRef(false);

  const measureOffset = useCallback((listEl: HTMLElement, scrollEl: HTMLElement) => {
    const listRect = listEl.getBoundingClientRect();
    const scrollRect = scrollEl.getBoundingClientRect();
    const nextMargin = Math.max(0, Math.round(listRect.top - scrollRect.top + scrollEl.scrollTop));
    setScrollMargin((prev) => (Math.abs(prev - nextMargin) > 1 ? nextMargin : prev));
  }, []);

  useLayoutEffect(() => {
    const listEl = listContainerRef.current;
    if (!listEl) return;

    const mainScrollEl =
      (listEl.closest('main') as HTMLElement | null) ||
      (document.scrollingElement as HTMLElement | null);
    setScrollElement(mainScrollEl);

    if (!mainScrollEl) return;

    measureOffset(listEl, mainScrollEl);

    const handleScroll = () => {
      if (mainScrollEl.scrollTop > 40) {
        hasScrolledPastTopRef.current = true;
      }
    };
    const handleResize = () => {
      measureOffset(listEl, mainScrollEl);
    };

    mainScrollEl.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureOffset(listEl, mainScrollEl);
      });
      if (workspaceRef.current) {
        observer.observe(workspaceRef.current);
      }
      observer.observe(mainScrollEl);
    }

    return () => {
      mainScrollEl.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [measureOffset, workspaceRef]);

  const rowVirtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollElement,
    estimateSize: () => VIRTUAL_ROW_ESTIMATE_PX,
    gap: VIRTUAL_ROW_GAP_PX,
    overscan: VIRTUAL_OVERSCAN_COUNT,
    scrollMargin,
    getItemKey: (index) => entries[index]?.id ?? index,
    measureElement: (el) =>
      el instanceof HTMLElement ? el.offsetHeight : el.getBoundingClientRect().height,
  });

  useEffect(() => {
    rowVirtualizer.measure();
  }, [rowVirtualizer, uiLanguage]);

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalHeight = rowVirtualizer.getTotalSize();

  return (
    <motion.div
      ref={listContainerRef}
      role="list"
      variants={prefersReducedMotion ? undefined : STAGGER_LIST_VARIANTS}
      initial={prefersReducedMotion ? { opacity: 0 } : 'hidden'}
      animate={prefersReducedMotion ? { opacity: 1 } : 'visible'}
      exit={prefersReducedMotion ? { opacity: 0 } : 'exit'}
      transition={prefersReducedMotion ? { duration: 0.12 } : undefined}
      className="relative w-full"
      style={{ height: `${totalHeight}px` }}
    >
      {virtualItems.map((virtualRow) => {
        const entry = entries[virtualRow.index];
        if (!entry) return null;
        const staggerIndex =
          !hasScrolledPastTopRef.current && virtualRow.index < 10 ? virtualRow.index : 0;

        return (
          <div
            key={virtualRow.key}
            role="listitem"
            aria-setsize={entries.length}
            aria-posinset={virtualRow.index + 1}
            data-index={virtualRow.index}
            ref={rowVirtualizer.measureElement}
            className="absolute top-0 left-0 w-full"
            style={{
              transform: `translateY(${virtualRow.start - rowVirtualizer.options.scrollMargin}px)`,
            }}
          >
            <CorpusEntryCard
              entry={entry}
              uiLanguage={uiLanguage}
              favorited={isFavorite('corpus', entry.id)}
              isValidating={validatingId === entry.id}
              staggerIndex={staggerIndex}
              prefersReducedMotion={prefersReducedMotion}
              onToggleFavorite={onToggleFavorite}
              onValidate={onValidate}
            />
          </div>
        );
      })}
    </motion.div>
  );
};

interface CorpusWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  entries: CorpusEntry[];
  nativeVoices: NativeVoiceMeta[];
  loading: boolean;
  onAddEntry: (entry: CorpusEntry) => void;
  onUpdateEntry: (entry: CorpusEntry) => void;
  onValidateVoice: (voice: NativeVoiceMeta) => void;
  billingToken?: string | null;
}

export const CorpusWorkspace: React.FC<CorpusWorkspaceProps> = ({
  uiLanguage,
  variantId,
  entries,
  nativeVoices,
  loading,
  onAddEntry,
  onUpdateEntry,
  onValidateVoice,
  billingToken,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isFavorite, toggleFavorite } = useFavorites();
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | CorpusEntry['category']>('all');
  const [filterVariant, setFilterVariant] = useState<'all' | PulaarVariantId>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'validated' | 'pending_review'>('all');
  const [corpusSortBy, setCorpusSortBy] = useState<'recent' | 'popular'>('recent');
  const [voiceSortBy, setVoiceSortBy] = useState<'recent' | 'popular'>('recent');
  const [isUpdatingList, setIsUpdatingList] = useState(false);
  const didMountFiltersRef = useRef(false);
  const skeletonCountRef = useRef(3);

  const [formVariant, setFormVariant] = useState<PulaarVariantId>(variantId);
  useEffect(() => {
    setFormVariant(variantId);
  }, [variantId]);
  const [sourceText, setSourceText] = useState('');
  const [pulaarText, setPulaarText] = useState('');
  const [notes, setNotes] = useState('');
  const [contributorName, setContributorName] = useState('');
  const [contributorRegion, setContributorRegion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState('');
  const [validatingId, setValidatingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState('');

  const validatedCount = entries.filter((e) => e.status === 'validated').length;
  const pendingCount = entries.filter((e) => e.status === 'pending_review').length;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    filterCategory !== 'all' ||
    filterVariant !== 'all' ||
    filterStatus !== 'all' ||
    corpusSortBy !== 'recent';

  const resetFilters = () => {
    setSearchQuery('');
    setFilterCategory('all');
    setFilterVariant('all');
    setFilterStatus('all');
    setCorpusSortBy('recent');
  };

  useEffect(() => {
    if (!didMountFiltersRef.current) {
      didMountFiltersRef.current = true;
      return;
    }
    setIsUpdatingList(true);
    const timer = window.setTimeout(() => {
      setIsUpdatingList(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchQuery, filterCategory, filterVariant, filterStatus, corpusSortBy]);

  const sortedNativeVoices = useMemo(() => {
    return [...nativeVoices].sort((a, b) => {
      const timeA = Date.parse(a.createdAt) || 0;
      const timeB = Date.parse(b.createdAt) || 0;
      if (voiceSortBy === 'popular') {
        if (b.validationsCount !== a.validationsCount) {
          return b.validationsCount - a.validationsCount;
        }
        return timeB - timeA;
      }
      if (timeB !== timeA) {
        return timeB - timeA;
      }
      return b.validationsCount - a.validationsCount;
    });
  }, [nativeVoices, voiceSortBy]);

  const filtered = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    const matched = entries.filter((e) => {
      if (filterVariant !== 'all' && e.variantId !== filterVariant) return false;
      if (filterStatus !== 'all' && e.status !== filterStatus) return false;
      if (filterCategory !== 'all' && e.category !== filterCategory) return false;
      if (q) {
        const categoryLabelFr = UI_STRINGS.fr.corpusCategories[e.category] || e.category;
        const categoryLabelFf = UI_STRINGS.ff.corpusCategories[e.category] || e.category;
        const haystack = normalizeSearch(
          `${e.pulaarText} ${e.sourceText} ${e.notes} ${e.category} ${categoryLabelFr} ${categoryLabelFf} ${e.contributorName} ${e.contributorRegion}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return matched.sort((a, b) => {
      const timeA = Date.parse(a.createdAt) || 0;
      const timeB = Date.parse(b.createdAt) || 0;
      if (corpusSortBy === 'popular') {
        if (b.validationsCount !== a.validationsCount) {
          return b.validationsCount - a.validationsCount;
        }
        return timeB - timeA;
      }
      if (timeB !== timeA) {
        return timeB - timeA;
      }
      return b.validationsCount - a.validationsCount;
    });
  }, [corpusSortBy, entries, filterCategory, filterStatus, filterVariant, searchQuery]);

  useEffect(() => {
    if (!loading && !isUpdatingList && filtered.length > 0) {
      skeletonCountRef.current = Math.min(Math.max(filtered.length, 2), 4);
    }
  }, [filtered.length, isUpdatingList, loading]);

  const listAnimationKey = `${filterStatus}|${filterCategory}|${filterVariant}|${corpusSortBy}|${normalizeSearch(searchQuery)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg('');
    setSubmitting(true);
    try {
      const resp = await fetch('/api/corpus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantId: formVariant,
          sourceLanguage: 'fr',
          sourceText,
          pulaarText,
          notes,
          category: 'traduction',
          contributorName,
          contributorRegion,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Erreur lors de la soumission.');
      }
      onAddEntry(data.entry);
      setSourceText('');
      setPulaarText('');
      setNotes('');
      setFormMsg(t.modalSaveSuccess);
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleEntryFavorite = useCallback(
    (entry: CorpusEntry) => {
      const v = VARIANT_BY_ID[entry.variantId];
      const metaFr = `${v ? v.nameFr : entry.variantId} · ${
        UI_STRINGS.fr.corpusCategories[entry.category] || entry.category
      }`;
      const metaFf = `${v ? v.nameFf : entry.variantId} · ${
        UI_STRINGS.ff.corpusCategories[entry.category] || entry.category
      }`;
      toggleFavorite({
        itemId: entry.id,
        type: 'corpus',
        pulaarText: entry.pulaarText,
        secondaryText: entry.sourceText,
        notes: entry.notes || undefined,
        metaLabelFr: metaFr,
        metaLabelFf: metaFf,
        variantId: entry.variantId,
        category: entry.category,
      });
    },
    [toggleFavorite]
  );

  const handleValidate = useCallback(
    async (id: string) => {
      setValidatingId(id);
      try {
        const resp = await fetch(`/api/corpus/${encodeURIComponent(id)}/validate`, {
          method: 'PATCH',
        });
        const data = await resp.json();
        if (resp.ok && data.entry) {
          onUpdateEntry(data.entry);
        }
      } finally {
        setValidatingId(null);
      }
    },
    [onUpdateEntry]
  );

  const handleValidateVoiceClick = async (id: string) => {
    try {
      const resp = await fetch(`/api/voices/${encodeURIComponent(id)}/validate`, {
        method: 'PATCH',
      });
      const data = await resp.json();
      if (resp.ok && data.voice) {
        onValidateVoice(data.voice);
      }
    } catch {
      // Ignore network glitch
    }
  };

  return (
    <div ref={workspaceRef} className="max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7]">{t.corpusTitle}</h1>
        <p className="text-sm text-[#475569] dark:text-[#9AB2A7] mt-1">{t.corpusSubtitle}</p>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7]">{t.corpusValidatedCount}</div>
          <div className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums mt-1">
            {validatedCount}
          </div>
        </div>
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7]">{t.corpusPendingCount}</div>
          <div className="text-2xl font-bold text-[#B45309] dark:text-[#FDE047] tabular-nums mt-1">
            {pendingCount}
          </div>
        </div>
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7]">{t.nativeVoicesSectionTitle}</div>
          <div className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums mt-1">
            {nativeVoices.length}
          </div>
        </div>
      </div>

      {/* Native Voices Bank */}
      <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-base font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
              <Mic className="w-4 h-4 text-[#B45309] dark:text-[#FDE047]" />
              <span>{t.nativeVoicesSectionTitle}</span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#9AB2A7]">{t.nativeVoicesSectionSubtitle}</p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#EEF4F1] dark:bg-[#152923] rounded-xl self-start sm:self-center shrink-0"
            role="group"
            aria-label={t.voiceSortLabel}
          >
            <button
              type="button"
              aria-pressed={voiceSortBy === 'recent'}
              onClick={() => setVoiceSortBy('recent')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[34px] transition-colors whitespace-nowrap ${
                voiceSortBy === 'recent'
                  ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white font-semibold shadow-sm'
                  : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.voiceSortRecent}</span>
            </button>
            <button
              type="button"
              aria-pressed={voiceSortBy === 'popular'}
              onClick={() => setVoiceSortBy('popular')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium min-h-[34px] transition-colors whitespace-nowrap ${
                voiceSortBy === 'popular'
                  ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white font-semibold shadow-sm'
                  : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.voiceSortPopular}</span>
            </button>
          </div>
        </div>

        {audioError && (
          <p className="text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
            {audioError}
          </p>
        )}

        {sortedNativeVoices.length === 0 ? (
          <p className="text-xs text-[#64748B] dark:text-[#9AB2A7] py-2">{t.nativeVoicesEmpty}</p>
        ) : (
          <div className="divide-y divide-[#E2EBE6] dark:divide-[#223B32]">
            {sortedNativeVoices.map((voice) => {
              const v = PULAAR_VARIANTS.find((item) => item.id === voice.variantId);
              return (
                <div
                  key={voice.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#475569] dark:text-[#9AB2A7]">
                      <span className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                        {v ? (uiLanguage === 'ff' ? v.nameFf : v.nameFr) : voice.variantId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {voice.validationsCount}× {voice.speakerName}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          voice.validated
                            ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#065F46] dark:text-[#6EE7B7] border border-[#059669]/25'
                            : 'bg-[#FEF3C7]/85 dark:bg-[#D4AF37]/20 text-[#92400E] dark:text-[#FDE047] border border-[#D4AF37]/35'
                        }`}
                      >
                        {voice.validated ? t.corpusValidatedTag : t.corpusPendingTag}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-[#0F1F1A] dark:text-[#ECFDF5]">{voice.phraseText}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <SpeakButton
                      text={voice.phraseText}
                      variantId={voice.variantId}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      onError={setAudioError}
                      billingToken={billingToken}
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => handleValidateVoiceClick(voice.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#064E3B]/20 dark:border-[#2C4D41] text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] min-h-[36px] transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.corpusValidateBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add new native entry form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-base font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
          <Plus className="w-4 h-4 text-[#B45309] dark:text-[#FDE047]" />
          <span>{t.corpusAddTitle}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1">
              {t.variantLabel}
            </label>
            <select
              value={formVariant}
              onChange={(e) => setFormVariant(e.target.value as PulaarVariantId)}
              className="w-full min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] px-3 py-2 text-sm bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            >
              {PULAAR_VARIANTS.map((v) => (
                <option key={v.id} value={v.id} className="bg-white dark:bg-[#10201B]">
                  {uiLanguage === 'ff' ? v.nameFf : v.nameFr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1">
              {t.corpusContributorLabel}
            </label>
            <input
              type="text"
              value={contributorName}
              onChange={(e) => setContributorName(e.target.value)}
              placeholder="Ex: Mamadou B."
              className="w-full min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1">
              {t.corpusRegionLabel}
            </label>
            <input
              type="text"
              value={contributorRegion}
              onChange={(e) => setContributorRegion(e.target.value)}
              placeholder="Ex: Podor / Labé"
              className="w-full min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1">
              {t.corpusSourceTextLabel}
            </label>
            <textarea
              required
              rows={2}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF]">
                {t.corpusPulaarTextLabel}
              </label>
              <div className="flex items-center gap-1">
                {PULAAR_SPECIAL_CHARS.slice(0, 5).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setPulaarText((p) => p + ch)}
                    className="w-7 h-7 rounded-md bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] text-xs font-semibold hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] transition-colors"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              required
              rows={2}
              value={pulaarText}
              onChange={(e) => setPulaarText(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.corpusNotesLabel}
            className="flex-1 min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-sm font-semibold hover:bg-[#065F46] dark:hover:bg-[#10B981] whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
          >
            {submitting ? '…' : t.corpusSubmitBtn}
          </button>
        </div>

        {formMsg && (
          <p className="text-xs text-[#065F46] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#059669]/40 rounded-xl px-3.5 py-2">
            {formMsg}
          </p>
        )}
      </form>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#64748B] dark:text-[#9AB2A7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.corpusSearchPlaceholder}
            aria-label={t.corpusSearchPlaceholder}
            className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] pl-10 pr-10 py-2 text-sm text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] focus:bg-white dark:focus:bg-[#172B24] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.corpusResetFilters}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#64748B] dark:text-[#9AB2A7] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EEF4F1] dark:bg-[#152923] rounded-xl self-start">
            {(
              [
                ['all', t.corpusFilterAll],
                ['validated', t.corpusFilterValidated],
                ['pending_review', t.corpusFilterPending],
              ] as const
            ).map(([status, label]) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium min-h-[36px] transition-colors ${
                  filterStatus === status
                    ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white font-semibold shadow-sm'
                    : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-wrap">
            <select
              value={corpusSortBy}
              onChange={(e) => setCorpusSortBy(e.target.value as 'recent' | 'popular')}
              aria-label={t.voiceSortLabel}
              className="min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] px-3 py-2 text-sm bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            >
              <option value="recent" className="bg-white dark:bg-[#10201B]">{t.voiceSortRecent}</option>
              <option value="popular" className="bg-white dark:bg-[#10201B]">{t.voiceSortPopular}</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as 'all' | CorpusEntry['category'])}
              aria-label={t.corpusCategoryAll}
              className="min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] px-3 py-2 text-sm bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            >
              <option value="all" className="bg-white dark:bg-[#10201B]">{t.corpusCategoryAll}</option>
              {CORPUS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-white dark:bg-[#10201B]">
                  {t.corpusCategories[cat]}
                </option>
              ))}
            </select>

            <select
              value={filterVariant}
              onChange={(e) => setFilterVariant(e.target.value as 'all' | PulaarVariantId)}
              aria-label={t.variantLabel}
              className="min-h-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] px-3 py-2 text-sm bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            >
              <option value="all" className="bg-white dark:bg-[#10201B]">{t.corpusFilterAll}</option>
              {PULAAR_VARIANTS.map((v) => (
                <option key={v.id} value={v.id} className="bg-white dark:bg-[#10201B]">
                  {uiLanguage === 'ff' ? v.nameFf : v.nameFr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#475569] dark:text-[#9AB2A7] border-t border-[#E2EBE6] dark:border-[#223B32]">
            <span className="font-medium tabular-nums">
              {t.corpusResultsCount(filtered.length, entries.length)}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline"
            >
              {t.corpusResetFilters}
            </button>
          </div>
        )}
      </div>

      {/* Entries list (fixed minimum height prevents layout shifts during loading/sorting/filtering) */}
      <div className="min-h-[348px]">
        <AnimatePresence mode="wait" initial={false}>
          {loading || isUpdatingList ? (
            <motion.div
              key="corpus-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14, ease: APP_EASE }}
            >
              <CorpusEntrySkeletonList
                count={loading ? 3 : skeletonCountRef.current}
                label={uiLanguage === 'ff' ? 'Ina loowa korpus…' : 'Chargement du corpus…'}
              />
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div
              key="corpus-empty"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: APP_EASE }}
              className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-8 text-center space-y-3"
            >
              <div className="text-sm text-[#475569] dark:text-[#9AB2A7]">{t.corpusEmpty}</div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] transition-colors"
                >
                  {t.corpusResetFilters}
                </button>
              )}
            </motion.div>
          ) : (
            <VirtualizedCorpusList
              key={`corpus-list-${listAnimationKey}`}
              entries={filtered}
              uiLanguage={uiLanguage}
              validatingId={validatingId}
              prefersReducedMotion={prefersReducedMotion}
              workspaceRef={workspaceRef}
              isFavorite={isFavorite}
              onToggleFavorite={handleToggleEntryFavorite}
              onValidate={handleValidate}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
