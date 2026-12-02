// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useState } from 'react';
import { Volume2, CheckCircle2, Circle, Maximize2, Plus, Trash2, Compass } from 'lucide-react';
import {
  ILLUSTRATED_AUTONOMY_SEQUENCES,
  DAILY_AUTONOMY_SCENARIOS,
} from '../../data/inclusionToolsData';
import { ChapterHeroBanner } from './InclusionVisualPictogram';

interface RoutineStep {
  id: string;
  time: string;
  label: string;
  done: boolean;
}

interface IllustratedRoutinesPanelProps {
  isFf: boolean;
  routineSteps: RoutineStep[];
  onUpdateRoutine: (next: RoutineStep[]) => void;
  onSpeak: (text: string) => void;
  onHaptic: (pattern: number | number[]) => void;
  onOpenFullScreen: (card: { title: string; message: string; tone: 'calm' | 'alert' }) => void;
}

export const IllustratedRoutinesPanel: React.FC<IllustratedRoutinesPanelProps> = ({
  isFf,
  routineSteps,
  onUpdateRoutine,
  onSpeak,
  onHaptic,
  onOpenFullScreen,
}) => {
  const [viewMode, setViewMode] = useState<'sequences' | 'situations' | 'mon_programme'>('sequences');
  const [selectedSeqId, setSelectedSeqId] = useState(ILLUSTRATED_AUTONOMY_SEQUENCES[0].id);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [selectedScenarioId, setSelectedScenarioId] = useState(DAILY_AUTONOMY_SCENARIOS[0].id);

  // Personal routine & change preparation
  const [newStepTime, setNewStepTime] = useState('');
  const [newStepLabel, setNewStepLabel] = useState('');
  const [changeOldPlan, setChangeOldPlan] = useState('');
  const [changeNewPlan, setChangeNewPlan] = useState('');

  const activeSequence =
    ILLUSTRATED_AUTONOMY_SEQUENCES.find((s) => s.id === selectedSeqId) ||
    ILLUSTRATED_AUTONOMY_SEQUENCES[0];

  const activeScenario =
    DAILY_AUTONOMY_SCENARIOS.find((s) => s.id === selectedScenarioId) ||
    DAILY_AUTONOMY_SCENARIOS[0];

  const toggleStepDone = (key: string) => {
    onHaptic(14);
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      <ChapterHeroBanner
        imageKey="learning"
        eyebrow={isFf ? 'Jeytaare e nate laaɓtuɗe' : 'Apprentissage & Autonomie par les images'}
        title={isFf ? 'Janngugol ñalawma kala e deeƴre' : 'Séquences illustrées pas à pas & situations du quotidien'}
        subtitle="Des repères visuels concrets pour préparer chaque moment de la journée, anticiper un changement ou communiquer sereinement dans chaque lieu."
        imageAlt="Transmission et apprentissage illustré dans l'univers Pulaar"
      />

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'sequences' as const, label: 'Séquences illustrées pas à pas' },
          { id: 'situations' as const, label: 'Phrases prêtes par lieu' },
          { id: 'mon_programme' as const, label: 'Mon programme & préparer un changement' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setViewMode(tab.id);
              onHaptic(10);
            }}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              viewMode === tab.id
                ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                : 'bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#E6F2EC] border-[#E6DFD1] dark:border-[#244237]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================= 11 ILLUSTRATED STEP-BY-STEP SEQUENCES ================= */}
      {viewMode === 'sequences' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {ILLUSTRATED_AUTONOMY_SEQUENCES.map((seq) => {
              const active = seq.id === activeSequence.id;
              return (
                <button
                  key={seq.id}
                  type="button"
                  onClick={() => {
                    setSelectedSeqId(seq.id);
                    onHaptic(12);
                  }}
                  className={`min-h-[76px] p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-colors ${
                    active
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#FAF5EA] border-[#E6DFD1] dark:border-[#244237] hover:border-[#D4B059]'
                  }`}
                >
                  <span className="text-2xl shrink-0" aria-hidden="true">
                    {seq.symbol}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold leading-snug">{seq.titleFr}</div>
                    <div className="text-[10px] opacity-80 truncate">{seq.titleFf}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-2xl" aria-hidden="true">
                    {activeSequence.symbol}
                  </span>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-[#072B20] dark:text-[#EED285]">
                    {activeSequence.titleFr}
                  </h4>
                </div>
                <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                  {activeSequence.summaryFr}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    `${activeSequence.titleFr}. ${activeSequence.steps
                      .map((st) => st.spokenFr)
                      .join(' ')}`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[44px]"
              >
                <Volume2 className="w-4 h-4" />
                <span>Écouter toutes les étapes</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {activeSequence.steps.map((step, idx) => {
                const key = `${activeSequence.id}-${idx}`;
                const done = Boolean(checkedSteps[key]);
                return (
                  <div
                    key={key}
                    className={`rounded-2xl p-4 border-2 flex flex-col gap-3 transition-colors ${
                      done
                        ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669]'
                        : 'bg-[#FAF7F0] dark:bg-[#142620] border-[#E2D3B5] dark:border-[#244237]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl" aria-hidden="true">
                        {step.symbol}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleStepDone(key)}
                        aria-label={done ? 'Marquer comme non fait' : 'Marquer cette étape comme faite'}
                        className="p-1.5 rounded-full text-[#072B20] dark:text-[#EED285]"
                      >
                        {done ? (
                          <CheckCircle2 className="w-6 h-6 text-[#059669] dark:text-[#6EE7B7]" />
                        ) : (
                          <Circle className="w-6 h-6 opacity-50" />
                        )}
                      </button>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-[#072B20] dark:text-[#FAF5EA]">
                        {step.titleFr}
                      </div>
                      <p className="text-xs text-[#475569] dark:text-[#B4C8BF] leading-relaxed">
                        {step.cueFr}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onHaptic(12);
                        onSpeak(step.spokenFr);
                      }}
                      className="mt-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 text-xs font-bold text-[#072B20] dark:text-[#EED285] min-h-[40px]"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Écouter l’étape</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= DAILY PLACES & READY PHRASES ================= */}
      {viewMode === 'situations' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {DAILY_AUTONOMY_SCENARIOS.map((sc) => {
              const active = sc.id === activeScenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setSelectedScenarioId(sc.id);
                    onHaptic(10);
                  }}
                  className={`min-h-[56px] p-3 rounded-xl border text-left flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#FAF5EA] border-[#E6DFD1] dark:border-[#244237]'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {sc.symbol}
                  </span>
                  <span className="text-xs font-bold leading-snug">{sc.titleFr}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285] flex items-center gap-2">
                <Compass className="w-5 h-5" />
                <span>{activeScenario.titleFr}</span>
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                {activeScenario.contextFr}
              </p>
            </div>

            <div className="space-y-2.5">
              {activeScenario.phrasesFr.map((phrase, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <p className="text-xs sm:text-sm font-semibold text-[#072B20] dark:text-[#FAF5EA]">
                    « {phrase} »
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSpeak(phrase)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[40px]"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Dire</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenFullScreen({
                          title: activeScenario.titleFr,
                          message: phrase,
                          tone: 'calm',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/45 text-xs font-bold min-h-[40px]"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Montrer</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= PERSONAL ROUTINE & CHANGE PREPARATION ================= */}
      {viewMode === 'mon_programme' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Personal Visual Routine */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
              Ma journée personnelle (enregistrée en privé)
            </h4>

            <div className="space-y-2">
              {routineSteps.map((step) => (
                <div
                  key={step.id}
                  className="p-3 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRoutine(
                        routineSteps.map((s) =>
                          s.id === step.id ? { ...s, done: !s.done } : s
                        )
                      )
                    }
                    className="flex items-center gap-2.5 text-left flex-1 min-h-[40px]"
                  >
                    {step.done ? (
                      <CheckCircle2 className="w-5 h-5 text-[#059669] dark:text-[#6EE7B7] shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#9A7426] shrink-0" />
                    )}
                    <span className="text-xs font-bold text-[#9A7426] dark:text-[#EED285] shrink-0">
                      {step.time}
                    </span>
                    <span
                      className={`text-xs sm:text-sm font-medium ${
                        step.done
                          ? 'line-through opacity-65 text-[#475569] dark:text-[#A4B8AF]'
                          : 'text-[#072B20] dark:text-[#FAF5EA]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRoutine(routineSteps.filter((s) => s.id !== step.id))
                    }
                    aria-label="Supprimer cette étape"
                    className="p-2 rounded-lg text-[#64748B] hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newStepLabel.trim()) return;
                onUpdateRoutine([
                  ...routineSteps,
                  {
                    id: `rt-${Date.now()}`,
                    time: newStepTime.trim() || 'Repère',
                    label: newStepLabel.trim(),
                    done: false,
                  },
                ]);
                setNewStepTime('');
                setNewStepLabel('');
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={newStepTime}
                onChange={(e) => setNewStepTime(e.target.value)}
                placeholder="Moment (ex. 14 h)"
                className="sm:w-32 min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
              />
              <input
                type="text"
                value={newStepLabel}
                onChange={(e) => setNewStepLabel(e.target.value)}
                placeholder="Nouvelle étape…"
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter</span>
              </button>
            </form>
          </div>

          {/* Prepare an Unexpected Change */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
              Préparer un changement sereinement
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
              Visualiser clairement ce qui était prévu et ce qui le remplace aide à réduire le stress d’un imprévu.
            </p>
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
                  Ce qui était prévu
                </span>
                <input
                  type="text"
                  value={changeOldPlan}
                  onChange={(e) => setChangeOldPlan(e.target.value)}
                  placeholder="Ex. : Prendre le bus de 10 h"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
                  Ce qui se passe à la place
                </span>
                <input
                  type="text"
                  value={changeNewPlan}
                  onChange={(e) => setChangeNewPlan(e.target.value)}
                  placeholder="Ex. : Un proche m’accompagne à 10 h 30"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
                />
              </label>
            </div>
            {(changeOldPlan.trim() || changeNewPlan.trim()) && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/50 p-3.5 space-y-2">
                <p className="text-xs sm:text-sm font-semibold text-[#072B20] dark:text-[#FAF5EA]">
                  Changement préparé : au lieu de « {changeOldPlan || '…'} », nous allons faire «{' '}
                  {changeNewPlan || '…'} ». Tout reste calme et organisé.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onSpeak(
                      `Changement préparé : au lieu de ${changeOldPlan || 'ce qui était prévu'}, nous allons faire ${changeNewPlan || 'la nouvelle étape'}. Tout reste calme et organisé.`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[40px]"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Écouter ce repère</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
