// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  AudioLines,
  Bell,
  BellOff,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Contrast,
  CreditCard,
  Database,
  Download,
  FileJson,
  Globe,
  HelpCircle,
  Loader2,
  MessageSquare,
  Mic,
  Monitor,
  Moon,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Type,
  User,
  Vibrate,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import { useTheme, type FontScale } from '../context/ThemeContext';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import { UI_STRINGS } from '../data/i18n';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { getVoicePresetById, TTS_VOICE_PRESETS } from '../data/voiceProfiles';
import { formatRemainingTime } from '../hooks/useAiQuota';
import { exportConversationsAsJson } from '../lib/conversationExport';
import { acquireMicStream, formatMicError } from './VoiceControls';
import { VoiceWaveformBars } from './VoiceWaveform';
import { CreatorSignatureCard } from './CreatorSignatureCard';
import { playCompletionChime } from '../lib/completionChime';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';
import type {
  ActiveTab,
  AiQuotaStatus,
  Conversation,
  PulaarVariantId,
  ResponseLanguage,
  TtsVoicePreset,
  TtsVoicePresetId,
  UILanguage,
} from '../types/pulaar';

interface UserSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLanguage: UILanguage;
  onChangeUiLanguage: (lang: UILanguage) => void;
  responseLanguage: ResponseLanguage;
  onChangeResponseLanguage: (lang: ResponseLanguage) => void;
  variantId: PulaarVariantId;
  conversations?: Conversation[];
  activeConversationId?: string;
  billingToken?: string | null;
  aiQuota?: AiQuotaStatus | null;
  onOpenVoiceFaq?: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
  onOpenOwnerAdmin?: () => void;
}

interface EmbeddedFaqItem {
  id: string;
  icon: React.ReactNode;
  questionFr: string;
  questionFf: string;
  answerFr: string;
  answerFf: string;
  tipFr: string;
  tipFf: string;
}

const SETTINGS_VOICE_FAQ_ITEMS: EmbeddedFaqItem[] = [
  {
    id: 'noise-reduction',
    icon: <VolumeX className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Réduction du bruit ambiant',
    questionFf: 'Ustude dille nokku',
    answerFr:
      'Installez-vous dans un lieu calme, loin de la radio, de la télévision, du vent ou de la circulation. En extérieur ou dans un espace animé, branchez des écouteurs avec micro intégré pour isoler votre voix.',
    answerFf:
      'Jooɗo e nokku deeƴɗo, woɗɗii rajo, tele, henndu walla dille laawol. So a woni ko yaasi, huutoro heɗorɗe jogiiɗe mikroo ngam laaɓtinde daande maa.',
    tipFr: 'Astuce : évitez de parler face au vent ou en marchant près d’une route.',
    tipFf: 'Wasiya : woto haal tawa aɗa hucciti e henndu tiiɗndu.',
  },
  {
    id: 'pronunciation-clarity',
    icon: <Waves className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Clarté de prononciation en Pulaar',
    questionFf: 'Laaɓal haala e harfeeje Pulaar',
    answerFr:
      'Adoptez un débit posé et naturel sans chuchoter ni crier. Marquez distinctement les voyelles longues doublées (aa, ee, ii, oo, uu) ainsi que les consonnes propres au Pulaar (ɓ, ɗ, ƴ, ŋ, ñ), avec une courte pause entre les phrases.',
    answerFf:
      'Haal e deeƴre e yaawre fotnde — woto guuma, woto wullu. Laaɓtin harfeeje juutɗe (aa, ee, ii, oo, uu) e harfeeje Pulaar keertiiɗe (ɓ, ɗ, ƴ, ŋ, ñ), fooftu seeɗa hakkunde konnguɗi.',
    tipFr: 'Exemple : bien allonger « aa » dans « jaaraama » améliore nettement la transcription.',
    tipFf: 'Yeru : juutnude « aa » e « jaaraama » ina ɓeyda laaɓal winndugol ngol.',
  },
  {
    id: 'mic-placement',
    icon: <Mic className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Distance et placement du micro',
    questionFf: 'Woɗɗude e nokku mikroo',
    answerFr:
      'Tenez le téléphone à 15–20 cm de votre bouche (environ la largeur d’une main ouverte), légèrement décalé du souffle direct, sans obstruer la grille du micro avec la main.',
    answerFf:
      'Jog telefon oo ko ina tolnoo e 15–20 cm e hunuko maa (yaajeende newre udditiinde), woto suuɗ nokku mikroo oo e junngo maa.',
    tipFr: 'Testez votre niveau sonore ci-dessous avant une longue session vocale.',
    tipFf: 'Ƴeewto tolno daande maa les ɗoo ko adii yeewtere juutnde.',
  },
  {
    id: 'variant-check',
    icon: <Globe className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Variante régionale & lettres spéciales',
    questionFf: 'Calɗi Pulaar & harfeeje keertiiɗe',
    answerFr:
      'Sélectionnez votre variante (Fuuta Tooro, Fouta-Djalon, Maasina, Niger…) en haut de la discussion avant de dicter. La transcription Pulaar restant expérimentale, vérifiez les lettres ɓ, ɗ, ƴ, ŋ, ñ avant d’envoyer.',
    answerFf:
      'Suɓo calɗi maa (Fuuta Tooro, Fuuta Jaloo, Maasina…) to dow yeewtere ndee ko adii haalde. Ƴeewto harfeeje ɓ, ɗ, ƴ, ŋ, ñ caggal winndugol ngol.',
    tipFr: 'Astuce : comparez votre prononciation avec les voix natives validées du Corpus.',
    tipFf: 'Wasiya : yerondir haala maa e daaɗe haalooɓe tabitinaaɗe e korpus.',
  },
];

const PRESET_ICONS: Record<TtsVoicePresetId, React.ReactNode> = {
  homme: <User className="w-5 h-5" />,
};

export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  isOpen,
  onClose,
  uiLanguage,
  onChangeUiLanguage,
  responseLanguage,
  onChangeResponseLanguage,
  variantId,
  conversations = [],
  activeConversationId,
  billingToken,
  aiQuota = null,
  onOpenVoiceFaq,
  onNavigateTab,
  onOpenOwnerAdmin,
}) => {
  const {
    voicePreset,
    applyVoicePreset,
    handsFreeMode,
    toggleHandsFreeMode,
    completionChimeEnabled,
    toggleCompletionChime,
    speechRate,
    setSpeechRate,
    speechVolume,
    setSpeechVolume,
  } = useVoiceProfile();
  const {
    theme,
    isDark,
    setTheme,
    calmReading,
    toggleCalmReading,
    fontScale,
    setFontScale,
    highContrast,
    toggleHighContrast,
    reducedMotion,
    toggleReducedMotion,
    hapticsEnabled,
    toggleHaptics,
    triggerHaptic,
  } = useTheme();
  const t = UI_STRINGS[uiLanguage];

  const [draftPreset, setDraftPreset] = useState<TtsVoicePresetId>(voicePreset);
  const [restoreStatus, setRestoreStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [restoreMessage, setRestoreMessage] = useState('');
  const [previewLang, setPreviewLang] = useState<ResponseLanguage>('ff');
  const [previewState, setPreviewState] = useState<{
    presetId: TtsVoicePresetId | null;
    status: 'idle' | 'loading' | 'playing';
  }>({ presetId: null, status: 'idle' });
  const [previewError, setPreviewError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [jsonExportStatus, setJsonExportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Embedded FAQ Vocale accordion + live inline microphone test state
  const [openFaqId, setOpenFaqId] = useState<string>(SETTINGS_VOICE_FAQ_ITEMS[0].id);
  const [micTestActive, setMicTestActive] = useState(false);
  const [micTestLevel, setMicTestLevel] = useState(0);
  const [micTestBands, setMicTestBands] = useState<number[]>([]);
  const [micTestError, setMicTestError] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewCacheRef = useRef<Record<string, string>>({});
  const micTestStreamRef = useRef<MediaStream | null>(null);
  const micTestCtxRef = useRef<AudioContext | null>(null);
  const micTestRafRef = useRef<number | null>(null);

  const stopMicTest = useCallback(() => {
    if (micTestRafRef.current !== null) {
      cancelAnimationFrame(micTestRafRef.current);
      micTestRafRef.current = null;
    }
    if (micTestCtxRef.current) {
      micTestCtxRef.current.close().catch(() => undefined);
      micTestCtxRef.current = null;
    }
    if (micTestStreamRef.current) {
      micTestStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micTestStreamRef.current = null;
    }
    setMicTestActive(false);
    setMicTestLevel(0);
    setMicTestBands([]);
  }, []);

  const stopPreview = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPreviewState({ presetId: null, status: 'idle' });
  }, []);

  const stopAllAudio = useCallback(() => {
    stopPreview();
    stopMicTest();
  }, [stopPreview, stopMicTest]);

  const handleRestorePurchases = async () => {
    setRestoreStatus('loading');
    setRestoreMessage('');
    try {
      const resp = await fetch('/api/billing/subscription', {
        headers: {
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
          ...getOwnerAdminHeaders(),
        },
      });
      if (resp.ok) {
        const data = await resp.json();
        const plan = data?.subscription?.planId;
        setRestoreMessage(
          plan && plan !== 'free'
            ? isFf
              ? 'Abonee maa tabitinaama kadi e ndee kaɓirgal !'
              : 'Vos achats et votre abonnement actif ont bien été restaurés sur cet appareil.'
            : isFf
            ? 'Ƴeewndo gasii : alaa abonee mo yoɓaa tawaa. Accès Découverte (20 min/ñalawma) ina huɓɓi.'
            : 'Vérification terminée : aucun abonnement payant antérieur détecté. Votre accès Découverte gratuit (20 min / jour) reste actif.'
        );
      } else {
        setRestoreMessage(
          isFf
            ? 'Ƴeewndo gasii : naat e konte maa App Store walla Google Play ngam tabitinde.'
            : 'Vérification effectuée : connectez votre compte Apple App Store ou Google Play pour synchroniser un abonnement existant.'
        );
      }
      setRestoreStatus('done');
    } catch {
      setRestoreMessage(
        isFf
          ? 'Waawaaka jokkondirde jooni. Ƴeewto jokkondiral maa enternet.'
          : 'Impossible de vérifier vos achats pour le moment. Vérifiez votre connexion internet.'
      );
      setRestoreStatus('done');
    }
  };

  // Sync draft selection with saved context whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setDraftPreset(voicePreset);
      setPreviewError('');
      setMicTestError('');
      setSavedNotice('');
      setJsonExportStatus(null);
      setRestoreStatus('idle');
      setRestoreMessage('');
    } else {
      stopAllAudio();
    }
  }, [isOpen, voicePreset, stopAllAudio]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAllAudio();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, stopAllAudio]);

  const handleToggleMicTest = async () => {
    setMicTestError('');
    if (micTestActive) {
      stopMicTest();
      return;
    }
    stopPreview();

    try {
      const stream = await acquireMicStream();
      micTestStreamRef.current = stream;
      setMicTestActive(true);

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => undefined);
        }
        micTestCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        src.connect(analyser);
        const freqData = new Uint8Array(analyser.frequencyBinCount);
        let lastTs = 0;

        const tick = () => {
          analyser.getByteFrequencyData(freqData);
          const now = performance.now();
          if (now - lastTs >= 36) {
            lastTs = now;
            let sum = 0;
            for (let i = 0; i < freqData.length; i += 1) sum += freqData[i];
            const level = Math.min(100, Math.round((sum / freqData.length) * 1.9));
            const bands: number[] = [];
            for (let b = 0; b < 16; b += 1) {
              const start = 1 + b * 3;
              const avg =
                ((freqData[start] ?? 0) +
                  (freqData[start + 1] ?? 0) +
                  (freqData[start + 2] ?? 0)) /
                (3 * 255);
              bands.push(Math.min(1, avg * 1.65));
            }
            setMicTestLevel(level);
            setMicTestBands(bands);
          }
          micTestRafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (err) {
      stopMicTest();
      setMicTestError(formatMicError(err, uiLanguage).message);
    }
  };

  const getSampleText = (preset: TtsVoicePreset): string => {
    if (previewLang === 'ff') return preset.previewFf;
    if (previewLang === 'en') return preset.previewEn;
    return preset.previewFr;
  };

  const handlePreviewPreset = async (e: React.MouseEvent, preset: TtsVoicePreset) => {
    e.stopPropagation();
    setPreviewError('');

    if (previewState.presetId === preset.id && previewState.status === 'playing') {
      stopPreview();
      return;
    }

    stopAllAudio();
    setPreviewState({ presetId: preset.id, status: 'loading' });

    const cacheKey = `v2-phonetic:${preset.id}:${previewLang}:${variantId}`;
    const cachedUrl = previewCacheRef.current[cacheKey];

    try {
      let dataUrl = cachedUrl;

      if (!dataUrl) {
        const resp = await fetch('/api/tts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
            ...getOwnerAdminHeaders(),
          },
          body: JSON.stringify({
            text: getSampleText(preset),
            variantId,
            textLanguage: previewLang,
            voiceName: preset.voiceName,
            voicePreset: preset.id,
            previewAiVoice: true,
          }),
        });
        const data = await resp.json();

        if (!resp.ok) {
          throw new Error(
            data.error ||
              (uiLanguage === 'ff'
                ? 'Ƴeewndo daande waawaaka jooni.'
                : 'Prévisualisation audio momentanément indisponible.')
          );
        }

        if (data.fallback || !data.audioBase64) {
          setPreviewState({ presetId: null, status: 'idle' });
          setPreviewError(
            uiLanguage === 'ff'
              ? 'Daande IA heɓaaki jooni. Aɗa waawi tabitinde profil oo hay so tawii ƴeewndo alaa.'
              : 'Synthèse vocale IA momentanément indisponible pour cet aperçu. Vous pouvez tout de même valider ce profil.'
          );
          return;
        }

        dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        previewCacheRef.current[cacheKey] = dataUrl;
      }

      const audio = new Audio(dataUrl);
      audio.playbackRate = speechRate;
      audio.volume = speechVolume;
      audioRef.current = audio;
      audio.onended = () => {
        setPreviewState({ presetId: null, status: 'idle' });
      };
      audio.onerror = () => {
        setPreviewState({ presetId: null, status: 'idle' });
      };
      await audio.play();
      setPreviewState({ presetId: preset.id, status: 'playing' });
    } catch (err) {
      setPreviewState({ presetId: null, status: 'idle' });
      setPreviewError(
        err instanceof Error
          ? err.message
          : uiLanguage === 'ff'
          ? 'Juumre e ƴeewndo daande.'
          : 'Erreur lors de la prévisualisation audio.'
      );
    }
  };

  const handleValidate = () => {
    stopPreview();
    applyVoicePreset(draftPreset);
    const chosen = getVoicePresetById(draftPreset);
    setSavedNotice(
      uiLanguage === 'ff'
        ? `Profil daande « ${chosen.labelFf} » tabitinaama !`
        : `Profil vocal « ${chosen.labelFr} » validé et enregistré !`
    );
  };

  const totalMessagesCount = conversations.reduce(
    (sum, conv) => sum + (conv.messages?.length || 0),
    0
  );
  const activeConversationObj = conversations.find((c) => c.id === activeConversationId);

  const handleExportJson = (singleOnly = false) => {
    try {
      const targetSingle = singleOnly ? activeConversationObj : undefined;
      const summary = exportConversationsAsJson(conversations, {
        singleConversation: targetSingle,
      });
      setJsonExportStatus({
        type: 'success',
        message: isFf
          ? `Fiilde JSON yaltinaama (${summary.conversationsCount} yeewtere · ${summary.messagesCount} ɓatakuuje) : ${summary.filename}`
          : `Export JSON téléchargé (${summary.conversationsCount} conversation${
              summary.conversationsCount > 1 ? 's' : ''
            } · ${summary.messagesCount} message${
              summary.messagesCount > 1 ? 's' : ''
            }) : ${summary.filename}`,
      });
    } catch {
      setJsonExportStatus({
        type: 'error',
        message: isFf
          ? 'Yaltinde jeewte e JSON waawaaka.'
          : 'Impossible d’exporter vos conversations au format JSON.',
      });
    }
  };

  const hasUnsavedChanges = draftPreset !== voicePreset;
  const activeSavedPreset = getVoicePresetById(voicePreset);
  const draftPresetObj = getVoicePresetById(draftPreset);
  const isFf = uiLanguage === 'ff';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-settings-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => {
              stopPreview();
              onClose();
            }}
            className="fixed inset-0 bg-[#052E22]/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl bg-white dark:bg-[#10201B] border border-[#D4E3DC] dark:border-[#223B32] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#064E3B] dark:bg-[#051F17] dark:border-b dark:border-[#223B32] text-white flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center text-[#FDE047] shrink-0">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="user-settings-modal-title"
                    className="font-display font-bold text-base sm:text-lg leading-tight"
                  >
                    {isFf ? 'Teelte kuutoro' : 'Paramètres utilisateur'}
                  </h2>
                  <p className="text-xs text-white/80 mt-0.5 leading-snug">
                    {isFf
                      ? 'Suɓo mbaadi jaynirgal, profil daande IA e ɗemɗe maa.'
                      : 'Personnalisez l’apparence, la synthèse vocale et vos préférences linguistiques.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopPreview();
                  onClose();
                }}
                aria-label={isFf ? 'Uddu teelte' : 'Fermer les paramètres'}
                className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[#F8FAF9] dark:bg-[#091310]">
              {/* Section -1: Discreet Daily Free AI Quota Status (removed from top bar, displayed calmly here) */}
              {aiQuota && (
                <section className="bg-white dark:bg-[#10201B] border border-[#D4B059]/45 dark:border-[#2C4D41] rounded-2xl p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#9A7426] dark:text-[#EED285] shrink-0" />
                      <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {isFf ? 'Waktu IA ñalawma kala' : 'Temps IA quotidien'}
                      </h3>
                    </div>
                    <span className="text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg bg-[#FAF5EA] dark:bg-[#172B24] border border-[#D4B059]/40 text-[#0D3B2E] dark:text-[#EED285]">
                      {aiQuota.isPremium
                        ? isFf
                          ? 'Alaa keerol (Accès Intégral / Jom mum)'
                          : 'Illimité (Accès Intégral / Propriétaire)'
                        : aiQuota.remainingSeconds !== null
                        ? aiQuota.exhausted
                          ? isFf
                            ? 'Timmii hannde'
                            : 'Épuisé aujourd’hui'
                          : `${formatRemainingTime(aiQuota.remainingSeconds)} ${
                              isFf ? 'heddii' : 'restant'
                            }`
                        : '20 min / jour'}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                    {aiQuota.isPremium
                      ? isFf
                        ? 'Naatgol maa e ballal IA ina heewi tawa alaa keerol ñalawma.'
                        : 'Votre accès à l’assistant IA est illimité.'
                      : isFf
                      ? 'Waktu IA mo alaa njoɓdi ina hesɗitinee ñalawma kala hakkunde jamma. Ganndal, Musiyum, Limtoore, Naamne e kuutorɗe newaare fof ngalaa njoɓdi, kadi njuumtataa waktu IA.'
                      : 'Votre temps IA gratuit se réinitialise chaque jour à minuit (heure locale). Les espaces Savoirs & Monde, Musée Papa Malick Dieng, Calculatrice, Calcul mental, Quiz et tous les outils de communication & d’accessibilité restent 100 % gratuits et ne consomment aucun quota IA.'}
                  </p>
                </section>
              )}

              {/* Section 0: Appearance / Dark Mode */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isDark ? (
                      <Moon className="w-4 h-4 text-[#FDE047]" />
                    ) : (
                      <Sun className="w-4 h-4 text-[#B45309]" />
                    )}
                    <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                      {isFf ? 'Mbaadi jaynirgal (Niɓɓere / Laaɓal)' : 'Apparence & Mode sombre'}
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                  {isFf
                    ? 'Suɓo mbaadi laaɓndi, niɓɓiri walla jokkundi e teelte kaɓirgal maa.'
                    : 'Adaptez le thème pour un confort optimal de jour comme dans les environnements peu éclairés.'}
                </p>
                <div
                  role="radiogroup"
                  aria-label={isFf ? 'Suɓo mbaadi jaynirgal' : 'Choisir le thème'}
                  className="grid grid-cols-3 gap-2 p-1 bg-[#EEF4F1] dark:bg-[#172B24] rounded-xl"
                >
                  {(
                    [
                      {
                        id: 'light',
                        labelFr: 'Clair',
                        labelFf: 'Laaɓndi',
                        icon: <Sun className="w-4 h-4" />,
                      },
                      {
                        id: 'dark',
                        labelFr: 'Sombre',
                        labelFf: 'Niɓɓiri',
                        icon: <Moon className="w-4 h-4" />,
                      },
                      {
                        id: 'system',
                        labelFr: 'Système',
                        labelFf: 'Kaɓirgal',
                        icon: <Monitor className="w-4 h-4" />,
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = theme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setTheme(opt.id)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors min-h-[38px] ${
                          selected
                            ? 'bg-white dark:bg-[#064E3B] text-[#064E3B] dark:text-white shadow-sm'
                            : 'text-[#475569] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-white'
                        }`}
                      >
                        {opt.icon}
                        <span>{isFf ? opt.labelFf : opt.labelFr}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Section 0a: Confort visuel & Accessibilité universelle (100% gratuit, actif partout) */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7]" />
                  <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                    {isFf
                      ? 'Newaare yiyngo & kuutorgal (100 % alaa njoɓdi)'
                      : 'Confort visuel & Accessibilité universelle (100 % gratuit)'}
                  </h3>
                </div>

                {/* Text size selector */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#334155] dark:text-[#C5D4CC]">
                    {isFf ? 'Mawnugol binndol' : 'Taille du texte dans toute l’application'}
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Taille du texte"
                    className="grid grid-cols-3 gap-2 p-1 bg-[#EEF4F1] dark:bg-[#172B24] rounded-xl"
                  >
                    {(
                      [
                        { id: 'normal', labelFr: 'Normale', labelFf: 'Woowaande' },
                        { id: 'large', labelFr: 'Grande', labelFf: 'Mawnde' },
                        { id: 'xlarge', labelFr: 'Très grande', labelFf: 'Mawnde no feewi' },
                      ] as Array<{ id: FontScale; labelFr: string; labelFf: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={fontScale === opt.id}
                        onClick={() => {
                          setFontScale(opt.id);
                          triggerHaptic(15);
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors min-h-[38px] ${
                          fontScale === opt.id
                            ? 'bg-white dark:bg-[#064E3B] text-[#064E3B] dark:text-white shadow-sm'
                            : 'text-[#475569] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-white'
                        }`}
                      >
                        {isFf ? opt.labelFf : opt.labelFr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* High Contrast / Reduced Motion / Haptics toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={highContrast}
                    onClick={() => {
                      toggleHighContrast();
                      triggerHaptic(15);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors min-h-[44px] ${
                      highContrast
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B]'
                        : 'bg-[#F8FAF9] dark:bg-[#172B24] text-[#334155] dark:text-[#C5D4CC] border-[#CBDAD2] dark:border-[#2C4D41]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Contrast className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isFf ? 'Laaɓal tiiɗngal' : 'Contraste renforcé'}</span>
                    </span>
                    <span>{highContrast ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={reducedMotion}
                    onClick={() => {
                      toggleReducedMotion();
                      triggerHaptic(15);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors min-h-[44px] ${
                      reducedMotion
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B]'
                        : 'bg-[#F8FAF9] dark:bg-[#172B24] text-[#334155] dark:text-[#C5D4CC] border-[#CBDAD2] dark:border-[#2C4D41]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isFf ? 'Alaa dillere' : 'Sans animations'}</span>
                    </span>
                    <span>{reducedMotion ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={hapticsEnabled}
                    onClick={() => {
                      toggleHaptics();
                      if (!hapticsEnabled) triggerHaptic(20);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors min-h-[44px] ${
                      hapticsEnabled
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B]'
                        : 'bg-[#F8FAF9] dark:bg-[#172B24] text-[#334155] dark:text-[#C5D4CC] border-[#CBDAD2] dark:border-[#2C4D41]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Vibrate className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isFf ? 'Diwgol deeƴngol' : 'Vibrations douces'}</span>
                    </span>
                    <span>{hapticsEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </section>

              {/* Section 0b: Mode Lecture apaisée (Calm Reading Mode) */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />
                      <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {t.calmReadingTitle}
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                      {t.calmReadingDesc}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={calmReading}
                    aria-label={t.calmReadingTitle}
                    onClick={toggleCalmReading}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors min-h-[40px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] ${
                      calmReading
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                        : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#334155] dark:text-[#B4C8BF] border-[#CBDAD2] dark:border-[#2C4D41] hover:border-[#064E3B]/40'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                        calmReading
                          ? 'bg-white/25'
                          : 'bg-[#CBD5E1] dark:bg-[#2C4D41]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                          calmReading ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                    <span>{calmReading ? t.calmReadingEnabled : t.calmReadingDisabled}</span>
                  </button>
                </div>

                {calmReading && onNavigateTab && (
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2EBE6] dark:border-[#223B32]">
                    <span className="text-[11px] font-medium text-[#065F46] dark:text-[#6EE7B7]">
                      {t.calmReadingActiveBanner}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        stopAllAudio();
                        onNavigateTab('culture');
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline min-h-[32px]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{t.calmReadingOpenCulture}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </section>

              {/* Section 0c: Mode mains-libres (Hands-Free Auto-Mic) */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />
                      <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {t.handsFreeTitle}
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                      {t.handsFreeDesc}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={handsFreeMode}
                    aria-label={t.handsFreeTitle}
                    onClick={toggleHandsFreeMode}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors min-h-[40px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] ${
                      handsFreeMode
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                        : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#334155] dark:text-[#B4C8BF] border-[#CBDAD2] dark:border-[#2C4D41] hover:border-[#064E3B]/40'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                        handsFreeMode
                          ? 'bg-white/25'
                          : 'bg-[#CBD5E1] dark:bg-[#2C4D41]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                          handsFreeMode ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                    <span>{handsFreeMode ? t.handsFreeEnabled : t.handsFreeDisabled}</span>
                  </button>
                </div>

                {handsFreeMode && onNavigateTab && (
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2EBE6] dark:border-[#223B32]">
                    <span className="text-[11px] font-medium text-[#065F46] dark:text-[#6EE7B7]">
                      {t.handsFreeActiveBanner}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        stopAllAudio();
                        onNavigateTab('chat');
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline min-h-[32px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t.handsFreeOpenChat}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </section>

              {/* Section 0d: Son de notification de fin de réponse (Clochette discrète) */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {completionChimeEnabled ? (
                        <Bell className="w-4 h-4 text-[#B45309] dark:text-[#EED285] shrink-0" />
                      ) : (
                        <BellOff className="w-4 h-4 text-[#64748B] dark:text-[#9AB2A7] shrink-0" />
                      )}
                      <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {isFf
                          ? 'Hitoore clochette timmal jaabawol'
                          : uiLanguage === 'en'
                          ? 'Response completion bell'
                          : 'Clochette de fin de réponse'}
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                      {isFf
                        ? 'Hitoore clochette deeƴnde ina hita so Pulaagu timminii jaabawol mum. Ina hormoo mbaydi deeyre kaɓirgal maa e Mbaydi Janngugol deeƴngol.'
                        : uiLanguage === 'en'
                        ? 'Plays a soft, elegant bell when Pulaagu finishes its full reply. Automatically respects system silent mode and Calm Reading mode.'
                        : 'Joue une douce clochette élégante lorsque Pulaagu termine sa réponse complète. Respecte automatiquement le mode silencieux de votre appareil et le mode Lecture apaisée.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={completionChimeEnabled}
                    aria-label={
                      isFf
                        ? 'Hitoore clochette timmal jaabawol'
                        : uiLanguage === 'en'
                        ? 'Response completion bell'
                        : 'Clochette de fin de réponse'
                    }
                    onClick={() => {
                      const nextEnabled = !completionChimeEnabled;
                      toggleCompletionChime();
                      if (nextEnabled) {
                        playCompletionChime({ enabled: true, forcePreview: true });
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors min-h-[40px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] ${
                      completionChimeEnabled
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                        : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#334155] dark:text-[#B4C8BF] border-[#CBDAD2] dark:border-[#2C4D41] hover:border-[#064E3B]/40'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                        completionChimeEnabled
                          ? 'bg-white/25'
                          : 'bg-[#CBD5E1] dark:bg-[#2C4D41]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                          completionChimeEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                    <span>
                      {completionChimeEnabled
                        ? isFf
                          ? 'Huɓɓaama'
                          : uiLanguage === 'en'
                          ? 'Enabled'
                          : 'Activé'
                        : isFf
                        ? 'Ñifaama'
                        : uiLanguage === 'en'
                        ? 'Disabled'
                        : 'Désactivé'}
                    </span>
                  </button>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2EBE6] dark:border-[#223B32]">
                  <span className="text-[11px] text-[#56655F] dark:text-[#9AB2A7]">
                    {calmReading
                      ? isFf
                        ? 'Ñifaama e jaajol sabu Mbaydi Janngugol deeƴngol ina huɓɓi.'
                        : uiLanguage === 'en'
                        ? 'Automatically muted while Calm Reading mode is active.'
                        : 'Mise en sourdine automatique tant que le mode Lecture apaisée est actif.'
                      : isFf
                      ? 'Ina hormoo mbaydi deeyre telefon walla ordinateer maa.'
                      : uiLanguage === 'en'
                      ? 'Respects your device silent mode and browser mute settings.'
                      : 'Respecte le mode silencieux de votre appareil et de votre navigateur.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => playCompletionChime({ enabled: true, forcePreview: true })}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#064E3B] dark:text-[#EED285] bg-[#EEF4F1] dark:bg-[#172B24] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] border border-[#064E3B]/15 dark:border-[#D4B059]/30 transition-colors min-h-[32px] whitespace-nowrap"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      {isFf
                        ? 'Heɗo hitoore'
                        : uiLanguage === 'en'
                        ? 'Preview bell'
                        : 'Tester la clochette'}
                    </span>
                  </button>
                </div>
              </section>

              {/* Section 1: 3 Voice Synthesis Profiles with Audio Preview before Validation */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <AudioLines className="w-4 h-4 text-[#B45309] dark:text-[#FDE047]" />
                      <h3 className="text-sm sm:text-base font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {isFf
                          ? 'Profil daande IA (Synthèse vocale)'
                          : 'Profil de synthèse vocale'}
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5 leading-relaxed">
                      {isFf
                        ? 'Suɓo hakkunde daande gorko (woowaande), daande debbo walla suka — heɗo ƴeewndo Pulaar ko adii tabitinde.'
                        : 'Choisissez entre la voix masculine adulte (par défaut), la voix féminine ou la voix jeune, puis écoutez un aperçu en Pulaar avant de valider.'}
                    </p>
                  </div>

                  {/* Preview language selector */}
                  <div
                    className="inline-flex items-center gap-1 p-1 bg-[#EEF4F1] dark:bg-[#172B24] rounded-xl self-start sm:self-auto shrink-0"
                    role="group"
                    aria-label={isFf ? 'Ɗemngal ƴeewndo' : 'Langue de l’aperçu audio'}
                  >
                    {(
                      [
                        ['ff', 'Pulaar'],
                        ['fr', 'FR'],
                        ['en', 'EN'],
                      ] as const
                    ).map(([code, label]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          stopPreview();
                          setPreviewLang(code);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors min-h-[30px] ${
                          previewLang === code
                            ? 'bg-white dark:bg-[#064E3B] text-[#064E3B] dark:text-white shadow-sm'
                            : 'text-[#475569] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {previewError && (
                  <div className="rounded-xl bg-[#FEF3C7]/80 dark:bg-[#D4AF37]/20 border border-[#D4AF37]/50 px-3.5 py-2.5 text-xs text-[#78350F] dark:text-[#FDE68A]">
                    {previewError}
                  </div>
                )}

                {savedNotice && (
                  <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#059669]/30 px-3.5 py-2.5 text-xs font-semibold text-[#065F46] dark:text-[#6EE7B7] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                    <span>{savedNotice}</span>
                  </div>
                )}

                {/* 3 Voice Profile Cards */}
                <div
                  role="radiogroup"
                  aria-label={
                    isFf
                      ? 'Profilji 3 daande IA'
                      : 'Sélection parmi 3 profils de synthèse vocale'
                  }
                  className="grid grid-cols-1 gap-3"
                >
                  {TTS_VOICE_PRESETS.map((preset) => {
                    const isDraftSelected = draftPreset === preset.id;
                    const isCurrentlySaved = voicePreset === preset.id;
                    const isLoading =
                      previewState.presetId === preset.id && previewState.status === 'loading';
                    const isPlaying =
                      previewState.presetId === preset.id && previewState.status === 'playing';

                    return (
                      <div
                        key={preset.id}
                        role="radio"
                        tabIndex={0}
                        aria-checked={isDraftSelected}
                        onClick={() => {
                          setDraftPreset(preset.id);
                          setSavedNotice('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setDraftPreset(preset.id);
                            setSavedNotice('');
                          }
                        }}
                        className={`rounded-2xl border p-4 cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#34D399] ${
                          isDraftSelected
                            ? 'bg-white dark:bg-[#152923] border-[#064E3B] dark:border-[#34D399] ring-1 ring-[#064E3B]/25 dark:ring-[#34D399]/30 shadow-sm'
                            : 'bg-white dark:bg-[#10201B] border-[#E2EBE6] dark:border-[#223B32] hover:border-[#B7CFC4] dark:hover:border-[#2C4D41]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            {/* Radio indicator + icon */}
                            <div
                              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                isDraftSelected
                                  ? 'bg-[#064E3B] dark:bg-[#059669] text-[#FDE047]'
                                  : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7]'
                              }`}
                            >
                              {PRESET_ICONS[preset.id]}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-sm font-bold text-[#0F1F1A] dark:text-[#ECFDF5]">
                                  {isFf ? preset.labelFf : preset.labelFr}
                                </span>
                                <span className="text-xs font-medium text-[#92400E] dark:text-[#FDE047]">
                                  · {isFf ? preset.subtitleFf : preset.subtitleFr}
                                </span>
                                {isCurrentlySaved && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#065F46] dark:text-[#6EE7B7]">
                                    <Check className="w-3.5 h-3.5" />
                                    {isFf ? 'Kuwɗo jooni' : 'Actif'}
                                  </span>
                                )}
                                {!isCurrentlySaved && isDraftSelected && (
                                  <span className="text-[11px] font-semibold text-[#B45309] dark:text-[#FDE047]">
                                    · {isFf ? 'Suɓaama (fadi tabitingol)' : 'Sélectionné (à valider)'}
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-[#475569] dark:text-[#B4C8BF] leading-relaxed">
                                {isFf ? preset.descriptionFf : preset.descriptionFr}
                              </p>

                              <p className="text-[11px] text-[#64748B] dark:text-[#9AB2A7] italic leading-snug pt-0.5">
                                « {getSampleText(preset)} »
                              </p>
                            </div>
                          </div>

                          {/* Audio Preview Button */}
                          <button
                            type="button"
                            onClick={(e) => void handlePreviewPreset(e, preset)}
                            disabled={isLoading}
                            aria-label={
                              isPlaying
                                ? isFf
                                  ? `Dartin ƴeewndo ${preset.labelFf}`
                                  : `Arrêter la prévisualisation ${preset.labelFr}`
                                : isFf
                                ? `Heɗo ƴeewndo ${preset.labelFf}`
                                : `Écouter la prévisualisation ${preset.labelFr}`
                            }
                            className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[42px] whitespace-nowrap shrink-0 border transition-colors ${
                              isPlaying
                                ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                                : 'bg-[#F8FAF9] dark:bg-[#172B24] text-[#064E3B] dark:text-[#ECFDF5] border-[#064E3B]/25 dark:border-[#2C4D41] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
                            } disabled:opacity-60`}
                          >
                            {isLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : isPlaying ? (
                              <Square className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                            <span>
                              {isLoading
                                ? isFf
                                  ? 'Nana hebloo…'
                                  : 'Chargement…'
                                : isPlaying
                                ? isFf
                                  ? 'Dartin'
                                  : 'Arrêter'
                                : isFf
                                ? 'Heɗo ƴeewndo'
                                : 'Écouter l’aperçu'}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-[#475569] dark:text-[#9AB2A7] leading-relaxed px-1">
                  {isFf
                    ? 'Tesko : so konngol Pulaar ina jogii daande haaloowo ɗemngal tabitinaande e korpus, Pulaagu ina janga nde ko adii daande IA.'
                    : 'Note de transparence : lorsqu’une phrase Pulaar dispose d’un enregistrement validé par un locuteur natif dans le corpus, cette voix authentique reste toujours prioritaire.'}
                </p>

                {/* Speed & Volume Controls for Single Male Voice (Charon) */}
                <div className="rounded-2xl bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7]" />
                    <h4 className="text-xs sm:text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                      {isFf
                        ? 'Yaawre e tolno daande gorko (Charon)'
                        : 'Vitesse et volume de la voix masculine (Charon)'}
                    </h4>
                  </div>

                  <p className="text-[11px] text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                    {isFf
                      ? 'Daande gootere tan (gorko Charon) ina huutoree e kuutorgal fof, e yaawre 1.00× ngam laaɓal Pulaar e ɗemɗe winndere fof.'
                      : 'Une seule voix masculine naturelle et posée (Charon) lit toute l’application en Pulaar et dans toutes les langues, à vitesse normale 1,00× par défaut.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#334155] dark:text-[#C5D4CC]">
                        <span>{isFf ? 'Yaawre jaŋde' : 'Vitesse de lecture'}</span>
                        <span className="tabular-nums text-[#064E3B] dark:text-[#EED285]">
                          {speechRate.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.75}
                        max={1.35}
                        step={0.05}
                        value={speechRate}
                        onChange={(e) => setSpeechRate(Number(e.target.value))}
                        className="w-full accent-[#064E3B] dark:accent-[#D4B059]"
                      />
                    </label>

                    <label className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#334155] dark:text-[#C5D4CC]">
                        <span>{isFf ? 'Tolno daande' : 'Volume de lecture'}</span>
                        <span className="tabular-nums text-[#064E3B] dark:text-[#EED285]">
                          {Math.round(speechVolume * 100)} %
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={1.0}
                        step={0.05}
                        value={speechVolume}
                        onChange={(e) => setSpeechVolume(Number(e.target.value))}
                        className="w-full accent-[#064E3B] dark:accent-[#D4B059]"
                      />
                    </label>
                  </div>
                </div>
              </section>

              {/* Section 2: General Language Preferences */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7]" />
                  <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                    {isFf ? 'Ɗemɗe kuutorgal' : 'Langues de l’application'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">
                      {isFf ? 'Ɗemngal jaynirgal (6 ɗemɗe)' : 'Langue de l’interface (6 langues)'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-1.5 bg-[#FAF7F0] dark:bg-[#182C25] border border-[#E7E1D4] dark:border-[#21362D] rounded-xl">
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          dir={lang.dir}
                          onClick={() => onChangeUiLanguage(lang.code)}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors min-h-[38px] flex items-center justify-between gap-2 ${
                            uiLanguage === lang.code
                              ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0]'
                              : 'text-[#3D4C46] dark:text-[#C5D4CC] hover:bg-white dark:hover:bg-[#11221C]'
                          }`}
                        >
                          <span className="truncate">{lang.nativeName}</span>
                          <span
                            className={`text-[10px] font-mono ${
                              uiLanguage === lang.code
                                ? 'text-[#D4B059]'
                                : 'text-[#56655F] dark:text-[#9EB3A9]'
                            }`}
                          >
                            {lang.shortCode}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">
                      {t.responseLangLabel}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-1.5 bg-[#FAF7F0] dark:bg-[#182C25] border border-[#E7E1D4] dark:border-[#21362D] rounded-xl">
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          dir={lang.dir}
                          onClick={() => onChangeResponseLanguage(lang.code)}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors min-h-[38px] flex items-center justify-between gap-2 ${
                            responseLanguage === lang.code
                              ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0]'
                              : 'text-[#3D4C46] dark:text-[#C5D4CC] hover:bg-white dark:hover:bg-[#11221C]'
                          }`}
                        >
                          <span className="truncate">{lang.nativeName}</span>
                          <span
                            className={`text-[10px] font-mono ${
                              responseLanguage === lang.code
                                ? 'text-[#D4B059]'
                                : 'text-[#56655F] dark:text-[#9EB3A9]'
                            }`}
                          >
                            {lang.shortCode}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 2b: Export Conversations as JSON */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] shrink-0" />
                    <h3 className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                      {isFf
                        ? 'Danndugol e yaltinde jeewte (JSON)'
                        : 'Sauvegarde & Export des conversations (JSON)'}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#475569] dark:text-[#9AB2A7] tabular-nums">
                    {isFf
                      ? `Jeewte ${conversations.length} · Ɓatakuuje ${totalMessagesCount}`
                      : `${conversations.length} conversation${
                          conversations.length > 1 ? 's' : ''
                        } · ${totalMessagesCount} message${totalMessagesCount > 1 ? 's' : ''}`}
                  </span>
                </div>

                <p className="text-xs text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                  {isFf
                    ? 'Aawto daartol jeewte maa fof e mbaydi JSON (UTF-8) ngam danndude konnguɗi Pulaar (ɓ, ɗ, ƴ, ŋ, ñ) walla huutoraade ɗe e kaɓirgal goɗɗal.'
                    : 'Téléchargez l’historique de vos discussions au format JSON structuré (UTF-8) afin d’archiver vos échanges et préserver les caractères spéciaux du Pulaar (ɓ, ɗ, ƴ, ŋ, ñ).'}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportJson(false)}
                    disabled={conversations.length === 0}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053D2E] dark:hover:bg-[#10B981] text-white text-xs font-semibold min-h-[40px] transition-colors disabled:opacity-45"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FDE047]" />
                    <span>
                      {isFf
                        ? 'Yaltin jeewte fof (.json)'
                        : 'Exporter toutes les conversations (.json)'}
                    </span>
                  </button>

                  {activeConversationObj && conversations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleExportJson(true)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] hover:bg-[#DFECE5] dark:hover:bg-[#1F382F] text-[#064E3B] dark:text-[#6EE7B7] border border-[#064E3B]/15 dark:border-[#2C4D41] text-xs font-semibold min-h-[40px] transition-colors"
                    >
                      <FileJson className="w-3.5 h-3.5" />
                      <span>
                        {isFf
                          ? 'Yeewtere jooni tan (.json)'
                          : 'Conversation active uniquement (.json)'}
                      </span>
                    </button>
                  )}
                </div>

                {jsonExportStatus && (
                  <div
                    role="status"
                    className={`rounded-xl px-3.5 py-2 text-xs font-medium flex items-start gap-2 ${
                      jsonExportStatus.type === 'success'
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#059669]/30 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                    }`}
                  >
                    {jsonExportStatus.type === 'success' && (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                    )}
                    <span className="break-all">{jsonExportStatus.message}</span>
                  </div>
                )}
              </section>

              {/* Section 3: Embedded FAQ Vocale (Pulaar Speech Best Practices + Test Tools) */}
              <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] shrink-0" />
                      <h3 className="text-sm sm:text-base font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {isFf
                          ? 'FAQ Vocale · Wasiyaaji annditgol daande Pulaar'
                          : 'FAQ Vocale · Meilleures pratiques en Pulaar'}
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5 leading-relaxed">
                      {isFf
                        ? 'Ustude dille nokku, laaɓal haala e kuutorɗe ƴeewndo mikroo ngam annditgol moƴƴol.'
                        : 'Réduction du bruit, clarté de prononciation et outils directs pour tester votre micro et votre voix.'}
                    </p>
                  </div>

                  {onOpenVoiceFaq && (
                    <button
                      type="button"
                      onClick={() => {
                        stopAllAudio();
                        onClose();
                        onOpenVoiceFaq();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] hover:underline whitespace-nowrap shrink-0 self-start min-h-[32px]"
                    >
                      <span>{isFf ? 'Yiy fof' : 'Guide complet'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Expandable Best-Practice Items */}
                <div className="space-y-2">
                  {SETTINGS_VOICE_FAQ_ITEMS.map((item) => {
                    const isExpanded = openFaqId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border transition-colors ${
                          isExpanded
                            ? 'bg-[#FAFCFB] dark:bg-[#152923] border-[#064E3B]/30 dark:border-[#34D399]/40'
                            : 'bg-white dark:bg-[#10201B] border-[#E2EBE6] dark:border-[#223B32] hover:border-[#CBDAD2] dark:hover:border-[#2C4D41]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isExpanded ? '' : item.id)}
                          aria-expanded={isExpanded}
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left min-h-[44px]"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            {item.icon}
                            <span className="text-xs sm:text-sm font-semibold text-[#0F1F1A] dark:text-[#ECFDF5]">
                              {isFf ? item.questionFf : item.questionFr}
                            </span>
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#475569] dark:text-[#9AB2A7] shrink-0 transition-transform duration-150 ${
                              isExpanded ? 'rotate-180 text-[#064E3B] dark:text-[#6EE7B7]' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-3.5 pb-3.5 pt-1 space-y-2 text-xs text-[#334155] dark:text-[#B4C8BF] leading-relaxed border-t border-[#EEF4F1] dark:border-[#223B32]">
                                <p className="pt-2">{isFf ? item.answerFf : item.answerFr}</p>
                                <p className="text-[11px] font-medium text-[#064E3B] dark:text-[#6EE7B7] bg-[#EEF4F1] dark:bg-[#0D1A16] rounded-lg px-2.5 py-1.5">
                                  {isFf ? item.tipFf : item.tipFr}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                {/* Live Mic Test & Direct Links to Voice Testing Tools */}
                <div className="rounded-xl bg-[#F3F8F5] dark:bg-[#152923] border border-[#DCE8E2] dark:border-[#223B32] p-3.5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#064E3B] dark:text-[#6EE7B7]">
                        {isFf ? 'Kuutorɗe ƴeewndo mikroo e daande' : 'Outils de test vocal'}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-[#9AB2A7]">
                        {micTestActive
                          ? micTestLevel >= 14
                            ? isFf
                              ? 'Daande maa nana nanngoo no laaɓi !'
                              : 'Voix détectée clairement — micro opérationnel !'
                            : isFf
                            ? 'Mikroo ina huɓɓi — haal ngam ƴeewtaade…'
                            : 'Micro actif — prononcez « A jaaraama » pour vérifier la captation…'
                          : isFf
                          ? 'Ƴeewto mikroo maa ɗoo walla naat e yeewtere e korpus.'
                          : 'Vérifiez votre micro en direct ou accédez directement aux espaces de test.'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleToggleMicTest()}
                      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[40px] whitespace-nowrap shrink-0 transition-colors ${
                        micTestActive
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053D2E] dark:hover:bg-[#10B981] text-white'
                      }`}
                    >
                      {micTestActive ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>{isFf ? 'Dartin ƴeewndo' : 'Arrêter le test micro'}</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5 text-[#FDE047]" />
                          <span>{isFf ? 'Ƴeewto mikroo am' : 'Tester mon micro ici'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {micTestActive && (
                    <div className="rounded-xl bg-white dark:bg-[#10201B] border border-[#D4E3DC] dark:border-[#223B32] px-3 py-2 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-semibold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums">
                        {isFf ? `Tolno : ${micTestLevel} %` : `Niveau : ${micTestLevel} %`}
                      </span>
                      <VoiceWaveformBars
                        bands={micTestBands}
                        level={micTestLevel}
                        active={true}
                        theme={isDark ? 'dark' : 'light'}
                        barCount={20}
                        heightClass="h-7"
                      />
                    </div>
                  )}

                  {micTestError && (
                    <div className="rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3 py-2 text-[11px] text-red-800 dark:text-red-200">
                      {micTestError}
                    </div>
                  )}

                  {onNavigateTab && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#DCE8E2] dark:border-[#223B32]">
                      <button
                        type="button"
                        onClick={() => {
                          stopAllAudio();
                          onClose();
                          onNavigateTab('chat');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#10201B] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#064E3B] dark:text-[#ECFDF5] min-h-[38px] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FDE047]" />
                        <span>
                          {isFf ? 'Ƴeewto haala e Yeewtere' : 'Tester la dictée (Discussion)'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          stopAllAudio();
                          onClose();
                          onNavigateTab('corpus');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#10201B] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#064E3B] dark:text-[#ECFDF5] min-h-[38px] transition-colors"
                      >
                        <Database className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FDE047]" />
                        <span>
                          {isFf ? 'Heɗo daaɗe korpus' : 'Voix natives & Corpus'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Section Confidentialité, suppression de compte & abonnement (toujours gratuit et accessible) */}
              <section
                aria-label={
                  isFf
                    ? 'Suturo, konte e abonee'
                    : 'Confidentialité, compte et abonnement'
                }
                className="rounded-2xl bg-white dark:bg-[#10201B] border border-[#DCE8E2] dark:border-[#223B32] p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#064E3B] dark:text-[#EED285]">
                  <ShieldCheck className="w-4 h-4 text-[#B45309] dark:text-[#D4B059] shrink-0" />
                  <span>
                    {isFf
                      ? 'Suturo, momtude konte & abonee'
                      : 'Confidentialité, compte & abonnement'}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#475569] dark:text-[#9AB2A7]">
                  {isFf
                    ? 'Teelte, suturo, momtude konte e toppitagol abonee maa ina ngoodi sahaa kala tawa alaa njoɓdi.'
                    : 'L’accès aux paramètres, à la politique de confidentialité, à la suppression du compte et à la gestion de votre abonnement reste gratuit et accessible à tout moment.'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F3F8F5] dark:bg-[#152923] hover:bg-[#E7F1EC] dark:hover:bg-[#1F382F] border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#064E3B] dark:text-[#ECFDF5] min-h-[38px] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7]" />
                    <span>{isFf ? 'Politik suturo' : 'Confidentialité'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                  </a>

                  <a
                    href="/delete-account"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F3F8F5] dark:bg-[#152923] hover:bg-[#E7F1EC] dark:hover:bg-[#1F382F] border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#064E3B] dark:text-[#ECFDF5] min-h-[38px] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#B45309] dark:text-[#EED285]" />
                    <span>{isFf ? 'Momtude konte am' : 'Suppression du compte'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                  </a>

                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => {
                        stopAllAudio();
                        onClose();
                        onNavigateTab('subscriptions');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF3E0] dark:bg-[#D4B059]/18 hover:bg-[#F3E6C4] dark:hover:bg-[#D4B059]/28 border border-[#D4B059]/45 text-xs font-semibold text-[#7C5B16] dark:text-[#EED285] min-h-[38px] transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isFf ? 'Toppito abonee am' : 'Gérer mon abonnement'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleRestorePurchases()}
                    disabled={restoreStatus === 'loading'}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F3F8F5] dark:bg-[#152923] hover:bg-[#E7F1EC] dark:hover:bg-[#1F382F] border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#064E3B] dark:text-[#ECFDF5] min-h-[38px] transition-colors disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7] ${
                        restoreStatus === 'loading' ? 'animate-spin' : ''
                      }`}
                    />
                    <span>
                      {isFf ? 'Artir soodgol am' : 'Restaurer mes achats'}
                    </span>
                  </button>
                </div>

                {restoreMessage && (
                  <p className="text-[11px] font-medium text-[#065F46] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#064E3B]/30 border border-[#059669]/25 rounded-xl px-3 py-2">
                    {restoreMessage}
                  </p>
                )}
              </section>

              {/* Section À propos — Official Signature */}
              <section aria-label={isFf ? 'Baɗte Pulaagu' : 'À propos de Pulaagu'}>
                <CreatorSignatureCard
                  variant="about"
                  onSecretOwnerTap={
                    onOpenOwnerAdmin
                      ? () => {
                          stopAllAudio();
                          onClose();
                          onOpenOwnerAdmin();
                        }
                      : undefined
                  }
                />
              </section>
            </div>

            {/* Footer with Explicit Validation CTA */}
            <div className="px-5 py-3.5 bg-white dark:bg-[#10201B] border-t border-[#E2EBE6] dark:border-[#223B32] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                {hasUnsavedChanges ? (
                  <span className="font-semibold text-[#92400E] dark:text-[#FDE047]">
                    {isFf
                      ? `Cuɓol kesol : ${draftPresetObj.labelFf} — ɗoɓɓu Tabitin ngam danndude.`
                      : `Nouveau profil : ${draftPresetObj.labelFr} — cliquez sur Valider pour appliquer.`}
                  </span>
                ) : (
                  <span>
                    {isFf
                      ? `Profil kuwɗo jooni : ${activeSavedPreset.labelFf} (${activeSavedPreset.voiceName})`
                      : `Profil vocal actif : ${activeSavedPreset.labelFr} (${activeSavedPreset.voiceName})`}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] bg-white dark:bg-[#152923] hover:bg-[#F8FAF9] dark:hover:bg-[#1F382F] text-xs font-semibold text-[#334155] dark:text-[#E6F2EC] min-h-[42px] transition-colors"
                >
                  {hasUnsavedChanges
                    ? isFf
                      ? 'Boppu'
                      : 'Annuler'
                    : isFf
                    ? 'Uddu'
                    : 'Fermer'}
                </button>
                <button
                  type="button"
                  onClick={handleValidate}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold min-h-[42px] transition-colors ${
                    hasUnsavedChanges
                      ? 'bg-[#D4AF37] hover:bg-[#CA8A04] text-[#052E22] shadow-sm'
                      : 'bg-[#064E3B] dark:bg-[#059669] hover:bg-[#053D2E] dark:hover:bg-[#10B981] text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {hasUnsavedChanges
                      ? isFf
                        ? `Tabitin « ${draftPresetObj.labelFf} »`
                        : `Valider « ${draftPresetObj.labelFr} »`
                      : isFf
                      ? 'Tabitin cuɓol ngol'
                      : 'Valider ce profil'}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
