// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Feather,
  Globe,
  HeartHandshake,
  Loader2,
  Mail,
  Pause,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  Square,
  Subtitles,
  Volume2,
} from 'lucide-react';
import { SpeakButton } from './VoiceControls';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import {
  CharonSeamlessQueuePlayer,
  splitIntoCharonChunks,
  stopGlobalCharonAudio,
  type CharonQueueItem,
} from '../lib/charonTtsClient';
import { unlockSharedAudioContext } from '../lib/audioStreamPlayer';
import type { PulaarVariantId, ResponseLanguage, UILanguage } from '../types/pulaar';

interface OpenLetterSection {
  id: string;
  heading: string;
  body: string;
}

interface TranslatedLetterContent {
  title: string;
  subtitle: string;
  humbleLead: string;
  sections: Array<{ heading: string; body: string }>;
  closing: string;
  signatureRole: string;
}

interface LetterLanguageOption {
  code: string;
  label: string;
  group: 'peul' | 'monde';
  bcp47: string;
  dir: 'ltr' | 'rtl';
  pulaarVariantId?: PulaarVariantId;
}

const LETTER_LANGUAGE_OPTIONS: LetterLanguageOption[] = [
  // Original French
  { code: 'fr', label: 'Français (Texte original d’Aissata Konte)', group: 'monde', bcp47: 'fr-FR', dir: 'ltr' },
  // All Fulani / Peul variants
  {
    code: 'ff_fuuta_tooro',
    label: 'Pulaar du Fuuta Tooro (Sénégal · Mauritanie)',
    group: 'peul',
    bcp47: 'ff-SN',
    dir: 'ltr',
    pulaarVariantId: 'fuuta_tooro',
  },
  {
    code: 'ff_fouta_djalon',
    label: 'Pular du Fouta-Djalon (Guinée · Sierra Leone)',
    group: 'peul',
    bcp47: 'ff-GN',
    dir: 'ltr',
    pulaarVariantId: 'fouta_djalon',
  },
  {
    code: 'ff_macina',
    label: 'Fulfulde du Macina (Mali)',
    group: 'peul',
    bcp47: 'ff-ML',
    dir: 'ltr',
    pulaarVariantId: 'mali',
  },
  {
    code: 'ff_adamawa',
    label: 'Fulfulde Adamawa (Cameroun)',
    group: 'peul',
    bcp47: 'ff-CM',
    dir: 'ltr',
    pulaarVariantId: 'cameroun',
  },
  {
    code: 'ff_liptako',
    label: 'Fulfulde du Liptako (Niger · Burkina Faso)',
    group: 'peul',
    bcp47: 'ff-NE',
    dir: 'ltr',
    pulaarVariantId: 'niger',
  },
  {
    code: 'ff_borgou',
    label: 'Fulfulde du Borgou (Bénin · Nigeria · Tchad)',
    group: 'peul',
    bcp47: 'ff-NG',
    dir: 'ltr',
    pulaarVariantId: 'autres',
  },
  // World & African Languages
  { code: 'en', label: 'English (Anglais)', group: 'monde', bcp47: 'en-US', dir: 'ltr' },
  { code: 'ar', label: 'العربية (Arabe)', group: 'monde', bcp47: 'ar-SA', dir: 'rtl' },
  { code: 'wo', label: 'Wolof', group: 'monde', bcp47: 'wo-SN', dir: 'ltr' },
  { code: 'bm', label: 'Bambara (Bamanankan)', group: 'monde', bcp47: 'bm-ML', dir: 'ltr' },
  { code: 'sw', label: 'Kiswahili (Swahili)', group: 'monde', bcp47: 'sw-KE', dir: 'ltr' },
  { code: 'ha', label: 'Hausa', group: 'monde', bcp47: 'ha-NG', dir: 'ltr' },
  { code: 'ln', label: 'Lingala', group: 'monde', bcp47: 'ln-CD', dir: 'ltr' },
  { code: 'es', label: 'Español (Espagnol)', group: 'monde', bcp47: 'es-ES', dir: 'ltr' },
  { code: 'pt', label: 'Português (Portugais)', group: 'monde', bcp47: 'pt-PT', dir: 'ltr' },
  { code: 'de', label: 'Deutsch (Allemand)', group: 'monde', bcp47: 'de-DE', dir: 'ltr' },
  { code: 'it', label: 'Italiano (Italien)', group: 'monde', bcp47: 'it-IT', dir: 'ltr' },
  { code: 'zh', label: '中文 (Chinois)', group: 'monde', bcp47: 'zh-CN', dir: 'ltr' },
  { code: 'ru', label: 'Русский (Russe)', group: 'monde', bcp47: 'ru-RU', dir: 'ltr' },
  { code: 'hi', label: 'हिन्दी (Hindi)', group: 'monde', bcp47: 'hi-IN', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe (Turc)', group: 'monde', bcp47: 'tr-TR', dir: 'ltr' },
  { code: 'ja', label: '日本語 (Japonais)', group: 'monde', bcp47: 'ja-JP', dir: 'ltr' },
];

export const ORIGINAL_LETTER: TranslatedLetterContent & { sections: OpenLetterSection[] } = {
  title: 'Et si nous apprenions à mieux vivre ensemble ?',
  subtitle: 'EEH — Éducation Émotionnelle et Humaine',
  humbleLead: 'Une opinion partagée avec humilité, sans jugement ni prétention.',
  sections: [
    {
      id: 'preambule',
      heading: 'Une parole simple, née du cœur et de l’observation',
      body: 'Cette lettre ouverte est une réflexion personnelle partagée avec humilité, sans jugement ni prétention. Elle ne cherche à accuser personne ni à donner de leçons : elle invite simplement chacun de nous à prendre un instant de silence pour regarder la manière dont nous nous parlons, dont nous nous écoutons et dont nous prenons soin les uns des autres au quotidien.',
    },
    {
      id: 'ecoute',
      heading: 'Réapprendre l’écoute véritable',
      body: 'Nous vivons dans un monde qui va vite, où les paroles fusent souvent avant même que le cœur n’ait eu le temps de comprendre. Pourtant, savoir écouter véritablement autrui — sans l’interrompre, sans minimiser ce qu’il traverse, sans le réduire à un jugement hâtif — est l’un des gestes les plus réparateurs et les plus nobles qui soient. L’écoute sincère ouvre la porte à la confiance et à la paix intérieure.',
    },
    {
      id: 'respect_empathie',
      heading: 'Le respect d’autrui et l’empathie comme piliers',
      body: 'Le respect d’autrui ne dépend ni de l’âge, ni de l’origine, ni de la condition sociale, ni de la vulnérabilité. Cultiver l’empathie, c’est reconnaître que chaque personne porte une histoire, des espoirs et parfois des blessures invisibles. Enseigner l’empathie et le respect mutuel dès le plus jeune âge — dans nos familles, nos écoles et nos communautés — permet de bâtir des femmes et des hommes plus sereins, plus solidaires et plus justes.',
    },
    {
      id: 'injustice_emotionnelle',
      heading: 'Refuser l’« injustice émotionnelle »',
      body: 'Il existe une douleur dont on parle trop peu : l’« injustice émotionnelle ». Elle naît des mots humiliants, du mépris silencieux, de l’indifférence face à la détresse d’un proche, d’un enfant, d’un aîné ou d’une personne en situation de fragilité. Refuser l’injustice émotionnelle, c’est choisir de ne jamais banaliser ce qui blesse le cœur humain, et rappeler que la dignité émotionnelle mérite autant d’attention et de protection que toute autre forme de justice.',
    },
    {
      id: 'resolution_pacifique',
      heading: 'Choisir la résolution pacifique des conflits',
      body: 'Les désaccords font partie de la vie humaine, mais la violence des mots, l’orgueil ou la rupture brutale ne sont jamais une fatalité. L’Éducation Émotionnelle et Humaine (EEH) nous apprend à nommer calmement nos émotions, à accueillir la colère ou la peur sans les transformer en armes, et à privilégier le dialogue apaisé, la médiation et la réconciliation sincère.',
    },
    {
      id: 'prevention_responsabilite',
      heading: 'Prévention, respect et responsabilité partagée',
      body: 'Mieux vivre ensemble repose sur trois repères simples et universels : la prévention, le respect et la responsabilité. Prévenir les blessures psychologiques et relationnelles vaut toujours mieux que devoir les réparer trop tard. Le respect éclaire nos gestes quotidiens, et la responsabilité nous rappelle que la qualité de notre humanité commune commence par nos propres paroles, nos propres choix et notre propre bienveillance.',
    },
    {
      id: 'appel_humanite',
      heading: 'Et si nous commencions aujourd’hui ?',
      body: 'L’Éducation Émotionnelle et Humaine (EEH) appartient à tous : parents, enseignants, jeunes, aînés, décideurs et citoyens de tous les pays. Si chacun choisit aujourd’hui un mot plus juste, une écoute plus attentive et un regard plus humain, alors le vivre-ensemble cesse d’être un idéal lointain pour devenir une réalité vivante.',
    },
  ],
  closing: 'Avec respect et humanité,',
  signatureRole: 'Initiatrice de cette réflexion personnelle',
};

const AUTHOR_NAME = 'Aissata Konte';
const AUTHOR_EMAIL = 'conciergeriepriveemadamek@gmail.com';

interface OpenLetterEEHWorkspaceProps {
  uiLanguage: UILanguage;
  activeVariantId: PulaarVariantId;
  billingToken?: string | null;
  onBack?: () => void;
}

function mapAppLangToLetterCode(
  uiLanguage: UILanguage,
  activeVariantId: PulaarVariantId
): string {
  if (uiLanguage === 'ff') {
    if (activeVariantId === 'fouta_djalon') return 'ff_fouta_djalon';
    if (activeVariantId === 'mali') return 'ff_macina';
    if (activeVariantId === 'cameroun') return 'ff_adamawa';
    if (activeVariantId === 'niger') return 'ff_liptako';
    if (activeVariantId === 'autres' || activeVariantId === 'nigeria' || activeVariantId === 'tchad') {
      return 'ff_borgou';
    }
    return 'ff_fuuta_tooro';
  }
  if (['fr', 'en', 'ar', 'zh', 'ru'].includes(uiLanguage)) {
    return uiLanguage;
  }
  return 'fr';
}

export const OpenLetterEEHWorkspace: React.FC<OpenLetterEEHWorkspaceProps> = ({
  uiLanguage,
  activeVariantId,
  billingToken = null,
  onBack,
}) => {
  const { speechRate, setSpeechRate } = useVoiceProfile();

  const [selectedLangCode, setSelectedLangCode] = useState<string>(() =>
    mapAppLangToLetterCode(uiLanguage, activeVariantId)
  );
  const [translatedCache, setTranslatedCache] = useState<
    Record<string, TranslatedLetterContent>
  >({
    fr: ORIGINAL_LETTER,
  });
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');

  // Synchronized full-letter audio + live subtitles state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState<number>(-1);
  const [showSubtitlesBar, setShowSubtitlesBar] = useState(true);
  const [shareFeedback, setShareFeedback] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const cancelledRef = useRef(false);
  const activeLangOption = useMemo(
    () =>
      LETTER_LANGUAGE_OPTIONS.find((opt) => opt.code === selectedLangCode) ||
      LETTER_LANGUAGE_OPTIONS[0],
    [selectedLangCode]
  );

  // Sync automatically if user changes global app UI language
  useEffect(() => {
    const mapped = mapAppLangToLetterCode(uiLanguage, activeVariantId);
    setSelectedLangCode(mapped);
  }, [uiLanguage, activeVariantId]);

  const activePlayerRef = useRef<CharonSeamlessQueuePlayer | null>(null);

  useEffect(() => {
    activePlayerRef.current?.setRate(speechRate);
  }, [speechRate]);

  const stopReading = useCallback(() => {
    cancelledRef.current = true;
    if (activePlayerRef.current) {
      activePlayerRef.current.stop();
      activePlayerRef.current = null;
    }
    stopGlobalCharonAudio();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSegmentIdx(-1);
  }, []);

  // Stop speech when leaving page or switching language
  useEffect(() => {
    return () => {
      stopReading();
    };
  }, [stopReading]);

  // Fetch faithful translation whenever a non-French language/dialect is chosen
  useEffect(() => {
    stopReading();
    setTranslateError('');
    if (selectedLangCode === 'fr' || translatedCache[selectedLangCode]) {
      return;
    }

    let active = true;
    setTranslating(true);

    fetch('/api/open-letter/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetLanguageCode: activeLangOption.code,
        targetLanguageLabel: activeLangOption.label,
        title: ORIGINAL_LETTER.title,
        subtitle: ORIGINAL_LETTER.subtitle,
        humbleLead: ORIGINAL_LETTER.humbleLead,
        sections: ORIGINAL_LETTER.sections.map((s) => ({
          heading: s.heading,
          body: s.body,
        })),
        closing: ORIGINAL_LETTER.closing,
        signatureRole: ORIGINAL_LETTER.signatureRole,
      }),
    })
      .then(async (resp) => {
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || 'Traduction momentanément indisponible.');
        }
        if (active && data?.title && Array.isArray(data.sections)) {
          setTranslatedCache((prev) => ({
            ...prev,
            [selectedLangCode]: data as TranslatedLetterContent,
          }));
        }
      })
      .catch((err) => {
        if (active) {
          setTranslateError(
            err instanceof Error
              ? err.message
              : 'Impossible de traduire la lettre dans cette langue pour le moment.'
          );
        }
      })
      .finally(() => {
        if (active) setTranslating(false);
      });

    return () => {
      active = false;
    };
  }, [selectedLangCode, activeLangOption, translatedCache, stopReading]);

  const currentLetter: TranslatedLetterContent =
    translatedCache[selectedLangCode] || ORIGINAL_LETTER;

  // Build ordered narration segments for synchronized live subtitles
  const narrationSegments = useMemo(() => {
    const items: Array<{ label: string; text: string }> = [
      {
        label: 'Titre & Intention',
        text: `${currentLetter.title}. ${currentLetter.subtitle}. ${currentLetter.humbleLead}`,
      },
      ...currentLetter.sections.map((sec, idx) => ({
        label: `${idx + 1}. ${sec.heading}`,
        text: `${sec.heading}. ${sec.body}`,
      })),
      {
        label: 'Signature',
        text: `${currentLetter.closing} ${AUTHOR_NAME}, ${currentLetter.signatureRole}.`,
      },
    ];
    return items;
  }, [currentLetter]);

  const speakFromIndex = useCallback(
    (startIndex: number) => {
      if (typeof window === 'undefined') return;
      unlockSharedAudioContext();
      stopReading();
      cancelledRef.current = false;

      const isPulaarLetter = activeLangOption.code.startsWith('ff');
      const resolvedTextLang: ResponseLanguage = isPulaarLetter
        ? 'ff'
        : activeLangOption.code === 'en' ||
          activeLangOption.code === 'ar' ||
          activeLangOption.code === 'zh' ||
          activeLangOption.code === 'ru'
        ? (activeLangOption.code as ResponseLanguage)
        : 'fr';
      const resolvedVariant: PulaarVariantId =
        activeLangOption.pulaarVariantId || activeVariantId || 'fuuta_tooro';

      // Flatten all sentences across every remaining paragraph into ONE seamless lookahead queue
      const queueItems: CharonQueueItem[] = [];
      for (let segIdx = startIndex; segIdx < narrationSegments.length; segIdx += 1) {
        const chunks = splitIntoCharonChunks(narrationSegments[segIdx].text, 280);
        for (const chunkText of chunks) {
          queueItems.push({ text: chunkText, segmentIndex: segIdx });
        }
      }
      if (queueItems.length === 0) return;

      setIsPlaying(true);
      setIsPaused(false);
      setShowSubtitlesBar(true);
      setActiveSegmentIdx(startIndex);

      const player = new CharonSeamlessQueuePlayer(
        queueItems,
        {
          variantId: resolvedVariant,
          textLanguage: resolvedTextLang,
          targetLanguageCode: isPulaarLetter
            ? activeLangOption.code.replace('_', '-')
            : activeLangOption.code,
          targetLanguageName: activeLangOption.label,
          skipAutoTranslate: true,
          alwaysFreeContext: 'open_letter',
          rate: speechRate,
        },
        {
          onSegmentChange: (segIdx) => {
            if (!cancelledRef.current) {
              setActiveSegmentIdx(segIdx);
            }
          },
          onEnd: () => {
            if (activePlayerRef.current === player) {
              activePlayerRef.current = null;
              setIsPlaying(false);
              setIsPaused(false);
              setActiveSegmentIdx(-1);
            }
          },
          onError: () => {
            if (activePlayerRef.current === player) {
              activePlayerRef.current = null;
              setIsPlaying(false);
              setIsPaused(false);
            }
          },
        }
      );

      activePlayerRef.current = player;
      player.start();
    },
    [activeLangOption, activeVariantId, narrationSegments, speechRate, stopReading]
  );

  const handleTogglePlay = () => {
    if (!isPlaying) {
      speakFromIndex(activeSegmentIdx >= 0 ? activeSegmentIdx : 0);
      return;
    }
    const player = activePlayerRef.current;
    if (!player) return;
    if (isPaused || player.isPausedState()) {
      player.resume();
      setIsPaused(false);
    } else {
      player.pause();
      setIsPaused(true);
    }
  };

  const handleShareReflection = async () => {
    const shareTitle = `${currentLetter.title} — ${currentLetter.subtitle}`;
    const fullPlainText = [
      shareTitle,
      currentLetter.humbleLead,
      '',
      ...currentLetter.sections.map((s) => `${s.heading}\n${s.body}`),
      '',
      `${currentLetter.closing}`,
      `${AUTHOR_NAME} — ${currentLetter.signatureRole}`,
      `Contact : ${AUTHOR_EMAIL}`,
    ].join('\n\n');

    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${currentLetter.title} — ${currentLetter.subtitle}\n« ${currentLetter.humbleLead} »\n— ${AUTHOR_NAME}`,
          url: shareUrl || undefined,
        });
        setShareFeedback('Merci d’avoir partagé cette réflexion autour de vous.');
        window.setTimeout(() => setShareFeedback(''), 4000);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(
        shareUrl ? `${fullPlainText}\n\n${shareUrl}` : fullPlainText
      );
      setShareFeedback(
        'Lettre Ouverte copiée dans votre presse-papiers — vous pouvez la partager librement autour de vous !'
      );
      window.setTimeout(() => setShareFeedback(''), 4500);
    } catch {
      setShareFeedback('Sélectionnez le texte ci-dessous pour le copier et le partager.');
      window.setTimeout(() => setShareFeedback(''), 4500);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(AUTHOR_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const isFulaniSelection = activeLangOption.group === 'peul';
  const activeSubtitle =
    activeSegmentIdx >= 0 && narrationSegments[activeSegmentIdx]
      ? narrationSegments[activeSegmentIdx]
      : null;

  return (
    <div
      dir={activeLangOption.dir}
      className="livre-dor w-full pb-16 bg-[#FAF5EA] dark:bg-[#071410] min-h-full"
    >
      {/* 1. DIGNIFIED EMERALD & BRUSHED-GOLD EDITORIAL HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#072E22] via-[#06261C] to-[#041B14] text-[#FAF5EA] border-b border-[#D4B059]/45">
        <div
          aria-hidden="true"
          className="h-[3px] w-full absolute top-0 inset-x-0 bg-gradient-to-r from-transparent via-[#EED285] to-transparent"
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D3B2E] border border-[#D4B059]/45 text-xs font-semibold text-[#EED285] hover:brightness-110 transition-all min-h-[38px]"
              >
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                <span>Patrimoine & Réflexion</span>
              </button>
            ) : (
              <span />
            )}

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4B059]/15 border border-[#EED285]/45 text-[11px] font-semibold text-[#EED285]">
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
              <span>100 % Gratuit · Accessible à tous sans limite de temps</span>
            </span>
          </div>

          <div className="space-y-3 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#EED285]">
              <Feather className="w-4 h-4 shrink-0" />
              <span>Lettre Ouverte · {currentLetter.subtitle}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#FAF5EA] leading-tight">
              {currentLetter.title}
            </h1>

            <p className="font-display italic text-base sm:text-lg text-[#F4DA8E] leading-relaxed">
              « {currentLetter.humbleLead} »
            </p>
          </div>

          {/* Primary Action Bar: Golden Audio Button + Universal Dialect/Language Selector + Share */}
          <div className="rounded-2xl bg-[#041B14]/85 border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Golden "Écouter la Lettre Ouverte" Button */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] via-[#F2DA96] to-[#C89B3E] text-[#052319] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 hover:brightness-105 transition-all shadow-md"
                >
                  {isPlaying && !isPaused ? (
                    <>
                      <Pause className="w-4 h-4 shrink-0" />
                      <span>Mettre en pause</span>
                    </>
                  ) : isPlaying && isPaused ? (
                    <>
                      <Play className="w-4 h-4 shrink-0 fill-current" />
                      <span>Reprendre la lecture</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>Écouter la Lettre Ouverte</span>
                    </>
                  )}
                </button>

                {isPlaying && (
                  <>
                    <button
                      type="button"
                      onClick={() => speakFromIndex(Math.max(0, activeSegmentIdx - 1))}
                      aria-label="Paragraphe précédent"
                      className="min-h-[42px] min-w-[42px] rounded-xl bg-[#0D3B2E] border border-[#D4B059]/40 text-[#EED285] flex items-center justify-center"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakFromIndex(
                          Math.min(narrationSegments.length - 1, activeSegmentIdx + 1)
                        )
                      }
                      aria-label="Paragraphe suivant"
                      className="min-h-[42px] min-w-[42px] rounded-xl bg-[#0D3B2E] border border-[#D4B059]/40 text-[#EED285] flex items-center justify-center"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={stopReading}
                      aria-label="Arrêter la lecture"
                      className="min-h-[42px] px-3 rounded-xl bg-[#0D3B2E] border border-[#D4B059]/40 text-[#FAF5EA] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>Arrêter</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowSubtitlesBar((prev) => !prev)}
                  aria-pressed={showSubtitlesBar}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                    showSubtitlesBar
                      ? 'bg-[#0D3B2E] border-[#EED285] text-[#EED285]'
                      : 'bg-transparent border-[#D4B059]/35 text-[#FAF5EA]/80'
                  }`}
                >
                  <Subtitles className="w-4 h-4 shrink-0" />
                  <span>Sous-titres</span>
                </button>
              </div>

              {/* Speed selector + Share Button */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-[11px] text-[#FAF5EA]/80">
                  <span>Vitesse</span>
                  <select
                    aria-label="Vitesse de lecture vocale"
                    value={speechRate.toFixed(2)}
                    onChange={(e) => setSpeechRate(Number(e.target.value))}
                    className="rounded-lg bg-[#0D3B2E] border border-[#D4B059]/40 px-2 py-1.5 text-xs font-semibold text-[#EED285] min-h-[38px]"
                  >
                    <option value="0.80">0.8× Posée</option>
                    <option value="0.95">0.95× Naturelle</option>
                    <option value="1.10">1.1×</option>
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => void handleShareReflection()}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D3B2E] hover:bg-[#134B3B] border border-[#EED285]/55 text-[#FAF5EA] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#EED285] shrink-0" />
                  <span>Partager cette réflexion autour de moi</span>
                </button>
              </div>
            </div>

            {/* Language & Fulani Dialect Selector */}
            <div className="pt-3 border-t border-[#D4B059]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#EED285] font-semibold">
                <Globe className="w-4 h-4 shrink-0" />
                <span>Lire & écouter dans votre langue ou variante peule :</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Choisir la langue ou variante peule de la Lettre Ouverte"
                  value={selectedLangCode}
                  onChange={(e) => setSelectedLangCode(e.target.value)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#07261C] border border-[#D4B059]/50 text-xs font-semibold text-[#FAF5EA] focus:outline-none focus:ring-2 focus:ring-[#EED285] max-w-full"
                >
                  <optgroup label="Variantes peules (Pulaar · Pular · Fulfulde)">
                    {LETTER_LANGUAGE_OPTIONS.filter((o) => o.group === 'peul').map((opt) => (
                      <option key={opt.code} value={opt.code} className="bg-[#06261C] text-[#FAF5EA]">
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Langues du monde & d’Afrique">
                    {LETTER_LANGUAGE_OPTIONS.filter((o) => o.group === 'monde').map((opt) => (
                      <option key={opt.code} value={opt.code} className="bg-[#06261C] text-[#FAF5EA]">
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                </select>

                {selectedLangCode !== 'fr' && (
                  <button
                    type="button"
                    onClick={() => setSelectedLangCode('fr')}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4B059]/40 text-[11px] font-semibold text-[#EED285] hover:bg-[#0D3B2E]"
                  >
                    Original (FR)
                  </button>
                )}
              </div>
            </div>

            {/* Intact Pulaar Voice option when a Fulani variant is selected */}
            {isFulaniSelection && !translating && (
              <div className="pt-2 border-t border-[#D4B059]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FAF5EA]/88">
                <span>Voix Pulaar authentique ({activeLangOption.label}) :</span>
                <SpeakButton
                  text={`${currentLetter.title}. ${currentLetter.humbleLead} ${currentLetter.sections
                    .map((s) => `${s.heading}. ${s.body}`)
                    .join(' ')} ${currentLetter.closing} ${AUTHOR_NAME}.`}
                  uiLanguage={uiLanguage}
                  variantId={activeLangOption.pulaarVariantId || activeVariantId}
                  textLanguage="ff"
                  billingToken={billingToken}
                  compact
                />
              </div>
            )}

            {shareFeedback && (
              <div
                role="status"
                className="rounded-xl bg-[#0D3B2E] border border-[#6EE7B7]/45 px-3.5 py-2.5 text-xs text-[#6EE7B7] font-medium"
              >
                {shareFeedback}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. SYNCHRONIZED LIVE SUBTITLES BAR (FOR DEAF, HARD-OF-HEARING, LOW-VISION & NON-READERS) */}
      {showSubtitlesBar && activeSubtitle && (
        <div
          role="region"
          aria-live="polite"
          aria-label="Sous-titrage synchronisé de la Lettre Ouverte"
          className="sticky top-0 z-20 bg-[#041B14]/95 backdrop-blur-md border-b-2 border-[#EED285] text-[#FAF5EA] shadow-md"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#EED285]">
              <span className="inline-flex items-center gap-1.5">
                <Subtitles className="w-3.5 h-3.5" />
                <span>
                  Sous-titre synchronisé · {activeSubtitle.label} ({activeSegmentIdx + 1}/
                  {narrationSegments.length})
                </span>
              </span>
              <span className="tabular-nums">
                {Math.round(((activeSegmentIdx + 1) / narrationSegments.length) * 100)} %
              </span>
            </div>
            <p className="text-sm sm:text-base font-medium text-[#FAF5EA] leading-relaxed">
              {activeSubtitle.text}
            </p>
          </div>
        </div>
      )}

      {/* 3. FULL LETTER PAPER SHEET — WARM IVORY, CALM READING TYPOGRAPHY */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {translating && (
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/50 p-6 flex items-center justify-center gap-3 text-sm text-[#0D3B2E] dark:text-[#EED285]">
            <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            <span>
              Traduction fidèle de la Lettre Ouverte en {activeLangOption.label}…
            </span>
          </div>
        )}

        {translateError && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
            {translateError} Le texte original reste affiché ci-dessous.
          </div>
        )}

        <article className="rounded-[28px] bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#244237] p-6 sm:p-10 shadow-sm space-y-8">
          {/* Letter Header Inside Sheet */}
          <header
            className={`space-y-3 pb-6 border-b border-[#EFE5D1] dark:border-[#1F352C] rounded-2xl transition-all ${
              activeSegmentIdx === 0
                ? 'ring-2 ring-[#D4B059] bg-[#FAF5EA]/70 dark:bg-[#11261E] p-4'
                : ''
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C5B2B] dark:text-[#E5C675]">
              {currentLetter.subtitle}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA] leading-snug">
              {currentLetter.title}
            </h2>
            <p className="font-display italic text-base text-[#53635C] dark:text-[#C5D4CC]">
              {currentLetter.humbleLead}
            </p>
          </header>

          {/* Faithful Structured Sections */}
          <div className="space-y-6">
            {currentLetter.sections.map((sec, idx) => {
              const segmentIndex = idx + 1;
              const isCurrentSpoken = activeSegmentIdx === segmentIndex;
              return (
                <section
                  key={ORIGINAL_LETTER.sections[idx]?.id || idx}
                  className={`rounded-2xl transition-all space-y-2.5 ${
                    isCurrentSpoken
                      ? 'bg-[#FAF5EA] dark:bg-[#132921] ring-2 ring-[#D4B059] p-4 sm:p-5'
                      : 'p-1'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      {sec.heading}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakFromIndex(segmentIndex)}
                        aria-label={`Écouter à partir de : ${sec.heading}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] text-[11px] font-semibold text-[#0D3B2E] dark:text-[#EED285] hover:border-[#C5983D] transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Écouter</span>
                      </button>
                      {isFulaniSelection && (
                        <SpeakButton
                          text={`${sec.heading}. ${sec.body}`}
                          uiLanguage={uiLanguage}
                          variantId={activeLangOption.pulaarVariantId || activeVariantId}
                          textLanguage="ff"
                          billingToken={billingToken}
                          compact
                        />
                      )}
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-[#22322B] dark:text-[#E7E3D8] leading-[1.82]">
                    {sec.body}
                  </p>
                </section>
              );
            })}
          </div>

          {/* Official Signature & Contact Block */}
          <footer
            className={`pt-7 border-t border-[#DFC996]/70 dark:border-[#244237] rounded-2xl transition-all ${
              activeSegmentIdx === narrationSegments.length - 1
                ? 'bg-[#FAF5EA] dark:bg-[#132921] ring-2 ring-[#D4B059] p-5'
                : ''
            }`}
          >
            <div className="rounded-2xl bg-gradient-to-br from-[#072E22] via-[#06261C] to-[#041B14] text-[#FAF5EA] border border-[#D4B059]/60 p-6 sm:p-7 space-y-4">
              <div className="space-y-1">
                <p className="font-display italic text-base sm:text-lg text-[#F4DA8E]">
                  {currentLetter.closing}
                </p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
                  {AUTHOR_NAME}
                </p>
                <p className="text-xs sm:text-sm text-[#EED285]/90 font-medium">
                  {currentLetter.signatureRole}
                </p>
              </div>

              <div className="pt-4 border-t border-[#D4B059]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#FAF5EA]/90">
                  <Mail className="w-4 h-4 text-[#EED285] shrink-0" />
                  <a
                    href={`mailto:${AUTHOR_EMAIL}`}
                    className="font-semibold text-[#EED285] hover:underline break-all"
                  >
                    {AUTHOR_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0D3B2E] border border-[#D4B059]/40 text-[11px] font-semibold text-[#FAF5EA] hover:brightness-110"
                  >
                    {copiedEmail ? <Check className="w-3 h-3 text-[#6EE7B7]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedEmail ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void handleShareReflection()}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#052319] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-105 transition-all shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Partager cette réflexion autour de moi</span>
                </button>
              </div>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
