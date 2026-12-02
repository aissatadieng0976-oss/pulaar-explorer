import React from 'react';
import { Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useWebSpeechTts } from '../hooks/useWebSpeechTts';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import type { ResponseLanguage, UILanguage } from '../types/pulaar';

interface SpeechReaderBarProps {
  id: string;
  text: string;
  language?: ResponseLanguage;
  uiLanguage: UILanguage;
  label?: string;
  compact?: boolean;
}

/**
 * Unified Gemini TTS male voice ("Charon") audio reader bar.
 * Provides Play / Pause / Resume / Stop / Replay + Speed controls (1.0x default).
 * Always keeps written text visible for deaf & hard-of-hearing users.
 */
export const SpeechReaderBar: React.FC<SpeechReaderBarProps> = ({
  id,
  text,
  language = 'fr',
  uiLanguage,
  label,
  compact = false,
}) => {
  const { speechRate, setSpeechRate } = useVoiceProfile();
  const tts = useWebSpeechTts({ uiLanguage });
  const isPlayingThis = tts.speakingMessageId === id;
  const isFf = uiLanguage === 'ff';

  if (!tts.isSupported) return null;

  const defaultLabel = isFf ? 'Heɗo tarngo' : 'Écouter';

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 rounded-xl border border-[#E2D3B5] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
      role="region"
      aria-label={label || defaultLabel}
    >
      <button
        type="button"
        onClick={() => {
          if (isPlayingThis) {
            tts.togglePause();
          } else {
            tts.speakMessage({ messageId: id, text, language });
          }
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[36px] whitespace-nowrap hover:brightness-110 transition-all"
      >
        {isPlayingThis ? (
          tts.isPaused ? (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isFf ? 'Jokku' : 'Reprendre'}</span>
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>{isFf ? 'Fooftu' : 'Pause'}</span>
            </>
          )
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5" />
            <span>{label || defaultLabel}</span>
          </>
        )}
      </button>

      {isPlayingThis && (
        <>
          <button
            type="button"
            onClick={tts.stop}
            aria-label={isFf ? 'Dartin' : 'Arrêter la lecture'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D4B059]/40 bg-white dark:bg-[#0D201A] text-[#0D3B2E] dark:text-[#FAF5EA] text-xs font-medium min-h-[36px] whitespace-nowrap"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>{isFf ? 'Dartin' : 'Arrêter'}</span>
          </button>

          <button
            type="button"
            onClick={() => tts.speakMessage({ messageId: `${id}-replay-${Date.now()}`, text, language })}
            aria-label={isFf ? 'Fuɗɗito' : 'Réécouter depuis le début'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2D3B5] dark:border-[#244237] text-[#53635C] dark:text-[#9DB2A8] hover:text-[#0D3B2E] dark:hover:text-[#E5C675] text-xs font-medium min-h-[36px] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isFf ? 'Fuɗɗito' : 'Réécouter'}</span>
          </button>
        </>
      )}

      {!compact && (
        <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#53635C] dark:text-[#9DB2A8] ps-1">
          <span>{isFf ? 'Yaawre' : 'Vitesse'}</span>
          <select
            aria-label={isFf ? 'Yaawre daande' : 'Vitesse de lecture vocale'}
            value={speechRate.toFixed(2)}
            onChange={(e) => setSpeechRate(Number(e.target.value))}
            className="rounded-lg border border-[#E2D3B5] dark:border-[#244237] bg-white dark:bg-[#0D201A] px-2 py-1 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] tabular-nums min-h-[32px]"
          >
            <option value="0.85">0.85× ({isFf ? 'Deeƴnde' : 'Posée'})</option>
            <option value="1.00">1.0× ({isFf ? 'Woowaande' : 'Naturelle'})</option>
            <option value="1.15">1.15×</option>
          </select>
        </label>
      )}
    </div>
  );
};
