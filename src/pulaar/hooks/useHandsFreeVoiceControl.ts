// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  parseHandsFreeCommand,
  type HandsFreeIntent,
} from '../lib/handsFreeCommandParser';
import {
  speakWithGeminiCharon,
  stopGlobalCharonAudio,
} from '../lib/charonTtsClient';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import type { ActiveTab, UILanguage } from '../types/pulaar';

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

export type HandsFreeStatus =
  | 'off'
  | 'listening'
  | 'paused'
  | 'speaking'
  | 'unsupported'
  | 'denied';

export interface UseHandsFreeVoiceControlOptions {
  activeTab: ActiveTab;
  uiLanguage: UILanguage;
  billingToken?: string | null;
  onExecuteIntent: (
    intent: HandsFreeIntent,
    helpers: {
      speak: (text: string) => Promise<void>;
      setLastTopic: (topic: string | null) => void;
      lastTopic: string | null;
      lastSpokenText: string | null;
      setPaused: (paused: boolean) => void;
      disableHandsFree: () => void;
    }
  ) => void | Promise<void>;
}

export interface UseHandsFreeVoiceControlReturn {
  enabled: boolean;
  supported: boolean;
  status: HandsFreeStatus;
  paused: boolean;
  interimTranscript: string;
  lastTranscript: string;
  lastTopic: string | null;
  statusMessage: string;
  toggleEnabled: () => void;
  enable: () => void;
  disable: () => void;
  setPaused: (paused: boolean) => void;
  speakResponse: (text: string) => Promise<void>;
}

function mapUiLangToRecognitionLocale(lang: UILanguage): string {
  switch (lang) {
    case 'en':
      return 'en-US';
    case 'ar':
      return 'ar-SA';
    case 'zh':
      return 'zh-CN';
    case 'ru':
      return 'ru-RU';
    case 'ff':
    case 'fr':
    default:
      // French locale handles both French natural commands and Pulaar place/word phonetics cleanly
      return 'fr-FR';
  }
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as Record<string, unknown>;
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  return typeof Ctor === 'function'
    ? (Ctor as new () => BrowserSpeechRecognition)
    : null;
}

export function useHandsFreeVoiceControl({
  activeTab,
  uiLanguage,
  billingToken,
  onExecuteIntent,
}: UseHandsFreeVoiceControlOptions): UseHandsFreeVoiceControlReturn {
  const { handsFreeMode, setHandsFreeMode, speechRate, speechVolume } =
    useVoiceProfile();

  const [supported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [status, setStatus] = useState<HandsFreeStatus>('off');
  const [paused, setPausedState] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastTopic, setLastTopicState] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const enabledRef = useRef(handsFreeMode);
  const pausedRef = useRef(paused);
  const speakingRef = useRef(false);
  const lastTopicRef = useRef<string | null>(null);
  const lastSpokenTextRef = useRef<string | null>(null);
  const activeTabRef = useRef<ActiveTab>(activeTab);
  const uiLanguageRef = useRef<UILanguage>(uiLanguage);
  const billingTokenRef = useRef<string | null | undefined>(billingToken);
  const speechRateRef = useRef(speechRate);
  const speechVolumeRef = useRef(speechVolume);
  const onExecuteIntentRef = useRef(onExecuteIntent);
  const ignoreTranscriptUntilRef = useRef<number>(0);

  enabledRef.current = handsFreeMode;
  pausedRef.current = paused;
  activeTabRef.current = activeTab;
  uiLanguageRef.current = uiLanguage;
  billingTokenRef.current = billingToken;
  speechRateRef.current = speechRate;
  speechVolumeRef.current = speechVolume;
  onExecuteIntentRef.current = onExecuteIntent;

  const setLastTopic = useCallback((topic: string | null) => {
    lastTopicRef.current = topic;
    setLastTopicState(topic);
  }, []);

  const setPaused = useCallback((next: boolean) => {
    pausedRef.current = next;
    setPausedState(next);
    if (next) {
      stopGlobalCharonAudio();
      speakingRef.current = false;
      setStatus(enabledRef.current ? 'paused' : 'off');
      setStatusMessage('En pause — dites « Reprends » quand vous êtes prêt.');
    } else if (enabledRef.current) {
      setStatus('listening');
      setStatusMessage('Écoute active — parlez naturellement à Pulaar.');
    }
  }, []);

  const stopRecognitionNow = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore already-stopped recognition
      }
      recognitionRef.current = null;
    }
  }, []);

  const startRecognitionLoop = useCallback(() => {
    if (!enabledRef.current || speakingRef.current) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatus('unsupported');
      setStatusMessage(
        'La reconnaissance vocale Web Speech n’est pas disponible sur ce navigateur.'
      );
      return;
    }

    stopRecognitionNow();

    try {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.lang = mapUiLangToRecognitionLocale(uiLanguageRef.current);

      rec.onstart = () => {
        if (!enabledRef.current) return;
        setStatus(pausedRef.current ? 'paused' : 'listening');
      };

      rec.onresult = (event: BrowserSpeechRecognitionEvent) => {
        if (!enabledRef.current) return;
        if (speakingRef.current || Date.now() < ignoreTranscriptUntilRef.current) {
          return;
        }

        let interim = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const res = event.results[i];
          const text = res?.[0]?.transcript || '';
          if (res.isFinal) {
            finalText += ` ${text}`;
          } else {
            interim += ` ${text}`;
          }
        }

        const cleanInterim = interim.trim();
        setInterimTranscript(cleanInterim);

        const cleanFinal = finalText.trim();
        if (!cleanFinal) return;

        setInterimTranscript('');
        setLastTranscript(cleanFinal);

        const intent = parseHandsFreeCommand(cleanFinal, {
          lastTopic: lastTopicRef.current,
          lastSpokenText: lastSpokenTextRef.current,
          activeTab: activeTabRef.current,
          paused: pausedRef.current,
        });

        if (!intent) return;

        void onExecuteIntentRef.current(intent, {
          speak: speakResponseRef.current,
          setLastTopic,
          lastTopic: lastTopicRef.current,
          lastSpokenText: lastSpokenTextRef.current,
          setPaused,
          disableHandsFree: disableRef.current,
        });
      };

      rec.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setStatus('denied');
          setStatusMessage(
            'Autorisez l’accès au microphone pour utiliser le mode mains libres.'
          );
          setHandsFreeMode(false);
          return;
        }
        // Transient errors ("no-speech", "network", "aborted") are handled cleanly by onend restart
      };

      rec.onend = () => {
        recognitionRef.current = null;
        if (!enabledRef.current || speakingRef.current) return;
        restartTimerRef.current = window.setTimeout(() => {
          restartTimerRef.current = null;
          if (enabledRef.current && !speakingRef.current) {
            startRecognitionLoop();
          }
        }, 320);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      restartTimerRef.current = window.setTimeout(() => {
        restartTimerRef.current = null;
        if (enabledRef.current && !speakingRef.current) {
          startRecognitionLoop();
        }
      }, 900);
    }
  }, [setHandsFreeMode, setLastTopic, setPaused, stopRecognitionNow]);

  const speakResponse = useCallback(
    async (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      lastSpokenTextRef.current = cleaned;
      speakingRef.current = true;
      // Pause microphone capture during Charon TTS playback so it never hears itself
      stopRecognitionNow();
      setStatus('speaking');

      try {
        await speakWithGeminiCharon(cleaned, {
          textLanguage:
            uiLanguageRef.current === 'en'
              ? 'en'
              : uiLanguageRef.current === 'ar'
              ? 'ar'
              : uiLanguageRef.current === 'ff'
              ? 'ff'
              : 'fr',
          billingToken: billingTokenRef.current,
          alwaysFreeContext: 'accessibility',
          rate: speechRateRef.current,
          volume: speechVolumeRef.current,
        });
      } finally {
        speakingRef.current = false;
        ignoreTranscriptUntilRef.current = Date.now() + 380;
        if (enabledRef.current) {
          setStatus(pausedRef.current ? 'paused' : 'listening');
          startRecognitionLoop();
        } else {
          setStatus('off');
        }
      }
    },
    [startRecognitionLoop, stopRecognitionNow]
  );

  const speakResponseRef = useRef(speakResponse);
  speakResponseRef.current = speakResponse;

  const disable = useCallback(() => {
    enabledRef.current = false;
    pausedRef.current = false;
    speakingRef.current = false;
    setPausedState(false);
    setInterimTranscript('');
    stopGlobalCharonAudio();
    stopRecognitionNow();
    setHandsFreeMode(false);
    setStatus('off');
    setStatusMessage('');
  }, [setHandsFreeMode, stopRecognitionNow]);

  const disableRef = useRef(disable);
  disableRef.current = disable;

  const enable = useCallback(() => {
    if (!getSpeechRecognitionCtor()) {
      setStatus('unsupported');
      setStatusMessage(
        'La reconnaissance vocale Web Speech n’est pas disponible sur ce navigateur.'
      );
      return;
    }
    setPausedState(false);
    pausedRef.current = false;
    setHandsFreeMode(true);
    setStatus('listening');
    setStatusMessage('Mode mains libres activé — parlez naturellement à Pulaar.');
    void speakResponse(
      uiLanguageRef.current === 'ff'
        ? 'Mbaydi alaa juuɗe udditaama. Haal e am no njiɗir-ɗaa fof, mbiʼaa : Pulaar, yiylo wuro Sadel.'
        : uiLanguageRef.current === 'en'
        ? 'Hands-free voice control is active. Speak naturally to Pulaar at any time.'
        : 'Mode mains libres activé. Vous pouvez me parler naturellement, par exemple : Pulaar, cherche-moi le village de Sadel.'
    );
  }, [setHandsFreeMode, speakResponse]);

  const toggleEnabled = useCallback(() => {
    if (handsFreeMode) {
      disable();
    } else {
      enable();
    }
  }, [disable, enable, handsFreeMode]);

  // Synchronize recognition lifecycle with handsFreeMode & uiLanguage
  useEffect(() => {
    if (!handsFreeMode) {
      stopRecognitionNow();
      setStatus('off');
      setInterimTranscript('');
      return;
    }

    if (!speakingRef.current) {
      setStatus(pausedRef.current ? 'paused' : 'listening');
      startRecognitionLoop();
    }

    return () => {
      stopRecognitionNow();
    };
  }, [handsFreeMode, uiLanguage, startRecognitionLoop, stopRecognitionNow]);

  return {
    enabled: handsFreeMode,
    supported,
    status,
    paused,
    interimTranscript,
    lastTranscript,
    lastTopic,
    statusMessage,
    toggleEnabled,
    enable,
    disable,
    setPaused,
    speakResponse,
  };
}
