import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActiveTab, AiQuotaStatus } from '../types/pulaar';

const AI_ACTIVE_TABS = new Set<ActiveTab>(['chat', 'translate', 'converter', 'vision']);
const HEARTBEAT_FLUSH_SECONDS = 10;
const USER_IDLE_TIMEOUT_MS = 45_000;

export function getBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && tz.length <= 64 ? tz : 'UTC';
  } catch {
    return 'UTC';
  }
}

export function formatRemainingTime(seconds: number | null): string {
  if (seconds === null) return '';
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface UseAiQuotaParams {
  activeTab: ActiveTab;
  aiRequestInFlight: boolean;
  settingsOpen: boolean;
  billingToken: string | null;
  adminToken: string | null;
  isPremiumHint: boolean;
}

export function useAiQuota({
  activeTab,
  aiRequestInFlight,
  settingsOpen,
  billingToken,
  adminToken,
  isPremiumHint,
}: UseAiQuotaParams) {
  const [quota, setQuota] = useState<AiQuotaStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const pendingSecondsRef = useRef(0);
  const lastActivityMsRef = useRef<number>(Date.now());
  const flushingRef = useRef(false);
  const quotaRef = useRef<AiQuotaStatus | null>(null);
  quotaRef.current = quota;

  const billingTokenRef = useRef<string | null>(billingToken);
  billingTokenRef.current = billingToken;

  const adminTokenRef = useRef<string | null>(adminToken);
  adminTokenRef.current = adminToken;

  const markActivity = useCallback(() => {
    lastActivityMsRef.current = Date.now();
  }, []);

  const refreshQuota = useCallback(async () => {
    const tz = getBrowserTimezone();
    try {
      const headers: Record<string, string> = {
        'X-User-Timezone': tz,
        ...(billingTokenRef.current ? { Authorization: `Bearer ${billingTokenRef.current}` } : {}),
        ...(adminTokenRef.current ? { 'X-Pulaar-Admin': adminTokenRef.current } : {}),
      };
      const resp = await fetch(`/api/ai/quota?tz=${encodeURIComponent(tz)}`, {
        method: 'GET',
        headers,
        credentials: 'same-origin',
      });
      if (!resp.ok) return;
      const data = (await resp.json()) as AiQuotaStatus;
      setQuota(data);
    } catch {
      // Keep last known quota state if offline
    } finally {
      setLoading(false);
    }
  }, []);

  const flushPendingSeconds = useCallback(async (keepalive = false) => {
    const delta = pendingSecondsRef.current;
    if (delta <= 0) return;
    if (flushingRef.current && !keepalive) return;
    if (quotaRef.current?.isPremium || quotaRef.current?.isOwner) {
      pendingSecondsRef.current = 0;
      return;
    }

    pendingSecondsRef.current = 0;
    flushingRef.current = true;
    const tz = getBrowserTimezone();

    try {
      const resp = await fetch('/api/ai/quota/heartbeat', {
        method: 'POST',
        credentials: 'same-origin',
        keepalive,
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-User-Timezone': tz,
          ...(billingTokenRef.current
            ? { Authorization: `Bearer ${billingTokenRef.current}` }
            : {}),
          ...(adminTokenRef.current ? { 'X-Pulaar-Admin': adminTokenRef.current } : {}),
        },
        body: JSON.stringify({
          deltaSeconds: Math.min(15, delta),
          timezone: tz,
        }),
      });
      if (resp.ok) {
        const updated = (await resp.json()) as AiQuotaStatus;
        setQuota(updated);
      }
    } catch {
      // Re-queue unsent seconds so the next flush syncs accurately
      pendingSecondsRef.current = Math.min(15, pendingSecondsRef.current + delta);
    } finally {
      flushingRef.current = false;
    }
  }, []);

  const notifyQuotaExceeded = useCallback((serverQuota?: AiQuotaStatus) => {
    pendingSecondsRef.current = 0;
    if (serverQuota) {
      setQuota(serverQuota);
      return;
    }
    setQuota((prev) =>
      prev
        ? {
            ...prev,
            usedSeconds: prev.limitSeconds,
            remainingSeconds: 0,
            exhausted: true,
          }
        : prev
    );
  }, []);

  // Fetch initial quota and refresh whenever billing session, owner session, or Premium status changes
  useEffect(() => {
    void refreshQuota();
  }, [billingToken, adminToken, isPremiumHint, refreshQuota]);

  // Mark activity when entering an AI tab or starting an AI request
  useEffect(() => {
    if (AI_ACTIVE_TABS.has(activeTab) || aiRequestInFlight) {
      lastActivityMsRef.current = Date.now();
    } else if (pendingSecondsRef.current > 0) {
      // Flush any accumulated active seconds when leaving AI tabs
      void flushPendingSeconds(false);
    }
  }, [activeTab, aiRequestInFlight, flushPendingSeconds]);

  // Listen to real foreground user interactions only while on an AI workspace
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const handleUserActivity = () => {
      if (document.visibilityState === 'visible') {
        lastActivityMsRef.current = Date.now();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Immediately stop counting & flush accrued foreground seconds on background transition
        void flushPendingSeconds(true);
      } else {
        // When returning to foreground, re-check server quota (handles midnight rollover!)
        void refreshQuota();
      }
    };

    const handlePageHide = () => {
      void flushPendingSeconds(true);
    };

    window.addEventListener('pointerdown', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity, { passive: true });
    window.addEventListener('touchstart', handleUserActivity, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [flushPendingSeconds, refreshQuota]);

  // 1-second active-only foreground ticker + automatic local-midnight reset check
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const intervalId = window.setInterval(() => {
      const current = quotaRef.current;
      if (!current) return;

      // Auto-reset at local midnight without requiring manual refresh
      const resetMs = Date.parse(current.resetAtIso);
      if (Number.isFinite(resetMs) && Date.now() >= resetMs) {
        pendingSecondsRef.current = 0;
        void refreshQuota();
        return;
      }

      if (current.isPremium || current.exhausted) return;

      // Strictly exclude background time, hidden tabs, Settings modal, and non-AI tabs
      const isVisible = document.visibilityState === 'visible';
      const isOnAiTab = AI_ACTIVE_TABS.has(activeTab);
      const isRecentlyActive =
        aiRequestInFlight || Date.now() - lastActivityMsRef.current <= USER_IDLE_TIMEOUT_MS;

      if (!isVisible || settingsOpen || !isOnAiTab || !isRecentlyActive) {
        if (pendingSecondsRef.current > 0) {
          void flushPendingSeconds(false);
        }
        return;
      }

      pendingSecondsRef.current += 1;

      setQuota((prev) => {
        if (!prev || prev.isPremium || prev.remainingSeconds === null) return prev;
        const nextRemaining = Math.max(0, prev.remainingSeconds - 1);
        const nextUsed = Math.min(prev.limitSeconds, prev.limitSeconds - nextRemaining);
        return {
          ...prev,
          usedSeconds: nextUsed,
          remainingSeconds: nextRemaining,
          exhausted: nextRemaining <= 0,
        };
      });

      const nextRemainingEstimate =
        current.remainingSeconds !== null ? Math.max(0, current.remainingSeconds - 1) : null;
      if (
        pendingSecondsRef.current >= HEARTBEAT_FLUSH_SECONDS ||
        nextRemainingEstimate === 0
      ) {
        void flushPendingSeconds(false);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [activeTab, aiRequestInFlight, settingsOpen, flushPendingSeconds, refreshQuota]);

  // Periodic live sync (every 30s while visible) so dynamic admin quota limit changes
  // take effect immediately for active or exhausted non-Premium users without server restart
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const syncId = window.setInterval(() => {
      const current = quotaRef.current;
      if (!current || current.isPremium || current.isOwner) return;
      if (document.visibilityState !== 'visible') return;
      if (pendingSecondsRef.current > 0) return;
      void refreshQuota();
    }, 30_000);
    return () => window.clearInterval(syncId);
  }, [refreshQuota]);

  return {
    quota,
    loading,
    refreshQuota,
    markActivity,
    notifyQuotaExceeded,
  };
}
