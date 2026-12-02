// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import { Volume2, RotateCcw, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  EMOTION_RECOGNITION_SCENES,
  VISUAL_STORY_PUZZLES,
  AUDITORY_RECOGNITION_SOUNDS,
  VISUAL_ASSOCIATION_ITEMS,
  COGNITIVE_LOGIC_ITEMS,
} from '../../data/inclusionToolsData';
import {
  ChapterHeroBanner,
  INCLUSION_LANDSCAPE_IMAGES,
} from './InclusionVisualPictogram';

interface SensoryGamesPanelProps {
  isFf: boolean;
  silentMode: boolean;
  onSpeak: (text: string) => void;
  onHaptic: (pattern: number | number[]) => void;
  onPlayTone: (freq: number, durationSec?: number) => void;
}

type GameMode =
  | 'emotions'
  | 'histoires_ordre'
  | 'puzzle'
  | 'memoire_sonore'
  | 'memoire_visuelle'
  | 'associations_logique';

interface VisualPairCard {
  uid: string;
  pairId: string;
  symbol: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

const MEMORY_SYMBOLS = [
  { pairId: 'baobab', symbol: '🌳', label: 'Baobab' },
  { pairId: 'soleil', symbol: '🌅', label: 'Soleil' },
  { pairId: 'eau', symbol: '💧', label: 'Eau' },
  { pairId: 'kora', symbol: '🪕', label: 'Kora' },
  { pairId: 'livre', symbol: '📖', label: 'Livre' },
  { pairId: 'colombe', symbol: '🕊️', label: 'Paix' },
];

function createVisualDeck(pairs: 4 | 6): VisualPairCard[] {
  const chosen = MEMORY_SYMBOLS.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((c, idx) => ({
    uid: `${c.pairId}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    pairId: c.pairId,
    symbol: c.symbol,
    label: c.label,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function createShuffledTiles(): number[] {
  // Deterministic non-solved shuffle of 0..8
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export const SensoryGamesPanel: React.FC<SensoryGamesPanelProps> = ({
  isFf,
  silentMode,
  onSpeak,
  onHaptic,
  onPlayTone,
}) => {
  const [gameMode, setGameMode] = useState<GameMode>('emotions');

  // --- 1. Emotion Recognition ---
  const [emoSceneIdx, setEmoSceneIdx] = useState(0);
  const [emoChoice, setEmoChoice] = useState<string | null>(null);
  const activeEmoScene = EMOTION_RECOGNITION_SCENES[emoSceneIdx % EMOTION_RECOGNITION_SCENES.length];

  // --- 2. Visual Story Sequencing (tap-to-order, zero dragging required!) ---
  const [storyIdx, setStoryIdx] = useState(0);
  const activeStoryPuzzle = VISUAL_STORY_PUZZLES[storyIdx % VISUAL_STORY_PUZZLES.length];
  const shuffledStorySteps = useMemo(() => {
    const order = [2, 0, 3, 1];
    return order.map((idx) => activeStoryPuzzle.steps[idx]).filter(Boolean);
  }, [activeStoryPuzzle]);
  const [selectedStorySteps, setSelectedStorySteps] = useState<number[]>([]);

  const isStorySolved =
    selectedStorySteps.length === 4 &&
    selectedStorySteps.every((stepNum, idx) => stepNum === idx + 1);

  // --- 3. 3x3 Illustrated Photo Puzzle (tap-to-swap tiles — accessible!) ---
  const [puzzleImageKey, setPuzzleImageKey] = useState<'sahel' | 'oasis' | 'adamaoua' | 'lalibela'>('sahel');
  const [tiles, setTiles] = useState<number[]>(() => createShuffledTiles());
  const [selectedTilePos, setSelectedTilePos] = useState<number | null>(null);
  const isPuzzleSolved = tiles.every((val, idx) => val === idx);

  const handleTileTap = (pos: number) => {
    onHaptic(14);
    if (selectedTilePos === null) {
      setSelectedTilePos(pos);
      return;
    }
    if (selectedTilePos === pos) {
      setSelectedTilePos(null);
      return;
    }
    const next = [...tiles];
    [next[selectedTilePos], next[pos]] = [next[pos], next[selectedTilePos]];
    setTiles(next);
    setSelectedTilePos(null);
  };

  // --- 4. Auditory Recognition & Sound Memory ---
  const [soundTargetIdx, setSoundTargetIdx] = useState(0);
  const [soundGuessId, setSoundGuessId] = useState<string | null>(null);
  const activeSoundTarget =
    AUDITORY_RECOGNITION_SOUNDS[soundTargetIdx % AUDITORY_RECOGNITION_SOUNDS.length];

  const playSoundPattern = (sound: (typeof AUDITORY_RECOGNITION_SOUNDS)[number]) => {
    if (silentMode) return;
    sound.notesHz.forEach((hz, idx) => {
      window.setTimeout(() => {
        onPlayTone(hz, sound.noteDurationSec);
      }, idx * Math.round(sound.noteDurationSec * 900));
    });
  };

  // --- 5. Visual Memory ---
  const [deckPairs, setDeckPairs] = useState<4 | 6>(4);
  const [cards, setCards] = useState<VisualPairCard[]>(() => createVisualDeck(4));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  const handleCardFlip = (uid: string) => {
    if (flippedIds.length >= 2) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;
    onHaptic(12);
    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextFlipped = [...flippedIds, uid];
    setCards(updated);
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstId, secondId] = nextFlipped;
      const first = updated.find((c) => c.uid === firstId);
      const second = updated.find((c) => c.uid === secondId);
      if (first && second && first.pairId === second.pairId) {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.pairId === first.pairId ? { ...c, matched: true, flipped: true } : c
            )
          );
          setFlippedIds([]);
        }, 320);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c
            )
          );
          setFlippedIds([]);
        }, 850);
      }
    }
  };

  // --- 6. Visual Associations & Gentle Logic ---
  const [assocIdx, setAssocIdx] = useState(0);
  const [assocChoice, setAssocChoice] = useState<number | null>(null);
  const activeAssoc = VISUAL_ASSOCIATION_ITEMS[assocIdx % VISUAL_ASSOCIATION_ITEMS.length];

  const [logicIdx, setLogicIdx] = useState(0);
  const [logicChoice, setLogicChoice] = useState<number | null>(null);
  const activeLogic = COGNITIVE_LOGIC_ITEMS[logicIdx % COGNITIVE_LOGIC_ITEMS.length];

  return (
    <div className="space-y-5">
      <ChapterHeroBanner
        imageKey="heritage"
        eyebrow={isFf ? 'Pijirlooji deeƴɗi e hakkille' : 'Jeux sensoriels, visuels & sonores'}
        title={isFf ? 'Pijirlooji tawa alaa yaawre e alaa ɓural' : 'Explorer à son rythme, sans chronomètre et sans classement'}
        subtitle="Des jeux visuels, sonores et logiques pensés pour les adultes et les seniors (16 à 100+ ans) : émotions, histoires en images, puzzles de paysages et mémoire douce."
        imageAlt="Patrimoine vivant et découvertes visuelles dans l'univers Pulaar"
      />

      {/* Game Selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'emotions' as const, label: 'Reconnaître les émotions' },
          { id: 'histoires_ordre' as const, label: 'Histoires dans l’ordre' },
          { id: 'puzzle' as const, label: 'Puzzle illustré' },
          { id: 'memoire_sonore' as const, label: 'Reconnaissance sonore' },
          { id: 'memoire_visuelle' as const, label: 'Mémoire visuelle' },
          { id: 'associations_logique' as const, label: 'Associations & Logique' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setGameMode(item.id);
              onHaptic(10);
            }}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
              gameMode === item.id
                ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                : 'bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#E6F2EC] border-[#E6DFD1] dark:border-[#244237]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ================= 1. EMOTION RECOGNITION ================= */}
      {gameMode === 'emotions' && (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Reconnaître une émotion dans une situation quotidienne
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Sans pression et sans note : chaque réponse s’accompagne d’une explication bienveillante.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(activeEmoScene.sceneFr)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/45 text-xs font-bold min-h-[42px]"
            >
              <Volume2 className="w-4 h-4" />
              <span>Écouter</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] p-5 text-center space-y-2">
            <div className="text-4xl" aria-hidden="true">
              {activeEmoScene.symbol}
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#072B20] dark:text-[#FAF5EA] max-w-2xl mx-auto leading-relaxed">
              {activeEmoScene.sceneFr}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {activeEmoScene.options.map((opt) => {
              const selected = emoChoice === opt.emotionId;
              const isCorrect = opt.emotionId === activeEmoScene.correctEmotionId;
              return (
                <button
                  key={opt.emotionId}
                  type="button"
                  onClick={() => {
                    setEmoChoice(opt.emotionId);
                    onHaptic(16);
                  }}
                  className={`min-h-[76px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-colors ${
                    selected
                      ? isCorrect
                        ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669] text-[#065F46] dark:text-[#A7F3D0]'
                        : 'bg-[#FFF7ED] dark:bg-[#2A1812] border-[#D97706] text-[#7C2D12] dark:text-[#FDE68A]'
                      : 'bg-white dark:bg-[#10221C] border-[#E6DFD1] dark:border-[#244237] text-[#072B20] dark:text-[#FAF5EA] hover:border-[#D4B059]'
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">
                    {opt.symbol}
                  </span>
                  <span className="text-xs sm:text-sm font-bold">{opt.labelFr}</span>
                </button>
              );
            })}
          </div>

          {emoChoice && (
            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#072B20] dark:text-[#FAF5EA] leading-relaxed">
                {activeEmoScene.gentleExplanationFr}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmoChoice(null);
                  setEmoSceneIdx((i) => i + 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[42px] shrink-0"
              >
                <span>Situation suivante</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= 2. VISUAL STORY SEQUENCING ================= */}
      {gameMode === 'histoires_ordre' && (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Remettre une histoire illustrée dans l’ordre : {activeStoryPuzzle.titleFr}
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Touchez les images dans l’ordre naturel (du début à la fin). Aucun glisser-déposer n’est nécessaire.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedStorySteps([])}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#FAF5EA] border border-[#D4B059]/45 text-xs font-semibold min-h-[42px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Recommencer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoryIdx((i) => i + 1);
                  setSelectedStorySteps([]);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[42px]"
              >
                <span>Autre histoire</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {shuffledStorySteps.map((step) => {
              const chosenOrder = selectedStorySteps.indexOf(step.stepNumber);
              const isPicked = chosenOrder !== -1;
              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => {
                    onHaptic(14);
                    if (isPicked) {
                      setSelectedStorySteps((prev) => prev.filter((n) => n !== step.stepNumber));
                    } else {
                      setSelectedStorySteps((prev) => [...prev, step.stepNumber]);
                    }
                  }}
                  className={`min-h-[132px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-2 transition-all ${
                    isPicked
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237] hover:border-[#D4B059]'
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {step.symbol}
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug">{step.labelFr}</span>
                  {isPicked && (
                    <span className="text-[11px] font-bold uppercase tracking-wider opacity-90">
                      Position choisie : {chosenOrder + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedStorySteps.length === 4 && (
            <div
              className={`rounded-xl p-4 border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
                isStorySolved
                  ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669] text-[#065F46] dark:text-[#A7F3D0]'
                  : 'bg-[#FFF7ED] dark:bg-[#2A1812] border-[#D97706]/50 text-[#7C2D12] dark:text-[#FDE68A]'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {isStorySolved
                  ? 'Bravo, votre histoire suit un déroulement parfaitement logique !'
                  : 'Vous pouvez réessayer tranquillement : touchez une carte pour ajuster l’ordre, en commençant par la toute première action.'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ================= 3. ILLUSTRATED 3x3 PHOTO PUZZLE (TAP-TO-SWAP) ================= */}
      {gameMode === 'puzzle' && (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Puzzle de paysage en douceur
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Touchez deux pièces l’une après l’autre pour les échanger et reconstituer l’image — aucun glisser-déposer requis.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['sahel', 'oasis', 'adamaoua', 'lalibela'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setPuzzleImageKey(key);
                    setTiles(createShuffledTiles());
                    setSelectedTilePos(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border min-h-[38px] capitalize ${
                    puzzleImageKey === key
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237]'
                  }`}
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setTiles(createShuffledTiles());
                  setSelectedTilePos(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/45 text-xs font-bold min-h-[38px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mélanger</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7">
              <div className="grid grid-cols-3 gap-1.5 max-w-[360px] mx-auto bg-[#06261C] p-2 rounded-2xl border-2 border-[#D4B059]/60">
                {tiles.map((tileIndex, pos) => {
                  const row = Math.floor(tileIndex / 3);
                  const col = tileIndex % 3;
                  const isSelected = selectedTilePos === pos;
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => handleTileTap(pos)}
                      aria-label={`Pièce du puzzle position ${pos + 1}`}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-transform ${
                        isSelected
                          ? 'border-[#EED285] scale-95 ring-2 ring-[#EED285]'
                          : 'border-transparent hover:border-[#D4B059]/70'
                      }`}
                      style={{
                        backgroundImage: `url(${INCLUSION_LANDSCAPE_IMAGES[puzzleImageKey]})`,
                        backgroundSize: '300% 300%',
                        backgroundPosition: `${col * 50}% ${row * 50}%`,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-5 space-y-3 text-center md:text-left">
              <div className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Modèle de référence
              </div>
              <img
                src={INCLUSION_LANDSCAPE_IMAGES[puzzleImageKey]}
                alt="Modèle complet du paysage à reconstituer"
                className="w-full max-w-[220px] mx-auto md:mx-0 rounded-2xl border border-[#D4B059]/50 shadow-sm aspect-square object-cover"
              />
              {isPuzzleSolved && (
                <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#0D3B2E] border border-[#059669] p-3 text-xs font-bold text-[#065F46] dark:text-[#A7F3D0] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Magnifique ! Le paysage est reconstitué.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= 4. AUDITORY RECOGNITION & SOUND MEMORY ================= */}
      {gameMode === 'memoire_sonore' && (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
          <div className="space-y-1">
            <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
              Reconnaissance auditive & mémoire sonore douce
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
              Écoutez un motif sonore doux (volume protégé) puis retrouvez à quel son naturel ou musical il correspond. Un sous-titre descriptif est toujours disponible.
            </p>
          </div>

          {silentMode && (
            <div className="rounded-xl bg-[#FFF7ED] dark:bg-[#2A1812] border border-[#D97706]/45 p-3 text-xs text-[#7C2D12] dark:text-[#FDE68A]">
              Le « Mode silence » est actuellement activé en haut de l’écran. Désactivez-le si vous souhaitez entendre les sons doux, ou utilisez la description visuelle ci-dessous.
            </div>
          )}

          <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4B059]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Son à reconnaître
              </div>
              <p className="text-xs text-[#334155] dark:text-[#C8DBD2]">
                Indice visuel / sous-titre : {activeSoundTarget.captionFr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onHaptic(14);
                playSoundPattern(activeSoundTarget);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[46px] shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>Écouter le son</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {AUDITORY_RECOGNITION_SOUNDS.map((sound) => {
              const chosen = soundGuessId === sound.id;
              const correct = sound.id === activeSoundTarget.id;
              return (
                <button
                  key={sound.id}
                  type="button"
                  onClick={() => {
                    setSoundGuessId(sound.id);
                    onHaptic(14);
                    playSoundPattern(sound);
                  }}
                  className={`min-h-[68px] p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-colors ${
                    chosen
                      ? correct
                        ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669] text-[#065F46] dark:text-[#A7F3D0]'
                        : 'bg-[#FFF7ED] dark:bg-[#2A1812] border-[#D97706] text-[#7C2D12] dark:text-[#FDE68A]'
                      : 'bg-white dark:bg-[#10221C] border-[#E6DFD1] dark:border-[#244237] text-[#072B20] dark:text-[#FAF5EA] hover:border-[#D4B059]'
                  }`}
                >
                  <span className="text-2xl shrink-0" aria-hidden="true">
                    {sound.symbol}
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug">{sound.labelFr}</span>
                </button>
              );
            })}
          </div>

          {soundGuessId && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/45 p-3.5">
              <span className="text-xs sm:text-sm font-semibold text-[#072B20] dark:text-[#FAF5EA]">
                {soundGuessId === activeSoundTarget.id
                  ? `Bravo ! Il s’agissait bien de : ${activeSoundTarget.labelFr}.`
                  : `Ce son correspondait à : ${activeSoundTarget.labelFr}. Vous pouvez réécouter autant de fois que vous voulez.`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSoundGuessId(null);
                  setSoundTargetIdx((i) => i + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[40px] shrink-0"
              >
                <span>Son suivant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= 5. VISUAL MEMORY ================= */}
      {gameMode === 'memoire_visuelle' && (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Mémoire visuelle illustrée
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Retrouvez les paires d’images à votre rythme, sans limite de temps.
              </p>
            </div>
            <div className="flex gap-2">
              {([4, 6] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setDeckPairs(cnt);
                    setCards(createVisualDeck(cnt));
                    setFlippedIds([]);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border min-h-[40px] ${
                    deckPairs === cnt
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237]'
                  }`}
                >
                  {cnt} paires
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2.5 max-w-xl mx-auto">
            {cards.map((card) => {
              const open = card.flipped || card.matched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardFlip(card.uid)}
                  className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                    card.matched
                      ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669] text-[#065F46] dark:text-[#A7F3D0]'
                      : open
                      ? 'bg-[#FAF5EA] dark:bg-[#172B24] border-[#D4B059] text-[#072B20] dark:text-[#FAF5EA]'
                      : 'bg-[#072B20] border-[#D4B059]/60 text-[#EED285]'
                  }`}
                >
                  <span className="text-2xl sm:text-3xl" aria-hidden="true">
                    {open ? card.symbol : '✦'}
                  </span>
                  {open && <span className="text-[11px] font-bold">{card.label}</span>}
                </button>
              );
            })}
          </div>

          {cards.every((c) => c.matched) && (
            <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#0D3B2E] border border-[#059669] p-3.5 text-center text-xs sm:text-sm font-bold text-[#065F46] dark:text-[#A7F3D0]">
              Bravo ! Toutes les paires ont été retrouvées dans le calme.
            </div>
          )}
        </div>
      )}

      {/* ================= 6. VISUAL ASSOCIATIONS & GENTLE LOGIC ================= */}
      {gameMode === 'associations_logique' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Visual Associations */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
              Associations d’images du quotidien
            </h4>
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] p-4 text-center space-y-1.5">
              <div className="text-4xl" aria-hidden="true">
                {activeAssoc.promptSymbol}
              </div>
              <div className="text-sm font-bold text-[#072B20] dark:text-[#EED285]">
                {activeAssoc.promptLabelFr}
              </div>
              <p className="text-xs text-[#475569] dark:text-[#C8DBD2]">{activeAssoc.questionFr}</p>
            </div>
            <div className="space-y-2">
              {activeAssoc.options.map((opt, idx) => {
                const chosen = assocChoice === idx;
                const correct = idx === activeAssoc.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAssocChoice(idx);
                      onHaptic(14);
                    }}
                    className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center gap-2.5 text-xs sm:text-sm font-semibold ${
                      chosen
                        ? correct
                          ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669] text-[#065F46] dark:text-[#A7F3D0]'
                          : 'bg-[#FFF7ED] dark:bg-[#2A1812] border-[#D97706] text-[#7C2D12] dark:text-[#FDE68A]'
                        : 'bg-white dark:bg-[#10221C] border-[#E6DFD1] dark:border-[#244237] text-[#072B20] dark:text-[#FAF5EA]'
                    }`}
                  >
                    <span className="text-xl" aria-hidden="true">
                      {opt.symbol}
                    </span>
                    <span>{opt.labelFr}</span>
                  </button>
                );
              })}
            </div>
            {assocChoice !== null && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/45 p-3 flex items-center justify-between gap-2">
                <span className="text-xs text-[#072B20] dark:text-[#FAF5EA]">
                  {activeAssoc.explanationFr}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAssocChoice(null);
                    setAssocIdx((i) => i + 1);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold shrink-0"
                >
                  Suivant
                </button>
              </div>
            )}
          </div>

          {/* Gentle Cognitive Logic */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-4">
            <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
              Logique douce & repères du quotidien
            </h4>
            <p className="text-sm font-semibold text-[#072B20] dark:text-[#FAF5EA] leading-relaxed">
              {activeLogic.promptFr}
            </p>
            <div className="space-y-2">
              {activeLogic.options.map((opt, idx) => {
                const chosen = logicChoice === idx;
                const correct = idx === activeLogic.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setLogicChoice(idx);
                      onHaptic(14);
                    }}
                    className={`w-full min-h-[46px] px-3.5 py-2 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold ${
                      chosen
                        ? correct
                          ? 'bg-[#ECFDF5] dark:bg-[#0D3B2E] border-[#059669] text-[#065F46] dark:text-[#A7F3D0]'
                          : 'bg-[#FFF7ED] dark:bg-[#2A1812] border-[#D97706] text-[#7C2D12] dark:text-[#FDE68A]'
                        : 'bg-white dark:bg-[#10221C] border-[#E6DFD1] dark:border-[#244237] text-[#072B20] dark:text-[#FAF5EA]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {logicChoice !== null && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/45 p-3 flex items-center justify-between gap-2">
                <span className="text-xs text-[#072B20] dark:text-[#FAF5EA]">
                  {activeLogic.explanationFr}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLogicChoice(null);
                    setLogicIdx((i) => i + 1);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold shrink-0"
                >
                  Suivant
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
