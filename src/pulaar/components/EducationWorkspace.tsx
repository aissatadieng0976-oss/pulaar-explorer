// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Apple,
  ArrowRight,
  Brain,
  Briefcase,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Coins,
  PawPrint,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  PULAAR_ALPHABET_SPECIALS,
  PULAAR_GRAMMAR_TOPICS,
  PULAAR_VOCABULARY,
  QUIZ_QUESTIONS,
  READING_PASSAGES,
} from '../data/education';
import { UI_STRINGS } from '../data/i18n';
import {
  loadLearningProgress,
  markLearnedWord,
  saveLearningProgress,
  toggleLearnedWord,
  type LearnedItemCategory,
  type LearningProgressState,
} from '../lib/learningProgress';
import { useTheme } from '../context/ThemeContext';
import { FlashChallengeSwipe } from './FlashChallengeSwipe';
import { PulaarNumbersWorkspace } from './PulaarNumbersWorkspace';
import { TradesAndCraftsSection } from './TradesAndCraftsSection';
import { WorldFruitsAndObjectsSection } from './WorldFruitsAndObjectsSection';
import { WorldTimeAndSeasonsSection } from './WorldTimeAndSeasonsSection';
import { WorldAnimalsSection } from './WorldAnimalsSection';
import { AlassaneKonteCard } from './AlassaneKonteCard';
import { SpeakButton } from './VoiceControls';
import { ChapterHeroBanner } from './inclusion/InclusionVisualPictogram';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

const LearningProgressPanel = lazy(() =>
  import('./LearningProgressPanel').then((m) => ({ default: m.LearningProgressPanel }))
);

export type LearnSection =
  | 'alphabet'
  | 'numbers'
  | 'grammar'
  | 'vocab'
  | 'reading'
  | 'quiz'
  | 'flash'
  | 'metiers'
  | 'fruits_objets'
  | 'temps_saisons'
  | 'animaux';

interface EducationWorkspaceProps {
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  initialLearnTarget?: { section: LearnSection; nonce: number } | null;
  onOpenToolSection?: (tool: 'calculator' | 'mental' | 'quiz') => void;
  onExploreLiveTopic?: (topic: string) => void;
  onOpenMuseum?: () => void;
}

export const EducationWorkspace: React.FC<EducationWorkspaceProps> = ({
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken,
  initialLearnTarget = null,
  onOpenToolSection,
  onExploreLiveTopic,
  onOpenMuseum,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const { calmReading } = useTheme();
  const [section, setSection] = useState<LearnSection>(initialLearnTarget?.section || 'alphabet');
  const tabsAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialLearnTarget?.section) {
      setSection(initialLearnTarget.section);
      window.setTimeout(() => {
        tabsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [initialLearnTarget]);
  const [vocabFilter, setVocabFilter] = useState<'all' | 'greetings' | 'family' | 'nature' | 'daily'>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [audioError, setAudioError] = useState('');
  const [progress, setProgress] = useState<LearningProgressState>(() => loadLearningProgress());

  useEffect(() => {
    saveLearningProgress(progress);
  }, [progress]);

  const learnedIdSet = useMemo(
    () => new Set(progress.records.map((r) => r.id)),
    [progress.records]
  );

  const handleToggleLearned = (item: {
    id: string;
    label: string;
    gloss?: string;
    category: LearnedItemCategory;
  }) => {
    setProgress((prev) => toggleLearnedWord(prev, item));
  };

  const handleAddCustomWord = (word: string, gloss?: string) => {
    const normalizedId = `custom:${word.trim().toLowerCase()}`;
    setProgress((prev) =>
      markLearnedWord(prev, {
        id: normalizedId,
        label: word.trim(),
        gloss,
        category: 'custom',
      })
    );
  };

  const handleRemoveRecord = (recordId: string) => {
    setProgress((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== recordId),
    }));
  };

  const handleChangeDailyGoal = (dailyGoal: number) => {
    setProgress((prev) => ({ ...prev, dailyGoal }));
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({ ...prev, records: [] }));
  };

  const handleSelectQuizOption = (questionId: string, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optIdx }));
    const q = QUIZ_QUESTIONS.find((item) => item.id === questionId);
    if (q && optIdx === q.correctIndex) {
      setProgress((prev) =>
        markLearnedWord(prev, {
          id: `quiz:${q.id}`,
          label: q.options[q.correctIndex].slice(0, 40),
          gloss: uiLanguage === 'ff' ? 'Ƴeewndo' : 'Quiz réussi',
          category: 'quiz',
        })
      );
    }
  };

  const handleFlashWordValidated = useCallback(
    (item: { id: string; label: string; gloss?: string }) => {
      setProgress((prev) =>
        markLearnedWord(prev, {
          id: item.id,
          label: item.label.slice(0, 48),
          gloss: item.gloss,
          category: 'quiz',
        })
      );
    },
    []
  );

  const tabs: {
    id: LearnSection;
    label: string;
    isFlash?: boolean;
    isTrades?: boolean;
    isFruits?: boolean;
    isTime?: boolean;
    isAnimals?: boolean;
  }[] = [
    { id: 'alphabet', label: t.learnTabAlphabet },
    { id: 'numbers', label: t.learnTabNumbers },
    {
      id: 'temps_saisons',
      label:
        uiLanguage === 'ff'
          ? 'Dumunnaaji, Balɗe & Lebbi'
          : uiLanguage === 'en'
          ? 'Seasons, Days & Months'
          : 'Saisons, Jours & Mois',
      isTime: true,
    },
    {
      id: 'animaux',
      label:
        uiLanguage === 'ff'
          ? 'Daabaaji Aduna'
          : uiLanguage === 'en'
          ? 'World Animals'
          : 'Animaux du monde',
      isAnimals: true,
    },
    {
      id: 'metiers',
      label:
        uiLanguage === 'ff'
          ? 'Golle & Ñeeñal'
          : uiLanguage === 'en'
          ? 'Trades & Crafts'
          : 'Métiers & Savoir-faire',
      isTrades: true,
    },
    {
      id: 'fruits_objets',
      label:
        uiLanguage === 'ff'
          ? 'Ɓiɓɓe leɗɗe & Kuutorɗe'
          : uiLanguage === 'en'
          ? 'Fruits, Veg & Objects'
          : 'Fruits, Légumes & Objets',
      isFruits: true,
    },
    { id: 'grammar', label: t.learnTabGrammar },
    { id: 'vocab', label: t.learnTabVocab },
    { id: 'reading', label: t.learnTabReading },
    { id: 'quiz', label: t.learnTabQuiz },
    { id: 'flash', label: t.learnTabFlash, isFlash: true },
  ];

  const filteredVocab =
    vocabFilter === 'all'
      ? PULAAR_VOCABULARY
      : PULAAR_VOCABULARY.filter((v) => v.category === vocabFilter);

  const quizScore = QUIZ_QUESTIONS.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div
      className={
        calmReading
          ? 'max-w-3xl mx-auto w-full px-5 sm:px-8 py-6 sm:py-8 space-y-6'
          : 'max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6'
      }
    >
      {calmReading ? (
        <div>
          <h1 className="font-display font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] text-3xl sm:text-4xl">
            {t.learnTitle}
          </h1>
          <p className="text-base text-[#56655F] dark:text-[#9EB3A9] mt-1.5 leading-relaxed">
            {t.learnSubtitle}
          </p>
        </div>
      ) : (
        <ChapterHeroBanner
          imageKey="learning"
          eyebrow={uiLanguage === 'ff' ? 'Janngugol Pulaar' : 'Apprendre & Transmettre'}
          title={t.learnTitle}
          subtitle={t.learnSubtitle}
          imageAlt="Apprentissage vivant et transmission de la langue pulaar"
        />
      )}

      {/* Featured Teacher Spotlight — Alassane Konte (Enseignant très expérimenté en langue pulaar) */}
      <AlassaneKonteCard
        uiLanguage={uiLanguage}
        billingToken={billingToken}
        sectionId="alassane-konte-learn"
      />

      {/* 1-Click Direct Launch Strip: Métiers & Savoir-faire, Quiz Infinis ∞, Calcul Mental & Caisse 195 Pays */}
      <section
        aria-label="Métiers, Quiz Infinis, Calcul Mental et Caisse 195 Pays"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        <button
          type="button"
          onClick={() => {
            setSection('metiers');
            window.setTimeout(() => {
              tabsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          }}
          className="group text-start rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/60 hover:border-[#EED285] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm transition-all min-h-[150px]"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded-xl bg-[#D4B059]/22 border border-[#EED285]/45 text-[#EED285] flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </span>
              <ArrowRight className="w-4 h-4 text-[#EED285]/75 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#FAF5EA] leading-snug">
              {uiLanguage === 'ff'
                ? 'Golle & Ñeeñal Aduna'
                : uiLanguage === 'en'
                ? 'Trades & Crafts'
                : 'Métiers & Savoir-faire'}
            </h2>
            <p className="text-xs text-[#FAF5EA]/82 leading-relaxed">
              {uiLanguage === 'ff'
                ? 'Ñeeñal, demal, ngaynaaka, cellal, jaŋde, ordinateer, njulaagu e naalankaagal e Pulaar.'
                : 'Artisanat, agriculture, élevage, médecine, enseignement, numérique, commerce et arts en Pulaar + photos HD.'}
            </p>
          </div>
          <span className="text-xs font-bold text-[#EED285]">
            {uiLanguage === 'ff' ? 'Yiytu golle ɗee' : 'Découvrir les métiers'}
          </span>
        </button>

        {onOpenToolSection && (
          <>
            <button
              type="button"
              onClick={() => onOpenToolSection('quiz')}
              className="group text-start rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/45 hover:border-[#EED285] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm transition-all min-h-[150px]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-[#D4B059]/18 border border-[#EED285]/40 text-[#EED285] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#EED285]/70 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[#FAF5EA] leading-snug">
                  {uiLanguage === 'ff'
                    ? 'Ƴeewndo Alaa Keeri ∞'
                    : uiLanguage === 'en'
                    ? 'Infinite Quizzes ∞'
                    : 'Quiz Infinis ∞'}
                </h2>
                <p className="text-xs text-[#FAF5EA]/82 leading-relaxed">
                  {uiLanguage === 'ff'
                    ? 'Pulaar, 195 leyɗeele, golle, dumunnaaji, nate e daande.'
                    : 'Culture générale, Pulaar, géographie des 195 pays, métiers, saisons, images et son.'}
                </p>
              </div>
              <span className="text-xs font-bold text-[#EED285]">
                {uiLanguage === 'ff' ? 'Fuɗɗo jooni' : 'Lancer en 1 clic'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenToolSection('mental')}
              className="group text-start rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/45 hover:border-[#EED285] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm transition-all min-h-[150px]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-[#D4B059]/18 border border-[#EED285]/40 text-[#EED285] flex items-center justify-center">
                    <Brain className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#EED285]/70 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[#FAF5EA] leading-snug">
                  {uiLanguage === 'ff'
                    ? 'Hiisa Hakkille'
                    : uiLanguage === 'en'
                    ? 'Mental Math'
                    : 'Calcul Mental'}
                </h2>
                <p className="text-xs text-[#FAF5EA]/82 leading-relaxed">
                  {uiLanguage === 'ff'
                    ? 'Ekkoragol hiisa e Pulaar e ɗemɗe winndere fof e daande.'
                    : 'Exercices progressifs en Pulaar et dans toutes les langues avec lecture vocale.'}
                </p>
              </div>
              <span className="text-xs font-bold text-[#EED285]">
                {uiLanguage === 'ff' ? 'Ekkoro jooni' : 'S’entraîner en 1 clic'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenToolSection('calculator')}
              className="group text-start rounded-2xl bg-gradient-to-br from-[#06261C] via-[#0B3528] to-[#08291E] text-[#FAF5EA] border border-[#D4B059]/45 hover:border-[#EED285] p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm transition-all min-h-[150px]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-[#D4B059]/18 border border-[#EED285]/40 text-[#EED285] flex items-center justify-center">
                    <Coins className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#EED285]/70 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[#FAF5EA] leading-snug">
                  {uiLanguage === 'ff'
                    ? 'Keesu & Ruttugol Kaalis (195)'
                    : uiLanguage === 'en'
                    ? 'Cash Register (195 Countries)'
                    : 'Caisse & Monnaie (195 Pays)'}
                </h2>
                <p className="text-xs text-[#FAF5EA]/82 leading-relaxed">
                  {uiLanguage === 'ff'
                    ? 'Kaayitaaji e mbuuɗi kaalis winndere fof (EUR, USD, FCFA, GNF, MAD, GBP, JPY…).'
                    : 'Simulateur réaliste avec billets et pièces de toutes les devises du monde (EUR, USD, FCFA, GNF, MAD, GBP, JPY…).'}
                </p>
              </div>
              <span className="text-xs font-bold text-[#EED285] inline-flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                <span>{uiLanguage === 'ff' ? 'Uddit keesu' : 'Ouvrir la caisse'}</span>
              </span>
            </button>
          </>
        )}
      </section>

      {/* Recharts Learning Progress Visualization (hidden in Lecture apaisée mode) */}
      {!calmReading && (
        <Suspense
          fallback={
            <div className="h-44 rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] animate-pulse" />
          }
        >
          <LearningProgressPanel
            uiLanguage={uiLanguage}
            progress={progress}
            onAddCustomWord={handleAddCustomWord}
            onRemoveRecord={handleRemoveRecord}
            onChangeDailyGoal={handleChangeDailyGoal}
            onResetProgress={handleResetProgress}
            onJumpToVocab={() => setSection('vocab')}
          />
        </Suspense>
      )}

      {/* Editorial underline / segmented filter tabs (44px+ accessible touch targets) */}
      <div
        ref={tabsAnchorRef}
        className="flex items-center gap-1.5 p-1.5 bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-2xl overflow-x-auto"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
              section === tab.id
                ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] font-semibold'
                : 'text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]'
            }`}
          >
            {tab.isTrades && (
              <Briefcase
                className={`w-4 h-4 shrink-0 ${
                  section === tab.id
                    ? 'text-[#D4B059]'
                    : 'text-[#9A7426] dark:text-[#D4B059]'
                }`}
              />
            )}
            {tab.isFruits && (
              <Apple
                className={`w-4 h-4 shrink-0 ${
                  section === tab.id
                    ? 'text-[#D4B059]'
                    : 'text-[#9A7426] dark:text-[#D4B059]'
                }`}
              />
            )}
            {tab.isTime && (
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  section === tab.id
                    ? 'text-[#D4B059]'
                    : 'text-[#9A7426] dark:text-[#D4B059]'
                }`}
              />
            )}
            {tab.isAnimals && (
              <PawPrint
                className={`w-4 h-4 shrink-0 ${
                  section === tab.id
                    ? 'text-[#D4B059]'
                    : 'text-[#9A7426] dark:text-[#D4B059]'
                }`}
              />
            )}
            {tab.isFlash && (
              <Zap
                className={`w-4 h-4 shrink-0 ${
                  section === tab.id
                    ? 'text-[#D4B059]'
                    : 'text-[#9A7426] dark:text-[#D4B059]'
                }`}
              />
            )}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {audioError && (
        <p className="text-xs text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2">
          {audioError}
        </p>
      )}

      {/* 1. Alphabet & Special Letters */}
      {section === 'alphabet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PULAAR_ALPHABET_SPECIALS.map((item) => {
            const itemId = `alphabet:${item.letter}`;
            const isLearned = learnedIdSet.has(itemId);
            return (
              <div
                key={item.letter}
                className="bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7] font-display">
                      {item.letter}
                    </div>
                    <div className="text-xs font-semibold text-[#B45309] dark:text-[#FDE047] mt-0.5">
                      {uiLanguage === 'ff' ? item.nameFf : item.nameFr}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleLearned({
                          id: itemId,
                          label: item.examplePulaar,
                          gloss: item.exampleFr,
                          category: 'alphabet',
                        })
                      }
                      aria-pressed={isLearned}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors min-h-[34px] whitespace-nowrap ${
                        isLearned
                          ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/55 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/40 dark:border-[#34D399]/50'
                          : 'bg-[#F8FAF9] dark:bg-[#152923] text-[#475569] dark:text-[#9AB2A7] border-[#CBDAD2] dark:border-[#2C4D41] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] hover:border-[#059669]/40'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${isLearned ? 'opacity-100' : 'opacity-45'}`} />
                      <span>{isLearned ? t.learnMarkedLearned : t.learnMarkLearned}</span>
                    </button>
                    <SpeakButton
                      text={item.examplePulaar}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      onError={setAudioError}
                      billingToken={billingToken}
                      compact
                    />
                  </div>
                </div>
                <p className="text-sm text-[#334155] dark:text-[#B4C8BF] leading-relaxed">
                  {uiLanguage === 'ff' ? item.soundDescFf : item.soundDescFr}
                </p>
                <div className="pt-2 border-t border-[#E2EBE6] dark:border-[#223B32] text-xs text-[#475569] dark:text-[#9AB2A7]">
                  <span className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">{item.examplePulaar}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.exampleFr}</span>
                  <span aria-hidden="true"> / </span>
                  <span>{item.exampleEn}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 1b. Chiffres et nombres (0-100, centaines, milliers, millions & convertisseur) */}
      {section === 'numbers' && (
        <PulaarNumbersWorkspace
          uiLanguage={uiLanguage}
          billingToken={billingToken}
          calmReading={calmReading}
          learnedIdSet={learnedIdSet}
          onToggleLearned={handleToggleLearned}
          onAudioError={setAudioError}
        />
      )}

      {/* 2. Grammar */}
      {section === 'grammar' && (
        <div className="space-y-4">
          {PULAAR_GRAMMAR_TOPICS.map((topic) => (
            <div
              key={topic.id}
              className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="text-lg font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                  {uiLanguage === 'ff' ? topic.titleFf : topic.titleFr}
                </h2>
                <p className="text-sm text-[#334155] dark:text-[#B4C8BF] mt-1.5 leading-relaxed">
                  {uiLanguage === 'ff' ? topic.summaryFf : topic.summaryFr}
                </p>
              </div>
              <div className="divide-y divide-[#E2EBE6] dark:divide-[#223B32] border-t border-[#E2EBE6] dark:border-[#223B32]">
                {topic.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#064E3B] dark:text-[#6EE7B7]">{ex.pulaar}</div>
                      <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                        <span>{ex.fr}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#92400E] dark:text-[#FDE047]">
                          {uiLanguage === 'ff' ? ex.noteFf : ex.noteFr}
                        </span>
                      </div>
                    </div>
                    <SpeakButton
                      text={ex.pulaar}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      onError={setAudioError}
                      billingToken={billingToken}
                      compact
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Thematic Vocabulary across variants */}
      {section === 'vocab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', uiLanguage === 'ff' ? 'Fof' : 'Tous les thèmes'],
                ['greetings', uiLanguage === 'ff' ? 'Calminaali' : 'Salutations'],
                ['family', uiLanguage === 'ff' ? 'Ɓesngu' : 'Famille'],
                ['nature', uiLanguage === 'ff' ? 'Tagaadi' : 'Nature & Élevage'],
                ['daily', uiLanguage === 'ff' ? 'Ñalnde kala' : 'Quotidien'],
              ] as const
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setVocabFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] border transition-colors ${
                  vocabFilter === cat
                    ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                    : 'bg-white dark:bg-[#10201B] text-[#334155] dark:text-[#B4C8BF] border-[#E2EBE6] dark:border-[#223B32] hover:border-[#064E3B]/40 dark:hover:border-[#10B981]/50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2EBE6] dark:border-[#223B32] bg-[#F8FAF9] dark:bg-[#152923] text-xs font-semibold text-[#475569] dark:text-[#9AB2A7]">
                  <th className="py-3 px-4">Français / En / Ar</th>
                  <th className="py-3 px-4">Fuuta Tooro</th>
                  <th className="py-3 px-4">Fouta-Djalon</th>
                  <th className="py-3 px-4">Fulfulde (Est)</th>
                  <th className="py-3 px-4 text-right">{uiLanguage === 'ff' ? 'Golle' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE6] dark:divide-[#223B32]">
                {filteredVocab.map((item) => {
                  const itemId = `vocab:${item.id}`;
                  const isLearned = learnedIdSet.has(itemId);
                  return (
                    <tr key={item.id} className="hover:bg-[#F8FAF9] dark:hover:bg-[#152923]/60">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-medium text-[#0F1F1A] dark:text-[#ECFDF5]">{item.fr}</div>
                        <div className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5">
                          {item.en} · {item.ar}
                        </div>
                        <div className="text-[11px] text-[#92400E] dark:text-[#FDE047] mt-1">{item.noteFr}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top font-medium text-[#064E3B] dark:text-[#6EE7B7]">
                        {item.fuutaTooro}
                      </td>
                      <td className="py-3.5 px-4 align-top text-[#334155] dark:text-[#B4C8BF]">
                        {item.foutaDjalon || '—'}
                      </td>
                      <td className="py-3.5 px-4 align-top text-[#334155] dark:text-[#B4C8BF]">
                        {item.fulfuldeEast || '—'}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleLearned({
                                id: itemId,
                                label: item.fuutaTooro,
                                gloss: item.fr,
                                category: 'vocab',
                              })
                            }
                            aria-pressed={isLearned}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors min-h-[34px] whitespace-nowrap ${
                              isLearned
                                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/55 text-[#059669] dark:text-[#6EE7B7] border-[#059669]/40 dark:border-[#34D399]/50'
                                : 'bg-white dark:bg-[#152923] text-[#475569] dark:text-[#9AB2A7] border-[#CBDAD2] dark:border-[#2C4D41] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] hover:border-[#059669]/40'
                            }`}
                          >
                            <Check className={`w-3.5 h-3.5 ${isLearned ? 'opacity-100' : 'opacity-45'}`} />
                            <span>{isLearned ? t.learnMarkedLearned : t.learnMarkLearned}</span>
                          </button>
                          <SpeakButton
                            text={item.fuutaTooro}
                            textLanguage="ff"
                            uiLanguage={uiLanguage}
                            onError={setAudioError}
                            billingToken={billingToken}
                            compact
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Guided Reading */}
      {section === 'reading' && (
        <div className={calmReading ? 'space-y-6' : 'space-y-4'}>
          {READING_PASSAGES.map((passage) => (
            <div
              key={passage.id}
              className={
                calmReading
                  ? 'bg-[#FFFDF8] dark:bg-[#151F1B] border border-[#E8E1D3] dark:border-[#24332C] rounded-2xl p-6 sm:p-9 space-y-6'
                  : 'bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 sm:p-6 space-y-4'
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div
                    className={`font-medium text-[#B45309] dark:text-[#FDE047] ${
                      calmReading ? 'text-sm' : 'text-xs'
                    }`}
                  >
                    {passage.variantLabel}
                  </div>
                  <h2
                    className={`font-semibold text-[#064E3B] dark:text-[#6EE7B7] mt-0.5 ${
                      calmReading ? 'text-2xl leading-snug' : 'text-lg'
                    }`}
                  >
                    {passage.titlePulaar} — {passage.titleFr}
                  </h2>
                </div>
                <SpeakButton
                  text={passage.pulaarLines.join(' ')}
                  textLanguage="ff"
                  uiLanguage={uiLanguage}
                  onError={setAudioError}
                  billingToken={billingToken}
                />
              </div>

              <div
                className={
                  calmReading
                    ? 'space-y-4 border-t border-[#E8E1D3] dark:border-[#24332C] pt-5'
                    : 'space-y-2.5 border-t border-[#E2EBE6] dark:border-[#223B32] pt-4'
                }
              >
                {passage.pulaarLines.map((line, i) => (
                  <div key={i} className={calmReading ? 'space-y-1.5' : 'space-y-0.5'}>
                    <p
                      className={
                        calmReading
                          ? 'text-xl sm:text-[22px] font-medium text-[#1C2621] dark:text-[#F3EFE4] leading-[1.8]'
                          : 'text-sm sm:text-base font-medium text-[#064E3B] dark:text-[#6EE7B7]'
                      }
                    >
                      {line}
                    </p>
                    <p
                      className={
                        calmReading
                          ? 'text-base sm:text-lg text-[#4B5851] dark:text-[#C5D3CB] leading-[1.8]'
                          : 'text-xs sm:text-sm text-[#475569] dark:text-[#9AB2A7]'
                      }
                    >
                      {passage.frenchLines[i]}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E2EBE6] dark:border-[#223B32] flex flex-wrap gap-2 text-xs">
                {passage.vocabHighlights.map((vh) => {
                  const itemId = `reading:${passage.id}:${vh.word}`;
                  const isLearned = learnedIdSet.has(itemId);
                  return (
                    <button
                      key={vh.word}
                      type="button"
                      onClick={() =>
                        handleToggleLearned({
                          id: itemId,
                          label: vh.word,
                          gloss: vh.meaningFr,
                          category: 'reading',
                        })
                      }
                      aria-pressed={isLearned}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-colors ${
                        isLearned
                          ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/55 border-[#059669]/40 dark:border-[#34D399]/50 text-[#065F46] dark:text-[#6EE7B7]'
                          : 'bg-[#F8FAF9] dark:bg-[#152923] border-[#E2EBE6] dark:border-[#223B32] text-[#334155] dark:text-[#B4C8BF] hover:border-[#059669]/40'
                      }`}
                    >
                      <Check
                        className={`w-3 h-3 shrink-0 ${
                          isLearned ? 'text-[#059669] dark:text-[#34D399]' : 'opacity-35'
                        }`}
                      />
                      <strong className="text-[#064E3B] dark:text-[#6EE7B7]">{vh.word}</strong>
                      <span>: {vh.meaningFr}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Interactive Quiz */}
      {section === 'quiz' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl px-5 py-3.5">
            <span className="text-sm font-semibold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums">
              {uiLanguage === 'ff'
                ? `Kewal : ${quizScore} / ${QUIZ_QUESTIONS.length}`
                : `Score : ${quizScore} / ${QUIZ_QUESTIONS.length}`}
            </span>
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] px-3 py-1.5 rounded-lg border border-[#E2EBE6] dark:border-[#2C4D41] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{uiLanguage === 'ff' ? 'Fuɗɗito' : 'Recommencer'}</span>
            </button>
          </div>

          {QUIZ_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id];
            const answered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 space-y-3"
              >
                <div className="text-sm sm:text-base font-semibold text-[#0F1F1A] dark:text-[#ECFDF5]">
                  <span className="text-[#B45309] dark:text-[#FDE047] tabular-nums mr-1.5">0{idx + 1}.</span>
                  {uiLanguage === 'ff' ? q.questionFf : q.questionFr}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    let btnStyle =
                      'bg-[#F8FAF9] dark:bg-[#152923] border-[#E2EBE6] dark:border-[#223B32] text-[#0F1F1A] dark:text-[#ECFDF5] hover:border-[#064E3B]/40 dark:hover:border-[#10B981]/50';
                    if (answered) {
                      if (optIdx === q.correctIndex) {
                        btnStyle = 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#059669] dark:border-[#10B981] text-[#065F46] dark:text-[#6EE7B7] font-semibold';
                      } else if (selected) {
                        btnStyle = 'bg-red-50 dark:bg-red-950/50 border-red-400 dark:border-red-700 text-red-900 dark:text-red-200';
                      }
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectQuizOption(q.id, optIdx)}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors min-h-[44px] ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div
                    className={`flex items-start gap-2 text-xs rounded-xl px-3.5 py-2.5 ${
                      isCorrect
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-amber-50 dark:bg-[#D4AF37]/20 text-[#92400E] dark:text-[#FDE047]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{uiLanguage === 'ff' ? q.explanationFf : q.explanationFr}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Défi Éclair (30s Favorites Swipe Quiz) */}
      {section === 'flash' && (
        <FlashChallengeSwipe
          uiLanguage={uiLanguage}
          billingToken={billingToken}
          onWordValidated={handleFlashWordValidated}
          onAudioError={setAudioError}
        />
      )}

      {/* 7. Métiers & Savoir-faire du Monde (Pulaar + Photos HD + Voix Charon) */}
      {section === 'metiers' && (
        <TradesAndCraftsSection
          uiLanguage={uiLanguage}
          variantId={variantId}
          billingToken={billingToken}
          onExploreLiveTopic={onExploreLiveTopic}
          onOpenMuseum={onOpenMuseum}
        />
      )}

      {/* 8. Fruits, Légumes & Objets du Monde (Pulaar + Photos HD + Voix Charon) */}
      {section === 'fruits_objets' && (
        <WorldFruitsAndObjectsSection
          uiLanguage={uiLanguage}
          variantId={variantId}
          billingToken={billingToken}
          onExploreLiveTopic={onExploreLiveTopic}
        />
      )}

      {/* 9. Saisons, Jours & Mois dans toutes les langues (Pulaar + Monde + Voix Charon) */}
      {section === 'temps_saisons' && (
        <WorldTimeAndSeasonsSection
          uiLanguage={uiLanguage}
          variantId={variantId}
          billingToken={billingToken}
          onExploreLiveTopic={onExploreLiveTopic}
        />
      )}

      {/* 10. Animaux du Monde (Pulaar + Photos HD + Voix Charon) */}
      {section === 'animaux' && (
        <WorldAnimalsSection
          uiLanguage={uiLanguage}
          variantId={variantId}
          billingToken={billingToken}
          onExploreLiveTopic={onExploreLiveTopic}
        />
      )}
    </div>
  );
};
