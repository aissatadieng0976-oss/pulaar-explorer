import React from 'react';
import {
  Mic,
  MicOff,
  Pause,
  Play,
  Radio,
  Volume2,
  X,
} from 'lucide-react';
import type { HandsFreeStatus } from '../hooks/useHandsFreeVoiceControl';
import type { UILanguage } from '../types/pulaar';

interface HandsFreeHeaderToggleProps {
  enabled: boolean;
  status: HandsFreeStatus;
  uiLanguage: UILanguage;
  onToggle: () => void;
}

/**
 * Clean, high-contrast 44px header control for optional Hands-Free Voice Control.
 * Lives directly inside <header> (never a floating bottom-right button).
 */
export const HandsFreeHeaderToggle: React.FC<HandsFreeHeaderToggleProps> = ({
  enabled,
  status,
  uiLanguage,
  onToggle,
}) => {
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';

  const label = enabled
    ? isFf
      ? 'Alaa juuɗe'
      : isEn
      ? 'Hands-free'
      : 'Mains libres'
    : isFf
    ? 'Daande'
    : isEn
    ? 'Voice'
    : 'Mains libres';

  const title = enabled
    ? isFf
      ? 'Mbaydi alaa juuɗe ina huutoroo — ɓooy ngam uddude'
      : isEn
      ? 'Hands-free voice control active — click to turn off'
      : 'Mode mains libres actif — cliquez pour désactiver'
    : isFf
    ? 'Uddit mbaydi alaa juuɗe (yamiroore daande e nder app fof)'
    : isEn
    ? 'Enable hands-free voice control across Pulaar'
    : 'Activer le contrôle vocal mains libres dans toute l’application';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={title}
      title={title}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap min-h-[44px] min-w-[44px] shrink-0 border ${
        enabled
          ? 'bg-[#0D3B2E] text-[#EED285] border-[#D4B059] shadow-sm hover:bg-[#14503E]'
          : 'bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#F3EFE6] dark:border-[#21362D]'
      }`}
    >
      {enabled ? (
        <Radio
          className={`w-4 h-4 shrink-0 ${
            status === 'listening' ? 'animate-pulse text-[#EED285]' : 'text-[#EED285]'
          }`}
          aria-hidden="true"
        />
      ) : (
        <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

interface HandsFreeStatusStripProps {
  enabled: boolean;
  status: HandsFreeStatus;
  paused: boolean;
  interimTranscript: string;
  lastTranscript: string;
  lastTopic: string | null;
  statusMessage: string;
  uiLanguage: UILanguage;
  onTogglePause: () => void;
  onDisable: () => void;
}

/**
 * In-flow (non-floating, non-blocking) status strip displayed cleanly below <header>
 * ONLY when optional Hands-Free Mode is active.
 */
export const HandsFreeStatusStrip: React.FC<HandsFreeStatusStripProps> = ({
  enabled,
  status,
  paused,
  interimTranscript,
  lastTranscript,
  lastTopic,
  statusMessage,
  uiLanguage,
  onTogglePause,
  onDisable,
}) => {
  if (!enabled && status !== 'unsupported' && status !== 'denied') {
    return null;
  }

  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';

  const stateBadge =
    status === 'speaking'
      ? isFf
        ? 'Charon ina haala…'
        : isEn
        ? 'Pulaar is speaking…'
        : 'Pulaar parle (Charon)…'
      : status === 'paused' || paused
      ? isFf
        ? 'Dartinaama — wiʼ « Reprends »'
        : isEn
        ? 'Paused — say “Resume”'
        : 'En pause — dites « Reprends »'
      : status === 'unsupported'
      ? isFf
        ? 'Mikro alaa e ndee navigator'
        : isEn
        ? 'Voice recognition unsupported'
        : 'Reconnaissance vocale non supportée'
      : status === 'denied'
      ? isFf
        ? 'Yamir mikro'
        : isEn
        ? 'Microphone permission required'
        : 'Accès au micro requis'
      : isFf
      ? 'Mbaydi alaa juuɗe · Ina heɗoo'
      : isEn
      ? 'Hands-free · Listening'
      : 'Mode mains libres · À l’écoute';

  const liveLine =
    interimTranscript ||
    lastTranscript ||
    statusMessage ||
    (isFf
      ? 'Yeru : « Pulaar, yiylo wuro Sadel » · « Hollam nate » · « Haalanam taariindi mum » · « Répète »'
      : isEn
      ? 'Try: “Pulaar, search Sadel village” · “Show photos” · “Tell its history” · “Speak slower”'
      : 'Ex. : « Pulaar, cherche-moi le village de Sadel » · « Montre-moi les photos » · « Raconte-moi son histoire » · « Parle moins vite »');

  return (
    <div
      role="status"
      aria-live="polite"
      className="shrink-0 z-20 bg-gradient-to-r from-[#06261C] via-[#0B3528] to-[#06261C] text-[#FAF5EA] border-b border-[#D4B059]/45 px-3 sm:px-6 py-2"
    >
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="w-8 h-8 rounded-lg bg-[#D4B059]/20 border border-[#EED285]/45 text-[#EED285] flex items-center justify-center shrink-0">
            {status === 'speaking' ? (
              <Volume2 className="w-4 h-4 animate-pulse" aria-hidden="true" />
            ) : status === 'paused' || paused || status === 'denied' ? (
              <MicOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Radio className="w-4 h-4 animate-pulse" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#EED285]">
                {stateBadge}
              </span>
              {lastTopic && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#FAF5EA]/12 border border-[#EED285]/30 text-[#FAF5EA]">
                  {isFf ? 'Toɓɓere' : isEn ? 'Context' : 'Contexte'} : {lastTopic}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/90 truncate">
              {interimTranscript ? `« ${interimTranscript}… »` : liveLine}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {enabled && (
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#FAF5EA]/12 hover:bg-[#FAF5EA]/20 border border-[#EED285]/35 text-[#FAF5EA] text-xs font-semibold transition-colors"
            >
              {paused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#EED285]" aria-hidden="true" />
                  <span>{isFf ? 'Fuɗɗito' : isEn ? 'Resume' : 'Reprends'}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#EED285]" aria-hidden="true" />
                  <span>{isFf ? 'Dartin' : isEn ? 'Pause' : 'Pause'}</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onDisable}
            aria-label={isFf ? 'Uddu mbaydi alaa juuɗe' : 'Désactiver le mode mains libres'}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#D4B059]/20 hover:bg-[#D4B059]/30 border border-[#EED285]/50 text-[#EED285] text-xs font-semibold transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isFf ? 'Uddu' : isEn ? 'Off' : 'Arrêter'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
