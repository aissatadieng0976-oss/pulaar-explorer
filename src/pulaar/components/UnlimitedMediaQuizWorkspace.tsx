// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Captions,
  CheckCircle2,
  Compass,
  Globe2,
  Hammer,
  Landmark,
  Languages,
  LayoutGrid,
  Leaf,
  Loader2,
  Pause,
  RefreshCw,
  ScrollText,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CountryLandscapeIllustration,
  HeritagePlaceIllustration,
  type HeritageSceneKey,
} from './heritage/HeritagePanoramicIllustration';
import { SpeakButton } from './VoiceControls';
import { useTheme } from '../context/ThemeContext';
import {
  PULAAR_VOICE_COMMAND_EVENT,
  SignLanguageKeywordAvatar,
  type PulaarVoiceCommandDetail,
} from './InclusiveAccessibilityOverlay';
import { useWebSpeechTts } from '../hooks/useWebSpeechTts';
import { numberToFrench, numberToPulaar } from '../lib/pulaarNumbers';
import { CULTURE_LIBRARY } from '../data/culture';
import type { PulaarVariantId, ResponseLanguage, UILanguage } from '../types/pulaar';

import heroSahelImg from '../assets/images/pulaar_hero_sahel_1795496129684.jpg';
import westDjenneImg from '../assets/images/africa_west_djenne_sahel_1795500429244.jpg';
import tinndiHeritageImg from '../assets/images/pulaar_heritage_tinndi_1795496129976.jpg';

export type MediaQuizThemeId =
  | 'patrimoine'
  | 'artisanat'
  | 'voix_pulaar'
  | 'pays_monde'
  | 'nature_vie'
  | 'proverbes_histoire';

export interface QuizLanguageOption {
  code: string;
  label: string;
  group: 'pulaar' | 'africa' | 'world';
  speechLang: ResponseLanguage;
  dir: 'ltr' | 'rtl';
  isPulaar?: boolean;
  variantId?: PulaarVariantId;
  pulaarVariantLabel?: string;
}

const QUIZ_LANGUAGE_OPTIONS: QuizLanguageOption[] = [
  // Toutes les variantes peules
  { code: 'ff-ft', label: 'Pulaar du Fouta-Toro (Senegaal / Muritani)', group: 'pulaar', speechLang: 'ff', dir: 'ltr', isPulaar: true, variantId: 'fuuta_tooro', pulaarVariantLabel: 'Pulaar du Fuuta Tooro (Sénégal, Mauritanie)' },
  { code: 'ff-fd', label: 'Pular du Fouta-Djalon (Gine)', group: 'pulaar', speechLang: 'ff', dir: 'ltr', isPulaar: true, variantId: 'fouta_djalon', pulaarVariantLabel: 'Pular du Fouta-Djalon (Guinée)' },
  { code: 'ff-ma', label: 'Fulfulde du Macina (Maali)', group: 'pulaar', speechLang: 'ff', dir: 'ltr', isPulaar: true, variantId: 'mali', pulaarVariantLabel: 'Fulfulde du Macina (Mali)' },
  { code: 'ff-ad', label: 'Fulfulde Adamawa (Kameruun)', group: 'pulaar', speechLang: 'ff', dir: 'ltr', isPulaar: true, variantId: 'cameroun', pulaarVariantLabel: 'Fulfulde de l’Adamawa (Cameroun)' },
  { code: 'ff-li', label: 'Fulfulde du Liptako (Niiseer / Burkinaa)', group: 'pulaar', speechLang: 'ff', dir: 'ltr', isPulaar: true, variantId: 'niger', pulaarVariantLabel: 'Fulfulde du Liptako (Niger, Burkina Faso)' },
  { code: 'ff-bo', label: 'Fulfulde du Borgou (Beneŋ / Nijeeriya)', group: 'pulaar', speechLang: 'ff', dir: 'ltr', isPulaar: true, variantId: 'nigeria', pulaarVariantLabel: 'Fulfulde du Borgou (Bénin, Nigeria)' },
  // Langues africaines
  { code: 'wo', label: 'Wolof', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'bm', label: 'Bambara (Bamanankan)', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'snk', label: 'Soninké', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'ha', label: 'Haoussa (Hausa)', group: 'africa', speechLang: 'en', dir: 'ltr' },
  { code: 'sw', label: 'Swahili (Kiswahili)', group: 'africa', speechLang: 'en', dir: 'ltr' },
  { code: 'ln', label: 'Lingala', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'srr', label: 'Sérère', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'dyo', label: 'Diola (Joola)', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'sus', label: 'Soussou (Soso)', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  { code: 'yo', label: 'Yoruba', group: 'africa', speechLang: 'en', dir: 'ltr' },
  { code: 'am', label: 'Amharique (አማርኛ)', group: 'africa', speechLang: 'en', dir: 'ltr' },
  { code: 'zgh', label: 'Tamazight (ⵜⴰⵎⴰⵣⵉⵖⵜ)', group: 'africa', speechLang: 'fr', dir: 'ltr' },
  // Langues du monde
  { code: 'fr', label: 'Français', group: 'world', speechLang: 'fr', dir: 'ltr' },
  { code: 'en', label: 'English (Anglais)', group: 'world', speechLang: 'en', dir: 'ltr' },
  { code: 'ar', label: 'العربية (Arabe)', group: 'world', speechLang: 'ar', dir: 'rtl' },
  { code: 'es', label: 'Español (Espagnol)', group: 'world', speechLang: 'fr', dir: 'ltr' },
  { code: 'pt', label: 'Português (Portugais)', group: 'world', speechLang: 'fr', dir: 'ltr' },
  { code: 'zh', label: '中文 (Chinois)', group: 'world', speechLang: 'zh', dir: 'ltr' },
  { code: 'hi', label: 'हिन्दी (Hindi)', group: 'world', speechLang: 'en', dir: 'ltr' },
  { code: 'ru', label: 'Русский (Russe)', group: 'world', speechLang: 'ru', dir: 'ltr' },
  { code: 'de', label: 'Deutsch (Allemand)', group: 'world', speechLang: 'en', dir: 'ltr' },
  { code: 'it', label: 'Italiano (Italien)', group: 'world', speechLang: 'fr', dir: 'ltr' },
  { code: 'ja', label: '日本語 (Japonais)', group: 'world', speechLang: 'en', dir: 'ltr' },
  { code: 'ko', label: '한국어 (Coréen)', group: 'world', speechLang: 'en', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe (Turc)', group: 'world', speechLang: 'en', dir: 'ltr' },
];

// =========================================================================
// 100% LOCALIZED UI COPY (ZERO TEXT STUCK IN FRENCH WHEN LANGUAGE CHANGES)
// =========================================================================
interface QuizUiCopy {
  kicker: string;
  galleryTitle: string;
  gallerySubtitle: string;
  scoreLabel: string;
  changeTheme: string;
  langSelectorLabel: string;
  groupPulaar: string;
  groupAfrica: string;
  groupWorld: string;
  translating: string;
  bilingualOn: string;
  bilingualOff: string;
  startThemePrefix: string;
  creatingTitlePrefix: string;
  creatingDesc: string;
  retryAi: string;
  instantQuestion: string;
  listenQuestionBtn: string;
  stopListeningBtn: string;
  pulaarVoiceTag: string;
  listenChoiceAria: string;
  subtitlesOn: string;
  subtitlesOff: string;
  subtitlePrefix: string;
  nonReaderHint: string;
  correctTitle: string;
  wrongPrefix: string;
  listenExplanation: string;
  nextQuestionBtn: string;
  backToThemes: string;
  skipQuestionBtn: string;
  themes: Record<MediaQuizThemeId, { title: string; subtitle: string; badge: string }>;
}

const QUIZ_UI_COPY: Record<UILanguage, QuizUiCopy> = {
  fr: {
    kicker: 'Quiz universels ∞ (Illimité) · Images, Son & Toutes les langues',
    galleryTitle: 'Générateur infini de quiz en images et en son',
    gallerySubtitle: 'Des milliers de questions inédites traduites intégralement dans votre langue, avec image claire et bouton audio sur chaque question et chaque réponse.',
    scoreLabel: 'Score',
    changeTheme: 'Changer de thème',
    langSelectorLabel: 'Langue du quiz :',
    groupPulaar: 'Variantes Pulaar / Pular / Fulfulde',
    groupAfrica: 'Langues africaines',
    groupWorld: 'Langues du monde',
    translating: 'Traduction en cours…',
    bilingualOn: 'Bilingue actif : Pulaar + langue choisie',
    bilingualOff: 'Mode bilingue (Pulaar + langue choisie)',
    startThemePrefix: 'Commencer en',
    creatingTitlePrefix: 'Préparation d’une question inédite en',
    creatingDesc: 'Image nette, 4 propositions avec icônes et lecture vocale complète…',
    retryAi: 'Réessayer',
    instantQuestion: 'Question instantanée',
    listenQuestionBtn: 'Écouter la question et les choix',
    stopListeningBtn: 'Arrêter la lecture',
    pulaarVoiceTag: 'Voix Pulaar',
    listenChoiceAria: 'Écouter ce choix avant de répondre',
    subtitlesOn: 'Sous-titres actifs',
    subtitlesOff: 'Sous-titres',
    subtitlePrefix: 'Sous-titre synchronisé :',
    nonReaderHint: 'Touchez l’icône haut-parleur à côté de chaque choix pour l’entendre avant de répondre.',
    correctTitle: 'Exact ! Bravo.',
    wrongPrefix: 'Bonne réponse :',
    listenExplanation: 'Écouter l’explication',
    nextQuestionBtn: 'Question suivante (∞)',
    backToThemes: '← Revenir aux 6 thèmes',
    skipQuestionBtn: 'Nouvelle question inédite',
    themes: {
      patrimoine: {
        title: 'Patrimoine & Monuments d’Afrique',
        subtitle: 'Mosquée de Djenné, Tassili n’Ajjer, Lalibela, Zanzibar, Fouta-Djalon, Grand Zimbabwe et cités millénaires.',
        badge: 'Sites & Mémoire · ∞',
      },
      artisanat: {
        title: 'Savoir-faire ancestraux & Artisanat',
        subtitle: 'Sculpture sur bois (œuvres de Papa Malick Dieng), tissage, forge, poterie, maroquinerie et lutherie.',
        badge: 'Métiers d’Art · ∞',
      },
      voix_pulaar: {
        title: 'Compréhension orale & Voix Pulaar',
        subtitle: 'Voix Pulaar authentique : salutations, vocabulaire, expressions vivantes et nombres à l’infini.',
        badge: 'Voix & Écoute · ∞',
      },
      pays_monde: {
        title: 'Drapeaux, Capitales & 195 Pays du Monde',
        subtitle: 'Drapeaux officiels HD, capitales, fleuves et cultures des 195 pays du globe sans jamais répéter.',
        badge: '195 Pays · ∞',
      },
      nature_vie: {
        title: 'Vie quotidienne, Nature, Plantes & Animaux',
        subtitle: 'Baobab, mangue, bissap, karité, fonio, faune de savane, fleuves, gastronomie et rituels du quotidien.',
        badge: 'Nature & Vie · ∞',
      },
      proverbes_histoire: {
        title: 'Proverbes (Malli), Langues & Histoire',
        subtitle: 'Sagesses orales du Pulaagu, contes Tiindi, grands royaumes africains et écritures historiques.',
        badge: 'Sagesse & Histoire · ∞',
      },
    },
  },
  ff: {
    kicker: 'Ƴeewndo winndere ∞ (Alaa keeri) · Nate, Daande & Ɗemɗe fof',
    galleryTitle: 'Ƴeewndo keso e nate e daande alaa keeri',
    gallerySubtitle: 'Ujunnaaje naamne kese firaaɗe fof e ɗemngal maa, heen gooto fof ina jogii natal laaɓtungal e butoŋ daande ngam heɗaade.',
    scoreLabel: 'Toɓɓe',
    changeTheme: 'Waylu toɓɓere',
    langSelectorLabel: 'Ɗemngal ƴeewndo :',
    groupPulaar: 'Calɗi Pulaar / Pular / Fulfulde',
    groupAfrica: 'Ɗemɗe Afrik',
    groupWorld: 'Ɗemɗe winndere',
    translating: 'Nana fira…',
    bilingualOn: 'Ɗemɗe ɗiɗi : Pulaar + ɗemngal cuɓangal',
    bilingualOff: 'Hollir e ɗemɗe ɗiɗi (Pulaar + ɗemngal cuɓangal)',
    startThemePrefix: 'Fuɗɗo e',
    creatingTitlePrefix: 'Nana hebla naamnal kesal e',
    creatingDesc: 'Natal laaɓtungal, cuɓe 4 e daande laaɓtunde…',
    retryAi: 'Etito kadi',
    instantQuestion: 'Naamnal yaawngal',
    listenQuestionBtn: 'Heɗo naamnal ngal e cuɓe ɗee',
    stopListeningBtn: 'Dartin daande',
    pulaarVoiceTag: 'Daande Pulaar',
    listenChoiceAria: 'Heɗo ndee jaabawol ko adii cuɓagol',
    subtitlesOn: 'Binndi les ina ngoodi',
    subtitlesOff: 'Binndi les',
    subtitlePrefix: 'Binndol laaɓtungol :',
    nonReaderHint: 'Meem maande daande sara kala jaabawol ngam heɗaade ɗum ko adii nde cuɓoto-ɗaa.',
    correctTitle: 'A feewnii ! A jaaraama.',
    wrongPrefix: 'Jaabawol feewngol :',
    listenExplanation: 'Heɗo firo ngoo',
    nextQuestionBtn: 'Naamnal garowal (∞)',
    backToThemes: '← Rutto to toɓɓe 6',
    skipQuestionBtn: 'Naamnal kesal goɗngal',
    themes: {
      patrimoine: {
        title: 'Ndonu & Maadiiji Afrik',
        subtitle: 'Juulirde Jenney, Tassili, Lalibela, Sansibaar, Fuuta-Jalon, Simbaabuwe e gure ɓooyɗe.',
        badge: 'Ndonu & Daartol · ∞',
      },
      artisanat: {
        title: 'Ñeeñal maamiraaɓe & Golle junngo',
        subtitle: 'Sehol leɗɗe (golle Papa Malick Dieng), canyol, baylo, mahngo loopal, sakke e hoddu.',
        badge: 'Ñeeñal · ∞',
      },
      voix_pulaar: {
        title: 'Faamde daande & Ɗemngal Pulaar',
        subtitle: 'Daande Pulaar tagaaɗo : calminɗe, kelme nguurndam e limooje alaa keeri.',
        badge: 'Daande Pulaar · ∞',
      },
      pays_monde: {
        title: 'Deewle, Laamorɗe & Leyɗeele 195 winndere',
        subtitle: 'Deewle laaɓtuɗe, laamorɗe, maayooji e pine leyɗeele 195 winndere ndee.',
        badge: 'Leyɗeele 195 · ∞',
      },
      nature_vie: {
        title: 'Nguurndam ñalnde kala, Tagoore & Daabaaji',
        subtitle: 'Ɓokki, maŋŋgo, follere, kare, foonye, daabaaji ladde, maayooji, kosam e ataaya.',
        badge: 'Tagoore & Nguurndam · ∞',
      },
      proverbes_histoire: {
        title: 'Malli (Balndi), Ɗemɗe & Daartol',
        subtitle: 'Hakkille Pulaagu, tinndi maamiraaɓe, laamuuji mawɗi Afrik e binndi Adlam.',
        badge: 'Hakkille & Daartol · ∞',
      },
    },
  },
  en: {
    kicker: 'Universal Quiz ∞ (Unlimited) · Images, Audio & All Languages',
    galleryTitle: 'Infinite Visual & Audio Quiz Generator',
    gallerySubtitle: 'Thousands of fresh questions fully translated into your language, with a clear image and audio button on every question and answer choice.',
    scoreLabel: 'Score',
    changeTheme: 'Change theme',
    langSelectorLabel: 'Quiz language:',
    groupPulaar: 'Pulaar / Pular / Fulfulde Variants',
    groupAfrica: 'African Languages',
    groupWorld: 'World Languages',
    translating: 'Translating…',
    bilingualOn: 'Bilingual active: Pulaar + selected language',
    bilingualOff: 'Show bilingual (Pulaar + selected language)',
    startThemePrefix: 'Start in',
    creatingTitlePrefix: 'Creating a brand-new question in',
    creatingDesc: 'Crisp visual, 4 icon choices, and full audio readout…',
    retryAi: 'Try again',
    instantQuestion: 'Instant question',
    listenQuestionBtn: 'Listen to question & choices',
    stopListeningBtn: 'Stop audio',
    pulaarVoiceTag: 'Pulaar Voice',
    listenChoiceAria: 'Listen to this choice before selecting',
    subtitlesOn: 'Subtitles on',
    subtitlesOff: 'Subtitles',
    subtitlePrefix: 'Synchronized caption:',
    nonReaderHint: 'Tap the speaker icon beside each answer to hear it aloud before choosing.',
    correctTitle: 'Correct! Well done.',
    wrongPrefix: 'Correct answer:',
    listenExplanation: 'Listen to explanation',
    nextQuestionBtn: 'Next question (∞)',
    backToThemes: '← Back to all 6 themes',
    skipQuestionBtn: 'New question',
    themes: {
      patrimoine: {
        title: 'African Heritage & Monuments',
        subtitle: 'Great Mosque of Djenné, Tassili n’Ajjer, Lalibela, Zanzibar, Fouta-Djalon, Great Zimbabwe and historic cities.',
        badge: 'Sites & Memory · ∞',
      },
      artisanat: {
        title: 'Ancestral Crafts & Artistry',
        subtitle: 'Wood sculpture (Papa Malick Dieng’s works), weaving, blacksmithing, pottery, leatherwork and lutes.',
        badge: 'Master Crafts · ∞',
      },
      voix_pulaar: {
        title: 'Listening & Authentic Pulaar Voice',
        subtitle: 'Authentic Pulaar voice: greetings, living vocabulary, expressions and infinite numbers.',
        badge: 'Voice & Listening · ∞',
      },
      pays_monde: {
        title: 'Flags, Capitals & 195 World Countries',
        subtitle: 'HD official flags, capitals, rivers and cultures across all 195 countries without repeating.',
        badge: '195 Countries · ∞',
      },
      nature_vie: {
        title: 'Daily Life, Nature, Plants & Wildlife',
        subtitle: 'Baobab, mango, hibiscus, shea, fonio, savanna wildlife, rivers, cuisine and everyday traditions.',
        badge: 'Nature & Life · ∞',
      },
      proverbes_histoire: {
        title: 'Proverbs (Malli), Languages & History',
        subtitle: 'Pulaagu wisdom, Tiindi tales, great African kingdoms and historic writing systems like Adlam.',
        badge: 'Wisdom & History · ∞',
      },
    },
  },
  ar: {
    kicker: 'اختبارات عالمية ∞ (بلا حدود) · صور وصوت وبكل اللغات',
    galleryTitle: 'مولّد لا نهائي للاختبارات بالصور والصوت',
    gallerySubtitle: 'آلاف الأسئلة المتجددة مترجمة بالكامل إلى لغتك، مع صورة واضحة وزر صوت لكل سؤال ولكل خيار إجابة.',
    scoreLabel: 'النتيجة',
    changeTheme: 'تغيير الموضوع',
    langSelectorLabel: 'لغة الاختبار:',
    groupPulaar: 'لهجات البولار / الفولفولدي',
    groupAfrica: 'اللغات الإفريقية',
    groupWorld: 'لغات العالم',
    translating: 'جاري الترجمة…',
    bilingualOn: 'ثنائي اللغة نشط: البولار + لغتك',
    bilingualOff: 'عرض ثنائي اللغة (البولار + لغتك)',
    startThemePrefix: 'ابدأ بلغة',
    creatingTitlePrefix: 'جاري إعداد سؤال جديد بلغة',
    creatingDesc: 'صورة واضحة و٤ خيارات مع أيقونات وقراءة صوتية كاملة…',
    retryAi: 'إعادة المحاولة',
    instantQuestion: 'سؤال فوري',
    listenQuestionBtn: 'استمع إلى السؤال والخيارات',
    stopListeningBtn: 'إيقاف القراءة',
    pulaarVoiceTag: 'صوت البولار',
    listenChoiceAria: 'استمع إلى هذا الخيار قبل الاختيار',
    subtitlesOn: 'الترجمة النصية مفعّلة',
    subtitlesOff: 'الترجمة النصية',
    subtitlePrefix: 'النص المرافق:',
    nonReaderHint: 'اضغط على أيقونة السماعة بجانب كل خيار لسماعه قبل الإجابة.',
    correctTitle: 'إجابة صحيحة! أحسنت.',
    wrongPrefix: 'الإجابة الصحيحة:',
    listenExplanation: 'استمع إلى الشرح',
    nextQuestionBtn: 'السؤال التالي (∞)',
    backToThemes: '← العودة إلى المواضيع الستة',
    skipQuestionBtn: 'سؤال جديد',
    themes: {
      patrimoine: { title: 'التراث والمعالم الإفريقية', subtitle: 'مسجد جيني، طاسيلي ناجر، لاليبيلا، زنجبار، فوتا جالون وزيمبابوي العظمى.', badge: 'التراث · ∞' },
      artisanat: { title: 'الحرف التراثية والفنون', subtitle: 'النحت على الخشب (أعمال بابا مالك ديينغ)، النسيج، الحدادة، الفخار والجلد.', badge: 'الحرف · ∞' },
      voix_pulaar: { title: 'الاستماع وصوت البولار الأصيل', subtitle: 'تحيات، مفردات حية، وأرقام غير محدودة بصوت البولار الأصيل.', badge: 'الصوت · ∞' },
      pays_monde: { title: 'الأعلام والعواصم و١٩٥ دولة', subtitle: 'أعلام رسمية عالية الدقة وعواصم وثقافات ١٩٥ دولة حول العالم.', badge: '١٩٥ دولة · ∞' },
      nature_vie: { title: 'الحياة اليومية والطبيعة والحيوانات', subtitle: 'الباوباب، المانجو، الكركديه، الشيا، الفونيو، والحياة البرية الإفريقية.', badge: 'الطبيعة · ∞' },
      proverbes_histoire: { title: 'الأمثال واللغات والتاريخ', subtitle: 'حكم البولاغو، حكايات تيندي، الممالك الإفريقية وخط أدلام.', badge: 'الحكمة والتاريخ · ∞' },
    },
  },
  zh: {
    kicker: '全球无限问答 ∞ · 图文语音 · 支持世界所有语言',
    galleryTitle: '无限图文语音问答生成器',
    gallerySubtitle: '数千道全新题目完整翻译为您的语言，每道题与每个选项均配有清晰图片和语音朗读。',
    scoreLabel: '得分',
    changeTheme: '切换主题',
    langSelectorLabel: '问答语言：',
    groupPulaar: '普拉尔语 / 富拉语方言',
    groupAfrica: '非洲语言',
    groupWorld: '世界语言',
    translating: '正在翻译…',
    bilingualOn: '双语模式已开启：普拉尔语 + 当前语言',
    bilingualOff: '开启双语显示（普拉尔语 + 当前语言）',
    startThemePrefix: '开始使用',
    creatingTitlePrefix: '正在生成新题目：',
    creatingDesc: '清晰图片、图标选项与完整语音朗读…',
    retryAi: '重试',
    instantQuestion: '即时出题',
    listenQuestionBtn: '朗读题目和全部选项',
    stopListeningBtn: '停止朗读',
    pulaarVoiceTag: '普拉尔语语音',
    listenChoiceAria: '选择前先听此选项',
    subtitlesOn: '字幕已开启',
    subtitlesOff: '字幕',
    subtitlePrefix: '同步字幕：',
    nonReaderHint: '点击每个选项旁的喇叭图标，即可先听朗读再作答。',
    correctTitle: '回答正确！太棒了。',
    wrongPrefix: '正确答案：',
    listenExplanation: '听取文化解析',
    nextQuestionBtn: '下一题 (∞)',
    backToThemes: '← 返回全部6个主题',
    skipQuestionBtn: '换一道新题',
    themes: {
      patrimoine: { title: '非洲遗产与历史建筑', subtitle: '杰内大清真寺、塔西利岩画、拉利贝拉、桑给巴尔、富塔贾隆与大津巴布韦。', badge: '遗产 · ∞' },
      artisanat: { title: '传统工艺与手工艺术', subtitle: '木雕艺术（帕帕·马利克·迪昂作品）、织布、铁艺、陶器与皮革工艺。', badge: '工艺 · ∞' },
      voix_pulaar: { title: '普拉尔语原声听力', subtitle: '纯正普拉尔语问候、日常词汇与无限数字听力练习。', badge: '语音 · ∞' },
      pays_monde: { title: '国旗、首都与全球195国', subtitle: '高清国旗、首都、河流与世界195国文化百科。', badge: '195国 · ∞' },
      nature_vie: { title: '日常生活、自然、植物与动物', subtitle: '猴面包树、芒果、洛神花、乳木果、福尼奥谷与草原生态。', badge: '自然 · ∞' },
      proverbes_histoire: { title: '谚语、语言与非洲历史', subtitle: '普拉古智慧、民间故事、非洲古王国与阿德拉姆文字。', badge: '智慧与历史 · ∞' },
    },
  },
  ru: {
    kicker: 'Универсальная викторина ∞ · Изображения, звук и все языки',
    galleryTitle: 'Бесконечный генератор аудио- и фото-викторин',
    gallerySubtitle: 'Тысячи новых вопросов с полным переводом, чёткими изображениями и озвучкой каждого вопроса и варианта ответа.',
    scoreLabel: 'Счёт',
    changeTheme: 'Сменить тему',
    langSelectorLabel: 'Язык викторины:',
    groupPulaar: 'Диалекты Пулаар / Фульфульде',
    groupAfrica: 'Африканские языки',
    groupWorld: 'Мировые языки',
    translating: 'Перевод…',
    bilingualOn: 'Двуязычный режим: Пулаар + выбранный язык',
    bilingualOff: 'Двуязычный режим (Пулаар + выбранный язык)',
    startThemePrefix: 'Начать на:',
    creatingTitlePrefix: 'Создание нового вопроса на языке',
    creatingDesc: 'Чёткое изображение, иконки и полная озвучка…',
    retryAi: 'Повторить',
    instantQuestion: 'Быстрый вопрос',
    listenQuestionBtn: 'Прослушать вопрос и варианты',
    stopListeningBtn: 'Остановить озвучку',
    pulaarVoiceTag: 'Голос Пулаар',
    listenChoiceAria: 'Прослушать этот вариант ответа',
    subtitlesOn: 'Субтитры включены',
    subtitlesOff: 'Субтитры',
    subtitlePrefix: 'Синхронные субтитры:',
    nonReaderHint: 'Нажмите значок динамика рядом с любым вариантом, чтобы прослушать его перед выбором.',
    correctTitle: 'Верно! Отлично.',
    wrongPrefix: 'Правильный ответ:',
    listenExplanation: 'Прослушать объяснение',
    nextQuestionBtn: 'Следующий вопрос (∞)',
    backToThemes: '← К 6 темам',
    skipQuestionBtn: 'Новый вопрос',
    themes: {
      patrimoine: { title: 'Наследие и памятники Африки', subtitle: 'Великая мечеть Дженне, Тассили, Лалибела, Занзибар, Фута-Джаллон и Большой Зимбабве.', badge: 'Наследие · ∞' },
      artisanat: { title: 'Традиционные ремёсла и искусство', subtitle: 'Резьба по дереву (работы Папа Малика Дьенга), ткачество, кузнечное дело и керамика.', badge: 'Ремёсла · ∞' },
      voix_pulaar: { title: 'Аудирование и голос Пулаар', subtitle: 'Подлинный голос Пулаар: приветствия, живая лексика и бесконечные числа.', badge: 'Голос · ∞' },
      pays_monde: { title: 'Флаги, столицы и 195 стран мира', subtitle: 'Официальные флаги HD, столицы и культуры 195 стран мира.', badge: '195 стран · ∞' },
      nature_vie: { title: 'Повседневная жизнь, природа и животные', subtitle: 'Баобаб, манго, гибискус, ши, фонио, природа и традиции.', badge: 'Природа · ∞' },
      proverbes_histoire: { title: 'Пословицы, языки и история', subtitle: 'Мудрость Пулаагу, сказки Тиинди, африканские королевства и письмо Адлам.', badge: 'История · ∞' },
    },
  },
};

function mapUiLangToQuizLangCode(uiLang: UILanguage): string {
  if (uiLang === 'ff') return 'ff-ft';
  if (uiLang === 'en') return 'en';
  if (uiLang === 'ar') return 'ar';
  if (uiLang === 'zh') return 'zh';
  if (uiLang === 'ru') return 'ru';
  return 'fr';
}

interface QuizCountryEntry {
  cca2: string;
  nameFr: string;
  namePulaar?: string | null;
  capitalFr: string;
  continent: string;
  subregionFr: string;
  flagEmoji: string;
}

type NatureVisualId =
  | 'baobab'
  | 'mangue'
  | 'bissap'
  | 'mil'
  | 'arachide'
  | 'karite'
  | 'pirogue'
  | 'calebasse'
  | 'ataaya'
  | 'fonio';

type CraftVisualId = 'forge' | 'tissage' | 'poterie' | 'cuir' | 'banco' | 'hoddu';

const HERITAGE_KEYS: HeritageSceneKey[] = [
  'fuuta-tooro',
  'mali-djenne',
  'guinee-fouta-djalon',
  'afrique-nord-oasis',
  'algerie-tassili',
  'cameroun-adamaoua',
  'bassin-congo',
  'ethiopie-lalibela',
  'zanzibar-kenya',
  'grand-zimbabwe',
  'namibie-afrique-sud',
];

const NATURE_KEYS: NatureVisualId[] = [
  'baobab',
  'mangue',
  'bissap',
  'mil',
  'arachide',
  'karite',
  'pirogue',
  'calebasse',
  'ataaya',
  'fonio',
];

const CRAFT_KEYS: CraftVisualId[] = ['forge', 'tissage', 'poterie', 'cuir', 'banco', 'hoddu'];

const DEFAULT_OPTION_ICONS: Record<MediaQuizThemeId, string[]> = {
  patrimoine: ['🏛️', '🕌', '⛰️', '🌊'],
  artisanat: ['🪵', '🧵', '🔨', '🏺'],
  voix_pulaar: ['🗣️', '🌿', '🤝', '✨'],
  pays_monde: ['🌍', '🧭', '🗺️', '🏳️'],
  nature_vie: ['🌳', '🥭', '🌺', '🌾'],
  proverbes_histoire: ['📜', '👑', '🕊️', '🌙'],
};

interface QuizVisualSpec {
  mode: 'heritage' | 'photo' | 'flag' | 'nature' | 'craft' | 'voice_wave';
  photoUrl?: string | null;
  placeId?: HeritageSceneKey;
  natureMotif?: NatureVisualId;
  craftMotif?: CraftVisualId;
  cca2?: string;
  continent?: string;
  subregionFr?: string;
  flagEmoji?: string;
  pulaarDisplay?: string;
  caption: string;
}

interface ActiveQuizQuestion {
  id: string;
  theme: MediaQuizThemeId;
  topicTag: string;
  languageCode: string;
  categoryLabel: string;
  question: string;
  options: string[];
  optionVisualCues: string[];
  optionFlagCodes?: string[];
  correctIndex: number;
  explanation: string;
  subtitleCaption: string;
  pulaarQuestion?: string;
  pulaarOptions?: string[];
  pulaarExplanation?: string;
  pulaarAudioText?: string;
  visual: QuizVisualSpec;
}

const THEME_META_LIST: Array<{
  id: MediaQuizThemeId;
  icon: React.FC<{ className?: string }>;
  previewPhoto?: string;
  previewPlaceId?: HeritageSceneKey;
  previewNature?: NatureVisualId;
}> = [
  { id: 'patrimoine', icon: Landmark, previewPhoto: westDjenneImg, previewPlaceId: 'mali-djenne' },
  { id: 'artisanat', icon: Hammer, previewPhoto: '/assets/aistudio/05_sculptures_decoratives_7e3e986c.jpg', previewPlaceId: 'fuuta-tooro' },
  { id: 'voix_pulaar', icon: Volume2, previewPhoto: heroSahelImg, previewPlaceId: 'fuuta-tooro' },
  { id: 'pays_monde', icon: Globe2, previewPlaceId: 'zanzibar-kenya' },
  { id: 'nature_vie', icon: Leaf, previewNature: 'baobab' },
  { id: 'proverbes_histoire', icon: ScrollText, previewPhoto: tinndiHeritageImg, previewPlaceId: 'afrique-nord-oasis' },
];

const FALLBACK_COUNTRIES: QuizCountryEntry[] = [
  { cca2: 'SN', nameFr: 'Sénégal', namePulaar: 'Senegaal', capitalFr: 'Dakar', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇸🇳' },
  { cca2: 'GN', nameFr: 'Guinée', namePulaar: 'Gine', capitalFr: 'Conakry', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇬🇳' },
  { cca2: 'ML', nameFr: 'Mali', namePulaar: 'Maali', capitalFr: 'Bamako', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇲🇱' },
  { cca2: 'MR', nameFr: 'Mauritanie', namePulaar: 'Muritani', capitalFr: 'Nouakchott', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇲🇷' },
  { cca2: 'NE', nameFr: 'Niger', namePulaar: 'Niiseer', capitalFr: 'Niamey', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇳🇪' },
  { cca2: 'CM', nameFr: 'Cameroun', namePulaar: 'Kameruun', capitalFr: 'Yaoundé', continent: 'Afrique', subregionFr: 'Afrique centrale', flagEmoji: '🇨🇲' },
  { cca2: 'NG', nameFr: 'Nigeria', namePulaar: 'Nijeeriya', capitalFr: 'Abuja', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇳🇬' },
  { cca2: 'BF', nameFr: 'Burkina Faso', namePulaar: 'Burkinaa Faso', capitalFr: 'Ouagadougou', continent: 'Afrique', subregionFr: 'Afrique de l’Ouest', flagEmoji: '🇧🇫' },
  { cca2: 'ET', nameFr: 'Éthiopie', capitalFr: 'Addis-Abeba', continent: 'Afrique', subregionFr: 'Afrique de l’Est', flagEmoji: '🇪🇹' },
  { cca2: 'TZ', nameFr: 'Tanzanie', capitalFr: 'Dodoma', continent: 'Afrique', subregionFr: 'Afrique de l’Est', flagEmoji: '🇹🇿' },
  { cca2: 'MA', nameFr: 'Maroc', capitalFr: 'Rabat', continent: 'Afrique', subregionFr: 'Afrique du Nord', flagEmoji: '🇲🇦' },
  { cca2: 'DZ', nameFr: 'Algérie', capitalFr: 'Alger', continent: 'Afrique', subregionFr: 'Afrique du Nord', flagEmoji: '🇩🇿' },
  { cca2: 'FR', nameFr: 'France', namePulaar: 'Farayse', capitalFr: 'Paris', continent: 'Europe', subregionFr: 'Europe de l’Ouest', flagEmoji: '🇫🇷' },
  { cca2: 'JP', nameFr: 'Japon', capitalFr: 'Tokyo', continent: 'Asie', subregionFr: 'Asie de l’Est', flagEmoji: '🇯🇵' },
  { cca2: 'BR', nameFr: 'Brésil', capitalFr: 'Brasília', continent: 'Amériques', subregionFr: 'Amérique du Sud', flagEmoji: '🇧🇷' },
  { cca2: 'CA', nameFr: 'Canada', capitalFr: 'Ottawa', continent: 'Amériques', subregionFr: 'Amérique du Nord', flagEmoji: '🇨🇦' },
];

// =========================================================================
// BOTANICAL & CRAFT INLINE SVGS (GUARANTEED NEVER BLANK)
// =========================================================================
const NatureIllustrationSvg: React.FC<{ motif: NatureVisualId; className?: string }> = ({
  motif,
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
    <defs>
      <linearGradient id={`nat-bg-${motif}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#08281D" />
        <stop offset="52%" stopColor="#144535" />
        <stop offset="100%" stopColor="#26543D" />
      </linearGradient>
      <radialGradient id={`nat-glow-${motif}`} cx="62%" cy="32%" r="55%">
        <stop offset="0%" stopColor="#F2CE7A" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#08281D" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="800" height="380" fill={`url(#nat-bg-${motif})`} />
    <rect width="800" height="380" fill={`url(#nat-glow-${motif})`} />
    <rect x="24" y="20" width="752" height="340" rx="14" fill="none" stroke="#D4B059" strokeWidth="1" opacity="0.28" />

    {motif === 'baobab' && (
      <g>
        <ellipse cx="400" cy="316" rx="260" ry="26" fill="#0B1F17" opacity="0.7" />
        <path d="M352 316 Q362 215 356 165 L312 132 M368 164 L344 108 M400 162 L400 98 M432 165 L462 110 M444 170 L492 136 M446 316 Q436 218 442 165 Z" fill="#8C5B2B" stroke="#6E441E" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M350 316 C356 250 356 205 362 162 L438 162 C444 205 444 250 452 316 Z" fill="#9E6A36" />
        <g fill="#2E7D54" opacity="0.92">
          <ellipse cx="322" cy="116" rx="58" ry="28" />
          <ellipse cx="400" cy="96" rx="76" ry="34" />
          <ellipse cx="480" cy="120" rx="60" ry="28" />
        </g>
        <line x1="334" y1="142" x2="334" y2="176" stroke="#D4B059" strokeWidth="2" />
        <ellipse cx="334" cy="186" rx="11" ry="18" fill="#C49A52" />
        <line x1="468" y1="146" x2="468" y2="180" stroke="#D4B059" strokeWidth="2" />
        <ellipse cx="468" cy="190" rx="11" ry="18" fill="#C49A52" />
      </g>
    )}
    {motif === 'mangue' && (
      <g>
        <path d="M260 110 Q380 86 520 120" stroke="#6E4A24" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M350 104 Q312 132 292 166 Q336 154 366 122 Z" fill="#2A7A4F" />
        <path d="M430 108 Q476 132 508 162 Q462 158 424 128 Z" fill="#358C5B" />
        <path d="M366 126 C322 146 312 222 350 264 C382 296 426 276 428 228 C430 176 402 126 366 126 Z" fill="#E38B29" stroke="#F4D078" strokeWidth="2" />
        <path d="M434 148 C400 166 394 232 426 270 C454 298 494 282 496 238 C498 192 470 148 434 148 Z" fill="#C9582A" stroke="#F4D078" strokeWidth="2" />
      </g>
    )}
    {motif === 'bissap' && (
      <g>
        <path d="M400 326 Q396 240 402 170" stroke="#2D7A4D" strokeWidth="7" fill="none" />
        <g transform="translate(402 162)">
          <path d="M0 0 C-36 -28 -68 -18 -72 18 C-74 44 -34 52 0 18 Z" fill="#9E1C35" stroke="#E8B872" strokeWidth="1.5" />
          <path d="M0 0 C36 -28 68 -18 72 18 C74 44 34 52 0 18 Z" fill="#B5223E" stroke="#E8B872" strokeWidth="1.5" />
          <path d="M0 0 C-42 -58 -12 -92 20 -74 C46 -58 28 -18 0 0 Z" fill="#8C172E" stroke="#E8B872" strokeWidth="1.5" />
          <path d="M0 0 C42 -58 12 -92 -20 -74 C-46 -58 -28 -18 0 0 Z" fill="#A81F3A" stroke="#E8B872" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="14" fill="#590B1A" />
        </g>
      </g>
    )}
    {motif === 'mil' && (
      <g>
        {[-105, -35, 35, 105].map((dx) => (
          <g key={dx} transform={`translate(${400 + dx} 290) rotate(${dx * 0.1})`}>
            <line x1="0" y1="30" x2="0" y2="-165" stroke="#85A154" strokeWidth="5" />
            <ellipse cx="0" cy="-152" rx="15" ry="52" fill="#D8AF56" stroke="#8C621E" strokeWidth="1.5" />
          </g>
        ))}
      </g>
    )}
    {motif === 'arachide' && (
      <g>
        <g transform="translate(320 205) rotate(-18)">
          <path d="M-75 0 C-75 -32 -32 -36 0 -18 C32 -36 75 -32 75 0 C75 32 32 36 0 18 C-32 36 -75 32 -75 0 Z" fill="#D6A962" stroke="#8E6327" strokeWidth="3" />
        </g>
        <g transform="translate(470 225) rotate(14)">
          <path d="M-70 0 C-70 -30 -30 -34 0 -16 C30 -34 70 -30 70 0 C70 30 30 34 0 16 C-30 34 -70 30 -70 0 Z" fill="#C99A52" stroke="#855A22" strokeWidth="3" />
        </g>
      </g>
    )}
    {motif === 'karite' && (
      <g>
        <ellipse cx="350" cy="232" rx="36" ry="44" fill="#6E4020" stroke="#D4B059" strokeWidth="2" />
        <path d="M406 232 C406 280 524 280 524 232 Z" fill="#7D4921" stroke="#E6C677" strokeWidth="2" />
        <ellipse cx="465" cy="232" rx="59" ry="18" fill="#F2DFAC" stroke="#D4B059" strokeWidth="2" />
      </g>
    )}
    {motif === 'pirogue' && (
      <g>
        <rect x="24" y="218" width="752" height="142" rx="10" fill="#174D47" opacity="0.88" />
        <circle cx="576" cy="116" r="44" fill="#F6D47F" opacity="0.88" />
        <path d="M180 232 Q390 278 618 228 L576 266 Q390 296 218 264 Z" fill="#8E5424" stroke="#EED285" strokeWidth="2.5" />
      </g>
    )}
    {motif === 'calebasse' && (
      <g>
        <path d="M250 184 C250 294 550 294 550 184 Z" fill="#A9692C" stroke="#EED285" strokeWidth="3" />
        <ellipse cx="400" cy="184" rx="150" ry="38" fill="#FAF6EB" stroke="#D4B059" strokeWidth="3" />
        <line x1="452" y1="184" x2="552" y2="96" stroke="#854D1E" strokeWidth="10" strokeLinecap="round" />
      </g>
    )}
    {motif === 'ataaya' && (
      <g>
        <ellipse cx="400" cy="288" rx="210" ry="28" fill="#B58E3C" stroke="#F0D790" strokeWidth="2.5" />
        <path d="M294 268 C274 220 292 170 342 162 C392 170 408 220 388 268 Z" fill="#C9A34E" stroke="#5E4212" strokeWidth="2" />
        {[460, 520].map((gx) => (
          <g key={gx}>
            <path d={`M${gx - 18} 214 L${gx - 14} 276 H${gx + 14} L${gx + 18} 214 Z`} fill="#B56A24" stroke="#EED285" strokeWidth="2" />
            <ellipse cx={gx} cy="214" rx="18" ry="6" fill="#FAF2DC" />
          </g>
        ))}
      </g>
    )}
    {motif === 'fonio' && (
      <g>
        <path d="M280 198 C286 286 514 286 520 198 Z" fill="#8C5324" stroke="#E5C675" strokeWidth="2.5" />
        <ellipse cx="400" cy="198" rx="120" ry="32" fill="#E8D29B" stroke="#C49A45" strokeWidth="2" />
      </g>
    )}
  </svg>
);

const CraftIllustrationSvg: React.FC<{ motif: CraftVisualId; className?: string }> = ({
  motif,
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
    <defs>
      <linearGradient id={`cr-bg-${motif}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#09251B" />
        <stop offset="55%" stopColor="#1B3E2F" />
        <stop offset="100%" stopColor="#3B2B18" />
      </linearGradient>
    </defs>
    <rect width="800" height="380" fill={`url(#cr-bg-${motif})`} />
    <rect x="24" y="20" width="752" height="340" rx="14" fill="none" stroke="#D4B059" strokeWidth="1" opacity="0.3" />
    {motif === 'tissage' && (
      <g>
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <g key={row} transform={`translate(110 ${54 + row * 46})`}>
            <rect width="580" height="38" rx="3" fill={row % 2 === 0 ? '#123A52' : '#7A3E1D'} stroke="#E5C675" strokeWidth="1.2" />
            {[40, 140, 240, 340, 440, 520].map((x) => (
              <path key={x} d={`M${x} 19 L${x + 18} 6 L${x + 36} 19 L${x + 18} 32 Z`} fill="#EED285" opacity="0.85" />
            ))}
          </g>
        ))}
      </g>
    )}
    {motif === 'forge' && (
      <g>
        <path d="M260 220 H536 L500 256 H300 Z M340 256 H460 L488 308 H312 Z" fill="#2A3439" stroke="#D4B059" strokeWidth="2" />
        <line x1="250" y1="120" x2="420" y2="195" stroke="#9C6530" strokeWidth="12" strokeLinecap="round" />
        <rect x="396" y="160" width="76" height="34" rx="6" transform="rotate(24 434 177)" fill="#4B5563" stroke="#EED285" strokeWidth="2" />
      </g>
    )}
    {motif === 'poterie' && (
      <g>
        <ellipse cx="305" cy="242" rx="62" ry="56" fill="#A6532A" stroke="#E5C675" strokeWidth="2" />
        <ellipse cx="430" cy="228" rx="82" ry="74" fill="#B85E30" stroke="#EED285" strokeWidth="2.5" />
        <rect x="392" y="128" width="76" height="36" rx="8" fill="#9E4B22" stroke="#EED285" strokeWidth="2.5" />
      </g>
    )}
    {motif === 'cuir' && (
      <g>
        <rect x="260" y="96" width="280" height="196" rx="22" fill="#7D3B1D" stroke="#E5C675" strokeWidth="3" />
        <path d="M260 156 L400 218 L540 156" fill="#964924" stroke="#EED285" strokeWidth="2.5" />
        <circle cx="400" cy="212" r="24" fill="#0D3B2E" stroke="#EED285" strokeWidth="2.5" />
      </g>
    )}
    {motif === 'banco' && (
      <g>
        <path d="M160 310 V172 L220 120 L280 172 V310 Z" fill="#B57537" stroke="#EED285" strokeWidth="2" />
        <path d="M270 310 V142 L380 86 L490 142 V310 Z" fill="#C98842" stroke="#EED285" strokeWidth="2.5" />
        <path d="M480 310 V178 L555 128 L630 178 V310 Z" fill="#A6682D" stroke="#EED285" strokeWidth="2" />
      </g>
    )}
    {motif === 'hoddu' && (
      <g>
        <line x1="220" y1="190" x2="560" y2="190" stroke="#9C622C" strokeWidth="14" strokeLinecap="round" />
        <ellipse cx="496" cy="190" rx="92" ry="54" fill="#B87435" stroke="#EED285" strokeWidth="3" />
        <ellipse cx="484" cy="190" rx="58" ry="34" fill="#E8CFA0" stroke="#7A481B" strokeWidth="2" />
      </g>
    )}
  </svg>
);

function resolveVisualFromAiResponse(params: {
  theme: MediaQuizThemeId;
  photoUrl?: string | null;
  photoCaption?: string;
  fallbackVisualKey?: string;
  pulaarAudioText?: string;
  countrySeed?: QuizCountryEntry | null;
}): QuizVisualSpec {
  const { theme, photoUrl, photoCaption, fallbackVisualKey, pulaarAudioText, countrySeed } = params;
  const key = (fallbackVisualKey || '').toLowerCase();

  if (theme === 'pays_monde' && countrySeed?.cca2) {
    return {
      mode: 'flag',
      photoUrl: photoUrl || null,
      cca2: countrySeed.cca2,
      continent: countrySeed.continent,
      subregionFr: countrySeed.subregionFr,
      flagEmoji: countrySeed.flagEmoji,
      caption: photoCaption || `${countrySeed.subregionFr} · ${countrySeed.continent}`,
    };
  }

  if (theme === 'voix_pulaar') {
    return {
      mode: 'voice_wave',
      pulaarDisplay: pulaarAudioText || 'Pulaar · Jam tan !',
      caption: 'Pulaar',
    };
  }

  if (NATURE_KEYS.includes(key as NatureVisualId)) {
    return {
      mode: photoUrl ? 'photo' : 'nature',
      photoUrl: photoUrl || null,
      natureMotif: key as NatureVisualId,
      caption: photoCaption || 'Nature',
    };
  }

  if (CRAFT_KEYS.includes(key as CraftVisualId)) {
    return {
      mode: photoUrl ? 'photo' : 'craft',
      photoUrl: photoUrl || null,
      craftMotif: key as CraftVisualId,
      caption: photoCaption || 'Artisanat',
    };
  }

  const placeId: HeritageSceneKey = HERITAGE_KEYS.includes(key as HeritageSceneKey)
    ? (key as HeritageSceneKey)
    : theme === 'patrimoine'
    ? 'mali-djenne'
    : 'fuuta-tooro';

  return {
    mode: photoUrl ? 'photo' : 'heritage',
    photoUrl: photoUrl || null,
    placeId,
    caption: photoCaption || 'Patrimoine',
  };
}

function buildInstantLocalQuestion(
  theme: MediaQuizThemeId,
  countries: QuizCountryEntry[],
  lang: QuizLanguageOption,
  seq: number
): ActiveQuizQuestion {
  const isPulaar = Boolean(lang.isPulaar);

  if (theme === 'pays_monde') {
    const pool = countries.length >= 8 ? countries : FALLBACK_COUNTRIES;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = [...pool]
      .filter((c) => c.cca2 !== target.cca2)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const all = [target, ...distractors].sort(() => Math.random() - 0.5);
    const correctIndex = all.findIndex((c) => c.cca2 === target.cca2);

    return {
      id: `local-country-${target.cca2}-${seq}`,
      theme,
      topicTag: target.nameFr,
      languageCode: lang.code,
      categoryLabel: isPulaar ? `Deewol leydi · ${target.continent}` : `Drapeau officiel · ${target.continent}`,
      question: isPulaar
        ? `Hol leydi jeyi ngol deewol (${target.subregionFr}) ?`
        : `À quel pays du monde appartient ce drapeau officiel (${target.subregionFr}) ?`,
      options: all.map((c) => (isPulaar && c.namePulaar ? c.namePulaar : c.nameFr)),
      optionVisualCues: all.map((c) => c.flagEmoji || '🌍'),
      optionFlagCodes: all.map((c) => c.cca2),
      correctIndex,
      explanation: isPulaar
        ? `Ngol ko deewol ${target.namePulaar || target.nameFr}, laamorgo mum ko ${target.capitalFr}.`
        : `Il s’agit du drapeau officiel de ${target.nameFr}${target.namePulaar ? ` (${target.namePulaar} en Pulaar)` : ''}, capitale : ${target.capitalFr}.`,
      subtitleCaption: isPulaar ? `Deewol · ${target.subregionFr}` : `Drapeau officiel · ${target.subregionFr}`,
      pulaarAudioText: target.namePulaar || target.nameFr,
      visual: {
        mode: 'flag',
        cca2: target.cca2,
        continent: target.continent,
        subregionFr: target.subregionFr,
        flagEmoji: target.flagEmoji,
        caption: target.subregionFr,
      },
    };
  }

  if (theme === 'voix_pulaar') {
    const nums = [5, 7, 10, 15, 20, 25, 30, 50, 75, 100, 200, 500, 1000, 2000, 5000];
    const target = nums[Math.floor(Math.random() * nums.length)];
    const others = nums.filter((n) => n !== target).sort(() => Math.random() - 0.5).slice(0, 3);
    const all = [target, ...others].sort(() => Math.random() - 0.5);
    const pulaarWord = numberToPulaar(target);
    return {
      id: `local-voice-${target}-${seq}`,
      theme,
      topicTag: `Nombre ${target}`,
      languageCode: lang.code,
      categoryLabel: isPulaar ? 'Daande Pulaar · Limooje' : 'Voix Pulaar · Nombres',
      question: isPulaar
        ? `Heɗo daande Pulaar : hol limoore woni « ${pulaarWord} » ?`
        : 'Écoutez la voix Pulaar : quel nombre vient d’être prononcé ?',
      options: all.map((n) =>
        isPulaar ? `${n.toLocaleString('fr-FR')} (${numberToPulaar(n)})` : `${n.toLocaleString('fr-FR')} (${numberToFrench(n)})`
      ),
      optionVisualCues: ['1️⃣', '2️⃣', '3️⃣', '4️⃣'],
      correctIndex: all.indexOf(target),
      explanation: isPulaar
        ? `E Pulaar, « ${pulaarWord} » ko ${target.toLocaleString('fr-FR')}.`
        : `En Pulaar, « ${pulaarWord} » correspond exactement à ${target.toLocaleString('fr-FR')} (${numberToFrench(target)}).`,
      subtitleCaption: `Pulaar : « ${pulaarWord} »`,
      pulaarAudioText: pulaarWord,
      visual: {
        mode: 'voice_wave',
        pulaarDisplay: pulaarWord,
        caption: 'Pulaar',
      },
    };
  }

  const proverb = CULTURE_LIBRARY[seq % CULTURE_LIBRARY.length];
  const others = CULTURE_LIBRARY.filter((c) => c.id !== proverb.id).slice(0, 3);
  const all = [proverb, ...others].sort(() => Math.random() - 0.5);
  return {
    id: `local-cult-${proverb.id}-${seq}`,
    theme,
    topicTag: proverb.titleFr,
    languageCode: lang.code,
    categoryLabel: isPulaar ? `Malli · ${proverb.variantOrigin}` : `Sagesse · ${proverb.variantOrigin}`,
    question: isPulaar
      ? `Hol ko ngal malli firti : « ${proverb.pulaarText} » ?`
      : `Quel est le sens de cette parole pulaar : « ${proverb.pulaarText} » ?`,
    options: all.map((c) => (isPulaar ? c.commentaryFf : c.titleFr)),
    optionVisualCues: DEFAULT_OPTION_ICONS[theme],
    correctIndex: all.findIndex((c) => c.id === proverb.id),
    explanation: isPulaar ? proverb.commentaryFf : `${proverb.frenchText} — ${proverb.commentaryFr}`,
    subtitleCaption: `« ${proverb.pulaarText} »`,
    pulaarAudioText: proverb.pulaarText,
    visual: {
      mode: 'photo',
      photoUrl: theme === 'artisanat' ? '/assets/aistudio/05_sculptures_decoratives_7e3e986c.jpg' : westDjenneImg,
      placeId: 'mali-djenne',
      caption: proverb.variantOrigin,
    },
  };
}

// =========================================================================
// MAIN COMPONENT: QUIZ UNIVERSELS ∞ (100% MULTILINGUE · ACCESSIBLE NON-LECTEURS)
// =========================================================================

interface UnlimitedMediaQuizWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
}

export const UnlimitedMediaQuizWorkspace: React.FC<UnlimitedMediaQuizWorkspaceProps> = ({
  uiLanguage,
  billingToken,
}) => {
  const {
    blindVoiceMode,
    deafVisualSignMode,
    hapticNavigate,
    hapticSuccess,
    hapticError,
    emitVisualSignal,
  } = useTheme();

  const [countries, setCountries] = useState<QuizCountryEntry[]>(FALLBACK_COUNTRIES);
  const [selectedTheme, setSelectedTheme] = useState<MediaQuizThemeId | null>(null);
  const [quizLangCode, setQuizLangCode] = useState<string>(() =>
    mapUiLangToQuizLangCode(uiLanguage)
  );
  const [bilingualPulaar, setBilingualPulaar] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);

  const [currentQuestion, setCurrentQuestion] = useState<ActiveQuizQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [focusedChoiceIndex, setFocusedChoiceIndex] = useState<number>(0);
  const [pulaarAutoReadNonce, setPulaarAutoReadNonce] = useState<number>(0);
  const [pulaarExpAutoReadNonce, setPulaarExpAutoReadNonce] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const avoidTopicsRef = useRef<string[]>([]);
  const seqRef = useRef(0);
  const translationCacheRef = useRef<Map<string, Partial<ActiveQuizQuestion>>>(new Map());
  const activeRequestIdRef = useRef(0);
  const prevUiLangRef = useRef<UILanguage>(uiLanguage);
  const lastAutoReadQuestionIdRef = useRef<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastTapTimeRef = useRef<number>(0);

  const activeLang = useMemo(
    () => QUIZ_LANGUAGE_OPTIONS.find((l) => l.code === quizLangCode) || QUIZ_LANGUAGE_OPTIONS[0],
    [quizLangCode]
  );

  // Pick UI copy matching either the quiz's selected language (when Pulaar/EN/AR/ZH/RU/FR) or the top-right app language
  const effectiveUiLang: UILanguage = useMemo(() => {
    if (activeLang.isPulaar) return 'ff';
    if (activeLang.code === 'en') return 'en';
    if (activeLang.code === 'ar') return 'ar';
    if (activeLang.code === 'zh') return 'zh';
    if (activeLang.code === 'ru') return 'ru';
    if (activeLang.code === 'fr') return 'fr';
    return uiLanguage;
  }, [activeLang, uiLanguage]);

  const copy = QUIZ_UI_COPY[effectiveUiLang] || QUIZ_UI_COPY.fr;
  const tts = useWebSpeechTts({ uiLanguage: effectiveUiLang });

  // Load all 195 countries silently from our server API
  useEffect(() => {
    let cancelled = false;
    fetch('/api/countries')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.countries) && data.countries.length > 20) {
          setCountries(data.countries);
        }
      })
      .catch(() => {
        // Fallback already populated
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Instantly translate active question into any selected language/variant
  const translateCurrentQuestion = useCallback(
    async (
      questionObj: ActiveQuizQuestion,
      targetLang: QuizLanguageOption,
      includeBilingual: boolean
    ) => {
      const cacheKey = `${questionObj.id}:${targetLang.code}:${includeBilingual}`;
      const cached = translationCacheRef.current.get(cacheKey);
      if (cached) {
        setCurrentQuestion((prev) =>
          prev && prev.id === questionObj.id
            ? { ...prev, ...cached, languageCode: targetLang.code }
            : prev
        );
        return;
      }

      setIsTranslating(true);
      setAiError(null);
      try {
        const resp = await fetch('/api/quiz/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            categoryLabel: questionObj.categoryLabel,
            question: questionObj.question,
            options: questionObj.options,
            explanation: questionObj.explanation,
            subtitleCaption: questionObj.subtitleCaption,
            targetLanguageCode: targetLang.code,
            targetLanguageLabel: targetLang.label,
            includePulaar: includeBilingual && !targetLang.isPulaar,
            pulaarVariantLabel: targetLang.pulaarVariantLabel || 'Pulaar du Fuuta Tooro',
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data?.question) {
          throw new Error(data?.error || 'Erreur lors de la traduction du quiz.');
        }

        const patch: Partial<ActiveQuizQuestion> = {
          languageCode: targetLang.code,
          categoryLabel: data.categoryLabel || questionObj.categoryLabel,
          question: data.question,
          options:
            Array.isArray(data.options) && data.options.length === questionObj.options.length
              ? data.options
              : questionObj.options,
          explanation: data.explanation || questionObj.explanation,
          subtitleCaption: data.subtitleCaption || data.question,
          pulaarQuestion: data.pulaarQuestion || questionObj.pulaarQuestion,
          pulaarOptions:
            Array.isArray(data.pulaarOptions) && data.pulaarOptions.length === 4
              ? data.pulaarOptions
              : questionObj.pulaarOptions,
          pulaarExplanation: data.pulaarExplanation || questionObj.pulaarExplanation,
        };
        translationCacheRef.current.set(cacheKey, patch);
        setCurrentQuestion((prev) =>
          prev && prev.id === questionObj.id ? { ...prev, ...patch } : prev
        );
      } catch (err) {
        setAiError(
          err instanceof Error ? err.message : 'Traduction momentanément indisponible.'
        );
      } finally {
        setIsTranslating(false);
      }
    },
    []
  );

  // Sync automatically whenever the user changes the top-right global app language (e.g. FF Pulaar)
  useEffect(() => {
    if (prevUiLangRef.current === uiLanguage) return;
    prevUiLangRef.current = uiLanguage;
    const mappedCode = mapUiLangToQuizLangCode(uiLanguage);
    setQuizLangCode(mappedCode);
    const nextLang = QUIZ_LANGUAGE_OPTIONS.find((l) => l.code === mappedCode);
    if (nextLang && currentQuestion) {
      void translateCurrentQuestion(currentQuestion, nextLang, bilingualPulaar);
    }
  }, [uiLanguage, currentQuestion, bilingualPulaar, translateCurrentQuestion]);

  // Generate a brand-new question dynamically via Gemini AI directly in the selected language/variant
  const generateQuestionWithAi = useCallback(
    async (
      theme: MediaQuizThemeId,
      langOpt: QuizLanguageOption = activeLang,
      withBilingual: boolean = bilingualPulaar
    ) => {
      const reqId = ++activeRequestIdRef.current;
      tts.stop();
      setIsGenerating(true);
      setAiError(null);
      setSelectedOption(null);

      let countrySeed: QuizCountryEntry | null = null;
      if (theme === 'pays_monde') {
        const pool = countries.length >= 10 ? countries : FALLBACK_COUNTRIES;
        const unseenPool = pool.filter((c) => !avoidTopicsRef.current.includes(c.nameFr));
        const pickFrom = unseenPool.length > 0 ? unseenPool : pool;
        countrySeed = pickFrom[Math.floor(Math.random() * pickFrom.length)];
      }

      try {
        const resp = await fetch('/api/quiz/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            theme,
            languageCode: langOpt.code,
            languageLabel: langOpt.label,
            bilingualPulaar: withBilingual || Boolean(langOpt.isPulaar),
            pulaarVariantLabel: langOpt.pulaarVariantLabel || 'Pulaar du Fuuta Tooro',
            avoidTopics: avoidTopicsRef.current.slice(-24),
            countrySeed,
          }),
        });

        const data = await resp.json();
        if (reqId !== activeRequestIdRef.current) return;

        if (!resp.ok || !data || !data.question || !Array.isArray(data.options)) {
          throw new Error(
            data?.error || 'Impossible de générer une nouvelle question pour le moment.'
          );
        }

        const visual = resolveVisualFromAiResponse({
          theme,
          photoUrl: data.photoUrl,
          photoCaption: data.photoCaption,
          fallbackVisualKey: data.fallbackVisualKey,
          pulaarAudioText: data.pulaarAudioText || data.pulaarQuestion,
          countrySeed: data.countrySeed || countrySeed,
        });

        const cues =
          Array.isArray(data.optionVisualCues) && data.optionVisualCues.length === 4
            ? data.optionVisualCues
            : DEFAULT_OPTION_ICONS[theme];

        const nextQ: ActiveQuizQuestion = {
          id: data.id || `ai-${theme}-${Date.now()}`,
          theme,
          topicTag: data.topicTag || theme,
          languageCode: langOpt.code,
          categoryLabel: data.categoryLabel || langOpt.label,
          question: data.question,
          options: data.options.slice(0, 4),
          optionVisualCues: cues,
          correctIndex: Math.min(3, Math.max(0, Number(data.correctIndex) || 0)),
          explanation: data.explanation || '',
          subtitleCaption: data.subtitleCaption || data.question,
          pulaarQuestion: data.pulaarQuestion || undefined,
          pulaarOptions:
            Array.isArray(data.pulaarOptions) && data.pulaarOptions.length === 4
              ? data.pulaarOptions
              : undefined,
          pulaarExplanation: data.pulaarExplanation || undefined,
          pulaarAudioText: data.pulaarAudioText || data.pulaarQuestion || undefined,
          visual,
        };

        avoidTopicsRef.current = [
          ...avoidTopicsRef.current.slice(-29),
          countrySeed?.nameFr || nextQ.topicTag,
        ];

        translationCacheRef.current.clear();
        translationCacheRef.current.set(`${nextQ.id}:${langOpt.code}:${withBilingual}`, {
          categoryLabel: nextQ.categoryLabel,
          question: nextQ.question,
          options: nextQ.options,
          explanation: nextQ.explanation,
          subtitleCaption: nextQ.subtitleCaption,
          pulaarQuestion: nextQ.pulaarQuestion,
          pulaarOptions: nextQ.pulaarOptions,
          pulaarExplanation: nextQ.pulaarExplanation,
        });

        setCurrentQuestion(nextQ);
      } catch (err) {
        if (reqId !== activeRequestIdRef.current) return;
        setAiError(
          err instanceof Error ? err.message : 'Le générateur IA est momentanément indisponible.'
        );
      } finally {
        if (reqId === activeRequestIdRef.current) {
          setIsGenerating(false);
        }
      }
    },
    [activeLang, bilingualPulaar, countries, tts]
  );

  const handleLanguageChange = (newCode: string) => {
    setQuizLangCode(newCode);
    const nextLang = QUIZ_LANGUAGE_OPTIONS.find((l) => l.code === newCode);
    if (nextLang && currentQuestion) {
      void translateCurrentQuestion(currentQuestion, nextLang, bilingualPulaar);
    }
  };

  const handleToggleBilingual = () => {
    const nextVal = !bilingualPulaar;
    setBilingualPulaar(nextVal);
    if (nextVal && currentQuestion && !currentQuestion.pulaarQuestion && !activeLang.isPulaar) {
      void translateCurrentQuestion(currentQuestion, activeLang, true);
    }
  };

  const handleSelectTheme = (theme: MediaQuizThemeId) => {
    setSelectedTheme(theme);
    void generateQuestionWithAi(theme, activeLang, bilingualPulaar);
  };

  const handleUseInstantBackup = () => {
    if (!selectedTheme) return;
    seqRef.current += 1;
    setAiError(null);
    setSelectedOption(null);
    setCurrentQuestion(buildInstantLocalQuestion(selectedTheme, countries, activeLang, seqRef.current));
  };

  const optionNumbers = ['1', '2', '3', '4'];
  const activeThemeCopy = selectedTheme ? copy.themes[selectedTheme] : null;
  const activePulaarVariantId: PulaarVariantId = activeLang.variantId || 'fuuta_tooro';

  const fullReadoutText = useMemo(() => {
    if (!currentQuestion) return '';
    const imageIntro = currentQuestion.visual.caption
      ? `${currentQuestion.visual.caption}. `
      : '';
    const choicesJoined = currentQuestion.options
      .map((opt, idx) => `${optionNumbers[idx]} : ${opt}.`)
      .join(' ');
    return `${imageIntro}${currentQuestion.question} ${choicesJoined}`;
  }, [currentQuestion]);

  const fullPulaarReadoutText = useMemo(() => {
    if (!currentQuestion) return '';
    if (activeLang.isPulaar) return fullReadoutText;
    if (currentQuestion.pulaarQuestion) {
      const pOpts =
        currentQuestion.pulaarOptions && currentQuestion.pulaarOptions.length === 4
          ? currentQuestion.pulaarOptions.map((o, i) => `${optionNumbers[i]} : ${o}.`).join(' ')
          : '';
      return `${currentQuestion.pulaarQuestion} ${pOpts}`.trim();
    }
    return currentQuestion.pulaarAudioText || '';
  }, [activeLang.isPulaar, currentQuestion, fullReadoutText]);

  const isReadingQuestion =
    currentQuestion !== null && tts.speakingMessageId === `quiz-full-${currentQuestion.id}`;

  const handleSelectAnswer = useCallback(
    (idx: number) => {
      if (!currentQuestion || selectedOption !== null) return;
      setSelectedOption(idx);
      const isRight = idx === currentQuestion.correctIndex;
      setScore((prev) => ({
        correct: prev.correct + (isRight ? 1 : 0),
        total: prev.total + 1,
      }));

      if (isRight) {
        hapticSuccess();
        if (deafVisualSignMode) {
          emitVisualSignal('success', copy.correctTitle);
        }
      } else {
        hapticError();
        if (deafVisualSignMode) {
          emitVisualSignal(
            'error',
            `${copy.wrongPrefix} ${currentQuestion.options[currentQuestion.correctIndex]}`
          );
        }
      }

      if (blindVoiceMode) {
        const verdictText = isRight
          ? `${copy.correctTitle} ${currentQuestion.explanation}`
          : `${copy.wrongPrefix} ${currentQuestion.options[currentQuestion.correctIndex]}. ${currentQuestion.explanation}`;
        if (activeLang.isPulaar) {
          setPulaarExpAutoReadNonce((n) => n + 1);
        } else {
          tts.speakMessage({
            messageId: `quiz-exp-${currentQuestion.id}`,
            text: verdictText,
            language: activeLang.speechLang,
          });
        }
      }
    },
    [
      activeLang.isPulaar,
      activeLang.speechLang,
      blindVoiceMode,
      copy.correctTitle,
      copy.wrongPrefix,
      currentQuestion,
      deafVisualSignMode,
      emitVisualSignal,
      hapticError,
      hapticSuccess,
      selectedOption,
      tts,
    ]
  );

  // Automatic full readout on every new question when Blind Voice Mode is active
  useEffect(() => {
    if (!currentQuestion || isGenerating) return;
    setFocusedChoiceIndex(0);
    if (deafVisualSignMode && lastAutoReadQuestionIdRef.current !== currentQuestion.id) {
      emitVisualSignal('info', currentQuestion.categoryLabel);
    }
    if (!blindVoiceMode) {
      lastAutoReadQuestionIdRef.current = currentQuestion.id;
      return;
    }
    if (lastAutoReadQuestionIdRef.current === currentQuestion.id) return;
    lastAutoReadQuestionIdRef.current = currentQuestion.id;

    if (activeLang.isPulaar) {
      setPulaarAutoReadNonce((n) => n + 1);
    } else if (fullReadoutText) {
      tts.speakMessage({
        messageId: `quiz-full-${currentQuestion.id}`,
        text: fullReadoutText,
        language: activeLang.speechLang,
      });
    }
  }, [
    activeLang.isPulaar,
    activeLang.speechLang,
    blindVoiceMode,
    currentQuestion,
    deafVisualSignMode,
    emitVisualSignal,
    fullReadoutText,
    isGenerating,
    tts,
  ]);

  const speakFocusedChoice = useCallback(
    (idx: number) => {
      if (!currentQuestion) return;
      const label = `${optionNumbers[idx]} : ${currentQuestion.options[idx]}`;
      hapticNavigate();
      tts.speakMessage({
        messageId: `quiz-opt-${currentQuestion.id}-${idx}`,
        text: label,
        language: activeLang.speechLang,
      });
    },
    [activeLang.speechLang, currentQuestion, hapticNavigate, tts]
  );

  // Listen for global voice commands (« Choix 1..4 », « Suivant », « Répéter »)
  useEffect(() => {
    const onVoiceCmd = (ev: Event) => {
      const detail = (ev as CustomEvent<PulaarVoiceCommandDetail>).detail;
      if (!detail || !selectedTheme || !currentQuestion) return;
      if (detail.action === 'choice' && typeof detail.index === 'number') {
        setFocusedChoiceIndex(detail.index);
        handleSelectAnswer(detail.index);
      } else if (detail.action === 'next') {
        void generateQuestionWithAi(selectedTheme, activeLang, bilingualPulaar);
      } else if (detail.action === 'repeat') {
        if (activeLang.isPulaar) {
          setPulaarAutoReadNonce((n) => n + 1);
        } else {
          tts.speakMessage({
            messageId: `quiz-full-${currentQuestion.id}`,
            text: fullReadoutText,
            language: activeLang.speechLang,
          });
        }
      }
    };
    window.addEventListener(PULAAR_VOICE_COMMAND_EVENT, onVoiceCmd);
    return () => window.removeEventListener(PULAAR_VOICE_COMMAND_EVENT, onVoiceCmd);
  }, [
    activeLang,
    bilingualPulaar,
    currentQuestion,
    fullReadoutText,
    generateQuestionWithAi,
    handleSelectAnswer,
    selectedTheme,
    tts,
  ]);

  // Full-screen touch gestures for Blind Voice Mode (swipe to step 1-4, double-tap anywhere to validate)
  const handleQuizTouchStart = (e: React.TouchEvent) => {
    if (!blindVoiceMode || !currentQuestion) return;
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
  };

  const handleQuizTouchEnd = (e: React.TouchEvent) => {
    if (!blindVoiceMode || !currentQuestion || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const elapsed = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    // Swipe navigation (right/down = next choice, left/up = previous choice)
    if (Math.max(absX, absY) >= 48 && elapsed < 700) {
      if (selectedOption === null) {
        const forward = absX >= absY ? dx > 0 : dy > 0;
        const nextIdx = forward
          ? (focusedChoiceIndex + 1) % currentQuestion.options.length
          : (focusedChoiceIndex - 1 + currentQuestion.options.length) %
            currentQuestion.options.length;
        setFocusedChoiceIndex(nextIdx);
        speakFocusedChoice(nextIdx);
      } else if (selectedTheme) {
        hapticNavigate();
        void generateQuestionWithAi(selectedTheme, activeLang, bilingualPulaar);
      }
      return;
    }

    // Double-tap anywhere on screen validates focused choice (or loads next question after answer)
    if (Math.max(absX, absY) < 20 && elapsed < 300) {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 380) {
        lastTapTimeRef.current = 0;
        if (selectedOption === null) {
          handleSelectAnswer(focusedChoiceIndex);
        } else if (selectedTheme) {
          hapticNavigate();
          void generateQuestionWithAi(selectedTheme, activeLang, bilingualPulaar);
        }
      } else {
        lastTapTimeRef.current = now;
      }
    }
  };

  return (
    <div dir={activeLang.dir} className="space-y-6">
      {/* Executive Header + Full Language/Variant Selector + Bilingual Pulaar Toggle */}
      <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C675]">
              {copy.kicker}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
              {activeThemeCopy ? activeThemeCopy.title : copy.galleryTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/82 max-w-2xl">
              {activeThemeCopy ? activeThemeCopy.subtitle : copy.gallerySubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="rounded-xl bg-[#0D3B2E] border border-[#D4B059]/45 px-4 py-2 text-center">
              <div className="text-[10px] uppercase tracking-wider text-[#E5C675]">
                {copy.scoreLabel}
              </div>
              <div className="font-display text-lg font-bold text-[#FAF5EA] tabular-nums">
                {score.correct} / {score.total}
              </div>
            </div>

            {selectedTheme && (
              <button
                type="button"
                onClick={() => {
                  tts.stop();
                  setSelectedTheme(null);
                  setAiError(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4B059] hover:bg-[#E5C675] text-[#06261C] text-xs font-bold min-h-[44px] transition-colors"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{copy.changeTheme}</span>
              </button>
            )}
          </div>
        </div>

        {/* Direct Language & Fulani Variant Selector + Bilingual Toggle */}
        <div className="pt-3 border-t border-[#FAF5EA]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#EED285]">
              <Languages className="w-4 h-4 shrink-0" />
              <span>{copy.langSelectorLabel}</span>
            </label>
            <select
              aria-label={copy.langSelectorLabel}
              value={quizLangCode}
              onChange={(e) => handleLanguageChange(e.target.value)}
              disabled={isGenerating || isTranslating}
              className="rounded-xl border border-[#D4B059]/60 bg-[#0D3B2E] text-[#FAF5EA] px-3.5 py-2 text-xs sm:text-sm font-semibold min-h-[42px] focus:outline-none focus:ring-2 focus:ring-[#EED285]"
            >
              <optgroup label={copy.groupPulaar}>
                {QUIZ_LANGUAGE_OPTIONS.filter((l) => l.group === 'pulaar').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label={copy.groupAfrica}>
                {QUIZ_LANGUAGE_OPTIONS.filter((l) => l.group === 'africa').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label={copy.groupWorld}>
                {QUIZ_LANGUAGE_OPTIONS.filter((l) => l.group === 'world').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </optgroup>
            </select>

            {isTranslating && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#EED285]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{copy.translating}</span>
              </span>
            )}
          </div>

          {!activeLang.isPulaar && (
            <button
              type="button"
              onClick={handleToggleBilingual}
              aria-pressed={bilingualPulaar}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold min-h-[40px] transition-colors ${
                bilingualPulaar
                  ? 'bg-[#D4B059] text-[#06261C] border-[#EED285]'
                  : 'bg-[#0D3B2E] text-[#FAF5EA] border-[#D4B059]/45 hover:border-[#EED285]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{bilingualPulaar ? copy.bilingualOn : copy.bilingualOff}</span>
            </button>
          )}
        </div>
      </div>

      {/* ==================== 6 ILLUSTRATED THEME CARDS (ZERO NUMBERS, 100% TRANSLATED) ==================== */}
      {!selectedTheme && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {THEME_META_LIST.map((theme) => {
            const Icon = theme.icon;
            const tCopy = copy.themes[theme.id];
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectTheme(theme.id)}
                className="group text-start rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D] shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-40 w-full overflow-hidden bg-[#06261C]">
                  {theme.previewNature ? (
                    <NatureIllustrationSvg
                      motif={theme.previewNature}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : theme.id === 'pays_monde' ? (
                    <>
                      <CountryLandscapeIllustration
                        cca2="SN"
                        continent="Afrique"
                        subregionFr="Afrique de l’Ouest"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div className="absolute inset-0 flex items-center justify-center gap-3 px-4">
                        {(['sn', 'gn', 'ml', 'fr'] as const).map((code) => (
                          <img
                            key={code}
                            src={`https://flagcdn.com/w160/${code}.png`}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="w-14 h-10 object-cover rounded-lg border-2 border-[#EED285]/85 shadow-md"
                          />
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      {theme.previewPlaceId && (
                        <HeritagePlaceIllustration
                          placeId={theme.previewPlaceId}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {theme.previewPhoto && (
                        <img
                          src={theme.previewPhoto}
                          alt={tCopy.title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                      )}
                    </>
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#06261C]/90 via-[#06261C]/25 to-transparent"
                  />
                  <div className="absolute bottom-3 inset-x-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#EED285]">
                      <Icon className="w-3.5 h-3.5" />
                      {tCopy.badge}
                    </span>
                    <span className="w-8 h-8 rounded-xl bg-[#06261C]/75 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center group-hover:bg-[#D4B059] group-hover:text-[#06261C] transition-colors">
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2] leading-snug group-hover:text-[#8C5B2B] dark:group-hover:text-[#EED285] transition-colors">
                      {tCopy.title}
                    </h3>
                    <p className="text-xs text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                      {tCopy.subtitle}
                    </p>
                  </div>
                  <div className="pt-2 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5983D]" />
                    <span>
                      {copy.startThemePrefix} {activeLang.label.split(' (')[0]}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ==================== ACTIVE QUESTION VIEW ==================== */}
      {selectedTheme && (
        <div className="space-y-4">
          {/* Quick Inline Theme Switcher (Zero Numbers) */}
          <div className="flex flex-wrap items-center gap-2">
            {THEME_META_LIST.map((theme) => {
              const Icon = theme.icon;
              const isActive = theme.id === selectedTheme;
              return (
                <button
                  key={theme.id}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold min-h-[38px] border transition-colors ${
                    isActive
                      ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                      : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.themes[theme.id].title}</span>
                </button>
              );
            })}
          </div>

          {/* Transparent Error Banner */}
          {aiError && (
            <div
              role="alert"
              className="rounded-2xl bg-amber-50 dark:bg-amber-950/45 border border-amber-300 dark:border-amber-700/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" />
                <span>{aiError}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => generateQuestionWithAi(selectedTheme, activeLang, bilingualPulaar)}
                  className="px-3.5 py-2 rounded-xl bg-[#0D3B2E] text-[#FAF5EA] font-semibold min-h-[36px]"
                >
                  {copy.retryAi}
                </button>
                <button
                  type="button"
                  onClick={handleUseInstantBackup}
                  className="px-3.5 py-2 rounded-xl border border-amber-500/60 font-semibold min-h-[36px]"
                >
                  {copy.instantQuestion}
                </button>
              </div>
            </div>
          )}

          {/* Generating State */}
          {isGenerating && (
            <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#244237] p-10 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#06261C] border border-[#D4B059]/60 flex items-center justify-center text-[#EED285]">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                {copy.creatingTitlePrefix} {activeLang.label}…
              </h3>
              <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] max-w-md mx-auto">
                {copy.creatingDesc}
              </p>
            </div>
          )}

          {/* Active Question Card */}
          {!isGenerating && currentQuestion && (
            <article
              onTouchStart={handleQuizTouchStart}
              onTouchEnd={handleQuizTouchEnd}
              className={`rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border shadow-sm transition-all ${
                blindVoiceMode || deafVisualSignMode
                  ? 'border-2 border-[#D4B059]'
                  : 'border-[#DFC996] dark:border-[#244237]'
              }`}
            >
              {/* Blind Mode Active Gesture Helper Strip */}
              {blindVoiceMode && (
                <div className="bg-[#D4B059] text-[#06261C] px-4 py-2.5 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {effectiveUiLang === 'ff'
                      ? `Wallude ɓe njiyataa · Cuɓagol ${optionNumbers[focusedChoiceIndex]} suɓaama · Ɗow ngam yahde · Meem laabi ɗiɗi ngam jaɓde`
                      : `Mode Aveugle actif · Choix ${optionNumbers[focusedChoiceIndex]} sélectionné · Glissez pour parcourir · Double-tapez pour valider`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (focusedChoiceIndex + 1) % currentQuestion.options.length;
                        setFocusedChoiceIndex(nextIdx);
                        speakFocusedChoice(nextIdx);
                      }}
                      className="px-3 py-1 rounded-lg bg-[#06261C] text-[#EED285] text-xs font-bold"
                    >
                      {effectiveUiLang === 'ff' ? 'Cuɓagol garowol →' : 'Choix suivant →'}
                    </button>
                    {selectedOption === null && (
                      <button
                        type="button"
                        onClick={() => handleSelectAnswer(focusedChoiceIndex)}
                        className="px-3 py-1 rounded-lg bg-[#064E3B] text-white text-xs font-bold"
                      >
                        {effectiveUiLang === 'ff'
                          ? `Jaɓ ${optionNumbers[focusedChoiceIndex]}`
                          : `Valider ${optionNumbers[focusedChoiceIndex]}`}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* 1. LARGE CRISP VISUAL BANNER (GUARANTEED NEVER EMPTY) */}
              <div className="relative h-60 sm:h-72 w-full overflow-hidden bg-[#06261C]">
                {currentQuestion.visual.mode === 'flag' && currentQuestion.visual.cca2 ? (
                  <>
                    <CountryLandscapeIllustration
                      cca2={currentQuestion.visual.cca2}
                      continent={currentQuestion.visual.continent || 'Afrique'}
                      subregionFr={currentQuestion.visual.subregionFr || 'Afrique de l’Ouest'}
                      className="w-full h-full object-cover"
                    />
                    {currentQuestion.visual.photoUrl && (
                      <img
                        src={currentQuestion.visual.photoUrl}
                        alt={currentQuestion.visual.caption}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="absolute inset-0 w-full h-full object-cover opacity-55"
                      />
                    )}
                    <div aria-hidden="true" className="absolute inset-0 bg-[#06261C]/30" />
                    <div className="absolute inset-0 flex items-center justify-center p-6">
                      <div className="relative w-52 h-34 sm:w-64 sm:h-40 rounded-2xl overflow-hidden border-2 border-[#EED285] shadow-2xl bg-[#0D3B2E] flex items-center justify-center">
                        <span className="text-6xl select-none" aria-hidden="true">
                          {currentQuestion.visual.flagEmoji || '🌍'}
                        </span>
                        <img
                          src={`https://flagcdn.com/w640/${currentQuestion.visual.cca2.toLowerCase()}.png`}
                          alt={currentQuestion.visual.caption}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </>
                ) : currentQuestion.visual.mode === 'voice_wave' ? (
                  <div className="relative w-full h-full flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#06261C] via-[#0D3B2E] to-[#174E3D]">
                    <div className="flex items-end gap-1.5 h-10 mb-3" aria-hidden="true">
                      {[18, 34, 22, 42, 28, 38, 20, 34, 24].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}px` }}
                          className="w-1.5 rounded-full bg-[#E5C675]/90"
                        />
                      ))}
                    </div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C675]">
                      {copy.pulaarVoiceTag}
                    </div>
                    <div className="font-display text-2xl sm:text-4xl font-bold text-[#FAF5EA] mt-1.5 max-w-2xl">
                      « {currentQuestion.visual.pulaarDisplay || currentQuestion.pulaarAudioText} »
                    </div>
                  </div>
                ) : (
                  <>
                    {currentQuestion.visual.natureMotif ? (
                      <NatureIllustrationSvg
                        motif={currentQuestion.visual.natureMotif}
                        className="w-full h-full object-cover"
                      />
                    ) : currentQuestion.visual.craftMotif ? (
                      <CraftIllustrationSvg
                        motif={currentQuestion.visual.craftMotif}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <HeritagePlaceIllustration
                        placeId={currentQuestion.visual.placeId || 'fuuta-tooro'}
                        className="w-full h-full object-cover"
                      />
                    )}
                    {currentQuestion.visual.photoUrl && (
                      <img
                        src={currentQuestion.visual.photoUrl}
                        alt={currentQuestion.visual.caption}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                      />
                    )}
                  </>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#06261C]/92 via-[#06261C]/35 to-transparent"
                />
                <div className="absolute bottom-3 inset-x-5 flex flex-wrap items-center justify-between gap-2 text-[#FAF5EA]">
                  <span className="text-xs font-semibold text-[#EED285]">
                    {currentQuestion.categoryLabel}
                  </span>
                  <span className="text-[11px] text-[#FAF5EA]/85">
                    {currentQuestion.visual.caption}
                  </span>
                </div>
              </div>

              {/* 2. QUESTION + BIG GOLD AUDIO BUTTON + SYNCHRONIZED SUBTITLE + SIGN LANGUAGE AVATAR */}
              <div className="p-5 sm:p-7 space-y-5">
                <div className="space-y-3.5">
                  <h3
                    className={`font-display font-bold text-[#0D3B2E] dark:text-[#F5EFE2] leading-snug ${
                      deafVisualSignMode ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                    }`}
                  >
                    {currentQuestion.question}
                  </h3>

                  {bilingualPulaar && !activeLang.isPulaar && currentQuestion.pulaarQuestion && (
                    <p className="text-sm sm:text-base font-medium text-[#8C5B2B] dark:text-[#EED285] bg-[#FAF5EA] dark:bg-[#11261E] border-s-4 border-[#D4B059] px-3.5 py-2 rounded-e-xl">
                      <span className="text-xs font-bold uppercase tracking-wider me-2">Pulaar :</span>
                      {currentQuestion.pulaarQuestion}
                    </p>
                  )}

                  {/* DEAF & HARD-OF-HEARING MODE: AUTOMATIC ANIMATED SIGN LANGUAGE AVATAR + LARGE CAPTIONS */}
                  {deafVisualSignMode && (
                    <SignLanguageKeywordAvatar
                      text={`${currentQuestion.question} — ${currentQuestion.subtitleCaption}`}
                      uiLanguage={effectiveUiLang}
                    />
                  )}

                  {/* BIG GOLD AUDIO BUTTON (READS QUESTION + ALL 4 CHOICES 1-4) */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {activeLang.isPulaar ? (
                      <div className="inline-flex items-center gap-2.5 rounded-2xl bg-[#D4B059] px-4 py-2 text-[#06261C] shadow-sm min-h-[52px]">
                        <Volume2 className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-bold">{copy.listenQuestionBtn}</span>
                        <SpeakButton
                          text={fullPulaarReadoutText}
                          uiLanguage={effectiveUiLang}
                          textLanguage="ff"
                          variantId={activePulaarVariantId}
                          autoPlayTrigger={pulaarAutoReadNonce}
                          compact
                          billingToken={billingToken}
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (isReadingQuestion) {
                            tts.stop();
                          } else {
                            tts.speakMessage({
                              messageId: `quiz-full-${currentQuestion.id}`,
                              text: fullReadoutText,
                              language: activeLang.speechLang,
                            });
                          }
                        }}
                        className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#D4B059] hover:bg-[#E5C675] text-[#06261C] text-sm font-bold min-h-[52px] shadow-sm transition-colors"
                      >
                        {isReadingQuestion ? (
                          <>
                            <Pause className="w-5 h-5" />
                            <span>{copy.stopListeningBtn}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-5 h-5" />
                            <span>{copy.listenQuestionBtn}</span>
                          </>
                        )}
                      </button>
                    )}

                    {/* Direct Intact Pulaar Voice shortcut when another language is selected */}
                    {!activeLang.isPulaar && fullPulaarReadoutText && (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4B059]/55 bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-1.5 min-h-[46px]">
                        <span className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                          {copy.pulaarVoiceTag} :
                        </span>
                        <SpeakButton
                          text={fullPulaarReadoutText}
                          uiLanguage={effectiveUiLang}
                          textLanguage="ff"
                          compact
                          billingToken={billingToken}
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowSubtitles((v) => !v)}
                      aria-pressed={showSubtitles || deafVisualSignMode}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold min-h-[44px] transition-colors ${
                        showSubtitles || deafVisualSignMode
                          ? 'bg-[#06261C] text-[#EED285] border-[#D4B059]/60'
                          : 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E2D3B5] dark:border-[#244237]'
                      }`}
                    >
                      <Captions className="w-4 h-4" />
                      <span>
                        {showSubtitles || deafVisualSignMode ? copy.subtitlesOn : copy.subtitlesOff}
                      </span>
                    </button>
                  </div>

                  {/* Clear accessibility hint for non-readers & visually impaired */}
                  <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
                    <span>{copy.nonReaderHint}</span>
                  </p>

                  {(showSubtitles || deafVisualSignMode) && !deafVisualSignMode && (
                    <div
                      role="note"
                      aria-label={copy.subtitlePrefix}
                      className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] px-4 py-3 text-xs sm:text-sm text-[#1E312A] dark:text-[#E2ECE7] flex items-start gap-2.5"
                    >
                      <Captions className="w-4 h-4 text-[#9A7426] dark:text-[#E5C675] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                          {copy.subtitlePrefix}{' '}
                        </span>
                        <span>{currentQuestion.subtitleCaption}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. FOUR ANSWER CHOICES (1, 2, 3, 4) — EACH WITH VISUAL ICON + INDIVIDUAL 🔊 SPEAKER BUTTON */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const answered = selectedOption !== null;
                    const isChosen = selectedOption === idx;
                    const isCorrectOpt = idx === currentQuestion.correctIndex;
                    const isBlindFocused =
                      blindVoiceMode && !answered && focusedChoiceIndex === idx;
                    const visualCue =
                      currentQuestion.optionVisualCues?.[idx] ||
                      DEFAULT_OPTION_ICONS[currentQuestion.theme][idx];
                    const flagCode = currentQuestion.optionFlagCodes?.[idx];
                    const pulaarOpt =
                      bilingualPulaar && !activeLang.isPulaar
                        ? currentQuestion.pulaarOptions?.[idx]
                        : undefined;
                    const choiceMsgId = `quiz-opt-${currentQuestion.id}-${idx}`;
                    const isReadingChoice = tts.speakingMessageId === choiceMsgId;

                    let wrapperClass = isBlindFocused
                      ? 'bg-[#FFFDF5] dark:bg-[#143026] border-2 border-[#D4B059] ring-2 ring-[#D4B059]/45 text-[#06261C] dark:text-[#FAF5EA] shadow-md'
                      : 'bg-[#FAF5EA]/80 dark:bg-[#11261E] border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D] text-[#16231E] dark:text-[#F5EFE2]';
                    let badgeClass = isBlindFocused
                      ? 'bg-[#D4B059] text-[#06261C]'
                      : 'bg-[#0D3B2E] text-[#EED285] dark:bg-[#1B3C30] dark:text-[#EED285]';

                    if (answered) {
                      if (isCorrectOpt) {
                        wrapperClass =
                          'bg-[#ECFDF5] dark:bg-[#064E3B]/55 border-2 border-[#059669] text-[#065F46] dark:text-[#6EE7B7]';
                        badgeClass = 'bg-[#059669] text-white';
                      } else if (isChosen && !isCorrectOpt) {
                        wrapperClass =
                          'bg-amber-50 dark:bg-amber-950/45 border-2 border-amber-500 text-amber-950 dark:text-amber-200';
                        badgeClass = 'bg-amber-600 text-white';
                      } else {
                        wrapperClass =
                          'bg-white/60 dark:bg-[#0E201A]/50 border-[#E6DFD1] dark:border-[#1F352C] opacity-65';
                      }
                    }

                    return (
                      <div
                        key={`${currentQuestion.id}-opt-${idx}`}
                        className={`rounded-2xl border flex items-stretch overflow-hidden transition-all ${wrapperClass}`}
                      >
                        {/* Selectable Answer Area */}
                        <button
                          type="button"
                          disabled={answered}
                          onClick={() => handleSelectAnswer(idx)}
                          className="flex-1 p-3.5 sm:p-4 text-start flex items-center gap-3 min-h-[76px] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#D4B059]"
                        >
                          {/* Number 1..4 + Visual Icon / Mini-Flag */}
                          <span
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 ${badgeClass}`}
                          >
                            {answered && isCorrectOpt ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : answered && isChosen && !isCorrectOpt ? (
                              <XCircle className="w-5 h-5" />
                            ) : (
                              optionNumbers[idx]
                            )}
                          </span>

                          {flagCode ? (
                            <img
                              src={`https://flagcdn.com/w80/${flagCode.toLowerCase()}.png`}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                              className="w-8 h-6 rounded object-cover border border-[#D4B059]/45 shrink-0"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="w-9 h-9 rounded-lg bg-white/80 dark:bg-[#06261C]/70 border border-[#D4B059]/30 flex items-center justify-center text-lg shrink-0 select-none"
                            >
                              {visualCue}
                            </span>
                          )}

                          <span className="flex-1 min-w-0">
                            <span
                              className={`block font-semibold leading-snug ${
                                deafVisualSignMode || blindVoiceMode ? 'text-base' : 'text-sm'
                              }`}
                            >
                              {opt}
                            </span>
                            {pulaarOpt && (
                              <span className="block text-xs text-[#8C5B2B] dark:text-[#E5C675] mt-0.5">
                                {pulaarOpt}
                              </span>
                            )}
                          </span>
                        </button>

                        {/* DEDICATED INDIVIDUAL 🔊 SPEAKER BUTTON (HEAR BEFORE CHOOSING!) */}
                        <div className="flex items-center justify-center px-2 border-s border-[#E2D3B5]/75 dark:border-[#244237] bg-white/55 dark:bg-[#091A14]/60 shrink-0">
                          {activeLang.isPulaar ? (
                            <SpeakButton
                              text={`${optionNumbers[idx]} : ${opt}`}
                              uiLanguage={effectiveUiLang}
                              textLanguage="ff"
                              variantId={activePulaarVariantId}
                              compact
                              showReplay={false}
                              billingToken={billingToken}
                            />
                          ) : (
                            <button
                              type="button"
                              aria-label={`${copy.listenChoiceAria} (${optionNumbers[idx]}: ${opt})`}
                              title={copy.listenChoiceAria}
                              onClick={() => {
                                if (isReadingChoice) {
                                  tts.stop();
                                } else {
                                  tts.speakMessage({
                                    messageId: choiceMsgId,
                                    text: `${optionNumbers[idx]} : ${opt}`,
                                    language: activeLang.speechLang,
                                  });
                                }
                              }}
                              className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors ${
                                isReadingChoice
                                  ? 'bg-[#D4B059] text-[#06261C] border-[#D4B059]'
                                  : 'bg-[#06261C] text-[#EED285] border-[#D4B059]/45 hover:bg-[#0D3B2E]'
                              }`}
                            >
                              {isReadingChoice ? (
                                <Pause className="w-4 h-4" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 4. CULTURAL EXPLANATION WITH 🔊 SPEAKER + SIGN LANGUAGE AVATAR + NEXT QUESTION (∞) */}
                {selectedOption !== null && (
                  <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/45 p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      {selectedOption === currentQuestion.correctIndex ? (
                        <CheckCircle2 className="w-6 h-6 text-[#6EE7B7] shrink-0 mt-0.5" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-[#EED285] shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1.5 flex-1">
                        <div className="font-display text-lg font-bold text-[#EED285]">
                          {selectedOption === currentQuestion.correctIndex
                            ? copy.correctTitle
                            : `${copy.wrongPrefix} ${currentQuestion.options[currentQuestion.correctIndex]}`}
                        </div>
                        <p
                          className={`text-[#FAF5EA]/92 leading-relaxed ${
                            deafVisualSignMode ? 'text-base font-medium' : 'text-xs sm:text-sm'
                          }`}
                        >
                          {currentQuestion.explanation}
                        </p>
                        {bilingualPulaar &&
                          !activeLang.isPulaar &&
                          currentQuestion.pulaarExplanation && (
                            <p className="text-xs text-[#EED285]/90 pt-1 border-t border-[#FAF5EA]/15">
                              <strong className="me-1.5">Pulaar :</strong>
                              {currentQuestion.pulaarExplanation}
                            </p>
                          )}
                      </div>
                    </div>

                    {deafVisualSignMode && (
                      <SignLanguageKeywordAvatar
                        text={currentQuestion.explanation}
                        uiLanguage={effectiveUiLang}
                        compact
                      />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#FAF5EA]/15">
                      {/* Audio button for explanation (intact Pulaar voice when Pulaar is active!) */}
                      {activeLang.isPulaar ? (
                        <div className="inline-flex items-center gap-2 rounded-xl bg-[#0D3B2E] border border-[#D4B059]/45 px-3 py-1.5 text-[#EED285]">
                          <span className="text-xs font-semibold">{copy.listenExplanation} :</span>
                          <SpeakButton
                            text={currentQuestion.explanation}
                            uiLanguage={effectiveUiLang}
                            textLanguage="ff"
                            variantId={activePulaarVariantId}
                            autoPlayTrigger={pulaarExpAutoReadNonce}
                            compact
                            billingToken={billingToken}
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            tts.speakMessage({
                              messageId: `quiz-exp-${currentQuestion.id}`,
                              text: currentQuestion.explanation,
                              language: activeLang.speechLang,
                            })
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D3B2E] hover:bg-[#144C3B] border border-[#D4B059]/50 text-[#EED285] text-xs font-semibold min-h-[42px]"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>{copy.listenExplanation}</span>
                        </button>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            tts.stop();
                            setSelectedTheme(null);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D4B059]/45 text-[#EED285] hover:bg-[#0D3B2E] text-xs font-semibold min-h-[42px] transition-colors"
                        >
                          <Compass className="w-4 h-4" />
                          <span>{copy.changeTheme}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            generateQuestionWithAi(selectedTheme, activeLang, bilingualPulaar)
                          }
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4B059] hover:bg-[#E5C675] text-[#06261C] text-xs font-bold min-h-[42px] transition-colors"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>{copy.nextQuestionBtn}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {selectedOption === null && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                    <button
                      type="button"
                      onClick={() => {
                        tts.stop();
                        setSelectedTheme(null);
                      }}
                      className="text-xs font-semibold text-[#53635C] dark:text-[#9DB2A8] hover:text-[#0D3B2E] dark:hover:text-[#E5C675]"
                    >
                      {copy.backToThemes}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        generateQuestionWithAi(selectedTheme, activeLang, bilingualPulaar)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D9CEB8] dark:border-[#244237] text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:border-[#C5983D] min-h-[38px]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{copy.skipQuestionBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
};
