// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Camera,
  Languages,
  Loader2,
  Mic,
  Type,
  Volume2,
} from 'lucide-react';
import { TranslatorWorkspace } from './TranslatorWorkspace';
import { MicRecorderButton, SpeakButton } from './VoiceControls';
import { VariantSelector } from './VariantSelector';
import { getTranslationLangLabel } from '../data/languages';
import { getOwnerAdminHeaders } from '../lib/ownerAdminSession';
import bridgeImg from '../assets/images/pulaar_translation_bridge_1795496129972.jpg';
import type {
  PulaarVariantId,
  ResponseLanguage,
  TranslationLanguage,
  TranslationResult,
  UILanguage,
} from '../types/pulaar';

interface TranslateHubWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  onChangeVariant: (id: PulaarVariantId) => void;
  onOpenCorrectionModal: (sourceText: string, pulaarText: string) => void;
  onOpenConverter: () => void;
  onOpenExploreImages: () => void;
  billingToken?: string | null;
}

type TranslateMode = 'text' | 'voice' | 'image';

const TRANSLATION_LANGS: TranslationLanguage[] = [
  'fr',
  'pulaar',
  'en',
  'ar',
  'zh',
  'ru',
];

function toResponseLang(lang: TranslationLanguage): ResponseLanguage {
  return lang === 'pulaar' ? 'ff' : lang;
}

interface HubCopy {
  kicker: string;
  title: string;
  subtitle: string;
  converterBtn: string;
  tabText: string;
  tabVoice: string;
  tabImage: string;
  voiceTitle: string;
  voiceSubtitle: string;
  voiceSourceLabel: string;
  voiceTargetLabel: string;
  voiceSwapAria: string;
  voiceSpeakHint: string;
  voiceHeardLabel: string;
  voiceResultLabel: string;
  voiceTranslating: string;
  voiceEmptyHint: string;
  imageTitle: string;
  imageSubtitle: string;
  imageStep1: string;
  imageStep2: string;
  imageStep3: string;
  imageNoticeTitle: string;
  imageNoticeBody: string;
  exploreImagesCta: string;
}

const HUB_COPY: Record<UILanguage, HubCopy> = {
  fr: {
    kicker: 'Espace Traduire · 6 langues',
    title: 'Traduire avec fidélité',
    subtitle:
      'Trois modes clairement séparés — écrit, vocal et image — avec respect des variantes peules et sans aucun mot inventé.',
    converterBtn: 'Convertisseur ɓ ɗ ŋ ñ ƴ',
    tabText: 'Traduction écrite',
    tabVoice: 'Traduction vocale',
    tabImage: 'Traduction par image',
    voiceTitle: 'Parler et traduire instantanément',
    voiceSubtitle:
      'Dictez votre phrase en français ou en pulaar, obtenez la traduction dans la langue choisie et écoutez la prononciation.',
    voiceSourceLabel: 'Langue parlée',
    voiceTargetLabel: 'Langue traduite',
    voiceSwapAria: 'Inverser les langues',
    voiceSpeakHint: 'Appuyez sur le micro et parlez naturellement',
    voiceHeardLabel: 'Phrase dictée',
    voiceResultLabel: 'Traduction',
    voiceTranslating: 'Traduction en cours…',
    voiceEmptyHint:
      'Votre dictée et sa traduction apparaîtront ici, prêtes à être écoutées à voix haute.',
    imageTitle: 'Traduction de texte sur image',
    imageSubtitle:
      'Photographier un panneau, une page ou un document, reconnaître le texte et le traduire dans l’une des 6 langues.',
    imageStep1: 'Photographier ou importer une image contenant du texte',
    imageStep2: 'Reconnaître le texte original et le traduire fidèlement',
    imageStep3: 'Écouter la traduction à voix haute et poser des questions',
    imageNoticeTitle: 'Séparé de l’exploration d’objets',
    imageNoticeBody:
      'L’activation de la lecture automatique de texte (OCR) dans les 6 langues est prête à être branchée dès votre validation. Pour identifier un objet, une plante, un monument ou une œuvre, utilisez l’espace dédié « Explorer les images ».',
    exploreImagesCta: 'Ouvrir Explorer les images',
  },
  ff: {
    kicker: 'Nokku Firo · Ɗemɗe 6',
    title: 'Firde e goonga',
    subtitle:
      'Laabi tati ceertuɗi — binndol, daande e natal — e teddinde calɗi pulaar fof.',
    converterBtn: 'Wayloore ɓ ɗ ŋ ñ ƴ',
    tabText: 'Firo binndol',
    tabVoice: 'Firo daande',
    tabImage: 'Firo natal',
    voiceTitle: 'Haal, fir jooni-jooni',
    voiceSubtitle:
      'Haal konngol maa e pulaar walla farayse, heɓ firo e ɗemngal cuɓaaɗo, heɗo daande.',
    voiceSourceLabel: 'Ɗemngal haalaaɗo',
    voiceTargetLabel: 'Ɗemngal firo',
    voiceSwapAria: 'Waylu ɗemɗe',
    voiceSpeakHint: 'Ɗoɓɓu mikroo haala e deeƴre',
    voiceHeardLabel: 'Ko nananoo',
    voiceResultLabel: 'Firo',
    voiceTranslating: 'Ina fira…',
    voiceEmptyHint: 'Konngol maa e firo mum maa feeñ ɗoo ngam heɗaade.',
    imageTitle: 'Firo binndol e dow natal',
    imageSubtitle: 'Ƴettu natal binndol, heɓtin binndol ngol e fir e ɗemɗe 6.',
    imageStep1: '1. Ƴettu walla naatnu natal jogiingal binndol',
    imageStep2: '2. Heɓtin binndol goongawol e fir e goonga',
    imageStep3: '3. Heɗo firo ngoo e daande',
    imageNoticeTitle: 'Ceertuɗo e yiytude kuuje',
    imageNoticeBody:
      'Firo binndol dow natal ina fadi yamiroore maa ngam huɓɓude. Ngam anndude kuuje, leɗɗe walla mahdiiji, uddit « Yiytude nate ».',
    exploreImagesCta: 'Uddit Yiytude nate',
  },
  en: {
    kicker: 'Translate Space · 6 Languages',
    title: 'Translate with care',
    subtitle:
      'Three clearly separated modes — written, voice, and image — respecting Pulaar variants with zero invented words.',
    converterBtn: 'Converter ɓ ɗ ŋ ñ ƴ',
    tabText: 'Written translation',
    tabVoice: 'Voice translation',
    tabImage: 'Image translation',
    voiceTitle: 'Speak and translate naturally',
    voiceSubtitle:
      'Dictate a phrase, receive an accurate translation in your chosen language, and listen aloud.',
    voiceSourceLabel: 'Spoken language',
    voiceTargetLabel: 'Target language',
    voiceSwapAria: 'Swap languages',
    voiceSpeakHint: 'Tap the microphone and speak clearly',
    voiceHeardLabel: 'Transcribed speech',
    voiceResultLabel: 'Translation',
    voiceTranslating: 'Translating…',
    voiceEmptyHint:
      'Your spoken phrase and its translation will appear here, ready for audio playback.',
    imageTitle: 'Text translation from images',
    imageSubtitle:
      'Photograph a sign, page, or notice, extract the text, and translate it across all 6 languages.',
    imageStep1: '1. Capture or upload an image containing text',
    imageStep2: '2. Recognize the original text and translate accurately',
    imageStep3: '3. Listen to the translation aloud or continue in Chat',
    imageNoticeTitle: 'Separated from object exploration',
    imageNoticeBody:
      'Automatic OCR text translation across 6 languages awaits your approval before activation. To identify objects, plants, monuments, or artworks, open the dedicated Explore Images space.',
    exploreImagesCta: 'Open Explore Images',
  },
  ar: {
    kicker: 'مساحة الترجمة · 6 لغات',
    title: 'ترجمة دقيقة وأصيلة',
    subtitle:
      'ثلاثة أوضاع واضحة ومستقلة — نصّية وصوتية وعبر الصورة — مع احترام لهجات البولار.',
    converterBtn: 'محوّل الحروف ɓ ɗ ŋ ñ ƴ',
    tabText: 'ترجمة مكتوبة',
    tabVoice: 'ترجمة صوتية',
    tabImage: 'ترجمة بالصورة',
    voiceTitle: 'تحدّث وترجم فورًا',
    voiceSubtitle:
      'تحدّث بعبارتك واحصل على الترجمة في اللغة المختارة مع إمكانية الاستماع إليها.',
    voiceSourceLabel: 'اللغة المنطوقة',
    voiceTargetLabel: 'اللغة المترجمة',
    voiceSwapAria: 'تبديل اللغتين',
    voiceSpeakHint: 'اضغط على الميكروفون وتحدّث بوضوح',
    voiceHeardLabel: 'العبارة المنطوقة',
    voiceResultLabel: 'الترجمة',
    voiceTranslating: 'جارٍ الترجمة…',
    voiceEmptyHint: 'ستظهر عبارتك وترجمتها هنا جاهزتين للاستماع.',
    imageTitle: 'ترجمة النصوص من الصور',
    imageSubtitle:
      'التقط صورة للافتة أو صفحة، استخرج النص وترجمه إلى أي من اللغات الست.',
    imageStep1: '1. التقاط أو اختيار صورة تحتوي على نص',
    imageStep2: '2. التعرّف على النص الأصلي وترجمته بدقة',
    imageStep3: '3. الاستماع إلى الترجمة بصوت واضح',
    imageNoticeTitle: 'منفصلة عن استكشاف الأشياء',
    imageNoticeBody:
      'تفعيل قراءة النصوص التلقائية (OCR) بانتظار موافقتك. للتعرّف على الأشياء والنباتات والمعالم، انتقل إلى قسم «استكشاف الصور».',
    exploreImagesCta: 'فتح استكشاف الصور',
  },
  zh: {
    kicker: '翻译空间 · 6 种语言',
    title: '精准可信的翻译',
    subtitle: '文字、语音与图像三大清晰模式，尊重普拉尔语地区变体，绝不编造词汇。',
    converterBtn: '字母转换 ɓ ɗ ŋ ñ ƴ',
    tabText: '文字翻译',
    tabVoice: '语音翻译',
    tabImage: '图像翻译',
    voiceTitle: '开口即译',
    voiceSubtitle: '语音输入您的句子，即时翻译为目标语言并清晰朗读。',
    voiceSourceLabel: '源语言',
    voiceTargetLabel: '目标语言',
    voiceSwapAria: '互换语言',
    voiceSpeakHint: '点击麦克风自然朗读',
    voiceHeardLabel: '识别内容',
    voiceResultLabel: '翻译结果',
    voiceTranslating: '正在翻译…',
    voiceEmptyHint: '您的语音识别与翻译结果将在此展示并支持朗读。',
    imageTitle: '图像文字翻译',
    imageSubtitle: '拍摄路牌或页面文字，识别原文并翻译为 6 种支持语言之一。',
    imageStep1: '1. 拍摄或导入包含文字的图片',
    imageStep2: '2. 识别原文并忠实翻译',
    imageStep3: '3. 朗读译文或在对话中继续提问',
    imageNoticeTitle: '与物品探索空间清晰分离',
    imageNoticeBody:
      '自动图像文字识别 (OCR) 将在您确认后启用。如需识别物品、植物或地标建筑，请使用独立的「探索图像」空间。',
    exploreImagesCta: '前往探索图像',
  },
  ru: {
    kicker: 'Пространство Перевод · 6 языков',
    title: 'Точный и бережный перевод',
    subtitle:
      'Три отдельных режима — письменный, голосовой и по фото — с уважением к диалектам пулаар.',
    converterBtn: 'Конвертер ɓ ɗ ŋ ñ ƴ',
    tabText: 'Письменный перевод',
    tabVoice: 'Голосовой перевод',
    tabImage: 'Перевод по фото',
    voiceTitle: 'Говорите и переводите сразу',
    voiceSubtitle:
      'Произнесите фразу, получите точный перевод на выбранный язык и прослушайте произношение.',
    voiceSourceLabel: 'Язык речи',
    voiceTargetLabel: 'Язык перевода',
    voiceSwapAria: 'Поменять языки местами',
    voiceSpeakHint: 'Нажмите на микрофон и говорите спокойно',
    voiceHeardLabel: 'Распознанная фраза',
    voiceResultLabel: 'Перевод',
    voiceTranslating: 'Переводим…',
    voiceEmptyHint:
      'Здесь появятся распознанная речь и перевод, готовые к озвучиванию.',
    imageTitle: 'Перевод текста с изображений',
    imageSubtitle:
      'Сфотографируйте вывеску или страницу, распознайте текст и переведите на любой из 6 языков.',
    imageStep1: '1. Сфотографируйте или загрузите изображение с текстом',
    imageStep2: '2. Распознайте оригинал и получите точный перевод',
    imageStep3: '3. Прослушайте перевод вслух',
    imageNoticeTitle: 'Отделено от обзора объектов',
    imageNoticeBody:
      'Автоматический перевод текста с фото (OCR) будет подключён после вашего подтверждения. Для описания предметов, растений и памятников используйте раздел «Обзор изображений».',
    exploreImagesCta: 'Открыть Обзор изображений',
  },
};

export const TranslateHubWorkspace: React.FC<TranslateHubWorkspaceProps> = ({
  uiLanguage,
  variantId,
  onChangeVariant,
  onOpenCorrectionModal,
  onOpenConverter,
  onOpenExploreImages,
  billingToken,
}) => {
  const copy = HUB_COPY[uiLanguage];
  const [mode, setMode] = useState<TranslateMode>('text');

  // Dedicated voice-translation state
  const [voiceSourceLang, setVoiceSourceLang] = useState<TranslationLanguage>('fr');
  const [voiceTargetLang, setVoiceTargetLang] = useState<TranslationLanguage>('pulaar');
  const [spokenText, setSpokenText] = useState('');
  const [voiceResult, setVoiceResult] = useState<TranslationResult | null>(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceError, setVoiceError] = useState('');

  const handleSwapVoiceLangs = () => {
    setVoiceSourceLang(voiceTargetLang);
    setVoiceTargetLang(voiceSourceLang);
    setVoiceResult(null);
    setVoiceError('');
  };

  const runVoiceTranslation = async (transcript: string) => {
    const clean = transcript.trim();
    if (!clean) return;
    setSpokenText(clean);
    setVoiceLoading(true);
    setVoiceError('');
    try {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
          ...getOwnerAdminHeaders(),
        },
        body: JSON.stringify({
          text: clean,
          sourceLang: voiceSourceLang,
          targetLang: voiceTargetLang,
          variantId,
          uiLanguage,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Traduction vocale indisponible.');
      }
      setVoiceResult(data as TranslationResult);
    } catch (err) {
      setVoiceError(
        err instanceof Error ? err.message : 'Erreur lors de la traduction vocale.'
      );
    } finally {
      setVoiceLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Editorial Illustrated Space Banner — Distinct Identity for Traduire */}
      <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#C5983D]/35">
        <img
          src={bridgeImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#06261C]/94 via-[#06261C]/86 to-[#0D3B2E]/78"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C675]">{copy.kicker}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA] tracking-tight">
                {copy.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#FAF5EA]/88 leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenConverter}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl bg-[#06261C]/75 hover:bg-[#0D3B2E] border border-[#E5C675]/45 text-xs font-semibold text-[#F2D586] transition-colors whitespace-nowrap shrink-0 backdrop-blur-xs"
            >
              <Type className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.converterBtn}</span>
            </button>
          </div>

          {/* 3 Clean Functional Mode Tabs: Written · Voice · Image */}
          <div
            role="tablist"
            aria-label={copy.title}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#041A13]/82 border border-[#E5C675]/30 max-w-2xl backdrop-blur-xs"
          >
            {(
              [
                { id: 'text' as const, label: copy.tabText, icon: Languages },
                { id: 'voice' as const, label: copy.tabVoice, icon: Mic },
                { id: 'image' as const, label: copy.tabImage, icon: Camera },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] shadow-sm'
                      : 'text-[#FAF5EA]/88 hover:text-[#FAF5EA] hover:bg-[#FAF5EA]/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mode 1: Written Translation (Full Existing TranslatorWorkspace Preserved) */}
      {mode === 'text' && (
        <TranslatorWorkspace
          uiLanguage={uiLanguage}
          variantId={variantId}
          onChangeVariant={onChangeVariant}
          onOpenCorrectionModal={onOpenCorrectionModal}
          billingToken={billingToken}
        />
      )}

      {/* Mode 2: Dedicated Voice Translation */}
      {mode === 'voice' && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#072B20] dark:text-[#F5EFE2]">
                  {copy.voiceTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#53635C] dark:text-[#9DB2A8] max-w-xl leading-relaxed">
                  {copy.voiceSubtitle}
                </p>
              </div>
              <VariantSelector
                value={variantId}
                onChange={onChangeVariant}
                uiLanguage={uiLanguage}
              />
            </div>

            {/* Clean Language Pair Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#53635C] dark:text-[#9DB2A8]">
                  {copy.voiceSourceLabel}
                </span>
                <select
                  value={voiceSourceLang}
                  onChange={(e) => {
                    const next = e.target.value as TranslationLanguage;
                    if (next === voiceTargetLang) {
                      setVoiceTargetLang(voiceSourceLang);
                    }
                    setVoiceSourceLang(next);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#FAF5EA] dark:bg-[#142720] border border-[#DFD5C2] dark:border-[#244036] px-3.5 text-sm font-medium text-[#072B20] dark:text-[#F5EFE2]"
                >
                  {TRANSLATION_LANGS.map((lang) => (
                    <option key={lang} value={lang}>
                      {getTranslationLangLabel(lang, uiLanguage)}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleSwapVoiceLangs}
                aria-label={copy.voiceSwapAria}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF5EA] dark:bg-[#142720] border border-[#DFD5C2] dark:border-[#244036] hover:border-[#C5983D] text-[#072B20] dark:text-[#E5C675] flex items-center justify-center transition-colors mx-auto"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#53635C] dark:text-[#9DB2A8]">
                  {copy.voiceTargetLabel}
                </span>
                <select
                  value={voiceTargetLang}
                  onChange={(e) => {
                    const next = e.target.value as TranslationLanguage;
                    if (next === voiceSourceLang) {
                      setVoiceSourceLang(voiceTargetLang);
                    }
                    setVoiceTargetLang(next);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#FAF5EA] dark:bg-[#142720] border border-[#DFD5C2] dark:border-[#244036] px-3.5 text-sm font-medium text-[#072B20] dark:text-[#F5EFE2]"
                >
                  {TRANSLATION_LANGS.map((lang) => (
                    <option key={lang} value={lang}>
                      {getTranslationLangLabel(lang, uiLanguage)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Central Tactile Microphone Dock */}
            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#091813] border border-[#E6DFD1] dark:border-[#1F352C] p-6 flex flex-col items-center justify-center gap-3 text-center">
              <MicRecorderButton
                variantId={variantId}
                dictationLanguage={voiceSourceLang === 'pulaar' ? 'ff' : 'fr'}
                uiLanguage={uiLanguage}
                onTranscript={(text) => {
                  void runVoiceTranslation(text);
                }}
                onError={(msg) => setVoiceError(msg)}
                billingToken={billingToken}
              />
              <p className="text-xs sm:text-sm font-medium text-[#3D4C46] dark:text-[#C5D4CC]">
                {copy.voiceSpeakHint}
              </p>
            </div>

            {voiceError && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/60 dark:border-amber-700/40 px-4 py-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                {voiceError}
              </div>
            )}

            {/* Result Area */}
            {voiceLoading ? (
              <div className="flex items-center justify-center gap-2.5 py-6 text-sm font-medium text-[#072B20] dark:text-[#E5C675]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{copy.voiceTranslating}</span>
              </div>
            ) : spokenText || voiceResult ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#13251F] border border-[#E6DFD1] dark:border-[#1F352C] p-4 space-y-1.5">
                  <div className="text-xs font-medium text-[#53635C] dark:text-[#9DB2A8]">
                    {copy.voiceHeardLabel}
                  </div>
                  <p className="text-sm sm:text-base text-[#072B20] dark:text-[#F5EFE2] leading-relaxed">
                    {spokenText}
                  </p>
                </div>

                <div className="rounded-xl bg-[#06261C] text-[#FAF5EA] border border-[#C5983D]/40 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#E5C675]">
                      {copy.voiceResultLabel}
                    </span>
                    {voiceResult?.translation && (
                      <SpeakButton
                        text={voiceResult.translation}
                        uiLanguage={uiLanguage}
                        variantId={variantId}
                        textLanguage={toResponseLang(voiceTargetLang)}
                        billingToken={billingToken}
                      />
                    )}
                  </div>
                  <p className="font-display text-lg sm:text-xl font-medium text-[#FAF5EA] leading-relaxed">
                    {voiceResult?.translation}
                  </p>
                  {voiceResult?.notes && (
                    <p className="text-xs text-[#FAF5EA]/75 leading-relaxed">
                      {voiceResult.notes}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-center text-xs sm:text-sm text-[#53635C] dark:text-[#9DB2A8] py-2">
                {copy.voiceEmptyHint}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mode 3: Image-Text Translation Preview (Clearly Separated from Object Exploration) */}
      {mode === 'image' && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-6 sm:p-8 space-y-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#072B20] dark:text-[#F5EFE2]">
                {copy.imageTitle}
              </h2>
              <p className="text-sm text-[#53635C] dark:text-[#9DB2A8] leading-relaxed">
                {copy.imageSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: Camera, text: copy.imageStep1 },
                { icon: Languages, text: copy.imageStep2 },
                { icon: Volume2, text: copy.imageStep3 },
              ].map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#FAF5EA] dark:bg-[#13251F] border border-[#E6DFD1] dark:border-[#1F352C] p-4 space-y-2.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#072B20] dark:bg-[#1D4838] text-[#E5C675] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-[#162822] dark:text-[#EFE8D8] leading-snug">
                      {step.text}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11241D] border border-[#C5983D]/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#072B20] dark:text-[#E5C675]">
                  {copy.imageNoticeTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed max-w-2xl">
                  {copy.imageNoticeBody}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenExploreImages}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>{copy.exploreImagesCta}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
