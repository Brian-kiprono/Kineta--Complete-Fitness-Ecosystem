import { describe, expect, it } from 'vitest';
import { calculateElapsedMs, formatDurationClock } from '../utils/timers';

describe('Timer Utilities', () => {
  it('computes elapsed time accurately when running', () => {
    const elapsed = calculateElapsedMs(5000, false, 10000, 14500);
    expect(elapsed).toBe(9500);
  });

  it('freezes elapsed time when paused', () => {
    const elapsed = calculateElapsedMs(5000, true, 10000, 25000);
    expect(elapsed).toBe(5000);
  });

  it('formats mm:ss and h:mm:ss cleanly', () => {
    expect(formatDurationClock(0)).toBe('00:00');
    expect(formatDurationClock(75)).toBe('01:15');
    expect(formatDurationClock(3661)).toBe('1:01:01');
  });
});
