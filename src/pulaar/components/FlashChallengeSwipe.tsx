// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
  type Variants,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  RotateCcw,
  Star,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import {
  PULAAR_ALPHABET_SPECIALS,
  PULAAR_VOCABULARY,
  READING_PASSAGES,
} from '../data/education';
import { UI_STRINGS } from '../data/i18n';
import type { UILanguage } from '../types/pulaar';
import { SpeakButton } from './VoiceControls';

const CHALLENGE_DURATION_MS = 30_000;
const STORAGE_KEY_FLASH_BEST = 'pulaar_gpt_flash_challenge_best_v1';

type DeckMode = 'favorites' | 'mixed' | 'lexicon';
type GamePhase = 'idle' | 'playing' | 'finished';

interface SourceWord {
  id: string;
  pulaar: string;
  meaning: string;
  contextLabel?: string;
  isFavorite: boolean;
}

interface SwipeCardData {
  instanceId: number;
  word: SourceWord;
  proposedMeaning: string;
  isTrueMatch: boolean;
}

interface MissedCardRecord {
  word: SourceWord;
  proposedMeaning: string;
  wasTrueMatch: boolean;
}

interface FeedbackBanner {
  id: number;
  correct: boolean;
  message: string;
}

export interface FlashChallengeSwipeProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  onWordValidated?: (item: { id: string; label: string; gloss?: string }) => void;
  onAudioError?: (message: string) => void;
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FLASH_BEST);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    localStorage.setItem(STORAGE_KEY_FLASH_BEST, String(score));
  } catch {
    // Ignore storage errors in restricted modes
  }
}

function buildLexiconPool(uiLanguage: UILanguage): SourceWord[] {
  const seen = new Set<string>();
  const list: SourceWord[] = [];

  const pushUnique = (entry: SourceWord) => {
    const key = normalizeText(entry.pulaar);
    if (!key || !entry.meaning.trim() || seen.has(key)) return;
    seen.add(key);
    list.push(entry);
  };

  for (const item of PULAAR_VOCABULARY) {
    pushUnique({
      id: `vocab:${item.id}`,
      pulaar: item.fuutaTooro,
      meaning: item.fr,
      contextLabel: 'Fuuta Tooro',
      isFavorite: false,
    });
  }

  for (const item of PULAAR_ALPHABET_SPECIALS) {
    pushUnique({
      id: `alpha:${item.letter}`,
      pulaar: item.examplePulaar,
      meaning: item.exampleFr,
      contextLabel: uiLanguage === 'ff' ? item.nameFf : item.nameFr,
      isFavorite: false,
    });
  }

  for (const passage of READING_PASSAGES) {
    for (const vh of passage.vocabHighlights) {
      pushUnique({
        id: `read:${passage.id}:${vh.word}`,
        pulaar: vh.word,
        meaning: vh.meaningFr,
        contextLabel: passage.variantLabel,
        isFavorite: false,
      });
    }
  }

  return list;
}

interface DraggableQuizCardProps {
  card: SwipeCardData;
  cardNumber: number;
  uiLanguage: UILanguage;
  billingToken?: string | null;
  reducedMotion: boolean;
  onSwipeCommit: (userSaysTrue: boolean) => void;
  onAudioError?: (message: string) => void;
}

const DraggableQuizCard: React.FC<DraggableQuizCardProps> = ({
  card,
  cardNumber,
  uiLanguage,
  billingToken,
  reducedMotion,
  onSwipeCommit,
  onAudioError,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], reducedMotion ? [0, 0] : [-13, 13]);
  const trueStampOpacity = useTransform(x, [22, 95], [0, 1]);
  const falseStampOpacity = useTransform(x, [-95, -22], [1, 0]);
  const trueBorderOpacity = useTransform(x, [20, 110], [0, 1]);
  const falseBorderOpacity = useTransform(x, [-110, -20], [1, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x >= 80 || info.velocity.x >= 450) {
      onSwipeCommit(true);
    } else if (info.offset.x <= -80 || info.velocity.x <= -450) {
      onSwipeCommit(false);
    }
  };

  const isLongPulaar = card.word.pulaar.length > 36;
  const isLongMeaning = card.proposedMeaning.length > 56;

  const cardVariants: Variants = {
    enter: reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 },
    center: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
    exit: (dir: number) =>
      reducedMotion
        ? { opacity: 0, transition: { duration: 0.12 } }
        : {
            x: (dir || 1) * 340,
            rotate: (dir || 1) * 18,
            opacity: 0,
            transition: { duration: 0.2, ease: 'easeOut' },
          },
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.88}
      onDragEnd={handleDragEnd}
      style={{ x, rotate }}
      variants={cardVariants}
      initial="enter"
      animate="center"
      exit="exit"
      className="relative w-full max-w-md mx-auto rounded-2xl bg-white dark:bg-[#10201B] border-2 border-[#D7E4DD] dark:border-[#244136] p-5 sm:p-6 shadow-sm touch-none select-none cursor-grab active:cursor-grabbing overflow-hidden"
    >
      {/* Dynamic directional ring feedback on drag */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: trueBorderOpacity }}
        className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset ring-[#059669] dark:ring-[#34D399] bg-[#ECFDF5]/35 dark:bg-[#059669]/15"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: falseBorderOpacity }}
        className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset ring-rose-500 dark:ring-rose-400 bg-rose-50/40 dark:bg-rose-950/25"
      />

      {/* Directional stamps */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: trueStampOpacity }}
        className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-md border-2 border-[#059669] dark:border-[#34D399] text-[#059669] dark:text-[#34D399] bg-white/90 dark:bg-[#0B1714]/90 text-xs font-extrabold tracking-wider uppercase -rotate-6"
      >
        <Check className="w-3.5 h-3.5" />
        <span>{t.flashStampTrue}</span>
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={{ opacity: falseStampOpacity }}
        className="pointer-events-none absolute top-4 right-4 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-md border-2 border-rose-600 dark:border-rose-400 text-rose-600 dark:text-rose-400 bg-white/90 dark:bg-[#0B1714]/90 text-xs font-extrabold tracking-wider uppercase rotate-6"
      >
        <X className="w-3.5 h-3.5" />
        <span>{t.flashStampFalse}</span>
      </motion.div>

      {/* Card header metadata */}
      <div className="relative z-[1] flex items-center justify-between gap-2 pb-3 border-b border-[#E2EBE6] dark:border-[#223B32]">
        <div className="flex items-center gap-1.5 text-xs font-semibold min-w-0">
          {card.word.isFavorite ? (
            <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#FDE047] truncate">
              <Star className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>{t.flashSourceFavorite}</span>
            </span>
          ) : (
            <span className="text-[#475569] dark:text-[#9AB2A7] truncate">
              {t.flashSourceLexicon}
            </span>
          )}
          {card.word.contextLabel && (
            <>
              <span aria-hidden="true" className="text-[#94A3B8] dark:text-[#6B877B]">
                ·
              </span>
              <span className="text-[#64748B] dark:text-[#8BA398] font-normal truncate">
                {card.word.contextLabel}
              </span>
            </>
          )}
        </div>

        <div
          className="flex items-center gap-2 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="text-xs font-semibold text-[#64748B] dark:text-[#8BA398] tabular-nums">
            #{cardNumber}
          </span>
          <SpeakButton
            text={card.word.pulaar}
            textLanguage="ff"
            uiLanguage={uiLanguage}
            onError={onAudioError}
            billingToken={billingToken}
            compact
          />
        </div>
      </div>

      {/* Pulaar prompt + proposed meaning */}
      <div className="relative z-[1] py-6 sm:py-7 text-center space-y-5 min-h-[205px] flex flex-col justify-center">
        <div>
          <p
            className={`font-bold text-[#064E3B] dark:text-[#6EE7B7] font-display leading-snug break-words ${
              isLongPulaar ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {card.word.pulaar}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2EBE6] dark:bg-[#223B32]" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8BA398]">
            {t.flashProposedLabel}
          </span>
          <div className="h-px flex-1 bg-[#E2EBE6] dark:bg-[#223B32]" />
        </div>

        <div>
          <p
            className={`font-medium text-[#0F1F1A] dark:text-[#ECFDF5] leading-relaxed break-words ${
              isLongMeaning ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            }`}
          >
            « {card.proposedMeaning} »
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export const FlashChallengeSwipe: React.FC<FlashChallengeSwipeProps> = ({
  uiLanguage,
  billingToken,
  onWordValidated,
  onAudioError,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const reducedMotion = Boolean(useReducedMotion());
  const { favorites, toggleFavorite } = useFavorites();

  const lexiconPool = useMemo(() => buildLexiconPool(uiLanguage), [uiLanguage]);

  const favoritePool = useMemo<SourceWord[]>(() => {
    const seen = new Set<string>();
    const items: SourceWord[] = [];
    for (const fav of favorites) {
      const pulaar = fav.pulaarText.trim();
      const meaning = fav.secondaryText.trim();
      const key = normalizeText(pulaar);
      if (!pulaar || !meaning || seen.has(key)) continue;
      seen.add(key);
      items.push({
        id: fav.id,
        pulaar,
        meaning,
        contextLabel: uiLanguage === 'ff' ? fav.metaLabelFf : fav.metaLabelFr,
        isFavorite: true,
      });
    }
    return items;
  }, [favorites, uiLanguage]);

  const [deckMode, setDeckMode] = useState<DeckMode>(() =>
    favoritePool.length > 0 ? 'favorites' : 'lexicon'
  );
  const [seededMessage, setSeededMessage] = useState(false);

  // Sync deck mode if user adds/removes all favorites while idle
  useEffect(() => {
    if (favoritePool.length === 0 && deckMode !== 'lexicon') {
      setDeckMode('lexicon');
    } else if (favoritePool.length > 0 && deckMode === 'lexicon' && seededMessage) {
      setDeckMode('favorites');
    }
  }, [favoritePool.length, deckMode, seededMessage]);

  const activePool = useMemo<SourceWord[]>(() => {
    if (deckMode === 'favorites' && favoritePool.length > 0) {
      return favoritePool;
    }
    if (deckMode === 'mixed' && favoritePool.length > 0) {
      const favKeys = new Set(favoritePool.map((f) => normalizeText(f.pulaar)));
      const extra = lexiconPool.filter((w) => !favKeys.has(normalizeText(w.pulaar)));
      return [...favoritePool, ...extra];
    }
    return lexiconPool;
  }, [deckMode, favoritePool, lexiconPool]);

  const distractorPool = useMemo<string[]>(() => {
    const meanings = new Map<string, string>();
    for (const item of [...favoritePool, ...lexiconPool]) {
      const norm = normalizeText(item.meaning);
      if (norm && !meanings.has(norm)) {
        meanings.set(norm, item.meaning);
      }
    }
    return Array.from(meanings.values());
  }, [favoritePool, lexiconPool]);

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [remainingMs, setRemainingMs] = useState<number>(CHALLENGE_DURATION_MS);
  const [currentCard, setCurrentCard] = useState<SwipeCardData | null>(null);
  const [nextCard, setNextCard] = useState<SwipeCardData | null>(null);
  const [exitDirection, setExitDirection] = useState<1 | -1>(1);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [missedCards, setMissedCards] = useState<MissedCardRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const deckQueueRef = useRef<SourceWord[]>([]);
  const instanceCounterRef = useRef(0);
  const consecutiveTruthRef = useRef<{ value: boolean; count: number }>({
    value: true,
    count: 0,
  });
  const endTimeRef = useRef<number>(0);
  const answeredInstanceRef = useRef<number>(-1);
  const feedbackTimerRef = useRef<number | null>(null);
  const scoreRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  const drawNextCard = useCallback(
    (pool: SourceWord[], distractors: string[]): SwipeCardData => {
      if (deckQueueRef.current.length === 0) {
        deckQueueRef.current = shuffleArray(pool);
      }
      const word = deckQueueRef.current.shift()!;
      const normCorrect = normalizeText(word.meaning);
      const validDistractors = distractors.filter((m) => normalizeText(m) !== normCorrect);

      let isTrueMatch = Math.random() < 0.5;
      if (consecutiveTruthRef.current.count >= 2) {
        isTrueMatch = !consecutiveTruthRef.current.value;
      }
      if (!isTrueMatch && validDistractors.length === 0) {
        isTrueMatch = true;
      }

      if (consecutiveTruthRef.current.value === isTrueMatch) {
        consecutiveTruthRef.current.count += 1;
      } else {
        consecutiveTruthRef.current = { value: isTrueMatch, count: 1 };
      }

      const proposedMeaning = isTrueMatch
        ? word.meaning
        : validDistractors[Math.floor(Math.random() * validDistractors.length)];

      instanceCounterRef.current += 1;
      return {
        instanceId: instanceCounterRef.current,
        word,
        proposedMeaning,
        isTrueMatch,
      };
    },
    []
  );

  const finishRound = useCallback(() => {
    setPhase('finished');
    setRemainingMs(0);
    const finalScore = scoreRef.current;
    if (finalScore > bestScore) {
      setBestScore(finalScore);
      saveBestScore(finalScore);
      setIsNewRecord(true);
    }
  }, [bestScore]);

  const startRound = useCallback(() => {
    if (activePool.length === 0) return;
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }

    deckQueueRef.current = shuffleArray(activePool);
    consecutiveTruthRef.current = { value: true, count: 0 };
    answeredInstanceRef.current = -1;

    const first = drawNextCard(activePool, distractorPool);
    const second = drawNextCard(activePool, distractorPool);

    setCurrentCard(first);
    setNextCard(second);
    setScore(0);
    scoreRef.current = 0;
    setAnsweredCount(0);
    setStreak(0);
    setBestStreak(0);
    setIsNewRecord(false);
    setMissedCards([]);
    setFeedback(null);
    setRemainingMs(CHALLENGE_DURATION_MS);
    endTimeRef.current = performance.now() + CHALLENGE_DURATION_MS;
    setPhase('playing');
  }, [activePool, distractorPool, drawNextCard]);

  // Countdown timer loop
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      const left = Math.max(0, endTimeRef.current - performance.now());
      setRemainingMs(left);
      if (left <= 0) {
        window.clearInterval(interval);
        finishRound();
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [phase, finishRound]);

  // Cleanup feedback timer on unmount
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const handleAnswer = useCallback(
    (userSaysTrue: boolean) => {
      if (phase !== 'playing' || !currentCard) return;
      if (answeredInstanceRef.current === currentCard.instanceId) return;
      answeredInstanceRef.current = currentCard.instanceId;

      const isCorrect = userSaysTrue === currentCard.isTrueMatch;
      setExitDirection(userSaysTrue ? 1 : -1);
      setAnsweredCount((prev) => prev + 1);

      if (isCorrect) {
        const nextScore = scoreRef.current + 1;
        scoreRef.current = nextScore;
        setScore(nextScore);
        setStreak((prev) => {
          const updated = prev + 1;
          setBestStreak((best) => Math.max(best, updated));
          return updated;
        });
        setFeedback({
          id: currentCard.instanceId,
          correct: true,
          message: t.flashFeedbackCorrect,
        });
        onWordValidated?.({
          id: `flash:${currentCard.word.id}`,
          label: currentCard.word.pulaar,
          gloss: currentCard.word.meaning,
        });
      } else {
        setStreak(0);
        setMissedCards((prev) => {
          const exists = prev.some((m) => m.word.id === currentCard.word.id);
          if (exists) return prev;
          return [
            ...prev,
            {
              word: currentCard.word,
              proposedMeaning: currentCard.proposedMeaning,
              wasTrueMatch: currentCard.isTrueMatch,
            },
          ];
        });
        setFeedback({
          id: currentCard.instanceId,
          correct: false,
          message: t.flashFeedbackWrong(currentCard.word.meaning),
        });
      }

      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 1500);

      // Advance deck
      const upcoming = nextCard ?? drawNextCard(activePool, distractorPool);
      const buffered = drawNextCard(activePool, distractorPool);
      setCurrentCard(upcoming);
      setNextCard(buffered);
    },
    [
      phase,
      currentCard,
      nextCard,
      activePool,
      distractorPool,
      drawNextCard,
      onWordValidated,
      t,
    ]
  );

  // Keyboard shortcuts during active play (ArrowLeft = False, ArrowRight = True)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleAnswer(true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleAnswer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleAnswer]);

  const handleSeedStarterFavorites = () => {
    const starterItems = PULAAR_VOCABULARY.slice(0, 5);
    for (const item of starterItems) {
      toggleFavorite({
        itemId: `edu_${item.id}`,
        type: 'corpus',
        pulaarText: item.fuutaTooro,
        secondaryText: item.fr,
        notes: item.noteFr,
        metaLabelFr: 'Vocabulaire · Fuuta Tooro',
        metaLabelFf: 'Kelme · Fuuta Tooro',
        variantId: 'fuuta_tooro',
        category: 'education',
      });
    }
    setSeededMessage(true);
    setDeckMode('favorites');
  };

  const remainingSecondsText = (remainingMs / 1000).toFixed(1);
  const progressPercent = Math.max(0, Math.min(100, (remainingMs / CHALLENGE_DURATION_MS) * 100));
  const isUrgent = remainingMs > 0 && remainingMs <= 7000;
  const accuracy = answeredCount > 0 ? Math.round((score / answeredCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* IDLE / INTRO SCREEN */}
      {phase === 'idle' && (
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FDE047]">
                <Zap className="w-3.5 h-3.5" />
                <span>{t.learnTabFlash}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t.flashDurationLabel}</span>
              </div>
              <h2 className="text-xl font-bold text-[#064E3B] dark:text-[#6EE7B7] font-display">
                {t.flashTitle}
              </h2>
              <p className="text-sm text-[#475569] dark:text-[#9AB2A7] leading-relaxed">
                {t.flashSubtitle}
              </p>
            </div>

            {bestScore > 0 && (
              <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#9AB2A7] border border-[#E2EBE6] dark:border-[#223B32] rounded-xl px-3.5 py-2 bg-[#F8FAF9] dark:bg-[#152923]">
                <Trophy className="w-4 h-4 text-[#B45309] dark:text-[#FDE047]" />
                <span>{t.flashBestScoreLabel} :</span>
                <strong className="text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums">
                  {bestScore}
                </strong>
              </div>
            )}
          </div>

          {/* Favorites status or empty-favorites prompt */}
          {favoritePool.length > 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32]">
              <div className="flex items-center gap-2 text-sm font-medium text-[#064E3B] dark:text-[#6EE7B7]">
                <Star className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] fill-current shrink-0" />
                <span className="tabular-nums">{t.flashFavoritesCount(favoritePool.length)}</span>
              </div>

              <div
                role="radiogroup"
                aria-label={t.flashModeFavorites}
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF4F1] dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32]"
              >
                {(
                  [
                    ['favorites', t.flashModeFavorites],
                    ['mixed', t.flashModeMixed],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={deckMode === mode}
                    onClick={() => setDeckMode(mode)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors min-h-[34px] ${
                      deckMode === mode
                        ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white shadow-sm'
                        : 'text-[#475569] dark:text-[#9AB2A7] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-[#D4AF37]/10 border border-amber-200/80 dark:border-[#D4AF37]/30 space-y-3">
              <div className="flex items-start gap-2.5">
                <Star className="w-4 h-4 text-[#B45309] dark:text-[#FDE047] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#92400E] dark:text-[#FDE047]">
                    {t.flashEmptyFavTitle}
                  </p>
                  <p className="text-xs text-[#78350F] dark:text-[#E5D5A3] leading-relaxed">
                    {t.flashEmptyFavBody}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleSeedStarterFavorites}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#10201B] text-[#064E3B] dark:text-[#6EE7B7] border border-[#CBDAD2] dark:border-[#2C4D41] hover:border-[#059669] transition-colors min-h-[38px]"
                >
                  <Star className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FDE047]" />
                  <span>{t.flashSeedFavBtn}</span>
                </button>
              </div>
            </div>
          )}

          {seededMessage && favoritePool.length > 0 && (
            <p className="text-xs font-medium text-[#059669] dark:text-[#6EE7B7] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t.flashSeedFavDone}</span>
            </p>
          )}

          {/* Swipe direction visual legend */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 text-rose-800 dark:text-rose-200 font-medium">
              <ArrowLeft className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{t.flashHowToSwipeLeft}</span>
            </div>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/35 border border-[#A7F3D0] dark:border-[#059669]/40 text-[#065F46] dark:text-[#6EE7B7] font-medium">
              <ArrowRight className="w-4 h-4 shrink-0 text-[#059669] dark:text-[#34D399]" />
              <span>{t.flashHowToSwipeRight}</span>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={startRound}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#064E3B] hover:bg-[#053E2F] dark:bg-[#059669] dark:hover:bg-[#047857] text-white text-sm font-semibold transition-colors min-h-[48px] shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.flashStartBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY STAGE */}
      {phase === 'playing' && currentCard && (
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-6 space-y-5 overflow-hidden">
          {/* HUD: Timer + Score + Streak + Stop */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-4 text-sm">
                <div
                  className={`inline-flex items-center gap-1.5 font-bold tabular-nums ${
                    isUrgent
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-[#064E3B] dark:text-[#6EE7B7]'
                  }`}
                >
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{remainingSecondsText} s</span>
                </div>

                <div className="inline-flex items-center gap-1.5 font-semibold text-[#0F1F1A] dark:text-[#ECFDF5] tabular-nums">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
                  <span>{score}</span>
                </div>

                {streak >= 2 && (
                  <div className="inline-flex items-center gap-1 font-bold text-[#B45309] dark:text-[#FDE047] tabular-nums">
                    <Flame className="w-4 h-4 fill-current" />
                    <span>×{streak}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={finishRound}
                className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7] hover:text-rose-600 dark:hover:text-rose-400 px-2.5 py-1.5 rounded-lg border border-[#E2EBE6] dark:border-[#223B32] transition-colors min-h-[34px]"
              >
                {t.flashStopBtn}
              </button>
            </div>

            {/* Countdown progress bar */}
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={30}
              aria-valuenow={Math.ceil(remainingMs / 1000)}
              className="h-2 w-full rounded-full bg-[#EEF4F1] dark:bg-[#152923] overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-75 ease-linear ${
                  isUrgent
                    ? 'bg-rose-500 dark:bg-rose-400'
                    : 'bg-[#059669] dark:bg-[#10B981]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Non-blocking live answer feedback slot */}
          <div className="min-h-[36px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  key={feedback.id}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg max-w-full ${
                    feedback.correct
                      ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/55 text-[#065F46] dark:text-[#6EE7B7]'
                      : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {feedback.correct ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{feedback.message}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stacked Swipe Card Deck */}
          <div className="relative min-h-[280px] sm:min-h-[296px] flex items-center justify-center py-1">
            {/* Next card peeking underneath for depth */}
            {nextCard && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-full max-w-md scale-[0.95] translate-y-3 opacity-55 rounded-2xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-6 min-h-[260px]"
              >
                <div className="pt-12 text-center">
                  <p className="text-xl font-bold text-[#064E3B]/40 dark:text-[#6EE7B7]/35 font-display truncate">
                    {nextCard.word.pulaar}
                  </p>
                </div>
              </div>
            )}

            <AnimatePresence mode="popLayout" custom={exitDirection}>
              <DraggableQuizCard
                key={currentCard.instanceId}
                card={currentCard}
                cardNumber={answeredCount + 1}
                uiLanguage={uiLanguage}
                billingToken={billingToken}
                reducedMotion={reducedMotion}
                onSwipeCommit={handleAnswer}
                onAudioError={onAudioError}
              />
            </AnimatePresence>
          </div>

          {/* Tactile action buttons (mobile & accessibility parity) */}
          <div className="max-w-md mx-auto grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleAnswer(false)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-rose-200 dark:border-rose-800/80 bg-rose-50/70 hover:bg-rose-100/80 dark:bg-rose-950/35 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-200 font-semibold text-sm transition-colors min-h-[50px]"
            >
              <X className="w-5 h-5 shrink-0" />
              <span>{t.flashBtnFalse}</span>
            </button>

            <button
              type="button"
              onClick={() => handleAnswer(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-[#059669] dark:border-[#10B981] bg-[#064E3B] hover:bg-[#053E2F] dark:bg-[#059669] dark:hover:bg-[#047857] text-white font-semibold text-sm transition-colors min-h-[50px]"
            >
              <Check className="w-5 h-5 shrink-0" />
              <span>{t.flashBtnTrue}</span>
            </button>
          </div>

          <p className="text-center text-xs text-[#64748B] dark:text-[#8BA398]">
            {t.flashKeyboardHint}
          </p>
        </div>
      )}

      {/* FINISHED / SUMMARY SCREEN */}
      {phase === 'finished' && (
        <div className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FDE047]">
                <Trophy className="w-3.5 h-3.5" />
                <span>{isNewRecord ? t.flashSummaryNewRecord : t.learnTabFlash}</span>
              </div>
              <h2 className="text-xl font-bold text-[#064E3B] dark:text-[#6EE7B7] font-display">
                {t.flashSummaryTitle}
              </h2>
              <p className="text-sm text-[#475569] dark:text-[#9AB2A7] tabular-nums">
                {answeredCount === 0 ? t.flashSummaryZero : t.flashSummaryAnswered(answeredCount)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startRound}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#053E2F] dark:bg-[#059669] dark:hover:bg-[#047857] text-white text-sm font-semibold transition-colors min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.flashReplayBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('idle')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-semibold text-[#334155] dark:text-[#B4C8BF] hover:border-[#059669] transition-colors min-h-[44px]"
              >
                <span>{t.flashModeFavorites}</span>
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5">
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">{t.flashKpiScore}</div>
              <div className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums mt-1">
                {score}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5">
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">{t.flashKpiAccuracy}</div>
              <div className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums mt-1">
                {accuracy}%
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5">
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">{t.flashKpiStreak}</div>
              <div className="text-2xl font-bold text-[#B45309] dark:text-[#FDE047] tabular-nums mt-1">
                {bestStreak}
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5">
              <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">{t.flashKpiBest}</div>
              <div className="text-2xl font-bold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums mt-1">
                {bestScore}
              </div>
            </div>
          </div>

          {/* Perfect score note */}
          {answeredCount > 0 && missedCards.length === 0 && (
            <div className="flex items-center gap-2 text-sm font-medium text-[#065F46] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#064E3B]/40 rounded-xl px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.flashSummaryPerfect}</span>
            </div>
          )}

          {/* Review missed words */}
          {missedCards.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <h3 className="text-sm font-semibold text-[#0F1F1A] dark:text-[#ECFDF5]">
                {t.flashReviewTitle} ({missedCards.length})
              </h3>
              <div className="divide-y divide-[#E2EBE6] dark:divide-[#223B32] rounded-xl border border-[#E2EBE6] dark:border-[#223B32] overflow-hidden">
                {missedCards.map((entry) => (
                  <div
                    key={entry.word.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 bg-[#F8FAF9]/70 dark:bg-[#152923]/60"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm font-semibold text-[#064E3B] dark:text-[#6EE7B7] break-words">
                        {entry.word.pulaar}
                      </div>
                      <div className="text-xs text-[#475569] dark:text-[#9AB2A7] break-words">
                        <span className="font-medium text-[#92400E] dark:text-[#FDE047]">
                          {t.flashReviewTrueMeaning}
                        </span>{' '}
                        {entry.word.meaning}
                      </div>
                    </div>
                    <SpeakButton
                      text={entry.word.pulaar}
                      textLanguage="ff"
                      uiLanguage={uiLanguage}
                      onError={onAudioError}
                      billingToken={billingToken}
                      compact
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
