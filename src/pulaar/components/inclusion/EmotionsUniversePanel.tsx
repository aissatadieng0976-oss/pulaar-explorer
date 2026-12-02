// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useState } from 'react';
import { Volume2, Maximize2, Copy, Check, Shield } from 'lucide-react';
import {
  ENRICHED_EMOTIONS,
  EMOTION_TRIGGERS_FR,
  EMOTION_NEEDS_FR,
} from '../../data/inclusionToolsData';
import {
  ChapterHeroBanner,
} from './InclusionVisualPictogram';
import { Emotion3DAfricanFace } from './Emotion3DAfricanFace';
import { useAccessControl } from '../../context/AccessControlContext';
import { PremiumLockedCard } from '../AccessGateUI';

interface EmotionsUniversePanelProps {
  isFf: boolean;
  onSpeak: (text: string) => void;
  onHaptic: (pattern: number | number[]) => void;
  onOpenFullScreen: (card: { title: string; message: string; tone: 'calm' | 'alert' }) => void;
}

export const EmotionsUniversePanel: React.FC<EmotionsUniversePanelProps> = ({
  isFf,
  onSpeak,
  onHaptic,
  onOpenFullScreen,
}) => {
  const [selectedEmotionId, setSelectedEmotionId] = useState<string>('besoin_calme');
  const [intensity, setIntensity] = useState<number>(3);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [trustedName, setTrustedName] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const { galleryItemLimit } = useAccessControl();
  const visibleEmotions = galleryItemLimit
    ? ENRICHED_EMOTIONS.slice(0, galleryItemLimit)
    : ENRICHED_EMOTIONS;

  const selectedEmotion =
    visibleEmotions.find((e) => e.id === selectedEmotionId) || visibleEmotions[0];

  const toggleItem = (list: string[], id: string, setter: (next: string[]) => void) => {
    onHaptic(12);
    if (list.includes(id)) {
      setter(list.filter((item) => item !== id));
    } else {
      setter([...list, id]);
    }
  };

  const intensityLabel =
    intensity === 1
      ? 'très léger'
      : intensity === 2
      ? 'léger'
      : intensity === 3
      ? 'présent'
      : intensity === 4
      ? 'intense'
      : 'très intense';

  const fullMessage = useMemo(() => {
    const parts: string[] = [];
    if (trustedName.trim()) {
      parts.push(`Bonjour ${trustedName.trim()},`);
    }
    parts.push(`${selectedEmotion.starterFr} (intensité ${intensity} sur 5, ${intensityLabel}).`);

    if (selectedTriggers.length > 0) {
      const labels = EMOTION_TRIGGERS_FR.filter((t) => selectedTriggers.includes(t.id)).map(
        (t) => t.labelFr.toLowerCase()
      );
      parts.push(`Ce qui me dérange en ce moment : ${labels.join(', ')}.`);
    }

    if (selectedNeeds.length > 0) {
      const labels = EMOTION_NEEDS_FR.filter((n) => selectedNeeds.includes(n.id)).map((n) =>
        n.labelFr.toLowerCase()
      );
      parts.push(`Ce dont j’ai besoin : ${labels.join(', ')}.`);
    }

    if (customNote.trim()) {
      parts.push(customNote.trim());
    }

    return parts.join(' ');
  }, [trustedName, selectedEmotion, intensity, intensityLabel, selectedTriggers, selectedNeeds, customNote]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-5">
      <ChapterHeroBanner
        imageKey="sahel"
        eyebrow={isFf ? 'Ɓernde am, daande am' : 'Mes émotions, ma voix, mon univers'}
        title={isFf ? 'Hollude ko njiɗ-mi e ko njanngi-mi' : 'Exprimer librement ce que je ressens'}
        subtitle="Des visuels clairs et respectueux pour nommer votre ressenti, son intensité, ce qui vous gêne et ce qui vous aide — toujours choisi par vous-même."
        imageAlt="Crépuscule doré et apaisant sur le Sahel"
      />

      {/* Explicit Respectful Principle: Self-declared only */}
      <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/45 px-4 py-3 flex items-start gap-2.5">
        <Shield className="w-4 h-4 text-[#9A7426] dark:text-[#EED285] shrink-0 mt-0.5" />
        <p className="text-xs text-[#334155] dark:text-[#C8DBD2] leading-relaxed">
          <strong className="text-[#072B20] dark:text-[#EED285]">Respect total de votre vérité :</strong>{' '}
          Pulaagu n’analyse jamais votre visage ni votre voix pour deviner vos émotions. Vous seul choisissez ce que vous ressentez et ce que vous souhaitez partager.
        </p>
      </div>

      {/* 17 Illustrated Emotions Grid */}
      <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 dark:border-[#244237] p-4 sm:p-5 space-y-4">
        <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
          Choisir mon émotion ou mon ressenti
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {visibleEmotions.map((emo) => {
            const active = emo.id === selectedEmotionId;
            return (
              <button
                key={emo.id}
                type="button"
                onClick={() => {
                  setSelectedEmotionId(emo.id);
                  onHaptic(15);
                }}
                className={`group overflow-hidden rounded-2xl border-2 flex flex-col text-left transition-all ${
                  active
                    ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059] shadow-sm'
                    : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E6DFD1] dark:border-[#244237] hover:border-[#D4B059]'
                }`}
              >
                <Emotion3DAfricanFace
                  emotionId={emo.id}
                  alt={`${emo.labelFr} — ${emo.labelFf}`}
                  className="w-full aspect-square"
                />
                <div className="p-2.5 space-y-0.5">
                  <div className="text-xs sm:text-sm font-bold leading-tight">{emo.labelFr}</div>
                  <div className="text-[11px] opacity-80">{emo.labelFf}</div>
                </div>
              </button>
            );
          })}
        </div>

        {galleryItemLimit !== null && ENRICHED_EMOTIONS.length > galleryItemLimit && (
          <PremiumLockedCard
            compact
            title={`+${ENRICHED_EMOTIONS.length - galleryItemLimit} autres états émotionnels illustrés en Accès Intégral`}
            description="Les cartes vitales d’urgence handicap restent 100 % gratuites à vie. Activez l’Accès Intégral Illimité (29,90 € / mois) pour débloquer toute la galerie d’émotions humaines."
          />
        )}

        {/* Selected Emotion Situation Cue & Intensity Scale */}
        <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
            <Emotion3DAfricanFace
              emotionId={selectedEmotion.id}
              alt={selectedEmotion.labelFr}
              className="w-24 h-24 rounded-xl border border-[#D4B059]/45 shrink-0"
              showAccentBar={false}
            />
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#072B20] dark:text-[#EED285]">
                {selectedEmotion.labelFr}{' '}
                <span className="text-xs font-normal opacity-80">({selectedEmotion.labelFf})</span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#B4C8BF] leading-relaxed">
                Contextes fréquents : {selectedEmotion.situationsFr}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Intensité de mon ressenti
              </span>
              <span className="text-xs font-bold text-[#072B20] dark:text-[#FAF5EA]">
                {intensity} / 5 ({intensityLabel})
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setIntensity(lvl);
                    onHaptic(10 + lvl * 4);
                  }}
                  className={`min-h-[44px] rounded-xl font-bold text-sm border transition-colors ${
                    intensity === lvl
                      ? 'bg-[#D4B059] text-[#06261C] border-[#072B20]'
                      : 'bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#FAF5EA] border-[#D4E3DC] dark:border-[#2C4D41]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* What disturbs me & What I need */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#223B32] p-4 space-y-3">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#072B20] dark:text-[#EED285]">
            Ce qui me dérange en ce moment
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EMOTION_TRIGGERS_FR.map((trig) => {
              const active = selectedTriggers.includes(trig.id);
              return (
                <button
                  key={trig.id}
                  type="button"
                  onClick={() => toggleItem(selectedTriggers, trig.id, setSelectedTriggers)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 text-left transition-colors ${
                    active
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#E6F2EC] border-[#E2D3B5] dark:border-[#244237]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      active ? 'bg-[#EED285] dark:bg-[#06261C]' : 'bg-[#B8923A]'
                    }`}
                  />
                  <span>{trig.labelFr}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#223B32] p-4 space-y-3">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#072B20] dark:text-[#EED285]">
            Ce dont j’ai besoin maintenant
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EMOTION_NEEDS_FR.map((need) => {
              const active = selectedNeeds.includes(need.id);
              return (
                <button
                  key={need.id}
                  type="button"
                  onClick={() => toggleItem(selectedNeeds, need.id, setSelectedNeeds)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 text-left transition-colors ${
                    active
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#E6F2EC] border-[#E2D3B5] dark:border-[#244237]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      active ? 'bg-[#EED285] dark:bg-[#06261C]' : 'bg-[#B8923A]'
                    }`}
                  />
                  <span>{need.labelFr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Shareable & Spoken Personal Message */}
      <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/50 p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
              Prénom d’un proche ou interlocuteur (optionnel)
            </span>
            <input
              type="text"
              value={trustedName}
              onChange={(e) => setTrustedName(e.target.value)}
              placeholder="Ex. : Aminata, Docteur, Maman…"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
              Précision personnelle (optionnel)
            </span>
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Ajouter quelques mots si vous le souhaitez…"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
            />
          </label>
        </div>

        <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/45 p-3.5 text-sm font-medium text-[#072B20] dark:text-[#FAF5EA] leading-relaxed">
          {fullMessage}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onHaptic(18);
              onSpeak(fullMessage);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[44px]"
          >
            <Volume2 className="w-4 h-4" />
            <span>Prononcer mon message</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenFullScreen({
                title: selectedEmotion.labelFr,
                message: fullMessage,
                tone: 'calm',
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/50 text-xs font-bold min-h-[44px]"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Afficher en grand</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#072B20] dark:text-[#6EE7B7] text-xs font-bold min-h-[44px]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copié' : 'Copier pour un proche'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
