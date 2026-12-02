// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { PulaarQuickLetters } from './PulaarQuickLetters';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  APP_EASE,
  CHAT_MESSAGE_ACTIONS_VARIANTS,
  CHAT_MESSAGE_REDUCED_VARIANTS,
  CHAT_MESSAGE_VARIANTS,
} from '../lib/motion';
import {
  AlertCircle,
  AudioLines,
  Bell,
  BellOff,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  FileDown,
  FileText,
  Flag,
  Headphones,
  Info,
  Keyboard,
  Languages,
  Loader2,
  Mic,
  MoreVertical,
  Pause,
  PenLine,
  Play,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { getChatFollowUpSuggestions } from '../lib/chatFollowUpSuggestions';
import { PULAAR_VARIANTS } from '../data/variants';
import { UI_STRINGS } from '../data/i18n';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';
import {
  PulaarVirtualKeyboard,
  backspaceAtCursor,
  insertTextAtCursor,
} from './PulaarVirtualKeyboard';
import {
  exportConversationAsPdf,
  exportConversationAsText,
} from '../lib/conversationExport';
import {
  acquireMicStream,
  checkMicPermission,
  createCompatibleRecorder,
  formatMicError,
  isInEmbeddedIframe,
  MicPermissionState,
  MicRecorderButton,
  MicUiStatus,
  NativeVoiceRecorderButton,
  SILENT_WAV_DATA_URI,
  SpeakButton,
  startRecorderSafely,
  subscribeMicPermission,
} from './VoiceControls';
import { VariantSelector } from './VariantSelector';
import { VoiceProfileSelector } from './VoiceProfileSelector';
import { VoiceActiveWaveBanner, VoiceWaveformBars } from './VoiceWaveform';
import { PulaarLogo } from './Logo';
import { SignLanguageKeywordAvatar } from './InclusiveAccessibilityOverlay';
import { ChatVisualEnrichmentStrip } from './WikimediaDocPhoto';
import { useTheme } from '../context/ThemeContext';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import { playCompletionChime, unlockCompletionChime } from '../lib/completionChime';
import {
  extractReadySentences,
  StreamingSpeechPlayer,
  unlockSharedAudioContext,
} from '../lib/audioStreamPlayer';
import {
  useWebSpeechDictation,
  type DictationLanguage,
} from '../hooks/useWebSpeechDictation';
import { useWebSpeechTts } from '../hooks/useWebSpeechTts';
import { PulaarWordPopover } from './PulaarWordPopover';
import {
  extractWordFromDoubleClick,
  lookupPulaarWordInCorpus,
  type ExtractedWordSelection,
} from '../lib/pulaarCorpusLookup';
import type {
  AiQuotaStatus,
  AiReportReason,
  ChatMessage,
  Conversation,
  CorpusEntry,
  MessageFeedback,
  PulaarVariantId,
  ResponseLanguage,
  UILanguage,
} from '../types/pulaar';

interface ChatWorkspaceProps {
  conversationId?: string;
  conversationTitle?: string;
  conversationCreatedAt?: string;
  conversationUpdatedAt?: string;
  onDeleteConversation?: (id: string) => void;
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  onChangeVariant: (id: PulaarVariantId) => void;
  responseLanguage: ResponseLanguage;
  onChangeResponseLanguage: (lang: ResponseLanguage) => void;
  messages: ChatMessage[];
  onSendMessage: (
    text: string,
    options?: {
      onToken?: (delta: string, fullText: string) => void;
    }
  ) => Promise<ChatMessage | null>;
  onStopStreaming?: () => void;
  onRateMessage?: (messageId: string, rating: MessageFeedback) => void;
  sending: boolean;
  errorMsg: string;
  onClearError: () => void;
  onOpenCorrectionModal: (sourceText: string, pulaarText: string) => void;
  corpusEntries?: CorpusEntry[];
  onNativeVoiceSaved?: () => void;
  billingToken?: string | null;
  isFullscreen?: boolean;
  aiQuota?: AiQuotaStatus | null;
  onOpenSubscriptions?: () => void;
  onOpenVision?: () => void;
  onMarkAiActivity?: () => void;
}

type ContinuousPhase = 'off' | 'listening' | 'transcribing' | 'thinking' | 'speaking';

export const ChatWorkspace: React.FC<ChatWorkspaceProps> = ({
  conversationId = 'default',
  conversationTitle = 'Nouvelle discussion',
  conversationCreatedAt,
  conversationUpdatedAt,
  onDeleteConversation,
  uiLanguage,
  variantId,
  onChangeVariant,
  responseLanguage,
  onChangeResponseLanguage,
  messages,
  onSendMessage,
  onStopStreaming,
  onRateMessage,
  sending,
  errorMsg,
  onClearError,
  onOpenCorrectionModal,
  corpusEntries = [],
  onNativeVoiceSaved,
  billingToken,
  isFullscreen = false,
  aiQuota = null,
  onOpenSubscriptions,
  onOpenVision,
  onMarkAiActivity,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const prefersReducedMotion = useReducedMotion();
  const { calmReading, blindVoiceMode, deafVisualSignMode, emitVisualSignal } = useTheme();
  const isQuotaExhausted = false;

  // Real AI response reporting state (Play Store AI-Generated Content compliance)
  const [reportingMsgId, setReportingMsgId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<AiReportReason>('inappropriate');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportedMessages, setReportedMessages] = useState<Record<string, string>>({});

  const reportReasons: Array<{ id: AiReportReason; labelFr: string; labelFf: string; labelEn: string }> = [
    {
      id: 'inappropriate',
      labelFr: 'Contenu inapproprié',
      labelFf: 'Loowdi ndi haanaani',
      labelEn: 'Inappropriate content',
    },
    {
      id: 'hate_or_harassment',
      labelFr: 'Haine ou harcèlement',
      labelFf: 'Gaññeeje walla torra',
      labelEn: 'Hate or harassment',
    },
    {
      id: 'harmful_or_dangerous',
      labelFr: 'Contenu dangereux',
      labelFf: 'Loowdi bonndi',
      labelEn: 'Harmful or dangerous',
    },
    {
      id: 'other',
      labelFr: 'Autre problème',
      labelFf: 'Caɗeele goɗɗe',
      labelEn: 'Other issue',
    },
  ];

  const handleSubmitAiReport = async (msg: ChatMessage, previousPrompt: string) => {
    if (reportSubmitting) return;
    setReportSubmitting(true);
    setReportError('');
    try {
      const resp = await fetch('/api/ai/report', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
        },
        body: JSON.stringify({
          messageId: msg.id,
          reason: reportReason,
          messageExcerpt: msg.content.slice(0, 2000),
          promptExcerpt: previousPrompt.slice(0, 1000),
          details: reportDetails.trim().slice(0, 600),
          variantId: msg.variantId || variantId,
          uiLanguage,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        reportId?: string;
        error?: string;
      };
      if (!resp.ok || !data.ok) {
        throw new Error(
          data.error ||
            (uiLanguage === 'ff'
              ? 'Horiima neldude siimtugol ngol.'
              : 'Impossible d’envoyer le signalement pour le moment.')
        );
      }
      setReportedMessages((prev) => ({
        ...prev,
        [msg.id]: data.reportId || 'ok',
      }));
      setReportingMsgId(null);
      setReportDetails('');
      setReportReason('inappropriate');
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : 'Impossible d’envoyer le signalement pour le moment.'
      );
    } finally {
      setReportSubmitting(false);
    }
  };
  const {
    voiceProfile,
    voicePreset,
    setVoiceProfile,
    handsFreeMode,
    setHandsFreeMode,
    completionChimeEnabled,
    setCompletionChimeEnabled,
  } = useVoiceProfile();
  const [input, setInput] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [convMenuOpen, setConvMenuOpen] = useState(false);
  const [optionsPanelOpen, setOptionsPanelOpen] = useState(false);
  const [transparencyOpen, setTransparencyOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportNotice, setExportNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const convMenuContainerRef = useRef<HTMLDivElement | null>(null);
  const [micPerm, setMicPerm] = useState<MicPermissionState>('prompt');
  const [micStatus, setMicStatus] = useState<MicUiStatus>('ready');
  const [isSingleMicBusy, setIsSingleMicBusy] = useState(false);
  const [singleMicPhase, setSingleMicPhase] = useState<'idle' | 'listening' | 'transcribing'>('idle');
  const [singleMicLevel, setSingleMicLevel] = useState(0);
  const [singleMicBands, setSingleMicBands] = useState<number[]>([]);
  const [singleMicBytes, setSingleMicBytes] = useState(0);
  const [transcriptNotice, setTranscriptNotice] = useState('');

  // Continuous voice conversation state (supports both 1-tap central mic turn and continuous loop)
  const [continuousPhase, setContinuousPhase] = useState<ContinuousPhase>('off');
  const [continuousLoopEnabled, setContinuousLoopEnabled] = useState(false);
  const continuousLoopRef = useRef(false);
  const [liveCaption, setLiveCaption] = useState<{
    speaker: 'user' | 'assistant';
    text: string;
  } | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const [liveLevel, setLiveLevel] = useState(0);
  const [continuousBands, setContinuousBands] = useState<number[]>([]);
  const [liveBytes, setLiveBytes] = useState(0);

  const handleCopyMessage = useCallback(async (msgId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(clean);
      } else {
        const ta = document.createElement('textarea');
        ta.value = clean;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedMsgId(msgId);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        copiedTimerRef.current = null;
        setCopiedMsgId(null);
      }, 2000);
    } catch {
      // Ignore clipboard failure gracefully
    }
  }, []);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const handleSingleMicAudioLevel = useCallback((lvl: number, bands: number[]) => {
    setSingleMicLevel(lvl);
    setSingleMicBands(bands);
  }, []);
  const [autoPlayMsgId, setAutoPlayMsgId] = useState<string | null>(null);
  const [autoPlayNonce, setAutoPlayNonce] = useState(0);

  const continuousActiveRef = useRef(false);
  const continuousSessionIdRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bytesRef = useRef(0);
  const sharedAudioRef = useRef<HTMLAudioElement | null>(null);
  const liveSpeechPlayerRef = useRef<StreamingSpeechPlayer | null>(null);
  const isSubmittingRef = useRef(false);

  // Hands-free mode ("Mode mains-libres") auto-mic state & safety refs
  const [handsFreePendingMic, setHandsFreePendingMic] = useState(false);
  const handsFreeModeRef = useRef(handsFreeMode);
  handsFreeModeRef.current = handsFreeMode;
  const handsFreeTimerRef = useRef<number | null>(null);
  const inputRef = useRef(input);
  inputRef.current = input;
  const sendingRef = useRef(sending);
  sendingRef.current = sending;
  const isSingleMicBusyRef = useRef(isSingleMicBusy);
  isSingleMicBusyRef.current = isSingleMicBusy;

  // Completion bell tracking refs (only ring when a live AI response transitions to completed)
  const seenStreamingAssistantIdRef = useRef<string | null>(null);
  const prevSendingForChimeRef = useRef<boolean>(sending);
  const prevLastMsgIdForChimeRef = useRef<string | null>(
    messages[messages.length - 1]?.id ?? null
  );
  const completionChimeEnabledRef = useRef(completionChimeEnabled);
  completionChimeEnabledRef.current = completionChimeEnabled;
  const calmReadingRef = useRef(calmReading);
  calmReadingRef.current = calmReading;

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [dictationLanguage, setDictationLanguage] = useState<DictationLanguage>(() => {
    try {
      const saved = localStorage.getItem('pulaar_gpt_dictation_lang_v1');
      if (
        saved === 'auto' ||
        saved === 'ff' ||
        saved === 'fr' ||
        saved === 'en' ||
        saved === 'ar' ||
        saved === 'zh' ||
        saved === 'ru'
      ) {
        return saved;
      }
      return 'auto';
    } catch {
      return 'auto';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('pulaar_gpt_dictation_lang_v1', dictationLanguage);
    } catch {
      // Ignore storage errors
    }
  }, [dictationLanguage]);

  const webSpeech = useWebSpeechDictation({
    variantId,
    dictationLanguage,
    uiLanguage,
    onTextChange: (nextText) => {
      setInput(nextText);
    },
    onError: (msg) => {
      setVoiceError(msg);
      if (msg) setMicStatus('error');
    },
    onNotice: (msg) => {
      setTranscriptNotice(msg);
    },
  });

  const webSpeechListeningRef = useRef(webSpeech.isListening);
  webSpeechListeningRef.current = webSpeech.isListening;
  const webSpeechSupportedRef = useRef(webSpeech.isSupported);
  webSpeechSupportedRef.current = webSpeech.isSupported;
  const webSpeechStartRef = useRef(webSpeech.start);
  webSpeechStartRef.current = webSpeech.start;

  const cancelPendingHandsFreeMic = useCallback(() => {
    if (handsFreeTimerRef.current !== null) {
      window.clearTimeout(handsFreeTimerRef.current);
      handsFreeTimerRef.current = null;
    }
    setHandsFreePendingMic(false);
  }, []);

  const scheduleHandsFreeMicStart = useCallback(() => {
    cancelPendingHandsFreeMic();
    if (
      !handsFreeModeRef.current ||
      continuousActiveRef.current ||
      (typeof document !== 'undefined' && document.hidden) ||
      sendingRef.current ||
      isSubmittingRef.current ||
      isSingleMicBusyRef.current ||
      webSpeechListeningRef.current
    ) {
      return;
    }

    if (!webSpeechSupportedRef.current) {
      setTranscriptNotice(t.handsFreeMicFallbackHint);
      return;
    }

    setHandsFreePendingMic(true);
    // Brief 350ms pause avoids acoustic echo from speaker playback before opening the mic
    handsFreeTimerRef.current = window.setTimeout(() => {
      handsFreeTimerRef.current = null;
      setHandsFreePendingMic(false);
      if (
        !handsFreeModeRef.current ||
        continuousActiveRef.current ||
        (typeof document !== 'undefined' && document.hidden) ||
        sendingRef.current ||
        isSubmittingRef.current ||
        isSingleMicBusyRef.current ||
        webSpeechListeningRef.current
      ) {
        return;
      }
      webSpeechStartRef.current(inputRef.current);
      textareaRef.current?.focus();
    }, 350);
  }, [cancelPendingHandsFreeMic, t.handsFreeMicFallbackHint]);

  useEffect(() => {
    if (!handsFreeMode) {
      cancelPendingHandsFreeMic();
    }
  }, [handsFreeMode, cancelPendingHandsFreeMic]);

  useEffect(() => {
    return () => {
      cancelPendingHandsFreeMic();
    };
  }, [cancelPendingHandsFreeMic]);

  useEffect(() => {
    if (webSpeech.isListening) {
      cancelPendingHandsFreeMic();
    }
    if (continuousPhase !== 'off' || isSingleMicBusy) return;
    if (webSpeech.isListening) {
      setMicStatus('listening');
    } else {
      setMicStatus((prev) => (prev === 'listening' ? 'ready' : prev));
    }
  }, [webSpeech.isListening, continuousPhase, isSingleMicBusy, cancelPendingHandsFreeMic]);

  const [wordSelection, setWordSelection] = useState<ExtractedWordSelection | null>(null);

  const wordLookupMatches = React.useMemo(() => {
    if (!wordSelection) return [];
    return lookupPulaarWordInCorpus(wordSelection.word, corpusEntries, variantId, uiLanguage);
  }, [wordSelection, corpusEntries, variantId, uiLanguage]);

  const webSpeechTts = useWebSpeechTts({
    uiLanguage,
    onError: (msg: string) => setVoiceError(msg),
    onPlaybackEnded: () => {
      if (handsFreeModeRef.current && !continuousActiveRef.current) {
        scheduleHandsFreeMicStart();
      }
    },
  });

  useEffect(() => {
    cancelPendingHandsFreeMic();
    webSpeech.abort();
    webSpeechTts.stop();
    setWordSelection(null);
    // Reset chime tracking on thread switch so loading history never rings
    seenStreamingAssistantIdRef.current = null;
    prevSendingForChimeRef.current = false;
    prevLastMsgIdForChimeRef.current = messages[messages.length - 1]?.id ?? null;
    // Stop active dictation, pending hands-free mic, browser TTS, and close word popover when switching conversation threads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const handleMessageWordDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>, msg: ChatMessage) => {
      if (msg.error || (msg.streaming && !msg.content)) return;
      const extracted = extractWordFromDoubleClick(e.currentTarget);
      if (extracted) {
        setWordSelection(extracted);
      }
    },
    []
  );

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  const selectedVariant = PULAAR_VARIANTS.find((v) => v.id === variantId) ?? PULAAR_VARIANTS[0];

  const applyPermissionDiagnostic = useCallback(
    (perm: MicPermissionState) => {
      setMicPerm(perm);
      if (perm === 'insecure_http') {
        setMicStatus('error');
        setVoiceError(t.micInsecureContext);
      } else if (perm === 'unsupported') {
        setMicStatus('error');
        setVoiceError(t.micUnsupportedBrowser);
      } else if (perm === 'iframe_blocked') {
        setMicStatus('error');
        setVoiceError(t.micIframeBlocked);
      } else if (perm === 'denied') {
        setMicStatus('error');
        setVoiceError(t.micDeniedHelp);
      } else {
        setMicStatus('ready');
        if (perm === 'granted') {
          setVoiceError('');
        }
      }
    },
    [t.micDeniedHelp, t.micIframeBlocked, t.micInsecureContext, t.micUnsupportedBrowser]
  );

  useEffect(() => {
    checkMicPermission().then(applyPermissionDiagnostic);
    return subscribeMicPermission(applyPermissionDiagnostic);
  }, [applyPermissionDiagnostic]);

  const lastMsg = messages[messages.length - 1];
  const lastMsgContentLen = lastMsg?.content?.length ?? 0;
  const isActivelyStreaming = Boolean(lastMsg?.streaming);

  useEffect(() => {
    const currentLastId = lastMsg?.id ?? null;
    const wasSending = prevSendingForChimeRef.current;
    const prevLastId = prevLastMsgIdForChimeRef.current;

    if (lastMsg?.role === 'assistant' && lastMsg.streaming) {
      seenStreamingAssistantIdRef.current = lastMsg.id;
    } else if (
      lastMsg?.role === 'assistant' &&
      !lastMsg.streaming &&
      !lastMsg.error &&
      lastMsg.content.trim().length > 0 &&
      !sending
    ) {
      const completedFromStream = seenStreamingAssistantIdRef.current === lastMsg.id;
      const completedFromUnarySend = wasSending && currentLastId !== prevLastId;

      if (completedFromStream || completedFromUnarySend) {
        seenStreamingAssistantIdRef.current = null;
        if (deafVisualSignMode) {
          emitVisualSignal(
            'info',
            uiLanguage === 'ff'
              ? 'Pulaagu jaabiima — Maale junngo e binndi mawɗi ina njahda'
              : 'Nouvelle réponse Pulaagu — Signes et sous-titres synchronisés'
          );
        } else if (!continuousActiveRef.current) {
          // Skip chime if continuous live voice conversation is actively speaking
          playCompletionChime({
            messageId: lastMsg.id,
            enabled: completionChimeEnabledRef.current,
            calmMode: calmReadingRef.current,
          });
        }
        // Automatically read aloud assistant replies when Blind Voice Mode is active
        if (blindVoiceMode && !continuousActiveRef.current) {
          setAutoPlayMsgId(lastMsg.id);
          setAutoPlayNonce((n) => n + 1);
        }
      }
    }

    prevSendingForChimeRef.current = sending;
    prevLastMsgIdForChimeRef.current = currentLastId;
  }, [
    lastMsg?.id,
    lastMsg?.role,
    lastMsg?.streaming,
    lastMsg?.error,
    lastMsgContentLen,
    sending,
    blindVoiceMode,
    deafVisualSignMode,
    emitVisualSignal,
    uiLanguage,
  ]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: isActivelyStreaming ? 'auto' : 'smooth',
    });
  }, [messages.length, lastMsgContentLen, sending, continuousPhase, isActivelyStreaming]);

  useEffect(() => {
    if (!convMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        convMenuContainerRef.current &&
        !convMenuContainerRef.current.contains(e.target as Node)
      ) {
        setConvMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConvMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [convMenuOpen]);

  useEffect(() => {
    if (!exportNotice) return;
    const timer = window.setTimeout(() => setExportNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [exportNotice]);

  const buildCurrentConversationSnapshot = (): Conversation => {
    const now = new Date().toISOString();
    return {
      id: conversationId,
      title: conversationTitle,
      variantId,
      messages,
      createdAt: conversationCreatedAt || now,
      updatedAt: conversationUpdatedAt || now,
    };
  };

  const handleExportCurrentText = () => {
    try {
      exportConversationAsText(buildCurrentConversationSnapshot(), uiLanguage);
      setConvMenuOpen(false);
      setExportNotice({ type: 'success', message: t.exportSuccessTxt });
    } catch {
      setExportNotice({ type: 'error', message: t.exportError });
    }
  };

  const handleExportCurrentPdf = async () => {
    setExportingPdf(true);
    try {
      await exportConversationAsPdf(buildCurrentConversationSnapshot(), uiLanguage);
      setConvMenuOpen(false);
      setExportNotice({ type: 'success', message: t.exportSuccessPdf });
    } catch {
      setExportNotice({ type: 'error', message: t.exportError });
    } finally {
      setExportingPdf(false);
    }
  };

  const setStreamTracksEnabled = useCallback((enabled: boolean) => {
    if (!streamRef.current) return;
    streamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = enabled;
    });
  }, []);

  const stopContinuousAudioResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore already stopped
      }
    }
    mediaRecorderRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (liveSpeechPlayerRef.current) {
      liveSpeechPlayerRef.current.stop();
      liveSpeechPlayerRef.current = null;
    }
    if (sharedAudioRef.current) {
      sharedAudioRef.current.pause();
      sharedAudioRef.current.currentTime = 0;
      sharedAudioRef.current.src = SILENT_WAV_DATA_URI;
    }
    setLiveLevel(0);
    setContinuousBands([]);
    setLiveBytes(0);
  }, []);

  const stopContinuousMode = useCallback(
    (preserveError = false) => {
      continuousActiveRef.current = false;
      continuousSessionIdRef.current += 1;
      stopContinuousAudioResources();
      setContinuousPhase('off');
      setLiveCaption(null);
      setAutoPlayMsgId(null);
      if (!preserveError) {
        setMicStatus('ready');
      }
    },
    [stopContinuousAudioResources]
  );

  useEffect(() => {
    return () => {
      continuousActiveRef.current = false;
      continuousSessionIdRef.current += 1;
      stopContinuousAudioResources();
    };
  }, [stopContinuousAudioResources]);

  const unlockMobileAudioElement = useCallback(() => {
    unlockSharedAudioContext();
    if (typeof Audio === 'undefined') return;
    if (!sharedAudioRef.current) {
      sharedAudioRef.current = new Audio(SILENT_WAV_DATA_URI);
    } else if (!sharedAudioRef.current.src) {
      sharedAudioRef.current.src = SILENT_WAV_DATA_URI;
    }
    sharedAudioRef.current.muted = true;
    sharedAudioRef.current
      .play()
      .then(() => {
        if (sharedAudioRef.current) {
          sharedAudioRef.current.pause();
          sharedAudioRef.current.currentTime = 0;
          sharedAudioRef.current.muted = false;
        }
      })
      .catch(() => {
        if (sharedAudioRef.current) {
          sharedAudioRef.current.muted = false;
        }
      });
  }, []);

  const recordNextContinuousUtterance = useCallback(
    async (sessionId: number) => {
      if (!continuousActiveRef.current || continuousSessionIdRef.current !== sessionId) return;
      const stream = streamRef.current;
      if (!stream || stream.getAudioTracks().every((tr) => tr.readyState === 'ended')) {
        stopContinuousMode();
        return;
      }

      setStreamTracksEnabled(true);
      const { recorder, mimeType } = createCompatibleRecorder(stream);

      chunksRef.current = [];
      bytesRef.current = 0;
      setLiveBytes(0);
      let utteranceStopped = false;
      let audioSourceNode: MediaStreamAudioSourceNode | null = null;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
          bytesRef.current += ev.data.size;
          setLiveBytes(bytesRef.current);
        }
      };

      const triggerStop = () => {
        if (utteranceStopped) return;
        utteranceStopped = true;
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        if (recorder.state === 'recording') {
          try {
            recorder.requestData();
          } catch {
            // Ignore
          }
          try {
            recorder.stop();
          } catch {
            // Ignore
          }
        }
      };

      recorder.onerror = () => {
        if (continuousSessionIdRef.current === sessionId) {
          setVoiceError(t.micNoAudioData);
          setMicStatus('error');
          stopContinuousMode(true);
        }
      };

      recorder.onstop = async () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        try {
          audioSourceNode?.disconnect();
        } catch {
          // Ignore disconnect error
        }
        setLiveLevel(0);
        setStreamTracksEnabled(false);

        if (!continuousActiveRef.current || continuousSessionIdRef.current !== sessionId) {
          return;
        }

        const blob = new Blob(chunksRef.current, {
          type: (recorder.mimeType || mimeType || 'audio/webm').split(';')[0],
        });

        if (blob.size < 120) {
          setVoiceError(t.micNoAudioData);
          setMicStatus('error');
          stopContinuousMode(true);
          return;
        }

        setContinuousPhase('transcribing');
        setMicStatus('processing');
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

          if (!continuousActiveRef.current || continuousSessionIdRef.current !== sessionId) {
            return;
          }

          const transcript = (data.transcript || '').trim();
          if (!transcript) {
            if (continuousLoopRef.current) {
              setContinuousPhase('listening');
              setMicStatus('listening');
              recordNextContinuousUtterance(sessionId);
            } else {
              setTranscriptNotice(
                uiLanguage === 'ff'
                  ? 'Alaa konngol nanaa. Tappu mikoro ngam fuɗɗitaade.'
                  : 'Aucune parole détectée. Appuyez sur le micro pour réessayer.'
              );
              stopContinuousMode();
            }
            return;
          }

          // Display synchronized user speech caption immediately for deaf & hard-of-hearing users
          setLiveCaption({ speaker: 'user', text: transcript });
          setContinuousPhase('thinking');
          setMicStatus('processing');

          // Live sentence-pipelined TTS: starts speaking sentence 1 WHILE the LLM is still streaming!
          let pendingSentenceBuffer = '';
          let enqueuedSegments = 0;
          let livePlayer: StreamingSpeechPlayer | null = null;
          let voiceStreamFinished = false;

          const resumeListeningAfterVoice = () => {
            if (voiceStreamFinished) return;
            voiceStreamFinished = true;
            if (liveSpeechPlayerRef.current === livePlayer) {
              liveSpeechPlayerRef.current = null;
            }
            if (continuousActiveRef.current && continuousSessionIdRef.current === sessionId) {
              if (continuousLoopRef.current) {
                setLiveCaption(null);
                setContinuousPhase('listening');
                setMicStatus('listening');
                recordNextContinuousUtterance(sessionId);
              } else {
                stopContinuousMode();
              }
            }
          };

          const ensureLivePlayer = () => {
            if (livePlayer) return livePlayer;
            livePlayer = new StreamingSpeechPlayer(
              {
                variantId,
                textLanguage: responseLanguage,
                voiceName: voiceProfile,
                voicePreset,
                billingToken,
              },
              {
                onFirstAudioStart: () => {
                  if (continuousActiveRef.current && continuousSessionIdRef.current === sessionId) {
                    setContinuousPhase('speaking');
                    setMicStatus('ready');
                  }
                },
                onComplete: () => {
                  resumeListeningAfterVoice();
                },
                onFallback: () => {
                  resumeListeningAfterVoice();
                },
                onError: () => {
                  resumeListeningAfterVoice();
                },
              }
            );
            liveSpeechPlayerRef.current = livePlayer;
            return livePlayer;
          };

          const assistantMsg = await onSendMessage(transcript, {
            onToken: (delta, fullText) => {
              if (!continuousActiveRef.current || continuousSessionIdRef.current !== sessionId) {
                return;
              }
              setLiveCaption({ speaker: 'assistant', text: fullText });
              pendingSentenceBuffer += delta;
              const { sentences, remainder } = extractReadySentences(
                pendingSentenceBuffer,
                enqueuedSegments === 0
              );
              if (sentences.length > 0) {
                pendingSentenceBuffer = remainder;
                const player = ensureLivePlayer();
                for (const s of sentences) {
                  enqueuedSegments += 1;
                  player.enqueue(s);
                }
              }
            },
          });

          const currentLivePlayer = liveSpeechPlayerRef.current;
          if (!continuousActiveRef.current || continuousSessionIdRef.current !== sessionId) {
            currentLivePlayer?.stop();
            return;
          }

          if (assistantMsg && !assistantMsg.error) {
            setLiveCaption({ speaker: 'assistant', text: assistantMsg.content });
            const tail = pendingSentenceBuffer.trim();
            if (tail) {
              const player = ensureLivePlayer();
              enqueuedSegments += 1;
              player.enqueue(tail);
            } else if (enqueuedSegments === 0 && assistantMsg.content.trim()) {
              const player = ensureLivePlayer();
              enqueuedSegments += 1;
              player.enqueue(assistantMsg.content.trim());
            }

            const activePlayer = liveSpeechPlayerRef.current;
            if (activePlayer && enqueuedSegments > 0) {
              setContinuousPhase('speaking');
              setMicStatus('ready');
              activePlayer.finish();
            } else {
              resumeListeningAfterVoice();
            }
          } else {
            currentLivePlayer?.stop();
            resumeListeningAfterVoice();
          }
        } catch (err) {
          if (continuousSessionIdRef.current === sessionId) {
            setVoiceError(err instanceof Error ? err.message : 'Erreur en mode vocal continu.');
            setMicStatus('error');
            stopContinuousMode(true);
          }
        }
      };

      mediaRecorderRef.current = recorder;
      setContinuousPhase('listening');
      setMicStatus('listening');
      // Start MediaRecorder BEFORE optional Web Audio analyser so Android audio capture never collides
      startRecorderSafely(recorder);

      let speechDetected = false;
      let lastSpeechTs = Date.now();
      const startedAt = Date.now();

      try {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            audioCtxRef.current = new AudioCtx();
          }
        }
        if (audioCtxRef.current) {
          if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume().catch(() => undefined);
          }
          const source = audioCtxRef.current.createMediaStreamSource(stream);
          audioSourceNode = source;
          const analyser = audioCtxRef.current.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          source.connect(analyser);
          const buf = new Uint8Array(analyser.frequencyBinCount);
          const freqBuf = new Uint8Array(analyser.frequencyBinCount);
          let lastWaveTs = 0;

          const monitor = () => {
            if (
              !continuousActiveRef.current ||
              continuousSessionIdRef.current !== sessionId ||
              recorder.state !== 'recording'
            ) {
              return;
            }
            analyser.getByteTimeDomainData(buf);
            let sumSq = 0;
            for (let i = 0; i < buf.length; i++) {
              const norm = (buf[i] - 128) / 128;
              sumSq += norm * norm;
            }
            const rms = Math.sqrt(sumSq / buf.length) * 100;
            const level = Math.min(100, Math.round(rms * 4));
            const perfNow = performance.now();
            if (perfNow - lastWaveTs >= 36) {
              lastWaveTs = perfNow;
              analyser.getByteFrequencyData(freqBuf);
              const bands: number[] = [];
              for (let b = 0; b < 16; b++) {
                const startBin = 1 + b * 3;
                const avg =
                  ((freqBuf[startBin] ?? 0) +
                    (freqBuf[startBin + 1] ?? 0) +
                    (freqBuf[startBin + 2] ?? 0)) /
                  (3 * 255);
                bands.push(Math.min(1, avg * 1.65));
              }
              setLiveLevel(level);
              setContinuousBands(bands);
            }

            const now = Date.now();
            if (rms > 2.0) {
              speechDetected = true;
              lastSpeechTs = now;
            }
            const silenceMs = now - lastSpeechTs;
            const totalMs = now - startedAt;

            if ((speechDetected && silenceMs > 950 && totalMs > 850) || totalMs > 25000) {
              source.disconnect();
              triggerStop();
              return;
            }
            rafRef.current = requestAnimationFrame(monitor);
          };
          rafRef.current = requestAnimationFrame(monitor);
        }
      } catch {
        // Fallback if Web Audio analyser is restricted
      }
    },
    [
      billingToken,
      dictationLanguage,
      onSendMessage,
      responseLanguage,
      setStreamTracksEnabled,
      stopContinuousMode,
      t.micNoAudioData,
      variantId,
      voicePreset,
      voiceProfile,
    ]
  );

  // Unified voice conversation launcher: supports both 1-tap central mic turn AND continuous hands-free loop
  const startVoiceConversation = async (loopMode: boolean) => {
    if (isSingleMicBusy || sending || isQuotaExhausted) return;
    cancelPendingHandsFreeMic();
    if (webSpeech.isListening) {
      webSpeech.abort();
    }
    webSpeechTts.stop();

    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocal) {
      setMicPerm('insecure_http');
      setMicStatus('error');
      setVoiceError(t.micInsecureContext);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicPerm('unsupported');
      setMicStatus('error');
      setVoiceError(t.micUnsupportedBrowser);
      return;
    }

    setVoiceError('');
    setTranscriptNotice('');
    setLiveCaption(null);
    continuousLoopRef.current = loopMode;
    setContinuousLoopEnabled(loopMode);
    unlockMobileAudioElement();

    try {
      const stream = await acquireMicStream();
      const tracks = stream.getAudioTracks();
      if (tracks.length === 0 || tracks.every((tr) => tr.readyState !== 'live')) {
        stream.getTracks().forEach((tr) => tr.stop());
        setMicStatus('error');
        setVoiceError(t.micNotFound);
        return;
      }

      setMicPerm('granted');
      setMicStatus('listening');
      streamRef.current = stream;

      const nextSessionId = continuousSessionIdRef.current + 1;
      continuousSessionIdRef.current = nextSessionId;
      continuousActiveRef.current = true;
      onMarkAiActivity?.();
      recordNextContinuousUtterance(nextSessionId);
    } catch (err) {
      const formatted = formatMicError(err, uiLanguage);
      setMicPerm(formatted.state);
      setMicStatus('error');
      setVoiceError(formatted.message);
      continuousLoopRef.current = false;
      setContinuousLoopEnabled(false);
      stopContinuousMode(true);
    }
  };

  // Synchronous user-gesture handler for Continuous Voice Mode toggle
  const toggleContinuousMode = async () => {
    if (continuousPhase !== 'off') {
      continuousLoopRef.current = false;
      setContinuousLoopEnabled(false);
      stopContinuousMode();
      return;
    }
    await startVoiceConversation(true);
  };

  // Prominent central mic button handler: 1-tap to speak, tap again while listening to send instantly
  const handleCentralMicTap = async () => {
    if (continuousPhase === 'listening') {
      handleSendNowContinuous();
      return;
    }
    if (continuousPhase !== 'off') {
      continuousLoopRef.current = false;
      setContinuousLoopEnabled(false);
      stopContinuousMode();
      return;
    }
    await startVoiceConversation(continuousLoopEnabled);
  };

  // Explicit synchronous mic test & authorization trigger
  const handleTestMicPermission = async () => {
    setVoiceError('');
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocal) {
      setMicPerm('insecure_http');
      setMicStatus('error');
      setVoiceError(t.micInsecureContext);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicPerm('unsupported');
      setMicStatus('error');
      setVoiceError(t.micUnsupportedBrowser);
      return;
    }

    try {
      const stream = await acquireMicStream();
      const tracks = stream.getAudioTracks();
      const hasLiveTrack = tracks.some((tr) => tr.readyState === 'live');
      stream.getTracks().forEach((tr) => tr.stop());
      if (!hasLiveTrack) {
        setMicStatus('error');
        setVoiceError(t.micNotFound);
        return;
      }
      setMicPerm('granted');
      setMicStatus('ready');
    } catch (err) {
      const formatted = formatMicError(err, uiLanguage);
      setMicPerm(formatted.state);
      setMicStatus('error');
      setVoiceError(formatted.message);
    }
  };

  const handleSendNowContinuous = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.requestData();
      } catch {
        // Ignore
      }
      mediaRecorderRef.current.stop();
    }
  };

  const handleAiPlaybackEnded = useCallback(
    (reason?: 'completed' | 'error') => {
      if (continuousActiveRef.current) {
        recordNextContinuousUtterance(continuousSessionIdRef.current);
        return;
      }
      if (handsFreeModeRef.current && reason !== 'error') {
        scheduleHandsFreeMicStart();
      }
    },
    [recordNextContinuousUtterance, scheduleHandsFreeMicStart]
  );

  const updateInputWithDictationSync = (nextValue: string) => {
    setInput(nextValue);
    if (webSpeech.isListening) {
      webSpeech.syncExternalText(nextValue);
    }
  };

  const insertChar = (ch: string) => {
    insertTextAtCursor(textareaRef.current, input, ch, updateInputWithDictationSync);
  };

  const handleVirtualBackspace = () => {
    backspaceAtCursor(textareaRef.current, input, updateInputWithDictationSync);
  };

  const handleToggleWebSpeech = () => {
    if (sending || isSingleMicBusy || continuousPhase !== 'off') return;
    cancelPendingHandsFreeMic();
    if (webSpeech.isListening) {
      webSpeech.stop();
      textareaRef.current?.focus();
    } else {
      webSpeechTts.stop();
      webSpeech.start(input);
      textareaRef.current?.focus();
    }
  };

  const sendMessageWithHandsFree = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (
      !trimmed ||
      sending ||
      isSubmittingRef.current ||
      isSingleMicBusy ||
      continuousPhase !== 'off'
    ) {
      return;
    }
    cancelPendingHandsFreeMic();
    webSpeechTts.stop();
    if (webSpeech.isListening) {
      webSpeech.abort();
    }
    if (handsFreeModeRef.current) {
      unlockMobileAudioElement();
    }
    if (completionChimeEnabledRef.current && !calmReadingRef.current) {
      unlockCompletionChime();
    }
    isSubmittingRef.current = true;
    setInput('');
    setTranscriptNotice('');
    setVoiceError('');
    onClearError();
    try {
      const assistantMsg = await onSendMessage(trimmed);
      if (
        assistantMsg &&
        !assistantMsg.error &&
        handsFreeModeRef.current &&
        !continuousActiveRef.current
      ) {
        setAutoPlayMsgId(assistantMsg.id);
        setAutoPlayNonce((n) => n + 1);
      }
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessageWithHandsFree(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const getPreviousUserPrompt = (index: number): string => {
    for (let i = index - 1; i >= 0; i--) {
      if (messages[i].role === 'user') return messages[i].content;
    }
    return '';
  };

  const continuousPhaseText = () => {
    if (continuousPhase === 'listening') {
      const kb = Math.max(1, Math.round(liveBytes / 1024));
      return `${t.continuousListening} (${kb} Ko)`;
    }
    if (continuousPhase === 'transcribing') return t.continuousTranscribing;
    if (continuousPhase === 'thinking') return t.continuousThinking;
    if (continuousPhase === 'speaking') return t.continuousSpeaking;
    return '';
  };

  const renderMicStatusIndicator = () => {
    if (micStatus === 'listening') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#065F46] dark:text-[#6EE7B7]">
          <Mic className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
          <span>{t.micStateListening}</span>
        </span>
      );
    }
    if (micStatus === 'processing') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#92400E] dark:text-[#FDE047]">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B45309] dark:text-[#FDE047]" />
          <span>{t.micStateProcessing}</span>
        </span>
      );
    }
    if (micStatus === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-700 dark:text-red-300">
          <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
          <span>{t.micStateError}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#334155] dark:text-[#B4C8BF]">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
        <span>
          {t.micStateReady}
          {micPerm !== 'granted' ? ` (${t.micPermissionPrompt})` : ''}
        </span>
      </span>
    );
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [input]);

  const activeResponseLang =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === responseLanguage) ??
    SUPPORTED_LANGUAGES[0];

  const chatChrome = {
    fr: {
      eyebrow: 'Conversation · Pulaagu',
      settingsBtn: 'Réglages',
      settingsTitle: 'Réglages de la conversation',
      settingsSubtitle: 'Langue, variante Pulaar, voix et micro',
      langSection: 'Langue & variante',
      voiceSection: 'Voix & mode vocal',
      handsFreeLabel: 'Mode mains-libres',
      handsFreeDesc: 'Réactive l’écoute après chaque réponse vocale',
      chimeLabel: 'Clochette de réponse',
      chimeDesc: 'Son doux à la fin de chaque réponse IA',
      chimeTestBtn: 'Tester',
      transparencyBtn: 'Transparence linguistique',
      keyboardBtn: 'Clavier Pulaar',
      keyboardShort: 'ɓ ɗ',
      voiceModeShort: 'Vocal',
      closeLabel: 'Fermer',
    },
    ff: {
      eyebrow: 'Jeewtal · Pulaagu',
      settingsBtn: 'Teelte',
      settingsTitle: 'Teelte jeewtal',
      settingsSubtitle: 'Ɗemngal, caltal Pulaar, daande e mikoro',
      langSection: 'Ɗemngal e caltal',
      voiceSection: 'Daande e mbaydi daande',
      handsFreeLabel: 'Mbaydi juude coomiiɗe',
      handsFreeDesc: 'Heɗtaade kadi caggal kala jaabawol daande',
      chimeLabel: 'Clochette jaabawol',
      chimeDesc: 'Hitoore deeƴnde so jaabawol IA timmii',
      chimeTestBtn: 'Heɗo',
      transparencyBtn: 'Laaɓal ɗemngal',
      keyboardBtn: 'Tappirde Pulaar',
      keyboardShort: 'ɓ ɗ',
      voiceModeShort: 'Daande',
      closeLabel: 'Uddu',
    },
    en: {
      eyebrow: 'Conversation · Pulaagu',
      settingsBtn: 'Settings',
      settingsTitle: 'Conversation settings',
      settingsSubtitle: 'Language, Pulaar variant, voice & microphone',
      langSection: 'Language & variant',
      voiceSection: 'Voice & vocal mode',
      handsFreeLabel: 'Hands-free mode',
      handsFreeDesc: 'Automatically resume listening after voice replies',
      chimeLabel: 'Response bell',
      chimeDesc: 'Soft chime when AI finishes replying',
      chimeTestBtn: 'Test',
      transparencyBtn: 'Linguistic transparency',
      keyboardBtn: 'Pulaar keyboard',
      keyboardShort: 'ɓ ɗ',
      voiceModeShort: 'Voice',
      closeLabel: 'Close',
    },
    ar: {
      eyebrow: 'محادثة · Pulaagu',
      settingsBtn: 'الإعدادات',
      settingsTitle: 'إعدادات المحادثة',
      settingsSubtitle: 'اللغة واللهجة البولارية والصوت والميكروفون',
      langSection: 'اللغة واللهجة',
      voiceSection: 'الصوت والوضع الصوتي',
      handsFreeLabel: 'الوضع الحر لليدين',
      handsFreeDesc: 'استئناف الاستماع تلقائياً بعد كل رد صوتي',
      chimeLabel: 'جرس اكتمال الرد',
      chimeDesc: 'نغمة هادئة عند انتهاء رد الذكاء الاصطناعي',
      chimeTestBtn: 'تجربة',
      transparencyBtn: 'الشفافية اللغوية',
      keyboardBtn: 'لوحة بولار',
      keyboardShort: 'ɓ ɗ',
      voiceModeShort: 'صوتي',
      closeLabel: 'إغلاق',
    },
    zh: {
      eyebrow: '对话 · Pulaagu',
      settingsBtn: '设置',
      settingsTitle: '对话设置',
      settingsSubtitle: '语言、普拉尔方言、语音与麦克风',
      langSection: '语言与方言',
      voiceSection: '语音与对话模式',
      handsFreeLabel: '免提模式',
      handsFreeDesc: '语音回复结束后自动恢复聆听',
      chimeLabel: '回复完成提示音',
      chimeDesc: 'AI 回复完成时播放轻柔铃声',
      chimeTestBtn: '试听',
      transparencyBtn: '语言透明度说明',
      keyboardBtn: '普拉尔键盘',
      keyboardShort: 'ɓ ɗ',
      voiceModeShort: '语音',
      closeLabel: '关闭',
    },
    ru: {
      eyebrow: 'Беседа · Pulaagu',
      settingsBtn: 'Настройки',
      settingsTitle: 'Настройки беседы',
      settingsSubtitle: 'Язык, диалект пулаар, голос и микрофон',
      langSection: 'Язык и диалект',
      voiceSection: 'Голос и голосовой режим',
      handsFreeLabel: 'Режим без рук',
      handsFreeDesc: 'Автоматически слушать после голосового ответа',
      chimeLabel: 'Звонок ответа',
      chimeDesc: 'Мягкий звук по завершении ответа ИИ',
      chimeTestBtn: 'Тест',
      transparencyBtn: 'Языковая прозрачность',
      keyboardBtn: 'Клавиатура пулаар',
      keyboardShort: 'ɓ ɗ',
      voiceModeShort: 'Голос',
      closeLabel: 'Закрыть',
    },
  }[uiLanguage];

  return (
    <div
      className={`relative flex flex-col h-full min-h-0 mx-auto w-full bg-[#FAF7F0] dark:bg-[#0B1713] transition-colors ${
        isFullscreen ? 'max-w-none' : 'max-w-5xl'
      }`}
    >
      {/* Slim 1-line conversation bar — keeps conversation front and center */}
      <div className="shrink-0 relative z-20 px-3 sm:px-6 py-2 border-b border-[#E7E1D4] dark:border-[#1E332A] bg-[#FAF7F0]/95 dark:bg-[#0E1D18]/95 backdrop-blur-sm transition-colors">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          {/* Active language & variant summary (opens grouped settings) */}
          <button
            type="button"
            onClick={() => {
              setTransparencyOpen(false);
              setOptionsPanelOpen((prev) => !prev);
            }}
            aria-expanded={optionsPanelOpen}
            aria-label={`${chatChrome.settingsTitle} — ${
              uiLanguage === 'ff' ? selectedVariant.nameFf : selectedVariant.nameFr
            }, ${activeResponseLang.nativeName}`}
            className="min-w-0 inline-flex items-center gap-2 px-2.5 py-1.5 min-h-[40px] rounded-xl text-left hover:bg-[#EFE9DC] dark:hover:bg-[#172B24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059]"
          >
            <span
              className="w-2 h-2 rounded-full bg-[#B8923A] dark:bg-[#D4B059] shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs sm:text-[13px] font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] truncate">
              {uiLanguage === 'ff' ? selectedVariant.nameFf : selectedVariant.nameFr}
            </span>
            <span
              className="text-[#9A7426]/60 dark:text-[#D4B059]/60 shrink-0 text-xs"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="text-xs text-[#56655F] dark:text-[#9EB3A9] truncate">
              {activeResponseLang.nativeName}
            </span>
          </button>

          {/* Compact right action cluster */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* 1-tap Continuous Voice Mode button */}
            <button
              type="button"
              onClick={toggleContinuousMode}
              disabled={isSingleMicBusy || (sending && continuousPhase === 'off')}
              aria-pressed={continuousPhase !== 'off'}
              aria-label={
                continuousPhase !== 'off' ? t.continuousModeStop : t.continuousModeStart
              }
              title={
                continuousPhase !== 'off' ? t.continuousModeStop : t.continuousModeStart
              }
              className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                continuousPhase !== 'off'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-[#F3E9D2] dark:bg-[#D4B059]/18 text-[#7C5B16] dark:text-[#EED285] hover:bg-[#EADBB8] dark:hover:bg-[#D4B059]/28 border border-[#D4B059]/35'
              } disabled:opacity-50`}
            >
              {continuousPhase !== 'off' ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span className="hidden md:inline">{t.continuousModeStop}</span>
                </>
              ) : (
                <>
                  <Headphones className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline">{chatChrome.voiceModeShort}</span>
                </>
              )}
            </button>

            {/* Grouped Settings Panel toggle */}
            <button
              type="button"
              onClick={() => {
                setTransparencyOpen(false);
                setOptionsPanelOpen((prev) => !prev);
              }}
              aria-expanded={optionsPanelOpen}
              aria-label={chatChrome.settingsBtn}
              title={chatChrome.settingsTitle}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                optionsPanelOpen
                  ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-[#0D3B2E] dark:border-[#1D6852]'
                  : 'bg-white/90 dark:bg-[#142721] text-[#0D3B2E] dark:text-[#E7EFEA] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1C352C]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{chatChrome.settingsBtn}</span>
            </button>

            {/* Discreet Linguistic Transparency info toggle */}
            <button
              type="button"
              onClick={() => {
                setOptionsPanelOpen(false);
                setTransparencyOpen((prev) => !prev);
              }}
              aria-expanded={transparencyOpen}
              aria-label={chatChrome.transparencyBtn}
              title={t.honestyBannerTitle}
              className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                transparencyOpen
                  ? 'bg-[#F3E9D2] dark:bg-[#D4B059]/25 text-[#7C5B16] dark:text-[#EED285] border-[#B8923A]/50'
                  : 'bg-white/90 dark:bg-[#142721] text-[#7C5B16] dark:text-[#D4B059] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1C352C]'
              }`}
            >
              <Info className="w-4 h-4 shrink-0" />
            </button>

            {/* Conversation Options & Export Menu (.txt / .pdf / Delete) */}
            <div ref={convMenuContainerRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setConvMenuOpen((prev) => !prev)}
                aria-label={t.convMenuAria}
                aria-haspopup="menu"
                aria-expanded={convMenuOpen}
                title={t.convMenuAria}
                className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                  convMenuOpen
                    ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-[#0D3B2E] dark:border-[#1D6852]'
                    : 'bg-white/90 dark:bg-[#142721] text-[#0D3B2E] dark:text-[#E7EFEA] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1C352C]'
                }`}
              >
                <MoreVertical className="w-4 h-4 shrink-0" />
              </button>

              <AnimatePresence>
                {convMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    role="menu"
                    aria-label={t.convMenuAria}
                    className="absolute end-0 top-full mt-1.5 z-40 w-64 rounded-2xl bg-white dark:bg-[#10201B] border border-[#E2DACB] dark:border-[#223B32] shadow-xl p-1.5 space-y-0.5 text-[#182420] dark:text-[#E6F2EC]"
                  >
                    <div className="px-3 py-2 border-b border-[#EFE9DC] dark:border-[#223B32] mb-1">
                      <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285] truncate">
                        {conversationTitle}
                      </div>
                      <div className="text-[11px] text-[#56655F] dark:text-[#9AB2A7] tabular-nums">
                        {messages.length}{' '}
                        {uiLanguage === 'ff'
                          ? 'ɓatakuuje'
                          : messages.length > 1
                          ? 'messages'
                          : 'message'}
                      </div>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      disabled={messages.length === 0 || exportingPdf}
                      onClick={() => void handleExportCurrentPdf()}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#182420] dark:text-[#E6F2EC] hover:bg-[#F6EFE0] dark:hover:bg-[#D4B059]/20 hover:text-[#7C5B16] dark:hover:text-[#EED285] disabled:opacity-45 disabled:hover:bg-transparent transition-colors min-h-[40px] text-left"
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        {exportingPdf ? (
                          <Loader2 className="w-4 h-4 text-[#9A7426] dark:text-[#EED285] animate-spin shrink-0" />
                        ) : (
                          <FileDown className="w-4 h-4 text-[#9A7426] dark:text-[#EED285] shrink-0" />
                        )}
                        <span className="truncate">
                          {exportingPdf ? t.exportPdfGenerating : t.exportPdfLabel}
                        </span>
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#F3E9D2] dark:bg-[#D4B059]/25 text-[#7C5B16] dark:text-[#EED285] shrink-0">
                        PDF
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      disabled={messages.length === 0}
                      onClick={handleExportCurrentText}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#182420] dark:text-[#E6F2EC] hover:bg-[#EEF4F1] dark:hover:bg-[#1A332A] hover:text-[#0D3B2E] dark:hover:text-[#6EE7B7] disabled:opacity-45 disabled:hover:bg-transparent transition-colors min-h-[40px] text-left"
                    >
                      <FileText className="w-4 h-4 text-[#0D3B2E] dark:text-[#6EE7B7] shrink-0" />
                      <span className="truncate">{t.exportTxtLabel}</span>
                    </button>

                    {messages.length === 0 && (
                      <div className="px-3 py-1 text-[11px] text-[#56655F] dark:text-[#9AB2A7]">
                        {t.exportEmptyHint}
                      </div>
                    )}

                    {onDeleteConversation && (
                      <>
                        <div
                          className="my-1 border-t border-[#EFE9DC] dark:border-[#223B32]"
                          role="separator"
                        />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setConvMenuOpen(false);
                            onDeleteConversation(conversationId);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors min-h-[40px] text-left"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>{t.deleteThread}</span>
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Grouped Settings Drawer (collapsible, never clutters the chat) */}
        <AnimatePresence initial={false}>
          {optionsPanelOpen && (
            <motion.div
              key="chat-settings-drawer"
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div
                role="region"
                aria-label={chatChrome.settingsTitle}
                className="max-w-3xl mx-auto mt-2.5 mb-1 max-h-[65vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#11221C] border border-[#E2DACB] dark:border-[#223B32] shadow-lg p-4 space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DC] dark:border-[#1E332A] pb-3">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                      {chatChrome.settingsTitle}
                    </h2>
                    <p className="text-xs text-[#56655F] dark:text-[#9EB3A9]">
                      {chatChrome.settingsSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOptionsPanelOpen(false)}
                    aria-label={chatChrome.closeLabel}
                    className="p-1.5 rounded-lg text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-white hover:bg-[#FAF7F0] dark:hover:bg-[#1A3028] transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Section 1: Language & Pulaar Variant */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7426] dark:text-[#D4B059]">
                    {chatChrome.langSection}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <VariantSelector
                      value={variantId}
                      onChange={onChangeVariant}
                      uiLanguage={uiLanguage}
                    />

                    <div className="flex flex-col gap-1">
                      <div className="relative">
                        <Languages
                          className="w-4 h-4 text-[#9A7426] dark:text-[#D4B059] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <select
                          aria-label={t.responseLangLabel}
                          value={responseLanguage}
                          onChange={(e) =>
                            onChangeResponseLanguage(
                              e.target.value as typeof responseLanguage
                            )
                          }
                          className="w-full min-h-[44px] ps-9 pe-3 py-2 rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059] transition-colors cursor-pointer"
                        >
                          {SUPPORTED_LANGUAGES.map((lang) => (
                            <option
                              key={lang.code}
                              value={lang.code}
                              className="bg-white dark:bg-[#11221C] text-[#182420] dark:text-[#F3EFE6]"
                            >
                              {lang.nativeName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <span className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] px-1">
                        {t.responseLangLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Voice Profile, Dictation Language & Vocal Modes */}
                <div className="space-y-3 pt-2 border-t border-[#EFE9DC] dark:border-[#1E332A]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A7426] dark:text-[#D4B059]">
                    {chatChrome.voiceSection}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                    <VoiceProfileSelector
                      value={voiceProfile}
                      onChange={setVoiceProfile}
                      uiLanguage={uiLanguage}
                      responseLanguage={responseLanguage}
                      variantId={variantId}
                      billingToken={billingToken}
                    />

                    {/* Multi-Language Dictation Input Selector (Auto, Pulaar, Français, English, العربية, 中文, Русский) */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="chat-dictation-lang-select"
                        className="text-[11px] font-medium text-[#56655F] dark:text-[#9EB3A9] px-0.5"
                      >
                        {t.voiceInputLangLabel}
                      </label>
                      <select
                        id="chat-dictation-lang-select"
                        aria-label={t.voiceInputLangAria}
                        disabled={
                          webSpeech.isListening || isSingleMicBusy || continuousPhase !== 'off'
                        }
                        value={dictationLanguage}
                        onChange={(e) => {
                          setDictationLanguage(e.target.value as DictationLanguage);
                          setTranscriptNotice('');
                        }}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <option value="auto">
                          {uiLanguage === 'ff'
                            ? 'Humpito ɗemngal (Auto · Pulaar & Winndere)'
                            : uiLanguage === 'en'
                            ? 'Auto-detect (Pulaar & all languages)'
                            : 'Détection automatique (Pulaar & toutes langues)'}
                        </option>
                        <option value="ff">Pulaar / Pular / Fulfulde</option>
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                        <option value="ar">العربية</option>
                        <option value="zh">中文</option>
                        <option value="ru">Русский</option>
                      </select>
                    </div>
                  </div>

                  {/* Continuous Voice + Hands-Free Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsPanelOpen(false);
                        void toggleContinuousMode();
                      }}
                      disabled={isSingleMicBusy || (sending && continuousPhase === 'off')}
                      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                        continuousPhase !== 'off'
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-[#F3E9D2] dark:bg-[#D4B059]/20 text-[#7C5B16] dark:text-[#EED285] hover:bg-[#EADBB8] dark:hover:bg-[#D4B059]/30 border border-[#D4B059]/40'
                      } disabled:opacity-50`}
                    >
                      {continuousPhase !== 'off' ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                          <span>{t.continuousModeStop}</span>
                        </>
                      ) : (
                        <>
                          <Headphones className="w-4 h-4 shrink-0" />
                          <span>{t.continuousModeStart}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={handsFreeMode}
                      onClick={() => {
                        if (handsFreeMode) cancelPendingHandsFreeMic();
                        setHandsFreeMode(!handsFreeMode);
                      }}
                      className={`flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl border text-left transition-colors min-h-[44px] ${
                        handsFreeMode
                          ? 'bg-[#EEF5F1] dark:bg-[#173228] border-[#0D3B2E]/35 dark:border-[#34D399]/40'
                          : 'bg-[#FAF7F0] dark:bg-[#162822] border-[#E7E1D4] dark:border-[#243B32] hover:border-[#B8923A]/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] truncate">
                          {chatChrome.handsFreeLabel}
                        </div>
                        <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] truncate">
                          {chatChrome.handsFreeDesc}
                        </div>
                      </div>
                      <span
                        className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 shrink-0 ${
                          handsFreeMode
                            ? 'bg-[#0D3B2E] dark:bg-[#059669] justify-end'
                            : 'bg-[#D5CEBE] dark:bg-[#2A4239] justify-start'
                        }`}
                        aria-hidden="true"
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                      </span>
                    </button>
                  </div>

                  {/* Soft Completion Bell Toggle */}
                  <div
                    className={`flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl border transition-colors min-h-[44px] ${
                      completionChimeEnabled
                        ? 'bg-[#EEF5F1] dark:bg-[#173228] border-[#0D3B2E]/35 dark:border-[#D4B059]/40'
                        : 'bg-[#FAF7F0] dark:bg-[#162822] border-[#E7E1D4] dark:border-[#243B32]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                      {completionChimeEnabled ? (
                        <Bell className="w-4 h-4 text-[#B45309] dark:text-[#EED285] shrink-0" />
                      ) : (
                        <BellOff className="w-4 h-4 text-[#64748B] dark:text-[#9AB2A7] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div
                          id="chat-completion-chime-label"
                          className="text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] truncate"
                        >
                          {chatChrome.chimeLabel}
                        </div>
                        <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] truncate">
                          {chatChrome.chimeDesc}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => playCompletionChime({ enabled: true, forcePreview: true })}
                        className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#0D3B2E] dark:text-[#EED285] bg-white/80 dark:bg-[#12261F] hover:bg-white dark:hover:bg-[#1A332A] border border-[#D8D1C0] dark:border-[#2B463C] transition-colors min-h-[28px]"
                      >
                        {chatChrome.chimeTestBtn}
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={completionChimeEnabled}
                        aria-labelledby="chat-completion-chime-label"
                        onClick={() => {
                          const next = !completionChimeEnabled;
                          setCompletionChimeEnabled(next);
                          if (next) {
                            playCompletionChime({ enabled: true, forcePreview: true });
                          }
                        }}
                        className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                          completionChimeEnabled
                            ? 'bg-[#0D3B2E] dark:bg-[#059669] justify-end'
                            : 'bg-[#D5CEBE] dark:bg-[#2A4239] justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                      </button>
                    </div>
                  </div>

                  {/* Microphone Diagnostic Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#EFE9DC]/70 dark:border-[#1E332A]/70">
                    {renderMicStatusIndicator()}
                    <button
                      type="button"
                      onClick={handleTestMicPermission}
                      className="text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285] underline decoration-[#B8923A]/60 hover:text-[#165341] dark:hover:text-[#FDE68A] whitespace-nowrap min-h-[32px] px-1"
                    >
                      {t.micTestBtn}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Consultable Linguistic Transparency Panel (full original text preserved) */}
        <AnimatePresence initial={false}>
          {transparencyOpen && (
            <motion.div
              key="linguistic-transparency-panel"
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div
                role="region"
                aria-label={t.honestyBannerTitle}
                className="max-w-3xl mx-auto mt-2.5 mb-1 flex items-start justify-between gap-3 text-xs sm:text-[13px] leading-relaxed text-[#3D4C46] dark:text-[#C5D4CC] bg-[#F6EFE0] dark:bg-[#162720] border border-[#B8923A]/35 dark:border-[#D4B059]/30 rounded-2xl px-4 py-3 shadow-sm"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Info
                    className="w-4 h-4 text-[#9A7426] dark:text-[#D4B059] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <div className="font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                      {t.honestyBannerTitle}
                    </div>
                    <p>{t.honestyBannerBody}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTransparencyOpen(false)}
                  aria-label={chatChrome.closeLabel}
                  className="p-1 rounded-lg text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#1E362D] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continuous Voice Active Bar */}
        <AnimatePresence initial={false}>
          {continuousPhase !== 'off' && (
            <motion.div
              key="continuous-voice-bar"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl mx-auto mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#06261C] dark:bg-[#083024] border border-[#D4B059]/35 text-white rounded-2xl px-4 py-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  {continuousPhase === 'listening' ? (
                    <Mic className="w-4 h-4 text-[#EED285]" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-[#EED285] animate-spin" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#EED285]">
                    {t.continuousModeTitle}
                  </div>
                  <div className="text-xs text-white/90 truncate">
                    {continuousPhaseText()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {continuousPhase === 'listening' && (
                  <>
                    <div className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10">
                      <VoiceWaveformBars
                        bands={continuousBands}
                        level={liveLevel}
                        active={true}
                        theme="dark"
                        barCount={14}
                        heightClass="h-5"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSendNowContinuous}
                      className="px-3 py-1.5 rounded-xl bg-[#D4B059] text-[#06261C] text-xs font-semibold hover:bg-[#EED285] min-h-[36px] whitespace-nowrap"
                    >
                      {t.continuousSendNow}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {exportNotice && (
          <div
            role="status"
            className={`max-w-3xl mx-auto mt-2 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              exportNotice.type === 'success'
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#065F46] dark:text-[#6EE7B7] border border-[#059669]/25 dark:border-[#059669]/40'
                : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
            }`}
          >
            {exportNotice.type === 'success' && <Check className="w-3.5 h-3.5 shrink-0" />}
            <span>{exportNotice.message}</span>
          </div>
        )}
      </div>

      {/* Main Conversation Area — takes center stage */}
      <div
        onScroll={() => {
          if (wordSelection) setWordSelection(null);
        }}
        className="flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-6 py-5 sm:py-7"
      >
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.length === 0 && (
            <motion.div
              key="chat-welcome"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="py-4 sm:py-10 space-y-6"
            >
              <div className="space-y-2.5 max-w-xl">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7426] dark:text-[#D4B059]">
                  {chatChrome.eyebrow}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] tracking-tight leading-snug">
                  {t.chatWelcomeTitle}
                </h1>
                <p className="text-sm sm:text-[15px] text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed">
                  {t.chatWelcomeSubtitle}
                </p>
                <p className="text-xs text-[#56655F] dark:text-[#9EB3A9] pt-0.5">
                  <span>
                    {uiLanguage === 'ff' ? selectedVariant.nameFf : selectedVariant.nameFr}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {uiLanguage === 'ff'
                      ? selectedVariant.orthographyNoteFf
                      : selectedVariant.orthographyNoteFr}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {t.starterPrompts.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={sending || isSingleMicBusy || continuousPhase !== 'off' || isQuotaExhausted}
                    onClick={() => {
                      onMarkAiActivity?.();
                      void sendMessageWithHandsFree(item.prompt);
                    }}
                    className="group text-left p-4 rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] hover:border-[#B8923A] dark:hover:border-[#D4B059] hover:shadow-xs transition-all space-y-1.5 disabled:opacity-50"
                  >
                    <div className="text-xs font-semibold text-[#9A7426] dark:text-[#D4B059] group-hover:text-[#0D3B2E] dark:group-hover:text-[#EED285] transition-colors">
                      {item.label}
                    </div>
                    <div className="text-xs sm:text-[13px] text-[#3D4C46] dark:text-[#C5D4CC] line-clamp-3 leading-relaxed">
                      {item.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <div className="relative space-y-5">
            <AnimatePresence key={conversationId} initial={false} mode="popLayout">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isAutoPlayingThis = msg.id === autoPlayMsgId && autoPlayNonce > 0;
                const isNewestAssistant = !isUser && idx === messages.length - 1;
                const motionCustom = {
                  isUser,
                  delay: isNewestAssistant && msg.streaming ? 0.05 : 0,
                };
                return (
                  <motion.div
                    key={msg.id}
                    layout={isActivelyStreaming || prefersReducedMotion ? false : 'position'}
                    custom={motionCustom}
                    variants={
                      prefersReducedMotion
                        ? CHAT_MESSAGE_REDUCED_VARIANTS
                        : CHAT_MESSAGE_VARIANTS
                    }
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{ willChange: 'transform, opacity' }}
                    className={`w-full flex flex-col ${
                      isUser ? 'items-end origin-bottom-right' : 'items-start origin-bottom-left'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 mb-1.5 px-1">
                        <PulaarLogo size={20} className="shrink-0" />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A7426] dark:text-[#D4B059]">
                          Pulaagu
                        </span>
                      </div>
                    )}

                    <motion.div
                      onDoubleClick={(e) => handleMessageWordDoubleClick(e, msg)}
                      title={!msg.error ? t.wordLookupHint : undefined}
                      className={`px-4 sm:px-5 py-3.5 leading-relaxed whitespace-pre-wrap break-words cursor-text ${
                        deafVisualSignMode && !isUser ? 'text-base sm:text-lg font-medium' : 'text-sm sm:text-[15px]'
                      } ${
                        isUser
                          ? 'max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-ee-sm bg-[#0D3B2E] dark:bg-[#175B47] text-[#FAF7F0] shadow-xs'
                          : msg.error
                          ? 'max-w-[95%] sm:max-w-[86%] rounded-2xl rounded-es-sm bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                          : 'max-w-[95%] sm:max-w-[86%] rounded-2xl rounded-es-sm bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] text-[#182420] dark:text-[#F3EFE6] shadow-[0_1px_2px_rgba(6,38,28,0.04)]'
                      }`}
                    >
                      {msg.streaming && !msg.content ? (
                        <motion.span
                          key="streaming-placeholder"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.16, ease: APP_EASE }}
                          className="inline-flex items-center gap-2 text-sm text-[#0D3B2E] dark:text-[#6EE7B7]"
                        >
                          <Loader2 className="w-4 h-4 animate-spin text-[#B8923A] dark:text-[#EED285]" />
                          <span>{t.sending}</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="message-body"
                          initial={
                            msg.streaming && !prefersReducedMotion ? { opacity: 0.35 } : false
                          }
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.18, ease: APP_EASE }}
                          className="block"
                        >
                          {msg.content}
                          {msg.streaming && (
                            <span
                              className="inline-block w-1.5 h-4 ms-1 align-middle rounded-xs bg-[#0D3B2E] dark:bg-[#EED285] animate-pulse"
                              aria-hidden="true"
                            />
                          )}
                        </motion.span>
                      )}
                    </motion.div>

                    {/* Living Universal Encyclopedia: Automatic Documentary Wikimedia Photos + On-Demand Sensory Bar */}
                    {!isUser &&
                      !msg.error &&
                      !msg.streaming &&
                      msg.content.trim().length > 0 && (
                        <ChatVisualEnrichmentStrip
                          userPrompt={getPreviousUserPrompt(idx)}
                          assistantText={msg.content}
                          uiLanguage={uiLanguage}
                          variantId={msg.variantId || variantId}
                          billingToken={billingToken}
                        />
                      )}

                    {/* Automatic Sign Language Avatar + Large Captions on AI replies when Deaf Mode is ON */}
                    {deafVisualSignMode &&
                      !isUser &&
                      !msg.error &&
                      !msg.streaming &&
                      msg.content.trim().length > 0 && (
                        <div className="mt-2 w-full max-w-[95%] sm:max-w-[86%]">
                          <SignLanguageKeywordAvatar
                            text={msg.content}
                            uiLanguage={uiLanguage}
                            compact
                          />
                        </div>
                      )}

                    {isUser && msg.content.trim().length > 0 && (
                      <div className="mt-1.5 flex items-center justify-end gap-1.5 px-1">
                        <SpeakButton
                          text={msg.content}
                          uiLanguage={uiLanguage}
                          variantId={msg.variantId || variantId}
                          voiceName={voiceProfile}
                          onError={setVoiceError}
                          compact
                          showReplay={false}
                          billingToken={billingToken}
                        />
                        <button
                          type="button"
                          onClick={() => void handleCopyMessage(msg.id, msg.content)}
                          aria-label={
                            copiedMsgId === msg.id
                              ? uiLanguage === 'ff'
                                ? 'Nattinaama'
                                : uiLanguage === 'en'
                                ? 'Copied'
                                : 'Copié'
                              : uiLanguage === 'ff'
                              ? 'Nattin'
                              : uiLanguage === 'en'
                              ? 'Copy'
                              : 'Copier'
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-xl text-xs font-medium border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                            copiedMsgId === msg.id
                              ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/40'
                              : 'bg-white/90 dark:bg-[#142721] text-[#0D3B2E] dark:text-[#D5E6DE] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1D352D]'
                          }`}
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {uiLanguage === 'ff'
                                  ? 'Nattinaama'
                                  : uiLanguage === 'en'
                                  ? 'Copied'
                                  : 'Copié'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {uiLanguage === 'ff'
                                  ? 'Nattin'
                                  : uiLanguage === 'en'
                                  ? 'Copy'
                                  : 'Copier'}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {!isUser && !msg.error && !msg.streaming && (
                      <motion.div
                        variants={
                          prefersReducedMotion
                            ? CHAT_MESSAGE_REDUCED_VARIANTS
                            : CHAT_MESSAGE_ACTIONS_VARIANTS
                        }
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="mt-2 flex flex-col gap-2 px-1 max-w-full"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <SpeakButton
                            text={msg.content}
                            uiLanguage={uiLanguage}
                            variantId={msg.variantId || variantId}
                            textLanguage={msg.responseLanguage || responseLanguage}
                            voiceName={voiceProfile}
                            onError={setVoiceError}
                            compact
                            showReplay
                            autoPlayTrigger={isAutoPlayingThis ? autoPlayNonce : 0}
                            onPlaybackEnded={
                              isAutoPlayingThis || handsFreeMode
                                ? handleAiPlaybackEnded
                                : undefined
                            }
                            sharedAudioRef={isAutoPlayingThis ? sharedAudioRef : undefined}
                            billingToken={billingToken}
                          />

                          {/* Instant Copy Button on every assistant message */}
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg.id, msg.content)}
                            aria-label={
                              copiedMsgId === msg.id
                                ? uiLanguage === 'ff'
                                  ? 'Nattinaama'
                                  : uiLanguage === 'en'
                                  ? 'Copied'
                                  : 'Copié'
                                : uiLanguage === 'ff'
                                ? 'Nattin'
                                : uiLanguage === 'en'
                                ? 'Copy'
                                : 'Copier'
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl text-xs font-medium border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                              copiedMsgId === msg.id
                                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/40'
                                : 'bg-white dark:bg-[#142721] text-[#0D3B2E] dark:text-[#D5E6DE] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1D352D]'
                            }`}
                          >
                            {copiedMsgId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {uiLanguage === 'ff'
                                    ? 'Nattinaama'
                                    : uiLanguage === 'en'
                                    ? 'Copied'
                                    : 'Copié'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {uiLanguage === 'ff'
                                    ? 'Nattin'
                                    : uiLanguage === 'en'
                                    ? 'Copy'
                                    : 'Copier'}
                                </span>
                              </>
                            )}
                          </button>

                          {/* Instant Browser Text-to-Speech (Web Speech API) */}
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                cancelPendingHandsFreeMic();
                                webSpeechTts.speakMessage({
                                  messageId: msg.id,
                                  text: msg.content,
                                  language: msg.responseLanguage || responseLanguage,
                                });
                              }}
                              aria-pressed={webSpeechTts.speakingMessageId === msg.id}
                              aria-label={
                                webSpeechTts.speakingMessageId === msg.id
                                  ? t.readAloudStop
                                  : t.readAloud
                              }
                              title={
                                webSpeechTts.isSupported
                                  ? t.readAloudTitle
                                  : t.readAloudUnsupported
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl text-xs font-medium border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                                webSpeechTts.speakingMessageId === msg.id
                                  ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-white border-[#0D3B2E] dark:border-[#1D6852] shadow-xs'
                                  : 'bg-white dark:bg-[#142721] text-[#0D3B2E] dark:text-[#D5E6DE] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1D352D]'
                              }`}
                            >
                              {webSpeechTts.speakingMessageId === msg.id ? (
                                <>
                                  <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                                  <span>{t.stopListening}</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>{t.readAloud}</span>
                                </>
                              )}
                            </button>

                            {webSpeechTts.speakingMessageId === msg.id && (
                              <button
                                type="button"
                                onClick={webSpeechTts.togglePause}
                                aria-label={
                                  webSpeechTts.isPaused
                                    ? t.readAloudResume
                                    : t.readAloudPause
                                }
                                title={
                                  webSpeechTts.isPaused
                                    ? t.readAloudResume
                                    : t.readAloudPause
                                }
                                className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] px-2 py-1.5 rounded-xl bg-white dark:bg-[#142721] text-[#0D3B2E] dark:text-[#D5E6DE] border border-[#E2DACB] dark:border-[#243B32] hover:bg-[#F3EDE0] dark:hover:bg-[#1D352D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059]"
                              >
                                {webSpeechTts.isPaused ? (
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                ) : (
                                  <Pause className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>

                          <NativeVoiceRecorderButton
                            phraseText={msg.content}
                            variantId={msg.variantId || variantId}
                            uiLanguage={uiLanguage}
                            onSaved={onNativeVoiceSaved}
                            onError={setVoiceError}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              onOpenCorrectionModal(getPreviousUserPrompt(idx), msg.content)
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl text-xs font-medium text-[#7C5B16] dark:text-[#EED285] bg-[#F6EFE0] dark:bg-[#D4B059]/18 hover:bg-[#EFE2C6] dark:hover:bg-[#D4B059]/28 border border-[#D4B059]/30 transition-colors whitespace-nowrap"
                          >
                            <PenLine className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.correctOrValidate}</span>
                          </button>

                          {onRateMessage && (
                            <div
                              role="group"
                              aria-label={t.feedbackGroupAria}
                              className="inline-flex items-center gap-1"
                            >
                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                                onClick={() => onRateMessage(msg.id, 'up')}
                                aria-pressed={msg.feedback === 'up'}
                                aria-label={
                                  msg.feedback === 'up'
                                    ? t.feedbackRemoveAria
                                    : t.feedbackUpAria
                                }
                                title={
                                  msg.feedback === 'up'
                                    ? t.feedbackRemoveAria
                                    : t.feedbackUpAria
                                }
                                className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] px-2 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                                  msg.feedback === 'up'
                                    ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/60 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/45 dark:border-[#34D399]/50 shadow-xs'
                                    : 'bg-white dark:bg-[#142721] text-[#56655F] dark:text-[#9AB2A7] border-[#E2DACB] dark:border-[#243B32] hover:bg-[#ECFDF5] dark:hover:bg-[#064E3B]/35 hover:text-[#059669] dark:hover:text-[#6EE7B7]'
                                }`}
                              >
                                <ThumbsUp
                                  className={`w-3.5 h-3.5 ${
                                    msg.feedback === 'up' ? 'fill-current' : ''
                                  }`}
                                />
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                                onClick={() => onRateMessage(msg.id, 'down')}
                                aria-pressed={msg.feedback === 'down'}
                                aria-label={
                                  msg.feedback === 'down'
                                    ? t.feedbackRemoveAria
                                    : t.feedbackDownAria
                                }
                                title={
                                  msg.feedback === 'down'
                                    ? t.feedbackRemoveAria
                                    : t.feedbackDownAria
                                }
                                className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] px-2 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                                  msg.feedback === 'down'
                                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700/60 shadow-xs'
                                    : 'bg-white dark:bg-[#142721] text-[#56655F] dark:text-[#9AB2A7] border-[#E2DACB] dark:border-[#243B32] hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300'
                                }`}
                              >
                                <ThumbsDown
                                  className={`w-3.5 h-3.5 ${
                                    msg.feedback === 'down' ? 'fill-current' : ''
                                  }`}
                                />
                              </motion.button>
                            </div>
                          )}

                          {/* Discreet AI Response Report Button (Play Store AI-Generated Content compliance) */}
                          <button
                            type="button"
                            disabled={Boolean(reportedMessages[msg.id])}
                            onClick={() => {
                              setReportError('');
                              setReportingMsgId((prev) => (prev === msg.id ? null : msg.id));
                            }}
                            aria-expanded={reportingMsgId === msg.id}
                            aria-label={
                              uiLanguage === 'ff'
                                ? 'Siimtu ndee jaabawol IA'
                                : uiLanguage === 'en'
                                ? 'Report this AI response'
                                : 'Signaler cette réponse IA'
                            }
                            title={
                              uiLanguage === 'ff'
                                ? 'Siimtu loowdi ndi haanaani'
                                : uiLanguage === 'en'
                                ? 'Report inappropriate AI content'
                                : 'Signaler un contenu IA inapproprié'
                            }
                            className={`inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] rounded-xl text-[11px] font-medium border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                              reportedMessages[msg.id]
                                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/30 cursor-default'
                                : reportingMsgId === msg.id
                                ? 'bg-[#F6EFE0] dark:bg-[#D4B059]/20 text-[#7C5B16] dark:text-[#EED285] border-[#D4B059]/45'
                                : 'bg-transparent text-[#66756F] dark:text-[#9AB2A7] border-transparent hover:bg-white dark:hover:bg-[#142721] hover:border-[#E2DACB] dark:hover:border-[#243B32] hover:text-[#0D3B2E] dark:hover:text-[#EED285]'
                            }`}
                          >
                            {reportedMessages[msg.id] ? (
                              <>
                                <Check className="w-3 h-3 shrink-0" />
                                <span>
                                  {uiLanguage === 'ff'
                                    ? 'Siimtaama'
                                    : uiLanguage === 'en'
                                    ? 'Reported'
                                    : 'Signalé'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Flag className="w-3 h-3 shrink-0" />
                                <span>
                                  {uiLanguage === 'ff'
                                    ? 'Siimtu'
                                    : uiLanguage === 'en'
                                    ? 'Report'
                                    : 'Signaler'}
                                </span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Inline Real AI Content Report Form */}
                        {reportingMsgId === msg.id && !reportedMessages[msg.id] && (
                          <div
                            role="region"
                            aria-label="Signaler cette réponse IA"
                            className="mt-1.5 rounded-xl bg-white dark:bg-[#11221C] border border-[#D4B059]/45 dark:border-[#D4B059]/35 p-3 space-y-2.5 max-w-md shadow-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                                {uiLanguage === 'ff'
                                  ? 'Siimtu ndee jaabawol IA'
                                  : uiLanguage === 'en'
                                  ? 'Report this AI response'
                                  : 'Signaler cette réponse IA'}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setReportingMsgId(null);
                                  setReportError('');
                                }}
                                aria-label="Fermer"
                                className="p-1 rounded-lg text-[#56655F] dark:text-[#9AB2A7] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {reportReasons.map((r) => (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => setReportReason(r.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                                    reportReason === r.id
                                      ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] border-[#0D3B2E] dark:border-[#D4B059]'
                                      : 'bg-[#FAF7F0] dark:bg-[#162822] text-[#3D4C46] dark:text-[#C5D4CC] border-[#E2DACB] dark:border-[#243B32] hover:border-[#B8923A]'
                                  }`}
                                >
                                  {uiLanguage === 'ff'
                                    ? r.labelFf
                                    : uiLanguage === 'en'
                                    ? r.labelEn
                                    : r.labelFr}
                                </button>
                              ))}
                            </div>

                            <input
                              type="text"
                              value={reportDetails}
                              onChange={(e) => setReportDetails(e.target.value)}
                              maxLength={400}
                              placeholder={
                                uiLanguage === 'ff'
                                  ? 'Ɓeydu faamnu (so a yiɗii)…'
                                  : uiLanguage === 'en'
                                  ? 'Optional details…'
                                  : 'Précision facultative…'
                              }
                              className="w-full px-3 py-1.5 rounded-lg text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#E2DACB] dark:border-[#243B32] text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#66756F] dark:placeholder:text-[#9AB2A7] focus:outline-none focus:border-[#0D3B2E] dark:focus:border-[#D4B059]"
                            />

                            {reportError && (
                              <p className="text-[11px] text-red-700 dark:text-red-300">
                                {reportError}
                              </p>
                            )}

                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setReportingMsgId(null);
                                  setReportError('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#56655F] dark:text-[#9AB2A7] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]"
                              >
                                {uiLanguage === 'ff'
                                  ? 'Boppu'
                                  : uiLanguage === 'en'
                                  ? 'Cancel'
                                  : 'Annuler'}
                              </button>
                              <button
                                type="button"
                                disabled={reportSubmitting}
                                onClick={() =>
                                  void handleSubmitAiReport(msg, getPreviousUserPrompt(idx))
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] hover:bg-[#165341] dark:hover:bg-[#EED285] disabled:opacity-50 transition-colors"
                              >
                                {reportSubmitting && (
                                  <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                                )}
                                <span>
                                  {uiLanguage === 'ff'
                                    ? 'Neldu siimtugol'
                                    : uiLanguage === 'en'
                                    ? 'Send report'
                                    : 'Envoyer le signalement'}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#56655F] dark:text-[#9AB2A7]">
                            {msg.matchedCorpusCount && msg.matchedCorpusCount > 0 ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0" />
                                <span>{t.groundedWithCorpus(msg.matchedCorpusCount)}</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#D4B059] shrink-0" />
                                <span>{t.aiUnverifiedNote}</span>
                              </>
                            )}
                          </span>

                          {msg.feedback && (
                            <span
                              role="status"
                              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                                msg.feedback === 'up'
                                  ? 'text-[#059669] dark:text-[#6EE7B7]'
                                  : 'text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {msg.feedback === 'up' ? (
                                <span>{t.feedbackUpThankYou}</span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenCorrectionModal(
                                      getPreviousUserPrompt(idx),
                                      msg.content
                                    )
                                  }
                                  className="underline decoration-rose-400/70 hover:text-rose-800 dark:hover:text-rose-200 text-left"
                                >
                                  {t.feedbackDownThankYou}
                                </button>
                              )}
                            </span>
                          )}
                        </div>

                        {/* 2 to 3 Clickable Follow-Up Suggestion Bubbles under every completed reply */}
                        {!isQuotaExhausted && (
                          <div
                            aria-label={
                              uiLanguage === 'ff'
                                ? 'Eɓɓooje jaabawol'
                                : uiLanguage === 'en'
                                ? 'Quick follow-up suggestions'
                                : 'Suggestions pour rebondir'
                            }
                            className="flex flex-wrap items-center gap-1.5 pt-1"
                          >
                            {getChatFollowUpSuggestions({
                              assistantText: msg.content,
                              previousUserPrompt: getPreviousUserPrompt(idx),
                              uiLanguage,
                              responseLanguage: msg.responseLanguage || responseLanguage,
                              variantId: msg.variantId || variantId,
                            }).map((suggestion) => (
                              <button
                                key={suggestion.label}
                                type="button"
                                disabled={
                                  sending || isSingleMicBusy || continuousPhase !== 'off'
                                }
                                onClick={() => {
                                  onMarkAiActivity?.();
                                  void sendMessageWithHandsFree(suggestion.prompt);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold bg-[#F6EFE0] dark:bg-[#152A22] text-[#0D3B2E] dark:text-[#EED285] border border-[#D4B059]/45 hover:bg-[#0D3B2E] hover:text-[#FAF7F0] dark:hover:bg-[#D4B059] dark:hover:text-[#06261C] hover:border-[#0D3B2E] dark:hover:border-[#D4B059] transition-colors disabled:opacity-45 text-left"
                              >
                                <Sparkles className="w-3 h-3 text-[#B8923A] dark:text-[#EED285] shrink-0" />
                                <span>{suggestion.label}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}

              {sending && !isActivelyStreaming && (
                <motion.div
                  key="chat-sending-indicator"
                  layout="position"
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full overflow-hidden flex items-start"
                >
                  <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] px-4 py-2.5 text-sm text-[#0D3B2E] dark:text-[#EED285] shadow-xs">
                    <Loader2 className="w-4 h-4 animate-spin text-[#B8923A] dark:text-[#EED285]" />
                    <span>{t.sending}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom-Pinned Composer — always immediately visible */}
      <div className="shrink-0 px-3 sm:px-6 pt-2 pb-3 sm:pb-4 border-t border-[#E7E1D4]/90 dark:border-[#1E332A] bg-[#FAF7F0] dark:bg-[#0B1713] transition-colors">
        <div className="max-w-3xl mx-auto space-y-2">
          {/* Error & Permission diagnostic alerts */}
          {(errorMsg || voiceError) && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-900 dark:text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="leading-relaxed">{errorMsg || voiceError}</span>
              <div className="flex items-center flex-wrap gap-3 shrink-0">
                {voiceError &&
                  (micPerm === 'iframe_blocked' || isInEmbeddedIframe()) &&
                  typeof window !== 'undefined' && (
                    <a
                      href={window.location.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0D3B2E] dark:text-[#6EE7B7] underline whitespace-nowrap"
                    >
                      {t.micOpenInNewTab}
                    </a>
                  )}
                {voiceError && (
                  <button
                    type="button"
                    onClick={handleTestMicPermission}
                    className="font-semibold text-[#0D3B2E] dark:text-[#6EE7B7] underline whitespace-nowrap"
                  >
                    {t.micRetryBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClearError();
                    setVoiceError('');
                    setMicStatus('ready');
                  }}
                  className="font-semibold underline shrink-0"
                >
                  OK
                </button>
              </div>
            </div>
          )}

          {/* Synchronized Live Caption Panel for Deaf & Hard-of-Hearing Users during Voice Conversation */}
          <AnimatePresence initial={false}>
            {liveCaption && continuousPhase !== 'off' && (
              <motion.div
                key="voice-synchronized-captions"
                initial={{ opacity: 0, y: 6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: 4, height: 0 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-[#D4B059]/50 bg-[#06261C] text-[#FAF5EA] px-3.5 py-2.5 space-y-1 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#EED285]">
                    <span>
                      {liveCaption.speaker === 'user'
                        ? uiLanguage === 'ff'
                          ? 'Ko kaalɗaa (binndi e sahaa gooto)'
                          : uiLanguage === 'en'
                          ? 'You said (live captions)'
                          : 'Vous avez dit (sous-titres en direct)'
                        : uiLanguage === 'ff'
                        ? 'Pulaagu ina haala (binndi e sahaa gooto)'
                        : uiLanguage === 'en'
                        ? 'Pulaagu speaking (synchronized captions)'
                        : 'Pulaagu répond à voix haute (texte synchronisé)'}
                    </span>
                    {continuousLoopEnabled && (
                      <span className="text-[10px] uppercase tracking-wider text-[#A7F3D0]">
                        {uiLanguage === 'ff' ? 'Jokkindirgol' : 'Continu'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#FAF5EA] line-clamp-3">
                    {liveCaption.text}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live Voice Waveform Banner (only while recording/transcribing) */}
          <AnimatePresence initial={false}>
            {(singleMicPhase !== 'idle' ||
              continuousPhase === 'listening' ||
              continuousPhase === 'transcribing') && (
              <motion.div
                key="live-voice-waveform-panel"
                initial={{ opacity: 0, y: 6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: 4, height: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <VoiceActiveWaveBanner
                  phase={
                    singleMicPhase !== 'idle'
                      ? singleMicPhase
                      : continuousPhase === 'transcribing'
                      ? 'transcribing'
                      : 'listening'
                  }
                  level={singleMicPhase !== 'idle' ? singleMicLevel : liveLevel}
                  bands={singleMicPhase !== 'idle' ? singleMicBands : continuousBands}
                  capturedBytes={singleMicPhase !== 'idle' ? singleMicBytes : liveBytes}
                  uiLanguage={uiLanguage}
                  modeLabel={
                    continuousPhase === 'listening'
                      ? t.continuousListening
                      : continuousPhase === 'transcribing'
                      ? t.continuousTranscribing
                      : undefined
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live Web Speech Dictation Banner (only while listening) */}
          <AnimatePresence initial={false}>
            {webSpeech.isListening && (
              <motion.div
                key="web-speech-live-banner"
                initial={{ opacity: 0, y: 6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: 4, height: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-[#0D3B2E]/25 dark:border-[#D4B059]/30 bg-white dark:bg-[#11221C] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5 shadow-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="relative w-8 h-8 rounded-lg bg-[#0D3B2E] dark:bg-[#1D6852] text-[#EED285] flex items-center justify-center shrink-0">
                      <span
                        className="absolute inset-0 rounded-lg bg-[#D4B059]/35 animate-ping"
                        aria-hidden="true"
                      />
                      <AudioLines className="w-4 h-4 relative z-10" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285] truncate">
                        {t.webSpeechListening(webSpeech.activeLocale)}
                      </div>
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] truncate">
                        {webSpeech.interimTranscript ? (
                          <span className="italic text-[#0D3B2E] dark:text-[#A7F3D0]">
                            « {webSpeech.interimTranscript} »
                          </span>
                        ) : dictationLanguage === 'fr' ? (
                          t.webSpeechSpeakNowFr
                        ) : (
                          t.webSpeechSpeakNow
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <VoiceWaveformBars
                      bands={[]}
                      level={webSpeech.isSpeechDetected ? 68 : 22}
                      active={true}
                      theme="light"
                      barCount={10}
                      heightClass="h-5"
                    />
                    <button
                      type="button"
                      onClick={handleToggleWebSpeech}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>{t.webSpeechStop}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hands-Free Mode Indicator (only when active) */}
          {handsFreeMode && continuousPhase === 'off' && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-2.5 rounded-xl border border-[#0D3B2E]/20 dark:border-[#34D399]/30 bg-white/90 dark:bg-[#132620] px-3 py-1.5 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0 text-[#0D3B2E] dark:text-[#6EE7B7]">
                {handsFreePendingMic ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#9A7426] dark:text-[#EED285]" />
                ) : (
                  <Mic className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="font-medium truncate">
                  {handsFreePendingMic ? t.handsFreeResumingMic : t.handsFreeActiveLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  cancelPendingHandsFreeMic();
                  setHandsFreeMode(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#FAF7F0] dark:bg-[#0D1A16] border border-[#E2DACB] dark:border-[#2C4D41] text-[11px] font-semibold text-[#3D4C46] dark:text-[#B4C8BF] hover:text-[#0D3B2E] dark:hover:text-white transition-colors min-h-[28px] shrink-0"
              >
                {t.handsFreeDisableBtn}
              </button>
            </div>
          )}

          {transcriptNotice && !isSingleMicBusy && (
            <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] px-1 flex items-center justify-between gap-2">
              <span className="truncate">{transcriptNotice}</span>
              <button
                type="button"
                onClick={() => setTranscriptNotice('')}
                className="text-[#0D3B2E] dark:text-[#EED285] font-semibold underline shrink-0"
              >
                OK
              </button>
            </div>
          )}

          {/* Discreet, collapsible Pulaar Virtual Keyboard (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) */}
          <AnimatePresence initial={false}>
            {keyboardOpen && (
              <motion.div
                key="collapsible-pulaar-keyboard"
                initial={{ opacity: 0, y: 8, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: 6, height: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <PulaarVirtualKeyboard
                  uiLanguage={uiLanguage}
                  onInsert={insertChar}
                  onBackspace={handleVirtualBackspace}
                  disabled={continuousPhase !== 'off'}
                  isOpen={true}
                  onToggleOpen={(open) => setKeyboardOpen(open)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Discreet low-time AI quota notice (shown ONLY when <= 60s remain; no ticking header timer) */}
          {!isQuotaExhausted &&
            aiQuota &&
            !aiQuota.isPremium &&
            aiQuota.remainingSeconds !== null &&
            aiQuota.remainingSeconds > 0 &&
            aiQuota.remainingSeconds <= 60 && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-[#D4B059]/45 bg-[#FAF5EA] dark:bg-[#13241E] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0D3B2E] dark:text-[#EED285]"
              >
                <span>
                  {uiLanguage === 'ff'
                    ? 'Ina heddii ko famɗi hojom gooto e waktu IA mo alaa njoɓdi hannde. Ganndal, Musiyum, Limtoore e Naamne ina ngoodi sahaa kala.'
                    : uiLanguage === 'en'
                    ? 'Less than 1 minute of daily free AI time remains today. Encyclopedia, Museum, Calculator and Quizzes stay freely accessible.'
                    : 'Il reste moins d’une minute de temps IA gratuit aujourd’hui. Les espaces Savoirs & Monde, Musée, Calculatrice et Quiz restent accessibles librement.'}
                </span>
                {onOpenSubscriptions && (
                  <button
                    type="button"
                    onClick={onOpenSubscriptions}
                    className="font-semibold underline underline-offset-2 text-[#9A7426] dark:text-[#EED285] shrink-0"
                  >
                    Pulaar Premium
                  </button>
                )}
              </div>
            )}

          {/* Daily Free AI Quota Exhausted Notice (never auto-triggers payment) */}
          {isQuotaExhausted && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-[#D4B059]/55 bg-[#F6EFE0] dark:bg-[#142620] px-4 py-3.5 shadow-xs space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059]/20 text-[#EED285] flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs sm:text-sm font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                    {(() => {
                      const totalSec = Math.max(30, aiQuota?.limitSeconds ?? 300);
                      const mins = Math.floor(totalSec / 60);
                      const secs = totalSec % 60;
                      if (uiLanguage === 'ff') {
                        const ffDur =
                          mins === 0
                            ? `Leƴƴi ${secs}`
                            : secs === 0
                            ? `Hojomaaji ${mins}`
                            : `Hojomaaji ${mins} e leƴƴi ${secs}`;
                        return `${ffDur} maa ɗi alaa njoɓdi e ñalawma timmii`;
                      }
                      if (uiLanguage === 'en') {
                        const enDur =
                          mins === 0
                            ? `${secs}-second`
                            : secs === 0
                            ? `${mins}-minute`
                            : `${mins}m ${secs}s`;
                        return `Your ${enDur} daily free AI access has ended`;
                      }
                      const frDur =
                        mins === 0
                          ? `${secs} secondes`
                          : secs === 0
                          ? mins === 1
                            ? '1 minute'
                            : `${mins} minutes`
                          : `${mins} min ${secs.toString().padStart(2, '0')} s`;
                      return mins === 1 && secs === 0
                        ? `Votre ${frDur} gratuite quotidienne est épuisée`
                        : `Vos ${frDur} gratuites quotidiennes sont épuisées`;
                    })()}
                  </div>
                  <p className="text-xs text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed">
                    {uiLanguage === 'ff'
                      ? 'Naat e Accès Intégral Illimité (29,90 € / lewru) ngam huutoraade IA tawa alaa keerol, walla artu jaŋngo hakkunde jamma.'
                      : uiLanguage === 'en'
                      ? 'Activate Unlimited Full Access (€29.90 / month) for unlimited AI access, or come back tomorrow at midnight (local time).'
                      : 'Activez l’Accès Intégral Illimité (29,90 € / mois) pour profiter de l’assistant IA sans limite, ou revenez demain à minuit (heure locale). Les cartes vitales d’accessibilité et les paramètres restent gratuits à vie.'}
                  </p>
                </div>
              </div>
              {onOpenSubscriptions && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={onOpenSubscriptions}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] hover:bg-[#165341] dark:hover:bg-[#EED285] text-xs font-semibold min-h-[38px] transition-colors"
                  >
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {uiLanguage === 'ff'
                        ? 'Yiytu Accès Intégral Illimité · 29,90 €'
                        : uiLanguage === 'en'
                        ? 'Explore Unlimited Full Access · €29.90'
                        : 'Découvrir l’Accès Intégral Illimité · 29,90 €'}
                    </span>
                  </button>
                  <span className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                    {uiLanguage === 'ff'
                      ? 'Hesɗitinde ñalnde kala hakkunde jamma'
                      : uiLanguage === 'en'
                      ? 'Resets automatically at midnight'
                      : 'Réinitialisation automatique à minuit'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Modern Unified Composer Dock — full width for writing + clean bottom controls */}
          <form
            onSubmit={(e) => {
              if (isQuotaExhausted) {
                e.preventDefault();
                return;
              }
              onMarkAiActivity?.();
              handleSubmit(e);
            }}
          >
            <div
              className={`rounded-2xl border bg-white dark:bg-[#11221C] shadow-[0_2px_12px_rgba(6,38,28,0.06)] transition-all ${
                webSpeech.isListening
                  ? 'border-[#0D3B2E] dark:border-[#D4B059] ring-2 ring-[#0D3B2E]/20 dark:ring-[#D4B059]/25'
                  : 'border-[#DCD4C3] dark:border-[#263F35] focus-within:border-[#0D3B2E] dark:focus-within:border-[#D4B059] focus-within:ring-2 focus-within:ring-[#0D3B2E]/15 dark:focus-within:ring-[#D4B059]/20'
              }`}
            >
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  onMarkAiActivity?.();
                  updateInputWithDictationSync(e.target.value);
                }}
                onKeyDown={handleKeyDown}
                disabled={continuousPhase !== 'off' || isQuotaExhausted}
                placeholder={
                  isQuotaExhausted
                    ? uiLanguage === 'ff'
                      ? 'Hojomaaji 20 maa timmii hannde — artu jaŋngo walla suɓo Accès Intégral…'
                      : 'Vos 20 minutes gratuites sont épuisées — revenez demain à minuit ou activez l’Accès Intégral…'
                    : webSpeech.isListening
                    ? dictationLanguage === 'fr'
                      ? t.webSpeechSpeakNowFr
                      : t.webSpeechSpeakNow
                    : t.chatPlaceholder
                }
                className="pulaar-glyph w-full block resize-none bg-transparent text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#66756F] dark:placeholder:text-[#9EB3A9] px-4 pt-3 pb-1.5 text-[15px] leading-relaxed min-h-[46px] max-h-32 focus:outline-none disabled:opacity-60"
              />

              <PulaarQuickLetters targetRef={textareaRef} className="px-3 pb-1.5 flex-wrap" />

              {/* Bottom toolbar inside the composer dock — Central Fluid Mic + Continuous Voice + Multilingual Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 pt-1.5 border-t border-[#EFE9DC]/70 dark:border-[#1E332A]/70">
                {/* Left utilities: Dictation language, Live Web Speech, Pulaar Keyboard */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <MicRecorderButton
                    variantId={variantId}
                    dictationLanguage={dictationLanguage}
                    uiLanguage={uiLanguage}
                    onTranscript={(text, meta) => {
                      setInput((prev) => (prev ? `${prev.trim()} ${text}` : text));
                      setTranscriptNotice(
                        meta?.honestyNote ||
                          (dictationLanguage === 'ff' ? t.micTranscriptExperimental : '')
                      );
                    }}
                    onError={setVoiceError}
                    onPermissionChange={setMicPerm}
                    onRecordingStateChange={setIsSingleMicBusy}
                    onMicStatusChange={setMicStatus}
                    onBytesReceivedChange={setSingleMicBytes}
                    onAudioLevelChange={handleSingleMicAudioLevel}
                    onVoicePhaseChange={setSingleMicPhase}
                    disabled={sending || continuousPhase !== 'off' || webSpeech.isListening || isQuotaExhausted}
                    billingToken={billingToken}
                  />
                  {onOpenVision && (
                    <button
                      type="button"
                      onClick={onOpenVision}
                      disabled={isQuotaExhausted}
                      title={
                        uiLanguage === 'ff'
                          ? 'Neldu natal walla uddit kameraa'
                          : uiLanguage === 'en'
                          ? 'Analyze a photo or open camera'
                          : 'Envoyer une photo ou ouvrir la caméra'
                      }
                      aria-label={
                        uiLanguage === 'ff'
                          ? 'Neldu natal walla uddit kameraa'
                          : uiLanguage === 'en'
                          ? 'Analyze a photo or open camera'
                          : 'Envoyer une photo ou ouvrir la caméra'
                      }
                      className="w-10 h-10 rounded-xl bg-[#FAF7F0] dark:bg-[#172B24] hover:bg-[#EFE5D1] dark:hover:bg-[#1F3A31] border border-[#E2DACB] dark:border-[#264137] text-[#0D3B2E] dark:text-[#EED285] flex items-center justify-center shrink-0 transition-colors disabled:opacity-45"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  )}

                  {/* Live Browser Dictation toggle */}
                  <button
                    type="button"
                    onClick={handleToggleWebSpeech}
                    disabled={sending || isSingleMicBusy || continuousPhase !== 'off' || isQuotaExhausted}
                    aria-pressed={webSpeech.isListening}
                    aria-label={
                      webSpeech.isListening
                        ? t.webSpeechStop
                        : webSpeech.isSupported
                        ? dictationLanguage === 'fr'
                          ? t.webSpeechTitleFr
                          : t.webSpeechTitle
                        : t.webSpeechUnsupported
                    }
                    title={
                      webSpeech.isListening
                        ? t.webSpeechStop
                        : webSpeech.isSupported
                        ? `${
                            dictationLanguage === 'fr'
                              ? t.webSpeechTitleFr
                              : t.webSpeechTitle
                          } (${webSpeech.activeLocale})`
                        : t.webSpeechUnsupported
                    }
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                      webSpeech.isListening
                        ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                        : webSpeech.isSupported
                        ? 'bg-[#FAF7F0] dark:bg-[#172B24] text-[#0D3B2E] dark:text-[#EED285] border-[#E2DACB] dark:border-[#284237] hover:bg-[#EFE9DC] dark:hover:bg-[#1F382F]'
                        : 'bg-transparent text-[#66756F] dark:text-[#9EB3A9] border-transparent opacity-75 hover:bg-[#FAF7F0] dark:hover:bg-[#172B24]'
                    } disabled:opacity-40`}
                  >
                    {webSpeech.isListening ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span className="hidden sm:inline">{t.webSpeechStop}</span>
                      </>
                    ) : (
                      <>
                        <AudioLines className="w-4 h-4 shrink-0" />
                        <span className="text-[11px] font-bold uppercase tracking-wider">
                          {dictationLanguage === 'auto'
                            ? 'AUTO'
                            : dictationLanguage.toUpperCase()}
                        </span>
                      </>
                    )}
                  </button>

                  {/* Discreet Collapsible Pulaar Keyboard toggle (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) */}
                  <button
                    type="button"
                    disabled={continuousPhase !== 'off' || isQuotaExhausted}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setKeyboardOpen((prev) => !prev)}
                    aria-expanded={keyboardOpen}
                    aria-label={`${chatChrome.keyboardBtn} (ɓ, ɗ, ŋ, ɲ, ñ, ƴ)`}
                    title={`${chatChrome.keyboardBtn} (ɓ, ɗ, ŋ, ɲ, ñ, ƴ)`}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                      keyboardOpen
                        ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] border-[#0D3B2E] dark:border-[#D4B059]'
                        : 'bg-[#FAF7F0] dark:bg-[#172B24] text-[#0D3B2E] dark:text-[#D5E6DE] border-[#E2DACB] dark:border-[#284237] hover:bg-[#EFE9DC] dark:hover:bg-[#1F382F]'
                    } disabled:opacity-40`}
                  >
                    <Keyboard className="w-4 h-4 shrink-0" />
                    <span className="font-bold tracking-wide">
                      {chatChrome.keyboardShort}
                    </span>
                  </button>
                </div>

                {/* Central Prominent Fluid Mic + Direct Continuous Voice Mode Toggle */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCentralMicTap()}
                    disabled={isSingleMicBusy || (sending && continuousPhase === 'off') || isQuotaExhausted}
                    aria-pressed={continuousPhase !== 'off'}
                    aria-label={
                      continuousPhase === 'listening'
                        ? t.continuousSendNow
                        : continuousPhase !== 'off'
                        ? t.continuousModeStop
                        : uiLanguage === 'ff'
                        ? 'Haal e mikoro (jaabawol daande)'
                        : uiLanguage === 'en'
                        ? 'Speak now (voice reply)'
                        : 'Parler au micro (réponse écrite et vocale)'
                    }
                    title={
                      continuousPhase === 'listening'
                        ? t.continuousSendNow
                        : uiLanguage === 'ff'
                        ? 'Haal e ɗemngal maa walla caltal maa'
                        : uiLanguage === 'en'
                        ? 'Speak in your language or dialect'
                        : 'Parler dans votre langue ou dialecte'
                    }
                    className={`relative inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-2xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B059] ${
                      continuousPhase === 'listening'
                        ? 'bg-red-600 text-white hover:bg-red-700 ring-2 ring-red-400/50'
                        : continuousPhase !== 'off'
                        ? 'bg-[#06261C] text-[#EED285] border border-[#D4B059]/60 hover:bg-[#0D3B2E]'
                        : 'bg-gradient-to-r from-[#0D3B2E] to-[#13503E] text-[#FAF7F0] border border-[#D4B059]/60 hover:brightness-110'
                    } disabled:opacity-40`}
                  >
                    {continuousPhase === 'listening' && (
                      <span
                        className="absolute inset-0 rounded-2xl bg-red-400/25 animate-ping pointer-events-none"
                        aria-hidden="true"
                      />
                    )}
                    {continuousPhase === 'listening' ? (
                      <>
                        <Mic className="w-4 h-4 relative z-10 shrink-0" />
                        <span className="relative z-10">
                          {uiLanguage === 'ff' ? 'Neldu jooni' : uiLanguage === 'en' ? 'Send now' : 'Envoyer'}
                        </span>
                      </>
                    ) : continuousPhase === 'transcribing' || continuousPhase === 'thinking' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#EED285] shrink-0" />
                        <span>
                          {continuousPhase === 'transcribing'
                            ? uiLanguage === 'ff'
                              ? 'Winndude…'
                              : 'Transcription…'
                            : uiLanguage === 'ff'
                            ? 'Jaabaade…'
                            : 'Réponse…'}
                        </span>
                      </>
                    ) : continuousPhase === 'speaking' ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current text-[#EED285] shrink-0" />
                        <span>
                          {uiLanguage === 'ff' ? 'Dartin daande' : uiLanguage === 'en' ? 'Stop voice' : 'Arrêter'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 text-[#EED285] shrink-0" />
                        <span>
                          {uiLanguage === 'ff'
                            ? 'Haal'
                            : uiLanguage === 'en'
                            ? 'Speak'
                            : 'Parler'}
                        </span>
                      </>
                    )}
                  </button>

                  {/* 1-tap Continuous Voice Loop Toggle directly in composer */}
                  <button
                    type="button"
                    onClick={() => void toggleContinuousMode()}
                    disabled={isSingleMicBusy || (sending && continuousPhase === 'off') || isQuotaExhausted}
                    aria-pressed={continuousPhase !== 'off' && continuousLoopEnabled}
                    title={
                      continuousPhase !== 'off' && continuousLoopEnabled
                        ? t.continuousModeStop
                        : t.continuousModeStart
                    }
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059] ${
                      continuousPhase !== 'off' && continuousLoopEnabled
                        ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                        : 'bg-[#F6EFE0] dark:bg-[#172B24] text-[#7C5B16] dark:text-[#EED285] border-[#D4B059]/45 hover:bg-[#EFE2C6] dark:hover:bg-[#1F382F]'
                    } disabled:opacity-40`}
                  >
                    {continuousPhase !== 'off' && continuousLoopEnabled ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span className="hidden sm:inline">
                          {uiLanguage === 'ff' ? 'Dartin' : uiLanguage === 'en' ? 'Stop' : 'Arrêter continu'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Headphones className="w-4 h-4 shrink-0" />
                        <span className="hidden sm:inline">
                          {uiLanguage === 'ff'
                            ? 'Jeewtal jokkindirngal'
                            : uiLanguage === 'en'
                            ? 'Continuous'
                            : 'Vocal continu'}
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {/* Primary Send / Stop Streaming button */}
                {sending && onStopStreaming ? (
                  <button
                    type="button"
                    onClick={onStopStreaming}
                    aria-label={
                      uiLanguage === 'ff'
                        ? 'Dartin jaabawol'
                        : uiLanguage === 'en'
                        ? 'Stop generating'
                        : 'Arrêter la réponse'
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 sm:px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span className="hidden sm:inline">
                      {uiLanguage === 'ff' ? 'Dartin' : uiLanguage === 'en' ? 'Stop' : 'Arrêter'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={
                      !input.trim() || sending || isSingleMicBusy || continuousPhase !== 'off' || isQuotaExhausted
                    }
                    aria-label={t.send}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 sm:px-4 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] text-sm font-semibold hover:bg-[#165341] dark:hover:bg-[#EED285] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2E] dark:focus-visible:ring-[#D4B059]"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span className="hidden sm:inline">{t.send}</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      <PulaarWordPopover
        selection={wordSelection}
        matches={wordLookupMatches}
        variantId={variantId}
        uiLanguage={uiLanguage}
        onClose={() => setWordSelection(null)}
        onProposeContribution={(word) => onOpenCorrectionModal('', word)}
      />
    </div>
  );
};
