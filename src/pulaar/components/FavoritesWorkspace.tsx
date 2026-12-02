// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Database, Search, Sparkles, Star, Trash2 } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { UI_STRINGS } from '../data/i18n';
import { SpeakButton } from './VoiceControls';
import type { ActiveTab, FavoriteItemType, UILanguage } from '../types/pulaar';

interface FavoritesWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  onNavigateTab: (tab: ActiveTab) => void;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const FavoritesWorkspace: React.FC<FavoritesWorkspaceProps> = ({
  uiLanguage,
  billingToken,
  onNavigateTab,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const {
    favorites,
    focusedFavoriteId,
    setFocusedFavoriteId,
    removeFavorite,
    clearFavorites,
  } = useFavorites();

  const [filter, setFilter] = useState<'all' | FavoriteItemType>('all');
  const [search, setSearch] = useState('');
  const [audioError, setAudioError] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!focusedFavoriteId) return;
    setFilter('all');
    setSearch('');
    setHighlightedId(focusedFavoriteId);

    const scrollTimer = window.setTimeout(() => {
      const node = cardRefs.current[focusedFavoriteId];
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);

    const clearTimer = window.setTimeout(() => {
      setHighlightedId(null);
      setFocusedFavoriteId(null);
    }, 2400);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusedFavoriteId, setFocusedFavoriteId]);

  const counts = useMemo(() => {
    let corpus = 0;
    let culture = 0;
    for (const item of favorites) {
      if (item.type === 'corpus') corpus += 1;
      else culture += 1;
    }
    return { total: favorites.length, corpus, culture };
  }, [favorites]);

  const filtered = useMemo(() => {
    const q = normalizeText(search);
    return favorites.filter((item) => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (!q) return true;
      const haystack = normalizeText(
        `${item.titlePulaar || ''} ${item.titleFr || ''} ${item.pulaarText} ${item.secondaryText} ${
          item.metaLabelFr
        } ${item.metaLabelFf} ${item.notes || ''} ${item.commentaryFr || ''}`
      );
      return haystack.includes(q);
    });
  }, [favorites, filter, search]);

  return (
    <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7]">{t.favTitle}</h1>
            {counts.total > 0 && (
              <span className="text-xs font-semibold text-[#92400E] dark:text-[#FDE047] tabular-nums">
                · {t.favCount(counts.total)}
              </span>
            )}
          </div>
          <p className="text-sm text-[#475569] dark:text-[#9AB2A7] mt-1">{t.favSubtitle}</p>
        </div>

        {counts.total > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearFavorites();
                    setConfirmClear(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold min-h-[38px] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{uiLanguage === 'ff' ? 'Tabitin momtugol' : 'Confirmer'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex items-center px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] hover:bg-[#F8FAF9] dark:hover:bg-[#1F382F] text-xs font-semibold text-[#334155] dark:text-[#B4C8BF] min-h-[38px] transition-colors"
                >
                  {t.modalCancel}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2EBE6] dark:border-[#223B32] bg-white dark:bg-[#10201B] hover:bg-red-50 dark:hover:bg-red-950/50 hover:border-red-200 dark:hover:border-red-800 hover:text-red-700 dark:hover:text-red-300 text-xs font-medium text-[#475569] dark:text-[#9AB2A7] min-h-[38px] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.favClearAll}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {counts.total > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EEF4F1] dark:bg-[#152923] rounded-xl overflow-x-auto">
            {(
              [
                ['all', `${t.favFilterAll} (${counts.total})`],
                ['corpus', `${t.favFilterCorpus} (${counts.corpus})`],
                ['culture', `${t.favFilterCulture} (${counts.culture})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 min-h-[38px] transition-colors tabular-nums ${
                  filter === id
                    ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white font-semibold shadow-sm'
                    : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-[#64748B] dark:text-[#9AB2A7] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.favSearchPlaceholder}
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-sm text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
            />
          </div>
        </div>
      )}

      {audioError && (
        <p className="text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2">
          {audioError}
        </p>
      )}

      {counts.total === 0 ? (
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] dark:bg-[#D4AF37]/20 text-[#B45309] dark:text-[#FDE047] flex items-center justify-center mx-auto">
            <Star className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-[#064E3B] dark:text-[#6EE7B7]">{t.favEmptyTitle}</h2>
            <p className="text-sm text-[#475569] dark:text-[#9AB2A7] leading-relaxed">{t.favEmptyBody}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigateTab('culture')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053D2E] dark:hover:bg-[#10B981] text-white text-sm font-semibold min-h-[44px] transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#FDE047]" />
              <span>{t.favOpenCulture}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('corpus')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#064E3B]/25 dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] text-[#064E3B] dark:text-[#6EE7B7] text-sm font-semibold min-h-[44px] transition-colors"
            >
              <Database className="w-4 h-4" />
              <span>{t.favOpenCorpus}</span>
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-[#475569] dark:text-[#9AB2A7]">
            {uiLanguage === 'ff'
              ? 'Alaa cuɓaaɗi njaltuɗi e ɗaɓɓugol ngol.'
              : 'Aucun favori ne correspond à votre filtre.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearch('');
            }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] text-xs font-semibold hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] min-h-[38px] transition-colors"
          >
            {t.corpusResetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence initial={false}>
            {filtered.map((item) => {
              const isHighlighted = highlightedId === item.id;
              const typeLabel = item.type === 'corpus' ? t.favFilterCorpus : t.favFilterCulture;
              const metaLabel = uiLanguage === 'ff' ? item.metaLabelFf : item.metaLabelFr;
              const commentary =
                item.type === 'culture'
                  ? uiLanguage === 'ff'
                    ? item.commentaryFf
                    : item.commentaryFr
                  : item.notes;

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  ref={(el) => {
                    cardRefs.current[item.id] = el;
                  }}
                  className={`bg-white dark:bg-[#10201B] border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                    isHighlighted
                      ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/40 shadow-sm'
                      : 'border-[#E2EBE6] dark:border-[#223B32]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7] min-w-0 truncate">
                        <span className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">{typeLabel}</span>
                        {metaLabel && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-[#92400E] dark:text-[#FDE047]">{metaLabel}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <SpeakButton
                          text={item.pulaarText}
                          textLanguage="ff"
                          variantId={item.variantId}
                          uiLanguage={uiLanguage}
                          onError={setAudioError}
                          billingToken={billingToken}
                          compact
                        />
                        <button
                          type="button"
                          onClick={() => removeFavorite(item.id)}
                          aria-label={t.favRemoveAria}
                          title={t.favRemoveAria}
                          aria-pressed={true}
                          className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-xl border border-[#D4AF37]/50 bg-[#FEF3C7]/70 dark:bg-[#D4AF37]/25 hover:bg-[#FEF3C7] dark:hover:bg-[#D4AF37]/35 text-[#B45309] dark:text-[#FDE047] transition-colors"
                        >
                          <Star className="w-4 h-4 fill-[#D4AF37] text-[#B45309] dark:text-[#FDE047]" />
                        </button>
                      </div>
                    </div>

                    {(item.titlePulaar || item.titleFr) && (
                      <div>
                        {item.titlePulaar && (
                          <h2 className="text-base font-bold text-[#064E3B] dark:text-[#6EE7B7]">{item.titlePulaar}</h2>
                        )}
                        {item.titleFr && (
                          <p className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7]">{item.titleFr}</p>
                        )}
                      </div>
                    )}

                    <p className="text-sm sm:text-base font-semibold text-[#0F1F1A] dark:text-[#ECFDF5] leading-relaxed">
                      {item.type === 'culture' ? `« ${item.pulaarText} »` : item.pulaarText}
                    </p>

                    <p className="text-sm text-[#334155] dark:text-[#B4C8BF] leading-relaxed">{item.secondaryText}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E2EBE6] dark:border-[#223B32] flex items-center justify-between gap-3">
                    <div className="text-xs text-[#64748B] dark:text-[#86A195] leading-relaxed line-clamp-2 flex-1">
                      {commentary ||
                        (item.type === 'corpus'
                          ? uiLanguage === 'ff'
                            ? 'Danndaama ummoraade e deftere konnguɗi.'
                            : 'Enregistré depuis le corpus natif.'
                          : '')}
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateTab(item.type === 'corpus' ? 'corpus' : 'culture')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline whitespace-nowrap shrink-0 min-h-[32px]"
                    >
                      <span>{item.type === 'corpus' ? t.navCorpus : t.navCulture}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
