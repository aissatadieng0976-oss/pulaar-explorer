// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Download,
  Film,
  Hand,
  Info,
  Loader2,
  Maximize2,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  Type,
  Video,
  X,
} from 'lucide-react';
import { SigningAvatar } from './SigningAvatar';
import { SignVideoPlayer } from './SignVideoPlayer';
import { SpeakButton } from './VoiceControls';
import { UI_STRINGS } from '../data/i18n';
import {
  QUICK_COMMUNICATION_CARDS,
  SIGN_LANGUAGES,
  VALIDATED_SIGNS,
  matchValidatedSigns,
  type HonestSignMatchResult,
} from '../data/signLanguages';
import { getSignVideosForLanguage } from '../data/signVideos';
import type {
  PulaarVariantId,
  SignLanguageId,
  SignLanguageProfile,
  SignVideoItem,
  UILanguage,
  ValidatedSignEntry,
} from '../types/pulaar';

interface AccessibilityWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  billingToken?: string | null;
  onSendTextToChat: (text: string) => void;
}

type AccessibilitySubTab = 'avatar' | 'videos' | 'sign_to_text';
type RegionFilter = 'all' | 'francophonie' | 'afrique';

interface RecordedSignClip {
  id: string;
  label: string;
  languageId: SignLanguageId;
  languageCode: string;
  url: string;
  mimeType: string;
  createdAt: string;
}

function pickSupportedVideoMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // Ignore probe error
    }
  }
  return '';
}

export const AccessibilityWorkspace: React.FC<AccessibilityWorkspaceProps> = ({
  uiLanguage,
  variantId,
  billingToken,
  onSendTextToChat,
}) => {
  const t = UI_STRINGS[uiLanguage];

  const [largeText, setLargeText] = useState(false);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [selectedLangId, setSelectedLangId] = useState<SignLanguageId>('lsf');
  const [subTab, setSubTab] = useState<AccessibilitySubTab>('avatar');

  // === Avatar Text -> Sign state ===
  const [avatarInput, setAvatarInput] = useState('Bonjour merci');
  const [matchResult, setMatchResult] = useState<HonestSignMatchResult>(() =>
    matchValidatedSigns('Bonjour merci', 'lsf')
  );
  const [activeSignIdx, setActiveSignIdx] = useState(0);
  const [avatarKeyframeIdx, setAvatarKeyframeIdx] = useState(0);
  const [avatarPlaying, setAvatarPlaying] = useState(false);
  const [avatarSpeed, setAvatarSpeed] = useState<0.5 | 1>(1);
  const [linguisticDataLoading, setLinguisticDataLoading] = useState(true);
  const linguisticLoadTimerRef = useRef<number | null>(null);

  // === Local Camera Video Recorder state (Videos tab) ===
  const [recActive, setRecActive] = useState(false);
  const [recLabel, setRecLabel] = useState('');
  const [recError, setRecError] = useState('');
  const [recSeconds, setRecSeconds] = useState(0);
  const [recordedClips, setRecordedClips] = useState<RecordedSignClip[]>([]);
  const recVideoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const clipsRef = useRef<RecordedSignClip[]>([]);

  // === Sign -> Text Camera Framing Test state ===
  const [framingCamActive, setFramingCamActive] = useState(false);
  const [framingCamError, setFramingCamError] = useState('');
  const framingVideoRef = useRef<HTMLVideoElement | null>(null);
  const framingStreamRef = useRef<MediaStream | null>(null);

  // === AAC Direct Communication state ===
  const [aacMessage, setAacMessage] = useState(
    uiLanguage === 'ff'
      ? QUICK_COMMUNICATION_CARDS[0].ff
      : QUICK_COMMUNICATION_CARDS[0].fr
  );
  const [aacFullscreenOpen, setAacFullscreenOpen] = useState(false);
  const [aacHighContrastDark, setAacHighContrastDark] = useState(false);

  const selectedLang: SignLanguageProfile = useMemo(
    () => SIGN_LANGUAGES.find((l) => l.id === selectedLangId) || SIGN_LANGUAGES[0],
    [selectedLangId]
  );

  const filteredLanguages = useMemo(() => {
    if (regionFilter === 'all') return SIGN_LANGUAGES;
    return SIGN_LANGUAGES.filter((l) => l.regionGroup === regionFilter);
  }, [regionFilter]);

  const langSigns: ValidatedSignEntry[] = useMemo(
    () => VALIDATED_SIGNS.filter((s) => s.languageId === selectedLangId),
    [selectedLangId]
  );

  const videosForSelectedLang: SignVideoItem[] = useMemo(() => {
    const libraryItems = getSignVideosForLanguage(selectedLangId);
    const localItems: SignVideoItem[] = recordedClips
      .filter((c) => c.languageId === selectedLangId)
      .map((c) => ({
        id: c.id,
        languageId: c.languageId,
        titleFr: c.label,
        titleFf: c.label,
        gloss: c.label.toUpperCase(),
        category: 'salutation',
        durationSec: 4,
        videoUrl: c.url,
        signerCreditFr: `Enregistrement caméra local · ${c.createdAt}`,
        signerCreditFf: `Wideyoo nanngaaɗo e kameraa · ${c.createdAt}`,
        descriptionFr: 'Vidéo enregistrée localement sur cet appareil.',
        descriptionFf: 'Wideyoo nanngaaɗo e ndee kaɓirgal tan.',
        validationStatus: 'community_review',
        isLocalRecording: true,
      }));
    return [...localItems, ...libraryItems];
  }, [selectedLangId, recordedClips]);

  const activeAvatarSign: ValidatedSignEntry | null =
    matchResult.languageSupported && matchResult.matchedSigns.length > 0
      ? matchResult.matchedSigns[Math.min(activeSignIdx, matchResult.matchedSigns.length - 1)]
      : null;

  // Keep clips ref for unmount cleanup
  useEffect(() => {
    clipsRef.current = recordedClips;
  }, [recordedClips]);

  // Load & verify validated linguistic data whenever the selected sign language changes
  useEffect(() => {
    if (linguisticLoadTimerRef.current !== null) {
      window.clearTimeout(linguisticLoadTimerRef.current);
    }
    setLinguisticDataLoading(true);
    setAvatarPlaying(false);

    linguisticLoadTimerRef.current = window.setTimeout(() => {
      const nextMatch = matchValidatedSigns(avatarInput, selectedLangId);
      setMatchResult(nextMatch);
      setActiveSignIdx(0);
      setAvatarKeyframeIdx(0);
      setLinguisticDataLoading(false);
      linguisticLoadTimerRef.current = null;
    }, 260);

    return () => {
      if (linguisticLoadTimerRef.current !== null) {
        window.clearTimeout(linguisticLoadTimerRef.current);
        linguisticLoadTimerRef.current = null;
      }
    };
  }, [selectedLangId]);

  // === Avatar playback timer ===
  useEffect(() => {
    if (
      linguisticDataLoading ||
      !avatarPlaying ||
      !activeAvatarSign ||
      !selectedLang.avatarSupported
    ) {
      return;
    }
    const kfCount = Math.max(1, activeAvatarSign.keyframes.length);
    const stepMs = Math.round((activeAvatarSign.durationMs / kfCount) / avatarSpeed);

    const timer = window.setTimeout(() => {
      if (avatarKeyframeIdx + 1 < kfCount) {
        setAvatarKeyframeIdx((prev) => prev + 1);
      } else if (activeSignIdx + 1 < matchResult.matchedSigns.length) {
        setActiveSignIdx((prev) => prev + 1);
        setAvatarKeyframeIdx(0);
      } else {
        setAvatarPlaying(false);
        setAvatarKeyframeIdx(0);
        setActiveSignIdx(0);
      }
    }, stepMs);

    return () => window.clearTimeout(timer);
  }, [
    linguisticDataLoading,
    avatarPlaying,
    activeAvatarSign,
    avatarKeyframeIdx,
    activeSignIdx,
    matchResult.matchedSigns.length,
    avatarSpeed,
    selectedLang.avatarSupported,
  ]);

  // === Camera cleanup helpers ===
  const stopFramingCamera = useCallback(() => {
    if (framingStreamRef.current) {
      framingStreamRef.current.getTracks().forEach((tr) => tr.stop());
      framingStreamRef.current = null;
    }
    if (framingVideoRef.current) {
      framingVideoRef.current.srcObject = null;
    }
    setFramingCamActive(false);
  }, []);

  const stopRecordingCamera = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore recorder stop errors
      }
    }
    if (recStreamRef.current) {
      recStreamRef.current.getTracks().forEach((tr) => tr.stop());
      recStreamRef.current = null;
    }
    if (recVideoPreviewRef.current) {
      recVideoPreviewRef.current.srcObject = null;
    }
    setRecActive(false);
  }, []);

  // Stop cameras when switching sub-tabs
  useEffect(() => {
    if (subTab !== 'videos' && recActive) {
      stopRecordingCamera();
    }
    if (subTab !== 'sign_to_text' && framingCamActive) {
      stopFramingCamera();
    }
  }, [subTab, recActive, framingCamActive, stopRecordingCamera, stopFramingCamera]);

  // Cleanup all streams & object URLs on unmount
  useEffect(() => {
    return () => {
      if (framingStreamRef.current) {
        framingStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      if (recStreamRef.current) {
        recStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      clipsRef.current.forEach((clip) => URL.revokeObjectURL(clip.url));
    };
  }, []);

  // Recording elapsed seconds timer
  useEffect(() => {
    if (!recActive) {
      setRecSeconds(0);
      return;
    }
    const interval = window.setInterval(() => {
      setRecSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [recActive]);

  // Close full-screen AAC modal on Escape
  useEffect(() => {
    if (!aacFullscreenOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAacFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aacFullscreenOpen]);

  // === Handlers ===
  const handleRunAvatarMatch = (textOverride?: string) => {
    const query = typeof textOverride === 'string' ? textOverride : avatarInput;
    if (typeof textOverride === 'string') {
      setAvatarInput(textOverride);
    }
    if (linguisticLoadTimerRef.current !== null) {
      window.clearTimeout(linguisticLoadTimerRef.current);
    }
    setLinguisticDataLoading(true);
    setAvatarPlaying(false);

    linguisticLoadTimerRef.current = window.setTimeout(() => {
      const res = matchValidatedSigns(query, selectedLangId);
      setMatchResult(res);
      setActiveSignIdx(0);
      setAvatarKeyframeIdx(0);
      setLinguisticDataLoading(false);
      setAvatarPlaying(res.languageSupported && res.matchedSigns.length > 0);
      linguisticLoadTimerRef.current = null;
    }, 220);
  };

  const handleToggleFramingCamera = async () => {
    if (framingCamActive) {
      stopFramingCamera();
      return;
    }
    setFramingCamError('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setFramingCamError(
        uiLanguage === 'ff'
          ? 'Ngal jaynirgal wallitaa kameraa (HTTPS ina haani).'
          : 'La caméra n’est pas disponible sur ce navigateur (connexion HTTPS requise).'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      framingStreamRef.current = stream;
      setFramingCamActive(true);
      requestAnimationFrame(() => {
        if (framingVideoRef.current) {
          framingVideoRef.current.srcObject = stream;
          void framingVideoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setFramingCamError(
        uiLanguage === 'ff'
          ? 'Yamiroore kameraa salaa walla kameraa alaa e kaɓirgal ngal.'
          : 'Accès à la caméra refusé ou caméra indisponible sur cet appareil.'
      );
    }
  };

  const handleToggleVideoRecording = async () => {
    if (recActive) {
      stopRecordingCamera();
      return;
    }
    setRecError('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecError(
        uiLanguage === 'ff'
          ? 'Nanngugol wideyoo waawaaka e ngal jaynirgal.'
          : 'L’enregistrement vidéo local (MediaRecorder) n’est pas pris en charge par ce navigateur.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      recStreamRef.current = stream;
      recChunksRef.current = [];

      const mimeType = pickSupportedVideoMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      const labelSnapshot =
        recLabel.trim() ||
        (uiLanguage === 'ff'
          ? `Maande ${selectedLang.code}`
          : `Démonstration ${selectedLang.code}`);
      const langIdSnapshot = selectedLangId;
      const langCodeSnapshot = selectedLang.code;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const finalType = recorder.mimeType || mimeType || 'video/webm';
        if (recChunksRef.current.length > 0) {
          const blob = new Blob(recChunksRef.current, { type: finalType });
          const url = URL.createObjectURL(blob);
          const clip: RecordedSignClip = {
            id: `clip-${Date.now()}`,
            label: labelSnapshot,
            languageId: langIdSnapshot,
            languageCode: langCodeSnapshot,
            url,
            mimeType: finalType,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setRecordedClips((prev) => [clip, ...prev]);
        }
        recChunksRef.current = [];
      };

      recorder.start(250);
      setRecActive(true);
      requestAnimationFrame(() => {
        if (recVideoPreviewRef.current) {
          recVideoPreviewRef.current.srcObject = stream;
          void recVideoPreviewRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setRecError(
        uiLanguage === 'ff'
          ? 'Yamiroore kameraa salaa walla kameraa alaa.'
          : 'Impossible d’accéder à la caméra. Vérifiez les autorisations du navigateur.'
      );
    }
  };

  const handleDeleteClip = (clipId: string) => {
    setRecordedClips((prev) => {
      const target = prev.find((c) => c.id === clipId);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((c) => c.id !== clipId);
    });
  };

  const coverageText = (lang: SignLanguageProfile): string => {
    if (lang.coverage === 'validated_core') return t.accCoverageValidated;
    if (lang.coverage === 'partial_community') return t.accCoveragePartial;
    return t.accCoverageReference;
  };

  const bodyScale = largeText ? 'text-base sm:text-lg leading-relaxed' : 'text-sm leading-relaxed';
  const mutedScale = largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm';

  const activeAvatarKf =
    activeAvatarSign?.keyframes[avatarKeyframeIdx % activeAvatarSign.keyframes.length];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Large Text Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-[#FDE047] flex items-center justify-center shrink-0">
              <Hand className="w-5 h-5" />
            </div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-[#064E3B] dark:text-[#6EE7B7] tracking-tight">
              {t.accTitle}
            </h1>
          </div>
          <p className={`${bodyScale} text-[#334155] dark:text-[#B4C8BF]`}>{t.accSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setLargeText((prev) => !prev)}
          aria-pressed={largeText}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors min-h-[44px] shrink-0 border ${
            largeText
              ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
              : 'bg-white dark:bg-[#10201B] text-[#064E3B] dark:text-[#6EE7B7] border-[#D4E3DC] dark:border-[#2C4D41] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
          }`}
        >
          <Type className="w-4 h-4 shrink-0" />
          <span>{t.accLargeTextToggle}</span>
        </button>
      </div>

      {/* Linguistic & Technical Honesty Notice (clean, zero border-l-4) */}
      <div className="rounded-2xl bg-[#F3F8F5] dark:bg-[#152923] border border-[#D4E3DC] dark:border-[#223B32] p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#064E3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
        <div className="space-y-1 min-w-0">
          <h2 className="font-semibold text-sm sm:text-base text-[#064E3B] dark:text-[#6EE7B7]">
            {t.accHonestyTitle}
          </h2>
          <p className={`${mutedScale} text-[#334155] dark:text-[#B4C8BF]`}>{t.accHonestyBody}</p>
        </div>
      </div>

      {/* Sign Language Selector: LSF + 9 African Sign Languages */}
      <section
        className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4"
        aria-label={t.accLangSelectorLabel}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-base text-[#0F1F1A] dark:text-[#ECFDF5]">
              {t.accLangSelectorLabel}
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#9AB2A7] mt-0.5">
              {uiLanguage === 'ff'
                ? 'LSF e ɗemɗe maandeeji 9 Afrik, fawaade e leyɗeele e renndooji.'
                : 'LSF et 9 langues des signes africaines, selon les pays et les communautés.'}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#EEF4F1] dark:bg-[#152923] rounded-xl self-start sm:self-auto"
            role="group"
            aria-label="Filtre géographique"
          >
            {(
              [
                { id: 'all', label: uiLanguage === 'ff' ? 'Fof (10)' : 'Toutes (10)' },
                { id: 'francophonie', label: 'LSF (1)' },
                { id: 'afrique', label: uiLanguage === 'ff' ? 'Afrik (9)' : 'Afrique (9)' },
              ] as { id: RegionFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRegionFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[36px] whitespace-nowrap ${
                  regionFilter === opt.id
                    ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white shadow-sm'
                    : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredLanguages.map((lang) => {
            const isSelected = lang.id === selectedLangId;
            const signCount = VALIDATED_SIGNS.filter((s) => s.languageId === lang.id).length;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => setSelectedLangId(lang.id)}
                aria-pressed={isSelected}
                className={`text-left rounded-xl p-3.5 border transition-colors min-h-[64px] flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                    : 'bg-[#FAFCFB] dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] border-[#E2EBE6] dark:border-[#223B32] hover:border-[#064E3B]/40 dark:hover:border-[#10B981]/50 hover:bg-[#F3F8F5] dark:hover:bg-[#1A332A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm leading-snug">
                    {lang.code} · {uiLanguage === 'ff' ? lang.nameFf : lang.nameFr}
                  </span>
                </div>
                <div
                  className={`text-xs flex items-center gap-1.5 ${
                    isSelected ? 'text-white/85' : 'text-[#475569] dark:text-[#9AB2A7]'
                  }`}
                >
                  {lang.avatarSupported ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#FDE047]' : 'text-[#059669] dark:text-[#34D399]'
                      }`}
                    />
                  ) : (
                    <ShieldAlert
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#FDE047]' : 'text-[#B45309] dark:text-[#FDE047]'
                      }`}
                    />
                  )}
                  <span className="truncate">
                    {coverageText(lang)}
                    {signCount > 0 ? ` · ${signCount}` : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Language Honesty Profile */}
        <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3.5 space-y-1.5">
          <div className="text-xs sm:text-sm font-medium text-[#0F1F1A] dark:text-[#ECFDF5]">
            <span className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">{selectedLang.code}</span>
            {' · '}
            {uiLanguage === 'ff' ? selectedLang.countriesFf : selectedLang.countriesFr}
            {' · '}
            <span className="text-[#475569] dark:text-[#9AB2A7]">
              {uiLanguage === 'ff' ? selectedLang.communitiesFf : selectedLang.communitiesFr}
            </span>
          </div>
          <p className={`${mutedScale} text-[#334155] dark:text-[#B4C8BF]`}>
            {uiLanguage === 'ff' ? selectedLang.honestyNoteFf : selectedLang.honestyNoteFr}
          </p>
        </div>
      </section>

      {/* Primary Workspace Mode Tabs */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#EEF4F1] dark:bg-[#152923] p-1.5 rounded-2xl"
        role="tablist"
        aria-label="Modules d'accessibilité"
      >
        {(
          [
            {
              id: 'avatar',
              label: t.accTabAvatar,
              icon: <Hand className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'videos',
              label: t.accTabVideos,
              icon: <Film className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'sign_to_text',
              label: t.accTabSignToText,
              icon: <Camera className="w-4 h-4 shrink-0" />,
            },
          ] as { id: AccessibilitySubTab; label: string; icon: React.ReactNode }[]
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-colors min-h-[46px] ${
                active
                  ? 'bg-white dark:bg-[#059669] text-[#064E3B] dark:text-white shadow-sm'
                  : 'text-[#334155] dark:text-[#B4C8BF] hover:text-[#064E3B] dark:hover:text-[#6EE7B7]'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: AVATAR · TEXT -> SIGN (STRICTLY VALIDATED DATA ONLY)           */}
      {/* ===================================================================== */}
      {subTab === 'avatar' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left / Top Stage: Animated Signing Avatar */}
          <div className="lg:col-span-7 bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                  {selectedLang.code} · {coverageText(selectedLang)}
                </div>
                <h3 className="font-display font-bold text-lg text-[#0F1F1A] dark:text-[#ECFDF5]">
                  {linguisticDataLoading
                    ? uiLanguage === 'ff'
                      ? `Nana ƴeewtoo keɓe ${selectedLang.code}…`
                      : `Vérification des données validées (${selectedLang.code})…`
                    : activeAvatarSign
                    ? `${activeAvatarSign.gloss} — ${
                        uiLanguage === 'ff'
                          ? activeAvatarSign.pulaarLabel
                          : activeAvatarSign.frLabel
                      }`
                    : selectedLang.avatarSupported
                    ? uiLanguage === 'ff'
                      ? 'Awataar hebiima'
                      : 'Avatar en attente d’un signe validé'
                    : t.accAvatarUnsupportedTitle}
                </h3>
              </div>

              {!linguisticDataLoading && activeAvatarSign && matchResult.matchedSigns.length > 0 && (
                <span className="text-xs font-medium text-[#475569] dark:text-[#9AB2A7]">
                  {activeSignIdx + 1} / {matchResult.matchedSigns.length}
                </span>
              )}
            </div>

            <SigningAvatar
              activeSign={activeAvatarSign}
              keyframeIndex={avatarKeyframeIdx}
              speedMultiplier={avatarSpeed}
              disabled={!selectedLang.avatarSupported}
              loading={linguisticDataLoading}
              loadingLabel={
                uiLanguage === 'ff'
                  ? `Nana loowa keɓe ${selectedLang.code} tabitinaaɗe…`
                  : `Chargement des données validées (${selectedLang.code})…`
              }
              uiLanguage={uiLanguage}
              showMotionGuide
            />

            {/* Step caption under avatar (layout-stable skeleton while loading) */}
            {linguisticDataLoading ? (
              <div
                aria-hidden="true"
                className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] px-4 py-3 space-y-2 animate-pulse"
              >
                <div className="h-4 w-3/4 rounded bg-[#DCE7E1] dark:bg-[#1F382F]" />
                <div className="h-3 w-1/2 rounded bg-[#E6EFEA] dark:bg-[#172B24]" />
              </div>
            ) : (
              selectedLang.avatarSupported &&
              activeAvatarSign &&
              activeAvatarKf && (
                <div className="rounded-xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] px-4 py-3 space-y-1">
                  <p className={`${bodyScale} font-medium text-[#0F1F1A] dark:text-[#ECFDF5]`}>
                    {uiLanguage === 'ff' ? activeAvatarKf.captionFf : activeAvatarKf.captionFr}
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                    {uiLanguage === 'ff'
                      ? activeAvatarSign.frLabel
                      : `Pulaar : ${activeAvatarSign.pulaarLabel}`}
                    {' · '}
                    {uiLanguage === 'ff'
                      ? activeAvatarSign.validationNoteFf
                      : activeAvatarSign.validationNoteFr}
                  </p>
                </div>
              )
            )}

            {/* Playback controls */}
            {selectedLang.avatarSupported && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={linguisticDataLoading || !activeAvatarSign}
                  onClick={() => setAvatarPlaying((p) => !p)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white font-semibold text-sm hover:bg-[#053D2E] dark:hover:bg-[#10B981] transition-colors min-h-[44px] disabled:opacity-45"
                >
                  {avatarPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{avatarPlaying ? t.accAvatarPause : t.accAvatarPlay}</span>
                </button>

                <button
                  type="button"
                  disabled={linguisticDataLoading || !activeAvatarSign}
                  onClick={() => {
                    setActiveSignIdx(0);
                    setAvatarKeyframeIdx(0);
                    setAvatarPlaying(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-sm hover:bg-[#DCE7E1] dark:hover:bg-[#1F382F] transition-colors min-h-[44px] disabled:opacity-45"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.accAvatarReplay}</span>
                </button>

                <button
                  type="button"
                  disabled={linguisticDataLoading}
                  onClick={() => setAvatarSpeed((s) => (s === 1 ? 0.5 : 1))}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-semibold text-sm transition-colors min-h-[44px] disabled:opacity-45 ${
                    avatarSpeed === 0.5
                      ? 'bg-[#FEF3C7] dark:bg-[#D4AF37]/25 text-[#78350F] dark:text-[#FDE047] border-[#D4AF37]'
                      : 'bg-white dark:bg-[#152923] text-[#334155] dark:text-[#B4C8BF] border-[#D4E3DC] dark:border-[#2C4D41] hover:bg-[#F8FAF9] dark:hover:bg-[#1F382F]'
                  }`}
                >
                  <span>{avatarSpeed === 0.5 ? t.accAvatarSlow : t.accAvatarNormal}</span>
                </button>
              </div>
            )}

            {/* Matched sign sequence navigation */}
            {!linguisticDataLoading &&
              selectedLang.avatarSupported &&
              matchResult.matchedSigns.length > 1 && (
                <div className="space-y-1.5 pt-1 border-t border-[#EEF4F1] dark:border-[#223B32]">
                  <div className="text-xs font-semibold text-[#475569] dark:text-[#9AB2A7]">
                    {uiLanguage === 'ff'
                      ? 'Doggol maandeeji tabitinaaɗi :'
                      : 'Séquence de signes validés :'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.matchedSigns.map((sign, idx) => (
                      <button
                        key={`${sign.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveSignIdx(idx);
                          setAvatarKeyframeIdx(0);
                          setAvatarPlaying(true);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold min-h-[40px] border transition-colors ${
                          idx === activeSignIdx
                            ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                            : 'bg-[#F8FAF9] dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] border-[#E2EBE6] dark:border-[#223B32] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
                        }`}
                      >
                        {idx + 1}. {sign.gloss}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* 4 Linguistic Parameters of Active Sign (layout-stable skeleton while loading) */}
            {linguisticDataLoading ? (
              <div
                aria-hidden="true"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EEF4F1] dark:border-[#223B32] animate-pulse"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#FAFCFB] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3 space-y-2"
                  >
                    <div className="h-3.5 w-1/2 rounded bg-[#DCE7E1] dark:bg-[#1F382F]" />
                    <div className="h-3 w-5/6 rounded bg-[#E6EFEA] dark:bg-[#172B24]" />
                  </div>
                ))}
              </div>
            ) : (
              selectedLang.avatarSupported &&
              activeAvatarSign && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EEF4F1] dark:border-[#223B32] text-xs sm:text-sm">
                  <div className="rounded-xl bg-[#FAFCFB] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                    <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                      {uiLanguage === 'ff' ? 'Sifaa junngo' : 'Configuration de la main'}
                    </dt>
                    <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{activeAvatarSign.handshapeDescFr}</dd>
                  </div>
                  <div className="rounded-xl bg-[#FAFCFB] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                    <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                      {uiLanguage === 'ff' ? 'Nokku' : 'Emplacement'}
                    </dt>
                    <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{activeAvatarSign.locationDescFr}</dd>
                  </div>
                  <div className="rounded-xl bg-[#FAFCFB] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                    <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                      {uiLanguage === 'ff' ? 'Dille' : 'Mouvement'}
                    </dt>
                    <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{activeAvatarSign.movementDescFr}</dd>
                  </div>
                  <div className="rounded-xl bg-[#FAFCFB] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                    <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                      {uiLanguage === 'ff' ? 'Yeeso e gite' : 'Expression faciale'}
                    </dt>
                    <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{activeAvatarSign.expressionDescFr}</dd>
                  </div>
                </dl>
              )
            )}
          </div>

          {/* Right / Bottom Controls: Text input OR Honest Disabled State */}
          <div className="lg:col-span-5 bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4">
            {!selectedLang.avatarSupported ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#FEF3C7]/70 dark:bg-[#D4AF37]/20 border border-[#D4AF37]/50 dark:border-[#D4AF37]/35 p-4 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-[#92400E] dark:text-[#FDE047] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="font-semibold text-sm sm:text-base text-[#78350F] dark:text-[#FDE047]">
                        {t.accAvatarUnsupportedTitle}
                      </h3>
                      <p className={`${mutedScale} text-[#78350F] dark:text-[#FDE68A]`}>
                        {uiLanguage === 'ff'
                          ? selectedLang.honestyNoteFf
                          : selectedLang.honestyNoteFr}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedLangId('lsf')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white font-semibold text-sm hover:bg-[#053D2E] dark:hover:bg-[#10B981] transition-colors min-h-[44px]"
                  >
                    <Hand className="w-4 h-4" />
                    <span>
                      {uiLanguage === 'ff'
                        ? 'Huutoro LSF (kelme tabitinaaɗe)'
                        : 'Essayer avec la LSF (lexique de base validé)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab('sign_to_text')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] font-semibold text-sm hover:bg-[#DCE7E1] dark:hover:bg-[#1F382F] transition-colors min-h-[44px]"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{t.accAacTitle}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <label
                    htmlFor="acc-avatar-text"
                    className="block font-semibold text-sm text-[#0F1F1A] dark:text-[#ECFDF5]"
                  >
                    {uiLanguage === 'ff'
                      ? `Winndu binndol ngam ${selectedLang.code}`
                      : `Texte à traduire en ${selectedLang.code}`}
                  </label>
                  <textarea
                    id="acc-avatar-text"
                    rows={3}
                    value={avatarInput}
                    onChange={(e) => setAvatarInput(e.target.value)}
                    placeholder={t.accAvatarPlaceholder}
                    className={`w-full rounded-xl border border-[#D4E3DC] dark:border-[#2C4D41] bg-[#FAFCFB] dark:bg-[#152923] px-3.5 py-3 text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981] ${bodyScale}`}
                  />
                  <button
                    type="button"
                    disabled={linguisticDataLoading}
                    onClick={() => handleRunAvatarMatch()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white font-semibold text-sm hover:bg-[#053D2E] dark:hover:bg-[#10B981] transition-colors min-h-[46px] disabled:opacity-60"
                  >
                    {linguisticDataLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    <span>
                      {linguisticDataLoading
                        ? uiLanguage === 'ff'
                          ? 'Nana ƴeewtoo…'
                          : 'Vérification des signes…'
                        : t.accAvatarTranslateBtn}
                    </span>
                  </button>
                </div>

                {/* Honest feedback for unmatched words or zero match */}
                {!linguisticDataLoading &&
                  avatarInput.trim().length > 0 &&
                  matchResult.matchedSigns.length === 0 && (
                    <div className="rounded-xl bg-[#FEF3C7]/75 dark:bg-[#D4AF37]/20 border border-[#D4AF37]/50 dark:border-[#D4AF37]/35 p-3.5 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-[#92400E] dark:text-[#FDE047] shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-[#78350F] dark:text-[#FDE68A]">{t.accAvatarNoMatch}</p>
                    </div>
                  )}

                {!linguisticDataLoading &&
                  matchResult.matchedSigns.length > 0 &&
                  matchResult.unmatchedWords.length > 0 && (
                  <div className="rounded-xl bg-[#FEF3C7]/65 dark:bg-[#D4AF37]/20 border border-[#D4AF37]/50 dark:border-[#D4AF37]/35 p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#78350F] dark:text-[#FDE047]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{t.accAvatarUnmatchedWarning}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#78350F] dark:text-[#FDE68A] font-medium">
                      {matchResult.unmatchedWords.join(' · ')}
                    </p>
                  </div>
                )}

                {/* Validated starter vocabulary buttons for this exact sign language */}
                <div className="space-y-2 pt-2 border-t border-[#EEF4F1] dark:border-[#223B32]">
                  <div className="text-xs font-semibold text-[#475569] dark:text-[#9AB2A7]">
                    {uiLanguage === 'ff'
                      ? `Maandeeji tabitinaaɗi e ${selectedLang.code} (${langSigns.length}) :`
                      : `Signes validés disponibles en ${selectedLang.code} (${langSigns.length}) :`}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {langSigns.map((sign) => (
                      <button
                        key={sign.id}
                        type="button"
                        onClick={() =>
                          handleRunAvatarMatch(
                            uiLanguage === 'ff' ? sign.pulaarLabel.split('/')[0].trim() : sign.frLabel.split('/')[0].trim()
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-[#F3F8F5] dark:bg-[#152923] hover:bg-[#E2EFE8] dark:hover:bg-[#1F382F] text-[#064E3B] dark:text-[#6EE7B7] border border-[#D4E3DC] dark:border-[#2C4D41] text-xs sm:text-sm font-medium transition-colors min-h-[40px]"
                      >
                        {uiLanguage === 'ff' ? sign.pulaarLabel : sign.frLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: DEMONSTRATION VIDEOS + LOCAL CAMERA VIDEO RECORDER             */}
      {/* ===================================================================== */}
      {subTab === 'videos' && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg text-[#0F1F1A] dark:text-[#ECFDF5]">
                {t.accVideosTitle} · {selectedLang.code}
              </h2>
              <p className={`${mutedScale} text-[#475569] dark:text-[#9AB2A7]`}>{t.accVideosSubtitle}</p>
            </div>

            <SignVideoPlayer
              language={selectedLang}
              videos={videosForSelectedLang}
              uiLanguage={uiLanguage}
              largeText={largeText}
              onDeleteLocalVideo={handleDeleteClip}
            />
          </section>

          {/* Local Camera Video Recorder for Authentic Deaf Signer Demonstrations */}
          <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F1F1A] dark:text-[#ECFDF5]">
                  {t.accRecordVideoTitle}
                </h3>
                <p className={`${mutedScale} text-[#475569] dark:text-[#9AB2A7]`}>{t.accRecordVideoSubtitle}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={recLabel}
                onChange={(e) => setRecLabel(e.target.value)}
                placeholder={
                  uiLanguage === 'ff'
                    ? `Innde maande (yeru : Jam waali - ${selectedLang.code})`
                    : `Nom du signe filmé (ex. Bonjour - ${selectedLang.code})`
                }
                className="flex-1 rounded-xl border border-[#D4E3DC] dark:border-[#2C4D41] bg-[#FAFCFB] dark:bg-[#152923] px-3.5 py-2.5 text-sm text-[#0F1F1A] dark:text-[#ECFDF5] placeholder:text-[#64748B] dark:placeholder:text-[#86A195] min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981]"
              />
              <button
                type="button"
                onClick={() => void handleToggleVideoRecording()}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors min-h-[44px] shrink-0 ${
                  recActive
                    ? 'bg-red-700 text-white hover:bg-red-800'
                    : 'bg-[#064E3B] dark:bg-[#059669] text-white hover:bg-[#053D2E] dark:hover:bg-[#10B981]'
                }`}
              >
                {recActive ? <Square className="w-4 h-4 fill-current" /> : <Camera className="w-4 h-4" />}
                <span>
                  {recActive
                    ? `${t.accRecordStop} (${recSeconds}s)`
                    : t.accRecordStart}
                </span>
              </button>
            </div>

            {recError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-xs sm:text-sm text-red-800 dark:text-red-200">
                {recError}
              </div>
            )}

            {recActive && (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-w-xl border border-[#D4E3DC] dark:border-[#223B32]">
                <video
                  ref={recVideoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className="absolute top-3 left-3 rounded-lg bg-red-700/90 text-white text-xs font-semibold px-2.5 py-1">
                  REC · {recSeconds}s · {selectedLang.code}
                </div>
              </div>
            )}

            {recordedClips.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {recordedClips.map((clip) => (
                  <div
                    key={clip.id}
                    className="rounded-xl border border-[#E2EBE6] dark:border-[#223B32] bg-[#FAFCFB] dark:bg-[#152923] p-3 space-y-2.5"
                  >
                    <video
                      src={clip.url}
                      controls
                      playsInline
                      className="w-full rounded-lg bg-black aspect-video object-cover"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#0F1F1A] dark:text-[#ECFDF5] truncate">
                          {clip.label}
                        </div>
                        <div className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                          {clip.languageCode} · {clip.createdAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={clip.url}
                          download={`${clip.label.replace(/\s+/g, '_').toLowerCase()}.webm`}
                          aria-label="Télécharger la vidéo"
                          className="p-2 rounded-lg text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] min-h-[40px] min-w-[40px] flex items-center justify-center"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteClip(clip.id)}
                          aria-label="Supprimer la vidéo"
                          className="p-2 rounded-lg text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 min-h-[40px] min-w-[40px] flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: SIGN -> TEXT HONESTY + DIRECT AAC COMMUNICATION BOARD          */}
      {/* ===================================================================== */}
      {subTab === 'sign_to_text' && (
        <div className="space-y-6">
          {/* Section A: Honest Sign-to-Text Status & Camera Framing Check */}
          <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-lg text-[#0F1F1A] dark:text-[#ECFDF5]">
                  {t.accSignToTextTitle}
                </h2>
                <p className="text-xs sm:text-sm font-medium text-[#92400E] dark:text-[#FDE047]">
                  {t.accSignToTextHonestyTitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleToggleFramingCamera()}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors min-h-[44px] shrink-0 ${
                  framingCamActive
                    ? 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#DCE7E1] dark:hover:bg-[#1F382F]'
                    : 'bg-[#064E3B] dark:bg-[#059669] text-white hover:bg-[#053D2E] dark:hover:bg-[#10B981]'
                }`}
              >
                {framingCamActive ? (
                  <CameraOff className="w-4 h-4" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                <span>{framingCamActive ? t.accCameraStopBtn : t.accCameraTestBtn}</span>
              </button>
            </div>

            <div className="rounded-xl bg-[#FEF3C7]/65 dark:bg-[#D4AF37]/20 border border-[#D4AF37]/50 dark:border-[#D4AF37]/35 p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#92400E] dark:text-[#FDE047] shrink-0 mt-0.5" />
              <p className={`${mutedScale} text-[#78350F] dark:text-[#FDE68A]`}>{t.accSignToTextHonestyBody}</p>
            </div>

            {framingCamError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-xs sm:text-sm text-red-800 dark:text-red-200">
                {framingCamError}
              </div>
            )}

            {framingCamActive && (
              <div className="space-y-2">
                <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-w-xl border border-[#D4E3DC] dark:border-[#223B32]">
                  <video
                    ref={framingVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  {/* Signing-space framing guide overlay */}
                  <div
                    className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-[#FDE047]/80"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 inset-x-3 rounded-lg bg-black/75 text-white text-xs px-3 py-2 text-center">
                    {uiLanguage === 'ff'
                      ? 'Ƴeewndo kameraa tan (alaa firo e koye mum · wideyoo yaltataa kaɓirgal maa).'
                      : 'Aperçu de cadrage local uniquement · Aucune traduction automatique simulée.'}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Section B: Practical Direct Communication (AAC) for Non-Speaking / Deaf Users */}
          <section className="bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg text-[#0F1F1A] dark:text-[#ECFDF5]">
                {t.accAacTitle}
              </h2>
              <p className={`${mutedScale} text-[#475569] dark:text-[#9AB2A7]`}>{t.accAacSubtitle}</p>
            </div>

            {/* Quick bilingual communication cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_COMMUNICATION_CARDS.map((card) => {
                const label = uiLanguage === 'ff' ? card.ff : card.fr;
                const secondary = uiLanguage === 'ff' ? card.fr : card.ff;
                const isSelected = aacMessage === label;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setAacMessage(label)}
                    className={`text-left rounded-xl p-3.5 border transition-colors min-h-[56px] space-y-1 ${
                      isSelected
                        ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                        : 'bg-[#FAFCFB] dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] border-[#E2EBE6] dark:border-[#223B32] hover:bg-[#F3F8F5] dark:hover:bg-[#1A332A]'
                    }`}
                  >
                    <div className={`${bodyScale} font-semibold`}>{label}</div>
                    <div
                      className={`text-xs ${
                        isSelected ? 'text-white/80' : 'text-[#475569] dark:text-[#9AB2A7]'
                      }`}
                    >
                      {secondary}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom message editor + high-utility mobile actions */}
            <div className="space-y-3 pt-2 border-t border-[#EEF4F1] dark:border-[#223B32]">
              <label
                htmlFor="acc-aac-input"
                className="block text-xs font-semibold text-[#475569] dark:text-[#9AB2A7]"
              >
                {uiLanguage === 'ff'
                  ? 'Konngol holliteteengol walla neldude :'
                  : 'Message à afficher en grand écran ou envoyer :'}
              </label>
              <textarea
                id="acc-aac-input"
                rows={3}
                value={aacMessage}
                onChange={(e) => setAacMessage(e.target.value)}
                className={`w-full rounded-xl border border-[#D4E3DC] dark:border-[#2C4D41] bg-[#FAFCFB] dark:bg-[#152923] px-3.5 py-3 text-[#0F1F1A] dark:text-[#ECFDF5] focus:outline-none focus:ring-2 focus:ring-[#064E3B] dark:focus:ring-[#10B981] ${bodyScale}`}
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!aacMessage.trim()}
                  onClick={() => setAacFullscreenOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white font-semibold text-sm hover:bg-[#053D2E] dark:hover:bg-[#10B981] transition-colors min-h-[44px] disabled:opacity-45"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{t.accAacFullscreenBtn}</span>
                </button>

                <button
                  type="button"
                  disabled={!aacMessage.trim()}
                  onClick={() => onSendTextToChat(aacMessage.trim())}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#052E22] font-semibold text-sm hover:bg-[#EAB308] transition-colors min-h-[44px] disabled:opacity-45"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.accAacSendToChatBtn}</span>
                </button>

                {aacMessage.trim() && (
                  <SpeakButton
                    text={aacMessage.trim()}
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    textLanguage={uiLanguage === 'ff' ? 'ff' : 'fr'}
                    billingToken={billingToken}
                    showReplay={false}
                  />
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Fullscreen High-Contrast Phone Communication Card Modal */}
      {aacFullscreenOpen && (
        <div
          className={`fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 transition-colors ${
            aacHighContrastDark
              ? 'bg-[#051B14] text-white'
              : 'bg-white text-[#064E3B]'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={t.accAacFullscreenBtn}
        >
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setAacHighContrastDark((d) => !d)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] border ${
                aacHighContrastDark
                  ? 'border-white/30 text-white hover:bg-white/10'
                  : 'border-[#064E3B]/25 text-[#064E3B] hover:bg-[#EEF4F1]'
              }`}
            >
              {uiLanguage === 'ff' ? 'Waylu noone' : 'Inverser le contraste'}
            </button>

            <button
              type="button"
              onClick={() => setAacFullscreenOpen(false)}
              aria-label="Fermer l'affichage grand écran"
              className={`p-3 rounded-xl min-h-[48px] min-w-[48px] flex items-center justify-center ${
                aacHighContrastDark
                  ? 'bg-white/15 text-white hover:bg-white/25'
                  : 'bg-[#EEF4F1] text-[#064E3B] hover:bg-[#DCE7E1]'
              }`}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center text-center px-2">
            <p className="font-display font-bold text-3xl sm:text-5xl md:text-6xl leading-tight max-w-4xl break-words">
              {aacMessage}
            </p>
          </div>

          <div className="text-center text-xs sm:text-sm opacity-75">
            Pulaagu · {t.accAacTitle}
          </div>
        </div>
      )}
    </div>
  );
};
