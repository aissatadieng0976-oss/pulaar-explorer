// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Captions,
  CheckCircle2,
  EarOff,
  EyeOff,
  Hand,
  Mic,
  MicOff,
  Pause,
  Play,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useTheme, type SignLanguageStyle } from '../context/ThemeContext';
import { speakWithGeminiCharon, stopGlobalCharonAudio } from '../lib/charonTtsClient';
import type { ActiveTab, UILanguage } from '../types/pulaar';

export interface PulaarVoiceCommandDetail {
  action: 'choice' | 'next' | 'repeat';
  index?: number;
  raw: string;
}

export const PULAAR_VOICE_COMMAND_EVENT = 'pulaar:voice-command';

interface ModeBarCopy {
  sectionLabel: string;
  blindTitle: string;
  blindDesc: string;
  deafTitle: string;
  deafDesc: string;
  onLabel: string;
  offLabel: string;
  signStyleLsf: string;
  signStyleAfrican: string;
  blindActivatedSpeech: string;
  deafActivatedBanner: string;
}

const MODE_BAR_COPY: Record<UILanguage, ModeBarCopy> = {
  fr: {
    sectionLabel: 'Accessibilité automatique intégrale (100 % gratuit)',
    blindTitle: 'Mode Aveugle & Malvoyant (Lecture automatique & Gestes)',
    blindDesc:
      'Lit automatiquement chaque écran, image, question et choix 1 à 4. Glisser pour parcourir, double-tapoter pour valider, appui long pour parler.',
    deafTitle: 'Mode Sourd & Malentendant (100 % Visuel, Signes & Vibrations)',
    deafDesc:
      'Sous-titres grand format synchronisés, avatar animé en Langue des Signes (LSF / Signes Africains), signaux lumineux doux et vibrations.',
    onLabel: 'Activé',
    offLabel: 'Désactivé',
    signStyleLsf: 'LSF',
    signStyleAfrican: 'Signes Africains',
    blindActivatedSpeech:
      'Mode Aveugle et Malvoyant activé. Lecture automatique active. Glissez pour parcourir, double-tapotez pour valider, maintenez appuyé pour les commandes vocales.',
    deafActivatedBanner: 'Mode Sourd & Malentendant actif — Signes, sous-titres et vibrations activés',
  },
  ff: {
    sectionLabel: 'Newaare ɗoo e ɗoo ngam yimɓe fof (100 % alaa njoɓdi)',
    blindTitle: 'Wallude ɓe njiyataa (Tarngo daande e dille junngo)',
    blindDesc:
      'Ina tara e hoore mum kala hello, natal, naamnal e cuɓe 1 haa 4. Ɗow ngam yahde, meem laabi ɗiɗi ngam jaɓde, ɓooy meemde ngam haalde.',
    deafTitle: 'Wallude ɓe nanataa (Yiyngo, maale junngo e diwgol)',
    deafDesc:
      'Binndi mawɗi laaɓtuɗi, natal maale junngo, lewlewal jam e diwgol cinndel.',
    onLabel: 'Ina huutoroo',
    offLabel: 'Dartinaama',
    signStyleLsf: 'LSF',
    signStyleAfrican: 'Maale Afrik',
    blindActivatedSpeech:
      'Ballal yimɓe ɓe njiyataa huɓɓaama. Tarngo daande ina golloo. Ɗow ngam yahde, meem laabi ɗiɗi ngam suɓaade.',
    deafActivatedBanner: 'Ballal yimɓe ɓe nanataa ina golloo — Maale junngo, binndi mawɗi e diwgol',
  },
  en: {
    sectionLabel: 'Automatic Full Accessibility (100% Free)',
    blindTitle: 'Blind & Low-Vision Mode (Auto-Read & Gestures)',
    blindDesc:
      'Automatically speaks every screen, image description, quiz question, and choices 1 to 4. Swipe to browse, double-tap to confirm, long-press for voice commands.',
    deafTitle: 'Deaf & Hard-of-Hearing Mode (100% Visual, Signs & Vibrations)',
    deafDesc:
      'Large synchronized subtitles, animated Sign Language avatar (LSF / African Signs), soft luminous border pulses, and gentle vibrations.',
    onLabel: 'Active',
    offLabel: 'Off',
    signStyleLsf: 'LSF',
    signStyleAfrican: 'African Signs',
    blindActivatedSpeech:
      'Blind and low-vision mode activated. Automatic reading is on. Swipe to navigate, double-tap anywhere to confirm, long-press to speak a command.',
    deafActivatedBanner: 'Deaf & Hard-of-Hearing mode active — Signs, large captions & vibrations',
  },
  ar: {
    sectionLabel: 'إمكانية وصول تلقائية شاملة (مجانية 100%)',
    blindTitle: 'وضع المكفوفين وضعاف البصر (قراءة تلقائية وإيماءات)',
    blindDesc:
      'يقرأ تلقائيًا كل شاشة ووصف الصور والأسئلة والخيارات 1 إلى 4. اسحب للتنقل، وانقر مرتين للتأكيد، واضغط مطولًا للأوامر الصوتية.',
    deafTitle: 'وضع الصم وضعاف السمع (مرئي 100%، إشارات واهتزاز)',
    deafDesc:
      'ترجمة نصية كبيرة متزامنة، شخصية متحركة بلغة الإشارة، وميض ضوئي لطيف واهتزازات واضحة.',
    onLabel: 'مفعّل',
    offLabel: 'متوقف',
    signStyleLsf: 'LSF',
    signStyleAfrican: 'إشارات إفريقية',
    blindActivatedSpeech:
      'تم تفعيل وضع المكفوفين. القراءة الصوتية التلقائية نشطة الآن.',
    deafActivatedBanner: 'وضع الصم وضعاف السمع نشط — لغة الإشارة والترجمة والاهتزازات',
  },
  zh: {
    sectionLabel: '全自动无障碍模式（100% 免费）',
    blindTitle: '盲人与低视力模式（自动朗读与手势导航）',
    blindDesc:
      '自动朗读每个页面、图像说明、测验题目和1至4号选项。滑动切换，双击任意处确认，长按语音控制。',
    deafTitle: '聋人与听障模式（100% 视觉、手语与震动）',
    deafDesc: '同步大号字幕、动画手语人物（LSF / 非洲手语）、柔和发光提示与震动反馈。',
    onLabel: '已开启',
    offLabel: '未开启',
    signStyleLsf: 'LSF',
    signStyleAfrican: '非洲手语',
    blindActivatedSpeech: '盲人与低视力模式已开启。自动语音朗读已启动。',
    deafActivatedBanner: '听障视觉模式已开启 — 手语动画、大字幕与震动',
  },
  ru: {
    sectionLabel: 'Полная автоматическая доступность (100% бесплатно)',
    blindTitle: 'Режим для незрячих (Авточтение и жесты)',
    blindDesc:
      'Автоматически озвучивает экраны, изображения, вопросы и варианты 1–4. Свайп для выбора, двойное касание — подтвердить, долгое нажатие — голос.',
    deafTitle: 'Режим для глухих (100% визуальный, жесты и вибрация)',
    deafDesc:
      'Крупные синхронные субтитры, анимированный аватар жестового языка, мягкая световая рамка и вибрация.',
    onLabel: 'Включено',
    offLabel: 'Выкл.',
    signStyleLsf: 'LSF',
    signStyleAfrican: 'Афр. жесты',
    blindActivatedSpeech: 'Режим для незрячих включён. Автоматическое озвучивание активно.',
    deafActivatedBanner: 'Режим для глухих активен — жесты, субтитры и вибрация',
  },
};

export function speakQuickAnnouncement(text: string, uiLanguage: UILanguage): void {
  if (typeof window === 'undefined' || !text.trim()) return;
  void speakWithGeminiCharon(text, {
    textLanguage: uiLanguage === 'ff' ? 'ff' : uiLanguage,
    alwaysFreeContext: 'accessibility',
  });
}

// =========================================================================
// 1. DUAL ACCESSIBILITY MODE BAR (ACCESSIBILITY MENU & HUB)
// =========================================================================
interface DualAccessibilityModeBarProps {
  uiLanguage: UILanguage;
  compact?: boolean;
}

export const DualAccessibilityModeBar: React.FC<DualAccessibilityModeBarProps> = ({
  uiLanguage,
  compact = false,
}) => {
  const {
    blindVoiceMode,
    setBlindVoiceMode,
    deafVisualSignMode,
    setDeafVisualSignMode,
    signLanguageStyle,
    setSignLanguageStyle,
    emitVisualSignal,
  } = useTheme();
  const copy = MODE_BAR_COPY[uiLanguage] || MODE_BAR_COPY.fr;

  const handleToggleBlind = () => {
    const next = !blindVoiceMode;
    setBlindVoiceMode(next);
    if (next) {
      speakQuickAnnouncement(copy.blindActivatedSpeech, uiLanguage);
    } else {
      stopGlobalCharonAudio();
    }
  };

  const handleToggleDeaf = () => {
    const next = !deafVisualSignMode;
    setDeafVisualSignMode(next);
    if (next) {
      emitVisualSignal('info', copy.deafActivatedBanner);
    }
  };

  return (
    <section
      aria-label={copy.sectionLabel}
      className={`rounded-2xl border border-[#D4B059]/45 bg-[#06261C] text-[#FAF5EA] shadow-sm ${
        compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E5C675]">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{copy.sectionLabel}</span>
        </div>
        {deafVisualSignMode && (
          <div className="inline-flex items-center rounded-lg bg-[#0D3B2E] border border-[#D4B059]/45 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setSignLanguageStyle('lsf')}
              className={`px-2 py-1 rounded-md font-semibold transition-colors ${
                signLanguageStyle === 'lsf'
                  ? 'bg-[#D4B059] text-[#06261C]'
                  : 'text-[#FAF5EA]/80 hover:text-[#FAF5EA]'
              }`}
            >
              {copy.signStyleLsf}
            </button>
            <button
              type="button"
              onClick={() => setSignLanguageStyle('african')}
              className={`px-2 py-1 rounded-md font-semibold transition-colors ${
                signLanguageStyle === 'african'
                  ? 'bg-[#D4B059] text-[#06261C]'
                  : 'text-[#FAF5EA]/80 hover:text-[#FAF5EA]'
              }`}
            >
              {copy.signStyleAfrican}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Toggle 1: Blind & Low-Vision Automatic Voice + Gesture Mode */}
        <button
          type="button"
          role="switch"
          aria-checked={blindVoiceMode}
          onClick={handleToggleBlind}
          className={`w-full text-start rounded-xl border p-3.5 transition-all flex items-start gap-3 min-h-[76px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED285] ${
            blindVoiceMode
              ? 'bg-[#D4B059] text-[#06261C] border-[#F5E0A3] shadow-md'
              : 'bg-[#0D3B2E]/90 hover:bg-[#124939] text-[#FAF5EA] border-[#D4B059]/35'
          }`}
        >
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              blindVoiceMode
                ? 'bg-[#06261C] text-[#EED285]'
                : 'bg-[#06261C]/70 text-[#E5C675] border border-[#D4B059]/40'
            }`}
          >
            <EyeOff className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold leading-snug">
                {copy.blindTitle}
              </span>
              <span
                className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  blindVoiceMode
                    ? 'bg-[#06261C] text-[#EED285]'
                    : 'bg-[#06261C]/65 text-[#FAF5EA]/80 border border-[#FAF5EA]/20'
                }`}
              >
                <Volume2 className="w-3 h-3" aria-hidden="true" />
                {blindVoiceMode ? copy.onLabel : copy.offLabel}
              </span>
            </div>
            <p
              className={`text-[11px] leading-relaxed ${
                blindVoiceMode ? 'text-[#06261C]/88 font-medium' : 'text-[#FAF5EA]/78'
              }`}
            >
              {copy.blindDesc}
            </p>
          </div>
        </button>

        {/* Toggle 2: Deaf & Hard-of-Hearing 100% Visual + Sign Language Avatar + Vibrations */}
        <button
          type="button"
          role="switch"
          aria-checked={deafVisualSignMode}
          onClick={handleToggleDeaf}
          className={`w-full text-start rounded-xl border p-3.5 transition-all flex items-start gap-3 min-h-[76px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EED285] ${
            deafVisualSignMode
              ? 'bg-[#D4B059] text-[#06261C] border-[#F5E0A3] shadow-md'
              : 'bg-[#0D3B2E]/90 hover:bg-[#124939] text-[#FAF5EA] border-[#D4B059]/35'
          }`}
        >
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              deafVisualSignMode
                ? 'bg-[#06261C] text-[#EED285]'
                : 'bg-[#06261C]/70 text-[#E5C675] border border-[#D4B059]/40'
            }`}
          >
            <EarOff className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold leading-snug">
                {copy.deafTitle}
              </span>
              <span
                className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  deafVisualSignMode
                    ? 'bg-[#06261C] text-[#EED285]'
                    : 'bg-[#06261C]/65 text-[#FAF5EA]/80 border border-[#FAF5EA]/20'
                }`}
              >
                <Hand className="w-3 h-3" aria-hidden="true" />
                {deafVisualSignMode ? copy.onLabel : copy.offLabel}
              </span>
            </div>
            <p
              className={`text-[11px] leading-relaxed ${
                deafVisualSignMode ? 'text-[#06261C]/88 font-medium' : 'text-[#FAF5EA]/78'
              }`}
            >
              {copy.deafDesc}
            </p>
          </div>
        </button>
      </div>
    </section>
  );
};

// =========================================================================
// 2. ANIMATED SIGN LANGUAGE AVATAR (LSF / AFRICAN SIGNS) + LARGE CAPTIONS
// =========================================================================
const STOP_WORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'l', 'au', 'aux', 'et', 'ou', 'en',
  'dans', 'sur', 'pour', 'par', 'avec', 'sans', 'ce', 'cet', 'cette', 'ces', 'qui', 'que', 'quoi',
  'quel', 'quelle', 'quels', 'quelles', 'est', 'sont', 'a', 'ont', 'il', 'elle', 'nous', 'vous',
  'ils', 'elles', 'son', 'sa', 'ses', 'leur', 'leurs', 'plus', 'tres', 'très', 'se', 'ne', 'pas',
  'the', 'is', 'are', 'of', 'to', 'in', 'for', 'with', 'on', 'at', 'by', 'an', 'and', 'or', 'what',
  'which', 'who', 'this', 'that', 'from', 'as', 'it', 'be', 'ko', 'e', 'ina', 'ngal', 'ndee', 'ngol',
  'ɗum', 'maa', 'mum', 'fof', 'hol', 'no', 'to', 'so',
]);

interface SignPose {
  label: string;
  leftArm: string;
  rightArm: string;
  leftHand: { cx: number; cy: number };
  rightHand: { cx: number; cy: number };
  arcPath: string;
  glossCue: string;
}

const SIGN_POSES: SignPose[] = [
  {
    label: 'Salutation / Ouverture',
    leftArm: 'M42 96 Q24 88 28 66',
    rightArm: 'M78 96 Q98 76 92 48',
    leftHand: { cx: 28, cy: 62 },
    rightHand: { cx: 92, cy: 44 },
    arcPath: 'M82 38 Q98 34 102 52',
    glossCue: 'Main levée · Salutation & écoute',
  },
  {
    label: 'Question / Découverte',
    leftArm: 'M42 96 Q24 80 34 62',
    rightArm: 'M78 96 Q96 80 86 62',
    leftHand: { cx: 34, cy: 59 },
    rightHand: { cx: 86, cy: 59 },
    arcPath: 'M32 48 Q60 36 88 48',
    glossCue: 'Paumes ouvertes · Questionner & explorer',
  },
  {
    label: 'Savoir / Culture',
    leftArm: 'M42 96 Q28 90 44 74',
    rightArm: 'M78 96 Q92 68 74 44',
    leftHand: { cx: 44, cy: 72 },
    rightHand: { cx: 74, cy: 42 },
    arcPath: 'M68 35 Q84 32 84 48',
    glossCue: 'Front vers l’avant · Savoir & mémoire',
  },
  {
    label: 'Terre / Monde / Pays',
    leftArm: 'M42 96 Q26 78 46 68',
    rightArm: 'M78 96 Q94 78 74 68',
    leftHand: { cx: 46, cy: 68 },
    rightHand: { cx: 74, cy: 68 },
    arcPath: 'M42 62 A18 14 0 1 1 78 62',
    glossCue: 'Cercle des deux mains · Pays & monde',
  },
  {
    label: 'Lien / Dialogue / Partage',
    leftArm: 'M42 96 Q32 82 52 72',
    rightArm: 'M78 96 Q88 82 68 72',
    leftHand: { cx: 52, cy: 72 },
    rightHand: { cx: 68, cy: 72 },
    arcPath: 'M46 78 Q60 88 74 78',
    glossCue: 'Mains rapprochées · Dialogue & partage',
  },
  {
    label: 'Validation / Réussite',
    leftArm: 'M42 96 Q22 72 30 50',
    rightArm: 'M78 96 Q98 72 90 50',
    leftHand: { cx: 30, cy: 46 },
    rightHand: { cx: 90, cy: 46 },
    arcPath: 'M22 40 Q30 30 38 40 M82 40 Q90 30 98 40',
    glossCue: 'Mains hautes · Bravo & validation',
  },
];

function extractKeywordsForSigning(text: string): string[] {
  const cleaned = text
    .replace(/[«»"'()[\]{}.,;:!?—–\-/\\]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()));

  const unique: string[] = [];
  for (const w of cleaned) {
    const key = w.toLowerCase();
    if (!unique.some((u) => u.toLowerCase() === key)) {
      unique.push(w);
    }
    if (unique.length >= 6) break;
  }
  return unique.length > 0 ? unique : ['Pulaagu'];
}

function pickPoseForWord(word: string, idx: number): SignPose {
  const lower = word.toLowerCase();
  if (/jam|bonjour|salut|welcome|salam|mbadda/.test(lower)) return SIGN_POSES[0];
  if (/quel|hol|comment|pourquoi|question|choix|drapeau/.test(lower)) return SIGN_POSES[1];
  if (/histoire|proverbe|savoir|pulaar|langue|adlam|mosqu|patrimoine/.test(lower)) return SIGN_POSES[2];
  if (/pays|afrique|monde|sénégal|guinée|mali|capitale|fleuve|terre|leydi/.test(lower)) return SIGN_POSES[3];
  if (/bravo|exact|feewnii|correct|merci|jaaraama|réussi/.test(lower)) return SIGN_POSES[5];
  return SIGN_POSES[(idx + lower.length) % SIGN_POSES.length];
}

interface SignLanguageKeywordAvatarProps {
  text: string;
  uiLanguage: UILanguage;
  compact?: boolean;
  captionTitle?: string;
}

export const SignLanguageKeywordAvatar: React.FC<SignLanguageKeywordAvatarProps> = ({
  text,
  uiLanguage,
  compact = false,
  captionTitle,
}) => {
  const { signLanguageStyle, setSignLanguageStyle, reducedMotion } = useTheme();
  const keywords = useMemo(() => extractKeywordsForSigning(text), [text]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    setActiveIdx(0);
  }, [text]);

  useEffect(() => {
    if (!playing || keywords.length <= 1 || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % keywords.length);
    }, 1700);
    return () => window.clearInterval(timer);
  }, [playing, keywords.length, reducedMotion]);

  const activeWord = keywords[activeIdx] || keywords[0];
  const pose = pickPoseForWord(activeWord, activeIdx);
  const styleLabel: Record<SignLanguageStyle, string> = {
    lsf: uiLanguage === 'ff' ? 'LSF (Maale Farayse)' : 'LSF (Langue des Signes)',
    african: uiLanguage === 'ff' ? 'Maale Afrik' : 'Signes Africains',
  };

  return (
    <div
      role="region"
      aria-label={
        uiLanguage === 'ff'
          ? 'Avatar Maale Junngo & Binndi mawɗi'
          : 'Avatar Langue des Signes et sous-titres synchronisés'
      }
      className={`rounded-2xl border border-[#D4B059]/60 bg-[#06261C] text-[#FAF5EA] overflow-hidden shadow-sm ${
        compact ? 'p-3' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#EED285]">
          <Hand className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{captionTitle || styleLabel[signLanguageStyle]}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setSignLanguageStyle(signLanguageStyle === 'lsf' ? 'african' : 'lsf')
            }
            className="px-2.5 py-1 rounded-lg bg-[#0D3B2E] border border-[#D4B059]/45 text-[11px] font-semibold text-[#EED285] hover:bg-[#134B3B]"
          >
            {signLanguageStyle === 'lsf' ? 'LSF' : uiLanguage === 'ff' ? 'Maale Afrik' : 'Signes Africains'}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause' : 'Play'}
            className="w-7 h-7 rounded-lg bg-[#D4B059] text-[#06261C] flex items-center justify-center hover:brightness-105"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Dignified Forest-Green & Brushed-Gold Animated Signing Avatar */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-b from-[#0D3B2E] to-[#051E16] border border-[#D4B059]/50 flex items-center justify-center shrink-0 overflow-hidden">
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            aria-hidden="true"
          >
            {/* Subtle Gold Halo */}
            <circle cx="60" cy="34" r="24" fill="#D4B059" opacity="0.12" />
            {/* Motion Arc */}
            <path
              d={pose.arcPath}
              fill="none"
              stroke="#EED285"
              strokeWidth="2"
              strokeDasharray="4 3"
              opacity="0.85"
            />
            {/* Shoulders & Tunic */}
            <path
              d="M32 118 L38 86 Q60 76 82 86 L88 118 Z"
              fill="#14523F"
              stroke="#D4B059"
              strokeWidth="1.5"
            />
            <path d="M52 84 L60 96 L68 84" fill="none" stroke="#EED285" strokeWidth="1.5" />
            {/* Head */}
            <circle cx="60" cy="40" r="15" fill="#C68B59" stroke="#EED285" strokeWidth="1.4" />
            {/* Dignified Cap / Headwrap Accent */}
            <path d="M46 34 Q60 22 74 34 Z" fill="#D4B059" />
            {/* Warm Expression Eyes & Smile */}
            <circle cx="55" cy="40" r="1.5" fill="#06261C" />
            <circle cx="65" cy="40" r="1.5" fill="#06261C" />
            <path d="M55 46 Q60 50 65 46" fill="none" stroke="#06261C" strokeWidth="1.4" strokeLinecap="round" />
            {/* Animated Arms */}
            <path
              d={pose.leftArm}
              fill="none"
              stroke="#EED285"
              strokeWidth="5"
              strokeLinecap="round"
              style={{ transition: 'all 420ms ease-in-out' }}
            />
            <path
              d={pose.rightArm}
              fill="none"
              stroke="#EED285"
              strokeWidth="5"
              strokeLinecap="round"
              style={{ transition: 'all 420ms ease-in-out' }}
            />
            {/* Expressive Signing Hands */}
            <circle
              cx={pose.leftHand.cx}
              cy={pose.leftHand.cy}
              r="6.5"
              fill="#F2D586"
              stroke="#06261C"
              strokeWidth="1.5"
              style={{ transition: 'all 420ms ease-in-out' }}
            />
            <circle
              cx={pose.rightHand.cx}
              cy={pose.rightHand.cy}
              r="6.5"
              fill="#F2D586"
              stroke="#06261C"
              strokeWidth="1.5"
              style={{ transition: 'all 420ms ease-in-out' }}
            />
          </svg>
          <span className="absolute bottom-1 inset-x-1 text-center text-[10px] font-bold text-[#EED285] bg-[#06261C]/85 rounded-md py-0.5 truncate px-1">
            {activeWord}
          </span>
        </div>

        {/* Synchronized Keywords + Large-Format Subtitles */}
        <div className="flex-1 min-w-0 space-y-2.5 w-full">
          <div className="flex flex-wrap items-center gap-1.5">
            {keywords.map((kw, i) => (
              <button
                key={`${kw}-${i}`}
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  i === activeIdx
                    ? 'bg-[#D4B059] text-[#06261C] shadow-xs'
                    : 'bg-[#0D3B2E] text-[#FAF5EA]/85 border border-[#D4B059]/30 hover:border-[#EED285]'
                }`}
              >
                {kw}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-[#E5C675] font-medium">
            {pose.glossCue}
          </div>

          <div className="rounded-xl bg-[#0B3226] border border-[#D4B059]/35 px-3.5 py-2.5">
            <div className="flex items-start gap-2">
              <Captions className="w-4 h-4 text-[#EED285] shrink-0 mt-1" aria-hidden="true" />
              <p
                className={`font-semibold text-[#FAF5EA] leading-relaxed ${
                  compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
                }`}
              >
                {text}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. GLOBAL LIVE ACCESSIBILITY LAYER (VISUAL PULSE + BLIND VOICE COMMANDS)
// =========================================================================
interface GlobalAccessibilityLiveLayerProps {
  activeTab: ActiveTab;
  uiLanguage: UILanguage;
  onNavigateTab: (tab: ActiveTab) => void;
}

const TAB_SPOKEN_TITLES: Record<UILanguage, Record<string, string>> = {
  fr: {
    home: 'Accueil Pulaagu. Choisissez Discuter, Traduire, Apprendre, Patrimoine ou Quiz.',
    chat: 'Espace Discuter. Parlez ou écrivez dans votre langue.',
    translate: 'Espace Traduire en Pulaar et langues du monde.',
    learn: 'Espace Apprendre le Pulaar : alphabet, chiffres et leçons.',
    culture: 'Espace Patrimoine, Afrique et mémoire ancestrale.',
    tools: 'Espace Calcul, Rendu de monnaie et Quiz universels illimités.',
    accessibility: 'Espace Accessibilité, Langue des Signes et Confort.',
    encyclopedia: 'Espace Savoirs et Monde : 195 pays, villes et métiers.',
    museum: 'Atelier et Galerie de Papa Malick Dieng.',
  },
  ff: {
    home: 'Jaɓɓorgo Pulaagu. Suɓo Yeewtidde, Firo, Janngude, Pinal walla Ƴeewndo.',
    chat: 'Nokku Yeewtidde. Haal walla winndu e ɗemngal maa.',
    translate: 'Nokku Firo e Pulaar e ɗemɗe winndere.',
    learn: 'Nokku Janngude Pulaar : alifba, limooje e jannde.',
    culture: 'Nokku Pinal, Afrik e ndonu maamiraaɓe.',
    tools: 'Nokku Limto kaalis e Ƴeewndo winndere alaa keeri.',
    accessibility: 'Nokku Newaare, Maale junngo e Daande.',
    encyclopedia: 'Gannde winndere : leyɗeele 195, gure e golle.',
    museum: 'Galle naalankaagal Papa Malick Dieng.',
  },
  en: {
    home: 'Pulaagu Home. Choose Chat, Translate, Learn, Heritage, or Quiz.',
    chat: 'Chat Space. Speak or write in your language.',
    translate: 'Translate Space in Pulaar and world languages.',
    learn: 'Learn Pulaar: alphabet, numbers, and lessons.',
    culture: 'Heritage Space: Africa and ancestral memory.',
    tools: 'Money Calculator and Unlimited Universal Quiz.',
    accessibility: 'Accessibility, Sign Language, and Comfort Hub.',
    encyclopedia: 'World Knowledge: 195 countries, cities, and crafts.',
    museum: 'Papa Malick Dieng Workshop and Gallery.',
  },
  ar: {
    home: 'الرئيسية في Pulaagu.',
    chat: 'مساحة المحادثة.',
    translate: 'مساحة الترجمة.',
    learn: 'مساحة التعلّم.',
    culture: 'مساحة التراث الإفريقي.',
    tools: 'الحساب والاختبارات العالمية بلا حدود.',
    accessibility: 'مساحة إمكانية الوصول.',
    encyclopedia: 'المعرفة العالمية و١٩٥ دولة.',
    museum: 'معرض بابا مالك ديينغ.',
  },
  zh: {
    home: 'Pulaagu 首页。',
    chat: '对话空间。',
    translate: '翻译空间。',
    learn: '学习普拉尔语。',
    culture: '非洲文化遗产。',
    tools: '货币计算与无限问答。',
    accessibility: '无障碍与设置。',
    encyclopedia: '世界百科与195国。',
    museum: '帕帕·马利克·迪昂艺术馆。',
  },
  ru: {
    home: 'Главная Pulaagu.',
    chat: 'Пространство общения.',
    translate: 'Переводчик.',
    learn: 'Изучение пулаар.',
    culture: 'Наследие Африки.',
    tools: 'Расчёт сдачи и бесконечная викторина.',
    accessibility: 'Доступность и комфорт.',
    encyclopedia: 'Энциклопедия 195 стран мира.',
    museum: 'Галерея Папа Малика Дьенга.',
  },
};

export const GlobalAccessibilityLiveLayer: React.FC<GlobalAccessibilityLiveLayerProps> = ({
  activeTab,
  uiLanguage,
  onNavigateTab,
}) => {
  const {
    blindVoiceMode,
    deafVisualSignMode,
    visualSignal,
    emitVisualSignal,
    hapticNavigate,
    hapticSuccess,
    hapticError,
  } = useTheme();
  const [voiceListening, setVoiceListening] = useState(false);
  const [lastVoiceStatus, setLastVoiceStatus] = useState('');
  const prevTabRef = useRef<ActiveTab>(activeTab);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  // Automatically announce screen changes when Blind Voice Mode is ON
  useEffect(() => {
    if (!blindVoiceMode) {
      prevTabRef.current = activeTab;
      return;
    }
    if (prevTabRef.current !== activeTab) {
      prevTabRef.current = activeTab;
      hapticNavigate();
      const map = TAB_SPOKEN_TITLES[uiLanguage] || TAB_SPOKEN_TITLES.fr;
      const announcement = map[activeTab] || activeTab;
      speakQuickAnnouncement(announcement, uiLanguage);
    }
  }, [activeTab, blindVoiceMode, hapticNavigate, uiLanguage]);

  const executeVoiceCommand = useCallback(
    (transcriptRaw: string) => {
      const text = transcriptRaw.toLowerCase().trim();
      if (!text) return;
      setLastVoiceStatus(`« ${transcriptRaw} »`);

      // Choice 1..4 commands
      if (/\b(choix\s*1|numéro\s*1|option\s*1|un|1|premier|go'o|goo|one)\b/.test(text)) {
        hapticSuccess();
        window.dispatchEvent(
          new CustomEvent<PulaarVoiceCommandDetail>(PULAAR_VOICE_COMMAND_EVENT, {
            detail: { action: 'choice', index: 0, raw: transcriptRaw },
          })
        );
        return;
      }
      if (/\b(choix\s*2|numéro\s*2|option\s*2|deux|2|deuxième|ɗiɗi|didi|two)\b/.test(text)) {
        hapticSuccess();
        window.dispatchEvent(
          new CustomEvent<PulaarVoiceCommandDetail>(PULAAR_VOICE_COMMAND_EVENT, {
            detail: { action: 'choice', index: 1, raw: transcriptRaw },
          })
        );
        return;
      }
      if (/\b(choix\s*3|numéro\s*3|option\s*3|trois|3|troisième|tati|three)\b/.test(text)) {
        hapticSuccess();
        window.dispatchEvent(
          new CustomEvent<PulaarVoiceCommandDetail>(PULAAR_VOICE_COMMAND_EVENT, {
            detail: { action: 'choice', index: 2, raw: transcriptRaw },
          })
        );
        return;
      }
      if (/\b(choix\s*4|numéro\s*4|option\s*4|quatre|4|quatrième|nayi|four)\b/.test(text)) {
        hapticSuccess();
        window.dispatchEvent(
          new CustomEvent<PulaarVoiceCommandDetail>(PULAAR_VOICE_COMMAND_EVENT, {
            detail: { action: 'choice', index: 3, raw: transcriptRaw },
          })
        );
        return;
      }

      // Next / Repeat commands
      if (/\b(suivant|suivante|prochain|garowal|next)\b/.test(text)) {
        hapticNavigate();
        window.dispatchEvent(
          new CustomEvent<PulaarVoiceCommandDetail>(PULAAR_VOICE_COMMAND_EVENT, {
            detail: { action: 'next', raw: transcriptRaw },
          })
        );
        return;
      }
      if (/\b(répéter|repeter|relire|lire|repeat|heɗo)\b/.test(text)) {
        hapticNavigate();
        window.dispatchEvent(
          new CustomEvent<PulaarVoiceCommandDetail>(PULAAR_VOICE_COMMAND_EVENT, {
            detail: { action: 'repeat', raw: transcriptRaw },
          })
        );
        return;
      }

      // Navigation commands
      if (/\b(accueil|maison|home|jaɓɓorgo)\b/.test(text)) {
        onNavigateTab('home');
        return;
      }
      if (/\b(traduire|traduction|firo|translate)\b/.test(text)) {
        onNavigateTab('translate');
        return;
      }
      if (/\b(quiz|quizz|calcul|monnaie|ƴeewndo)\b/.test(text)) {
        onNavigateTab('tools');
        return;
      }
      if (/\b(discuter|chat|parler|yeewtidde)\b/.test(text)) {
        onNavigateTab('chat');
        return;
      }
      if (/\b(patrimoine|afrique|pinal|heritage)\b/.test(text)) {
        onNavigateTab('culture');
        return;
      }
      if (/\b(apprendre|leçon|janngude|learn)\b/.test(text)) {
        onNavigateTab('learn');
        return;
      }
      if (/\b(accessibilité|handicap|newaare|accessibility)\b/.test(text)) {
        onNavigateTab('accessibility');
        return;
      }

      hapticError();
      speakQuickAnnouncement(
        uiLanguage === 'ff'
          ? 'Yamiroore anndaaka. Wiʼ « Choix 1 », « Suivant », « Traduire » walla « Accueil ».'
          : 'Commande non reconnue. Dites par exemple : Choix 1, Suivant, Traduire, Quiz ou Accueil.',
        uiLanguage
      );
    },
    [hapticError, hapticNavigate, hapticSuccess, onNavigateTab, uiLanguage]
  );

  const startVoiceCommand = useCallback(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecCtor =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (typeof SpeechRecCtor !== 'function') {
      hapticError();
      speakQuickAnnouncement(
        uiLanguage === 'ff'
          ? 'Mikro yamiroore daande alaa e ndee navigator.'
          : 'La commande vocale n’est pas disponible sur ce navigateur.',
        uiLanguage
      );
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec = new (SpeechRecCtor as any)();
      rec.lang = uiLanguage === 'en' ? 'en-US' : uiLanguage === 'ar' ? 'ar-SA' : 'fr-FR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;
      setVoiceListening(true);
      hapticNavigate();
      emitVisualSignal(
        'listening',
        uiLanguage === 'ff'
          ? 'Mikro ina heɗoo… Wiʼ « Choix 1 », « Suivant », « Accueil »'
          : 'Écoute vocale active… Dites « Choix 1 », « Suivant », « Traduire » ou « Accueil »'
      );

      rec.onresult = (event: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setVoiceListening(false);
        executeVoiceCommand(transcript);
      };
      rec.onerror = () => {
        setVoiceListening(false);
      };
      rec.onend = () => {
        setVoiceListening(false);
      };
      rec.start();
    } catch {
      setVoiceListening(false);
    }
  }, [emitVisualSignal, executeVoiceCommand, hapticError, hapticNavigate, uiLanguage]);

  // Global Long-Press (~650ms) anywhere on screen to activate voice commands when Blind Mode is ON
  useEffect(() => {
    if (!blindVoiceMode) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        startVoiceCommand();
      }, 650);
    };
    const clearPress = () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    };
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', clearPress, { passive: true });
    window.addEventListener('pointercancel', clearPress, { passive: true });
    window.addEventListener('pointermove', clearPress, { passive: true });
    return () => {
      clearPress();
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', clearPress);
      window.removeEventListener('pointercancel', clearPress);
      window.removeEventListener('pointermove', clearPress);
    };
  }, [blindVoiceMode, startVoiceCommand]);

  const borderColorClass =
    visualSignal?.kind === 'success'
      ? 'ring-[#10B981] bg-[#064E3B]/95 border-[#6EE7B7]'
      : visualSignal?.kind === 'error'
      ? 'ring-[#F59E0B] bg-[#78350F]/95 border-[#FCD34D]'
      : 'ring-[#EED285] bg-[#06261C]/95 border-[#EED285]';

  return (
    <>
      {/* 1. Soft Luminous Viewport Border Pulse + Explicit Visual Icon Badge (Deaf & Hard-of-Hearing) */}
      {visualSignal && (deafVisualSignMode || visualSignal.kind === 'listening') && (
        <>
          <div
            aria-hidden="true"
            className={`fixed inset-0 z-[80] pointer-events-none ring-[6px] ring-inset animate-pulse ${
              visualSignal.kind === 'success'
                ? 'ring-[#10B981]/80'
                : visualSignal.kind === 'error'
                ? 'ring-[#F59E0B]/80'
                : 'ring-[#EED285]/80'
            }`}
          />
          <div
            role="status"
            aria-live="assertive"
            className="fixed top-4 inset-x-4 z-[85] flex justify-center pointer-events-none"
          >
            <div
              className={`max-w-xl rounded-2xl border-2 px-4 py-3 text-[#FAF5EA] shadow-2xl flex items-center gap-3 ${borderColorClass}`}
            >
              {visualSignal.kind === 'success' ? (
                <CheckCircle2 className="w-6 h-6 text-[#6EE7B7] shrink-0" />
              ) : visualSignal.kind === 'error' ? (
                <XCircle className="w-6 h-6 text-[#FCD34D] shrink-0" />
              ) : visualSignal.kind === 'listening' ? (
                <Mic className="w-6 h-6 text-[#EED285] animate-pulse shrink-0" />
              ) : (
                <Bell className="w-6 h-6 text-[#EED285] shrink-0" />
              )}
              <span className="text-sm sm:text-base font-bold leading-snug">
                {visualSignal.message}
              </span>
            </div>
          </div>
        </>
      )}
    </>
  );
};
