// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type { UILanguage } from '../types/pulaar';

export type LearnedItemCategory = 'alphabet' | 'vocab' | 'reading' | 'quiz' | 'custom';

export interface LearnedWordRecord {
  id: string;
  label: string;
  gloss?: string;
  category: LearnedItemCategory;
  /** Local calendar date key: YYYY-MM-DD */
  dateKey: string;
  learnedAt: string;
}

export interface LearningProgressState {
  dailyGoal: number;
  records: LearnedWordRecord[];
}

export interface DailyLearningPoint {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  wordsCount: number;
  cumulativeCount: number;
  goal: number;
  isToday: boolean;
  goalReached: boolean;
}

export interface LearningProgressMetrics {
  totalLearned: number;
  learnedToday: number;
  currentStreak: number;
  bestDayCount: number;
  dailyAverage7d: number;
  goalPercentToday: number;
  byCategory: Record<LearnedItemCategory, number>;
}

const STORAGE_KEY_LEARNING_PROGRESS = 'pulaar_gpt_learning_progress_v1';
const MAX_STORED_RECORDS = 500;

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftLocalDate(daysDelta: number, base: Date = new Date()): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + daysDelta);
  return copy;
}

const DEFAULT_PROGRESS: LearningProgressState = {
  dailyGoal: 5,
  records: [],
};

function isValidRecord(value: unknown): value is LearnedWordRecord {
  if (!value || typeof value !== 'object') return false;
  const r = value as Partial<LearnedWordRecord>;
  return (
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    typeof r.label === 'string' &&
    r.label.length > 0 &&
    typeof r.dateKey === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.dateKey) &&
    (r.category === 'alphabet' ||
      r.category === 'vocab' ||
      r.category === 'reading' ||
      r.category === 'quiz' ||
      r.category === 'custom')
  );
}

export function loadLearningProgress(): LearningProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LEARNING_PROGRESS);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const goal =
      typeof parsed.dailyGoal === 'number' && parsed.dailyGoal >= 1 && parsed.dailyGoal <= 50
        ? Math.round(parsed.dailyGoal)
        : 5;
    const records = Array.isArray(parsed.records)
      ? parsed.records.filter(isValidRecord).slice(-MAX_STORED_RECORDS)
      : [];
    return { dailyGoal: goal, records };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveLearningProgress(state: LearningProgressState): void {
  const trimmed: LearningProgressState = {
    dailyGoal: state.dailyGoal,
    records: state.records.slice(-MAX_STORED_RECORDS),
  };
  try {
    localStorage.setItem(STORAGE_KEY_LEARNING_PROGRESS, JSON.stringify(trimmed));
  } catch {
    try {
      const compact: LearningProgressState = {
        dailyGoal: trimmed.dailyGoal,
        records: trimmed.records.slice(-150),
      };
      localStorage.setItem(STORAGE_KEY_LEARNING_PROGRESS, JSON.stringify(compact));
    } catch {
      // Ignore storage failures in restricted browser modes
    }
  }
}

export function toggleLearnedWord(
  state: LearningProgressState,
  item: {
    id: string;
    label: string;
    gloss?: string;
    category: LearnedItemCategory;
  }
): LearningProgressState {
  const exists = state.records.some((r) => r.id === item.id);
  if (exists) {
    return {
      ...state,
      records: state.records.filter((r) => r.id !== item.id),
    };
  }
  const now = new Date();
  const nextRecord: LearnedWordRecord = {
    id: item.id,
    label: item.label.trim(),
    gloss: item.gloss?.trim() || undefined,
    category: item.category,
    dateKey: getLocalDateKey(now),
    learnedAt: now.toISOString(),
  };
  return {
    ...state,
    records: [...state.records, nextRecord].slice(-MAX_STORED_RECORDS),
  };
}

export function markLearnedWord(
  state: LearningProgressState,
  item: {
    id: string;
    label: string;
    gloss?: string;
    category: LearnedItemCategory;
  }
): LearningProgressState {
  if (state.records.some((r) => r.id === item.id)) {
    return state;
  }
  return toggleLearnedWord(state, item);
}

const WEEKDAYS_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const WEEKDAYS_FF = ['Alh', 'Alt', 'Tal', 'Ala', 'Alk', 'Alj', 'Ase'];

export function buildDailyChartSeries(
  state: LearningProgressState,
  days: 7 | 14,
  uiLanguage: UILanguage
): DailyLearningPoint[] {
  const countsByDate = new Map<string, number>();
  for (const rec of state.records) {
    countsByDate.set(rec.dateKey, (countsByDate.get(rec.dateKey) || 0) + 1);
  }

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const windowStartDate = shiftLocalDate(-(days - 1), today);
  const windowStartKey = getLocalDateKey(windowStartDate);

  // Count words learned strictly before the visible window so cumulative curve is exact
  let runningTotal = 0;
  for (const rec of state.records) {
    if (rec.dateKey < windowStartKey) {
      runningTotal += 1;
    }
  }

  const weekdayNames = uiLanguage === 'ff' ? WEEKDAYS_FF : WEEKDAYS_FR;
  const fullFormatter = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const points: DailyLearningPoint[] = [];
  for (let offset = -(days - 1); offset <= 0; offset += 1) {
    const d = shiftLocalDate(offset, today);
    const key = getLocalDateKey(d);
    const wordsCount = countsByDate.get(key) || 0;
    runningTotal += wordsCount;

    const shortLabel =
      days === 7
        ? `${weekdayNames[d.getDay()]} ${d.getDate()}`
        : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

    points.push({
      dateKey: key,
      shortLabel,
      fullLabel: fullFormatter.format(d),
      wordsCount,
      cumulativeCount: runningTotal,
      goal: state.dailyGoal,
      isToday: key === todayKey,
      goalReached: wordsCount >= state.dailyGoal,
    });
  }

  return points;
}

export function computeProgressMetrics(state: LearningProgressState): LearningProgressMetrics {
  const countsByDate = new Map<string, number>();
  const byCategory: Record<LearnedItemCategory, number> = {
    alphabet: 0,
    vocab: 0,
    reading: 0,
    quiz: 0,
    custom: 0,
  };

  for (const rec of state.records) {
    countsByDate.set(rec.dateKey, (countsByDate.get(rec.dateKey) || 0) + 1);
    byCategory[rec.category] += 1;
  }

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const learnedToday = countsByDate.get(todayKey) || 0;

  let bestDayCount = 0;
  for (const count of countsByDate.values()) {
    if (count > bestDayCount) bestDayCount = count;
  }

  // Consecutive-day streak ending today (or yesterday if user hasn't logged yet today)
  let currentStreak = 0;
  const startOffset = learnedToday > 0 ? 0 : -1;
  for (let offset = startOffset; offset >= -365; offset -= 1) {
    const key = getLocalDateKey(shiftLocalDate(offset, today));
    if ((countsByDate.get(key) || 0) > 0) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  // 7-day daily average
  let totalLast7 = 0;
  for (let offset = -6; offset <= 0; offset += 1) {
    const key = getLocalDateKey(shiftLocalDate(offset, today));
    totalLast7 += countsByDate.get(key) || 0;
  }
  const dailyAverage7d = Math.round((totalLast7 / 7) * 10) / 10;

  const goalPercentToday =
    state.dailyGoal > 0 ? Math.min(100, Math.round((learnedToday / state.dailyGoal) * 100)) : 0;

  return {
    totalLearned: state.records.length,
    learnedToday,
    currentStreak,
    bestDayCount,
    dailyAverage7d,
    goalPercentToday,
    byCategory,
  };
}
