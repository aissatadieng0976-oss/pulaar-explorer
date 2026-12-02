import { describe, expect, it } from 'vitest';
import {
  formatScreenDuration,
  isScreenTimeLockedTab,
  screenTimeBlocked,
  screenTimeRemaining,
} from './screenTime';

describe('screen time rules', () => {
  it('blocks exactly at the daily limit', () => {
    expect(screenTimeBlocked(3600, 60)).toBe(true);
    expect(screenTimeBlocked(3599, 60)).toBe(false);
  });

  it('never blocks when no limit was set by the parent', () => {
    expect(screenTimeBlocked(99999, null)).toBe(false);
    expect(screenTimeBlocked(99999, undefined)).toBe(false);
    expect(screenTimeBlocked(99999, 0)).toBe(false);
  });

  it('counts the time still allowed', () => {
    expect(screenTimeRemaining(1800, 60)).toBe(1800);
    expect(screenTimeRemaining(4000, 60)).toBe(0);
  });

  it('keeps the free pages readable after the limit is reached', () => {
    expect(isScreenTimeLockedTab('home', true, true)).toBe(false);
    expect(isScreenTimeLockedTab('open_letter', true, true)).toBe(false);
    expect(isScreenTimeLockedTab('chat', true, true)).toBe(true);
  });

  it('holds every page before the visitor acknowledges the limit', () => {
    expect(isScreenTimeLockedTab('home', true, false)).toBe(true);
    expect(isScreenTimeLockedTab('home', false, false)).toBe(false);
  });

  it('writes durations the way the card shows them', () => {
    expect(formatScreenDuration(3725)).toBe('1 h 02');
    expect(formatScreenDuration(125)).toBe('2 min 05');
    expect(formatScreenDuration(9)).toBe('9 s');
  });
});
