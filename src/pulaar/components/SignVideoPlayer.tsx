// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Info,
  Maximize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Subtitles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SigningAvatar } from './SigningAvatar';
import { VALIDATED_SIGNS } from '../data/signLanguages';
import type {
  SignLanguageProfile,
  SignVideoCategory,
  SignVideoItem,
  UILanguage,
  ValidatedSignEntry,
} from '../types/pulaar';

interface SignVideoPlayerProps {
  language: SignLanguageProfile;
  videos: SignVideoItem[];
  uiLanguage: UILanguage;
  largeText?: boolean;
  onDeleteLocalVideo?: (videoId: string) => void;
}

type CategoryFilter = 'all' | SignVideoCategory;

const SPEED_OPTIONS: (0.5 | 1)[] = [0.5, 1];

function formatTimeSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const SignVideoPlayer: React.FC<SignVideoPlayerProps> = ({
  language,
  videos,
  uiLanguage,
  largeText = false,
  onDeleteLocalVideo,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id || '');
  const [isPlaying, setIsPlaying] = useState(true);
  const [loop, setLoop] = useState(true);
  const [playbackRate, setPlaybackRate] = useState<0.5 | 1>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [muted, setMuted] = useState(true);
  const [videoLoadFailed, setVideoLoadFailed] = useState(false);

  // Native HTML5 <video> progress
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const [mediaTime, setMediaTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);

  // Interactive animated demo progress (0..1)
  const [demoProgress, setDemoProgress] = useState(0);

  const categoryLabels: Record<CategoryFilter, string> = useMemo(
    () =>
      uiLanguage === 'ff'
        ? {
            all: 'Fof',
            salutation: 'Calminaali',
            politesse: 'Teddungal',
            besoin: 'Haajuuji',
            reponse: 'Jaabaaji',
            famille: 'Galle',
          }
        : {
            all: 'Tous',
            salutation: 'Salutations',
            politesse: 'Politesse',
            besoin: 'Besoins',
            reponse: 'Réponses',
            famille: 'Famille',
          },
    [uiLanguage]
  );

  const availableCategories = useMemo(() => {
    const present = new Set<SignVideoCategory>();
    videos.forEach((v) => present.add(v.category));
    return (['salutation', 'politesse', 'reponse', 'besoin', 'famille'] as SignVideoCategory[]).filter(
      (c) => present.has(c)
    );
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (categoryFilter === 'all') return videos;
    return videos.filter((v) => v.category === categoryFilter);
  }, [videos, categoryFilter]);

  const activeVideo: SignVideoItem | null = useMemo(() => {
    if (filteredVideos.length === 0) return null;
    return filteredVideos.find((v) => v.id === selectedVideoId) || filteredVideos[0];
  }, [filteredVideos, selectedVideoId]);

  const linkedSign: ValidatedSignEntry | null = useMemo(() => {
    if (!activeVideo?.linkedSignId) return null;
    return VALIDATED_SIGNS.find((s) => s.id === activeVideo.linkedSignId) || null;
  }, [activeVideo]);

  const useNativeVideo = Boolean(activeVideo?.videoUrl && !videoLoadFailed);

  // Reset category filter when switching sign language
  useEffect(() => {
    setCategoryFilter('all');
    setSelectedVideoId(videos[0]?.id || '');
    setDemoProgress(0);
    setMediaTime(0);
    setVideoLoadFailed(false);
    setIsPlaying(Boolean(videos[0]));
  }, [language.id, videos]);

  // Reset playback state when choosing another video
  useEffect(() => {
    setDemoProgress(0);
    setMediaTime(0);
    setVideoLoadFailed(false);
  }, [activeVideo?.id]);

  // Sync HTML5 <video> element playback rate, loop, muted, play/pause
  useEffect(() => {
    const el = htmlVideoRef.current;
    if (!useNativeVideo || !el) return;
    el.playbackRate = playbackRate;
    el.loop = loop;
    el.muted = muted;
    if (isPlaying) {
      void el.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      el.pause();
    }
  }, [useNativeVideo, playbackRate, loop, muted, isPlaying, activeVideo?.id]);

  // Smooth RAF timeline for animated sign demonstration mode
  useEffect(() => {
    if (useNativeVideo || !isPlaying || !linkedSign) return;
    let rafId = 0;
    let lastTs = performance.now();
    const totalMs = Math.max(900, linkedSign.durationMs) / playbackRate;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      setDemoProgress((prev) => {
        const next = prev + dt / totalMs;
        if (next >= 1) {
          if (loop) {
            return next % 1;
          }
          setIsPlaying(false);
          return 1;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [useNativeVideo, isPlaying, linkedSign, playbackRate, loop]);

  const activeKeyframeIndex = useMemo(() => {
    if (!linkedSign || linkedSign.keyframes.length === 0) return 0;
    const count = linkedSign.keyframes.length;
    return Math.min(count - 1, Math.floor(demoProgress * count));
  }, [linkedSign, demoProgress]);

  const activeKeyframe = linkedSign?.keyframes[activeKeyframeIndex] || null;

  const displayDurationSec = useNativeVideo
    ? mediaDuration || activeVideo?.durationSec || 0
    : linkedSign
    ? linkedSign.durationMs / 1000
    : activeVideo?.durationSec || 0;

  const displayCurrentSec = useNativeVideo
    ? mediaTime
    : demoProgress * displayDurationSec;

  const handleSeek = (ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (useNativeVideo && htmlVideoRef.current && displayDurationSec > 0) {
      htmlVideoRef.current.currentTime = clamped * displayDurationSec;
      setMediaTime(clamped * displayDurationSec);
    } else {
      setDemoProgress(clamped);
    }
  };

  const handleReplay = () => {
    handleSeek(0);
    setIsPlaying(true);
  };

  const handleStep = (direction: -1 | 1) => {
    setIsPlaying(false);
    if (useNativeVideo && htmlVideoRef.current && displayDurationSec > 0) {
      const nextTime = Math.max(
        0,
        Math.min(displayDurationSec, htmlVideoRef.current.currentTime + direction * 0.4)
      );
      htmlVideoRef.current.currentTime = nextTime;
      setMediaTime(nextTime);
    } else if (linkedSign && linkedSign.keyframes.length > 0) {
      const count = linkedSign.keyframes.length;
      const nextIdx = (activeKeyframeIndex + direction + count) % count;
      setDemoProgress(nextIdx / count);
    }
  };

  const handleToggleFullscreen = () => {
    const target = playerContainerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => undefined);
    } else {
      void target.requestFullscreen?.().catch(() => undefined);
    }
  };

  const bodyScale = largeText ? 'text-base sm:text-lg leading-relaxed' : 'text-sm leading-relaxed';
  const mutedScale = largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm';

  if (videos.length === 0 || !activeVideo) {
    return (
      <div className="rounded-2xl bg-[#F8FAF9] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-5 space-y-2">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#064E3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-semibold text-sm sm:text-base text-[#0F1F1A] dark:text-[#ECFDF5]">
              {uiLanguage === 'ff'
                ? `Alaa wideyoo tabitinaaɗo tawo ngam ${language.code}`
                : `Aucune vidéo de démonstration validée pour ${language.code}`}
            </h3>
            <p className={`${mutedScale} text-[#475569] dark:text-[#9AB2A7]`}>
              {uiLanguage === 'ff'
                ? 'Pulaagu waɗataa firo fenaande. Aɗa waawi nanngude wideyoo maa e kameraa les ɗoo, walla cuɓo-ɗaa LSF ngam yiyde yeruuji maandeeji.'
                : 'Pulaagu ne substitue pas la LSF aux langues des signes africaines sans validation. Enregistrez une démonstration locale ci-dessous ou sélectionnez LSF, LSS, LSG ou LaSiMa pour visualiser les gestes disponibles.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Category filter bar (only shown when >= 2 categories exist) */}
      {availableCategories.length > 1 && (
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="group"
          aria-label={uiLanguage === 'ff' ? 'Suɓo fannu' : 'Filtrer par catégorie de geste'}
        >
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap min-h-[40px] border transition-colors ${
              categoryFilter === 'all'
                ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                : 'bg-[#FAFCFB] dark:bg-[#152923] text-[#334155] dark:text-[#B4C8BF] border-[#E2EBE6] dark:border-[#223B32] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
            }`}
          >
            {categoryLabels.all} ({videos.length})
          </button>
          {availableCategories.map((cat) => {
            const count = videos.filter((v) => v.category === cat).length;
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap min-h-[40px] border transition-colors ${
                  active
                    ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                    : 'bg-[#FAFCFB] dark:bg-[#152923] text-[#334155] dark:text-[#B4C8BF] border-[#E2EBE6] dark:border-[#223B32] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F]'
                }`}
              >
                {categoryLabels[cat]} ({count})
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Video Player Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div
            ref={playerContainerRef}
            className="rounded-2xl bg-[#0B1914] border border-[#19332A] overflow-hidden text-white"
          >
            {/* Top info bar */}
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-[#FDE047] shrink-0">{language.code}</span>
                <span className="text-white/40">·</span>
                <span className="font-semibold text-white truncate">
                  {activeVideo.gloss}
                </span>
                {activeVideo.regionTagFr && (
                  <>
                    <span className="text-white/40 hidden sm:inline">·</span>
                    <span className="text-white/70 truncate hidden sm:inline">
                      {uiLanguage === 'ff'
                        ? activeVideo.regionTagFf || activeVideo.regionTagFr
                        : activeVideo.regionTagFr}
                    </span>
                  </>
                )}
              </div>

              <span className="text-white/75 font-mono tabular-nums shrink-0">
                {isPlaying
                  ? uiLanguage === 'ff'
                    ? 'Nana janga'
                    : 'Lecture'
                  : uiLanguage === 'ff'
                  ? 'Dartinaama'
                  : 'Pause'}
                {' · '}
                {playbackRate === 0.5 ? '0,5×' : '1×'}
                {' · '}
                {formatTimeSec(displayCurrentSec)} / {formatTimeSec(displayDurationSec)}
              </span>
            </div>

            {/* Viewport: Native HTML5 <video> OR Validated Interactive Gesture Stage */}
            <div className="relative bg-[#07110D] p-3 sm:p-4">
              {useNativeVideo ? (
                <video
                  ref={htmlVideoRef}
                  src={activeVideo.videoUrl}
                  poster={activeVideo.posterUrl}
                  playsInline
                  muted={muted}
                  loop={loop}
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur)) setMediaDuration(dur);
                    e.currentTarget.playbackRate = playbackRate;
                  }}
                  onTimeUpdate={(e) => setMediaTime(e.currentTarget.currentTime)}
                  onEnded={() => {
                    if (!loop) setIsPlaying(false);
                  }}
                  onError={() => {
                    if (linkedSign) {
                      setVideoLoadFailed(true);
                    }
                  }}
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-full rounded-xl bg-black aspect-video object-contain cursor-pointer"
                />
              ) : (
                <div
                  onClick={() => setIsPlaying((p) => !p)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setIsPlaying((p) => !p);
                    }
                  }}
                  aria-label={isPlaying ? 'Mettre en pause' : 'Lire la démonstration'}
                >
                  <SigningAvatar
                    activeSign={linkedSign}
                    keyframeIndex={activeKeyframeIndex}
                    speedMultiplier={playbackRate}
                    uiLanguage={uiLanguage}
                    showMotionGuide
                  />
                </div>
              )}

              {/* Bilingual Subtitle Overlay */}
              {showCaptions && (
                <div className="mt-3 rounded-xl bg-white/10 px-3.5 py-2.5 space-y-0.5">
                  <p className="text-sm sm:text-base font-medium text-white">
                    {activeKeyframe
                      ? uiLanguage === 'ff'
                        ? activeKeyframe.captionFf
                        : activeKeyframe.captionFr
                      : uiLanguage === 'ff'
                      ? activeVideo.descriptionFf
                      : activeVideo.descriptionFr}
                  </p>
                  <p className="text-xs text-white/75">
                    FR : {activeVideo.titleFr} · Pulaar : {activeVideo.titleFf}
                  </p>
                </div>
              )}
            </div>

            {/* Scrubber & Step Chapters */}
            <div className="px-4 pt-1 pb-3.5 space-y-3 bg-[#0E211B]">
              <div className="space-y-1.5">
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round(
                    (displayDurationSec > 0 ? displayCurrentSec / displayDurationSec : 0) * 1000
                  )}
                  onChange={(e) => handleSeek(Number(e.target.value) / 1000)}
                  aria-label={
                    uiLanguage === 'ff' ? 'Wakkati wideyoo' : 'Progression de la vidéo'
                  }
                  className="w-full accent-[#D4AF37] cursor-pointer h-2"
                />

                {/* Step chapter buttons for multi-step animated gestures */}
                {!useNativeVideo && linkedSign && linkedSign.keyframes.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {linkedSign.keyframes.map((_, idx) => {
                      const isStepActive = idx === activeKeyframeIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setIsPlaying(false);
                            setDemoProgress(idx / linkedSign.keyframes.length);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors min-h-[34px] ${
                            isStepActive
                              ? 'bg-[#D4AF37] text-[#052E22]'
                              : 'bg-white/10 text-white/80 hover:bg-white/20'
                          }`}
                        >
                          {uiLanguage === 'ff' ? `Daawe ${idx + 1}` : `Étape ${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Player Control Bar (>= 44px touch targets) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isPlaying && displayDurationSec > 0 && displayCurrentSec >= displayDurationSec - 0.05) {
                        handleReplay();
                      } else {
                        setIsPlaying((p) => !p);
                      }
                    }}
                    aria-label={
                      isPlaying
                        ? uiLanguage === 'ff'
                          ? 'Dartin wideyoo'
                          : 'Mettre en pause'
                        : uiLanguage === 'ff'
                        ? 'Jangu wideyoo'
                        : 'Lancer la lecture'
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4AF37] text-[#052E22] font-semibold text-sm hover:bg-[#EAB308] transition-colors min-h-[44px]"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>
                      {isPlaying
                        ? uiLanguage === 'ff'
                          ? 'Dartin'
                          : 'Pause'
                        : uiLanguage === 'ff'
                        ? 'Jangu'
                        : 'Lecture'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label={uiLanguage === 'ff' ? 'Daawe ɓennuɗe' : 'Étape précédente'}
                    title={uiLanguage === 'ff' ? 'Daawe ɓennuɗe' : 'Étape précédente'}
                    className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label={uiLanguage === 'ff' ? 'Daawe garooje' : 'Étape suivante'}
                    title={uiLanguage === 'ff' ? 'Daawe garooje' : 'Étape suivante'}
                    className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label={uiLanguage === 'ff' ? 'Rutto' : 'Rejouer'}
                    title={uiLanguage === 'ff' ? 'Rutto' : 'Rejouer'}
                    className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  {/* Explicit Speed Selector: 0.5x (Slow motion) & 1x (Normal) */}
                  <div
                    className="inline-flex items-center rounded-xl bg-white/10 p-1 gap-1"
                    role="group"
                    aria-label={uiLanguage === 'ff' ? 'Yaawre' : 'Vitesse de lecture'}
                  >
                    {SPEED_OPTIONS.map((rate) => {
                      const active = playbackRate === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPlaybackRate(rate)}
                          className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold min-h-[38px] transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#064E3B] shadow-sm'
                              : 'text-white/85 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {rate === 0.5
                            ? uiLanguage === 'ff'
                              ? '0,5× Seeɗa'
                              : '0,5× Ralenti'
                            : '1× Normal'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLoop((l) => !l)}
                    aria-pressed={loop}
                    aria-label={uiLanguage === 'ff' ? 'Ruttude' : 'Lecture en boucle'}
                    title={uiLanguage === 'ff' ? 'Ruttude' : 'Lecture en boucle'}
                    className={`p-2.5 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors ${
                      loop
                        ? 'bg-white/20 text-[#FDE047]'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCaptions((c) => !c)}
                    aria-pressed={showCaptions}
                    aria-label={uiLanguage === 'ff' ? 'Binndi les' : 'Sous-titres'}
                    title={uiLanguage === 'ff' ? 'Binndi les' : 'Sous-titres'}
                    className={`p-2.5 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors ${
                      showCaptions
                        ? 'bg-white/20 text-[#FDE047]'
                        : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    <Subtitles className="w-4 h-4" />
                  </button>

                  {useNativeVideo && (
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? 'Activer le son' : 'Couper le son'}
                      className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={uiLanguage === 'ff' ? 'Yaynirde mawnde' : 'Plein écran'}
                    title={uiLanguage === 'ff' ? 'Yaynirde mawnde' : 'Plein écran'}
                    className="p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Active Video Details & 4 Linguistic Parameters */}
          <div className="rounded-2xl bg-[#FAFCFB] dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F1F1A] dark:text-[#ECFDF5]">
                  {uiLanguage === 'ff' ? activeVideo.titleFf : activeVideo.titleFr}
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#9AB2A7]">
                  {uiLanguage === 'ff' ? activeVideo.signerCreditFf : activeVideo.signerCreditFr}
                  {' · '}
                  {activeVideo.validationStatus === 'validated'
                    ? uiLanguage === 'ff'
                      ? 'Tabitinaama'
                      : 'Geste documenté et validé'
                    : uiLanguage === 'ff'
                    ? 'Nana fadi tabitingol renndo'
                    : 'Revue communautaire recommandée'}
                </p>
              </div>

              {activeVideo.isLocalRecording && activeVideo.videoUrl && (
                <div className="flex items-center gap-1.5">
                  <a
                    href={activeVideo.videoUrl}
                    download={`${activeVideo.titleFr.replace(/\s+/g, '_').toLowerCase()}.webm`}
                    aria-label="Télécharger la vidéo"
                    className="p-2 rounded-xl border border-[#D4E3DC] dark:border-[#2C4D41] bg-white dark:bg-[#10201B] text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#EEF4F1] dark:hover:bg-[#1F382F] min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  {onDeleteLocalVideo && (
                    <button
                      type="button"
                      onClick={() => onDeleteLocalVideo(activeVideo.id)}
                      aria-label="Supprimer l'enregistrement local"
                      className="p-2 rounded-xl border border-red-200 dark:border-red-800 bg-white dark:bg-[#10201B] text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <p className={`${bodyScale} text-[#334155] dark:text-[#B4C8BF]`}>
              {uiLanguage === 'ff' ? activeVideo.descriptionFf : activeVideo.descriptionFr}
            </p>

            {linkedSign && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E2EBE6] dark:border-[#223B32] text-xs sm:text-sm">
                <div className="rounded-xl bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                  <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? 'Sifaa junngo' : 'Configuration de la main'}
                  </dt>
                  <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{linkedSign.handshapeDescFr}</dd>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                  <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? 'Nokku' : 'Emplacement'}
                  </dt>
                  <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{linkedSign.locationDescFr}</dd>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                  <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? 'Dille' : 'Mouvement'}
                  </dt>
                  <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{linkedSign.movementDescFr}</dd>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#10201B] border border-[#E2EBE6] dark:border-[#223B32] p-3">
                  <dt className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? 'Yeeso e gite' : 'Expression faciale'}
                  </dt>
                  <dd className="text-[#334155] dark:text-[#B4C8BF] mt-0.5">{linkedSign.expressionDescFr}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

        {/* Playlist of Gestures for the Selected Sign Language */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-[#9AB2A7]">
            <span>
              {uiLanguage === 'ff'
                ? `Doggol wideyooji · ${language.code} (${filteredVideos.length})`
                : `Exemples de gestes · ${language.code} (${filteredVideos.length})`}
            </span>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredVideos.map((item) => {
              const selected = item.id === activeVideo.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedVideoId(item.id);
                    setIsPlaying(true);
                  }}
                  aria-current={selected ? 'true' : undefined}
                  className={`w-full text-left rounded-xl p-3.5 border transition-colors min-h-[60px] flex items-center justify-between gap-3 ${
                    selected
                      ? 'bg-[#064E3B] dark:bg-[#059669] text-white border-[#064E3B] dark:border-[#059669]'
                      : 'bg-[#FAFCFB] dark:bg-[#152923] text-[#0F1F1A] dark:text-[#ECFDF5] border-[#E2EBE6] dark:border-[#223B32] hover:bg-[#F3F8F5] dark:hover:bg-[#1A332A]'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-semibold text-sm truncate flex items-center gap-1.5">
                      {item.validationStatus === 'validated' && (
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            selected ? 'text-[#FDE047]' : 'text-[#059669] dark:text-[#34D399]'
                          }`}
                        />
                      )}
                      <span className="truncate">
                        {uiLanguage === 'ff' ? item.titleFf : item.titleFr}
                      </span>
                    </div>
                    <div
                      className={`text-xs truncate ${
                        selected ? 'text-white/80' : 'text-[#475569] dark:text-[#9AB2A7]'
                      }`}
                    >
                      {item.gloss} · {categoryLabels[item.category]} ·{' '}
                      {uiLanguage === 'ff' ? item.titleFr : item.titleFf}
                    </div>
                  </div>
                  <Play
                    className={`w-4 h-4 shrink-0 ${
                      selected ? 'text-[#FDE047]' : 'text-[#064E3B] dark:text-[#6EE7B7]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
