import React, { useEffect, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { UI_STRINGS } from '../data/i18n';
import type { UILanguage } from '../types/pulaar';

interface ShareAppButtonProps {
  uiLanguage: UILanguage;
}

export const ShareAppButton: React.FC<ShareAppButtonProps> = ({ uiLanguage }) => {
  const t = UI_STRINGS[uiLanguage];
  const [feedback, setFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showTemporaryFeedback = (state: 'shared' | 'copied') => {
    setFeedback(state);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFeedback('idle');
      timerRef.current = null;
    }, 2400);
  };

  const handleShare = async () => {
    // Share the clean application root origin (never leak transient query params like checkout session_id)
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const shareData = {
      title: t.shareTitle,
      text: t.shareText,
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        showTemporaryFeedback('shared');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fall through to clipboard copy if native share is restricted (e.g. iframe context)
      }
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(`${shareData.text} ${shareUrl}`.trim());
        showTemporaryFeedback('copied');
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showTemporaryFeedback('copied');
    } catch {
      // Silently ignore if clipboard is completely blocked
    }
  };

  const isSuccess = feedback !== 'idle';
  const label =
    feedback === 'copied'
      ? t.shareCopied
      : feedback === 'shared'
      ? t.shareSuccess
      : t.shareBtn;

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] shrink-0 ${
        isSuccess
          ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#065F46] dark:text-[#6EE7B7] border border-[#059669]/35 dark:border-[#059669]/45'
          : 'bg-white dark:bg-[#152923] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] border border-[#E2EBE6] dark:border-[#2C4D41]'
      }`}
    >
      {isSuccess ? (
        <Check className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0" aria-hidden="true" />
      ) : (
        <Share2 className="w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" aria-hidden="true" />
      )}
      <span className={isSuccess ? 'inline' : 'hidden md:inline'}>{label}</span>
    </button>
  );
};
