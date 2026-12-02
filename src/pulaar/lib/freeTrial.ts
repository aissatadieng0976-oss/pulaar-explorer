export const FREE_TRIAL_SECONDS = 15 * 60;
export const FREE_TRIAL_STORAGE_KEY = 'pulaar_free_trial_started_at_v1';
/** Always free: home, tributes (museum/culture), EEH letter, accessibility and the subscription page. */
export const ALWAYS_FREE_TABS = ['home', 'museum', 'culture', 'open_letter', 'accessibility', 'subscriptions'];

export function remainingTrialSeconds(startedAt: number, now: number): number {
  const elapsed = Math.floor((now - startedAt) / 1000);
  return Math.max(0, FREE_TRIAL_SECONDS - elapsed);
}

export function isTabLocked(tab: string, remaining: number, isSubscribed: boolean): boolean {
  if (isSubscribed || remaining > 0) return false;
  return !ALWAYS_FREE_TABS.includes(tab);
}

export function formatTrialClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
