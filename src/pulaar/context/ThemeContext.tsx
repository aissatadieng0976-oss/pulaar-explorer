import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type FontScalePreference = 'normal' | 'large' | 'xlarge';
export type FontScale = FontScalePreference;
export type SignLanguageStyle = 'lsf' | 'african';
export type TesterTierPreview = 'live' | 'free' | 'standard' | 'premium';

export interface VisualSignalEvent {
  id: number;
  kind: 'info' | 'success' | 'error' | 'listening';
  message: string;
}

const STORAGE_KEY_THEME = 'pulaar_gpt_theme_v2';
const STORAGE_KEY_CALM_READING = 'pulaar_gpt_calm_reading_v1';
const STORAGE_KEY_FONT_SCALE = 'pulaar_font_scale_v1';
const STORAGE_KEY_HIGH_CONTRAST = 'pulaar_high_contrast_v1';
const STORAGE_KEY_REDUCED_MOTION = 'pulaar_reduced_motion_v1';
const STORAGE_KEY_HAPTICS = 'pulaar_haptics_v1';
const STORAGE_KEY_BLIND_VOICE_MODE = 'pulaar_blind_voice_mode_v1';
const STORAGE_KEY_DEAF_VISUAL_SIGN_MODE = 'pulaar_deaf_visual_sign_mode_v1';
const STORAGE_KEY_SIGN_STYLE = 'pulaar_sign_lang_style_v1';
const STORAGE_KEY_TESTER_TIER = 'pulaar_tester_tier_preview_v1';

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  setTheme: (next: ThemePreference) => void;
  toggleTheme: () => void;
  calmReading: boolean;
  setCalmReading: (next: boolean) => void;
  toggleCalmReading: () => void;
  fontScale: FontScalePreference;
  setFontScale: (next: FontScalePreference) => void;
  highContrast: boolean;
  setHighContrast: (next: boolean) => void;
  toggleHighContrast: () => void;
  reducedMotion: boolean;
  setReducedMotion: (next: boolean) => void;
  toggleReducedMotion: () => void;
  hapticsEnabled: boolean;
  setHapticsEnabled: (next: boolean) => void;
  toggleHaptics: () => void;
  triggerHaptic: (pattern?: number | number[]) => void;
  hapticNavigate: () => void;
  hapticSuccess: () => void;
  hapticError: () => void;
  blindVoiceMode: boolean;
  setBlindVoiceMode: (next: boolean) => void;
  toggleBlindVoiceMode: () => void;
  deafVisualSignMode: boolean;
  setDeafVisualSignMode: (next: boolean) => void;
  toggleDeafVisualSignMode: () => void;
  signLanguageStyle: SignLanguageStyle;
  setSignLanguageStyle: (next: SignLanguageStyle) => void;
  visualSignal: VisualSignalEvent | null;
  emitVisualSignal: (kind: VisualSignalEvent['kind'], message: string) => void;
  previewTierOverride: TesterTierPreview;
  setPreviewTierOverride: (next: TesterTierPreview) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredTheme(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'dark';
}

function readStoredBool(key: string, defaultVal = false): boolean {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return defaultVal;
    return v === '1' || v === 'true';
  } catch {
    return defaultVal;
  }
}

function readStoredFontScale(): FontScalePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_FONT_SCALE);
    if (saved === 'normal' || saved === 'large' || saved === 'xlarge') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'normal';
}

function readStoredSignStyle(): SignLanguageStyle {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SIGN_STYLE);
    if (saved === 'lsf' || saved === 'african') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'lsf';
}

function applyThemeToDocument(
  resolved: ResolvedTheme,
  calmReading: boolean,
  fontScale: FontScalePreference,
  highContrast: boolean,
  reducedMotion: boolean
) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.classList.toggle('calm-reading', calmReading);
  root.classList.toggle('pulaar-calm-reading', calmReading);
  root.classList.toggle('pulaar-font-large', fontScale === 'large');
  root.classList.toggle('pulaar-font-xlarge', fontScale === 'xlarge');
  root.classList.toggle('pulaar-high-contrast', highContrast);
  root.classList.toggle('pulaar-reduced-motion', reducedMotion);
  root.style.colorScheme = resolved;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute(
      'content',
      resolved === 'dark'
        ? calmReading
          ? '#0E241C'
          : '#0B1F17'
        : calmReading
        ? '#FAF7F0'
        : '#064E3B'
    );
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemePreference>(readStoredTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);
  const [calmReading, setCalmReadingState] = useState<boolean>(() =>
    readStoredBool(STORAGE_KEY_CALM_READING, false)
  );
  const [fontScale, setFontScaleState] = useState<FontScalePreference>(readStoredFontScale);
  const [highContrast, setHighContrastState] = useState<boolean>(() =>
    readStoredBool(STORAGE_KEY_HIGH_CONTRAST, false)
  );
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() =>
    readStoredBool(STORAGE_KEY_REDUCED_MOTION, false)
  );
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() =>
    readStoredBool(STORAGE_KEY_HAPTICS, true)
  );
  const [blindVoiceMode, setBlindVoiceModeState] = useState<boolean>(() =>
    readStoredBool(STORAGE_KEY_BLIND_VOICE_MODE, false)
  );
  const [deafVisualSignMode, setDeafVisualSignModeState] = useState<boolean>(() =>
    readStoredBool(STORAGE_KEY_DEAF_VISUAL_SIGN_MODE, false)
  );
  const [signLanguageStyle, setSignLanguageStyleState] =
    useState<SignLanguageStyle>(readStoredSignStyle);
  const [previewTierOverride, setPreviewTierOverrideState] = useState<TesterTierPreview>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TESTER_TIER);
      if (saved === 'free' || saved === 'standard' || saved === 'premium' || saved === 'live') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'live';
  });
  const [visualSignal, setVisualSignal] = useState<VisualSignalEvent | null>(null);
  const visualSignalTimerRef = useRef<number | null>(null);

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    setSystemTheme(mql.matches ? 'dark' : 'light');
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    applyThemeToDocument(resolvedTheme, calmReading, fontScale, highContrast, reducedMotion);
  }, [resolvedTheme, calmReading, fontScale, highContrast, reducedMotion]);

  useEffect(() => {
    return () => {
      if (visualSignalTimerRef.current !== null) {
        window.clearTimeout(visualSignalTimerRef.current);
      }
    };
  }, []);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  const setCalmReading = useCallback((next: boolean) => {
    setCalmReadingState(next);
    try {
      localStorage.setItem(STORAGE_KEY_CALM_READING, next ? '1' : '0');
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleCalmReading = useCallback(() => {
    setCalmReadingState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_CALM_READING, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const setFontScale = useCallback((next: FontScalePreference) => {
    setFontScaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY_FONT_SCALE, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setHighContrast = useCallback((next: boolean) => {
    setHighContrastState(next);
    try {
      localStorage.setItem(STORAGE_KEY_HIGH_CONTRAST, next ? '1' : '0');
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleHighContrast = useCallback(() => {
    setHighContrastState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_HIGH_CONTRAST, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const setReducedMotion = useCallback((next: boolean) => {
    setReducedMotionState(next);
    try {
      localStorage.setItem(STORAGE_KEY_REDUCED_MOTION, next ? '1' : '0');
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotionState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_REDUCED_MOTION, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const setHapticsEnabled = useCallback((next: boolean) => {
    setHapticsEnabledState(next);
    try {
      localStorage.setItem(STORAGE_KEY_HAPTICS, next ? '1' : '0');
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleHaptics = useCallback(() => {
    setHapticsEnabledState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_HAPTICS, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const triggerHaptic = useCallback(
    (pattern: number | number[] = 18) => {
      if (
        (!hapticsEnabled && !blindVoiceMode && !deafVisualSignMode) ||
        typeof navigator === 'undefined'
      ) {
        return;
      }
      try {
        if (typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch {
        // Ignore unsupported haptics
      }
    },
    [hapticsEnabled, blindVoiceMode, deafVisualSignMode]
  );

  const hapticNavigate = useCallback(() => {
    triggerHaptic(35);
  }, [triggerHaptic]);

  const hapticSuccess = useCallback(() => {
    triggerHaptic([55, 70, 95]);
  }, [triggerHaptic]);

  const hapticError = useCallback(() => {
    triggerHaptic(240);
  }, [triggerHaptic]);

  const emitVisualSignal = useCallback(
    (kind: VisualSignalEvent['kind'], message: string) => {
      const nextEvent: VisualSignalEvent = { id: Date.now(), kind, message };
      setVisualSignal(nextEvent);
      if (visualSignalTimerRef.current !== null) {
        window.clearTimeout(visualSignalTimerRef.current);
      }
      visualSignalTimerRef.current = window.setTimeout(() => {
        setVisualSignal(null);
        visualSignalTimerRef.current = null;
      }, 2800);

      if (kind === 'success') {
        triggerHaptic([55, 70, 95]);
      } else if (kind === 'error') {
        triggerHaptic(240);
      } else {
        triggerHaptic(35);
      }
    },
    [triggerHaptic]
  );

  const setBlindVoiceMode = useCallback(
    (next: boolean) => {
      setBlindVoiceModeState(next);
      try {
        localStorage.setItem(STORAGE_KEY_BLIND_VOICE_MODE, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      if (next) {
        try {
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate([45, 60, 45]);
          }
        } catch {
          // Ignore
        }
      }
    },
    []
  );

  const toggleBlindVoiceMode = useCallback(() => {
    setBlindVoiceMode(!blindVoiceMode);
  }, [blindVoiceMode, setBlindVoiceMode]);

  const setDeafVisualSignMode = useCallback(
    (next: boolean) => {
      setDeafVisualSignModeState(next);
      try {
        localStorage.setItem(STORAGE_KEY_DEAF_VISUAL_SIGN_MODE, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      if (next) {
        emitVisualSignal('info', 'Mode Sourd & Malentendant activé (Signes, Sous-titres & Vibrations)');
      }
    },
    [emitVisualSignal]
  );

  const toggleDeafVisualSignMode = useCallback(() => {
    setDeafVisualSignMode(!deafVisualSignMode);
  }, [deafVisualSignMode, setDeafVisualSignMode]);

  const setSignLanguageStyle = useCallback((next: SignLanguageStyle) => {
    setSignLanguageStyleState(next);
    try {
      localStorage.setItem(STORAGE_KEY_SIGN_STYLE, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setPreviewTierOverride = useCallback((next: TesterTierPreview) => {
    setPreviewTierOverrideState(next);
    try {
      localStorage.setItem(STORAGE_KEY_TESTER_TIER, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        isDark: resolvedTheme === 'dark',
        setTheme,
        toggleTheme,
        calmReading,
        setCalmReading,
        toggleCalmReading,
        fontScale,
        setFontScale,
        highContrast,
        setHighContrast,
        toggleHighContrast,
        reducedMotion,
        setReducedMotion,
        toggleReducedMotion,
        hapticsEnabled,
        setHapticsEnabled,
        toggleHaptics,
        triggerHaptic,
        hapticNavigate,
        hapticSuccess,
        hapticError,
        blindVoiceMode,
        setBlindVoiceMode,
        toggleBlindVoiceMode,
        deafVisualSignMode,
        setDeafVisualSignMode,
        toggleDeafVisualSignMode,
        signLanguageStyle,
        setSignLanguageStyle,
        visualSignal,
        emitVisualSignal,
        previewTierOverride,
        setPreviewTierOverride,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

