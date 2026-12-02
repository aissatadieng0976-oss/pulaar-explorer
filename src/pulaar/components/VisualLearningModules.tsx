// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React from 'react';
import { Check, Volume2 } from 'lucide-react';
import {
  PULAAR_COLORS,
  PULAAR_NUMBERS,
  PULAAR_PLANTS,
  type PlantSvgKey,
} from '../data/visualLearning';
import { SpeakButton } from './VoiceControls';
import { WikimediaDocPhoto } from './WikimediaDocPhoto';
import { useTheme } from '../context/ThemeContext';
import { useAccessControl } from '../context/AccessControlContext';
import { PremiumLockedCard } from './AccessGateUI';
import type { UILanguage } from '../types/pulaar';
import type { LearnedItemCategory } from '../lib/learningProgress';

interface VisualLearningProps {
  mode: 'colors' | 'numbers' | 'plants';
  uiLanguage: UILanguage;
  billingToken?: string | null;
  learnedIdSet: Set<string>;
  onToggleLearned: (item: {
    id: string;
    label: string;
    gloss?: string;
    category: LearnedItemCategory;
  }) => void;
  onAudioError: (err: string) => void;
}

const VISUAL_COPY: Record<
  UILanguage,
  {
    colorsIntro: string;
    numbersIntro: string;
    plantsIntro: string;
    phoneticLabel: string;
    exampleLabel: string;
    markLearned: string;
    learned: string;
    visualRepLabel: string;
    simpleGuideNote: string;
  }
> = {
  fr: {
    colorsIntro:
      'Lexique chromatique attesté en Pulaar avec repères visuels haute lisibilité, textures d’accessibilité, phonétique et écoute vocale.',
    numbersIntro:
      'Numération traditionnelle en Pulaar structurée en base 5 et base 10, avec repères numériques et prononciation authentique.',
    plantsIntro:
      'Flore, arbres nourriciers et produits du terroir sahélien illustrés par des photographies documentaires réelles et leurs usages patrimoniaux.',
    phoneticLabel: 'Repère phonétique',
    exampleLabel: 'Exemple',
    markLearned: 'Marquer acquis',
    learned: 'Acquis',
    visualRepLabel: 'Repère visuel',
    simpleGuideNote:
      'Mode guidé actif : un repère clair par carte, sans surcharge visuelle.',
  },
  ff: {
    colorsIntro:
      'Nooneeji pulaar tabitinaaɗi, e maandeeji gite laaɓtuɗi, taro e heɗagol daande.',
    numbersIntro:
      'Limooje pulaar e toɓɓe gite (tuugnorgal 5 e 10) ngam janngude e weeɓre.',
    plantsIntro:
      'Leɗɗe e gese pinal men e Sahel, e nate laaɓtuɗe e nafoore mum en e nguurndam.',
    phoneticLabel: 'Taro konngol',
    exampleLabel: 'Yeru',
    markLearned: 'Maantino ko heɓaa',
    learned: 'Heɓaama',
    visualRepLabel: 'Maande gite',
    simpleGuideNote:
      'Njuɓɓudi deeƴndi ina golla : kabaaru laaɓtuɗo e kala kartal.',
  },
  en: {
    colorsIntro:
      'Attested Pulaar colors with distinct visual patterns (colorblind & sensory accessible), phonetic guides, and audio playback.',
    numbersIntro:
      'Pulaar numbers with visual bead counting (base 5 & 10 structure) for intuitive, accessible learning.',
    plantsIntro:
      'Iconic Sahelian and Fulani heritage trees and crops with botanical illustrations and verified cultural notes.',
    phoneticLabel: 'Phonetic cue',
    exampleLabel: 'Example',
    markLearned: 'Mark learned',
    learned: 'Learned',
    visualRepLabel: 'Visual cue',
    simpleGuideNote:
      'Calm guided mode active: clear visual anchors on every card.',
  },
  ar: {
    colorsIntro:
      'الألوان الموثّقة بالبولار مع رموز بصرية واضحة ونطق صوتي لمساندة التعلّم البصري الشامل.',
    numbersIntro:
      'الأرقام بالبولار مع تمثيل بصري بالنقاط (نظام الخمسات والعشرات) لتعلّم سهل وواضح.',
    plantsIntro:
      'الأشجار والنباتات التراثية في الثقافة الفولانية والساحل مع رسوم نباتية ومعلومات موثّقة.',
    phoneticLabel: 'دليل النطق',
    exampleLabel: 'مثال',
    markLearned: 'تم التعلّم',
    learned: 'مكتسب',
    visualRepLabel: 'تمثيل بصري',
    simpleGuideNote: 'الوضع الهادئ مفعّل: إشارات بصرية واضحة دون إرهاق حسي.',
  },
  zh: {
    colorsIntro:
      '经核验的普拉尔语颜色词汇，配有清晰视觉纹理、发音提示与音频朗读，兼顾无障碍学习。',
    numbersIntro:
      '普拉尔语数字与可视化圆点计数（五进制与十进制结构），直观易学。',
    plantsIntro:
      '萨赫勒与富拉尼文化代表性树木和农作物，配有植物插画与真实文化说明。',
    phoneticLabel: '发音提示',
    exampleLabel: '例句',
    markLearned: '标记已掌握',
    learned: '已掌握',
    visualRepLabel: '视觉示意',
    simpleGuideNote: '宁静引导模式已开启：每张卡片保持清晰简洁的视觉锚点。',
  },
  ru: {
    colorsIntro:
      'Проверенные названия цветов на пулаар с визуальными узорами, фонетической подсказкой и озвучкой.',
    numbersIntro:
      'Числа на пулаар с наглядным счётом точками (пятеричная и десятичная система) для лёгкого запоминания.',
    plantsIntro:
      'Знаковые деревья и растения наследия фульбе и Сахеля с ботаническими иллюстрациями.',
    phoneticLabel: 'Фонетика',
    exampleLabel: 'Пример',
    markLearned: 'Отметить изученным',
    learned: 'Изучено',
    visualRepLabel: 'Визуальный ориентир',
    simpleGuideNote: 'Спокойный режим активен: чёткие визуальные ориентиры без перегрузки.',
  },
};

const PLANT_DOC_QUERIES: Record<PlantSvgKey, { query: string; fallback: string }> = {
  baobab: {
    query: 'Adansonia digitata baobab tree Senegal',
    fallback: 'Adansonia digitata baobab',
  },
  jujube: {
    query: 'Ziziphus mauritiana jujube fruit tree',
    fallback: 'Ziziphus mauritiana',
  },
  desert_date: {
    query: 'Balanites aegyptiaca desert date Sahel',
    fallback: 'Balanites aegyptiaca',
  },
  millet: {
    query: 'Pennisetum glaucum pearl millet harvest Africa',
    fallback: 'Pearl millet grain',
  },
  rice: {
    query: 'Oryza sativa rice field harvest West Africa',
    fallback: 'Rice paddy grain',
  },
  cowpea: {
    query: 'Vigna unguiculata cowpea niebe beans',
    fallback: 'Black-eyed pea Vigna unguiculata',
  },
  peanut: {
    query: 'Arachis hypogaea groundnut peanut harvest',
    fallback: 'Arachis hypogaea',
  },
  shea: {
    query: 'Vitellaria paradoxa shea tree nuts Africa',
    fallback: 'Vitellaria paradoxa karite',
  },
};

const PlantDocumentaryPhoto: React.FC<{
  svgKey: PlantSvgKey;
  alt: string;
  scientificName: string;
}> = ({ svgKey, alt, scientificName }) => {
  const cfg = PLANT_DOC_QUERIES[svgKey] || {
    query: scientificName,
    fallback: 'Sahel flora Africa tree',
  };
  return (
    <WikimediaDocPhoto
      query={cfg.query}
      fallbackQuery={cfg.fallback}
      alt={alt}
      fallbackArt="sahel"
      className="w-full h-36 rounded-xl border border-[#DFC996]/60 dark:border-[#244237]"
      imgClassName="object-cover object-center"
    />
  );
};

const SwatchPatternOverlay: React.FC<{
  pattern: string;
  textOnSwatch: 'light' | 'dark';
}> = ({ pattern, textOnSwatch }) => {
  const stroke = textOnSwatch === 'light' ? 'rgba(250,247,240,0.22)' : 'rgba(13,59,46,0.16)';
  if (pattern === 'solid') return null;
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
      {pattern === 'dots' && (
        <pattern id="pat-dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="1.4" fill={stroke} />
        </pattern>
      )}
      {pattern === 'stripes' && (
        <pattern id="pat-stripes" width="10" height="10" patternUnits="userSpaceOnUse">
          <line x1="0" y1="5" x2="10" y2="5" stroke={stroke} strokeWidth="1.5" />
        </pattern>
      )}
      {pattern === 'diagonal' && (
        <pattern id="pat-diag" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 10 L10 0" stroke={stroke} strokeWidth="1.4" />
        </pattern>
      )}
      {pattern === 'waves' && (
        <pattern id="pat-waves" width="16" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 5 Q4 1 8 5 T16 5" fill="none" stroke={stroke} strokeWidth="1.4" />
        </pattern>
      )}
      {pattern === 'grid' && (
        <pattern id="pat-grid" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0 L0 0 0 12" fill="none" stroke={stroke} strokeWidth="1.2" />
        </pattern>
      )}
      <rect
        width="100%"
        height="100%"
        fill={
          pattern === 'dots'
            ? 'url(#pat-dots)'
            : pattern === 'stripes'
            ? 'url(#pat-stripes)'
            : pattern === 'diagonal'
            ? 'url(#pat-diag)'
            : pattern === 'waves'
            ? 'url(#pat-waves)'
            : 'url(#pat-grid)'
        }
      />
    </svg>
  );
};

const NumberVisualBeads: React.FC<{ value: number }> = ({ value }) => {
  const formula =
    value <= 5
      ? `Base 5 · ${value}/5`
      : value < 10
      ? `5 + ${value - 5}`
      : value === 10
      ? 'Base 10 · 10'
      : value === 20
      ? '2 × 10'
      : value === 100
      ? '10 × 10'
      : '10 × 100';
  return (
    <div className="inline-flex items-center gap-1.5 py-0.5" aria-hidden="true">
      <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F0] dark:bg-[#182C25] border border-[#E7E1D4] dark:border-[#284237] font-mono text-[11px] font-semibold tabular-nums text-[#0D3B2E] dark:text-[#D4B059]">
        {formula}
      </span>
    </div>
  );
};

export const VisualLearningModules: React.FC<VisualLearningProps> = ({
  mode,
  uiLanguage,
  billingToken,
  learnedIdSet,
  onToggleLearned,
  onAudioError,
}) => {
  const c = VISUAL_COPY[uiLanguage] || VISUAL_COPY.fr;
  const { calmReading } = useTheme();
  const { galleryItemLimit } = useAccessControl();
  const sensoryCalm = calmReading;
  const visualPriority = calmReading;
  const simpleExplanations = calmReading;
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';

  const visibleColors = galleryItemLimit ? PULAAR_COLORS.slice(0, galleryItemLimit) : PULAAR_COLORS;
  const visibleNumbers = galleryItemLimit ? PULAAR_NUMBERS.slice(0, galleryItemLimit) : PULAAR_NUMBERS;
  const visiblePlants = galleryItemLimit ? PULAAR_PLANTS.slice(0, galleryItemLimit) : PULAAR_PLANTS;

  const intro =
    mode === 'colors' ? c.colorsIntro : mode === 'numbers' ? c.numbersIntro : c.plantsIntro;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#182C25] border border-[#E7E1D4] dark:border-[#21362D] px-5 py-4 space-y-1.5">
        <p className="text-sm text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed">{intro}</p>
        {(sensoryCalm || simpleExplanations) && (
          <p className="text-xs font-medium text-[#9A7426] dark:text-[#D4B059]">
            {c.simpleGuideNote}
          </p>
        )}
      </div>

      {/* 1. COLORS MODULE */}
      {mode === 'colors' && (
        <div
          className={`grid gap-4 ${
            sensoryCalm ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {visibleColors.map((col) => {
            const recordId = `vocab:${col.id}`;
            const isLearned = learnedIdSet.has(recordId);
            const localizedName = col.names[uiLanguage] || col.names.fr;
            return (
              <article
                key={col.id}
                className="fiche rounded-2xl bg-white dark:bg-[#11221C] border border-[#D4B059]/45 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    className="relative h-20 flex items-end justify-between px-4 py-3 border-b border-[#E7E1D4] dark:border-[#21362D]"
                    style={{ backgroundColor: col.hex }}
                  >
                    <SwatchPatternOverlay
                      pattern={col.pattern}
                      textOnSwatch={col.textOnSwatch}
                    />
                    <span
                      className={`relative z-10 font-display text-lg font-semibold ${
                        col.textOnSwatch === 'light' ? 'text-[#FAF7F0]' : 'text-[#0D3B2E]'
                      }`}
                    >
                      {col.pulaar}
                    </span>
                    <span
                      className={`relative z-10 text-xs font-medium ${
                        col.textOnSwatch === 'light' ? 'text-[#FAF7F0]/85' : 'text-[#3D4C46]'
                      }`}
                    >
                      {localizedName}
                    </span>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-[#9A7426] dark:text-[#D4B059]">
                        {visualPriority ? `${c.phoneticLabel} : ` : ''}[{col.phonetic}]
                      </span>
                      <SpeakButton
                        text={col.pulaar}
                        uiLanguage={uiLanguage}
                        variantId="fuuta_tooro"
                        textLanguage="ff"
                        onError={onAudioError}
                        compact
                        billingToken={billingToken}
                      />
                    </div>

                    <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182C25] border-s-2 border-[#D4B059] px-3 py-2 text-xs space-y-0.5">
                      <div className="pulaar-term pulaar-glyph text-base font-semibold" lang="ff">
                        {col.examplePulaar}
                      </div>
                      <div className="text-[#56655F] dark:text-[#9EB3A9]">
                        {isEn ? col.exampleEn : col.exampleFr}
                      </div>
                    </div>

                    {!simpleExplanations && (
                      <p className="fiche-note text-xs text-[#56655F] dark:text-[#9EB3A9] leading-relaxed">
                        {isEn ? col.variantNoteEn : col.variantNoteFr}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleLearned({
                        id: recordId,
                        label: col.pulaar,
                        gloss: localizedName,
                        category: 'vocab',
                      })
                    }
                    aria-pressed={isLearned}
                    className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                      isLearned
                        ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-[#0D3B2E] dark:border-[#1D6852]'
                        : 'bg-[#FAF7F0] dark:bg-[#182C25] text-[#0D3B2E] dark:text-[#F3EFE6] border-[#E7E1D4] dark:border-[#284237] hover:border-[#B8923A]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isLearned ? c.learned : c.markLearned}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {mode === 'colors' && galleryItemLimit !== null && PULAAR_COLORS.length > galleryItemLimit && (
        <PremiumLockedCard
          compact
          title={`+${PULAAR_COLORS.length - galleryItemLimit} autres couleurs illustrées en Accès Intégral`}
          description="Activez l’abonnement unique Accès Intégral Illimité (29,90 € / mois) pour débloquer 100 % des galeries visuelles."
        />
      )}

      {/* 2. NUMBERS MODULE */}
      {mode === 'numbers' && (
        <div
          className={`grid gap-4 ${
            sensoryCalm ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleNumbers.map((num) => {
            const recordId = `vocab:${num.id}`;
            const isLearned = learnedIdSet.has(recordId);
            const localizedName = num.names[uiLanguage] || num.names.fr;
            return (
              <article
                key={num.id}
                className="fiche rounded-2xl bg-white dark:bg-[#11221C] border border-[#D4B059]/45 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-3xl font-bold text-[#9A7426] dark:text-[#D4B059] tabular-nums">
                        {num.value}
                      </span>
                      <div>
                        <div className="font-display text-xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                          {num.pulaar}
                        </div>
                        <div className="text-xs text-[#56655F] dark:text-[#9EB3A9]">
                          {localizedName}
                        </div>
                      </div>
                    </div>
                    <SpeakButton
                      text={num.pulaar}
                      uiLanguage={uiLanguage}
                      variantId="fuuta_tooro"
                      textLanguage="ff"
                      onError={onAudioError}
                      compact
                      billingToken={billingToken}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E7E1D4] dark:border-[#21362D]">
                    <NumberVisualBeads value={num.value} />
                    <span className="text-xs font-mono text-[#56655F] dark:text-[#9EB3A9]">
                      [{num.phonetic}]
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#182C25] border-s-2 border-[#D4B059] px-3 py-2 text-xs space-y-0.5">
                    <div className="pulaar-term pulaar-glyph text-base font-semibold" lang="ff">
                      {num.examplePulaar}
                    </div>
                    <div className="text-[#56655F] dark:text-[#9EB3A9]">
                      {isEn ? num.exampleEn : num.exampleFr}
                    </div>
                  </div>

                  {num.variantNoteFr && !simpleExplanations && (
                    <p className="fiche-note text-xs text-[#56655F] dark:text-[#9EB3A9] leading-relaxed">
                      {num.variantNoteFr}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onToggleLearned({
                      id: recordId,
                      label: `${num.value} — ${num.pulaar}`,
                      gloss: localizedName,
                      category: 'vocab',
                    })
                  }
                  aria-pressed={isLearned}
                  className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                    isLearned
                      ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-[#0D3B2E] dark:border-[#1D6852]'
                      : 'bg-[#FAF7F0] dark:bg-[#182C25] text-[#0D3B2E] dark:text-[#F3EFE6] border-[#E7E1D4] dark:border-[#284237] hover:border-[#B8923A]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isLearned ? c.learned : c.markLearned}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
      {mode === 'numbers' && galleryItemLimit !== null && PULAAR_NUMBERS.length > galleryItemLimit && (
        <PremiumLockedCard
          compact
          title={`+${PULAAR_NUMBERS.length - galleryItemLimit} autres nombres illustrés en Accès Intégral`}
          description="Activez l’abonnement unique Accès Intégral Illimité (29,90 € / mois) pour débloquer l’intégralité de la galerie."
        />
      )}

      {/* 3. PLANTS MODULE */}
      {mode === 'plants' && (
        <div
          className={`grid gap-4 ${
            sensoryCalm ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {visiblePlants.map((plant) => {
            const recordId = `vocab:${plant.id}`;
            const isLearned = learnedIdSet.has(recordId);
            const localizedName = plant.names[uiLanguage] || plant.names.fr;
            const culturalNote = isFf
              ? plant.culturalNoteFf
              : isEn
              ? plant.culturalNoteEn
              : plant.culturalNoteFr;

            return (
              <article
                key={plant.id}
                className="fiche rounded-2xl bg-white dark:bg-[#11221C] border border-[#D4B059]/45 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <PlantDocumentaryPhoto
                    svgKey={plant.svgKey}
                    alt={`${plant.pulaar} — ${localizedName} (${plant.scientificName})`}
                    scientificName={plant.scientificName}
                  />

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display pulaar-glyph text-lg font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] break-words">
                        {plant.pulaar}
                      </h3>
                      <div className="text-xs font-medium text-[#9A7426] dark:text-[#D4B059]">
                        {localizedName}
                      </div>
                      <div className="text-[11px] italic text-[#56655F] dark:text-[#9EB3A9]">
                        {plant.scientificName}
                      </div>
                    </div>
                    <SpeakButton
                      text={plant.pulaar}
                      uiLanguage={uiLanguage}
                      variantId="fuuta_tooro"
                      textLanguage="ff"
                      onError={onAudioError}
                      compact
                      billingToken={billingToken}
                    />
                  </div>

                  {visualPriority && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#0D3B2E] dark:text-[#D4B059]">
                      <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>[{plant.phonetic}]</span>
                    </div>
                  )}

                  <p className="text-xs text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed">
                    {culturalNote}
                  </p>

                  {!simpleExplanations && (
                    <p className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] leading-relaxed pt-1 border-t border-[#E7E1D4]/70 dark:border-[#21362D]">
                      {plant.variantNoteFr}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onToggleLearned({
                      id: recordId,
                      label: plant.pulaar,
                      gloss: localizedName,
                      category: 'vocab',
                    })
                  }
                  aria-pressed={isLearned}
                  className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                    isLearned
                      ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-[#0D3B2E] dark:border-[#1D6852]'
                      : 'bg-[#FAF7F0] dark:bg-[#182C25] text-[#0D3B2E] dark:text-[#F3EFE6] border-[#E7E1D4] dark:border-[#284237] hover:border-[#B8923A]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isLearned ? c.learned : c.markLearned}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
      {mode === 'plants' && galleryItemLimit !== null && PULAAR_PLANTS.length > galleryItemLimit && (
        <PremiumLockedCard
          compact
          title={`+${PULAAR_PLANTS.length - galleryItemLimit} autres fruits, arbres & plantes en Accès Intégral`}
          description="Activez l’abonnement unique Accès Intégral Illimité (29,90 € / mois) pour débloquer 100 % de la galerie fruits & plantes."
        />
      )}
    </div>
  );
};
