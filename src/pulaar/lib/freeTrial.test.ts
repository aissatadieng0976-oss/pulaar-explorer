import { describe, expect, it } from 'vitest';
import { isTabLocked, remainingTrialSeconds, formatTrialClock } from './freeTrial';

describe('free trial', () => {
  it('gives 15 minutes', () => {
    expect(remainingTrialSeconds(0, 0)).toBe(900);
    expect(remainingTrialSeconds(0, 901_000)).toBe(0);
  });
  it('locks paid tabs only after expiry', () => {
    expect(isTabLocked('chat', 10, false)).toBe(false);
    expect(isTabLocked('chat', 0, false)).toBe(true);
    expect(isTabLocked('chat', 0, true)).toBe(false);
  });
  it('keeps home, tributes and EEH letter free', () => {
    for (const t of ['home', 'museum', 'culture', 'open_letter']) expect(isTabLocked(t, 0, false)).toBe(false);
  });
  it('formats clock', () => expect(formatTrialClock(899)).toBe('14:59'));
});
