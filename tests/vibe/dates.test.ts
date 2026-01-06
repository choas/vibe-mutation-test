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

describe('formatDate', () => {
  it('formats date as YYYY-MM-DD', () => {
    expect(formatDate(new Date(2024, 0, 15))).toBe('2024-01-15');
  });

  it('pads single digit month and day', () => {
    expect(formatDate(new Date(2024, 4, 5))).toBe('2024-05-05');
  });

  it('handles December correctly', () => {
    expect(formatDate(new Date(2024, 11, 25))).toBe('2024-12-25');
  });
});

describe('diffInDays', () => {
  it('returns positive difference when date2 is after date1', () => {
    const date1 = new Date(2024, 0, 1);
    const date2 = new Date(2024, 0, 10);
    expect(diffInDays(date1, date2)).toBe(9);
  });

  it('returns negative difference when date2 is before date1', () => {
    const date1 = new Date(2024, 0, 10);
    const date2 = new Date(2024, 0, 1);
    expect(diffInDays(date1, date2)).toBe(-9);
  });

  it('returns 0 for same date', () => {
    const date = new Date(2024, 0, 1);
    expect(diffInDays(date, date)).toBe(0);
  });
});

describe('addDays', () => {
  it('adds days to a date', () => {
    const date = new Date(2024, 0, 1);
    const result = addDays(date, 5);
    expect(result.getDate()).toBe(6);
  });

  it('handles month rollover', () => {
    const date = new Date(2024, 0, 30);
    const result = addDays(date, 5);
    expect(result.getMonth()).toBe(1);
  });

  it('handles negative days', () => {
    const date = new Date(2024, 0, 10);
    const result = addDays(date, -5);
    expect(result.getDate()).toBe(5);
  });

  it('does not modify original date', () => {
    const date = new Date(2024, 0, 1);
    addDays(date, 5);
    expect(date.getDate()).toBe(1);
  });
});

describe('isWeekend', () => {
  it('returns true for Saturday', () => {
    expect(isWeekend(new Date(2024, 0, 6))).toBe(true);
  });

  it('returns true for Sunday', () => {
    expect(isWeekend(new Date(2024, 0, 7))).toBe(true);
  });

  it('returns false for Monday', () => {
    expect(isWeekend(new Date(2024, 0, 8))).toBe(false);
  });

  it('returns false for Friday', () => {
    expect(isWeekend(new Date(2024, 0, 5))).toBe(false);
  });
});

describe('startOfDay', () => {
  it('sets time to midnight', () => {
    const date = new Date(2024, 0, 1, 14, 30, 45);
    const result = startOfDay(date);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
  });

  it('does not modify original date', () => {
    const date = new Date(2024, 0, 1, 14, 30);
    startOfDay(date);
    expect(date.getHours()).toBe(14);
  });
});

describe('isSameDay', () => {
  it('returns true for same date', () => {
    const date1 = new Date(2024, 0, 1, 10, 0);
    const date2 = new Date(2024, 0, 1, 20, 0);
    expect(isSameDay(date1, date2)).toBe(true);
  });

  it('returns false for different days', () => {
    const date1 = new Date(2024, 0, 1);
    const date2 = new Date(2024, 0, 2);
    expect(isSameDay(date1, date2)).toBe(false);
  });
});

describe('daysInMonth', () => {
  it('returns 31 for January', () => {
    expect(daysInMonth(2024, 0)).toBe(31);
  });

  it('returns 28 for February in non-leap year', () => {
    expect(daysInMonth(2023, 1)).toBe(28);
  });

  it('returns 29 for February in leap year', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
  });

  it('returns 30 for April', () => {
    expect(daysInMonth(2024, 3)).toBe(30);
  });
});

describe('isLeapYear', () => {
  it('returns true for years divisible by 4', () => {
    expect(isLeapYear(2024)).toBe(true);
  });

  it('returns false for years divisible by 100 but not 400', () => {
    expect(isLeapYear(1900)).toBe(false);
  });

  it('returns true for years divisible by 400', () => {
    expect(isLeapYear(2000)).toBe(true);
  });

  it('returns false for regular years', () => {
    expect(isLeapYear(2023)).toBe(false);
  });
});
