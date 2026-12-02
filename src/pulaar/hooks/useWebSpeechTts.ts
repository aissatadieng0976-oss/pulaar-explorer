// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import {
  CharonSeamlessQueuePlayer,
  splitIntoCharonChunks,
  stopGlobalCharonAudio,
} from '../lib/charonTtsClient';
import { unlockSharedAudioContext } from '../lib/audioStreamPlayer';
import type { PulaarVariantId, ResponseLanguage, UILanguage } from '../types/pulaar';

interface SpeakMessageOptions {
  messageId: string;
  text: string;
  language?: ResponseLanguage;
  variantId?: PulaarVariantId;
  skipAutoTranslate?: boolean;
  alwaysFreeContext?: 'open_letter' | 'accessibility' | 'greeting';
}

interface UseWebSpeechTtsOptions {
  uiLanguage: UILanguage;
  onSpeechEnd?: () => void;
  onPlaybackEnded?: () => void;
  onError?: (msg: string) => void;
}

export interface UseWebSpeechTtsReturn {
  isSupported: boolean;
  speakingMessageId: string | null;
  isPaused: boolean;
  availableFrenchVoices: never[];
  speakMessage: (opts: SpeakMessageOptions) => void;
  replay: () => void;
  togglePause: () => void;
  stop: () => void;
}

/**
 * Unified Web Audio API gapless reader exclusively powered by Gemini male voice ("Charon").
 * - Strictly locked to voice "Charon" with zero generic browser voice fallback.
 * - Pre-fetches and pre-decodes upcoming sentences in parallel, trims leading/trailing silence,
 *   and schedules consecutive sentences on a single hardware AudioContext clock for zero hiccups.
 * - Supports Play / mid-sentence Pause / Resume / Stop / Replay + live speed & volume controls.
 */
export function useWebSpeechTts({
  uiLanguage,
  onSpeechEnd,
  onPlaybackEnded,
  onError,
}: UseWebSpeechTtsOptions): UseWebSpeechTtsReturn {
  const { speechRate, speechVolume } = useVoiceProfile();
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const playerRef = useRef<CharonSeamlessQueuePlayer | null>(null);
  const lastRequestRef = useRef<SpeakMessageOptions | null>(null);
  const rateRef = useRef(speechRate);
  const volumeRef = useRef(speechVolume);
  const onSpeechEndRef = useRef(onSpeechEnd || onPlaybackEnded);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    rateRef.current = speechRate;
    playerRef.current?.setRate(speechRate);
  }, [speechRate]);

  useEffect(() => {
    volumeRef.current = speechVolume;
    playerRef.current?.setVolume(speechVolume);
  }, [speechVolume]);

  useEffect(() => {
    onSpeechEndRef.current = onSpeechEnd || onPlaybackEnded;
  }, [onSpeechEnd, onPlaybackEnded]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const stop = useCallback(() => {
    if (playerRef.current) {
      playerRef.current.stop();
      playerRef.current = null;
    }
    stopGlobalCharonAudio();
    setSpeakingMessageId(null);
    setIsPaused(false);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speakMessage = useCallback(
    (opts: SpeakMessageOptions) => {
      if (typeof window === 'undefined' || !opts.text.trim()) return;
      // Unlock shared AudioContext synchronously inside user click/tap gesture
      unlockSharedAudioContext();
      stop();

      lastRequestRef.current = opts;
      const chunks = splitIntoCharonChunks(opts.text, 280);
      if (chunks.length === 0) return;

      const resolvedLang: ResponseLanguage =
        opts.language || (uiLanguage === 'ff' ? 'ff' : uiLanguage);

      setSpeakingMessageId(opts.messageId);
      setIsPaused(false);

      const player = new CharonSeamlessQueuePlayer(
        chunks.map((text) => ({ text })),
        {
          variantId: opts.variantId,
          textLanguage: resolvedLang,
          skipAutoTranslate: opts.skipAutoTranslate,
          alwaysFreeContext: opts.alwaysFreeContext,
          rate: rateRef.current,
          volume: volumeRef.current,
        },
        {
          onEnd: () => {
            if (playerRef.current === player) {
              playerRef.current = null;
              setSpeakingMessageId(null);
              setIsPaused(false);
              onSpeechEndRef.current?.();
            }
          },
          onError: (msg) => {
            if (playerRef.current === player) {
              playerRef.current = null;
              setSpeakingMessageId(null);
              setIsPaused(false);
              onErrorRef.current?.(msg);
            }
          },
        }
      );

      playerRef.current = player;
      player.start();
    },
    [stop, uiLanguage]
  );

  const togglePause = useCallback(() => {
    const player = playerRef.current;
    if (!player || !speakingMessageId) return;
    if (player.isPausedState()) {
      player.resume();
      setIsPaused(false);
    } else {
      player.pause();
      setIsPaused(true);
    }
  }, [speakingMessageId]);

  const replay = useCallback(() => {
    if (lastRequestRef.current) {
      speakMessage(lastRequestRef.current);
    }
  }, [speakMessage]);

  return {
    isSupported: typeof window !== 'undefined',
    speakingMessageId,
    isPaused,
    availableFrenchVoices: [],
    speakMessage,
    replay,
    togglePause,
    stop,
  };
}
