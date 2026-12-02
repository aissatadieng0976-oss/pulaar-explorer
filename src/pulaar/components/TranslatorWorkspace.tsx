// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { PulaarQuickLetters } from './PulaarQuickLetters';
import { AllVariantsCard } from './AllVariantsCard';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  History,
  Loader2,
  PenLine,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { UI_STRINGS } from '../data/i18n';
import { getTranslationLangLabel } from '../data/languages';
import { PULAAR_VARIANTS } from '../data/variants';
import { MicRecorderButton, SpeakButton } from './VoiceControls';
import { VariantSelector } from './VariantSelector';
import {
  PulaarVirtualKeyboard,
  backspaceAtCursor,
  insertTextAtCursor,
} from './PulaarVirtualKeyboard';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';
import type {
  PulaarVariantId,
  TranslationLanguage,
  TranslationResult,
  UILanguage,
} from '../types/pulaar';

interface TranslatorWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  onChangeVariant: (id: PulaarVariantId) => void;
  onOpenCorrectionModal: (sourceText: string, pulaarText: string) => void;
  billingToken?: string | null;
}

interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  sourceLang: TranslationLanguage;
  targetLang: TranslationLanguage;
  variantId: PulaarVariantId;
  result: TranslationResult;
  createdAt: string;
}

const STORAGE_KEY_TRANSLATION_HISTORY = 'pulaar_gpt_translation_history_v1';
const MAX_TRANSLATION_HISTORY = 30;

const TRANSLATION_LANG_IDS: TranslationLanguage[] = [
  'fr',
  'pulaar',
  'en',
  'ar',
  'zh',
  'ru',
];

function isValidLang(value: unknown): value is TranslationLanguage {
  return (
    value === 'fr' ||
    value === 'pulaar' ||
    value === 'en' ||
    value === 'ar' ||
    value === 'zh' ||
    value === 'ru'
  );
}

function loadTranslationHistory(): TranslationHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRANSLATION_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is TranslationHistoryItem =>
          Boolean(
            item &&
              typeof item.id === 'string' &&
              typeof item.sourceText === 'string' &&
              isValidLang(item.sourceLang) &&
              isValidLang(item.targetLang) &&
              typeof item.variantId === 'string' &&
              item.result &&
              typeof item.result.translation === 'string'
          )
      )
      .slice(0, MAX_TRANSLATION_HISTORY);
  } catch {
    return [];
  }
}

function saveTranslationHistory(items: TranslationHistoryItem[]): void {
  const capped = items.slice(0, MAX_TRANSLATION_HISTORY);
  try {
    localStorage.setItem(STORAGE_KEY_TRANSLATION_HISTORY, JSON.stringify(capped));
  } catch {
    // Graceful shrink on storage quota limit
    try {
      localStorage.setItem(STORAGE_KEY_TRANSLATION_HISTORY, JSON.stringify(capped.slice(0, 10)));
    } catch {
      // Ignore if storage disabled
    }
  }
}

function formatShortTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();

    return new Intl.DateTimeFormat('fr-FR', {
      ...(sameDay ? {} : { day: '2-digit', month: 'short' }),
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

export const TranslatorWorkspace: React.FC<TranslatorWorkspaceProps> = ({
  uiLanguage,
  variantId,
  onChangeVariant,
  onOpenCorrectionModal,
  billingToken,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [sourceLang, setSourceLang] = useState<TranslationLanguage>('fr');
  const [targetLang, setTargetLang] = useState<TranslationLanguage>('pulaar');
  const [sourceText, setSourceText] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [variantsText, setVariantsText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isMicBusy, setIsMicBusy] = useState(false);
  const [transcriptNotice, setTranscriptNotice] = useState('');
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(loadTranslationHistory);
  const [historySearch, setHistorySearch] = useState('');
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [copiedHistoryId, setCopiedHistoryId] = useState<string | null>(null);
  const sourceTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const topAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (sourceLang === 'pulaar') {
      setKeyboardOpen(true);
    }
  }, [sourceLang]);

  useEffect(() => {
    saveTranslationHistory(history);
  }, [history]);

  const handleInsertPulaarChar = (text: string) => {
    insertTextAtCursor(sourceTextareaRef.current, sourceText, text, setSourceText);
  };

  const handleVirtualBackspace = () => {
    backspaceAtCursor(sourceTextareaRef.current, sourceText, setSourceText);
  };

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    if (result?.translation) {
      setSourceText(result.translation);
      setResult(null);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedText = sourceText.trim();
    if (!cleanedText || loading || isMicBusy) return;
    setError('');
    setLoading(true);
    try {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
          ...getOwnerAdminHeaders(),
        },
        body: JSON.stringify({
          text: cleanedText,
          sourceLang,
          targetLang,
          variantId,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Erreur de traduction.');
      }
      setResult(data);
      setVariantsText(cleanedText);

      // Persist in recent translation history (deduplicated & capped)
      const normalizedSource = cleanedText.toLowerCase();
      const newItem: TranslationHistoryItem = {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sourceText: cleanedText,
        sourceLang,
        targetLang,
        variantId,
        result: data,
        createdAt: new Date().toISOString(),
      };
      setHistory((prev) => {
        const deduped = prev.filter(
          (item) =>
            !(
              item.sourceLang === sourceLang &&
              item.targetLang === targetLang &&
              item.variantId === variantId &&
              item.sourceText.trim().toLowerCase() === normalizedSource
            )
        );
        return [newItem, ...deduped].slice(0, MAX_TRANSLATION_HISTORY);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’effectuer la traduction.');
    } finally {
      setLoading(false);
    }
  };

  const getLangLabel = (langId: TranslationLanguage): string =>
    getTranslationLangLabel(langId, uiLanguage);

  const getVariantLabel = (vId: PulaarVariantId): string => {
    const found = PULAAR_VARIANTS.find((v) => v.id === vId);
    if (!found) return vId;
    return uiLanguage === 'ff' ? found.nameFf : found.nameFr;
  };

  const handleRestoreHistoryItem = (item: TranslationHistoryItem) => {
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    if (item.variantId !== variantId) {
      onChangeVariant(item.variantId);
    }
    setSourceText(item.sourceText);
    setResult(item.result);
    setError('');
    topAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyHistoryTranslation = async (e: React.MouseEvent, item: TranslationHistoryItem) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(item.result.translation);
      setCopiedHistoryId(item.id);
      window.setTimeout(() => {
        setCopiedHistoryId((prev) => (prev === item.id ? null : prev));
      }, 1500);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const handleDeleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) =>
      `${item.sourceText} ${item.result.translation} ${item.result.notes || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [history, historySearch]);

  const confidenceBadge = (level: TranslationResult['confidenceLevel']) => {
    if (level === 'verified_corpus') {
      return (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] dark:text-[#6EE7B7]">
          <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
          <span>{t.confidenceVerified}</span>
        </div>
      );
    }
    if (level === 'probable') {
      return (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E] dark:text-[#FDE047]">
          <HelpCircle className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
          <span>{t.confidenceProbable}</span>
        </div>
      );
    }
    return (
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] dark:text-[#FDBA74]">
        <AlertTriangle className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
        <span>{t.confidenceUncertain}</span>
      </div>
    );
  };

  return (
    <div ref={topAnchorRef} className="max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
            {t.translateTitle}
          </h1>
          <p className="text-sm text-[#56655F] dark:text-[#9EB3A9] mt-1">
            {t.translateSubtitle}
          </p>
        </div>
        <div className="w-full md:w-80">
          <VariantSelector
            value={variantId}
            onChange={onChangeVariant}
            uiLanguage={uiLanguage}
            compact
          />
        </div>
      </div>

      <form
        onSubmit={handleTranslate}
        className="bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-2xl p-4 sm:p-6 space-y-5"
      >
        {/* Language selector bar */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-[#56655F] dark:text-[#9EB3A9] mb-1.5">
              {t.sourceLang}
            </label>
            <select
              value={sourceLang}
              onChange={(e) => {
                const next = e.target.value as TranslationLanguage;
                if (next === targetLang) setTargetLang(sourceLang);
                setSourceLang(next);
              }}
              className="w-full min-h-[44px] rounded-xl border border-[#E7E1D4] dark:border-[#284237] px-3 py-2 text-sm font-medium bg-[#FAF7F0] dark:bg-[#182C25] text-[#182420] dark:text-[#F3EFE6] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
            >
              {TRANSLATION_LANG_IDS.map((langId) => (
                <option key={langId} value={langId} className="bg-white dark:bg-[#11221C]">
                  {getTranslationLangLabel(langId, uiLanguage)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label={t.swapLangs}
            title={t.swapLangs}
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] hover:bg-[#F3EDE0] dark:hover:bg-[#20382F] text-[#0D3B2E] dark:text-[#D4B059] flex items-center justify-center transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div>
            <label className="block text-xs font-medium text-[#56655F] dark:text-[#9EB3A9] mb-1.5">
              {t.targetLang}
            </label>
            <select
              value={targetLang}
              onChange={(e) => {
                const next = e.target.value as TranslationLanguage;
                if (next === sourceLang) setSourceLang(targetLang);
                setTargetLang(next);
              }}
              className="w-full min-h-[44px] rounded-xl border border-[#E7E1D4] dark:border-[#284237] px-3 py-2 text-sm font-medium bg-[#FAF7F0] dark:bg-[#182C25] text-[#182420] dark:text-[#F3EFE6] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
            >
              {TRANSLATION_LANG_IDS.map((langId) => (
                <option key={langId} value={langId} className="bg-white dark:bg-[#11221C]">
                  {getTranslationLangLabel(langId, uiLanguage)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dual panes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Source box */}
          <div className="flex flex-col gap-2">
            <PulaarVirtualKeyboard
              uiLanguage={uiLanguage}
              onInsert={handleInsertPulaarChar}
              onBackspace={handleVirtualBackspace}
              isOpen={keyboardOpen}
              onToggleOpen={setKeyboardOpen}
              disabled={loading}
            />
            <textarea
              ref={sourceTextareaRef}
              rows={5}
              dir={sourceLang === 'ar' ? 'rtl' : 'ltr'}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder={t.translatePlaceholder}
              className="pulaar-glyph w-full rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] p-4 text-sm sm:text-base text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#56655F] dark:placeholder:text-[#9EB3A9] focus:bg-white dark:focus:bg-[#11221C] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
            />
            <PulaarQuickLetters targetRef={sourceTextareaRef} className="flex-wrap" />
            <div className="flex items-center justify-between gap-2">
              <MicRecorderButton
                variantId={variantId}
                uiLanguage={uiLanguage}
                onRecordingStateChange={setIsMicBusy}
                onTranscript={(txt, meta) => {
                  setSourceText((prev) => (prev ? `${prev.trim()} ${txt}` : txt));
                  setTranscriptNotice(meta?.honestyNote || t.micTranscriptExperimental);
                }}
                onError={setError}
                disabled={loading}
                billingToken={billingToken}
              />
              <button
                type="submit"
                disabled={!sourceText.trim() || loading || isMicBusy}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] text-sm font-semibold hover:bg-[#165341] dark:hover:bg-[#237B61] transition-colors disabled:opacity-45 inline-flex items-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? t.translating : t.translateAction}</span>
              </button>
            </div>
            {transcriptNotice && (
              <p className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">{transcriptNotice}</p>
            )}
          </div>

          {/* Target result box */}
          <div className="fiche rounded-xl border border-[#E7E1D4] dark:border-[#21362D] bg-[#FAF7F0] dark:bg-[#182C25] p-5 flex flex-col justify-between min-h-[190px]">
            {result ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  {confidenceBadge(result.confidenceLevel)}
                  <SpeakButton
                    text={result.translation}
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    textLanguage={targetLang === 'pulaar' ? 'ff' : targetLang}
                    onError={setError}
                    compact
                    billingToken={billingToken}
                  />
                </div>

                <p
                  dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                  lang={targetLang === 'pulaar' ? 'ff' : targetLang}
                  className={`whitespace-pre-wrap pt-1 ${
                    targetLang === 'pulaar'
                      ? 'pulaar-term text-xl sm:text-2xl'
                      : 'fiche-translation text-base sm:text-lg'
                  }`}
                >
                  {result.translation}
                </p>

                {result.dialectWarning && (
                  <p className="text-xs text-[#9A3412] dark:text-[#FDBA74] bg-[#FFF7ED] dark:bg-[#7C2D12]/35 border border-[#FDBA74]/50 dark:border-[#EA580C]/40 rounded-lg px-3 py-2">
                    {result.dialectWarning}
                  </p>
                )}

                <div aria-hidden="true" className="fiche-rule" />
                {result.notes && (
                  <p className="fiche-note text-xs text-[#334155] dark:text-[#B4C8BF] leading-relaxed">
                    <span className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                      {t.dialectNotesLabel} :{' '}
                    </span>
                    {result.notes}
                  </p>
                )}

                {result.alternatives.length > 0 && (
                  <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                    <span className="font-semibold">{t.alternativesLabel} : </span>
                    <span>{result.alternatives.join(' · ')}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-[#E2EBE6] dark:border-[#223B32] flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCorrectionModal(
                        sourceLang === 'pulaar' ? result.translation : sourceText,
                        targetLang === 'pulaar' ? result.translation : sourceText
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#92400E] dark:text-[#FDE047] bg-[#FEF3C7]/70 dark:bg-[#D4AF37]/20 hover:bg-[#FEF3C7] dark:hover:bg-[#D4AF37]/30 border border-[#D4AF37]/30"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>{t.correctOrValidate}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[#64748B] dark:text-[#9AB2A7] text-center py-8">
                {t.translationResultLabel}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="font-semibold underline shrink-0"
            >
              OK
            </button>
          </div>
        )}
      </form>

      {variantsText && <AllVariantsCard text={variantsText} />}

      {/* Translation History Section */}
      <section
        aria-label={t.translateHistoryTitle}
        className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2 min-w-0">
              <h2 className="text-base font-bold text-[#064E3B] dark:text-[#6EE7B7] truncate">
                {t.translateHistoryTitle}
              </h2>
              {history.length > 0 && (
                <span className="text-xs font-semibold text-[#92400E] dark:text-[#FDE047] tabular-nums">
                  · {history.length}
                </span>
              )}
            </div>
          </div>

          {history.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {history.length >= 4 && (
                <div className="relative flex-1 sm:flex-initial">
                  <Search
                    className="w-3.5 h-3.5 text-[#64748B] dark:text-[#86A195] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder={t.translateHistorySearchPlaceholder}
                    className="w-full sm:w-48 h-9 pl-8 pr-7 rounded-xl text-xs bg-[#F8FAF9] dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] border border-[#DCE8E2] dark:border-[#2C4D41] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/40 dark:focus:ring-[#34D399]/50"
                  />
                  {historySearch && (
                    <button
                      type="button"
                      onClick={() => setHistorySearch('')}
                      aria-label={t.headerSearchClear}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#86A195] hover:text-[#064E3B] dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {confirmClearHistory ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setHistory([]);
                      setHistorySearch('');
                      setConfirmClearHistory(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold min-h-[36px] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.translateHistoryConfirmClear}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(false)}
                    className="px-2.5 py-1.5 rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] text-xs font-medium text-[#475569] dark:text-[#B4C8BF] hover:bg-[#F8FAF9] dark:hover:bg-[#172B24] min-h-[36px] transition-colors"
                  >
                    {t.translateHistoryCancelClear}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2EBE6] dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] hover:bg-red-50 dark:hover:bg-red-950/40 hover:border-red-200 dark:hover:border-red-800/60 text-xs font-medium text-[#475569] dark:text-[#B4C8BF] hover:text-red-700 dark:hover:text-red-300 min-h-[36px] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.translateHistoryClearAll}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE8E2] dark:border-[#223B32] bg-[#F8FAF9] dark:bg-[#152923]/60 px-4 py-6 text-center text-xs sm:text-sm text-[#64748B] dark:text-[#9AB2A7]">
            {t.translateHistoryEmpty}
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="rounded-xl border border-[#E2EBE6] dark:border-[#223B32] bg-[#F8FAF9] dark:bg-[#152923]/60 px-4 py-5 text-center text-xs text-[#64748B] dark:text-[#9AB2A7]">
            {t.translateHistoryNoMatch}
          </div>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {filteredHistory.map((item) => {
                const isCopied = copiedHistoryId === item.id;
                const involvesPulaar =
                  item.sourceLang === 'pulaar' || item.targetLang === 'pulaar';
                return (
                  <motion.div
                    key={item.id}
                    layout="position"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => handleRestoreHistoryItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRestoreHistoryItem(item);
                      }
                    }}
                    className="group rounded-xl border border-[#E2EBE6] dark:border-[#223B32] bg-[#F8FAF9] dark:bg-[#152923] hover:border-[#064E3B]/35 dark:hover:border-[#34D399]/40 hover:bg-white dark:hover:bg-[#172B24] p-3.5 transition-colors cursor-pointer space-y-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="text-[#475569] dark:text-[#9AB2A7]">
                          {getLangLabel(item.sourceLang)}
                        </span>
                        <ArrowRight className="w-3 h-3 text-[#064E3B] dark:text-[#6EE7B7]" />
                        <span className="text-[#064E3B] dark:text-[#6EE7B7]">
                          {getLangLabel(item.targetLang)}
                        </span>
                        {involvesPulaar && (
                          <span className="text-[#92400E] dark:text-[#FDE047] font-medium">
                            · {getVariantLabel(item.variantId)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-[#64748B] dark:text-[#86A195] tabular-nums mr-1">
                          {formatShortTimestamp(item.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => void handleCopyHistoryTranslation(e, item)}
                          title={isCopied ? t.translateHistoryCopied : t.translateHistoryCopy}
                          aria-label={`${t.translateHistoryCopy}: ${item.result.translation}`}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                            isCopied
                              ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#059669]/40 text-[#065F46] dark:text-[#6EE7B7]'
                              : 'bg-white dark:bg-[#10201B] border-[#E2EBE6] dark:border-[#2C4D41] text-[#334155] dark:text-[#B4C8BF] hover:border-[#064E3B]/35 hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>{t.translateHistoryCopied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span className="hidden sm:inline">{t.translateHistoryCopy}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRestoreHistoryItem(item);
                          }}
                          title={t.translateHistoryRestore}
                          aria-label={t.translateHistoryRestore}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#2C4D41] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span className="hidden sm:inline">{t.translateHistoryRestore}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteHistoryItem(e, item.id)}
                          title={t.translateHistoryDelete}
                          aria-label={t.translateHistoryDelete}
                          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#86A195] hover:text-red-600 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 border-t border-[#E2EBE6]/70 dark:border-[#223B32]">
                      <div
                        dir={item.sourceLang === 'ar' ? 'rtl' : 'ltr'}
                        className="text-xs sm:text-sm text-[#334155] dark:text-[#B4C8BF] line-clamp-2 whitespace-pre-wrap"
                      >
                        {item.sourceText}
                      </div>
                      <div
                        dir={item.targetLang === 'ar' ? 'rtl' : 'ltr'}
                        className="text-xs sm:text-sm font-semibold text-[#0F1F1A] dark:text-[#ECFDF5] line-clamp-2 whitespace-pre-wrap md:border-l md:border-[#E2EBE6] md:dark:border-[#223B32] md:pl-3"
                      >
                        {item.result.translation}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
};
