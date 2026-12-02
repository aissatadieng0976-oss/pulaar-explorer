// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AudioLines, Loader2, Square, Volume2 } from 'lucide-react';
import { TTS_VOICE_PROFILES } from '../data/voiceProfiles';
import { fetchCharonAudioDataUrl } from '../lib/charonTtsClient';
import type {
  PulaarVariantId,
  ResponseLanguage,
  TtsVoiceProfileId,
  UILanguage,
} from '../types/pulaar';

interface VoiceProfileSelectorProps {
  value: TtsVoiceProfileId;
  onChange: (voiceId: TtsVoiceProfileId) => void;
  uiLanguage: UILanguage;
  responseLanguage: ResponseLanguage;
  variantId: PulaarVariantId;
  billingToken?: string | null;
}

/**
 * Single authentic male voice badge + live Gemini TTS ("Charon") preview control.
 * Exclusively locked to Gemini male voice "Charon".
 */
export const VoiceProfileSelector: React.FC<VoiceProfileSelectorProps> = ({
  uiLanguage,
  responseLanguage,
  variantId,
  billingToken,
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [previewError, setPreviewError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const profile = TTS_VOICE_PROFILES[0];

  const stopPreview = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setStatus('idle');
  }, []);

  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, [stopPreview]);

  const handlePreview = async () => {
    setPreviewError('');
    if (status === 'playing') {
      stopPreview();
      return;
    }
    stopPreview();
    setStatus('loading');

    const sampleText =
      responseLanguage === 'en'
        ? profile.previewEn
        : responseLanguage === 'ff'
        ? profile.previewFf
        : profile.previewFr;

    try {
      const dataUrl = await fetchCharonAudioDataUrl(sampleText, {
        variantId,
        textLanguage: responseLanguage,
        billingToken,
        alwaysFreeContext: 'greeting',
      });
      const audio = new Audio(dataUrl);
      audioRef.current = audio;
      audio.onended = () => {
        audioRef.current = null;
        setStatus('idle');
      };
      audio.onerror = () => {
        audioRef.current = null;
        setStatus('idle');
      };
      await audio.play();
      setStatus('playing');
    } catch (err) {
      setStatus('idle');
      setPreviewError(
        err instanceof Error ? err.message : 'Aperçu vocal momentanément indisponible.'
      );
    }
  };

  return (
    <div className="inline-flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={() => void handlePreview()}
        title={
          uiLanguage === 'ff'
            ? 'Heɗo daande gorko Charon'
            : 'Écouter la voix masculine Charon'
        }
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold bg-[#FAF7F0] hover:bg-[#F3EDE0] text-[#0D3B2E] border border-[#E7E1D4] dark:bg-[#182C25] dark:hover:bg-[#20382F] dark:text-[#F3EFE6] dark:border-[#21362D] transition-colors whitespace-nowrap"
      >
        {status === 'loading' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4B059] shrink-0" />
        ) : status === 'playing' ? (
          <Square className="w-3 h-3 fill-current text-[#D4B059] shrink-0" />
        ) : (
          <AudioLines className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#D4B059] shrink-0" />
        )}
        <span>Charon</span>
        <Volume2 className="w-3 h-3 text-[#9A7426] dark:text-[#D4B059] shrink-0" />
      </button>
      {previewError && (
        <span className="text-[11px] text-red-500 max-w-[180px] truncate">{previewError}</span>
      )}
    </div>
  );
};
