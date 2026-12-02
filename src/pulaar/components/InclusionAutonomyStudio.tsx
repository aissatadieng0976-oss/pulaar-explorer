import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Camera,
  Check,
  Compass,
  Copy,
  Download,
  FileText,
  Flag,
  Hand,
  Heart,
  Maximize2,
  MessageSquare,
  Plus,
  Puzzle,
  Send,
  Shield,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  AAC_CATEGORIES,
  AAC_PICTOGRAMS,
  AAC_QUICK_REPLIES,
  EMPTY_COMMUNICATION_PASSPORT,
  PASSPORT_FIELDS,
  type AacPictogram,
  type CommunicationPassportData,
} from '../data/inclusionToolsData';
import { useTheme } from '../context/ThemeContext';
import { useVoiceProfile } from '../context/VoiceProfileContext';
import { speakWithGeminiCharon, stopGlobalCharonAudio } from '../lib/charonTtsClient';
import type { AiReportReason, UILanguage } from '../types/pulaar';
import { ChapterHeroBanner } from './inclusion/InclusionVisualPictogram';
import { CommunicateWithoutSpeakingPanel } from './inclusion/CommunicateWithoutSpeakingPanel';
import { EmotionsUniversePanel } from './inclusion/EmotionsUniversePanel';
import { CalmingAndSensoryPanel } from './inclusion/CalmingAndSensoryPanel';
import { IllustratedRoutinesPanel } from './inclusion/IllustratedRoutinesPanel';
import { SensoryGamesPanel } from './inclusion/SensoryGamesPanel';

interface InclusionAutonomyStudioProps {
  uiLanguage: UILanguage;
  onSendTextToChat?: (text: string) => void;
}

type StudioTabId =
  | 'nonverbal'
  | 'voice_aac'
  | 'emotions'
  | 'calm_sensory'
  | 'autonomy'
  | 'games'
  | 'passport';

interface CustomPhrase {
  id: string;
  text: string;
}

interface PersonalPhotoCard {
  id: string;
  label: string;
  spokenFr: string;
  dataUrl: string;
}

interface RoutineStep {
  id: string;
  time: string;
  label: string;
  done: boolean;
}

const STORAGE_CUSTOM_PHRASES = 'pulaar_aac_custom_phrases_v1';
const STORAGE_PERSONAL_PHOTOS = 'pulaar_aac_personal_photos_v1';
const STORAGE_ROUTINE = 'pulaar_visual_routine_v1';
const STORAGE_PASSPORT = 'pulaar_communication_passport_v1';

const DEFAULT_ROUTINE: RoutineStep[] = [
  { id: 'r1', time: 'Matin', label: 'Prendre un moment calme et boire un verre d’eau', done: false },
  { id: 'r2', time: 'Milieu de journée', label: 'Pause sans écran et repas à mon rythme', done: false },
  { id: 'r3', time: 'Après-midi', label: 'Activité au choix (lecture, échange ou promenade)', done: false },
  { id: 'r4', time: 'Soir', label: 'Réduire les lumières et préparer le repos', done: false },
];

async function compressImageToDataUrl(file: File, maxSize = 280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image invalide.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Traitement image indisponible.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const InclusionAutonomyStudio: React.FC<InclusionAutonomyStudioProps> = ({
  uiLanguage,
  onSendTextToChat,
}) => {
  const { hapticsEnabled, reducedMotion } = useTheme();
  const { speechRate, speechVolume, preferredFrenchVoiceUri, voicePreset } = useVoiceProfile();
  const isFf = uiLanguage === 'ff';

  const [activeTab, setActiveTab] = useState<StudioTabId>('nonverbal');
  const [silentMode, setSilentMode] = useState(false);
  const [activeAmbient, setActiveAmbient] = useState<string | null>(null);
  const [fullScreenCard, setFullScreenCard] = useState<{
    title: string;
    message: string;
    tone: 'calm' | 'alert';
  } | null>(null);

  // Audio refs (safe low-volume oscillator with instant stop)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientOscRef = useRef<{ osc: OscillatorNode; gain: GainNode } | null>(null);

  const triggerHaptic = useCallback(
    (pattern: number | number[] = 14) => {
      if (!hapticsEnabled || typeof navigator === 'undefined') return;
      try {
        if (typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Ignore unsupported vibration
      }
    },
    [hapticsEnabled]
  );

  const stopAmbientSound = useCallback(() => {
    try {
      if (ambientOscRef.current) {
        const { osc, gain } = ambientOscRef.current;
        const ctx = audioCtxRef.current;
        if (ctx) {
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
          osc.stop(ctx.currentTime + 0.25);
        } else {
          osc.stop();
        }
        ambientOscRef.current = null;
      }
    } catch {
      ambientOscRef.current = null;
    }
    setActiveAmbient(null);
  }, []);

  const stopAllStimulations = useCallback(() => {
    stopAmbientSound();
    stopGlobalCharonAudio();
  }, [stopAmbientSound]);

  useEffect(() => {
    return () => {
      stopAllStimulations();
      try {
        audioCtxRef.current?.close();
      } catch {
        // Ignore
      }
    };
  }, [stopAllStimulations]);

  const speakNaturalText = useCallback(
    (rawText: string) => {
      if (silentMode || !rawText.trim() || typeof window === 'undefined') return;
      void speakWithGeminiCharon(rawText, {
        textLanguage: 'fr',
        alwaysFreeContext: 'accessibility',
        rate: speechRate,
        volume: speechVolume,
      });
    },
    [silentMode, speechRate, speechVolume]
  );

  const playGentleTone = useCallback(
    (freq: number, durationSec = 0.65) => {
      if (silentMode || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => undefined);
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        const safePeak = Math.min(0.1, 0.08 * speechVolume);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(safePeak, ctx.currentTime + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + durationSec + 0.04);
      } catch {
        // Ignore audio errors
      }
    },
    [silentMode, speechVolume]
  );

  const toggleGentleAmbient = useCallback(
    (id: string, freq: number) => {
      if (silentMode) return;
      if (activeAmbient === id) {
        stopAmbientSound();
        return;
      }
      stopAmbientSound();
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') ctx.resume().catch(() => undefined);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(
          Math.min(0.045, 0.04 * speechVolume),
          ctx.currentTime + 0.8
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        ambientOscRef.current = { osc, gain };
        setActiveAmbient(id);
      } catch {
        setActiveAmbient(null);
      }
    },
    [activeAmbient, silentMode, speechVolume, stopAmbientSound]
  );

  // ==================== AAC / CAA + PERSONAL PHOTO BOARD ====================
  const [aacCategory, setAacCategory] = useState<AacPictogram['category']>('besoins');
  const [sentenceTokens, setSentenceTokens] = useState<string[]>([]);
  const [typedPhrase, setTypedPhrase] = useState('');
  const [customPhrases, setCustomPhrases] = useState<CustomPhrase[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_PHRASES);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [personalPhotos, setPersonalPhotos] = useState<PersonalPhotoCard[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PERSONAL_PHOTOS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [photoLabelDraft, setPhotoLabelDraft] = useState('');
  const [photoStatusMsg, setPhotoStatusMsg] = useState('');
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [copiedKey, setCopiedKey] = useState('');
  const [switchScanActive, setSwitchScanActive] = useState(false);
  const [switchScanIndex, setSwitchScanIndex] = useState(0);

  const visiblePictograms = useMemo(
    () => AAC_PICTOGRAMS.filter((p) => p.category === aacCategory),
    [aacCategory]
  );

  useEffect(() => {
    if (!switchScanActive || activeTab !== 'voice_aac' || visiblePictograms.length === 0) return;
    const timer = window.setInterval(() => {
      setSwitchScanIndex((prev) => (prev + 1) % visiblePictograms.length);
    }, 2100);
    return () => window.clearInterval(timer);
  }, [switchScanActive, activeTab, visiblePictograms.length]);

  const handleSelectPictogram = useCallback(
    (item: AacPictogram) => {
      triggerHaptic(18);
      setSentenceTokens((prev) => [...prev, item.spokenFr]);
      speakNaturalText(item.spokenFr);
    },
    [speakNaturalText, triggerHaptic]
  );

  useEffect(() => {
    if (!switchScanActive || activeTab !== 'voice_aac') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase();
        if (activeTag === 'input' || activeTag === 'textarea') return;
        e.preventDefault();
        const item = visiblePictograms[switchScanIndex];
        if (item) handleSelectPictogram(item);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [switchScanActive, activeTab, visiblePictograms, switchScanIndex, handleSelectPictogram]);

  const composedSentence = useMemo(() => {
    const parts = [...sentenceTokens];
    if (typedPhrase.trim()) parts.push(typedPhrase.trim());
    return parts.join(' ');
  }, [sentenceTokens, typedPhrase]);

  const saveCustomPhrase = () => {
    const text = composedSentence.trim();
    if (!text) return;
    const next: CustomPhrase[] = [
      { id: `cp-${Date.now()}`, text },
      ...customPhrases.filter((p) => p.text !== text),
    ].slice(0, 20);
    setCustomPhrases(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_PHRASES, JSON.stringify(next));
    } catch {
      // Ignore quota
    }
  };

  const deleteCustomPhrase = (id: string) => {
    const next = customPhrases.filter((p) => p.id !== id);
    setCustomPhrases(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_PHRASES, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleUploadPersonalPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoStatusMsg('Veuillez choisir un fichier image (JPG, PNG, WebP).');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, 280);
      const label =
        photoLabelDraft.trim() ||
        file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 32) ||
        'Mon image';
      const card: PersonalPhotoCard = {
        id: `photo-${Date.now()}`,
        label,
        spokenFr: label,
        dataUrl,
      };
      const next = [card, ...personalPhotos].slice(0, 16);
      setPersonalPhotos(next);
      setPhotoLabelDraft('');
      localStorage.setItem(STORAGE_PERSONAL_PHOTOS, JSON.stringify(next));
      setPhotoStatusMsg('Photo ajoutée sur votre appareil (100 % privée).');
      window.setTimeout(() => setPhotoStatusMsg(''), 3000);
    } catch {
      setPhotoStatusMsg('Impossible d’enregistrer cette image localement.');
    }
  };

  const deletePersonalPhoto = (id: string) => {
    const next = personalPhotos.filter((p) => p.id !== id);
    setPersonalPhotos(next);
    try {
      localStorage.setItem(STORAGE_PERSONAL_PHOTOS, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const copyTextSafely = async (text: string, key: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Ignore
    }
  };

  // ==================== PERSONAL ROUTINE ====================
  const [routineSteps, setRoutineSteps] = useState<RoutineStep[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ROUTINE);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ROUTINE;
    } catch {
      return DEFAULT_ROUTINE;
    }
  });

  const persistRoutine = (next: RoutineStep[]) => {
    setRoutineSteps(next);
    try {
      localStorage.setItem(STORAGE_ROUTINE, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  // ==================== COMMUNICATION PASSPORT ====================
  const [passport, setPassport] = useState<CommunicationPassportData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PASSPORT);
      if (!raw) return EMPTY_COMMUNICATION_PASSPORT;
      return { ...EMPTY_COMMUNICATION_PASSPORT, ...JSON.parse(raw) };
    } catch {
      return EMPTY_COMMUNICATION_PASSPORT;
    }
  });
  const [passportPreviewOpen, setPassportPreviewOpen] = useState(false);
  const [passportSavedNotice, setPassportSavedNotice] = useState('');

  const savePassportLocal = () => {
    const updated: CommunicationPassportData = {
      ...passport,
      updatedAt: new Date().toLocaleString('fr-FR'),
    };
    setPassport(updated);
    try {
      localStorage.setItem(STORAGE_PASSPORT, JSON.stringify(updated));
      setPassportSavedNotice('Enregistré localement sur votre appareil (privé).');
      window.setTimeout(() => setPassportSavedNotice(''), 2500);
    } catch {
      setPassportSavedNotice('Enregistrement local impossible sur ce navigateur.');
    }
  };

  const buildPassportPlainText = () => {
    const lines = ['=== MON PASSEPORT DE COMMUNICATION — Pulaagu ==='];
    for (const f of PASSPORT_FIELDS) {
      const val = passport[f.key].trim();
      if (val) {
        lines.push(`\n${f.labelFr} :\n${val}`);
      }
    }
    return lines.join('\n');
  };

  const downloadPassportFile = () => {
    const blob = new Blob([buildPassportPlainText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mon-passeport-communication-pulaar.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ==================== ACCESSIBLE CONTENT REPORT MODAL ====================
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<AiReportReason>('inappropriate');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportResult, setReportResult] = useState<string>('');

  const handleSubmitAccessibleReport = async () => {
    if (!reportDetails.trim()) return;
    setReportSubmitting(true);
    setReportResult('');
    try {
      const resp = await fetch('/api/ai/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({
          messageId: `accessibility_report_${Date.now()}`,
          reason: reportReason,
          messageExcerpt: reportDetails.trim().slice(0, 1500),
          promptExcerpt: 'Signalement depuis l’espace Accessibilité & Inclusion Pulaagu',
          details: reportDetails.trim().slice(0, 600),
          variantId: 'fuuta_tooro',
          uiLanguage,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Envoi impossible.');
      setReportResult(
        `Signalement transmis avec succès (référence ${data.reportId}). Merci de contribuer à la sécurité de Pulaagu.`
      );
      setReportDetails('');
    } catch (err) {
      setReportResult(
        err instanceof Error ? err.message : 'Erreur lors de l’envoi du signalement.'
      );
    } finally {
      setReportSubmitting(false);
    }
  };

  const tabs: Array<{ id: StudioTabId; labelFr: string; labelFf: string; icon: React.ReactNode }> = [
    {
      id: 'nonverbal',
      labelFr: 'Communiquer sans parler',
      labelFf: 'Jokkondirde tawa haalaani',
      icon: <Hand className="w-4 h-4" />,
    },
    {
      id: 'voice_aac',
      labelFr: 'Ma voix & Images (CAA)',
      labelFf: 'Daande am & Nate',
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      id: 'emotions',
      labelFr: 'Mes émotions',
      labelFf: 'Ɓernde am',
      icon: <Heart className="w-4 h-4" />,
    },
    {
      id: 'calm_sensory',
      labelFr: 'Apaisement, Sourds & Aveugles',
      labelFf: 'Deeƴre & Hakkille',
      icon: <Wind className="w-4 h-4" />,
    },
    {
      id: 'autonomy',
      labelFr: 'Autonomie illustrée',
      labelFf: 'Jeytaare',
      icon: <Compass className="w-4 h-4" />,
    },
    {
      id: 'games',
      labelFr: 'Jeux sensoriels',
      labelFf: 'Pijirlooji deeƴɗi',
      icon: <Puzzle className="w-4 h-4" />,
    },
    {
      id: 'passport',
      labelFr: 'Mon passeport',
      labelFf: 'Paaspoor am',
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  return (
    <section
      aria-label="Handicap, communication, autonomie et éveil sensoriel"
      className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-10 space-y-5"
    >
      {/* Top Dignity & Immediate Sensory-Stop Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 dark:border-[#244237] p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
              {isFf
                ? 'Pulaagu — En fof en ceertii, en fof en aadeeɓe'
                : 'Pulaagu — Tous différents, tous humains, tous essentiels'}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#072B20] dark:text-[#FAF5EA]">
              {isFf
                ? 'Jokkondirde no goɗɗo, nande e hollude (100 % alaa njoɓdi)'
                : 'Communiquer autrement, ressentir et s’exprimer'}
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A4B8AF] leading-relaxed max-w-2xl">
              Outils visuels, vocaux, sonores et tactiles 100 % gratuits et accessibles hors connexion, pensés pour toutes les personnes de 16 à plus de 100 ans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSilentMode((prev) => {
                  const next = !prev;
                  if (next) stopAllStimulations();
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold min-h-[42px] border transition-colors ${
                silentMode
                  ? 'bg-[#072B20] text-[#EED285] border-[#D4B059]'
                  : 'bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#FAF5EA] border-[#D4B059]/40'
              }`}
            >
              {silentMode ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{silentMode ? 'Mode silence actif' : 'Mode silence'}</span>
            </button>

            <button
              type="button"
              onClick={stopAllStimulations}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800 text-xs font-semibold min-h-[42px]"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Tout arrêter</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setReportResult('');
                setReportOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#072B20]/15 dark:border-[#2C4D41] text-xs font-semibold min-h-[42px]"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Signaler</span>
            </button>
          </div>
        </div>

        {/* Clean Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Outils d’inclusion et de communication"
          className="flex flex-wrap gap-1.5 pt-1"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.id);
                  triggerHaptic(10);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[44px] transition-colors ${
                  active
                    ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] shadow-xs'
                    : 'bg-[#F5EFE2] dark:bg-[#142620] text-[#072B20] dark:text-[#D9E4DE] hover:bg-[#EAE0CB] dark:hover:bg-[#1D352D]'
                }`}
              >
                {tab.icon}
                <span>{isFf ? tab.labelFf : tab.labelFr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== COMMUNIQUER SANS PARLER ==================== */}
      {activeTab === 'nonverbal' && (
        <CommunicateWithoutSpeakingPanel
          isFf={isFf}
          onSpeak={speakNaturalText}
          onHaptic={triggerHaptic}
          onOpenFullScreen={setFullScreenCard}
        />
      )}

      {/* ==================== MA VOIX & IMAGES (CAA + PHOTOS PERSONNELLES) ==================== */}
      {activeTab === 'voice_aac' && (
        <div className="space-y-5">
          <ChapterHeroBanner
            imageKey="djenne"
            eyebrow={isFf ? 'Daande am e nate am' : 'Autisme & Communication par les images'}
            title={isFf ? 'Mahde konngol e nate walla fotooji maa' : 'Construire ses phrases avec des pictogrammes ou vos propres photos'}
            subtitle="Treize univers d’images du quotidien, un mode contacteur pour la mobilité réduite et votre album privé de photos personnelles."
            imageAlt="Architecture chaleureuse de terre dorée à Djenné au coucher du soleil"
          />

          {/* 5 Instant Essential Replies */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#223B32] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#072B20] dark:text-[#EED285]">
                Réponses immédiates en un geste
              </h3>
              <button
                type="button"
                onClick={() => setSwitchScanActive((v) => !v)}
                aria-pressed={switchScanActive}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[40px] border transition-colors ${
                  switchScanActive
                    ? 'bg-[#072B20] text-[#EED285] border-[#D4B059]'
                    : 'bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#E6F2EC] border-[#D4B059]/35'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>
                  {switchScanActive
                    ? 'Balayage contacteur actif (Espace / Entrée)'
                    : 'Mode contacteur / balayage'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {AAC_QUICK_REPLIES.map((reply) => (
                <button
                  key={reply.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(18);
                    speakNaturalText(reply.spokenFr);
                    setFullScreenCard({
                      title: 'Réponse immédiate',
                      message: reply.labelFr,
                      tone: 'calm',
                    });
                  }}
                  className={`min-h-[68px] p-3 rounded-2xl border font-bold text-sm flex flex-col items-center justify-center gap-1 transition-transform active:scale-[0.98] ${
                    reply.tone === 'emerald'
                      ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E]'
                      : reply.tone === 'amber'
                      ? 'bg-[#7C2D12] text-[#FAF5EA] border-[#9A3412]'
                      : reply.tone === 'gold'
                      ? 'bg-[#EED285] text-[#07241B] border-[#C5983D]'
                      : 'bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#FAF5EA] border-[#D4B059]/45'
                  }`}
                >
                  <span className="text-lg" aria-hidden="true">
                    {reply.symbol}
                  </span>
                  <span className="text-center leading-tight">{reply.labelFr}</span>
                  <span className="text-[10px] opacity-80">{reply.labelFf}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Sentence Composer Bar */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/50 dark:border-[#244237] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Ma phrase à prononcer ou montrer
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!composedSentence}
                  onClick={() => speakNaturalText(composedSentence)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[42px] disabled:opacity-45"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Prononcer</span>
                </button>
                <button
                  type="button"
                  disabled={!composedSentence}
                  onClick={() =>
                    setFullScreenCard({
                      title: 'Ma voix, mon expression',
                      message: composedSentence,
                      tone: 'calm',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/45 text-xs font-semibold min-h-[42px] disabled:opacity-45"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>Afficher en grand</span>
                </button>
                <button
                  type="button"
                  disabled={!composedSentence}
                  onClick={saveCustomPhrase}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#072B20] dark:text-[#6EE7B7] text-xs font-semibold min-h-[42px] disabled:opacity-45"
                >
                  <Plus className="w-4 h-4" />
                  <span>Enregistrer</span>
                </button>
                {onSendTextToChat && (
                  <button
                    type="button"
                    disabled={!composedSentence}
                    onClick={() => onSendTextToChat(composedSentence)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/45 text-xs font-semibold min-h-[42px] disabled:opacity-45"
                  >
                    <Send className="w-4 h-4" />
                    <span>Envoyer au dialogue</span>
                  </button>
                )}
              </div>
            </div>

            <div className="min-h-[56px] rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#E2D3B5] dark:border-[#244237] p-3 flex flex-wrap items-center gap-2">
              {sentenceTokens.length === 0 && !typedPhrase ? (
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Touchez une image ci-dessous ou écrivez directement votre message…
                </span>
              ) : (
                sentenceTokens.map((tok, i) => (
                  <button
                    key={`${i}-${tok.slice(0, 10)}`}
                    type="button"
                    onClick={() =>
                      setSentenceTokens((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/50 text-xs font-semibold text-[#072B20] dark:text-[#FAF5EA]"
                  >
                    <span>{tok}</span>
                    <X className="w-3 h-3 opacity-60" />
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={typedPhrase}
                onChange={(e) => setTypedPhrase(e.target.value)}
                placeholder="Compléter ou écrire librement votre phrase…"
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-sm text-[#072B20] dark:text-[#FAF5EA]"
              />
              <button
                type="button"
                disabled={!composedSentence}
                onClick={() => void copyTextSafely(composedSentence, 'aac')}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#FAF5EA] border border-[#D4B059]/40 text-xs font-semibold min-h-[44px] disabled:opacity-45"
              >
                {copiedKey === 'aac' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedKey === 'aac' ? 'Copié' : 'Copier'}</span>
              </button>
              <button
                type="button"
                disabled={!composedSentence}
                onClick={() => {
                  setSentenceTokens([]);
                  setTypedPhrase('');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800 text-xs font-semibold min-h-[44px] disabled:opacity-45"
              >
                <Trash2 className="w-4 h-4" />
                <span>Effacer</span>
              </button>
            </div>
          </div>

          {/* 13 Visual AAC Categories & Pictogram Grid */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#223B32] p-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {AAC_CATEGORIES.map((cat) => {
                const active = cat.id === aacCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setAacCategory(cat.id);
                      setSwitchScanIndex(0);
                      triggerHaptic(10);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold min-h-[42px] border transition-colors ${
                      active
                        ? 'bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] border-[#D4B059]'
                        : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#E6F2EC] border-[#E2D3B5] dark:border-[#244237]'
                    }`}
                  >
                    <span aria-hidden="true">{cat.symbol}</span>
                    <span>{isFf ? cat.labelFf : cat.labelFr}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {visiblePictograms.map((pic, idx) => {
                const isScanned = switchScanActive && idx === switchScanIndex;
                return (
                  <button
                    key={pic.id}
                    type="button"
                    onClick={() => handleSelectPictogram(pic)}
                    className={`min-h-[112px] p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-1.5 transition-all active:scale-[0.98] ${
                      isScanned
                        ? 'bg-[#EED285] text-[#06261C] border-[#072B20] ring-4 ring-[#D4B059]/60'
                        : 'bg-[#FAF7F0] dark:bg-[#142620] text-[#072B20] dark:text-[#FAF5EA] border-[#E2D3B5] dark:border-[#244237] hover:border-[#D4B059]'
                    }`}
                  >
                    <span className="text-3xl" aria-hidden="true">
                      {pic.symbol}
                    </span>
                    <span className="text-xs sm:text-sm font-bold leading-snug">{pic.labelFr}</span>
                    <span className="text-[10px] opacity-80">{pic.labelFf}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Private Photo-AAC Board */}
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                Mes photos personnelles pour communiquer (100 % privées)
              </h4>
              <p className="text-xs text-[#475569] dark:text-[#A4B8AF]">
                Ajoutez vos propres photos (proches, lieux familiers, aliments ou objets préférés). Elles restent uniquement sur votre appareil et parlent au toucher.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={photoLabelDraft}
                onChange={(e) => setPhotoLabelDraft(e.target.value)}
                placeholder="Mot ou phrase à associer (ex. : Ma maison, Appeler Fatou)…"
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
              />
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handleUploadPersonalPhoto(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[44px]"
              >
                <Camera className="w-4 h-4" />
                <span>Ajouter une photo privée</span>
              </button>
            </div>

            {photoStatusMsg && (
              <p className="text-xs font-semibold text-[#065F46] dark:text-[#6EE7B7]">
                {photoStatusMsg}
              </p>
            )}

            {personalPhotos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {personalPhotos.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-2xl overflow-hidden bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4B059]/45 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(16);
                        setSentenceTokens((prev) => [...prev, card.spokenFr]);
                        speakNaturalText(card.spokenFr);
                      }}
                      className="text-left flex-1 flex flex-col"
                    >
                      <img
                        src={card.dataUrl}
                        alt={card.label}
                        className="w-full h-28 object-cover"
                      />
                      <span className="p-2.5 text-xs font-bold text-[#072B20] dark:text-[#FAF5EA] leading-snug">
                        {card.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePersonalPhoto(card.id)}
                      className="px-2.5 py-1.5 text-[11px] font-semibold text-red-700 dark:text-red-300 border-t border-[#E2D3B5] dark:border-[#244237] hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      Retirer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Personal Phrases */}
          {customPhrases.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#223B32] p-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                Mes phrases enregistrées
              </h4>
              <div className="flex flex-wrap gap-2">
                {customPhrases.map((cp) => (
                  <div
                    key={cp.id}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4B059]/40 pl-3 pr-1.5 py-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => speakNaturalText(cp.text)}
                      className="text-xs font-semibold text-[#072B20] dark:text-[#FAF5EA]"
                    >
                      {cp.text}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomPhrase(cp.id)}
                      aria-label="Supprimer cette phrase"
                      className="p-1 text-[#64748B] hover:text-red-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MES ÉMOTIONS ==================== */}
      {activeTab === 'emotions' && (
        <EmotionsUniversePanel
          isFf={isFf}
          onSpeak={speakNaturalText}
          onHaptic={triggerHaptic}
          onOpenFullScreen={setFullScreenCard}
        />
      )}

      {/* ==================== APAISEMENT, SOURDS & AVEUGLES ==================== */}
      {activeTab === 'calm_sensory' && (
        <CalmingAndSensoryPanel
          isFf={isFf}
          silentMode={silentMode}
          reducedMotion={reducedMotion}
          activeAmbient={activeAmbient}
          onSpeak={speakNaturalText}
          onHaptic={triggerHaptic}
          onToggleAmbient={toggleGentleAmbient}
          onStopAll={stopAllStimulations}
          onOpenFullScreen={setFullScreenCard}
        />
      )}

      {/* ==================== AUTONOMIE ILLUSTRÉE ==================== */}
      {activeTab === 'autonomy' && (
        <IllustratedRoutinesPanel
          isFf={isFf}
          routineSteps={routineSteps}
          onUpdateRoutine={persistRoutine}
          onSpeak={speakNaturalText}
          onHaptic={triggerHaptic}
          onOpenFullScreen={setFullScreenCard}
        />
      )}

      {/* ==================== JEUX SENSORIELS ==================== */}
      {activeTab === 'games' && (
        <SensoryGamesPanel
          isFf={isFf}
          silentMode={silentMode}
          onSpeak={speakNaturalText}
          onHaptic={triggerHaptic}
          onPlayTone={playGentleTone}
        />
      )}

      {/* ==================== MON PASSEPORT DE COMMUNICATION ==================== */}
      {activeTab === 'passport' && (
        <div className="space-y-5">
          <ChapterHeroBanner
            imageKey="adamaoua"
            eyebrow={isFf ? 'Paaspoor am jokkondiral' : 'Mon passeport de communication'}
            title={isFf ? 'Ko foti anndeede ngam teddinde mi' : 'Présenter mes besoins, mes forces et ma façon de communiquer'}
            subtitle="Entièrement privé sur votre appareil : remplissez librement uniquement les rubriques qui vous sont utiles, sans aucune obligation médicale."
            imageAlt="Collines verdoyantes et paisibles de l'Adamaoua"
          />

          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={savePassportLocal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[42px]"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer en privé</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPassportPreviewOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#172B24] text-[#072B20] dark:text-[#EED285] border border-[#D4B059]/45 text-xs font-bold min-h-[42px]"
                >
                  <FileText className="w-4 h-4" />
                  <span>{passportPreviewOpen ? 'Modifier mes réponses' : 'Voir ma carte'}</span>
                </button>
                <button
                  type="button"
                  onClick={downloadPassportFile}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#072B20] dark:text-[#FAF5EA] text-xs font-semibold min-h-[42px]"
                >
                  <Download className="w-4 h-4" />
                  <span>Exporter (.txt)</span>
                </button>
              </div>
              {passport.updatedAt && (
                <span className="text-[11px] text-[#53635C] dark:text-[#A4B8AF]">
                  Mis à jour : {passport.updatedAt}
                </span>
              )}
            </div>

            {passportSavedNotice && (
              <div
                role="status"
                className="rounded-xl bg-[#ECFDF5] dark:bg-[#0D3B2E] border border-[#059669]/40 px-3.5 py-2 text-xs font-semibold text-[#065F46] dark:text-[#A7F3D0]"
              >
                {passportSavedNotice}
              </div>
            )}

            {passportPreviewOpen ? (
              <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#142620] border-2 border-[#D4B059] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#D4B059]/35 pb-2">
                  <h4 className="font-display text-lg font-bold text-[#072B20] dark:text-[#EED285]">
                    Passeport de communication
                  </h4>
                  <button
                    type="button"
                    onClick={() => speakNaturalText(buildPassportPlainText())}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#072B20] text-[#EED285] text-xs font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Lire</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PASSPORT_FIELDS.filter((f) => passport[f.key].trim()).map((f) => (
                    <div
                      key={f.key}
                      className="p-3 rounded-xl bg-white dark:bg-[#0E201A] border border-[#E2D3B5] dark:border-[#244237] space-y-1"
                    >
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A7426] dark:text-[#EED285]">
                        {f.labelFr}
                      </div>
                      <p className="text-xs sm:text-sm text-[#072B20] dark:text-[#FAF5EA] whitespace-pre-wrap">
                        {passport[f.key]}
                      </p>
                    </div>
                  ))}
                  {PASSPORT_FIELDS.every((f) => !passport[f.key].trim()) && (
                    <p className="text-xs text-[#53635C] dark:text-[#A4B8AF]">
                      Remplissez librement les rubriques qui vous sont utiles, puis revenez ici pour afficher votre carte personnelle.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {PASSPORT_FIELDS.map((field) => (
                  <label key={field.key} className="space-y-1 block">
                    <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
                      {field.labelFr}
                    </span>
                    <textarea
                      rows={2}
                      value={passport[field.key]}
                      onChange={(e) =>
                        setPassport((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholderFr}
                      className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dignity, Safety & Non-Medical Charter */}
      <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#0E201A] border border-[#D4B059]/40 p-4 flex items-start gap-3">
        <Shield className="w-5 h-5 text-[#072B20] dark:text-[#EED285] shrink-0 mt-0.5" />
        <p className="text-xs text-[#334155] dark:text-[#B4C8BF] leading-relaxed">
          <strong className="text-[#072B20] dark:text-[#EED285]">
            Sécurité, dignité et transparence :
          </strong>{' '}
          Pulaagu propose des outils pratiques de communication, de confort et d’autonomie au quotidien. Ces activités ne promettent aucune guérison et ne remplacent en aucun cas un suivi médical, l’orthophonie, l’ergothérapie ou la rééducation. Vos données personnelles et vos photos restent strictement privées sur votre appareil.
        </p>
      </div>

      {/* Full-Screen High-Legibility Display Modal */}
      {fullScreenCard && (
        <div
          role="dialog"
          aria-modal="true"
          className={`fixed inset-0 z-[70] p-6 flex flex-col items-center justify-center text-center gap-6 ${
            fullScreenCard.tone === 'alert'
              ? 'bg-[#451A03]/97 text-[#FEF3C7]'
              : 'bg-[#06261C]/97 text-[#FAF5EA]'
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-[#EED285]">
            {fullScreenCard.title}
          </p>
          <p className="font-display text-2xl sm:text-4xl font-bold max-w-3xl leading-snug">
            {fullScreenCard.message}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakNaturalText(fullScreenCard.message)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#EED285] text-[#06261C] font-bold text-sm min-h-[48px]"
            >
              <Volume2 className="w-5 h-5" />
              <span>Lire à voix haute</span>
            </button>
            <button
              type="button"
              onClick={() => setFullScreenCard(null)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/30 text-white font-semibold text-sm min-h-[48px]"
            >
              <X className="w-5 h-5" />
              <span>Fermer</span>
            </button>
          </div>
        </div>
      )}

      {/* Accessible Content Report Modal */}
      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="accessible-report-title"
          className="fixed inset-0 z-[70] bg-black/60 p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#10201B] border border-[#D4B059]/50 p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#EED285]" />
                <h3
                  id="accessible-report-title"
                  className="font-display text-lg font-bold text-[#072B20] dark:text-[#FAF5EA]"
                >
                  Signaler un contenu inapproprié ou dangereux
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Fermer"
                className="p-2 rounded-xl hover:bg-[#F5EFE2] dark:hover:bg-[#172B24]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
                  Motif du signalement
                </span>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value as AiReportReason)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
                >
                  <option value="inappropriate">Contenu sexuel, obscène ou inapproprié</option>
                  <option value="harmful_or_dangerous">Contenu dangereux, violence ou abus</option>
                  <option value="hate_or_harassment">Haine, discrimination ou harcèlement</option>
                  <option value="misinformation">Information inexacte ou trompeuse</option>
                  <option value="other">Autre problème de sécurité</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#072B20] dark:text-[#EED285]">
                  Description (traitée côté serveur par la modération Pulaagu)
                </span>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Décrivez brièvement le contenu ou la situation à vérifier…"
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] dark:bg-[#142620] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs text-[#072B20] dark:text-[#FAF5EA]"
                />
              </label>
            </div>

            {reportResult && (
              <div
                role="status"
                className="rounded-xl bg-[#ECFDF5] dark:bg-[#0D3B2E] border border-[#059669]/40 p-3 text-xs font-medium text-[#065F46] dark:text-[#A7F3D0]"
              >
                {reportResult}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#2C4D41] text-xs font-semibold min-h-[42px]"
              >
                Fermer
              </button>
              <button
                type="button"
                disabled={reportSubmitting || !reportDetails.trim()}
                onClick={() => void handleSubmitAccessibleReport()}
                className="px-4 py-2 rounded-xl bg-[#072B20] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-bold min-h-[42px] disabled:opacity-45"
              >
                {reportSubmitting ? 'Envoi…' : 'Envoyer le signalement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
