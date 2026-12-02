// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Wind,
  Eye,
  Ear,
  Sparkles,
  BookOpen,
  Vibrate,
  Square,
  Info,
  Send,
} from 'lucide-react';
import {
  AUDIO_DESCRIBED_LANDSCAPES,
  REASSURING_VISUAL_STORIES,
  REAL_WORLD_SENSORY_ACTIVITIES,
} from '../../data/inclusionToolsData';
import {
  ChapterHeroBanner,
  INCLUSION_LANDSCAPE_IMAGES,
} from './InclusionVisualPictogram';

interface CalmingAndSensoryPanelProps {
  isFf: boolean;
  silentMode: boolean;
  reducedMotion: boolean;
  activeAmbient: string | null;
  onSpeak: (text: string) => void;
  onHaptic: (pattern: number | number[]) => void;
  onToggleAmbient: (id: string, freqHz: number) => void;
  onStopAll: () => void;
  onOpenFullScreen: (card: { title: string; message: string; tone: 'calm' | 'alert' }) => void;
}

interface RippleCircle {
  id: number;
  x: number;
  y: number;
}

type SpeechRecognitionCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export const CalmingAndSensoryPanel: React.FC<CalmingAndSensoryPanelProps> = ({
  isFf,
  silentMode,
  reducedMotion,
  activeAmbient,
  onSpeak,
  onHaptic,
  onToggleAmbient,
  onStopAll,
  onOpenFullScreen,
}) => {
  const [subMode, setSubMode] = useState<'calme' | 'sourds' | 'aveugles' | 'histoires'>('calme');

  // --- Calm Breathing (opt-in only, never forced) ---
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inspirer' | 'retenir' | 'expirer'>('inspirer');
  const [breathSeconds, setBreathSeconds] = useState(4);

  useEffect(() => {
    if (!breathingActive) return;
    const phases: Array<{ phase: 'inspirer' | 'retenir' | 'expirer'; dur: number }> = [
      { phase: 'inspirer', dur: 4 },
      { phase: 'retenir', dur: 4 },
      { phase: 'expirer', dur: 6 },
    ];
    let pIdx = 0;
    let remaining = phases[0].dur;
    setBreathPhase(phases[0].phase);
    setBreathSeconds(remaining);

    const timer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        pIdx = (pIdx + 1) % phases.length;
        remaining = phases[pIdx].dur;
        setBreathPhase(phases[pIdx].phase);
      }
      setBreathSeconds(remaining);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [breathingActive]);

  // --- Calming Tactile Ripple Pad ---
  const [ripples, setRipples] = useState<RippleCircle[]>([]);
  const handleRippleTouch = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const id = Date.now() + Math.floor(Math.random() * 1000);
    onHaptic(12);
    setRipples((prev) => [...prev.slice(-6), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1500);
  };

  // --- Deaf / Hard-of-Hearing Live Speech-to-Text & Visual Conversation ---
  const [sttSupported] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });
  const [sttListening, setSttListening] = useState(false);
  const [sttLines, setSttLines] = useState<string[]>([]);
  const [sttInterim, setSttInterim] = useState('');
  const [sttError, setSttError] = useState('');
  const [visualAlertFlash, setVisualAlertFlash] = useState(false);
  const [interlocutorDraft, setInterlocutorDraft] = useState('');
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  const triggerVisualAlert = () => {
    onHaptic([25, 45, 25]);
    if (!reducedMotion) {
      setVisualAlertFlash(true);
      window.setTimeout(() => setVisualAlertFlash(false), 650);
    }
  };

  const toggleSpeechToText = () => {
    if (sttListening) {
      recognitionRef.current?.stop();
      setSttListening(false);
      return;
    }
    setSttError('');
    try {
      const w = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!Ctor) {
        setSttError('La dictée vocale directe n’est pas disponible sur ce navigateur. Utilisez la zone écrite ci-dessous.');
        return;
      }
      const rec = new Ctor();
      rec.lang = 'fr-FR';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let interim = '';
        const finals: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const res = event.results[i];
          const text = res[0]?.transcript?.trim() || '';
          if (!text) continue;
          if (res.isFinal) {
            finals.push(text);
          } else {
            interim += `${text} `;
          }
        }
        setSttInterim(interim.trim());
        if (finals.length > 0) {
          setSttLines((prev) => {
            const last = finals[finals.length - 1];
            if (prev[0] === last) return prev;
            triggerVisualAlert();
            return [last, ...prev].slice(0, 12);
          });
        }
      };
      rec.onerror = () => {
        setSttError('Micro non autorisé ou indisponible. Vous pouvez écrire directement ci-dessous.');
        setSttListening(false);
      };
      rec.onend = () => {
        setSttListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setSttListening(true);
    } catch {
      setSttError('Impossible de démarrer la transcription sur cet appareil.');
      setSttListening(false);
    }
  };

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup
      }
    };
  }, []);

  // --- Audio-Described Virtual Landscapes (Blind & Low-Vision + Calming) ---
  const [selectedLandscapeId, setSelectedLandscapeId] = useState(AUDIO_DESCRIBED_LANDSCAPES[0].id);
  const activeLandscape =
    AUDIO_DESCRIBED_LANDSCAPES.find((l) => l.id === selectedLandscapeId) ||
    AUDIO_DESCRIBED_LANDSCAPES[0];

  // --- Reassuring Visual Stories ---
  const [selectedStoryId, setSelectedStoryId] = useState(REASSURING_VISUAL_STORIES[0].id);
  const activeStory =
    REASSURING_VISUAL_STORIES.find((s) => s.id === selectedStoryId) ||
    REASSURING_VISUAL_STORIES[0];

  return (
    <div className="space-y-5">
      <ChapterHeroBanner
        imageKey="oasis"
        eyebrow={isFf ? 'Deeƴre, yiytude e heɗaade' : 'Apaisement, Vue, Ouïe & Toucher'}
        title={isFf ? 'Nokku deeƴre e ballal hakkilantaagal' : 'Communiquer par l’image, la voix, le son et le toucher'}
        subtitle="Espace doux et sans contrainte : respiration visuelle, transcription en direct pour les personnes sourdes, paysages audiodécrits pour les personnes aveugles et histoires rassurantes."
        imageAlt="Oasis lumineuse entourée de palmiers au coucher du soleil"
      />

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'calme' as const, label: 'Apaisement & Respiration', icon: <Wind className="w-4 h-4" /> },
          { id: 'sourds' as const, label: 'Sourds & Malentendants (Visuel)', icon: <Ear className="w-4 h-4" /> },
          { id: 'aveugles' as const, label: 'Aveugles & Malvoyants (Audio & Tactile)', icon: <Eye className="w-4 h-4" /> },
          { id: 'histoires' as const, label: 'Histoires rassurantes en images', icon: <BookOpen className="w-4 h-4" /> },
        ].map((item) => {
          const active = subMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSubMode(item.id);
                onHaptic(10);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold min-h-[44px] border transition-colors ${
                active
                  ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                  : 'bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#E6F2EC] border-[#E6DFD1] dark:border-[#244237]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= APAISEMENT & RESPIRATION ================= */}
      {subMode === 'calme' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Calm Breathing Circle */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 flex flex-col items-center text-center gap-4">
            <div className="space-y-1">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Respiration visuelle apaisante
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Rythme doux et facultatif : vous pouvez l’arrêter à tout instant.
              </p>
            </div>

            <div className="relative w-44 h-44 flex items-center justify-center my-1">
              <div
                className={`absolute inset-0 rounded-full border-2 border-[#D4B059]/50 bg-[#0D3B2E]/15 dark:bg-[#D4B059]/15 ${
                  reducedMotion ? '' : 'transition-transform duration-1000 ease-in-out'
                }`}
                style={{
                  transform: !breathingActive
                    ? 'scale(0.82)'
                    : breathPhase === 'inspirer'
                    ? 'scale(1.06)'
                    : breathPhase === 'retenir'
                    ? 'scale(1.06)'
                    : 'scale(0.74)',
                }}
              />
              <div className="relative z-10 flex flex-col items-center justify-center">
                <span className="font-display text-lg font-bold text-[#072B20] dark:text-[#FAF5EA]">
                  {!breathingActive
                    ? 'Prêt'
                    : breathPhase === 'inspirer'
                    ? 'Inspirez doucement'
                    : breathPhase === 'retenir'
                    ? 'Pause calme'
                    : 'Expirez lentement'}
                </span>
                {breathingActive && (
                  <span className="text-xs font-semibold text-[#9A7426] dark:text-[#EED285] mt-1">
                    {breathSeconds} s
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onHaptic(14);
                  setBreathingActive((v) => !v);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[44px]"
              >
                <Wind className="w-4 h-4" />
                <span>{breathingActive ? 'Arrêter le guide' : 'Démarrer le souffle calme'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBreathingActive(false);
                  onStopAll();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#FAF5EA] border border-[#D4B059]/45 text-xs font-semibold min-h-[44px]"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Silence total</span>
              </button>
            </div>
          </div>

          {/* Calming Tactile Water-Ripple Canvas */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 flex flex-col gap-3">
            <div className="space-y-1">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Surface tactile apaisante
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Touchez librement cet espace d’eau calme pour créer des ondes dorées douces, sans flash et sans bruit.
              </p>
            </div>

            <div
              role="button"
              tabIndex={0}
              aria-label="Zone tactile d’ondes calmes : touchez ou appuyez sur Entrée pour créer une onde douce"
              onClick={handleRippleTouch}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  const id = Date.now();
                  onHaptic(12);
                  setRipples((prev) => [...prev.slice(-6), { id, x: 50, y: 50 }]);
                  window.setTimeout(() => {
                    setRipples((prev) => prev.filter((r) => r.id !== id));
                  }, 1500);
                }
              }}
              className="relative flex-1 min-h-[210px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#06261C] via-[#0D3B2E] to-[#134B3A] border border-[#D4B059]/50 cursor-pointer flex items-center justify-center select-none"
            >
              <span className="text-xs font-medium text-[#EED285]/80 pointer-events-none px-4 text-center">
                Touchez doucement ici pour faire apparaître une onde lumineuse
              </span>
              {ripples.map((r) => (
                <span
                  key={r.id}
                  aria-hidden="true"
                  style={{ left: `${r.x}%`, top: `${r.y}%` }}
                  className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border-2 border-[#EED285]/70 bg-[#D4B059]/15 ${
                    reducedMotion ? '' : 'animate-ping'
                  }`}
                />
              ))}
            </div>

            {/* Optional Soft Ambient Nature Tones (strictly opt-in, low gain) */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#072B20] dark:text-[#EED285]">
                  Ambiances sonores douces (optionnelles)
                </span>
                {silentMode && (
                  <span className="text-[11px] text-[#9A7426] dark:text-[#EED285]">
                    Mode silence actif
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {AUDIO_DESCRIBED_LANDSCAPES.slice(0, 3).map((l) => {
                  const playing = activeAmbient === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      disabled={silentMode}
                      onClick={() => onToggleAmbient(l.id, l.ambientFreqHz)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold min-h-[42px] border disabled:opacity-45 ${
                        playing
                          ? 'bg-[#072B20] text-[#EED285] border-[#D4B059]'
                          : 'bg-[#FAF5EA] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237]'
                      }`}
                    >
                      {playing ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{l.titleFr}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SOURDS & MALENTENDANTS (VISUEL) ================= */}
      {subMode === 'sourds' && (
        <div className="space-y-4">
          <div
            className={`rounded-2xl bg-white dark:bg-[#0E201A] border-2 p-4 sm:p-5 space-y-4 transition-colors ${
              visualAlertFlash
                ? 'border-[#D4B059] bg-[#FAF5EA] dark:bg-[#193228]'
                : 'border-[#D4B059]/45 dark:border-[#244237]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                  Transcription de la parole en texte & dialogue visuel
                </h4>
                <p className="text-xs text-[#475569] dark:text-[#A4B8AF] max-w-2xl">
                  Pour comprendre une personne entendante sans avoir besoin d’entendre : activez le micro pour afficher ses paroles en grand, ou laissez-la écrire directement ici.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={toggleSpeechToText}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold min-h-[44px] ${
                    sttListening
                      ? 'bg-[#991B1B] text-white'
                      : 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C]'
                  }`}
                >
                  {sttListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {sttListening
                      ? 'Arrêter la transcription'
                      : sttSupported
                      ? 'Transcrire la parole en direct'
                      : 'Dictée non supportée ici'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={triggerVisualAlert}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/50 text-xs font-semibold min-h-[44px]"
                >
                  <Vibrate className="w-4 h-4" />
                  <span>Tester l’alerte visuelle & vibrante</span>
                </button>
              </div>
            </div>

            {sttError && (
              <div className="rounded-xl bg-[#FFF7ED] dark:bg-[#2A1812] border border-[#D97706]/40 p-3 text-xs text-[#7C2D12] dark:text-[#FDE68A]">
                {sttError}
              </div>
            )}

            {/* Live Transcript Display */}
            <div
              role="region"
              aria-live="polite"
              aria-label="Paroles transcrites en texte"
              className="rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] p-4 min-h-[120px] space-y-2.5"
            >
              {sttInterim && (
                <p className="text-base sm:text-lg font-bold text-[#9A7426] dark:text-[#EED285] italic">
                  {sttInterim}…
                </p>
              )}
              {sttLines.length === 0 && !sttInterim && (
                <p className="text-xs sm:text-sm text-[#53635C] dark:text-[#A4B8AF]">
                  Les phrases parlées ou saisies par votre interlocuteur s’afficheront ici en caractères très lisibles.
                </p>
              )}
              {sttLines.map((line, idx) => (
                <div
                  key={`${idx}-${line.slice(0, 12)}`}
                  className="p-3 rounded-xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/35 flex items-center justify-between gap-2"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#072B20] dark:text-[#FAF5EA]">
                    {line}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenFullScreen({
                        title: 'Message affiché en grand',
                        message: line,
                        tone: 'calm',
                      })
                    }
                    className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] text-xs font-bold"
                  >
                    Agrandir
                  </button>
                </div>
              ))}
            </div>

            {/* Manual Interlocutor Input (works offline & on every browser) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!interlocutorDraft.trim()) return;
                setSttLines((prev) => [interlocutorDraft.trim(), ...prev].slice(0, 12));
                setInterlocutorDraft('');
                triggerVisualAlert();
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={interlocutorDraft}
                onChange={(e) => setInterlocutorDraft(e.target.value)}
                placeholder="Votre interlocuteur peut aussi écrire sa phrase ici pour vous répondre…"
                className="flex-1 min-h-[46px] px-3.5 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-sm text-[#072B20] dark:text-[#FAF5EA]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[46px]"
              >
                <Send className="w-4 h-4" />
                <span>Afficher en grand</span>
              </button>
            </form>
          </div>

          {/* Honest Sign Language Charter */}
          <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#9A7426] dark:text-[#EED285] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-[#334155] dark:text-[#C8DBD2] leading-relaxed">
              <p className="font-bold text-[#072B20] dark:text-[#EED285]">
                Langues des signes authentiques (LSF, ASL, LSF-Afrique, ISL)
              </p>
              <p>
                Par respect pour les communautés sourdes, Pulaagu n’invente jamais de signes automatiques par ordinateur. Les vidéos authentiques en langues des signes seront intégrées progressivement uniquement lorsqu’elles auront été enregistrées et validées par des signeurs natifs et des interprètes diplômés. En attendant, tous nos contenus sonores disposent de sous-titres visuels complets.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= AVEUGLES & MALVOYANTS (AUDIO & TACTILE) ================= */}
      {subMode === 'aveugles' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Voyages sonores & paysages audiodécrits
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Choisissez un paysage : écoutez sa description vocale détaillée, ressentez son atmosphère douce et explorez-le sans avoir besoin de voir l’écran.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {AUDIO_DESCRIBED_LANDSCAPES.map((land) => {
                const active = land.id === activeLandscape.id;
                return (
                  <button
                    key={land.id}
                    type="button"
                    onClick={() => {
                      setSelectedLandscapeId(land.id);
                      onHaptic(14);
                    }}
                    className={`min-h-[54px] px-3 py-2 rounded-xl text-xs font-bold border text-left transition-colors ${
                      active
                        ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                        : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237]'
                    }`}
                  >
                    <div className="leading-snug">{land.titleFr}</div>
                    <div className="text-[10px] opacity-80">{land.regionFr}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Landscape Card */}
            <div className="rounded-2xl overflow-hidden border border-[#D4B059]/45 bg-[#FAF7F0] dark:bg-[#142620]">
              <div className="relative h-48 sm:h-60">
                <img
                  src={INCLUSION_LANDSCAPE_IMAGES[activeLandscape.imageKey]}
                  alt={`${activeLandscape.titleFr} — ${activeLandscape.regionFr}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06261C]/90 via-[#06261C]/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-[#FAF5EA]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#EED285]">
                    {activeLandscape.regionFr} — {activeLandscape.titleFf}
                  </p>
                  <h5 className="font-display text-lg sm:text-xl font-bold">
                    {activeLandscape.titleFr}
                  </h5>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-3">
                <p className="text-sm text-[#072B20] dark:text-[#FAF5EA] leading-relaxed">
                  {activeLandscape.audioDescriptionFr}
                </p>

                <div className="flex flex-wrap gap-2">
                  {activeLandscape.sensoryCuesFr.map((cue) => (
                    <span
                      key={cue}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/40 text-xs font-semibold text-[#072B20] dark:text-[#EED285]"
                    >
                      {cue}
                    </span>
                  ))}
                </div>

                <p className="text-[11px] text-[#53635C] dark:text-[#A4B8AF]">
                  Sous-titre sonore : {activeLandscape.ambientCaptionFr}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onHaptic(18);
                      onSpeak(`${activeLandscape.titleFr}. ${activeLandscape.audioDescriptionFr}`);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[46px]"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Écouter l’audiodescription</span>
                  </button>
                  <button
                    type="button"
                    disabled={silentMode}
                    onClick={() => onToggleAmbient(activeLandscape.id, activeLandscape.ambientFreqHz)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/50 text-xs font-bold min-h-[46px] disabled:opacity-45"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {activeAmbient === activeLandscape.id
                        ? 'Couper l’ambiance douce'
                        : 'Ambiance sonore douce'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Real-World Tactile & Sensory Prompts */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 sm:p-5 space-y-3">
            <h4 className="font-display text-base font-bold text-[#072B20] dark:text-[#EED285]">
              Éveil des sens dans la vie réelle (toucher, odorat, goût, équilibre)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {REAL_WORLD_SENSORY_ACTIVITIES.map((act) => (
                <div
                  key={act.id}
                  className="p-3.5 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="text-xs sm:text-sm font-bold text-[#072B20] dark:text-[#EED285]">
                      {act.titleFr}
                    </h5>
                    <button
                      type="button"
                      onClick={() => onSpeak(`${act.titleFr}. ${act.summaryFr}`)}
                      aria-label={`Écouter ${act.titleFr}`}
                      className="p-2 rounded-lg bg-white dark:bg-[#0E201A] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/40 shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#334155] dark:text-[#C8DBD2] leading-relaxed">
                    {act.summaryFr}
                  </p>
                  <p className="text-[11px] text-[#7C2D12] dark:text-[#FDE68A]">
                    Précaution : {act.cautionFr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= HISTOIRES RASSURANTES EN IMAGES ================= */}
      {subMode === 'histoires' && (
        <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {REASSURING_VISUAL_STORIES.map((story) => {
              const active = story.id === activeStory.id;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => {
                    setSelectedStoryId(story.id);
                    onHaptic(12);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                      : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237]'
                  }`}
                >
                  {story.titleFr}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                {activeStory.titleFr}
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">{activeStory.subtitleFr}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onSpeak(
                  `${activeStory.titleFr}. ${activeStory.panels.map((p) => p.spokenFr).join(' ')}`
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[42px]"
            >
              <Volume2 className="w-4 h-4" />
              <span>Écouter toute l’histoire</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {activeStory.panels.map((panel, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onHaptic(14);
                  onSpeak(panel.spokenFr);
                }}
                className="p-4 rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4B059]/45 hover:border-[#D4B059] text-left flex flex-col items-center text-center gap-3 min-h-[168px] transition-transform active:scale-[0.99]"
              >
                <span className="text-4xl" aria-hidden="true">
                  {panel.symbol}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#072B20] dark:text-[#FAF5EA] leading-relaxed">
                  {panel.captionFr}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-bold text-[#9A7426] dark:text-[#EED285]">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Écouter</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
