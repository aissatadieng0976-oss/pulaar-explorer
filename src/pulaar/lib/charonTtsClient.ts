// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { getOwnerAdminHeaders } from './ownerAdminSession';
import { normalizeTextForSpeech } from './frenchSpeechNormalizer';
import { prepareSpeechTextForTts } from './pulaarPhonetic';
import { unlockSharedAudioContext } from './audioStreamPlayer';
import {
  getActiveUniversalLanguageMeta,
  translateSingleTextForActiveLanguage,
} from './universalTranslator';
import type { PulaarVariantId, ResponseLanguage } from '../types/pulaar';

export const LOCKED_CHARON_VOICE = 'Charon' as const;
export const LOCKED_CHARON_PRESET = 'homme' as const;

const TRIM_SILENCE_THRESHOLD = 0.0045; // ~ -47 dBFS
const INTER_SENTENCE_PAUSE_SEC = 0.055; // 55ms crisp, natural breath between sentences
const LOOKAHEAD_CONCURRENCY = 2; // Pre-fetch & pre-decode 2 sentences ahead for zero hiccups

export interface CharonSpeakOptions {
  variantId?: PulaarVariantId;
  textLanguage?: ResponseLanguage;
  targetLanguageCode?: string;
  targetLanguageName?: string;
  fulaniDialectHint?: string;
  skipAutoTranslate?: boolean;
  billingToken?: string | null;
  alwaysFreeContext?: 'open_letter' | 'accessibility' | 'greeting';
  rate?: number;
  volume?: number;
  signal?: AbortSignal;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export interface CharonQueueItem {
  text: string;
  segmentIndex?: number;
}

export interface CharonSeamlessCallbacks {
  onStart?: () => void;
  onSegmentChange?: (segmentIndex: number) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

const MAX_CACHE_ENTRIES = 120;
const charonWavCache = new Map<string, string>();
let activeGlobalPlayer: CharonSeamlessQueuePlayer | null = null;

function readStoredRate(): number {
  try {
    const raw = Number(localStorage.getItem('pulaar_speech_rate_v2'));
    if (Number.isFinite(raw) && raw >= 0.7 && raw <= 1.4) return raw;
  } catch {
    // Ignore storage errors
  }
  return 1.0;
}

function readStoredVolume(): number {
  try {
    const raw = Number(localStorage.getItem('pulaar_speech_volume_v1'));
    if (Number.isFinite(raw) && raw >= 0.2 && raw <= 1) return raw;
  } catch {
    // Ignore storage errors
  }
  return 1.0;
}

function setCachedCharonWav(key: string, dataUrl: string): void {
  if (charonWavCache.has(key)) {
    charonWavCache.delete(key);
  }
  charonWavCache.set(key, dataUrl);
  if (charonWavCache.size > MAX_CACHE_ENTRIES) {
    const oldest = charonWavCache.keys().next().value;
    if (oldest) charonWavCache.delete(oldest);
  }
}

function dataUrlToArrayBuffer(dataUrl: string): ArrayBuffer {
  const commaIdx = dataUrl.indexOf(',');
  const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Trims leading and trailing digital silence from a decoded Charon AudioBuffer
 * and applies gentle 3ms fade-in + 5ms fade-out ramps so consecutive sentences
 * flow seamlessly with zero clicks and zero dead-air pauses.
 */
function trimAndSmoothAudioBuffer(ctx: AudioContext, raw: AudioBuffer): AudioBuffer {
  const sampleRate = raw.sampleRate;
  const channels = raw.numberOfChannels;
  const totalFrames = raw.length;
  if (totalFrames === 0) return raw;

  const ch0 = raw.getChannelData(0);
  let firstAudible = 0;
  while (firstAudible < totalFrames && Math.abs(ch0[firstAudible]) < TRIM_SILENCE_THRESHOLD) {
    firstAudible += 1;
  }

  let lastAudible = totalFrames - 1;
  while (lastAudible > firstAudible && Math.abs(ch0[lastAudible]) < TRIM_SILENCE_THRESHOLD) {
    lastAudible -= 1;
  }

  if (firstAudible >= lastAudible) {
    return raw;
  }

  // Keep 10ms pre-roll (preserves implosive/plosive consonants) and 18ms natural decay tail
  const preRoll = Math.round(sampleRate * 0.01);
  const postRoll = Math.round(sampleRate * 0.018);
  const startFrame = Math.max(0, firstAudible - preRoll);
  const endFrame = Math.min(totalFrames, lastAudible + postRoll);
  const outLength = Math.max(1, endFrame - startFrame);

  const trimmed = ctx.createBuffer(channels, outLength, sampleRate);
  const fadeInFrames = Math.min(outLength, Math.round(sampleRate * 0.003));
  const fadeOutFrames = Math.min(outLength, Math.round(sampleRate * 0.005));

  for (let c = 0; c < channels; c++) {
    const src = raw.getChannelData(c);
    const dst = trimmed.getChannelData(c);
    dst.set(src.subarray(startFrame, endFrame));

    for (let i = 0; i < fadeInFrames; i++) {
      dst[i] *= i / fadeInFrames;
    }
    for (let i = 0; i < fadeOutFrames; i++) {
      const idx = outLength - 1 - i;
      dst[idx] *= i / fadeOutFrames;
    }
  }

  return trimmed;
}

export function splitIntoCharonChunks(rawText: string, maxLen = 280): string[] {
  const trimmed = rawText.replace(/\s+/g, ' ').trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLen) return [trimmed];

  const sentences = trimmed.match(/[^.!?…\n]+[.!?…\n]*/g) || [trimmed];
  const chunks: string[] = [];
  let buffer = '';

  for (const part of sentences) {
    const clean = part.trim();
    if (!clean) continue;

    // Keep the very first chunk snappy (~150 chars) so playback starts quickly
    const targetLen = chunks.length === 0 ? Math.min(165, maxLen) : maxLen;

    if (buffer && buffer.length + 1 + clean.length > targetLen) {
      chunks.push(buffer);
      buffer = '';
    }

    if (clean.length <= targetLen) {
      buffer = buffer ? `${buffer} ${clean}` : clean;
    } else {
      const words = clean.split(/\s+/);
      for (const word of words) {
        if (buffer && buffer.length + 1 + word.length > targetLen) {
          chunks.push(buffer);
          buffer = word;
        } else {
          buffer = buffer ? `${buffer} ${word}` : word;
        }
      }
    }
  }

  if (buffer) {
    chunks.push(buffer);
  }
  return chunks;
}

/**
 * Fetches authentic Gemini TTS male voice ("Charon") audio as a WAV data URL.
 * Strictly locked to voiceName: "Charon" with zero generic browser voice fallback.
 */
export async function fetchCharonAudioDataUrl(
  rawText: string,
  options: Pick<
    CharonSpeakOptions,
    | 'variantId'
    | 'textLanguage'
    | 'targetLanguageCode'
    | 'targetLanguageName'
    | 'fulaniDialectHint'
    | 'skipAutoTranslate'
    | 'billingToken'
    | 'alwaysFreeContext'
    | 'signal'
  > = {}
): Promise<string> {
  const activeUniv = getActiveUniversalLanguageMeta();
  const {
    variantId = activeUniv.fulaniVariantId || 'fuuta_tooro',
    textLanguage,
    targetLanguageCode,
    targetLanguageName,
    fulaniDialectHint,
    skipAutoTranslate = false,
    billingToken,
    alwaysFreeContext,
    signal,
  } = options;

  let textToSpeak = rawText;
  const effectiveTargetCode =
    targetLanguageCode ||
    (textLanguage === 'ff'
      ? activeUniv.code.startsWith('ff')
        ? activeUniv.code
        : 'ff-fuuta_tooro'
      : activeUniv.code);
  const effectiveTargetName =
    targetLanguageName ||
    (textLanguage === 'ff'
      ? activeUniv.code.startsWith('ff')
        ? activeUniv.frenchName
        : 'Pulaar du Fuuta Tooro'
      : activeUniv.frenchName);
  const effectiveDialectHint =
    fulaniDialectHint ||
    (effectiveTargetCode.startsWith('ff') ? activeUniv.dialectInstruction : undefined);

  // If the app is switched to another language/variant and caller passed French prose, translate smoothly before speaking
  if (
    !skipAutoTranslate &&
    textLanguage !== 'ff' &&
    activeUniv.code !== 'fr' &&
    !targetLanguageCode
  ) {
    textToSpeak = await translateSingleTextForActiveLanguage(rawText, activeUniv, signal);
  }

  const langForNorm: ResponseLanguage =
    effectiveTargetCode.startsWith('ff')
      ? 'ff'
      : textLanguage || activeUniv.baseResponseLanguage || 'fr';
  const cleanText = normalizeTextForSpeech(textToSpeak, langForNorm).slice(0, 1400).trim();
  if (!cleanText) {
    throw new Error('Texte vide pour la lecture vocale.');
  }

  // Apply strict Pulaar phonetic transcription right before TTS synthesis (keeps on-screen spelling untouched)
  const phoneticText = prepareSpeechTextForTts(cleanText, langForNorm).slice(0, 1450).trim();

  const cacheKey = `v2-phonetic|${LOCKED_CHARON_VOICE}|${variantId}|${effectiveTargetCode}|${phoneticText}`;
  const cached = charonWavCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const resp = await fetch('/api/tts', {
    method: 'POST',
    credentials: 'same-origin',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(billingToken ? { Authorization: `Bearer ${billingToken}` } : {}),
      ...getOwnerAdminHeaders(),
    },
    body: JSON.stringify({
      text: cleanText,
      phoneticText,
      variantId,
      textLanguage: effectiveTargetCode.startsWith('ff') ? 'ff' : textLanguage,
      targetLanguageCode: effectiveTargetCode,
      targetLanguageName: effectiveTargetName,
      fulaniDialectHint: effectiveDialectHint,
      voiceName: LOCKED_CHARON_VOICE,
      voicePreset: LOCKED_CHARON_PRESET,
      ...(alwaysFreeContext ? { alwaysFreeContext } : {}),
    }),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    audioBase64?: string;
    mimeType?: string;
    error?: string;
    reason?: string;
  };

  if (!resp.ok || !data.audioBase64) {
    throw new Error(
      data.error ||
        data.reason ||
        'La voix masculine Pulaagu (Charon) est momentanément indisponible.'
    );
  }

  const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
  setCachedCharonWav(cacheKey, dataUrl);
  return dataUrl;
}

interface ScheduledChunkEntry {
  index: number;
  segmentIndex?: number;
  buffer: AudioBuffer;
  source: AudioBufferSourceNode;
  startTime: number;
  durationAtRate: number;
  rate: number;
  offsetInBuffer: number;
}

/**
 * Sample-accurate Web Audio API gapless player exclusively using Gemini male voice "Charon".
 * - Pre-fetches & pre-decodes 2 sentences ahead in parallel (including across paragraphs).
 * - Trims leading & trailing silence and schedules consecutive AudioBufferSourceNodes
 *   directly on the hardware AudioContext clock with a smooth 55ms inter-sentence breath.
 * - Supports instant mid-sentence Pause / Resume, live speed & volume adjustments, and
 *   exact-timestamp subtitle segment notifications.
 */
export class CharonSeamlessQueuePlayer {
  private readonly items: CharonQueueItem[];
  private readonly options: Omit<CharonSpeakOptions, 'onStart' | 'onEnd' | 'onError'>;
  private readonly callbacks: CharonSeamlessCallbacks;

  private readonly controller = new AbortController();
  private readonly bufferPromises = new Map<number, Promise<AudioBuffer>>();
  private readonly decodedBuffers = new Map<number, AudioBuffer>();
  private readonly scheduledEntries: ScheduledChunkEntry[] = [];
  private readonly segmentTimers = new Set<number>();

  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private rate: number;
  private volume: number;
  private stopped = false;
  private paused = false;
  private started = false;
  private nextStartTime = 0;
  private scheduleLoopGeneration = 0;
  private lastNotifiedSegment = -1;

  // Resume state when paused mid-sentence
  private resumeChunkIndex = 0;
  private resumeOffsetSec = 0;

  constructor(
    items: CharonQueueItem[],
    options: Omit<CharonSpeakOptions, 'onStart' | 'onEnd' | 'onError'> = {},
    callbacks: CharonSeamlessCallbacks = {}
  ) {
    this.items = items.filter((item) => item.text.trim().length > 0);
    this.options = options;
    this.callbacks = callbacks;
    this.rate = Math.min(1.4, Math.max(0.7, options.rate ?? readStoredRate()));
    this.volume = Math.min(1, Math.max(0.2, options.volume ?? readStoredVolume()));

    if (options.signal) {
      if (options.signal.aborted) {
        this.stopped = true;
      } else {
        options.signal.addEventListener('abort', () => this.stop(), { once: true });
      }
    }
  }

  public isPausedState(): boolean {
    return this.paused;
  }

  public setRate(newRate: number): void {
    const clamped = Math.min(1.4, Math.max(0.7, newRate));
    if (Math.abs(clamped - this.rate) < 0.005) return;
    this.rate = clamped;
    if (this.stopped || !this.started || this.paused) return;

    // Re-anchor scheduled timeline cleanly from exact current audio position so there is zero overlap/gap
    const pos = this.captureCurrentPosition();
    this.clearScheduledNodes();
    this.scheduleLoopGeneration += 1;
    void this.scheduleFrom(pos.chunkIndex, pos.offsetSec, this.scheduleLoopGeneration);
  }

  public setVolume(newVolume: number): void {
    const clamped = Math.min(1, Math.max(0.2, newVolume));
    this.volume = clamped;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
    }
  }

  public start(): void {
    if (this.stopped || this.items.length === 0) {
      if (!this.stopped) {
        this.stopped = true;
        this.callbacks.onEnd?.();
      }
      return;
    }

    const ctx = unlockSharedAudioContext();
    if (!ctx) {
      this.stopped = true;
      this.callbacks.onError?.('Le moteur Web Audio est indisponible sur ce navigateur.');
      return;
    }

    this.ctx = ctx;
    this.ensureGainNode(ctx);
    this.scheduleLoopGeneration += 1;
    void this.scheduleFrom(0, 0, this.scheduleLoopGeneration);
  }

  public pause(): void {
    if (this.stopped || this.paused) return;
    const pos = this.captureCurrentPosition();
    this.resumeChunkIndex = pos.chunkIndex;
    this.resumeOffsetSec = pos.offsetSec;
    this.paused = true;
    this.scheduleLoopGeneration += 1;
    this.clearScheduledNodes();
  }

  public resume(): void {
    if (this.stopped || !this.paused) return;
    const ctx = unlockSharedAudioContext();
    if (!ctx) return;
    this.ctx = ctx;
    this.ensureGainNode(ctx);
    this.paused = false;
    this.scheduleLoopGeneration += 1;
    void this.scheduleFrom(this.resumeChunkIndex, this.resumeOffsetSec, this.scheduleLoopGeneration);
  }

  public stop(): void {
    if (this.stopped) return;
    this.stopped = true;
    this.paused = false;
    this.scheduleLoopGeneration += 1;
    this.controller.abort();
    this.clearScheduledNodes();

    if (this.gainNode) {
      try {
        this.gainNode.disconnect();
      } catch {
        // Ignore
      }
      this.gainNode = null;
    }

    if (activeGlobalPlayer === this) {
      activeGlobalPlayer = null;
    }
  }

  private ensureGainNode(ctx: AudioContext): GainNode {
    if (!this.gainNode || this.gainNode.context !== ctx) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(this.volume, ctx.currentTime);
      g.connect(ctx.destination);
      this.gainNode = g;
    }
    return this.gainNode;
  }

  private captureCurrentPosition(): { chunkIndex: number; offsetSec: number } {
    if (!this.ctx || this.scheduledEntries.length === 0) {
      return { chunkIndex: this.resumeChunkIndex, offsetSec: this.resumeOffsetSec };
    }
    const now = this.ctx.currentTime;
    for (const entry of this.scheduledEntries) {
      const endTime = entry.startTime + entry.durationAtRate;
      if (now < entry.startTime) {
        return { chunkIndex: entry.index, offsetSec: entry.offsetInBuffer };
      }
      if (now >= entry.startTime && now < endTime) {
        const playedBufferSec = (now - entry.startTime) * entry.rate;
        return {
          chunkIndex: entry.index,
          offsetSec: Math.min(entry.buffer.duration - 0.02, entry.offsetInBuffer + playedBufferSec),
        };
      }
    }
    const last = this.scheduledEntries[this.scheduledEntries.length - 1];
    return { chunkIndex: last.index + 1, offsetSec: 0 };
  }

  private clearScheduledNodes(): void {
    for (const timerId of this.segmentTimers) {
      window.clearTimeout(timerId);
    }
    this.segmentTimers.clear();

    for (const entry of this.scheduledEntries) {
      try {
        entry.source.onended = null;
        entry.source.stop();
        entry.source.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.scheduledEntries.length = 0;
  }

  private getOrFetchBuffer(index: number): Promise<AudioBuffer> {
    const existing = this.bufferPromises.get(index);
    if (existing) return existing;

    const p = (async () => {
      const ctx = this.ctx || unlockSharedAudioContext();
      if (!ctx) {
        throw new Error('AudioContext indisponible.');
      }
      const dataUrl = await fetchCharonAudioDataUrl(this.items[index].text, {
        ...this.options,
        signal: this.controller.signal,
      });
      const arrayBuffer = dataUrlToArrayBuffer(dataUrl);
      const rawBuffer = await ctx.decodeAudioData(arrayBuffer);
      const cleanBuffer = trimAndSmoothAudioBuffer(ctx, rawBuffer);
      this.decodedBuffers.set(index, cleanBuffer);
      return cleanBuffer;
    })();

    this.bufferPromises.set(index, p);
    return p;
  }

  private prefetchAhead(fromIndex: number): void {
    if (this.stopped) return;
    const end = Math.min(this.items.length, fromIndex + LOOKAHEAD_CONCURRENCY + 1);
    for (let idx = fromIndex; idx < end; idx++) {
      if (!this.bufferPromises.has(idx)) {
        void this.getOrFetchBuffer(idx).catch(() => undefined);
      }
    }
  }

  private async scheduleFrom(
    startIndex: number,
    firstOffsetSec: number,
    generation: number
  ): Promise<void> {
    const ctx = this.ctx;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => undefined);
    }
    if (this.stopped || this.paused || this.scheduleLoopGeneration !== generation) return;

    if (startIndex >= this.items.length) {
      this.stopped = true;
      if (activeGlobalPlayer === this) activeGlobalPlayer = null;
      this.callbacks.onEnd?.();
      return;
    }

    this.nextStartTime = ctx.currentTime + 0.015;

    try {
      for (let i = startIndex; i < this.items.length; i += 1) {
        if (this.stopped || this.paused || this.scheduleLoopGeneration !== generation) return;

        // Always keep the next 2 sentences downloading & decoding in parallel
        this.prefetchAhead(i);

        const buffer = this.decodedBuffers.get(i) ?? (await this.getOrFetchBuffer(i));
        if (this.stopped || this.paused || this.scheduleLoopGeneration !== generation) return;

        const offsetSec = i === startIndex ? Math.max(0, Math.min(firstOffsetSec, buffer.duration - 0.01)) : 0;
        const remainingBufferDuration = Math.max(0.01, buffer.duration - offsetSec);
        const durationAtRate = remainingBufferDuration / this.rate;

        const now = ctx.currentTime;
        const gap = i > startIndex ? INTER_SENTENCE_PAUSE_SEC : 0;
        const startAt = Math.max(now + 0.008, this.nextStartTime + gap);

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.setValueAtTime(this.rate, now);
        source.connect(this.ensureGainNode(ctx));

        const entry: ScheduledChunkEntry = {
          index: i,
          segmentIndex: this.items[i].segmentIndex,
          buffer,
          source,
          startTime: startAt,
          durationAtRate,
          rate: this.rate,
          offsetInBuffer: offsetSec,
        };
        this.scheduledEntries.push(entry);
        this.nextStartTime = startAt + durationAtRate;

        // Notify live subtitles at the exact scheduled audio start moment
        const segIdx = this.items[i].segmentIndex;
        if (typeof segIdx === 'number' && segIdx !== this.lastNotifiedSegment) {
          const delayMs = Math.max(0, Math.round((startAt - ctx.currentTime) * 1000));
          const notify = () => {
            if (this.stopped || this.paused || this.scheduleLoopGeneration !== generation) return;
            this.lastNotifiedSegment = segIdx;
            this.callbacks.onSegmentChange?.(segIdx);
          };
          if (delayMs <= 12) {
            notify();
          } else {
            const tid = window.setTimeout(() => {
              this.segmentTimers.delete(tid);
              notify();
            }, delayMs);
            this.segmentTimers.add(tid);
          }
        }

        const isLastItem = i === this.items.length - 1;
        source.onended = () => {
          const idx = this.scheduledEntries.indexOf(entry);
          if (idx >= 0) this.scheduledEntries.splice(idx, 1);

          if (
            isLastItem &&
            !this.stopped &&
            !this.paused &&
            this.scheduleLoopGeneration === generation
          ) {
            this.stopped = true;
            if (activeGlobalPlayer === this) activeGlobalPlayer = null;
            this.callbacks.onEnd?.();
          }
        };

        if (!this.started) {
          this.started = true;
          this.callbacks.onStart?.();
        }

        source.start(startAt, offsetSec);

        // Keep scheduling up to ~1.5s ahead of the playhead so Pause/Rate stays snappy
        // while the next sentence is ALWAYS already scheduled on the hardware clock before the current ends!
        while (
          !isLastItem &&
          !this.stopped &&
          !this.paused &&
          this.scheduleLoopGeneration === generation &&
          this.nextStartTime - ctx.currentTime > 1.8
        ) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 120));
        }
      }
    } catch (err) {
      if (this.stopped || this.paused || this.scheduleLoopGeneration !== generation) return;
      const isAbort = err instanceof Error && err.name === 'AbortError';
      this.stopped = true;
      if (activeGlobalPlayer === this) activeGlobalPlayer = null;
      if (!isAbort) {
        this.callbacks.onError?.(
          err instanceof Error ? err.message : 'Erreur de lecture vocale Gemini Charon.'
        );
      }
    }
  }
}

export function stopGlobalCharonAudio(): void {
  if (activeGlobalPlayer) {
    activeGlobalPlayer.stop();
    activeGlobalPlayer = null;
  }
}

/**
 * Plays a short, medium, or multi-sentence phrase seamlessly via Web Audio API + Gemini TTS
 * male voice "Charon" (1.0x default). Automatically stops any previous quick announcement.
 */
export async function speakWithGeminiCharon(
  rawText: string,
  options: CharonSpeakOptions = {}
): Promise<void> {
  if (typeof window === 'undefined' || !rawText.trim()) return;
  stopGlobalCharonAudio();

  const chunks = splitIntoCharonChunks(rawText, 280);
  if (chunks.length === 0) return;

  await new Promise<void>((resolve) => {
    const player = new CharonSeamlessQueuePlayer(
      chunks.map((text) => ({ text })),
      {
        variantId: options.variantId,
        textLanguage: options.textLanguage,
        targetLanguageCode: options.targetLanguageCode,
        targetLanguageName: options.targetLanguageName,
        fulaniDialectHint: options.fulaniDialectHint,
        skipAutoTranslate: options.skipAutoTranslate,
        billingToken: options.billingToken,
        alwaysFreeContext: options.alwaysFreeContext,
        rate: options.rate,
        volume: options.volume,
        signal: options.signal,
      },
      {
        onStart: options.onStart,
        onEnd: () => {
          options.onEnd?.();
          resolve();
        },
        onError: (msg) => {
          options.onError?.(msg);
          resolve();
        },
      }
    );

    activeGlobalPlayer = player;
    player.start();
  });
}
