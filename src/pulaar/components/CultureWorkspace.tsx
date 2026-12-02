// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useState } from 'react';
import { BookOpen, Search, Star } from 'lucide-react';
import { CULTURE_LIBRARY } from '../data/culture';
import { useFavorites } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { UI_STRINGS } from '../data/i18n';
import { SpeakButton } from './VoiceControls';
import type { UILanguage } from '../types/pulaar';

interface CultureWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
}

export const CultureWorkspace: React.FC<CultureWorkspaceProps> = ({
  uiLanguage,
  billingToken,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const { isFavorite, toggleFavorite } = useFavorites();
  const { calmReading, setCalmReading } = useTheme();
  const [filter, setFilter] = useState<'all' | 'proverb' | 'story' | 'tradition'>('all');
  const [search, setSearch] = useState('');
  const [audioError, setAudioError] = useState('');

  const items = CULTURE_LIBRARY.filter((item) => {
    if (filter !== 'all' && item.category !== filter) return false;
    if (!calmReading && search.trim()) {
      const q = search.trim().toLowerCase();
      return `${item.titlePulaar} ${item.titleFr} ${item.pulaarText} ${item.frenchText}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  const categoryLabel = (cat: 'proverb' | 'story' | 'tradition') => {
    if (cat === 'proverb') return t.cultureProverbs;
    if (cat === 'story') return t.cultureStories;
    return t.cultureTraditions;
  };

  return (
    <div
      className={
        calmReading
          ? 'max-w-3xl mx-auto w-full px-5 sm:px-8 py-6 sm:py-10 space-y-8'
          : 'max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6'
      }
    >
      <div className="space-y-2">
        {calmReading && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8E1D3] dark:border-[#24332C] text-xs text-[#6B5E4A] dark:text-[#B6C5BC]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7]" />
              <span>{t.calmReadingActiveBanner}</span>
            </span>
            <button
              type="button"
              onClick={() => setCalmReading(false)}
              className="font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline"
            >
              {t.calmReadingExit}
            </button>
          </div>
        )}

        <h1
          className={`font-display font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] ${
            calmReading ? 'text-3xl sm:text-4xl tracking-tight pt-1' : 'text-2xl sm:text-3xl'
          }`}
        >
          {t.cultureTitle}
        </h1>
        <p
          className={
            calmReading
              ? 'text-base sm:text-lg text-[#56655F] dark:text-[#9EB3A9] leading-relaxed'
              : 'text-sm text-[#56655F] dark:text-[#9EB3A9] mt-1'
          }
        >
          {t.cultureSubtitle}
        </p>
      </div>

      {/* Category filters: minimal underline links in calmReading, refined toolbar + search otherwise */}
      {calmReading ? (
        <nav
          aria-label={t.cultureTitle}
          className="flex items-center gap-5 border-b border-[#E7E1D4] dark:border-[#21362D] overflow-x-auto"
        >
          {(
            [
              ['all', t.cultureAll],
              ['proverb', t.cultureProverbs],
              ['story', t.cultureStories],
              ['tradition', t.cultureTraditions],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`pb-3 text-sm sm:text-base font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors min-h-[42px] ${
                filter === id
                  ? 'border-[#B8923A] dark:border-[#D4B059] text-[#0D3B2E] dark:text-[#F3EFE6] font-semibold'
                  : 'border-transparent text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-xl overflow-x-auto">
            {(
              [
                ['all', t.cultureAll],
                ['proverb', t.cultureProverbs],
                ['story', t.cultureStories],
                ['tradition', t.cultureTraditions],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 min-h-[38px] transition-colors ${
                  filter === id
                    ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] font-semibold'
                    : 'text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-[#56655F] dark:text-[#9EB3A9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.cultureSearchPlaceholder}
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-white dark:bg-[#11221C] text-sm text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#56655F] dark:placeholder:text-[#9EB3A9] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
            />
          </div>
        </div>
      )}

      {audioError && (
        <p className="text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2">
          {audioError}
        </p>
      )}

      {items.length === 0 ? (
        <div
          className={`rounded-2xl p-8 text-center space-y-3 border ${
            calmReading
              ? 'bg-[#FFFDF8] dark:bg-[#151F1B] border-[#E8E1D3] dark:border-[#24332C]'
              : 'bg-white dark:bg-[#10201B] border-[#E2EBE6] dark:border-[#223B32]'
          }`}
        >
          <p className="text-sm text-[#475569] dark:text-[#9AB2A7]">
            {uiLanguage === 'ff'
              ? 'Alaa binndanɗe pinal njaltuɗe e ɗaɓɓugol ngol.'
              : 'Aucun proverbe, récit ou tradition ne correspond à votre recherche.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearch('');
            }}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] text-xs font-semibold hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] min-h-[38px] transition-colors"
          >
            {uiLanguage === 'ff' ? 'Hollit fof' : 'Réinitialiser les filtres'}
          </button>
        </div>
      ) : (
        <div className={calmReading ? 'space-y-7' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
          {items.map((item) => {
            const favorited = isFavorite('culture', item.id);
            const catFr = UI_STRINGS.fr[
              item.category === 'proverb'
                ? 'cultureProverbs'
                : item.category === 'story'
                ? 'cultureStories'
                : 'cultureTraditions'
            ];
            const catFf = UI_STRINGS.ff[
              item.category === 'proverb'
                ? 'cultureProverbs'
                : item.category === 'story'
                ? 'cultureStories'
                : 'cultureTraditions'
            ];
            return (
              <article
                key={item.id}
                className={
                  calmReading
                    ? 'bg-[#FFFDF8] dark:bg-[#151F1B] border border-[#E8E1D3] dark:border-[#24332C] rounded-2xl p-6 sm:p-9 flex flex-col justify-between gap-6'
                    : 'bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 flex flex-col justify-between gap-4'
                }
              >
                <div className={calmReading ? 'space-y-5' : 'space-y-3'}>
                  {/* Unboxed metadata line */}
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`font-medium ${
                        calmReading
                          ? 'text-sm text-[#92400E] dark:text-[#FDE047]'
                          : 'text-xs text-[#92400E] dark:text-[#FDE047]'
                      }`}
                    >
                      <span>{categoryLabel(item.category)}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#5A6660] dark:text-[#9AB2A7]">
                        {item.variantOrigin}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <SpeakButton
                        text={item.pulaarText}
                        textLanguage="ff"
                        uiLanguage={uiLanguage}
                        onError={setAudioError}
                        billingToken={billingToken}
                        compact
                      />
                      <button
                        type="button"
                        onClick={() =>
                          toggleFavorite({
                            itemId: item.id,
                            type: 'culture',
                            pulaarText: item.pulaarText,
                            secondaryText: item.frenchText,
                            titlePulaar: item.titlePulaar,
                            titleFr: item.titleFr,
                            commentaryFr: item.commentaryFr,
                            commentaryFf: item.commentaryFf,
                            metaLabelFr: `${catFr} · ${item.variantOrigin}`,
                            metaLabelFf: `${catFf} · ${item.variantOrigin}`,
                            category: item.category,
                          })
                        }
                        aria-pressed={favorited}
                        aria-label={favorited ? t.favRemoveAria : t.favAddAria}
                        title={favorited ? t.favRemoveAria : t.favAddAria}
                        className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-xl border transition-colors ${
                          favorited
                            ? 'border-[#D4AF37]/60 dark:border-[#D4AF37]/50 bg-[#FEF3C7]/80 dark:bg-[#D4AF37]/25 text-[#B45309] dark:text-[#FDE047]'
                            : 'border-[#E2EBE6] dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] text-[#64748B] dark:text-[#9AB2A7] hover:border-[#D4AF37]/50 hover:text-[#B45309] dark:hover:text-[#FDE047] hover:bg-[#FEF3C7]/40 dark:hover:bg-[#D4AF37]/15'
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            favorited ? 'fill-[#D4AF37] text-[#B45309] dark:text-[#FDE047]' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className={calmReading ? 'space-y-1' : ''}>
                    <h2
                      className={`font-bold text-[#064E3B] dark:text-[#6EE7B7] ${
                        calmReading ? 'text-2xl sm:text-[26px] leading-snug' : 'text-base'
                      }`}
                    >
                      {item.titlePulaar}
                    </h2>
                    <p
                      className={`font-medium ${
                        calmReading
                          ? 'text-base text-[#5A6660] dark:text-[#A9B9B0]'
                          : 'text-xs text-[#475569] dark:text-[#9AB2A7]'
                      }`}
                    >
                      {item.titleFr}
                    </p>
                  </div>

                  <p
                    className={
                      calmReading
                        ? 'text-xl sm:text-[22px] font-medium text-[#1C2621] dark:text-[#F3EFE4] leading-[1.85]'
                        : 'text-sm font-medium text-[#0F1F1A] dark:text-[#ECFDF5] leading-relaxed'
                    }
                  >
                    « {item.pulaarText} »
                  </p>

                  <p
                    className={
                      calmReading
                        ? 'text-lg sm:text-[19px] text-[#37453E] dark:text-[#D1DDD6] leading-[1.85]'
                        : 'text-sm text-[#334155] dark:text-[#B4C8BF] leading-relaxed'
                    }
                  >
                    {item.frenchText}
                  </p>
                </div>

                <div
                  className={
                    calmReading
                      ? 'pt-5 border-t border-[#E8E1D3] dark:border-[#24332C] text-base text-[#4F5D55] dark:text-[#B6C5BC] leading-[1.8]'
                      : 'pt-3 border-t border-[#E2EBE6] dark:border-[#223B32] text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed'
                  }
                >
                  {uiLanguage === 'ff' ? item.commentaryFf : item.commentaryFr}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
