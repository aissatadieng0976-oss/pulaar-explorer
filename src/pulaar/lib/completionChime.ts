/**
 * Original discreet completion bell synthesizer for PULAAR (Web Audio API).
 * - Zero external audio files, zero paid dependencies, original warm harmonic bell timbre.
 * - Soft, refined resonance (~0.68s) with low-pass warmth and click-free envelope.
 * - Strictly deduplicated per message ID with cooldown so it never repeats.
 * - Respects user toggle, system silent/ambient audio sessions (e.g. iOS hardware mute switch),
 *   Calm Reading mode, and browser autoplay policies.
 */

let sharedChimeCtx: AudioContext | null = null;
let lastChimedMessageId: string | null = null;
let lastChimeTimestamp = 0;

const MIN_CHIME_COOLDOWN_MS = 900;

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: {
    type?: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';
  };
}

/**
 * Configures the W3C Audio Session API to "ambient" when available and not currently
 * recording/speaking, so mobile hardware silent switches (such as iOS Silent Mode)
 * naturally silence the notification chime.
 */
function preferAmbientAudioSessionForSilentMode(): void {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as NavigatorWithAudioSession;
    const session = nav.audioSession;
    if (session && (!session.type || session.type === 'auto')) {
      session.type = 'ambient';
    }
  } catch {
    // Ignore on browsers that do not expose mutable navigator.audioSession
  }
}

function getChimeAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedChimeCtx || sharedChimeCtx.state === 'closed') {
    sharedChimeCtx = new AudioCtx();
  }
  return sharedChimeCtx;
}

/**
 * Silently prepares/unlocks the Web Audio context during a user gesture (e.g., clicking Send)
 * so the completion bell can ring reliably when the AI finishes streaming seconds later.
 */
export function unlockCompletionChime(): void {
  preferAmbientAudioSessionForSilentMode();
  const ctx = getChimeAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }
}

export interface PlayCompletionChimeOptions {
  /** Unique message identifier to guarantee a chime never repeats for the same reply. */
  messageId?: string;
  /** Whether the user has enabled the completion bell in settings. */
  enabled: boolean;
  /** Automatically muted when Calm Reading / silent soothing mode is active (unless forcePreview is true). */
  calmMode?: boolean;
  /** True only when user explicitly clicks "Test sound" in Settings. */
  forcePreview?: boolean;
}

/**
 * Plays a soft, elegant harmonic bell notification when an AI response completes.
 * Returns true if the chime was scheduled, false if skipped (disabled, silent/calm mode,
 * duplicate message, or unsupported browser).
 */
export function playCompletionChime(options: PlayCompletionChimeOptions): boolean {
  const { messageId, enabled, calmMode = false, forcePreview = false } = options;

  if (!forcePreview) {
    if (!enabled) return false;
    if (calmMode) return false;
    if (messageId && messageId === lastChimedMessageId) return false;
    const now = Date.now();
    if (now - lastChimeTimestamp < MIN_CHIME_COOLDOWN_MS) return false;
  }

  preferAmbientAudioSessionForSilentMode();

  const ctx = getChimeAudioContext();
  if (!ctx) return false;

  const scheduleBell = () => {
    const start = ctx.currentTime + 0.012;
    const duration = 0.68;

    // Gentle low-pass filter gives the bell a silky, warm bronze/celesta tone without harshness
    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(2800, start);
    warmthFilter.Q.setValueAtTime(0.7, start);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, start);
    masterGain.gain.linearRampToValueAtTime(0.095, start + 0.016);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    warmthFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Soft harmonic bell partials: warm E5 fundamental + pure B5 fifth + airy E6 overtone
    const partials: Array<{ freq: number; gain: number; decay: number }> = [
      { freq: 659.25, gain: 0.66, decay: duration },
      { freq: 987.77, gain: 0.24, decay: 0.44 },
      { freq: 1318.51, gain: 0.1, decay: 0.26 },
    ];

    for (const partial of partials) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(partial.freq, start);

      oscGain.gain.setValueAtTime(0.0001, start);
      oscGain.gain.linearRampToValueAtTime(partial.gain, start + 0.012);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, start + partial.decay);

      osc.connect(oscGain);
      oscGain.connect(warmthFilter);

      osc.start(start);
      osc.stop(start + partial.decay + 0.04);
    }
  };

  try {
    if (!forcePreview) {
      if (messageId) lastChimedMessageId = messageId;
      lastChimeTimestamp = Date.now();
    }

    if (ctx.state === 'suspended') {
      if (forcePreview) {
        void ctx.resume().then(() => {
          if (ctx.state === 'running') scheduleBell();
        }).catch(() => undefined);
        return true;
      }
      // Gently attempt resume only if browser allows; stays silent if OS/browser blocks autoplay
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') scheduleBell();
        })
        .catch(() => undefined);
      return true;
    }

    scheduleBell();
    return true;
  } catch {
    return false;
  }
}
