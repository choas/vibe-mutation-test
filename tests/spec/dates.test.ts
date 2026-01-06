import { describe, it, expect } from 'vitest';
import {
  formatDate,
  diffInDays,
  addDays,
  isWeekend,
  startOfDay,
  isSameDay,
  daysInMonth,
  isLeapYear
} from '../../src/dates';

/**
 * Tests generated from specification only.
 * The AI was given only function signatures and docstrings,
 * not the implementation.
 */

describe('formatDate', () => {
  it('formats standard date', () => {
    expect(formatDate(new Date(2024, 5, 15))).toBe('2024-06-15');
  });

  it('pads single digit month', () => {
    expect(formatDate(new Date(2024, 0, 15))).toBe('2024-01-15');
  });

  it('pads single digit day', () => {
    expect(formatDate(new Date(2024, 5, 5))).toBe('2024-06-05');
  });

  it('handles first day of year', () => {
    expect(formatDate(new Date(2024, 0, 1))).toBe('2024-01-01');
  });

  it('handles last day of year', () => {
    expect(formatDate(new Date(2024, 11, 31))).toBe('2024-12-31');
  });

  it('handles leap day', () => {
    expect(formatDate(new Date(2024, 1, 29))).toBe('2024-02-29');
  });

  it('handles different centuries', () => {
    expect(formatDate(new Date(1999, 11, 31))).toBe('1999-12-31');
  });
});

describe('diffInDays', () => {
  it('returns positive for later date', () => {
    const d1 = new Date(2024, 0, 1);
    const d2 = new Date(2024, 0, 10);
    expect(diffInDays(d1, d2)).toBe(9);
  });

  it('returns negative for earlier date', () => {
    const d1 = new Date(2024, 0, 10);
    const d2 = new Date(2024, 0, 1);
    expect(diffInDays(d1, d2)).toBe(-9);
  });

  it('returns 0 for same date', () => {
    const d = new Date(2024, 0, 15);
    expect(diffInDays(d, new Date(d))).toBe(0);
  });

  it('handles month boundary', () => {
    const d1 = new Date(2024, 0, 31);
    const d2 = new Date(2024, 1, 1);
    expect(diffInDays(d1, d2)).toBe(1);
  });

  it('handles year boundary', () => {
    const d1 = new Date(2023, 11, 31);
    const d2 = new Date(2024, 0, 1);
    expect(diffInDays(d1, d2)).toBe(1);
  });

  it('handles leap year February', () => {
    const d1 = new Date(2024, 1, 28);
    const d2 = new Date(2024, 2, 1);
    expect(diffInDays(d1, d2)).toBe(2); // Feb 28 -> Feb 29 -> Mar 1
  });

  it('handles non-leap year February', () => {
    const d1 = new Date(2023, 1, 28);
    const d2 = new Date(2023, 2, 1);
    expect(diffInDays(d1, d2)).toBe(1);
  });

  it('handles different times on same day', () => {
    const d1 = new Date(2024, 0, 1, 0, 0, 0);
    const d2 = new Date(2024, 0, 1, 23, 59, 59);
    expect(diffInDays(d1, d2)).toBe(0);
  });
});

describe('addDays', () => {
  it('adds positive days', () => {
    const result = addDays(new Date(2024, 0, 15), 5);
    expect(result.getDate()).toBe(20);
  });

  it('adds negative days', () => {
    const result = addDays(new Date(2024, 0, 15), -5);
    expect(result.getDate()).toBe(10);
  });

  it('handles month rollover forward', () => {
    const result = addDays(new Date(2024, 0, 30), 5);
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(4);
  });

  it('handles month rollover backward', () => {
    const result = addDays(new Date(2024, 1, 3), -5);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(29);
  });

  it('handles year rollover', () => {
    const result = addDays(new Date(2024, 11, 30), 5);
    expect(result.getFullYear()).toBe(2025);
    expect(result.getMonth()).toBe(0);
  });

  it('does not modify original', () => {
    const original = new Date(2024, 0, 15);
    const originalTime = original.getTime();
    addDays(original, 5);
    expect(original.getTime()).toBe(originalTime);
  });

  it('adds 0 days', () => {
    const original = new Date(2024, 0, 15);
    const result = addDays(original, 0);
    expect(result.getDate()).toBe(15);
  });

  it('handles leap day', () => {
    const result = addDays(new Date(2024, 1, 28), 1);
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(29);
  });
});

describe('isWeekend', () => {
  it('returns true for Saturday', () => {
    // Jan 6, 2024 is Saturday
    expect(isWeekend(new Date(2024, 0, 6))).toBe(true);
  });

  it('returns true for Sunday', () => {
    // Jan 7, 2024 is Sunday
    expect(isWeekend(new Date(2024, 0, 7))).toBe(true);
  });

  it('returns false for Monday', () => {
    expect(isWeekend(new Date(2024, 0, 8))).toBe(false);
  });

  it('returns false for Tuesday', () => {
    expect(isWeekend(new Date(2024, 0, 9))).toBe(false);
  });

  it('returns false for Wednesday', () => {
    expect(isWeekend(new Date(2024, 0, 10))).toBe(false);
  });

  it('returns false for Thursday', () => {
    expect(isWeekend(new Date(2024, 0, 11))).toBe(false);
  });

  it('returns false for Friday', () => {
    expect(isWeekend(new Date(2024, 0, 12))).toBe(false);
  });
});

describe('startOfDay', () => {
  it('sets time to midnight', () => {
    const result = startOfDay(new Date(2024, 0, 15, 14, 30, 45, 123));
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
    expect(result.getMilliseconds()).toBe(0);
  });

  it('preserves date', () => {
    const result = startOfDay(new Date(2024, 5, 20, 18, 0));
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(20);
  });

  it('does not modify original', () => {
    const original = new Date(2024, 0, 15, 14, 30);
    startOfDay(original);
    expect(original.getHours()).toBe(14);
  });

  it('handles already midnight', () => {
    const midnight = new Date(2024, 0, 15, 0, 0, 0, 0);
    const result = startOfDay(midnight);
    expect(result.getTime()).toBe(midnight.getTime());
  });
});

describe('isSameDay', () => {
  it('returns true for same datetime', () => {
    const d = new Date(2024, 0, 15, 12, 0);
    expect(isSameDay(d, new Date(d))).toBe(true);
  });

  it('returns true for different times same day', () => {
    const d1 = new Date(2024, 0, 15, 0, 0);
    const d2 = new Date(2024, 0, 15, 23, 59);
    expect(isSameDay(d1, d2)).toBe(true);
  });

  it('returns false for different days', () => {
    const d1 = new Date(2024, 0, 15);
    const d2 = new Date(2024, 0, 16);
    expect(isSameDay(d1, d2)).toBe(false);
  });

  it('returns false for different months', () => {
    const d1 = new Date(2024, 0, 15);
    const d2 = new Date(2024, 1, 15);
    expect(isSameDay(d1, d2)).toBe(false);
  });

  it('returns false for different years', () => {
    const d1 = new Date(2024, 0, 15);
    const d2 = new Date(2025, 0, 15);
    expect(isSameDay(d1, d2)).toBe(false);
  });
});

describe('daysInMonth', () => {
  it('returns 31 for January', () => {
    expect(daysInMonth(2024, 0)).toBe(31);
  });

  it('returns 28 for February non-leap year', () => {
    expect(daysInMonth(2023, 1)).toBe(28);
  });

  it('returns 29 for February leap year', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
  });

  it('returns 31 for March', () => {
    expect(daysInMonth(2024, 2)).toBe(31);
  });

  it('returns 30 for April', () => {
    expect(daysInMonth(2024, 3)).toBe(30);
  });

  it('returns 31 for May', () => {
    expect(daysInMonth(2024, 4)).toBe(31);
  });

  it('returns 30 for June', () => {
    expect(daysInMonth(2024, 5)).toBe(30);
  });

  it('returns 31 for July', () => {
    expect(daysInMonth(2024, 6)).toBe(31);
  });

  it('returns 31 for August', () => {
    expect(daysInMonth(2024, 7)).toBe(31);
  });

  it('returns 30 for September', () => {
    expect(daysInMonth(2024, 8)).toBe(30);
  });

  it('returns 31 for October', () => {
    expect(daysInMonth(2024, 9)).toBe(31);
  });

  it('returns 30 for November', () => {
    expect(daysInMonth(2024, 10)).toBe(30);
  });

  it('returns 31 for December', () => {
    expect(daysInMonth(2024, 11)).toBe(31);
  });
});

describe('isLeapYear', () => {
  it('returns true for year divisible by 4', () => {
    expect(isLeapYear(2024)).toBe(true);
  });

  it('returns false for year not divisible by 4', () => {
    expect(isLeapYear(2023)).toBe(false);
  });

  it('returns false for century not divisible by 400', () => {
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
  });

  it('returns true for century divisible by 400', () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1600)).toBe(true);
  });

  it('handles year 0', () => {
    expect(isLeapYear(0)).toBe(true);
  });
});
