// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Clock, PenLine, Star, X } from 'lucide-react';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';
import { UI_STRINGS } from '../data/i18n';
import { PULAAR_VARIANTS } from '../data/variants';
import { useFavorites } from '../context/FavoritesContext';
import {
  normalizeLoosePulaar,
  type ExtractedWordSelection,
  type WordLookupMatch,
} from '../lib/pulaarCorpusLookup';
import { UnverifiedInfoNotice } from './UnverifiedInfoNotice';

interface PulaarWordPopoverProps {
  selection: ExtractedWordSelection | null;
  matches: WordLookupMatch[];
  variantId: PulaarVariantId;
  uiLanguage: UILanguage;
  onClose: () => void;
  onProposeContribution: (pulaarWord: string) => void;
}

function renderHighlightedText(text: string, queryWord: string): React.ReactNode {
  const queryLoose = normalizeLoosePulaar(queryWord);
  if (!queryLoose || queryLoose.length < 2) return text;

  const parts = text.split(/([\p{L}\p{M}]+(?:['’ʼʔ-][\p{L}\p{M}]+)*)/gu);
  return parts.map((part, idx) => {
    const partLoose = normalizeLoosePulaar(part);
    const isHit =
      partLoose === queryLoose ||
      (queryLoose.length >= 3 &&
        (partLoose.startsWith(queryLoose) || queryLoose.startsWith(partLoose)) &&
        Math.min(partLoose.length, queryLoose.length) >= 3);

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

export const PulaarWordPopover: React.FC<PulaarWordPopoverProps> = ({
  selection,
  matches,
  variantId,
  uiLanguage,
  onClose,
  onProposeContribution,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const { isFavorite, toggleFavorite } = useFavorites();
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number; placedAbove: boolean } | null>(
    null
  );

  // Compute viewport-clamped position directly above or below the double-clicked word
  useLayoutEffect(() => {
    if (!selection) {
      setCoords(null);
      return;
    }

    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const popoverW = Math.min(352, viewportW - 24);
    const measuredH = popoverRef.current?.offsetHeight || 235;
    const gap = 10;

    const anchorCenterX = selection.rect.left + selection.rect.width / 2;
    const left = Math.max(12, Math.min(viewportW - popoverW - 12, anchorCenterX - popoverW / 2));

    const spaceAbove = selection.rect.top - 12;
    const spaceBelow = viewportH - selection.rect.bottom - 12;

    let placedAbove = spaceAbove >= measuredH + gap || spaceAbove > spaceBelow;
    let top = placedAbove
      ? Math.max(12, selection.rect.top - measuredH - gap)
      : Math.min(viewportH - measuredH - 12, selection.rect.bottom + gap);

    if (top < 12) {
      top = 12;
      placedAbove = false;
    }

    setCoords({ top, left, placedAbove });
  }, [selection, matches.length]);

  useEffect(() => {
    if (!selection) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [selection, onClose]);

  const activeVariantObj =
    PULAAR_VARIANTS.find((v) => v.id === variantId) ?? PULAAR_VARIANTS[0];

  const getMatchFavoriteItemId = (match: WordLookupMatch): string =>
    match.corpusEntryId || match.id;

  const getWordFallbackFavoriteItemId = (word: string): string =>
    `chat-word-${variantId}-${normalizeLoosePulaar(word) || word.toLowerCase()}`;

  const handleToggleMatchFavorite = (match: WordLookupMatch) => {
    const vObj = match.variantId
      ? PULAAR_VARIANTS.find((v) => v.id === match.variantId)
      : activeVariantObj;
    const catKey = match.category as keyof typeof UI_STRINGS.fr.corpusCategories | undefined;
    const catFr = catKey ? UI_STRINGS.fr.corpusCategories[catKey] : undefined;
    const catFf = catKey ? UI_STRINGS.ff.corpusCategories[catKey] : undefined;

    const metaLabelFr = vObj
      ? catFr
        ? `${vObj.nameFr} · ${catFr}`
        : `${vObj.nameFr} · ${match.source === 'lexicon' ? 'Lexique' : 'Corpus'}`
      : match.variantLabel;
    const metaLabelFf = vObj
      ? catFf
        ? `${vObj.nameFf} · ${catFf}`
        : `${vObj.nameFf} · ${match.source === 'lexicon' ? 'Deftere' : 'Korpus'}`
      : match.variantLabel;

    toggleFavorite({
      itemId: getMatchFavoriteItemId(match),
      type: 'corpus',
      pulaarText: match.pulaarText,
      secondaryText: match.translation,
      notes: match.notes,
      metaLabelFr,
      metaLabelFf,
      variantId: match.variantId || variantId,
      category: match.category || 'traduction',
    });
  };

  const handleTogglePrimaryWordFavorite = () => {
    if (!selection) return;
    if (matches.length > 0) {
      handleToggleMatchFavorite(matches[0]);
      return;
    }
    toggleFavorite({
      itemId: getWordFallbackFavoriteItemId(selection.word),
      type: 'corpus',
      pulaarText: selection.word,
      secondaryText:
        uiLanguage === 'ff'
          ? 'Helmere Pulaar danndaande gila e yeewtere'
          : 'Mot Pulaar enregistré depuis la discussion',
      metaLabelFr: `${activeVariantObj.nameFr} · Discussion`,
      metaLabelFf: `${activeVariantObj.nameFf} · Yeewtere`,
      variantId,
      category: 'conversation',
    });
  };

  const primaryFavItemId = selection
    ? matches.length > 0
      ? getMatchFavoriteItemId(matches[0])
      : getWordFallbackFavoriteItemId(selection.word)
    : '';
  const isPrimaryFavorited = Boolean(selection && isFavorite('corpus', primaryFavItemId));

  return (
    <AnimatePresence>
      {selection && (
        <motion.div
          ref={popoverRef}
          key={`word-popover-${selection.word}-${Math.round(selection.rect.top)}`}
          role="dialog"
          aria-label={t.wordLookupTitle}
          initial={{ opacity: 0, scale: 0.96, y: coords?.placedAbove ? 6 : -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: coords?.placedAbove ? 4 : -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            top: coords ? `${coords.top}px` : `${Math.max(12, selection.rect.bottom + 10)}px`,
            left: coords ? `${coords.left}px` : '12px',
            width: 'min(352px, calc(100vw - 24px))',
          }}
          className="z-50 rounded-2xl border border-[#064E3B]/20 dark:border-[#2C4D41] bg-white dark:bg-[#10201B] shadow-xl overflow-hidden text-left"
        >
          {/* Header */}
          <div className="px-3.5 py-2.5 bg-[#F2F7F4] dark:bg-[#152923] border-b border-[#E2EBE6] dark:border-[#223B32] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#064E3B] dark:bg-[#059669] text-[#FDE047] flex items-center justify-center shrink-0">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#475569] dark:text-[#9AB2A7] leading-tight">
                  {t.wordLookupTitle}
                </div>
                <div className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7] truncate">
                  « {selection.word} »
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleTogglePrimaryWordFavorite}
                aria-pressed={isPrimaryFavorited}
                aria-label={
                  isPrimaryFavorited
                    ? t.wordLookupRemoveFavoriteAria
                    : t.wordLookupSaveFavoriteAria
                }
                title={
                  isPrimaryFavorited
                    ? t.wordLookupRemoveFavoriteAria
                    : t.wordLookupSaveFavoriteAria
                }
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isPrimaryFavorited
                    ? 'bg-[#FEF3C7] dark:bg-[#D4AF37]/25 border-[#D4AF37]/50 text-[#92400E] dark:text-[#FDE047]'
                    : 'bg-white dark:bg-[#10201B] border-[#DCE8E2] dark:border-[#2C4D41] text-[#334155] dark:text-[#B4C8BF] hover:border-[#D4AF37]/60 hover:text-[#92400E] dark:hover:text-[#FDE047]'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    isPrimaryFavorited ? 'fill-[#D4AF37] text-[#D4AF37] dark:fill-[#FDE047] dark:text-[#FDE047]' : ''
                  }`}
                />
                <span>
                  {isPrimaryFavorited ? t.wordLookupSavedFavorite : t.wordLookupSaveFavorite}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.wordLookupClose}
                className="p-1.5 rounded-lg text-[#475569] dark:text-[#9AB2A7] hover:bg-[#E2EBE6] dark:hover:bg-[#1F382F] hover:text-[#064E3B] dark:hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Results body */}
          <div className="max-h-64 overflow-y-auto p-3 space-y-2.5">
            {matches.length > 0 ? (
              matches.map((match) => {
                const matchFavId = getMatchFavoriteItemId(match);
                const matchSaved = isFavorite('corpus', matchFavId);
                return (
                  <div
                    key={match.id}
                    className="rounded-xl border border-[#E2EBE6] dark:border-[#223B32] bg-[#F8FAF9] dark:bg-[#152923] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] leading-snug min-w-0 flex-1">
                        {renderHighlightedText(match.pulaarText, selection.word)}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleMatchFavorite(match)}
                        aria-pressed={matchSaved}
                        aria-label={
                          matchSaved
                            ? t.wordLookupRemoveFavoriteAria
                            : t.wordLookupSaveFavoriteAria
                        }
                        title={
                          matchSaved
                            ? t.wordLookupRemoveFavoriteAria
                            : t.wordLookupSaveFavoriteAria
                        }
                        className={`p-1 rounded-md transition-colors shrink-0 ${
                          matchSaved
                            ? 'text-[#D4AF37] dark:text-[#FDE047] bg-[#FEF3C7]/80 dark:bg-[#D4AF37]/20'
                            : 'text-[#64748B] dark:text-[#86A195] hover:text-[#B45309] dark:hover:text-[#FDE047] hover:bg-white dark:hover:bg-[#10201B]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${matchSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <div className="text-xs text-[#0F1F1A] dark:text-[#ECFDF5] leading-relaxed">
                      {match.translation}
                    </div>
                    {match.notes && (
                      <div className="text-[11px] text-[#475569] dark:text-[#9AB2A7] leading-snug border-t border-[#E2EBE6]/80 dark:border-[#223B32] pt-1.5">
                        {match.notes}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 text-[10px]">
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
                );
              })
            ) : (
              <UnverifiedInfoNotice
                uiLanguage={uiLanguage}
                term={selection.word}
                compact
              />
            )}
          </div>

          {/* Footer quick contribute action */}
          <div className="px-3 py-2 bg-[#F8FAF9] dark:bg-[#0D1B16] border-t border-[#E2EBE6] dark:border-[#223B32] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const word = selection.word;
                onClose();
                onProposeContribution(word);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#92400E] dark:text-[#FDE047] bg-[#FEF3C7]/70 dark:bg-[#D4AF37]/20 hover:bg-[#FEF3C7] dark:hover:bg-[#D4AF37]/30 border border-[#D4AF37]/30 transition-colors"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>{t.wordLookupAddToCorpus}</span>
            </button>
            <span className="text-[10px] text-[#64748B] dark:text-[#7A968B]">
              {matches.length > 0 ? t.wordLookupMatchesCount(matches.length) : 'Corpus Pulaar'}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
