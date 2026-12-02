// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic } from 'lucide-react';
import type { UILanguage } from '../types/pulaar';

interface VoiceWaveformBarsProps {
  /** Normalized 0..1 frequency band magnitudes (typically 16 values) */
  bands: number[];
  /** Overall mic input level 0..100 */
  level: number;
  active: boolean;
  processing?: boolean;
  theme?: 'light' | 'dark';
  barCount?: number;
  heightClass?: string;
}

/**
 * Compact symmetrical soundwave bars driven by Web Audio AnalyserNode frequency data,
 * used in tight headers and inline microphone test meters.
 */
export const VoiceWaveformBars: React.FC<VoiceWaveformBarsProps> = ({
  bands,
  level,
  active,
  processing = false,
  theme = 'light',
  barCount = 20,
  heightClass = 'h-9',
}) => {
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    if (!active && !processing) return;
    const interval = window.setInterval(() => {
      setPulsePhase((p) => (p + 1) % 360);
    }, 90);
    return () => window.clearInterval(interval);
  }, [active, processing]);

  const bars = Array.from({ length: barCount }, (_, idx) => {
    const center = (barCount - 1) / 2;
    const distNorm = Math.abs(idx - center) / Math.max(1, center);
    const envelope = 1 - distNorm * 0.42;

    if (processing) {
      const wave = 0.25 + 0.35 * Math.abs(Math.sin(pulsePhase * 0.18 + idx * 0.55));
      return Math.round(Math.max(16, Math.min(82, wave * envelope * 100)));
    }

    if (!active) {
      return 14;
    }

    const mirroredIdx = Math.round(Math.abs(idx - center));
    const bandValue =
      bands.length > 0 ? bands[mirroredIdx % bands.length] ?? 0 : Math.min(1, level / 100);

    const idleBreath = 0.12 + 0.08 * Math.sin(pulsePhase * 0.24 + idx * 0.65);
    const combined = Math.max(idleBreath, bandValue * 0.92 + (level / 100) * 0.22);
    return Math.round(Math.max(14, Math.min(100, combined * envelope * 100)));
  });

  const isPeak = level >= 18;

  return (
    <div
      className={`flex items-center justify-center gap-[3px] ${heightClass} select-none`}
      aria-hidden="true"
    >
      {bars.map((pct, idx) => {
        const isCenterAccent =
          idx >= Math.floor(barCount * 0.35) && idx <= Math.ceil(barCount * 0.65);
        const barColor =
          theme === 'dark'
            ? processing
              ? 'bg-[#FDE047]/70'
              : isPeak && isCenterAccent
              ? 'bg-[#FDE047]'
              : 'bg-[#FDE047]/80'
            : processing
            ? 'bg-[#064E3B]/55 dark:bg-[#34D399]/60'
            : isPeak && isCenterAccent
            ? 'bg-[#D4AF37] dark:bg-[#FDE047]'
            : 'bg-[#064E3B] dark:bg-[#34D399]';

        return (
          <span
            key={idx}
            className={`w-[3px] sm:w-[3.5px] rounded-full transition-[height] duration-75 ease-out ${barColor}`}
            style={{ height: `${pct}%` }}
          />
        );
      })}
    </div>
  );
};

interface LiveAudioVisualizerCanvasProps {
  bands: number[];
  level: number;
  phase: 'listening' | 'transcribing';
}

/**
 * Smooth 60fps HTML5 Canvas acoustic visualizer combining:
 * - Soft mirrored spectrum bars driven by live microphone frequency bands
 * - Dual fluid harmonic sine waves (emerald + gold) reacting smoothly to speech amplitude
 */
const LiveAudioVisualizerCanvas: React.FC<LiveAudioVisualizerCanvasProps> = ({
  bands,
  level,
  phase,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bandsRef = useRef<number[]>(bands);
  const levelRef = useRef<number>(level);
  const phaseRef = useRef<'listening' | 'transcribing'>(phase);

  bandsRef.current = bands;
  levelRef.current = level;
  phaseRef.current = phase;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let time = 0;
    let smoothAmp = 0.14;
    const smoothedBands = new Array<number>(28).fill(0.12);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(180, Math.floor(rect.width));
      const h = Math.max(44, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const drawFrame = () => {
      const { w, h } = resize();
      const midY = h / 2;
      const isProcessing = phaseRef.current === 'transcribing';
      const currentBands = bandsRef.current;
      const rawNorm = Math.min(1, levelRef.current / 100);

      // Smoothly interpolate global wave amplitude
      const targetAmp = isProcessing
        ? 0.28
        : Math.max(0.15, Math.min(1, rawNorm * 1.15 + 0.12));
      smoothAmp += (targetAmp - smoothAmp) * 0.18;

      time += prefersReducedMotion ? 0.015 : isProcessing ? 0.055 : 0.08 + smoothAmp * 0.09;

      const isDark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark');

      ctx.clearRect(0, 0, w, h);

      // 1. Subtle center baseline
      ctx.strokeStyle = isDark ? 'rgba(110, 231, 183, 0.16)' : 'rgba(6, 78, 59, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // 2. Soft mirrored frequency bars behind the fluid wave
      const barCount = smoothedBands.length;
      const totalGap = w * 0.92;
      const startX = (w - totalGap) / 2;
      const step = totalGap / barCount;
      const barW = Math.max(2.5, Math.min(4.5, step * 0.42));
      const centerIdx = (barCount - 1) / 2;

      for (let i = 0; i < barCount; i += 1) {
        const distNorm = Math.abs(i - centerIdx) / Math.max(1, centerIdx);
        const envelope = Math.pow(Math.cos(distNorm * Math.PI * 0.48), 1.4);
        const mirroredBin = Math.floor(distNorm * Math.max(1, currentBands.length - 1));
        const liveBand =
          currentBands.length > 0 ? currentBands[mirroredBin] ?? rawNorm : rawNorm;

        const targetBar = isProcessing
          ? (0.2 + 0.35 * Math.abs(Math.sin(time * 1.2 + i * 0.38))) * envelope
          : Math.max(
              0.08 + 0.05 * Math.sin(time * 1.3 + i * 0.5),
              (liveBand * 0.85 + rawNorm * 0.25) * envelope
            );

        smoothedBands[i] += (targetBar - smoothedBands[i]) * 0.25;
        const barH = Math.max(4, smoothedBands[i] * (h * 0.82));
        const bx = startX + i * step + (step - barW) / 2;
        const by = midY - barH / 2;

        ctx.fillStyle = isDark
          ? isProcessing
            ? 'rgba(52, 211, 153, 0.24)'
            : rawNorm > 0.16 && distNorm < 0.45
            ? 'rgba(253, 224, 71, 0.42)'
            : 'rgba(52, 211, 153, 0.28)'
          : isProcessing
          ? 'rgba(6, 78, 59, 0.18)'
          : rawNorm > 0.16 && distNorm < 0.45
          ? 'rgba(212, 175, 55, 0.34)'
          : 'rgba(6, 78, 59, 0.2)';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(bx, by, barW, barH, barW / 2);
        } else {
          ctx.rect(bx, by, barW, barH);
        }
        ctx.fill();
      }

      // 3. Fluid dual acoustic sine waves (gold harmonic + emerald primary)
      const drawWave = (
        freq: number,
        phaseShift: number,
        ampScale: number,
        strokeColor: string,
        lineWidth: number,
        fillGradient?: CanvasGradient
      ) => {
        ctx.beginPath();
        const points = 96;
        for (let i = 0; i <= points; i += 1) {
          const xNorm = i / points;
          const x = xNorm * w;
          // Hanning window tapers wave smoothly to zero at both left and right edges
          const windowEnv = Math.sin(xNorm * Math.PI);
          const binIdx = Math.min(
            currentBands.length - 1,
            Math.floor(Math.abs(xNorm - 0.5) * 2 * Math.max(0, currentBands.length - 1))
          );
          const localBoost =
            !isProcessing && currentBands.length > 0
              ? 0.65 + (currentBands[binIdx] ?? 0) * 0.85
              : 1;

          const yOffset =
            Math.sin(xNorm * Math.PI * freq + time + phaseShift) *
            (h * 0.38) *
            smoothAmp *
            ampScale *
            windowEnv *
            localBoost;
          const y = midY + yOffset;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (fillGradient) {
          ctx.lineTo(w, midY);
          ctx.lineTo(0, midY);
          ctx.closePath();
          ctx.fillStyle = fillGradient;
          ctx.fill();
        }
      };

      // Secondary harmonic gold wave
      drawWave(
        5.5,
        1.6,
        0.72,
        isDark
          ? isProcessing
            ? 'rgba(253, 224, 71, 0.55)'
            : 'rgba(253, 224, 71, 0.9)'
          : isProcessing
          ? 'rgba(180, 83, 9, 0.45)'
          : 'rgba(212, 175, 55, 0.85)',
        1.8
      );

      // Primary emerald wave with subtle translucent tint
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (isDark) {
        grad.addColorStop(0, 'rgba(52, 211, 153, 0.18)');
        grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.08)');
        grad.addColorStop(1, 'rgba(52, 211, 153, 0.18)');
      } else {
        grad.addColorStop(0, 'rgba(6, 78, 59, 0.14)');
        grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.08)');
        grad.addColorStop(1, 'rgba(6, 78, 59, 0.14)');
      }
      drawWave(
        4.0,
        0,
        1.0,
        isDark
          ? isProcessing
            ? 'rgba(110, 231, 183, 0.72)'
            : '#34D399'
          : isProcessing
          ? 'rgba(6, 78, 59, 0.65)'
          : '#064E3B',
        2.3,
        grad
      );

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-12 sm:h-14 block rounded-lg"
    />
  );
};

interface VoiceActiveBannerProps {
  phase: 'listening' | 'transcribing';
  level: number;
  bands: number[];
  capturedBytes?: number;
  uiLanguage: UILanguage;
  modeLabel?: string;
}

export const VoiceActiveWaveBanner: React.FC<VoiceActiveBannerProps> = ({
  phase,
  level,
  bands,
  capturedBytes = 0,
  uiLanguage,
  modeLabel,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const isFf = uiLanguage === 'ff';

  useEffect(() => {
    if (phase !== 'listening') {
      setElapsedSec(0);
      return;
    }
    setElapsedSec(0);
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const voiceDetected = phase === 'listening' && level >= 12;
  const capturedKb = Math.max(0, Math.round(capturedBytes / 1024));

  const statusHeadline =
    phase === 'transcribing'
      ? isFf
        ? 'Nana winnda daande maa…'
        : 'Transcription de votre voix en cours…'
      : voiceDetected
      ? isFf
        ? 'Daande nanngaama · Mikroo ina golloo'
        : 'Voix captée · Enregistrement actif'
      : isFf
      ? 'Mikroo ina huɓɓi — haal jooni'
      : 'Micro actif — parlez maintenant';

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-2.5 rounded-2xl border border-[#064E3B]/25 dark:border-[#34D399]/30 bg-[#F2F7F4] dark:bg-[#10201B] p-3 sm:px-4 sm:py-3 space-y-2.5 shadow-xs"
    >
      {/* Top row: Mic status + Timer + Captured size / live level */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              phase === 'listening'
                ? 'bg-[#064E3B] dark:bg-[#059669] text-[#FDE047]'
                : 'bg-[#EEF4F1] dark:bg-[#172B24] text-[#064E3B] dark:text-[#6EE7B7]'
            }`}
          >
            {phase === 'listening' ? (
              <>
                <span
                  className="absolute inset-0 rounded-xl bg-[#D4AF37]/35 animate-ping"
                  aria-hidden="true"
                />
                <Mic className="w-4 h-4 relative z-10" />
              </>
            ) : (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold text-[#064E3B] dark:text-[#6EE7B7]">
              <span className="truncate">{statusHeadline}</span>
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#9AB2A7] truncate">
              {modeLabel ||
                (phase === 'transcribing'
                  ? isFf
                    ? 'Nana feewna harfeeje Pulaar (ɓ, ɗ, ƴ, ŋ, ñ)…'
                    : 'Analyse vocale et détection des lettres Pulaar…'
                  : isFf
                  ? 'Haal e Pulaar, Farayse walla Engele e mikroo maa.'
                  : 'Parlez clairement à 15–20 cm du micro en Pulaar, français ou anglais.')}
            </div>
          </div>
        </div>

        {phase === 'listening' && (
          <div className="flex items-center gap-2.5 text-[11px] font-semibold text-[#475569] dark:text-[#9AB2A7] tabular-nums shrink-0">
            <span className="text-[#92400E] dark:text-[#FDE047] font-bold">
              {mins}:{secs}
            </span>
            {capturedKb > 0 && (
              <>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#2C4D41]">
                  ·
                </span>
                <span>{capturedKb} Ko</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Full-width 60fps Fluid Audio Visualizer Canvas */}
      <div className="rounded-xl bg-white dark:bg-[#0B1713] border border-[#DCE8E2] dark:border-[#223B32] px-2.5 py-1.5 overflow-hidden">
        <LiveAudioVisualizerCanvas bands={bands} level={level} phase={phase} />
      </div>
    </div>
  );
};
