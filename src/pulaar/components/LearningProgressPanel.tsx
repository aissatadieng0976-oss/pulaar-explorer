// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Flame,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { UI_STRINGS } from '../data/i18n';
import {
  buildDailyChartSeries,
  computeProgressMetrics,
  getLocalDateKey,
  type DailyLearningPoint,
  type LearningProgressState,
} from '../lib/learningProgress';
import type { UILanguage } from '../types/pulaar';

interface LearningProgressPanelProps {
  uiLanguage: UILanguage;
  progress: LearningProgressState;
  onAddCustomWord: (word: string, gloss?: string) => void;
  onRemoveRecord: (recordId: string) => void;
  onChangeDailyGoal: (goal: number) => void;
  onResetProgress: () => void;
  onJumpToVocab: () => void;
}

type ChartMode = 'daily' | 'cumulative';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DailyLearningPoint }>;
  chartMode: ChartMode;
  uiLanguage: UILanguage;
}

const ProgressChartTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  chartMode,
  uiLanguage,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  const t = UI_STRINGS[uiLanguage];

  return (
    <div className="rounded-xl bg-white dark:bg-[#0D1C17] border border-[#CBDAD2] dark:border-[#2C4D41] shadow-lg px-3.5 py-2.5 text-xs space-y-1">
      <div className="font-semibold text-[#064E3B] dark:text-[#6EE7B7] capitalize">
        {point.fullLabel}
        {point.isToday && (
          <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wide text-[#B45309] dark:text-[#FDE047]">
            · {t.learnProgressTodayBadge}
          </span>
        )}
      </div>
      {chartMode === 'daily' ? (
        <>
          <div className="text-[#0F1F1A] dark:text-[#ECFDF5] font-semibold tabular-nums">
            {t.learnProgressWordsCount(point.wordsCount)}
          </div>
          <div className="text-[11px] text-[#475569] dark:text-[#9AB2A7] tabular-nums">
            {t.learnProgressGoalLabel} : {point.goal} ·{' '}
            {point.goalReached ? (
              <span className="text-[#059669] dark:text-[#34D399] font-semibold">
                {t.learnProgressGoalReached}
              </span>
            ) : (
              <span>
                {Math.max(0, point.goal - point.wordsCount)}{' '}
                {uiLanguage === 'ff' ? 'heddii' : 'restant'}
              </span>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="text-[#0F1F1A] dark:text-[#ECFDF5] font-semibold tabular-nums">
            {t.learnProgressCumulativeTooltip(point.cumulativeCount)}
          </div>
          <div className="text-[11px] text-[#475569] dark:text-[#9AB2A7] tabular-nums">
            +{t.learnProgressWordsCount(point.wordsCount)}
          </div>
        </>
      )}
    </div>
  );
};

export const LearningProgressPanel: React.FC<LearningProgressPanelProps> = ({
  uiLanguage,
  progress,
  onAddCustomWord,
  onRemoveRecord,
  onChangeDailyGoal,
  onResetProgress,
  onJumpToVocab,
}) => {
  const t = UI_STRINGS[uiLanguage];
  const { isDark } = useTheme();
  const [expanded, setExpanded] = useState(true);
  const [daysWindow, setDaysWindow] = useState<7 | 14>(7);
  const [chartMode, setChartMode] = useState<ChartMode>('daily');
  const [customWord, setCustomWord] = useState('');
  const [customGloss, setCustomGloss] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const metrics = useMemo(() => computeProgressMetrics(progress), [progress]);
  const chartData = useMemo(
    () => buildDailyChartSeries(progress, daysWindow, uiLanguage),
    [progress, daysWindow, uiLanguage]
  );

  const todayKey = getLocalDateKey();
  const todayRecords = useMemo(
    () => progress.records.filter((r) => r.dateKey === todayKey).reverse(),
    [progress.records, todayKey]
  );

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customWord.trim();
    if (!trimmed) return;
    onAddCustomWord(trimmed, customGloss.trim() || undefined);
    setCustomWord('');
    setCustomGloss('');
  };

  // Theme-aware chart palette aligned with PULAAR emerald + gold design system
  const gridStroke = isDark ? '#223B32' : '#E2EBE6';
  const tickFill = isDark ? '#9AB2A7' : '#475569';
  const barDefaultFill = isDark ? '#10B981' : '#064E3B';
  const barGoalFill = isDark ? '#FDE047' : '#D4AF37';
  const barZeroFill = isDark ? '#1E352D' : '#DDE8E2';
  const areaStroke = isDark ? '#34D399' : '#059669';
  const goalLineStroke = isDark ? '#FDE047' : '#B45309';

  const maxYValue = Math.max(
    progress.dailyGoal + 1,
    ...chartData.map((d) => (chartMode === 'daily' ? d.wordsCount : d.cumulativeCount)),
    4
  );

  return (
    <section
      aria-labelledby="learning-progress-heading"
      className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl overflow-hidden transition-colors"
    >
      {/* Panel Header */}
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE6] dark:border-[#223B32] bg-[#F8FAF9]/80 dark:bg-[#142721]/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-[#FDE047] flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2
              id="learning-progress-heading"
              className="text-base font-bold text-[#064E3B] dark:text-[#6EE7B7] truncate"
            >
              {t.learnProgressTitle}
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#9AB2A7] truncate">
              {t.learnProgressSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!expanded && (
            <span className="text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7] tabular-nums bg-[#EEF4F1] dark:bg-[#193028] px-2.5 py-1 rounded-lg">
              {metrics.learnedToday} / {progress.dailyGoal} {t.learnProgressTodayShort}
            </span>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7] bg-white dark:bg-[#152923] border border-[#D4E3DC] dark:border-[#2C4D41] min-h-[34px] transition-colors"
          >
            <span>{expanded ? t.learnProgressHide : t.learnProgressShow}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-5 space-y-5">
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#9AB2A7]">
                <span>{t.learnProgressKpiToday}</span>
                <Target className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
              </div>
              <div className="text-xl font-bold text-[#064E3B] dark:text-[#ECFDF5] tabular-nums">
                {metrics.learnedToday}
                <span className="text-xs font-medium text-[#64748B] dark:text-[#9AB2A7] ml-1">
                  / {progress.dailyGoal}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#DCE8E2] dark:bg-[#223B32] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    metrics.goalPercentToday >= 100
                      ? 'bg-[#D4AF37] dark:bg-[#FDE047]'
                      : 'bg-[#059669] dark:bg-[#34D399]'
                  }`}
                  style={{ width: `${metrics.goalPercentToday}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#9AB2A7]">
                <span>{t.learnProgressKpiTotal}</span>
                <BookOpen className="w-3.5 h-3.5 text-[#064E3B] dark:text-[#6EE7B7]" />
              </div>
              <div className="text-xl font-bold text-[#064E3B] dark:text-[#ECFDF5] tabular-nums">
                {metrics.totalLearned}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#9AB2A7] truncate">
                {t.learnProgressKpiBestDay(metrics.bestDayCount)}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#9AB2A7]">
                <span>{t.learnProgressKpiStreak}</span>
                <Flame className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FDE047]" />
              </div>
              <div className="text-xl font-bold text-[#064E3B] dark:text-[#ECFDF5] tabular-nums">
                {metrics.currentStreak}
                <span className="text-xs font-medium text-[#64748B] dark:text-[#9AB2A7] ml-1">
                  {t.learnProgressDaysUnit(metrics.currentStreak)}
                </span>
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#9AB2A7] truncate">
                {metrics.currentStreak > 0
                  ? t.learnProgressStreakActive
                  : t.learnProgressStreakStart}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#9AB2A7]">
                <span>{t.learnProgressKpiAvg7d}</span>
                <TrendingUp className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
              </div>
              <div className="text-xl font-bold text-[#064E3B] dark:text-[#ECFDF5] tabular-nums">
                {metrics.dailyAverage7d}
                <span className="text-xs font-medium text-[#64748B] dark:text-[#9AB2A7] ml-1">
                  {t.learnProgressPerDayUnit}
                </span>
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#9AB2A7] flex items-center gap-1">
                <Award className="w-3 h-3 text-[#B45309] dark:text-[#FDE047] shrink-0" />
                <span className="truncate">
                  {t.learnProgressGoalLabel} : {progress.dailyGoal}
                </span>
              </div>
            </div>
          </div>

          {/* Chart Toolbar: Mode (Daily Bar / Cumulative Area), Range (7d / 14d), Daily Goal */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={t.learnProgressChartTypeAria}
                className="inline-flex items-center p-1 bg-[#EEF4F1] dark:bg-[#152923] rounded-xl border border-[#064E3B]/10 dark:border-[#223B32]"
              >
                <button
                  type="button"
                  onClick={() => setChartMode('daily')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[32px] ${
                    chartMode === 'daily'
                      ? 'bg-[#064E3B] dark:bg-[#059669] text-white'
                      : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                  }`}
                >
                  {t.learnProgressModeDaily}
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('cumulative')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[32px] ${
                    chartMode === 'cumulative'
                      ? 'bg-[#064E3B] dark:bg-[#059669] text-white'
                      : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                  }`}
                >
                  {t.learnProgressModeCumulative}
                </button>
              </div>

              <div
                role="group"
                aria-label={t.learnProgressPeriodAria}
                className="inline-flex items-center p-1 bg-[#EEF4F1] dark:bg-[#152923] rounded-xl border border-[#064E3B]/10 dark:border-[#223B32]"
              >
                {([7, 14] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDaysWindow(days)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[32px] tabular-nums ${
                      daysWindow === days
                        ? 'bg-white dark:bg-[#064E3B] text-[#064E3B] dark:text-white shadow-xs'
                        : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                    }`}
                  >
                    {t.learnProgressDaysRange(days)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#475569] dark:text-[#9AB2A7] font-medium">
                {t.learnProgressGoalLabel} :
              </span>
              <div className="inline-flex items-center gap-1">
                {[3, 5, 10].map((goalOpt) => (
                  <button
                    key={goalOpt}
                    type="button"
                    onClick={() => onChangeDailyGoal(goalOpt)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums border transition-colors min-h-[30px] ${
                      progress.dailyGoal === goalOpt
                        ? 'bg-[#FEF3C7] dark:bg-[#D4AF37]/25 text-[#92400E] dark:text-[#FDE047] border-[#D4AF37]/50'
                        : 'bg-white dark:bg-[#152923] text-[#475569] dark:text-[#9AB2A7] border-[#E2EBE6] dark:border-[#223B32] hover:border-[#064E3B]/40'
                    }`}
                  >
                    {goalOpt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recharts Container */}
          <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#0D1C17] border border-[#E2EBE6] dark:border-[#223B32] p-3 sm:p-4">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'daily' ? (
                  <BarChart
                    data={chartData}
                    margin={{ top: 14, right: 12, left: -16, bottom: 2 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fill: tickFill, fontSize: 11 }}
                      axisLine={{ stroke: gridStroke }}
                      tickLine={false}
                      interval={daysWindow === 14 ? 1 : 0}
                    />
                    <YAxis
                      allowDecimals={false}
                      domain={[0, maxYValue]}
                      tick={{ fill: tickFill, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: isDark ? 'rgba(52, 211, 153, 0.08)' : 'rgba(6, 78, 59, 0.06)' }}
                      content={
                        <ProgressChartTooltip chartMode="daily" uiLanguage={uiLanguage} />
                      }
                    />
                    <ReferenceLine
                      y={progress.dailyGoal}
                      stroke={goalLineStroke}
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                      label={{
                        value: `${t.learnProgressGoalShort} (${progress.dailyGoal})`,
                        position: 'insideTopRight',
                        fill: goalLineStroke,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    />
                    <Bar
                      dataKey="wordsCount"
                      radius={[8, 8, 2, 2]}
                      maxBarSize={38}
                      animationDuration={450}
                    >
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.dateKey}
                          fill={
                            entry.wordsCount === 0
                              ? barZeroFill
                              : entry.goalReached
                              ? barGoalFill
                              : barDefaultFill
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <AreaChart
                    data={chartData}
                    margin={{ top: 14, right: 12, left: -16, bottom: 2 }}
                  >
                    <defs>
                      <linearGradient id="pulaarProgressAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={areaStroke} stopOpacity={0.38} />
                        <stop offset="95%" stopColor={areaStroke} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fill: tickFill, fontSize: 11 }}
                      axisLine={{ stroke: gridStroke }}
                      tickLine={false}
                      interval={daysWindow === 14 ? 1 : 0}
                    />
                    <YAxis
                      allowDecimals={false}
                      domain={[0, maxYValue]}
                      tick={{ fill: tickFill, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={
                        <ProgressChartTooltip chartMode="cumulative" uiLanguage={uiLanguage} />
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulativeCount"
                      stroke={areaStroke}
                      strokeWidth={2.5}
                      fill="url(#pulaarProgressAreaGrad)"
                      dot={{ r: 3.5, fill: areaStroke, strokeWidth: 0 }}
                      activeDot={{ r: 5.5, fill: barGoalFill, stroke: areaStroke, strokeWidth: 2 }}
                      animationDuration={450}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>

            {metrics.totalLearned === 0 && (
              <div className="mt-3 pt-3 border-t border-[#E2EBE6] dark:border-[#223B32] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#9AB2A7]">
                <span>{t.learnProgressEmptyHint}</span>
                <button
                  type="button"
                  onClick={onJumpToVocab}
                  className="font-semibold text-[#064E3B] dark:text-[#6EE7B7] underline hover:text-[#059669] dark:hover:text-[#A7F3D0] whitespace-nowrap"
                >
                  {t.learnProgressGoVocab}
                </button>
              </div>
            )}
          </div>

          {/* Quick-log a newly learned Pulaar word today + today's learned chips */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
            <form
              onSubmit={handleCustomSubmit}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1"
            >
              <input
                type="text"
                value={customWord}
                onChange={(e) => setCustomWord(e.target.value)}
                placeholder={t.learnProgressQuickAddWordPlaceholder}
                aria-label={t.learnProgressQuickAddWordPlaceholder}
                maxLength={60}
                className="flex-1 min-w-[160px] rounded-xl border border-[#CBDAD2] dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] px-3 py-2 text-xs sm:text-sm text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981] min-h-[38px]"
              />
              <input
                type="text"
                value={customGloss}
                onChange={(e) => setCustomGloss(e.target.value)}
                placeholder={t.learnProgressQuickAddMeaningPlaceholder}
                aria-label={t.learnProgressQuickAddMeaningPlaceholder}
                maxLength={80}
                className="flex-1 min-w-[140px] rounded-xl border border-[#CBDAD2] dark:border-[#2C4D41] bg-[#F8FAF9] dark:bg-[#152923] px-3 py-2 text-xs sm:text-sm text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981] min-h-[38px]"
              />
              <button
                type="submit"
                disabled={!customWord.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white text-xs font-semibold hover:bg-[#065F46] dark:hover:bg-[#10B981] disabled:opacity-45 transition-colors min-h-[38px] whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.learnProgressQuickAddBtn}</span>
              </button>
            </form>

            {metrics.totalLearned > 0 && (
              <div className="flex items-center justify-end gap-2 shrink-0">
                {confirmReset ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-semibold transition-colors min-h-[34px]"
                    >
                      {t.learnProgressResetConfirm}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#CBDAD2] dark:border-[#2C4D41] text-xs font-medium text-[#475569] dark:text-[#9AB2A7] hover:text-[#0F1F1A] dark:hover:text-white min-h-[34px]"
                    >
                      {t.learnProgressResetCancel}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#9AB2A7] hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors min-h-[34px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.learnProgressResetBtn}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Today's Learned Words list */}
          {todayRecords.length > 0 && (
            <div className="pt-3 border-t border-[#E2EBE6] dark:border-[#223B32] space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#475569] dark:text-[#9AB2A7]">
                {t.learnProgressTodayListTitle} ({todayRecords.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {todayRecords.map((rec) => (
                  <span
                    key={rec.id}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg text-xs bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#065F46] dark:text-[#6EE7B7] border border-[#059669]/25 dark:border-[#34D399]/35"
                  >
                    <span className="font-semibold">{rec.label}</span>
                    {rec.gloss && (
                      <span className="text-[#475569] dark:text-[#9AB2A7] font-normal">
                        · {rec.gloss}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveRecord(rec.id)}
                      aria-label={`${t.learnProgressUnmarkWord} ${rec.label}`}
                      title={t.learnProgressUnmarkWord}
                      className="p-0.5 rounded hover:bg-[#059669]/15 dark:hover:bg-[#34D399]/20 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
