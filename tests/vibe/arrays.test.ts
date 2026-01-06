import { describe, it, expect } from 'vitest';
import { chunk, unique, flatten, intersection, difference, groupBy, takeLast } from '../../src/arrays';

describe('chunk', () => {
  it('splits array into chunks of specified size', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('handles array smaller than chunk size', () => {
    expect(chunk([1, 2], 5)).toEqual([[1, 2]]);
  });

  it('handles empty array', () => {
    expect(chunk([], 3)).toEqual([]);
  });

  it('handles chunk size of 1', () => {
    expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
  });

  it('returns empty array for size <= 0', () => {
    expect(chunk([1, 2, 3], 0)).toEqual([]);
  });
});

describe('unique', () => {
  it('removes duplicate values', () => {
    expect(unique([1, 2, 2, 3, 3, 3])).toEqual([1, 2, 3]);
  });

  it('preserves order', () => {
    expect(unique([3, 1, 2, 1, 3])).toEqual([3, 1, 2]);
  });

  it('handles empty array', () => {
    expect(unique([])).toEqual([]);
  });

  it('handles array with no duplicates', () => {
    expect(unique([1, 2, 3])).toEqual([1, 2, 3]);
  });
});

describe('flatten', () => {
  it('flattens one level of nesting', () => {
    expect(flatten([[1, 2], [3, 4]])).toEqual([1, 2, 3, 4]);
  });

  it('handles mixed nested and non-nested items', () => {
    expect(flatten([1, [2, 3], 4])).toEqual([1, 2, 3, 4]);
  });

  it('handles empty array', () => {
    expect(flatten([])).toEqual([]);
  });

  it('handles already flat array', () => {
    expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);
  });
});

describe('intersection', () => {
  it('returns common elements', () => {
    expect(intersection([1, 2, 3], [2, 3, 4])).toEqual([2, 3]);
  });

  it('returns empty array when no common elements', () => {
    expect(intersection([1, 2], [3, 4])).toEqual([]);
  });

  it('handles empty arrays', () => {
    expect(intersection([], [1, 2])).toEqual([]);
  });
});

describe('difference', () => {
  it('returns elements in first array not in second', () => {
    expect(difference([1, 2, 3], [2, 3, 4])).toEqual([1]);
  });

  it('returns all elements when no overlap', () => {
    expect(difference([1, 2], [3, 4])).toEqual([1, 2]);
  });

  it('handles empty first array', () => {
    expect(difference([], [1, 2])).toEqual([]);
  });
});

describe('groupBy', () => {
  it('groups elements by key function', () => {
    const result = groupBy([1, 2, 3, 4, 5], n => n % 2 === 0 ? 'even' : 'odd');
    expect(result).toEqual({ odd: [1, 3, 5], even: [2, 4] });
  });

  it('handles empty array', () => {
    expect(groupBy([], (x: number) => x)).toEqual({});
  });
});

describe('takeLast', () => {
  it('returns last n elements', () => {
    expect(takeLast([1, 2, 3, 4, 5], 3)).toEqual([3, 4, 5]);
  });

  it('returns all elements if n > length', () => {
    expect(takeLast([1, 2], 5)).toEqual([1, 2]);
  });

  it('returns empty array for n <= 0', () => {
    expect(takeLast([1, 2, 3], 0)).toEqual([]);
  });

  it('handles empty array', () => {
    expect(takeLast([], 3)).toEqual([]);
  });
});
