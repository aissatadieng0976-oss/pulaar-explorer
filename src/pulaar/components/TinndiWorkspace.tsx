// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Feather,
  Moon,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  TINNDI_STORIES,
  type PulaaguValueKey,
  type TinndiScene,
  type TinndiStory,
} from '../data/tinndi';
import { SpeakButton } from './VoiceControls';
import { useTheme } from '../context/ThemeContext';
import type { UILanguage } from '../types/pulaar';

interface TinndiWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  onShareAncestorMemory: (sourceText: string, pulaarText: string) => void;
}

const TINNDI_COPY: Record<
  UILanguage,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAll: string;
    stepModeLabel: string;
    fullModeLabel: string;
    sceneOf: (current: number, total: number) => string;
    prevStep: string;
    nextStep: string;
    moralLabel: string;
    transmissionLabel: string;
    shareMemoryBtn: string;
    shareMemoryHint: string;
    backToList: string;
    readStory: string;
    scenesUnit: string;
    simpleGuideBadge: string;
  }
> = {
  fr: {
    eyebrow: 'TINNDI · Mémoire de nos aïeux',
    title: 'Contes & transmissions orales',
    subtitle:
      'Des récits apaisés inspirés du Pulaaku / Pulaagu (patience, hospitalité, dignité, vérité), lus en Pulaar / Pular / Fulfulde et découpés étape par étape pour une lecture accessible à tous.',
    filterAll: 'Toutes les valeurs',
    stepModeLabel: 'Lecture étape par étape',
    fullModeLabel: 'Récit complet',
    sceneOf: (c, t) => `Étape ${c} sur ${t}`,
    prevStep: 'Étape précédente',
    nextStep: 'Étape suivante',
    moralLabel: 'Sagesse transmise (Wasiya)',
    transmissionLabel: 'Note d’authenticité & transmission',
    shareMemoryBtn: 'Transmettre un conte ou souvenir familial',
    shareMemoryHint:
      'Vous connaissez un conte d’un grand-parent ou une variante de votre village ? Enrichissez la mémoire partagée.',
    backToList: 'Tous les récits TINNDI',
    readStory: 'Lire le récit',
    scenesUnit: 'étapes',
    simpleGuideBadge: 'Repère simple',
  },
  ff: {
    eyebrow: 'TINNDI · Siftorde maamiraaɓe men',
    title: 'Taali & pinal haala',
    subtitle:
      'Taali deeƴɗi tuugiiɗi e Pulaaku / Pulaagu (munyal, koɗaagu, neɗɗaaku, goonga), e taro daande e taƴe laaɓtuɗe ngam newnude jaŋde kala neɗɗo.',
    filterAll: 'Jikkuuji fof',
    stepModeLabel: 'Taro taƴre-taƴre',
    fullModeLabel: 'Taalol timmungol',
    sceneOf: (c, t) => `Taƴre ${c} / ${t}`,
    prevStep: 'Taƴre ɓennunde',
    nextStep: 'Taƴre aroore',
    moralLabel: 'Wasiya taalol',
    transmissionLabel: 'Goonga e jokkere pinal',
    shareMemoryBtn: 'Lollinde taalol walla siftorde galle',
    shareMemoryHint:
      'Aɗa anndi taalol maamiraaɓe maa walla firo wuro maa ? Ɓeydu ɗum e finnde renndo.',
    backToList: 'Taali TINNDI fof',
    readStory: 'Tar taalol',
    scenesUnit: 'taƴe',
    simpleGuideBadge: 'Faamngo weeɓngo',
  },
  en: {
    eyebrow: 'TINNDI · Memory of our elders',
    title: 'Tales & oral heritage',
    subtitle:
      'Calm stories rooted in Pulaaku / Pulaagu values (patience, hospitality, humanity, truth), read in Pulaar / Pular / Fulfulde and structured step by step for accessible reading.',
    filterAll: 'All values',
    stepModeLabel: 'Step-by-step reading',
    fullModeLabel: 'Full story',
    sceneOf: (c, t) => `Step ${c} of ${t}`,
    prevStep: 'Previous step',
    nextStep: 'Next step',
    moralLabel: 'Ancestral wisdom (Wasiya)',
    transmissionLabel: 'Authenticity & transmission note',
    shareMemoryBtn: 'Share a family tale or elder’s memory',
    shareMemoryHint:
      'Do you remember a story from your grandparents or village? Contribute it to our living heritage corpus.',
    backToList: 'All TINNDI stories',
    readStory: 'Read story',
    scenesUnit: 'steps',
    simpleGuideBadge: 'Simple guide',
  },
  ar: {
    eyebrow: 'TINNDI · ذاكرة أجدادنا',
    title: 'الحكايات والتراث الشفهي',
    subtitle:
      'قصص هادئة مستوحاة من قيم البولاغو (الصبر والضيافة والإنسانية والصدق)، مقسّمة خطوة بخطوة لقراءة مريحة وشاملة.',
    filterAll: 'كل القيم',
    stepModeLabel: 'قراءة خطوة بخطوة',
    fullModeLabel: 'القصة كاملة',
    sceneOf: (c, t) => `الخطوة ${c} من ${t}`,
    prevStep: 'الخطوة السابقة',
    nextStep: 'الخطوة التالية',
    moralLabel: 'الحكمة الموروثة (Wasiya)',
    transmissionLabel: 'ملاحظة الأصالة والتوارث',
    shareMemoryBtn: 'مشاركة حكاية عائلية أو ذكرى من الأجداد',
    shareMemoryHint:
      'هل تحفظ حكاية من أجدادك أو قريتك؟ يمكنك إضافتها إلى المدوّنة التراثية المشتركة.',
    backToList: 'كل حكايات TINNDI',
    readStory: 'قراءة القصة',
    scenesUnit: 'خطوات',
    simpleGuideBadge: 'توضيح مبسّط',
  },
  zh: {
    eyebrow: 'TINNDI · 先辈的记忆',
    title: '民间故事与口述传承',
    subtitle:
      '源于富拉尼美德（耐心、好客、仁爱、真诚）的宁静故事，配有普拉尔语朗读与分步阅读模式，适合所有学习者。',
    filterAll: '全部主题',
    stepModeLabel: '分步阅读',
    fullModeLabel: '全文阅读',
    sceneOf: (c, t) => `第 ${c} / ${t} 步`,
    prevStep: '上一步',
    nextStep: '下一步',
    moralLabel: '先辈箴言 (Wasiya)',
    transmissionLabel: '真实性与传承说明',
    shareMemoryBtn: '分享家族故事或长辈记忆',
    shareMemoryHint: '您是否记得祖辈流传的故事或家乡版本？欢迎贡献至社区母语语料库。',
    backToList: '返回全部 TINNDI 故事',
    readStory: '阅读故事',
    scenesUnit: '步',
    simpleGuideBadge: '简明提示',
  },
  ru: {
    eyebrow: 'TINNDI · Память наших предков',
    title: 'Сказки и устное наследие',
    subtitle:
      'Спокойные предания о ценностях Пулаагу (терпение, гостеприимство, человечность, правда) с озвучкой и пошаговым чтением.',
    filterAll: 'Все ценности',
    stepModeLabel: 'Пошаговое чтение',
    fullModeLabel: 'Весь рассказ',
    sceneOf: (c, t) => `Шаг ${c} из ${t}`,
    prevStep: 'Назад',
    nextStep: 'Далее',
    moralLabel: 'Наставление предков (Wasiya)',
    transmissionLabel: 'Заметка о подлинности и передаче',
    shareMemoryBtn: 'Поделиться семейным преданием',
    shareMemoryHint:
      'Помните сказку бабушки, дедушки или вариант вашего селения? Добавьте его в общий корпус.',
    backToList: 'Все рассказы TINNDI',
    readStory: 'Читать рассказ',
    scenesUnit: 'шага',
    simpleGuideBadge: 'Простое пояснение',
  },
};

const SceneEmblem: React.FC<{ cue: TinndiScene['visualCue'] }> = ({ cue }) => {
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-[#0D3B2E] dark:fill-[#182C25]" />
      {cue === 'moon' && (
        <>
          <path d="M38 18 A14 14 0 1 0 46 42 A11 11 0 1 1 38 18 Z" fill="#D4B059" />
          <circle cx="45" cy="22" r="2" fill="#FAF7F0" />
        </>
      )}
      {cue === 'baobab' && (
        <>
          <rect x="27" y="34" width="10" height="18" rx="3" fill="#D4B059" />
          <circle cx="23" cy="27" r="7" fill="#FAF7F0" opacity="0.9" />
          <circle cx="32" cy="22" r="8" fill="#FAF7F0" />
          <circle cx="41" cy="27" r="7" fill="#FAF7F0" opacity="0.9" />
        </>
      )}
      {cue === 'river' && (
        <>
          <path d="M12 28 Q22 20 32 28 T52 28" stroke="#D4B059" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M12 39 Q22 31 32 39 T52 39" stroke="#FAF7F0" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        </>
      )}
      {cue === 'hearth' && (
        <>
          <path d="M32 16 C40 26 42 36 32 46 C22 36 24 26 32 16 Z" fill="#D4B059" />
          <path d="M32 26 C36 32 36 38 32 43 C28 38 28 32 32 26 Z" fill="#FAF7F0" />
        </>
      )}
      {cue === 'bird' && (
        <>
          <path d="M16 34 Q26 20 34 32 Q42 20 50 32" stroke="#D4B059" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="44" r="3" fill="#FAF7F0" opacity="0.7" />
        </>
      )}
      {cue === 'lantern' && (
        <>
          <rect x="24" y="22" width="16" height="22" rx="6" stroke="#D4B059" strokeWidth="2.8" fill="none" />
          <circle cx="32" cy="33" r="4.5" fill="#FAF7F0" />
          <line x1="32" y1="14" x2="32" y2="22" stroke="#D4B059" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const TinndiWorkspace: React.FC<TinndiWorkspaceProps> = ({
  uiLanguage,
  billingToken,
  onShareAncestorMemory,
}) => {
  const c = TINNDI_COPY[uiLanguage] || TINNDI_COPY.fr;
  const { calmReading } = useTheme();
  const sensoryCalm = calmReading;
  const visualPriority = calmReading;
  const simpleExplanations = calmReading;
  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';

  const [valueFilter, setValueFilter] = useState<'all' | PulaaguValueKey>('all');
  const [selectedStoryId, setSelectedStoryId] = useState<string>(TINNDI_STORIES[0].id);
  const [stepByStep, setStepByStep] = useState<boolean>(true);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [audioError, setAudioError] = useState<string>('');

  const filteredStories = useMemo(() => {
    if (valueFilter === 'all') return TINNDI_STORIES;
    return TINNDI_STORIES.filter((s) => s.valueKey === valueFilter);
  }, [valueFilter]);

  const activeStory: TinndiStory =
    filteredStories.find((s) => s.id === selectedStoryId) || filteredStories[0] || TINNDI_STORIES[0];

  const useStepMode = sensoryCalm || stepByStep;
  const safeStepIdx = Math.min(stepIndex, Math.max(0, activeStory.scenes.length - 1));
  const visibleScenes = useStepMode
    ? [activeStory.scenes[safeStepIdx]]
    : activeStory.scenes;

  const handleSelectStory = (story: TinndiStory) => {
    setSelectedStoryId(story.id);
    setStepIndex(0);
    setAudioError('');
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Editorial Hero — TINNDI */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0D3B2E] text-[#FAF7F0] border border-[#B8923A]/35 px-6 sm:px-8 py-6 sm:py-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4B059] to-transparent opacity-80"
        />
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4B059] tracking-wide">
              <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{c.eyebrow}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAF7F0]">
              {c.title}
            </h1>
            <p className="text-sm text-[#FAF7F0]/82 leading-relaxed">{c.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              onShareAncestorMemory(
                'Conte ou souvenir familial TINNDI',
                ''
              )
            }
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D4B059] text-[#0D3B2E] text-xs sm:text-sm font-semibold hover:bg-[#DFBE6B] transition-colors whitespace-nowrap shrink-0"
          >
            <Feather className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{c.shareMemoryBtn}</span>
          </button>
        </div>
      </section>

      {/* Filter by Pulaagu value + Reading mode switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: c.filterAll },
              { id: 'munyal', label: 'Munyal' },
              { id: 'kodaagu', label: 'Koɗaagu' },
              { id: 'neddaaku', label: 'Neɗɗaaku' },
              { id: 'goonga', label: 'Goonga' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setValueFilter(f.id);
                setStepIndex(0);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] whitespace-nowrap ${
                valueFilter === f.id
                  ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-[#0D3B2E] dark:border-[#1D6852]'
                  : 'bg-white dark:bg-[#11221C] text-[#3D4C46] dark:text-[#C5D4CC] border-[#E7E1D4] dark:border-[#21362D] hover:border-[#B8923A]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] self-start">
          <button
            type="button"
            onClick={() => setStepByStep(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[34px] whitespace-nowrap ${
              useStepMode
                ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0]'
                : 'text-[#56655F] dark:text-[#9EB3A9]'
            }`}
          >
            {c.stepModeLabel}
          </button>
          <button
            type="button"
            onClick={() => setStepByStep(false)}
            disabled={sensoryCalm}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[34px] whitespace-nowrap disabled:opacity-45 ${
              !useStepMode
                ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0]'
                : 'text-[#56655F] dark:text-[#9EB3A9]'
            }`}
          >
            {c.fullModeLabel}
          </button>
        </div>
      </div>

      {/* Main Split: Story Selector + Active Story Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Story List */}
        <aside className="lg:col-span-4 space-y-2.5">
          {filteredStories.map((story) => {
            const isSelected = story.id === activeStory.id;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => handleSelectStory(story)}
                className={`w-full text-start rounded-2xl p-4 border transition-colors space-y-1.5 ${
                  isSelected
                    ? 'bg-[#0D3B2E] dark:bg-[#182C25] text-[#FAF7F0] border-[#B8923A]'
                    : 'bg-white dark:bg-[#11221C] text-[#182420] dark:text-[#F3EFE6] border-[#E7E1D4] dark:border-[#21362D] hover:border-[#B8923A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className={isSelected ? 'text-[#D4B059]' : 'text-[#9A7426] dark:text-[#D4B059]'}>
                    {story.valuePulaar} · {isEn ? story.valueEn : story.valueFr}
                  </span>
                  <span className={isSelected ? 'text-[#FAF7F0]/75' : 'text-[#56655F] dark:text-[#9EB3A9]'}>
                    {story.scenes.length} {c.scenesUnit}
                  </span>
                </div>
                <div className="font-display text-base font-semibold leading-snug">
                  {story.titlePulaar}
                </div>
                <div
                  className={`text-xs ${
                    isSelected ? 'text-[#FAF7F0]/85' : 'text-[#56655F] dark:text-[#9EB3A9]'
                  }`}
                >
                  {isFf ? story.originLabel : isEn ? story.titleEn : story.titleFr}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Story Reader */}
        <article className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-5 sm:p-7 space-y-6">
          <header className="space-y-2 pb-4 border-b border-[#E7E1D4] dark:border-[#21362D]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#9A7426] dark:text-[#D4B059]">
                {activeStory.valuePulaar} · {activeStory.originLabel}
              </span>
              {useStepMode && (
                <span className="text-xs font-mono text-[#56655F] dark:text-[#9EB3A9] tabular-nums">
                  {c.sceneOf(safeStepIdx + 1, activeStory.scenes.length)}
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
              {activeStory.titlePulaar}
            </h2>
            <p className="text-sm font-medium text-[#3D4C46] dark:text-[#C5D4CC]">
              {isEn ? activeStory.titleEn : activeStory.titleFr}
            </p>
            <p className="text-xs sm:text-sm text-[#56655F] dark:text-[#9EB3A9] leading-relaxed">
              {activeStory.summary[uiLanguage] || activeStory.summary.fr}
            </p>
          </header>

          {audioError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-4 py-2.5 text-xs text-red-700 dark:text-red-200">
              {audioError}
            </div>
          )}

          {/* Scenes */}
          <div className="space-y-4">
            {visibleScenes.map((scene) => (
              <div
                key={scene.step}
                className="rounded-2xl bg-[#FAF7F0] dark:bg-[#182C25] border border-[#E7E1D4] dark:border-[#284237] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SceneEmblem cue={scene.visualCue} />
                    <div>
                      <div className="text-xs font-semibold text-[#9A7426] dark:text-[#D4B059] tabular-nums">
                        {c.sceneOf(scene.step, activeStory.scenes.length)}
                      </div>
                      {(visualPriority || sensoryCalm) && (
                        <div className="inline-flex items-center gap-1 text-[11px] font-mono text-[#56655F] dark:text-[#9EB3A9] mt-0.5">
                          <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>[{scene.phoneticCue}]</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <SpeakButton
                    text={scene.pulaar}
                    uiLanguage={uiLanguage}
                    variantId={activeStory.originVariantId}
                    textLanguage="ff"
                    onError={setAudioError}
                    compact
                    billingToken={billingToken}
                  />
                </div>

                <p
                  dir="ltr"
                  className="font-display text-lg sm:text-xl font-medium text-[#0D3B2E] dark:text-[#F3EFE6] leading-relaxed text-start"
                >
                  {scene.pulaar}
                </p>

                <p className="text-sm text-[#3D4C46] dark:text-[#C5D4CC] leading-relaxed">
                  {isEn ? scene.english : scene.french}
                </p>

                {(simpleExplanations || sensoryCalm || visualPriority) && (
                  <div className="rounded-xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] px-3.5 py-2.5 text-xs text-[#0D3B2E] dark:text-[#D4B059]">
                    <span className="font-semibold">{c.simpleGuideBadge} : </span>
                    <span className="text-[#3D4C46] dark:text-[#C5D4CC]">
                      {isEn ? scene.simpleCueEn : scene.simpleCueFr}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Step-by-step controls */}
          {useStepMode && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={safeStepIdx === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                <span>{c.prevStep}</span>
              </button>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                {activeStory.scenes.map((sc, idx) => (
                  <span
                    key={sc.step}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeStepIdx
                        ? 'w-6 bg-[#0D3B2E] dark:bg-[#D4B059]'
                        : 'w-2 bg-[#E7E1D4] dark:bg-[#284237]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={safeStepIdx >= activeStory.scenes.length - 1}
                onClick={() =>
                  setStepIndex((i) => Math.min(activeStory.scenes.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] text-xs font-semibold disabled:opacity-40"
              >
                <span>{c.nextStep}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Moral / Wasiya */}
          <div className="rounded-2xl bg-[#F6EFE0] dark:bg-[#1A2B24] border border-[#B8923A]/35 px-5 py-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7426] dark:text-[#D4B059]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.moralLabel}</span>
              </div>
              <SpeakButton
                text={activeStory.moralPulaar}
                uiLanguage={uiLanguage}
                variantId={activeStory.originVariantId}
                textLanguage="ff"
                onError={setAudioError}
                compact
                billingToken={billingToken}
              />
            </div>
            <p className="font-display text-base sm:text-lg font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
              « {activeStory.moralPulaar} »
            </p>
            <p className="text-xs sm:text-sm text-[#3D4C46] dark:text-[#C5D4CC]">
              {isEn ? activeStory.moralEn : activeStory.moralFr}
            </p>
          </div>

          {/* Authenticity & Elder Contribution Note */}
          <footer className="pt-3 border-t border-[#E7E1D4] dark:border-[#21362D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#56655F] dark:text-[#9EB3A9]">
            <div className="space-y-0.5 max-w-xl">
              <div className="font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#D4B059]" aria-hidden="true" />
                <span>{c.transmissionLabel}</span>
              </div>
              <p className="leading-relaxed">
                {isEn ? activeStory.transmissionNoteEn : activeStory.transmissionNoteFr}
              </p>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
