import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PULAAR_SPECIAL_CHARS, PULAAR_VARIANTS } from '../data/variants';
import { UI_STRINGS } from '../data/i18n';
import type { CorpusEntry, PulaarVariantId, UILanguage } from '../types/pulaar';

interface ContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultVariantId: PulaarVariantId;
  defaultSourceText?: string;
  defaultPulaarText?: string;
  uiLanguage: UILanguage;
  onSubmitted: (entry: CorpusEntry) => void;
}

export const ContributionModal: React.FC<ContributionModalProps> = ({
  isOpen,
  onClose,
  defaultVariantId,
  defaultSourceText = '',
  defaultPulaarText = '',
  uiLanguage,
  onSubmitted,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [variantId, setVariantId] = useState<PulaarVariantId>(defaultVariantId);
  const [sourceText, setSourceText] = useState(defaultSourceText);
  const [pulaarText, setPulaarText] = useState(defaultPulaarText);
  const [notes, setNotes] = useState('');
  const [contributorName, setContributorName] = useState('');
  const [contributorRegion, setContributorRegion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const insertChar = (ch: string) => {
    setPulaarText((prev) => prev + ch);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const resp = await fetch('/api/corpus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantId,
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
        throw new Error(data.error || 'Erreur lors de l’enregistrement.');
      }
      setSuccess(true);
      onSubmitted(data.entry);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 dark:bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contrib-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#10201B] rounded-2xl border border-[#064E3B]/15 dark:border-[#223B32] shadow-xl overflow-hidden text-[#0F1F1A] dark:text-[#ECFDF5]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2EBE6] dark:border-[#223B32] bg-[#F8FAF9] dark:bg-[#0D1A16]">
          <h2 id="contrib-modal-title" className="text-base font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
            {t.modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalCancel}
            className="p-2 rounded-lg text-[#475569] dark:text-[#9AB2A7] hover:text-[#0F1F1A] dark:hover:text-[#ECFDF5] hover:bg-black/5 dark:hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {success ? (
            <div className="py-8 flex flex-col items-center text-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-[#059669] dark:text-[#34D399]" />
              <p className="text-sm font-medium text-[#064E3B] dark:text-[#6EE7B7]">{t.modalSaveSuccess}</p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1.5">
                  {t.variantLabel}
                </label>
                <select
                  value={variantId}
                  onChange={(e) => setVariantId(e.target.value as PulaarVariantId)}
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] px-3 py-2.5 text-sm bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#34D399]"
                >
                  {PULAAR_VARIANTS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {uiLanguage === 'ff' ? v.nameFf : v.nameFr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1.5">
                  {t.corpusSourceTextLabel}
                </label>
                <textarea
                  required
                  rows={2}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#78968A] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#34D399]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF]">
                    {t.corpusPulaarTextLabel}
                  </label>
                  <div className="flex items-center gap-1">
                    {PULAAR_SPECIAL_CHARS.slice(0, 5).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => insertChar(ch)}
                        className="w-7 h-7 rounded-md bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] text-xs font-semibold hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] border border-transparent dark:border-[#2C4D41]"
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
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#78968A] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#34D399]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1.5">
                    {t.corpusContributorLabel}
                  </label>
                  <input
                    type="text"
                    value={contributorName}
                    onChange={(e) => setContributorName(e.target.value)}
                    placeholder="Ex: Aïssata D."
                    className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#78968A] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#34D399]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1.5">
                    {t.corpusRegionLabel}
                  </label>
                  <input
                    type="text"
                    value={contributorRegion}
                    onChange={(e) => setContributorRegion(e.target.value)}
                    placeholder="Ex: Matam / Labé"
                    className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#78968A] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#34D399]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] dark:text-[#B4C8BF] mb-1.5">
                  {t.corpusNotesLabel}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#78968A] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#34D399]"
                />
              </div>

              {error && (
                <p className="text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[#475569] dark:text-[#9AB2A7] hover:bg-black/5 dark:hover:bg-white/10 min-h-[40px]"
                >
                  {t.modalCancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#064E3B] dark:bg-[#059669] text-white hover:bg-[#065F46] dark:hover:bg-[#10B981] min-h-[40px] disabled:opacity-60"
                >
                  {submitting ? '…' : t.corpusSubmitBtn}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
