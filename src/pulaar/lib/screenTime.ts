/** Pure screen-time rules — no browser or database access, so they can be tested. */

/** How many seconds are reported to the database in one tick. */
export const SCREEN_TICK_SECONDS = 30;

/** Tabs that stay open even when the daily screen-time limit is reached. */
export const SCREEN_TIME_FREE_TABS = [
  'home',
  'museum',
  'culture',
  'open_letter',
  'accessibility',
  'subscriptions',
];

export function screenTimeBlocked(
  usedSeconds: number,
  limitMinutes: number | null | undefined,
): boolean {
  if (typeof limitMinutes !== 'number' || !Number.isFinite(limitMinutes) || limitMinutes <= 0) {
    return false;
  }
  return usedSeconds >= limitMinutes * 60;
}

export function screenTimeRemaining(
  usedSeconds: number,
  limitMinutes: number | null | undefined,
): number {
  if (typeof limitMinutes !== 'number' || !Number.isFinite(limitMinutes)) return 0;
  return Math.max(0, limitMinutes * 60 - usedSeconds);
}

/**
 * A blocked account keeps reading the free pages (home, tributes, EEH letter).
 * Before the visitor acknowledges the limit, every page is held.
 */
export function isScreenTimeLockedTab(tab: string, blocked: boolean, dismissed: boolean): boolean {
  if (!blocked) return false;
  if (dismissed) return !SCREEN_TIME_FREE_TABS.includes(tab);
  return true;
}

export function formatScreenDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) return `${hours} h ${String(mins).padStart(2, '0')}`;
  if (mins > 0) return `${mins} min ${String(secs).padStart(2, '0')}`;
  return `${secs} s`;
}
