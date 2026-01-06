import { describe, it, expect } from 'vitest';
import { chunk, unique, flatten, intersection, difference, groupBy, takeLast } from '../../src/arrays';

/**
 * Tests generated from specification only.
 * The AI was given only function signatures and docstrings,
 * not the implementation.
 */

describe('chunk', () => {
  it('splits array into equal chunks', () => {
    expect(chunk([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);
  });

  it('handles remainder in last chunk', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('handles chunk size equal to array length', () => {
    expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]]);
  });

  it('handles chunk size larger than array', () => {
    expect(chunk([1, 2], 5)).toEqual([[1, 2]]);
  });

  it('handles chunk size of 1', () => {
    expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
  });

  it('returns empty array for empty input', () => {
    expect(chunk([], 3)).toEqual([]);
  });

  it('returns empty array for size 0', () => {
    expect(chunk([1, 2, 3], 0)).toEqual([]);
  });

  it('returns empty array for negative size', () => {
    expect(chunk([1, 2, 3], -1)).toEqual([]);
  });

  it('handles single element array', () => {
    expect(chunk([1], 3)).toEqual([[1]]);
  });
});

describe('unique', () => {
  it('removes duplicates', () => {
    expect(unique([1, 2, 2, 3])).toEqual([1, 2, 3]);
  });

  it('preserves first occurrence order', () => {
    expect(unique([3, 1, 2, 1, 3, 2])).toEqual([3, 1, 2]);
  });

  it('handles no duplicates', () => {
    expect(unique([1, 2, 3])).toEqual([1, 2, 3]);
  });

  it('handles all duplicates', () => {
    expect(unique([1, 1, 1])).toEqual([1]);
  });

  it('handles empty array', () => {
    expect(unique([])).toEqual([]);
  });

  it('handles single element', () => {
    expect(unique([1])).toEqual([1]);
  });

  it('handles strings', () => {
    expect(unique(['a', 'b', 'a'])).toEqual(['a', 'b']);
  });

  it('distinguishes types (strict equality)', () => {
    expect(unique([1, '1', 1])).toEqual([1, '1']);
  });
});

describe('flatten', () => {
  it('flattens nested arrays', () => {
    expect(flatten([[1, 2], [3, 4]])).toEqual([1, 2, 3, 4]);
  });

  it('handles mixed nested and flat', () => {
    expect(flatten([1, [2, 3], 4])).toEqual([1, 2, 3, 4]);
  });

  it('only flattens one level', () => {
    expect(flatten([[1, [2, 3]], 4])).toEqual([1, [2, 3], 4]);
  });

  it('handles empty nested arrays', () => {
    expect(flatten([[], [1], []])).toEqual([1]);
  });

  it('handles empty input', () => {
    expect(flatten([])).toEqual([]);
  });

  it('handles already flat array', () => {
    expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);
  });

  it('handles single nested array', () => {
    expect(flatten([[1, 2, 3]])).toEqual([1, 2, 3]);
  });
});

describe('intersection', () => {
  it('returns common elements', () => {
    expect(intersection([1, 2, 3], [2, 3, 4])).toEqual([2, 3]);
  });

  it('preserves order from first array', () => {
    expect(intersection([3, 2, 1], [1, 2])).toEqual([2, 1]);
  });

  it('returns empty when no overlap', () => {
    expect(intersection([1, 2], [3, 4])).toEqual([]);
  });

  it('handles empty first array', () => {
    expect(intersection([], [1, 2])).toEqual([]);
  });

  it('handles empty second array', () => {
    expect(intersection([1, 2], [])).toEqual([]);
  });

  it('handles identical arrays', () => {
    expect(intersection([1, 2, 3], [1, 2, 3])).toEqual([1, 2, 3]);
  });

  it('handles duplicates in first array', () => {
    expect(intersection([1, 1, 2], [1, 2])).toEqual([1, 1, 2]);
  });
});

describe('difference', () => {
  it('returns elements only in first array', () => {
    expect(difference([1, 2, 3], [2, 3, 4])).toEqual([1]);
  });

  it('returns all when no overlap', () => {
    expect(difference([1, 2], [3, 4])).toEqual([1, 2]);
  });

  it('returns empty when all overlap', () => {
    expect(difference([1, 2], [1, 2, 3])).toEqual([]);
  });

  it('handles empty first array', () => {
    expect(difference([], [1, 2])).toEqual([]);
  });

  it('handles empty second array', () => {
    expect(difference([1, 2], [])).toEqual([1, 2]);
  });

  it('handles duplicates in first array', () => {
    expect(difference([1, 1, 2], [2])).toEqual([1, 1]);
  });
});

describe('groupBy', () => {
  it('groups by key function', () => {
    const result = groupBy([1, 2, 3, 4], n => n % 2 === 0 ? 'even' : 'odd');
    expect(result.even).toEqual([2, 4]);
    expect(result.odd).toEqual([1, 3]);
  });

  it('handles single group', () => {
    const result = groupBy([2, 4, 6], () => 'all');
    expect(result.all).toEqual([2, 4, 6]);
  });

  it('handles empty array', () => {
    expect(groupBy([], (x: number) => x)).toEqual({});
  });

  it('preserves order within groups', () => {
    const result = groupBy([1, 3, 2, 4], n => n % 2 === 0 ? 'even' : 'odd');
    expect(result.odd).toEqual([1, 3]);
    expect(result.even).toEqual([2, 4]);
  });

  it('handles objects', () => {
    const items = [{ type: 'a', v: 1 }, { type: 'b', v: 2 }, { type: 'a', v: 3 }];
    const result = groupBy(items, i => i.type);
    expect(result.a.length).toBe(2);
    expect(result.b.length).toBe(1);
  });
});

describe('takeLast', () => {
  it('returns last n elements', () => {
    expect(takeLast([1, 2, 3, 4, 5], 3)).toEqual([3, 4, 5]);
  });

  it('returns all if n >= length', () => {
    expect(takeLast([1, 2], 5)).toEqual([1, 2]);
  });

  it('returns empty for n = 0', () => {
    expect(takeLast([1, 2, 3], 0)).toEqual([]);
  });

  it('returns empty for negative n', () => {
    expect(takeLast([1, 2, 3], -1)).toEqual([]);
  });

  it('handles empty array', () => {
    expect(takeLast([], 3)).toEqual([]);
  });

  it('returns single element for n = 1', () => {
    expect(takeLast([1, 2, 3], 1)).toEqual([3]);
  });

  it('returns all for n = length', () => {
    expect(takeLast([1, 2, 3], 3)).toEqual([1, 2, 3]);
  });
});
