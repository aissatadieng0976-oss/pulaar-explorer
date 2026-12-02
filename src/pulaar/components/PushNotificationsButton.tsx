import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellOff, BookOpen, Check, MessageSquare, Send, X } from 'lucide-react';
import { UI_STRINGS } from '../data/i18n';
import { MODAL_BACKDROP_VARIANTS, MODAL_PANEL_VARIANTS } from '../lib/motion';
import type { UILanguage } from '../types/pulaar';
import type { usePushNotifications } from '../hooks/usePushNotifications';

type PushController = ReturnType<typeof usePushNotifications>;

interface PushNotificationsButtonProps {
  uiLanguage: UILanguage;
  push: PushController;
}

export const PushNotificationsButton: React.FC<PushNotificationsButtonProps> = ({
  uiLanguage,
  push,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        push.clearMessages();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, push]);

  const handleClose = () => {
    setOpen(false);
    push.clearMessages();
  };

  const statusText =
    push.permission === 'denied'
      ? t.pushStatusDenied
      : push.enabled
      ? t.pushStatusActive
      : t.pushStatusOff;

  const statusClasses =
    push.permission === 'denied'
      ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-200 border-red-200 dark:border-red-800'
      : push.enabled
      ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#065F46] dark:text-[#6EE7B7] border-[#059669]/30 dark:border-[#059669]/40'
      : 'bg-[#F8FAF9] dark:bg-[#152923] text-[#475569] dark:text-[#9AB2A7] border-[#E2EBE6] dark:border-[#223B32]';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.pushBtnLabel}
        title={t.pushBtnLabel}
        className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] shrink-0 ${
          push.enabled
            ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#D1FAE5] dark:hover:bg-[#064E3B]/65 border border-[#059669]/30 dark:border-[#059669]/40'
            : 'bg-white dark:bg-[#152923] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] border border-[#E2EBE6] dark:border-[#2C4D41]'
        }`}
      >
        <Bell className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">{t.pushBtnLabel}</span>
        {push.enabled && (
          <span
            className="w-2 h-2 rounded-full bg-[#D4AF37] ring-2 ring-white dark:ring-[#10201B] shrink-0"
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="push-modal-backdrop"
            variants={MODAL_BACKDROP_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F1A]/45 dark:bg-black/70 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="push-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <motion.div
              variants={MODAL_PANEL_VARIANTS}
              className="w-full max-w-md bg-white dark:bg-[#10201B] rounded-2xl border border-[#E2EBE6] dark:border-[#223B32] shadow-2xl overflow-hidden text-[#0F1F1A] dark:text-[#ECFDF5]"
            >
            {/* Header */}
            <div className="px-5 py-4 bg-[#064E3B] dark:bg-[#0D2E24] text-white flex items-start justify-between gap-3 border-b border-transparent dark:border-[#223B32]">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4.5 h-4.5 text-[#D4AF37]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="push-modal-title"
                    className="font-display font-bold text-base leading-snug"
                  >
                    {t.pushModalTitle}
                  </h2>
                  <p className="text-xs text-emerald-100/90 mt-1 leading-relaxed">
                    {t.pushModalSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label={t.subPreviewClose}
                className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/15 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Status row */}
              <div
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${statusClasses}`}
              >
                <span className="flex items-center gap-2">
                  {push.enabled ? (
                    <Check className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                  ) : (
                    <BellOff className="w-4 h-4 opacity-70 shrink-0" />
                  )}
                  {statusText}
                </span>
              </div>

              {/* Preference toggles */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32]">
                  <div className="flex items-start gap-3 min-w-0">
                    <MessageSquare className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F1F1A] dark:text-[#ECFDF5]">{t.pushPrefAiTitle}</p>
                      <p className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5 leading-relaxed">
                        {t.pushPrefAiDesc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={push.prefs.aiReplies}
                    aria-label={t.pushPrefAiTitle}
                    onClick={() => push.updatePreferences({ aiReplies: !push.prefs.aiReplies })}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      push.prefs.aiReplies ? 'bg-[#064E3B] dark:bg-[#059669]' : 'bg-[#CBD5E1] dark:bg-[#2C4D41]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        push.prefs.aiReplies ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32]">
                  <div className="flex items-start gap-3 min-w-0">
                    <BookOpen className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F1F1A] dark:text-[#ECFDF5]">
                        {t.pushPrefCorpusTitle}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5 leading-relaxed">
                        {t.pushPrefCorpusDesc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={push.prefs.corpusUpdates}
                    aria-label={t.pushPrefCorpusTitle}
                    onClick={() =>
                      push.updatePreferences({ corpusUpdates: !push.prefs.corpusUpdates })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      push.prefs.corpusUpdates ? 'bg-[#064E3B] dark:bg-[#059669]' : 'bg-[#CBD5E1] dark:bg-[#2C4D41]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        push.prefs.corpusUpdates ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Feedback or error */}
              {push.feedback && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#059669]/30 dark:border-[#059669]/40 text-xs font-medium text-[#065F46] dark:text-[#6EE7B7]">
                  {push.feedback}
                </div>
              )}
              {push.error && (
                <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-medium text-red-700 dark:text-red-200 leading-relaxed">
                  {push.error}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {!push.enabled ? (
                  <button
                    type="button"
                    disabled={push.busy}
                    onClick={() => void push.enableNotifications()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053D2E] dark:hover:bg-[#10B981] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    {t.pushEnableBtn}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={push.busy}
                      onClick={() => void push.sendTestNotification()}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053D2E] dark:hover:bg-[#10B981] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {t.pushTestBtn}
                    </button>
                    <button
                      type="button"
                      disabled={push.busy}
                      onClick={() => void push.disableNotifications()}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F1F5F9] dark:bg-[#172B24] hover:bg-[#E2E8F0] dark:hover:bg-[#1F382F] border border-transparent dark:border-[#2C4D41] disabled:opacity-60 text-[#334155] dark:text-[#B4C8BF] text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <BellOff className="w-3.5 h-3.5" />
                      {t.pushDisableBtn}
                    </button>
                  </>
                )}
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
