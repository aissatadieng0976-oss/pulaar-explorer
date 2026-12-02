import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ActiveTab, VerifiedSubscriptionView } from '../types/pulaar';

export type EffectiveAccessTier = 'free' | 'standard' | 'premium';
export type CreatorTierOverride = 'live' | EffectiveAccessTier;

export const FREE_DAILY_LIMIT_SECONDS = 1200; // 20 minutes / day Free Discovery
export const STANDARD_DAILY_VISION_LIMIT = 3; // Legacy QA constant
export const STANDARD_GALLERY_PREVIEW_LIMIT = 3; // Legacy QA constant
/**
 * Closed testing phase (Google Play / Apple App Store): keeps full Accès Intégral unlocked
 * for invited testers with zero blocking screen during testing. Creator PIN switcher can still
 * preview the 20-min free discovery mode at any time.
 */
export const CLOSED_BETA_FULL_ACCESS = true;

const STORAGE_FREE_TIMER_KEY = 'pulaar_free_daily_timer_v4';
const STORAGE_STANDARD_VISION_KEY = 'pulaar_standard_vision_daily_v2';
const SESSION_CREATOR_PIN_TOKEN = 'pulaar_creator_pin_session_v1';
const SESSION_CREATOR_TIER_OVERRIDE = 'pulaar_creator_tier_override_v2';

// Automatically clear legacy counters on all phones at boot
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem('pulaar_free_daily_timer_v1');
    window.localStorage.removeItem('pulaar_free_daily_timer_v2');
    window.localStorage.removeItem('pulaar_free_daily_timer_v3');
    window.localStorage.removeItem('pulaar_standard_vision_daily_v1');
    window.sessionStorage.removeItem('pulaar_creator_tier_override_v1');
  } catch {
    // Ignore storage errors
  }
}

// Tabs that are ALWAYS free & accessible even after 5-min expiration
// (vital disability emergency communication cards, Open Letter EEH & subscription management)
export const ALWAYS_FREE_TABS = new Set<ActiveTab>(['accessibility', 'subscriptions', 'home', 'open_letter']);

// Tabs strictly locked once the 5-min daily free discovery timer expires
export const FREE_TIMER_LOCKED_TABS = new Set<ActiveTab>([
  'chat',
  'translate',
  'converter',
  'vision',
  'learn',
  'culture',
  'corpus',
  'favorites',
  'encyclopedia',
  'museum',
  'tools',
]);

function getTodayLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readDailyCounter(storageKey: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    if (parsed.date !== getTodayLocalDateKey()) return 0;
    return typeof parsed.count === 'number' && Number.isFinite(parsed.count) && parsed.count >= 0
      ? Math.floor(parsed.count)
      : 0;
  } catch {
    return 0;
  }
}

function writeDailyCounter(storageKey: string, count: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        date: getTodayLocalDateKey(),
        count: Math.max(0, Math.floor(count)),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function formatCountdownMmSs(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface AccessControlContextValue {
  effectiveTier: EffectiveAccessTier;
  isFree: boolean;
  isStandard: boolean;
  isPremium: boolean;
  // Free 5-min daily timer
  freeUsedSeconds: number;
  freeRemainingSeconds: number;
  freeTimeExpired: boolean;
  isTabBlockedByFreeTimer: (tab: ActiveTab) => boolean;
  // Standard 3-photo/day limit & 3-item gallery limit
  visionUsedToday: number;
  visionRemainingToday: number;
  visionLimitReached: boolean;
  recordVisionAnalysis: () => void;
  galleryItemLimit: number | null; // null = unlimited (Premium); 3 = Standard cap
  canUseUnlimitedImageSearch: boolean;
  canAccessDeepCountryEncyclopedia: boolean;
  canUseOfflineMode: boolean;
  // Creator / Tester PIN-protected mode
  creatorUnlocked: boolean;
  creatorPinConfigured: boolean;
  creatorTierOverride: CreatorTierOverride;
  creatorModalOpen: boolean;
  openCreatorPinModal: () => void;
  closeCreatorPinModal: () => void;
  setupCreatorPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  verifyCreatorPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  setCreatorTierOverride: (tier: CreatorTierOverride) => void;
  lockCreatorSession: () => void;
  simulateFreeExpired: () => void;
  resetFreeTimer: () => void;
  resetVisionCounter: () => void;
  // Navigation helper
  onOpenSubscriptions: () => void;
  onOpenEmergencyAccessibility: () => void;
}

const AccessControlContext = createContext<AccessControlContextValue | null>(null);

interface AccessControlProviderProps {
  activeTab: ActiveTab;
  verifiedSubscription: VerifiedSubscriptionView | null;
  adminToken: string | null;
  onOpenSubscriptions: () => void;
  onOpenEmergencyAccessibility: () => void;
  children: React.ReactNode;
}

export const AccessControlProvider: React.FC<AccessControlProviderProps> = ({
  activeTab,
  verifiedSubscription,
  adminToken,
  onOpenSubscriptions,
  onOpenEmergencyAccessibility,
  children,
}) => {
  const [freeUsedSeconds, setFreeUsedSeconds] = useState<number>(() =>
    readDailyCounter(STORAGE_FREE_TIMER_KEY)
  );
  const [visionUsedToday, setVisionUsedToday] = useState<number>(() =>
    readDailyCounter(STORAGE_STANDARD_VISION_KEY)
  );

  // PIN-protected Creator / Tester state (verified against server — zero hardcoded PINs)
  const [creatorUnlocked, setCreatorUnlocked] = useState(false);
  const [creatorPinConfigured, setCreatorPinConfigured] = useState(true);
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [creatorTierOverride, setCreatorTierOverrideState] = useState<CreatorTierOverride>(() => {
    if (typeof window === 'undefined') return 'live';
    try {
      const saved = window.sessionStorage.getItem(SESSION_CREATOR_TIER_OVERRIDE);
      if (saved === 'free' || saved === 'standard' || saved === 'premium') return saved;
    } catch {
      // ignore
    }
    return 'live';
  });

  // Check server PIN config & re-verify any existing sessionStorage token
  useEffect(() => {
    let active = true;
    fetch('/api/access/creator-pin/status')
      .then((r) => r.json())
      .then((d) => {
        if (active && typeof d?.configured === 'boolean') {
          setCreatorPinConfigured(d.configured);
        }
      })
      .catch(() => undefined);

    if (typeof window !== 'undefined') {
      try {
        const savedToken = window.sessionStorage.getItem(SESSION_CREATOR_PIN_TOKEN);
        if (savedToken) {
          fetch('/api/access/creator-pin/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: savedToken }),
          })
            .then((r) => r.json())
            .then((d) => {
              if (!active) return;
              if (d?.valid) {
                setCreatorUnlocked(true);
              } else {
                window.sessionStorage.removeItem(SESSION_CREATOR_PIN_TOKEN);
                window.sessionStorage.removeItem(SESSION_CREATOR_TIER_OVERRIDE);
                setCreatorUnlocked(false);
                setCreatorTierOverrideState('live');
              }
            })
            .catch(() => undefined);
        }
      } catch {
        // ignore
      }
    }

    return () => {
      active = false;
    };
  }, []);

  // Also unlock creator switcher if full Owner Admin is already logged in
  const effectiveCreatorUnlocked = creatorUnlocked || Boolean(adminToken);

  // Compute authoritative effective tier
  const liveTier: EffectiveAccessTier = useMemo(() => {
    if (
      verifiedSubscription?.verifiedByProvider &&
      (verifiedSubscription.status === 'active' || verifiedSubscription.status === 'trialing')
    ) {
      if (verifiedSubscription.planId === 'standard') return 'standard';
      return 'premium';
    }
    if (CLOSED_BETA_FULL_ACCESS) {
      return 'premium';
    }
    return 'free';
  }, [verifiedSubscription]);

  const effectiveTier: EffectiveAccessTier = useMemo(() => {
    if (effectiveCreatorUnlocked && creatorTierOverride !== 'live') {
      return creatorTierOverride;
    }
    return liveTier;
  }, [effectiveCreatorUnlocked, creatorTierOverride, liveTier]);

  // Real persistent 30-minute/day silent background timer when Free tier is active
  useEffect(() => {
    if (effectiveTier !== 'free') return undefined;
    // Do NOT burn free discovery minutes while user is on emergency disability cards or subscriptions
    if (activeTab === 'accessibility' || activeTab === 'subscriptions') return undefined;

    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setFreeUsedSeconds((prev) => {
        const storedToday = readDailyCounter(STORAGE_FREE_TIMER_KEY);
        const baseline = storedToday === 0 && prev > 0 ? 0 : Math.max(prev, storedToday);
        if (baseline >= FREE_DAILY_LIMIT_SECONDS) {
          writeDailyCounter(STORAGE_FREE_TIMER_KEY, FREE_DAILY_LIMIT_SECONDS);
          return FREE_DAILY_LIMIT_SECONDS;
        }
        const next = baseline + 1;
        writeDailyCounter(STORAGE_FREE_TIMER_KEY, next);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [effectiveTier, activeTab]);

  const freeRemainingSeconds = Math.max(0, FREE_DAILY_LIMIT_SECONDS - freeUsedSeconds);
  // Automatic blocking disabled: everyone has direct, open access to all tabs without a paywall wall.
  // Only an explicit Creator PIN simulation ('free' + simulateFreeExpired) can preview the lock screen.
  const freeTimeExpired =
    effectiveCreatorUnlocked &&
    creatorTierOverride === 'free' &&
    freeUsedSeconds >= FREE_DAILY_LIMIT_SECONDS;

  const isTabBlockedByFreeTimer = useCallback(
    (tab: ActiveTab) => {
      if (!freeTimeExpired) return false;
      return FREE_TIMER_LOCKED_TABS.has(tab);
    },
    [freeTimeExpired]
  );

  const recordVisionAnalysis = useCallback(() => {
    setVisionUsedToday((prev) => {
      const stored = readDailyCounter(STORAGE_STANDARD_VISION_KEY);
      const next = Math.max(prev, stored) + 1;
      writeDailyCounter(STORAGE_STANDARD_VISION_KEY, next);
      return next;
    });
  }, []);

  const visionRemainingToday =
    effectiveTier === 'premium'
      ? 999
      : Math.max(0, STANDARD_DAILY_VISION_LIMIT - visionUsedToday);
  const visionLimitReached =
    effectiveTier === 'standard' && visionUsedToday >= STANDARD_DAILY_VISION_LIMIT;

  const setCreatorTierOverride = useCallback(
    (tier: CreatorTierOverride) => {
      if (!effectiveCreatorUnlocked) return;
      setCreatorTierOverrideState(tier);
      try {
        window.sessionStorage.setItem(SESSION_CREATOR_TIER_OVERRIDE, tier);
      } catch {
        // ignore
      }
    },
    [effectiveCreatorUnlocked]
  );

  const setupCreatorPin = useCallback(async (pin: string) => {
    try {
      const resp = await fetch('/api/access/creator-pin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.token) {
        return { ok: false, error: data?.error || 'Impossible de configurer le code PIN.' };
      }
      window.sessionStorage.setItem(SESSION_CREATOR_PIN_TOKEN, data.token);
      setCreatorPinConfigured(true);
      setCreatorUnlocked(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erreur de communication avec le serveur.' };
    }
  }, []);

  const verifyCreatorPin = useCallback(async (pin: string) => {
    try {
      const resp = await fetch('/api/access/creator-pin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.token) {
        return { ok: false, error: data?.error || 'Code PIN incorrect.' };
      }
      window.sessionStorage.setItem(SESSION_CREATOR_PIN_TOKEN, data.token);
      setCreatorUnlocked(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erreur de communication avec le serveur.' };
    }
  }, []);

  const lockCreatorSession = useCallback(() => {
    setCreatorUnlocked(false);
    setCreatorTierOverrideState('live');
    try {
      window.sessionStorage.removeItem(SESSION_CREATOR_PIN_TOKEN);
      window.sessionStorage.removeItem(SESSION_CREATOR_TIER_OVERRIDE);
    } catch {
      // ignore
    }
  }, []);

  const simulateFreeExpired = useCallback(() => {
    if (!effectiveCreatorUnlocked) return;
    writeDailyCounter(STORAGE_FREE_TIMER_KEY, FREE_DAILY_LIMIT_SECONDS);
    setFreeUsedSeconds(FREE_DAILY_LIMIT_SECONDS);
    setCreatorTierOverride('free');
  }, [effectiveCreatorUnlocked, setCreatorTierOverride]);

  const resetFreeTimer = useCallback(() => {
    if (!effectiveCreatorUnlocked) return;
    writeDailyCounter(STORAGE_FREE_TIMER_KEY, 0);
    setFreeUsedSeconds(0);
  }, [effectiveCreatorUnlocked]);

  const resetVisionCounter = useCallback(() => {
    if (!effectiveCreatorUnlocked) return;
    writeDailyCounter(STORAGE_STANDARD_VISION_KEY, 0);
    setVisionUsedToday(0);
  }, [effectiveCreatorUnlocked]);

  const isExplicitCreatorRestriction =
    effectiveCreatorUnlocked && creatorTierOverride !== 'live' && creatorTierOverride !== 'premium';

  const value: AccessControlContextValue = {
    effectiveTier,
    isFree: effectiveTier === 'free',
    isStandard: effectiveTier === 'standard',
    isPremium: effectiveTier === 'premium',
    freeUsedSeconds,
    freeRemainingSeconds,
    freeTimeExpired,
    isTabBlockedByFreeTimer,
    visionUsedToday,
    visionRemainingToday,
    visionLimitReached: isExplicitCreatorRestriction ? visionLimitReached : false,
    recordVisionAnalysis,
    galleryItemLimit: isExplicitCreatorRestriction ? STANDARD_GALLERY_PREVIEW_LIMIT : null,
    canUseUnlimitedImageSearch: !isExplicitCreatorRestriction,
    canAccessDeepCountryEncyclopedia: !isExplicitCreatorRestriction,
    canUseOfflineMode: !isExplicitCreatorRestriction,
    creatorUnlocked: effectiveCreatorUnlocked,
    creatorPinConfigured,
    creatorTierOverride,
    creatorModalOpen,
    openCreatorPinModal: () => setCreatorModalOpen(true),
    closeCreatorPinModal: () => setCreatorModalOpen(false),
    setupCreatorPin,
    verifyCreatorPin,
    setCreatorTierOverride,
    lockCreatorSession,
    simulateFreeExpired,
    resetFreeTimer,
    resetVisionCounter,
    onOpenSubscriptions,
    onOpenEmergencyAccessibility,
  };

  return (
    <AccessControlContext.Provider value={value}>
      {children}
    </AccessControlContext.Provider>
  );
};

export function useAccessControl(): AccessControlContextValue {
  const ctx = useContext(AccessControlContext);
  if (!ctx) {
    throw new Error('useAccessControl must be used inside AccessControlProvider');
  }
  return ctx;
}
