// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Info,
  Loader2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  PulaarVariantId,
  ResponseLanguage,
  TtsVoiceProfileId,
  UILanguage,
} from '../types/pulaar';
import { UI_STRINGS } from '../data/i18n';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import {
  splitIntoSpeechSegments,
  StreamingSpeechPlayer,
  unlockSharedAudioContext,
} from '../lib/audioStreamPlayer';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';

export type MicPermissionState =
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'iframe_blocked'
  | 'insecure_http'
  | 'unsupported';

export type MicUiStatus = 'ready' | 'listening' | 'processing' | 'error';

export const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function isInEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isMicBlockedByIframePolicy(): boolean {
  if (typeof document === 'undefined') return false;
  const docAny = document as unknown as {
    permissionsPolicy?: { allowsFeature?: (f: string) => boolean };
    featurePolicy?: { allowsFeature?: (f: string) => boolean };
  };
  try {
    if (docAny.permissionsPolicy?.allowsFeature) {
      return docAny.permissionsPolicy.allowsFeature('microphone') === false;
    }
    if (docAny.featurePolicy?.allowsFeature) {
      return docAny.featurePolicy.allowsFeature('microphone') === false;
    }
  } catch {
    // Ignore unsupported policy API
  }
  return false;
}

export function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    } catch {
      // Ignore probe error
    }
  }
  return '';
}

export function createCompatibleRecorder(stream: MediaStream): {
  recorder: MediaRecorder;
  mimeType: string;
} {
  const preferredMime = pickSupportedAudioMimeType();
  if (preferredMime) {
    try {
      return {
        recorder: new MediaRecorder(stream, { mimeType: preferredMime }),
        mimeType: preferredMime,
      };
    } catch {
      // Fallback to browser default mimeType on Android devices with strict codec checks
    }
  }
  const recorder = new MediaRecorder(stream);
  return { recorder, mimeType: recorder.mimeType || '' };
}

export function startRecorderSafely(recorder: MediaRecorder): void {
  try {
    recorder.start(120);
  } catch {
    recorder.start();
  }
}

export async function acquireMicStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    if (
      err instanceof DOMException &&
      (err.name === 'OverconstrainedError' || err.name === 'TypeError')
    ) {
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    throw err;
  }
}

export async function checkMicPermission(): Promise<MicPermissionState> {
  if (typeof window === 'undefined') return 'prompt';

  const isLocal =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (!window.isSecureContext && !isLocal) {
    return 'insecure_http';
  }
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === 'undefined'
  ) {
    return 'unsupported';
  }
  if (isMicBlockedByIframePolicy()) {
    return 'iframe_blocked';
  }

  try {
    if (navigator.permissions?.query) {
      const status = await navigator.permissions.query({
        name: 'microphone' as PermissionName,
      });
      if (status.state === 'denied' && isInEmbeddedIframe()) {
        return 'iframe_blocked';
      }
      if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
        return status.state;
      }
    }
  } catch {
    // Safari / Android WebViews may throw on permissions.query('microphone')
  }
  return 'prompt';
}

export function subscribeMicPermission(
  onChange: (state: MicPermissionState) => void
): () => void {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return () => undefined;
  }
  let active = true;
  let permStatus: PermissionStatus | null = null;
  const handleChange = () => {
    if (!active || !permStatus) return;
    if (permStatus.state === 'denied' && isInEmbeddedIframe()) {
      onChange('iframe_blocked');
    } else if (
      permStatus.state === 'granted' ||
      permStatus.state === 'denied' ||
      permStatus.state === 'prompt'
    ) {
      onChange(permStatus.state);
    }
  };
  navigator.permissions
    .query({ name: 'microphone' as PermissionName })
    .then((status) => {
      if (!active) return;
      permStatus = status;
      status.addEventListener?.('change', handleChange);
    })
    .catch(() => undefined);

  return () => {
    active = false;
    permStatus?.removeEventListener?.('change', handleChange);
  };
}

export function formatMicError(
  err: unknown,
  uiLanguage: UILanguage
): { state: MicPermissionState; message: string } {
  const t = UI_STRINGS[uiLanguage];
  if (typeof window !== 'undefined') {
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocal) {
      return { state: 'insecure_http', message: t.micInsecureContext };
    }
  }
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === 'undefined'
  ) {
    return {
      state: 'unsupported',
      message: t.micUnsupportedBrowser,
    };
  }

  const name = err instanceof DOMException ? err.name : err instanceof Error ? err.name : '';
  const rawMessage = err instanceof Error ? err.message.toLowerCase() : '';

  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return { state: 'unsupported', message: t.micNotFound };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return { state: 'prompt', message: t.micBusyError };
  }
  if (
    isMicBlockedByIframePolicy() ||
    ((name === 'SecurityError' || rawMessage.includes('policy') || rawMessage.includes('permission')) &&
      isInEmbeddedIframe())
  ) {
    return { state: 'iframe_blocked', message: t.micIframeBlocked };
  }
  if (isInEmbeddedIframe() && (name === 'NotAllowedError' || name === 'PermissionDeniedError')) {
    return { state: 'iframe_blocked', message: `${t.micDeniedHelp} ${t.micIframeBlocked}` };
  }
  return { state: 'denied', message: t.micDeniedHelp };
}

interface MicRecorderButtonProps {
  variantId: PulaarVariantId;
  dictationLanguage?: 'auto' | 'ff' | 'fr' | 'en' | 'ar' | 'zh' | 'ru';
  uiLanguage: UILanguage;
  onTranscript: (text: string, meta?: { detectedPulaar?: boolean; honestyNote?: string }) => void;
  onError: (msg: string) => void;
  onPermissionChange?: (state: MicPermissionState) => void;
  onRecordingStateChange?: (active: boolean) => void;
  onMicStatusChange?: (status: MicUiStatus) => void;
  onBytesReceivedChange?: (bytes: number) => void;
  onAudioLevelChange?: (level: number, bands: number[]) => void;
  onVoicePhaseChange?: (phase: 'idle' | 'listening' | 'transcribing') => void;
  disabled?: boolean;
  billingToken?: string | null;
}

export const MicRecorderButton: React.FC<MicRecorderButtonProps> = ({
  variantId,
  dictationLanguage = 'ff',
  uiLanguage,
  onTranscript,
  onError,
  onPermissionChange,
  onRecordingStateChange,
  onMicStatusChange,
  onBytesReceivedChange,
  onAudioLevelChange,
  onVoicePhaseChange,
  disabled = false,
  billingToken,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [capturedBytes, setCapturedBytes] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bytesCounterRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const onAudioLevelChangeRef = useRef(onAudioLevelChange);
  onAudioLevelChangeRef.current = onAudioLevelChange;

  useEffect(() => {
    onRecordingStateChange?.(recording || transcribing);
    if (recording) {
      onMicStatusChange?.('listening');
      onVoicePhaseChange?.('listening');
    } else if (transcribing) {
      onMicStatusChange?.('processing');
      onVoicePhaseChange?.('transcribing');
    } else {
      onVoicePhaseChange?.('idle');
    }
  }, [recording, transcribing, onRecordingStateChange, onMicStatusChange, onVoicePhaseChange]);

  const cleanupAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
    onAudioLevelChangeRef.current?.(0, []);
  }, []);

  useEffect(() => {
    return cleanupAudio;
  }, [cleanupAudio]);

  const handleToggle = async () => {
    if (transcribing || disabled) return;

    // Stop active recording cleanly
    if (recording && mediaRecorderRef.current) {
      const rec = mediaRecorderRef.current;
      if (rec.state === 'recording') {
        try {
          rec.requestData();
        } catch {
          // Ignore if requestData unsupported
        }
        rec.stop();
      }
      setRecording(false);
      return;
    }

    // Direct synchronous user-gesture getUserMedia call (critical for Android Chrome)
    onError('');
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocal) {
      onPermissionChange?.('insecure_http');
      onMicStatusChange?.('error');
      onError(t.micInsecureContext);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onPermissionChange?.('unsupported');
      onMicStatusChange?.('error');
      onError(t.micUnsupportedBrowser);
      return;
    }

    try {
      const stream = await acquireMicStream();
      onPermissionChange?.('granted');
      streamRef.current = stream;

      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0 || audioTracks.every((tr) => tr.readyState !== 'live')) {
        cleanupAudio();
        onMicStatusChange?.('error');
        onError(t.micNotFound);
        return;
      }

      const { recorder, mimeType } = createCompatibleRecorder(stream);

      chunksRef.current = [];
      bytesCounterRef.current = 0;
      setCapturedBytes(0);
      onBytesReceivedChange?.(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
          bytesCounterRef.current += ev.data.size;
          setCapturedBytes(bytesCounterRef.current);
          onBytesReceivedChange?.(bytesCounterRef.current);
        }
      };

      recorder.onerror = () => {
        cleanupAudio();
        setRecording(false);
        onMicStatusChange?.('error');
        onError(t.micNoAudioData);
      };

      recorder.onstop = async () => {
        cleanupAudio();
        const blob = new Blob(chunksRef.current, {
          type: (recorder.mimeType || mimeType || 'audio/webm').split(';')[0],
        });

        if (blob.size < 120) {
          onMicStatusChange?.('error');
          onError(t.micNoAudioData);
          return;
        }

        setTranscribing(true);
        onMicStatusChange?.('processing');
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const commaIndex = result.indexOf(',');
              resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
            };
            reader.onerror = () => reject(new Error('Lecture audio impossible'));
            reader.readAsDataURL(blob);
          });

          const resp = await fetch('/api/transcribe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
              ...getOwnerAdminHeaders(),
            },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              variantId,
              dictationLanguage,
            }),
          });
          const data = await resp.json();
          if (!resp.ok) {
            throw new Error(data.error || 'Erreur de transcription');
          }
          if (data.transcript) {
            onTranscript(data.transcript, {
              detectedPulaar: Boolean(data.detectedPulaar),
              honestyNote: typeof data.honestyNote === 'string' ? data.honestyNote : undefined,
            });
            onMicStatusChange?.('ready');
          } else {
            onMicStatusChange?.('error');
            onError(
              uiLanguage === 'ff'
                ? 'Daande nanngaaka no haanirta. Tiiɗno haaltu.'
                : 'Aucune parole détectée clairement. Réessayez près du micro.'
            );
          }
        } catch (err) {
          onMicStatusChange?.('error');
          onError(err instanceof Error ? err.message : 'Erreur lors de la transcription.');
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      // Start MediaRecorder BEFORE optional Web Audio analyser so Android audio capture never collides
      startRecorderSafely(recorder);
      setRecording(true);
      onMicStatusChange?.('listening');

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => undefined);
          }
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          src.connect(analyser);
          const data = new Uint8Array(analyser.frequencyBinCount);
          let lastEmitTs = 0;
          const tick = () => {
            analyser.getByteFrequencyData(data);
            const now = performance.now();
            if (now - lastEmitTs >= 36) {
              lastEmitTs = now;
              let sum = 0;
              for (let i = 0; i < data.length; i++) sum += data[i];
              const level = Math.min(100, Math.round((sum / data.length) * 1.9));
              // Sample 16 speech-spectrum bands (bins 1..48 cover core vocal formants)
              const bands: number[] = [];
              for (let b = 0; b < 16; b++) {
                const startBin = 1 + b * 3;
                const avg =
                  ((data[startBin] ?? 0) +
                    (data[startBin + 1] ?? 0) +
                    (data[startBin + 2] ?? 0)) /
                  (3 * 255);
                bands.push(Math.min(1, avg * 1.65));
              }
              setAudioLevel(level);
              onAudioLevelChange?.(level, bands);
            }
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Live meter optional
      }
    } catch (err) {
      cleanupAudio();
      const formatted = formatMicError(err, uiLanguage);
      onPermissionChange?.(formatted.state);
      onMicStatusChange?.('error');
      onError(formatted.message);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={transcribing || disabled}
      aria-label={recording ? t.stopRecording : t.recordVoice}
      title={recording ? t.stopRecording : t.recordVoice}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] ${
        recording
          ? 'bg-red-600 text-white hover:bg-red-700'
          : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] border border-[#064E3B]/15 dark:border-[#2C4D41]'
      } disabled:opacity-50`}
    >
      {transcribing ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="hidden sm:inline">{t.transcribing}</span>
        </>
      ) : recording ? (
        <>
          <Square className="w-4 h-4 fill-current" />
          <span className="hidden sm:inline">{t.stopRecording}</span>
          <span className="text-[11px] tabular-nums opacity-90 hidden md:inline">
            {Math.max(1, Math.round(capturedBytes / 1024))} Ko
          </span>
          <span
            className="w-1.5 h-4 rounded-full bg-white/30 overflow-hidden flex items-end"
            aria-hidden="true"
          >
            <span
              className="w-full bg-[#FDE047] transition-all duration-75"
              style={{ height: `${Math.max(15, audioLevel)}%` }}
            />
          </span>
        </>
      ) : (
        <>
          <Mic className="w-4 h-4" />
          <span className="hidden sm:inline">{t.recordVoice}</span>
        </>
      )}
    </button>
  );
};

interface SpeakButtonProps {
  text: string;
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  textLanguage?: ResponseLanguage;
  voiceName?: TtsVoiceProfileId;
  onError?: (msg: string) => void;
  compact?: boolean;
  showReplay?: boolean;
  autoPlayTrigger?: number;
  onPlaybackEnded?: (reason?: 'completed' | 'error') => void;
  sharedAudioRef?: React.MutableRefObject<HTMLAudioElement | null>;
  billingToken?: string | null;
  alwaysFreeContext?: 'open_letter' | 'accessibility' | 'greeting';
}

interface CachedAudio {
  dataUrl: string;
  source: 'native_validated' | 'ai_experimental' | 'ai_standard';
  speakerName?: string;
  phoneticGuide?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  uiLanguage,
  variantId = 'fuuta_tooro',
  textLanguage,
  onError,
  compact = false,
  showReplay = true,
  autoPlayTrigger = 0,
  onPlaybackEnded,
  sharedAudioRef,
  billingToken,
  alwaysFreeContext,
}) => {
  const { speechRate, speechVolume } = useVoiceProfile();
  const effectiveVoiceName: TtsVoiceProfileId = 'Charon';
  const voicePreset = 'homme' as const;
  const t = UI_STRINGS[uiLanguage];
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [cachedAudio, setCachedAudio] = useState<CachedAudio | null>(null);
  const [fallbackGuide, setFallbackGuide] = useState<string>('');
  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const streamPlayerRef = useRef<StreamingSpeechPlayer | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const lastAutoTriggerRef = useRef<number>(0);

  const stopPlayback = useCallback(() => {
    if (streamPlayerRef.current) {
      streamPlayerRef.current.stop();
      streamPlayerRef.current = null;
    }
    const activeEl = sharedAudioRef?.current || localAudioRef.current;
    if (activeEl) {
      activeEl.pause();
      activeEl.currentTime = 0;
    }
    setStatus('idle');
  }, [sharedAudioRef]);

  useEffect(() => {
    return () => {
      if (streamPlayerRef.current) {
        streamPlayerRef.current.stop();
        streamPlayerRef.current = null;
      }
      if (localAudioRef.current) {
        localAudioRef.current.pause();
        localAudioRef.current = null;
      }
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setCachedAudio(null);
    setFallbackGuide('');
  }, [text, variantId, effectiveVoiceName, voicePreset]);

  const playAudioUrl = useCallback(
    async (dataUrl: string) => {
      stopPlayback();
      const audio = sharedAudioRef?.current || new Audio();
      if (!sharedAudioRef) {
        localAudioRef.current = audio;
      }
      audio.src = dataUrl;
      audio.playbackRate = Math.min(1.4, Math.max(0.7, speechRate));
      audio.volume = Math.min(1, Math.max(0.2, speechVolume));
      audio.onended = () => {
        setStatus('idle');
        onPlaybackEnded?.('completed');
      };
      audio.onerror = () => {
        setStatus('idle');
        onPlaybackEnded?.('error');
      };
      await audio.play();
      setStatus('playing');
    },
    [onPlaybackEnded, sharedAudioRef, speechRate, speechVolume, stopPlayback]
  );

  const fetchAndPlay = useCallback(
    async (forceReplay = false) => {
      if (!forceReplay && status === 'playing') {
        stopPlayback();
        return;
      }
      if (status === 'loading' || !text.trim()) return;

      // Unlock shared Web Audio AudioContext synchronously inside user gesture
      unlockSharedAudioContext();

      if (cachedAudio && cachedAudio.dataUrl) {
        try {
          await playAudioUrl(cachedAudio.dataUrl);
        } catch {
          setStatus('idle');
          onPlaybackEnded?.('error');
        }
        return;
      }

      stopPlayback();
      setStatus('loading');
      setFallbackGuide('');

      const segments = splitIntoSpeechSegments(text.slice(0, 1400));
      if (segments.length === 0) {
        setStatus('idle');
        onPlaybackEnded?.('error');
        return;
      }

      let metaSnapshot: {
        source: 'native_validated' | 'ai_experimental' | 'ai_standard';
        speakerName?: string;
        phoneticGuide?: string;
      } = { source: 'ai_experimental' };

      const player = new StreamingSpeechPlayer(
        {
          variantId,
          textLanguage,
          voiceName: effectiveVoiceName,
          voicePreset,
          billingToken,
          alwaysFreeContext,
          speechRate,
          speechVolume,
        },
        {
          onFirstAudioStart: () => {
            setStatus('playing');
          },
          onMetadata: (meta) => {
            metaSnapshot = meta;
            setCachedAudio((prev) => ({
              dataUrl: prev?.dataUrl || '',
              source: meta.source,
              speakerName: meta.speakerName,
              phoneticGuide: meta.phoneticGuide,
            }));
          },
          onFallback: (guide) => {
            setStatus('idle');
            setFallbackGuide(guide || t.voiceFallbackNotice);
          },
          onComplete: (wavBlobUrl) => {
            if (streamPlayerRef.current === player) {
              streamPlayerRef.current = null;
            }
            if (wavBlobUrl) {
              if (blobUrlRef.current) {
                URL.revokeObjectURL(blobUrlRef.current);
              }
              blobUrlRef.current = wavBlobUrl;
              setCachedAudio({
                dataUrl: wavBlobUrl,
                source: metaSnapshot.source,
                speakerName: metaSnapshot.speakerName,
                phoneticGuide: metaSnapshot.phoneticGuide,
              });
            }
            setStatus('idle');
            onPlaybackEnded?.('completed');
          },
          onError: (msg) => {
            if (streamPlayerRef.current === player) {
              streamPlayerRef.current = null;
            }
            setStatus('idle');
            onPlaybackEnded?.('error');
            onError?.(msg);
          },
        }
      );

      streamPlayerRef.current = player;
      // Enqueue all segments immediately so segment 2+ prefetch in parallel while segment 1 streams & plays
      for (const seg of segments) {
        player.enqueue(seg);
      }
      player.finish();
    },
    [
      alwaysFreeContext,
      billingToken,
      cachedAudio,
      effectiveVoiceName,
      onError,
      onPlaybackEnded,
      playAudioUrl,
      speechRate,
      speechVolume,
      status,
      stopPlayback,
      t.voiceFallbackNotice,
      text,
      textLanguage,
      variantId,
      voicePreset,
    ]
  );

  useEffect(() => {
    if (autoPlayTrigger > 0 && autoPlayTrigger !== lastAutoTriggerRef.current) {
      lastAutoTriggerRef.current = autoPlayTrigger;
      void fetchAndPlay(true);
    }
  }, [autoPlayTrigger, fetchAndPlay]);

  return (
    <div className="inline-flex flex-col gap-1.5">
      <div className="inline-flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => fetchAndPlay(false)}
          disabled={status === 'loading'}
          className={`inline-flex items-center gap-1.5 rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] ${
            compact ? 'px-2.5 py-1.5 text-xs min-h-[36px]' : 'px-3 py-1.5 text-xs min-h-[40px]'
          } ${
            status === 'playing'
              ? 'bg-[#064E3B] dark:bg-[#059669] text-white'
              : 'bg-white dark:bg-[#152923] text-[#064E3B] dark:text-[#6EE7B7] border border-[#064E3B]/20 dark:border-[#2C4D41] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
          } disabled:opacity-60`}
        >
          {status === 'loading' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : status === 'playing' ? (
            <Square className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
          <span>
            {status === 'loading'
              ? t.loadingAudio
              : status === 'playing'
              ? t.stopListening
              : t.listen}
          </span>
        </button>

        {showReplay && (
          <button
            type="button"
            onClick={() => fetchAndPlay(true)}
            disabled={status === 'loading'}
            title={t.replayAudio}
            aria-label={t.replayAudio}
            className={`inline-flex items-center gap-1 rounded-lg font-medium bg-white dark:bg-[#152923] text-[#334155] dark:text-[#B4C8BF] border border-[#CBD5E1] dark:border-[#2C4D41] hover:bg-[#F8FAF9] dark:hover:bg-[#1F382F] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] transition-colors whitespace-nowrap shrink-0 ${
              compact ? 'px-2.5 py-1.5 text-xs min-h-[36px]' : 'px-3 py-1.5 text-xs min-h-[40px]'
            } disabled:opacity-50`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.replayAudio}</span>
          </button>
        )}
      </div>

      {cachedAudio && (
        <div className="inline-flex items-center gap-1.5 text-[11px] text-[#475569] dark:text-[#9AB2A7]">
          {cachedAudio.source === 'native_validated' ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0" />
              <span className="text-[#065F46] dark:text-[#6EE7B7] font-medium">
                {t.voiceSourceNative(cachedAudio.speakerName || 'Natif')}
              </span>
            </>
          ) : cachedAudio.source === 'ai_experimental' ? (
            <>
              <Info className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FDE047] shrink-0" />
              <span>{t.voiceSourceAiExperimental}</span>
            </>
          ) : null}
        </div>
      )}

      {fallbackGuide && (
        <div className="text-[11px] text-[#92400E] dark:text-[#FDE047] bg-[#FFFBEB] dark:bg-[#D4AF37]/15 border border-[#FDE68A] dark:border-[#D4AF37]/35 rounded-lg px-3 py-2 max-w-md">
          <div className="font-semibold">{t.voiceFallbackNotice}</div>
          <div className="mt-1 text-[#78350F] dark:text-[#FDE68A]">{fallbackGuide}</div>
        </div>
      )}
    </div>
  );
};

interface NativeVoiceRecorderButtonProps {
  phraseText: string;
  variantId: PulaarVariantId;
  uiLanguage: UILanguage;
  onSaved?: () => void;
  onError: (msg: string) => void;
}

export const NativeVoiceRecorderButton: React.FC<NativeVoiceRecorderButtonProps> = ({
  phraseText,
  variantId,
  uiLanguage,
  onSaved,
  onError,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const [recording, setRecording] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleToggle = async () => {
    if (saving) return;

    if (recording && mediaRecorderRef.current) {
      if (mediaRecorderRef.current.state === 'recording') {
        try {
          mediaRecorderRef.current.requestData();
        } catch {
          // Ignore
        }
        mediaRecorderRef.current.stop();
      }
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError(t.micUnsupportedBrowser);
      return;
    }

    try {
      const stream = await acquireMicStream();
      streamRef.current = stream;
      const { recorder, mimeType } = createCompatibleRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        const blob = new Blob(chunksRef.current, {
          type: (recorder.mimeType || mimeType || 'audio/webm').split(';')[0],
        });
        if (blob.size < 120) {
          onError(t.micNoAudioData);
          return;
        }

        setSaving(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const idx = result.indexOf(',');
              resolve(idx >= 0 ? result.slice(idx + 1) : result);
            };
            reader.onerror = () => reject(new Error('Lecture audio impossible'));
            reader.readAsDataURL(blob);
          });

          const resp = await fetch('/api/voices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              variantId,
              phraseText: phraseText.slice(0, 1400),
              speakerName: 'Locuteur natif',
              speakerRegion: '',
              mimeType: blob.type || 'audio/webm',
              audioBase64: base64,
            }),
          });
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || 'Enregistrement impossible');
          setSaved(true);
          onSaved?.();
        } catch (err) {
          onError(err instanceof Error ? err.message : 'Erreur d’enregistrement');
        } finally {
          setSaving(false);
        }
      };

      mediaRecorderRef.current = recorder;
      startRecorderSafely(recorder);
      setRecording(true);
    } catch (err) {
      onError(formatMicError(err, uiLanguage).message);
    }
  };

  if (saved) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#065F46] dark:text-[#6EE7B7] px-2.5 py-1.5">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
        <span>{t.nativeVoiceSaved}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={saving}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
        recording
          ? 'bg-red-600 text-white hover:bg-red-700'
          : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] border border-[#064E3B]/20 dark:border-[#2C4D41]'
      } disabled:opacity-50`}
    >
      {saving ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : recording ? (
        <Square className="w-3.5 h-3.5 fill-current" />
      ) : (
        <Mic className="w-3.5 h-3.5" />
      )}
      <span>{recording ? t.recordingNativeVoice : t.recordNativeVoice}</span>
    </button>
  );
};
