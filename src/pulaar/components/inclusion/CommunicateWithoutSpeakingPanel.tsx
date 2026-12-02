// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useState } from 'react';
import { Volume2, Maximize2, ShieldCheck } from 'lucide-react';
import {
  IMMEDIATE_NONVERBAL_CARDS,
  BODY_SILHOUETTE_ZONES,
  BODY_SENSATIONS,
} from '../../data/inclusionToolsData';
import {
  ChapterHeroBanner,
  InclusionVisualPictogram,
  InteractiveBodySilhouetteSvg,
} from './InclusionVisualPictogram';

interface CommunicateWithoutSpeakingPanelProps {
  isFf: boolean;
  onSpeak: (text: string) => void;
  onHaptic: (pattern: number | number[]) => void;
  onOpenFullScreen: (card: { title: string; message: string; tone: 'calm' | 'alert' }) => void;
}

export const CommunicateWithoutSpeakingPanel: React.FC<CommunicateWithoutSpeakingPanelProps> = ({
  isFf,
  onSpeak,
  onHaptic,
  onOpenFullScreen,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('tete');
  const [selectedSensationId, setSelectedSensationId] = useState<string>('douleur');
  const [painIntensity, setPainIntensity] = useState<number>(3);
  const [autoOpenLarge, setAutoOpenLarge] = useState<boolean>(true);

  const selectedZone =
    BODY_SILHOUETTE_ZONES.find((z) => z.id === selectedZoneId) || BODY_SILHOUETTE_ZONES[0];
  const selectedSensation =
    BODY_SENSATIONS.find((s) => s.id === selectedSensationId) || BODY_SENSATIONS[0];

  const intensityLabel =
    painIntensity === 1
      ? 'légère'
      : painIntensity === 2
      ? 'modérée'
      : painIntensity === 3
      ? 'gênante'
      : painIntensity === 4
      ? 'forte'
      : 'très forte';

  const bodySpokenMessage = `Je ressens une ${selectedSensation.labelFr.toLowerCase()} ${intensityLabel} (${painIntensity} sur 5) ${selectedZone.spokenZoneFr}. Merci de m’aider ou de prendre un moment avec moi.`;

  const cardToneClasses = (tone: (typeof IMMEDIATE_NONVERBAL_CARDS)[number]['tone']) => {
    switch (tone) {
      case 'alert':
        return 'bg-[#FFF7ED] dark:bg-[#2A1812] border-[#D97706]/55 text-[#7C2D12] dark:text-[#FDE68A] hover:border-[#D97706]';
      case 'boundary':
        return 'bg-[#FEF2F2] dark:bg-[#291518] border-[#DC2626]/45 text-[#7F1D1D] dark:text-[#FECACA] hover:border-[#DC2626]';
      case 'sensory':
        return 'bg-[#FAF5EA] dark:bg-[#192822] border-[#D4B059]/65 text-[#072B20] dark:text-[#EED285] hover:border-[#D4B059]';
      case 'emotion':
        return 'bg-[#F3F8F5] dark:bg-[#112720] border-[#0D3B2E]/30 dark:border-[#2C4D41] text-[#072B20] dark:text-[#FAF5EA] hover:border-[#D4B059]';
      default:
        return 'bg-white dark:bg-[#10221C] border-[#E6DFD1] dark:border-[#223B32] text-[#072B20] dark:text-[#FAF5EA] hover:border-[#D4B059]';
    }
  };

  return (
    <div className="space-y-5">
      <ChapterHeroBanner
        imageKey="dialogue"
        eyebrow={isFf ? 'Jokkondirde tawa haalaani' : 'Communiquer sans parler'}
        title={isFf ? 'Kartal jaawngal e kollirgol muuseeki' : 'Cartes visuelles immédiates & silhouette du corps'}
        subtitle="Un seul geste pour exprimer une douleur, une limite, une surcharge ou un besoin urgent — prononcé à voix haute et affiché en très grand."
        imageAlt="Dialogue bienveillant et communication universelle dans l'univers Pulaar"
      />

      {/* 16 Immediate 1-tap Cards */}
      <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 dark:border-[#244237] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
              Exprimer l’essentiel en un geste
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
              Touchez une carte : Pulaagu la prononce doucement et peut l’afficher en plein écran pour votre interlocuteur.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAutoOpenLarge((v) => !v)}
            aria-pressed={autoOpenLarge}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold min-h-[42px] border transition-colors ${
              autoOpenLarge
                ? 'bg-[#072B20] text-[#EED285] border-[#D4B059]'
                : 'bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#E6F2EC] border-[#D4B059]/40'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{autoOpenLarge ? 'Affichage plein écran actif' : 'Voix seule (sans plein écran)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {IMMEDIATE_NONVERBAL_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                onHaptic(card.hapticPattern);
                onSpeak(card.spokenFr);
                if (autoOpenLarge) {
                  onOpenFullScreen({
                    title: card.labelFr,
                    message: card.spokenFr,
                    tone: card.tone === 'alert' || card.tone === 'boundary' ? 'alert' : 'calm',
                  });
                }
              }}
              className={`min-h-[118px] p-3.5 rounded-2xl border-2 text-left flex flex-col items-center justify-center text-center gap-2 transition-transform active:scale-[0.98] shadow-xs ${cardToneClasses(
                card.tone
              )}`}
            >
              <InclusionVisualPictogram visualKey={card.visualKey} className="w-11 h-11 shrink-0" />
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-bold leading-snug">{card.labelFr}</div>
                <div className="text-[11px] opacity-80">{card.labelFf}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Body Pain Silhouette */}
      <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 dark:border-[#244237] p-4 sm:p-5 space-y-4">
        <div className="space-y-1">
          <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
            Montrer où j’ai mal sur la silhouette
          </h4>
          <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
            Touchez une zone sur la silhouette ou dans la liste, choisissez la sensation et son intensité, puis montrez ou faites lire le message.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive SVG Silhouette */}
          <div className="lg:col-span-5 rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] p-4 flex flex-col items-center gap-3">
            <InteractiveBodySilhouetteSvg
              selectedZoneId={selectedZoneId}
              onSelectZone={(id) => {
                setSelectedZoneId(id);
                onHaptic(18);
              }}
            />
            <div className="text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Zone sélectionnée
              </div>
              <div className="text-base font-bold text-[#072B20] dark:text-[#FAF5EA]">
                {selectedZone.labelFr}{' '}
                <span className="text-xs font-normal opacity-80">({selectedZone.labelFf})</span>
              </div>
            </div>
          </div>

          {/* Zone buttons + Sensation + Intensity + Speak/Show */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Ou choisir directement la zone
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BODY_SILHOUETTE_ZONES.map((zone) => {
                  const active = zone.id === selectedZoneId;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        setSelectedZoneId(zone.id);
                        onHaptic(14);
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors text-left ${
                        active
                          ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                          : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#E6F2EC] border-[#E2D3B5] dark:border-[#244237]'
                      }`}
                    >
                      {zone.labelFr}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Type de sensation
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BODY_SENSATIONS.map((sens) => {
                  const active = sens.id === selectedSensationId;
                  return (
                    <button
                      key={sens.id}
                      type="button"
                      onClick={() => {
                        setSelectedSensationId(sens.id);
                        onHaptic(14);
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-colors ${
                        active
                          ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                          : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#E6F2EC] border-[#E2D3B5] dark:border-[#244237]'
                      }`}
                    >
                      <span aria-hidden="true">{sens.symbol}</span>
                      <span>{sens.labelFr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                  Intensité ressentie
                </span>
                <span className="text-xs font-bold text-[#072B20] dark:text-[#FAF5EA]">
                  {painIntensity} / 5 — {intensityLabel}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setPainIntensity(lvl);
                      onHaptic(12 * lvl);
                    }}
                    className={`min-h-[46px] rounded-xl font-bold text-sm border transition-colors ${
                      painIntensity === lvl
                        ? 'bg-[#D4B059] text-[#06261C] border-[#072B20] shadow-xs'
                        : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Ready-to-speak & Full-screen message */}
            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#142620] border border-[#D4B059]/50 p-4 space-y-3">
              <p className="text-sm font-semibold text-[#072B20] dark:text-[#FAF5EA] leading-relaxed">
                « {bodySpokenMessage} »
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onHaptic(20);
                    onSpeak(bodySpokenMessage);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[44px]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Prononcer à voix haute</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenFullScreen({
                      title: `${selectedSensation.labelFr} — ${selectedZone.labelFr}`,
                      message: bodySpokenMessage,
                      tone: 'alert',
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/60 text-xs font-bold min-h-[44px]"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>Montrer en grand à un proche ou soignant</span>
                </button>
              </div>
              <p className="text-[11px] text-[#53635C] dark:text-[#A4B8AF] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#0D3B2E] dark:text-[#EED285]" />
                <span>Outil d’aide à l’expression : ne remplace jamais un avis ou un examen médical.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
