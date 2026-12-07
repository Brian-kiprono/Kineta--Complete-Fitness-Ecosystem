import { describe, expect, it } from 'vitest';
import { addDaysToDateKey, getStartOfWeekKey, toLocalDateKey } from '../utils/date';
import { isSafeHttpUrl, sanitizeText } from '../utils/sanitize';
import {
  formatDistance,
  formatWeight,
  fromDisplayDistanceToKm,
  fromDisplayWeightToKg,
} from '../utils/units';

describe('Units, Dates & Sanitization', () => {
  it('converts metric and imperial weights accurately', () => {
    expect(formatWeight(20, 'metric')).toBe('20 kg');
    expect(formatWeight(20, 'imperial')).toBe('44.1 lb');
    expect(fromDisplayWeightToKg(44.1, 'imperial')).toBeCloseTo(20, 0);
  });

  it('converts metric and imperial distances accurately', () => {
    expect(formatDistance(10, 'metric')).toBe('10 km');
    expect(formatDistance(10, 'imperial')).toBe('6.21 mi');
    expect(fromDisplayDistanceToKm(6.21, 'imperial')).toBeCloseTo(10, 0);
  });

  it('handles local date keys and week start deterministically', () => {
    const key = toLocalDateKey(new Date(2026, 2, 11)); // Wednesday March 11, 2026
    expect(key).toBe('2026-03-11');
    expect(addDaysToDateKey(key, 3)).toBe('2026-03-14');
    expect(getStartOfWeekKey(key)).toBe('2026-03-09'); // Monday
  });

  it('sanitizes text and blocks unsafe URL protocols', () => {
    expect(sanitizeText('  Hello\u0000 World  ')).toBe('Hello World');
    expect(isSafeHttpUrl('https://example.com')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>')).toBe(false);
  });
});
