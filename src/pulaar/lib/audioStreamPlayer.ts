// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { getOwnerAdminHeaders } from './ownerAdminSession';
import { normalizeTextForSpeech } from './frenchSpeechNormalizer';
import { prepareSpeechTextForTts } from './pulaarPhonetic';
import { getActiveUniversalLanguageMeta } from './universalTranslator';
import type {
  PulaarVariantId,
  ResponseLanguage,
  TtsVoicePresetId,
  TtsVoiceProfileId,
} from '../types/pulaar';

const DEFAULT_PCM_SAMPLE_RATE = 24000;
const SILENCE_THRESHOLD = 0.0045; // ~ -47 dBFS
const INTER_SEGMENT_GAP_SEC = 0.055; // 55ms crisp, natural breath between sentences
const MAX_CONCURRENT_PREFETCH = 2; // 2-sentence parallel lookahead window without network congestion

let sharedAudioCtx: AudioContext | null = null;

function readStoredSpeechRate(): number {
  try {
    const raw = Number(localStorage.getItem('pulaar_speech_rate_v2'));
    if (Number.isFinite(raw) && raw >= 0.7 && raw <= 1.4) return raw;
  } catch {
    // Ignore storage errors
  }
  return 1.0;
}

function readStoredSpeechVolume(): number {
  try {
    const raw = Number(localStorage.getItem('pulaar_speech_volume_v1'));
    if (Number.isFinite(raw) && raw >= 0.2 && raw <= 1) return raw;
  } catch {
    // Ignore storage errors
  }
  return 1.0;
}

/**
 * Lazily creates and synchronously resumes a shared Web Audio AudioContext.
 * Must be invoked inside a user gesture (click / tap) so mobile browsers allow
 * immediate progressive PCM playback without autoplay delays.
 */
export function unlockSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxCtor) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtxCtor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

/**
 * Cleans markdown / formatting artifacts that slow down or confuse TTS synthesis
 * while preserving Pulaar orthography (ɓ, ɗ, ƴ, ŋ, ñ, ʔ, long vowels).
 */
export function cleanTextForSpeech(
  raw: string,
  language: ResponseLanguage = 'fr'
): string {
  return normalizeTextForSpeech(raw, language);
}

/**
 * Splits longer text into natural sentence segments for pipelined TTS prefetching.
 * Short utterances stay as a single segment so Gemini streams them directly.
 */
export function splitIntoSpeechSegments(rawText: string): string[] {
  const cleaned = cleanTextForSpeech(rawText);
  if (!cleaned) return [];
  if (cleaned.length <= 155) return [cleaned];

  const rawSentences = cleaned
    .split(/(?<=[.!?…\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawSentences.length <= 1) {
    // Fallback split on semicolons / colons / long clauses if a single huge sentence
    if (cleaned.length > 260) {
      const clauses = cleaned
        .split(/(?<=[;:—])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (clauses.length > 1) return clauses;
    }
    return [cleaned];
  }

  const segments: string[] = [];
  let current = '';

  for (let i = 0; i < rawSentences.length; i++) {
    const sentence = rawSentences[i];
    // Keep the very first segment short & punchy so first audio plays ASAP
    const maxLen = segments.length === 0 ? 115 : 220;

    if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxLen) {
      current = `${current} ${sentence}`;
    } else {
      segments.push(current);
      current = sentence;
    }
  }
  if (current) segments.push(current);

  return segments;
}

/**
 * Incrementally extracts speakable sentences from live-streaming LLM text.
 * Emits the first sentence as early as possible so voice starts while text is still streaming.
 */
export function extractReadySentences(
  buffer: string,
  isFirstSegment: boolean
): { sentences: string[]; remainder: string } {
  const sentences: string[] = [];
  let remaining = buffer;

  while (remaining.length > 0) {
    // Match sentence boundary (. ! ? … or newline) followed by whitespace
    const sentenceEndMatch = remaining.match(/^([\s\S]+?[.!?…]+|\S[^\n]*?\n)(?:\s+|$)/);
    if (sentenceEndMatch) {
      const candidate = sentenceEndMatch[1].trim();
      const rest = remaining.slice(sentenceEndMatch[0].length);
      // Avoid splitting tiny 1-word fragments unless there's plenty of text or a newline
      if (
        candidate.length >= (isFirstSegment && sentences.length === 0 ? 16 : 24) ||
        sentenceEndMatch[1].endsWith('\n')
      ) {
        const cleaned = cleanTextForSpeech(candidate);
        if (cleaned) sentences.push(cleaned);
        remaining = rest;
        continue;
      }
    }

    // For the VERY FIRST spoken chunk, allow an early natural break on : ; — or comma after 55+ chars
    if (isFirstSegment && sentences.length === 0 && remaining.length >= 65) {
      const earlyBreak = remaining.slice(0, 120).match(/^([\s\S]{35,}?[,;:—])\s+/);
      if (earlyBreak) {
        const cleaned = cleanTextForSpeech(earlyBreak[1]);
        if (cleaned) {
          sentences.push(cleaned);
          remaining = remaining.slice(earlyBreak[0].length);
          continue;
        }
      }
    }

    break;
  }

  return { sentences, remainder: remaining };
}

/**
 * Wraps collected 16-bit LE mono PCM chunks into a standard RIFF WAV Blob URL
 * for instantaneous client-side replay without another network request.
 */
export function pcmInt16ToWavBlobUrl(
  pcmChunks: Int16Array[],
  sampleRate = DEFAULT_PCM_SAMPLE_RATE
): string | null {
  let totalSamples = 0;
  for (const chunk of pcmChunks) totalSamples += chunk.length;
  if (totalSamples === 0) return null;

  const dataByteLength = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  const pcmView = new Int16Array(buffer, 44, totalSamples);
  let offset = 0;
  for (const chunk of pcmChunks) {
    pcmView.set(chunk, offset);
    offset += chunk.length;
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

/**
 * Decodes raw 16-bit little-endian signed PCM bytes into Float32 samples,
 * optionally trimming leading digital silence to speed up speech onset and reduce gaps.
 */
function decodeInt16Chunk(
  bytes: Uint8Array,
  trimLeadingSilence: boolean
): { float32: Float32Array; int16: Int16Array; foundNonSilence: boolean } {
  const sampleCount = Math.floor(bytes.byteLength / 2);
  if (sampleCount === 0) {
    return {
      float32: new Float32Array(0),
      int16: new Int16Array(0),
      foundNonSilence: !trimLeadingSilence,
    };
  }

  const dataView = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  let startSample = 0;
  let foundNonSilence = !trimLeadingSilence;

  if (trimLeadingSilence) {
    for (let i = 0; i < sampleCount; i++) {
      const normalized = Math.abs(dataView.getInt16(i * 2, true) / 32768);
      if (normalized >= SILENCE_THRESHOLD) {
        // Keep ~10ms pre-roll (240 samples @ 24kHz) so initial plosives/implosives aren't clipped
        startSample = Math.max(0, i - 240);
        foundNonSilence = true;
        break;
      }
    }
    if (!foundNonSilence) {
      return {
        float32: new Float32Array(0),
        int16: new Int16Array(0),
        foundNonSilence: false,
      };
    }
  }

  const outLen = sampleCount - startSample;
  const float32 = new Float32Array(outLen);
  const int16 = new Int16Array(outLen);

  for (let i = 0; i < outLen; i++) {
    const s = dataView.getInt16((startSample + i) * 2, true);
    int16[i] = s;
    float32[i] = s / 32768;
  }

  // Apply gentle 3ms fade-in when trimming leading silence so there is zero click
  if (trimLeadingSilence && startSample > 0 && outLen > 72) {
    for (let i = 0; i < 72; i++) {
      float32[i] *= i / 72;
    }
  }

  return { float32, int16, foundNonSilence };
}

/**
 * Trims trailing dead-air silence on the final PCM chunk of a sentence and applies
 * a gentle 5ms cosine fade-out so consecutive sentences transition cleanly with zero clicks.
 */
function trimTrailingSilenceAndFadeOut(
  float32: Float32Array,
  int16: Int16Array,
  sampleRate: number
): { float32: Float32Array; int16: Int16Array } {
  if (float32.length === 0) return { float32, int16 };

  let lastAudible = float32.length - 1;
  while (lastAudible > 0 && Math.abs(float32[lastAudible]) < SILENCE_THRESHOLD) {
    lastAudible -= 1;
  }

  // If the entire tail chunk is silence, drop it completely to eliminate dead-air gaps
  if (lastAudible === 0 && Math.abs(float32[0]) < SILENCE_THRESHOLD) {
    return { float32: new Float32Array(0), int16: new Int16Array(0) };
  }

  // Keep a smooth 18ms natural decay tail
  const tailRoll = Math.round(sampleRate * 0.018);
  const endSample = Math.min(float32.length, lastAudible + tailRoll);
  const trimmedFloat = float32.slice(0, endSample);
  const trimmedInt16 = int16.slice(0, endSample);

  // Smooth 5ms fade-out at the end of the sentence
  const fadeSamples = Math.min(trimmedFloat.length, Math.round(sampleRate * 0.005));
  for (let i = 0; i < fadeSamples; i++) {
    const idx = trimmedFloat.length - 1 - i;
    const gain = i / fadeSamples;
    trimmedFloat[idx] *= gain;
    trimmedInt16[idx] = Math.round(trimmedInt16[idx] * gain);
  }

  return { float32: trimmedFloat, int16: trimmedInt16 };
}

export interface TtsStreamRequestOptions {
  variantId: PulaarVariantId;
  textLanguage?: ResponseLanguage;
  voiceName: TtsVoiceProfileId;
  voicePreset?: TtsVoicePresetId;
  billingToken?: string | null;
  previewAiVoice?: boolean;
  alwaysFreeContext?: 'open_letter' | 'accessibility' | 'greeting';
  speechRate?: number;
  speechVolume?: number;
}

export interface TtsStreamMetadata {
  source: 'native_validated' | 'ai_experimental' | 'ai_standard';
  speakerName?: string;
  phoneticGuide?: string;
}

export interface StreamingSpeechCallbacks {
  onFirstAudioStart?: () => void;
  onMetadata?: (meta: TtsStreamMetadata) => void;
  onFallback?: (phoneticGuide: string) => void;
  onComplete?: (cachedAudioUrl: string | null) => void;
  onError?: (message: string) => void;
}

interface QueuedSegmentTask {
  text: string;
  fetchPromise: Promise<Response> | null;
  controller: AbortController | null;
}

/**
 * Gapless Web Audio API PCM streaming + 2-sentence lookahead pipelining speech player.
 * - Strictly locked to Gemini male voice "Charon" (exclusive native Web Audio playback).
 * - Trims leading & trailing silence on every sentence and schedules raw 24kHz PCM chunks
 *   onto a single hardware Web Audio clock with sample-accurate playbackRate & GainNode volume.
 */
export class StreamingSpeechPlayer {
  private readonly opts: TtsStreamRequestOptions;
  private readonly callbacks: StreamingSpeechCallbacks;
  private readonly queue: QueuedSegmentTask[] = [];
  private readonly activeSources = new Set<AudioBufferSourceNode>();
  private readonly collectedPcm: Int16Array[] = [];

  private processing = false;
  private finalized = false;
  private stopped = false;
  private startedPlaying = false;
  private hasScheduledAnyAudio = false;
  private nextStartTime = 0;
  private lastSampleRate = DEFAULT_PCM_SAMPLE_RATE;
  private nativeAudioEl: HTMLAudioElement | null = null;
  private gainNode: GainNode | null = null;
  private playbackRate: number;
  private volume: number;
  private fallbackTriggered = false;

  constructor(opts: TtsStreamRequestOptions, callbacks: StreamingSpeechCallbacks = {}) {
    this.opts = {
      ...opts,
      voiceName: 'Charon',
      voicePreset: 'homme',
    };
    this.callbacks = callbacks;
    this.playbackRate = Math.min(1.4, Math.max(0.7, opts.speechRate ?? readStoredSpeechRate()));
    this.volume = Math.min(1, Math.max(0.2, opts.speechVolume ?? readStoredSpeechVolume()));
  }

  private startFetchForTask(task: QueuedSegmentTask): Promise<Response> {
    if (task.fetchPromise) return task.fetchPromise;

    const activeUniv = getActiveUniversalLanguageMeta();
    const controller = new AbortController();
    task.controller = controller;
    const effectiveLang: ResponseLanguage =
      this.opts.textLanguage === 'ff' || activeUniv.code.startsWith('ff')
        ? 'ff'
        : this.opts.textLanguage || activeUniv.baseResponseLanguage || 'fr';
    const phoneticText = prepareSpeechTextForTts(task.text, effectiveLang);
    task.fetchPromise = fetch('/api/tts/stream', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(this.opts.billingToken
          ? { Authorization: `Bearer ${this.opts.billingToken}` }
          : {}),
        ...getOwnerAdminHeaders(),
      },
      body: JSON.stringify({
        text: task.text,
        phoneticText,
        variantId: this.opts.variantId,
        textLanguage: this.opts.textLanguage,
        targetLanguageCode:
          this.opts.textLanguage === 'ff'
            ? activeUniv.code.startsWith('ff')
              ? activeUniv.code
              : 'ff-fuuta_tooro'
            : activeUniv.code,
        targetLanguageName: activeUniv.frenchName,
        fulaniDialectHint:
          this.opts.textLanguage === 'ff' || activeUniv.code.startsWith('ff')
            ? activeUniv.dialectInstruction
            : undefined,
        voiceName: 'Charon',
        voicePreset: 'homme',
        previewAiVoice: this.opts.previewAiVoice,
        ...(this.opts.alwaysFreeContext
          ? { alwaysFreeContext: this.opts.alwaysFreeContext }
          : {}),
      }),
    });
    return task.fetchPromise;
  }

  private primeLookaheadPrefetch(): void {
    if (this.stopped) return;
    const limit = Math.min(this.queue.length, MAX_CONCURRENT_PREFETCH);
    for (let i = 0; i < limit; i++) {
      const task = this.queue[i];
      if (!task.fetchPromise) {
        this.startFetchForTask(task);
      }
    }
  }

  /**
   * Appends a sentence segment to the ordered gapless playback queue and starts
   * bounded lookahead prefetching (up to 2 segments ahead) so transitions stay fluid.
   */
  public enqueue(segmentText: string): void {
    const clean = cleanTextForSpeech(
      segmentText,
      this.opts.textLanguage || 'fr'
    ).slice(0, 1400);
    if (!clean || this.stopped) return;

    this.queue.push({ text: clean, fetchPromise: null, controller: null });
    this.primeLookaheadPrefetch();

    if (!this.processing) {
      void this.drainQueue();
    }
  }

  /**
   * Signals that no more sentences will be enqueued.
   * `onComplete` fires as soon as the final scheduled audio buffer finishes playing.
   */
  public finish(): void {
    this.finalized = true;
    if (!this.processing) {
      this.waitForPlaybackDrain();
    }
  }

  public stop(): void {
    this.stopped = true;
    for (const task of this.queue) {
      task.controller?.abort();
    }
    this.queue.length = 0;

    for (const src of this.activeSources) {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.activeSources.clear();

    if (this.gainNode) {
      try {
        this.gainNode.disconnect();
      } catch {
        // Ignore
      }
      this.gainNode = null;
    }

    if (this.nativeAudioEl) {
      this.nativeAudioEl.pause();
      this.nativeAudioEl.currentTime = 0;
      this.nativeAudioEl = null;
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

  private async drainQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    try {
      while (!this.stopped && this.queue.length > 0) {
        const task = this.queue.shift()!;
        // Keep the next 2 sentences fetching in parallel while this one streams & plays
        this.primeLookaheadPrefetch();
        await this.consumeSegment(task);
      }
    } catch (err) {
      if (!this.stopped) {
        this.callbacks.onError?.(
          err instanceof Error ? err.message : 'Erreur lors de la lecture vocale Charon.'
        );
      }
    } finally {
      this.processing = false;
      if (!this.stopped && this.finalized && this.queue.length === 0) {
        this.waitForPlaybackDrain();
      }
    }
  }

  private async consumeSegment(task: QueuedSegmentTask): Promise<void> {
    let resp: Response;
    try {
      resp = await this.startFetchForTask(task);
    } catch (err) {
      if (this.stopped) return;
      throw err;
    }
    if (this.stopped) return;

    const ttsMode = resp.headers.get('X-TTS-Mode');
    if (resp.ok && ttsMode === 'pcm-stream' && resp.body) {
      const sampleRate =
        Number(resp.headers.get('X-TTS-Sample-Rate')) || DEFAULT_PCM_SAMPLE_RATE;
      this.lastSampleRate = sampleRate;
      const sourceHeader = resp.headers.get('X-TTS-Source');
      const phoneticHeader = resp.headers.get('X-TTS-Phonetic-Guide');
      const phoneticGuide = phoneticHeader ? decodeURIComponent(phoneticHeader) : '';

      this.callbacks.onMetadata?.({
        source:
          sourceHeader === 'ai_standard' ? 'ai_standard' : 'ai_experimental',
        phoneticGuide,
      });

      const ctx = unlockSharedAudioContext();
      if (!ctx) {
        throw new Error('AudioContext indisponible sur ce navigateur.');
      }
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => undefined);
      }

      const reader = resp.body.getReader();
      let leftover: Uint8Array | null = null;
      let trimmingLeading = true;
      let scheduledInThisSegment = false;
      // Hold one decoded chunk back so we can cleanly trim trailing silence on the final chunk
      let pendingTail: { float32: Float32Array; int16: Int16Array } | null = null;

      // Crisp 55ms breath strictly between consecutive sentences
      if (this.hasScheduledAnyAudio && this.nextStartTime > ctx.currentTime) {
        this.nextStartTime += INTER_SEGMENT_GAP_SEC;
      }

      while (!this.stopped) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value || value.byteLength === 0) continue;

        let combined: Uint8Array;
        if (leftover && leftover.byteLength > 0) {
          combined = new Uint8Array(leftover.byteLength + value.byteLength);
          combined.set(leftover, 0);
          combined.set(value, leftover.byteLength);
          leftover = null;
        } else {
          combined = value;
        }

        // Preserve trailing odd byte for 16-bit LE alignment
        if (combined.byteLength % 2 === 1) {
          leftover = combined.slice(combined.byteLength - 1);
          combined = combined.subarray(0, combined.byteLength - 1);
        }

        if (combined.byteLength < 2) continue;

        const { float32, int16, foundNonSilence } = decodeInt16Chunk(
          combined,
          trimmingLeading
        );
        if (foundNonSilence) {
          trimmingLeading = false;
        }
        if (float32.length === 0) continue;

        if (pendingTail) {
          this.collectedPcm.push(pendingTail.int16);
          this.scheduleFloat32Buffer(ctx, pendingTail.float32, sampleRate);
          scheduledInThisSegment = true;
        }
        pendingTail = { float32, int16 };
      }

      // Flush the final chunk of the sentence with trailing silence trimmed + smooth 5ms fade-out
      if (!this.stopped && pendingTail) {
        const cleanedTail = trimTrailingSilenceAndFadeOut(
          pendingTail.float32,
          pendingTail.int16,
          sampleRate
        );
        if (cleanedTail.float32.length > 0) {
          this.collectedPcm.push(cleanedTail.int16);
          this.scheduleFloat32Buffer(ctx, cleanedTail.float32, sampleRate);
          scheduledInThisSegment = true;
        }
      }

      if (scheduledInThisSegment) {
        this.hasScheduledAnyAudio = true;
      }
      return;
    }

    // JSON response: native validated voice, structured fallback, or HTTP error
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data.error || 'Lecture vocale Charon indisponible.');
    }

    if (data.mode === 'native' || data.source === 'native_validated') {
      if (data.audioBase64) {
        const dataUrl = `data:${data.mimeType || 'audio/webm'};base64,${data.audioBase64}`;
        this.callbacks.onMetadata?.({
          source: 'native_validated',
          speakerName: data.speakerName,
          phoneticGuide: data.phoneticGuide,
        });
        await this.playNativeAudioUrl(dataUrl);
        return;
      }
    }

    if (data.fallback) {
      this.fallbackTriggered = true;
      this.callbacks.onFallback?.(data.phoneticGuide || '');
    }
  }

  private scheduleFloat32Buffer(
    ctx: AudioContext,
    samples: Float32Array,
    sampleRate: number
  ): void {
    const audioBuffer = ctx.createBuffer(1, samples.length, sampleRate);
    audioBuffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.setValueAtTime(this.playbackRate, ctx.currentTime);
    source.connect(this.ensureGainNode(ctx));

    const now = ctx.currentTime;
    const isInitialStart = !this.startedPlaying;
    const minLead = isInitialStart ? 0.012 : 0.004;
    const startAt = Math.max(now + minLead, this.nextStartTime);
    this.nextStartTime = startAt + audioBuffer.duration / this.playbackRate;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      if (
        !this.stopped &&
        this.finalized &&
        !this.processing &&
        this.queue.length === 0 &&
        this.activeSources.size === 0
      ) {
        this.emitComplete();
      }
    };

    if (!this.startedPlaying) {
      this.startedPlaying = true;
      this.callbacks.onFirstAudioStart?.();
    }

    source.start(startAt);
  }

  private playNativeAudioUrl(dataUrl: string): Promise<void> {
    return new Promise<void>((resolve) => {
      if (this.stopped) {
        resolve();
        return;
      }
      const audio = new Audio(dataUrl);
      audio.playbackRate = this.playbackRate;
      audio.volume = this.volume;
      this.nativeAudioEl = audio;
      audio.onended = () => {
        this.nativeAudioEl = null;
        resolve();
      };
      audio.onerror = () => {
        this.nativeAudioEl = null;
        resolve();
      };
      if (!this.startedPlaying) {
        this.startedPlaying = true;
        this.callbacks.onFirstAudioStart?.();
      }
      audio.play().catch(() => {
        this.nativeAudioEl = null;
        resolve();
      });
    });
  }

  private waitForPlaybackDrain(): void {
    if (this.stopped) return;
    if (this.activeSources.size === 0 && !this.nativeAudioEl) {
      this.emitComplete();
    }
  }

  private emitComplete(): void {
    if (this.stopped) return;
    this.stopped = true; // Ensure single completion emission
    const wavUrl =
      !this.fallbackTriggered && this.collectedPcm.length > 0
        ? pcmInt16ToWavBlobUrl(this.collectedPcm, this.lastSampleRate)
        : null;
    this.callbacks.onComplete?.(wavUrl);
  }
}
