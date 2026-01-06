import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { chunk, unique, flatten, intersection, difference, groupBy, takeLast } from '../../src/arrays';

/**
 * Property-based tests using fast-check.
 * These test invariants that must hold for any input.
 */

describe('chunk properties', () => {
  it('total elements are preserved', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.integer({ min: 1, max: 10 }),
        (array, size) => {
          const chunks = chunk(array, size);
          const totalElements = chunks.reduce((sum, c) => sum + c.length, 0);
          expect(totalElements).toBe(array.length);
        }
      )
    );
  });

  it('all chunks except last are exactly size', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 1 }),
        fc.integer({ min: 1, max: 10 }),
        (array, size) => {
          const chunks = chunk(array, size);
          if (chunks.length > 1) {
            chunks.slice(0, -1).forEach(c => {
              expect(c.length).toBe(size);
            });
          }
        }
      )
    );
  });

  it('last chunk is at most size', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 1 }),
        fc.integer({ min: 1, max: 10 }),
        (array, size) => {
          const chunks = chunk(array, size);
          if (chunks.length > 0) {
            expect(chunks[chunks.length - 1].length).toBeLessThanOrEqual(size);
          }
        }
      )
    );
  });

  it('flattening chunks returns original array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.integer({ min: 1, max: 10 }),
        (array, size) => {
          const chunks = chunk(array, size);
          expect(chunks.flat()).toEqual(array);
        }
      )
    );
  });

  it('empty array returns empty chunks', () => {
    expect(chunk([], 5)).toEqual([]);
  });

  it('size 0 or negative returns empty', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.integer({ max: 0 }),
        (array, size) => {
          expect(chunk(array, size)).toEqual([]);
        }
      )
    );
  });
});

describe('unique properties', () => {
  it('result has no duplicates', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        const result = unique(array);
        const asSet = new Set(result);
        expect(asSet.size).toBe(result.length);
      })
    );
  });

  it('result length is at most input length', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        expect(unique(array).length).toBeLessThanOrEqual(array.length);
      })
    );
  });

  it('all result elements exist in input', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        const result = unique(array);
        result.forEach(item => {
          expect(array).toContain(item);
        });
      })
    );
  });

  it('is idempotent', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        const once = unique(array);
        const twice = unique(once);
        expect(twice).toEqual(once);
      })
    );
  });

  it('preserves first occurrence order', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        const result = unique(array);
        for (let i = 0; i < result.length - 1; i++) {
          const firstIdx = array.indexOf(result[i]);
          const secondIdx = array.indexOf(result[i + 1]);
          expect(firstIdx).toBeLessThan(secondIdx);
        }
      })
    );
  });
});

describe('flatten properties', () => {
  it('result length equals sum of all element counts', () => {
    fc.assert(
      fc.property(
        fc.array(fc.oneof(fc.integer(), fc.array(fc.integer()))),
        (array) => {
          const expectedLength = array.reduce<number>((sum, item) => {
            return sum + (Array.isArray(item) ? item.length : 1);
          }, 0);
          expect(flatten(array).length).toBe(expectedLength);
        }
      )
    );
  });

  it('result contains all original elements', () => {
    fc.assert(
      fc.property(
        fc.array(fc.oneof(fc.integer(), fc.array(fc.integer()))),
        (array) => {
          const result = flatten(array);
          array.forEach(item => {
            if (Array.isArray(item)) {
              item.forEach(subItem => {
                expect(result).toContain(subItem);
              });
            } else {
              expect(result).toContain(item);
            }
          });
        }
      )
    );
  });

  it('already flat array is unchanged', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        expect(flatten(array)).toEqual(array);
      })
    );
  });
});

describe('intersection properties', () => {
  it('result is subset of first array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.array(fc.integer()),
        (a, b) => {
          const result = intersection(a, b);
          result.forEach(item => {
            expect(a).toContain(item);
          });
        }
      )
    );
  });

  it('result elements exist in second array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.array(fc.integer()),
        (a, b) => {
          const result = intersection(a, b);
          result.forEach(item => {
            expect(b).toContain(item);
          });
        }
      )
    );
  });

  it('intersection with self equals unique', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        const result = intersection(array, array);
        expect(result).toEqual(array);
      })
    );
  });

  it('intersection with empty is empty', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        expect(intersection(array, [])).toEqual([]);
        expect(intersection([], array)).toEqual([]);
      })
    );
  });
});

describe('difference properties', () => {
  it('result is subset of first array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.array(fc.integer()),
        (a, b) => {
          const result = difference(a, b);
          result.forEach(item => {
            expect(a).toContain(item);
          });
        }
      )
    );
  });

  it('result elements are not in second array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.array(fc.integer()),
        (a, b) => {
          const result = difference(a, b);
          result.forEach(item => {
            expect(b).not.toContain(item);
          });
        }
      )
    );
  });

  it('difference with self is empty', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        expect(difference(array, array)).toEqual([]);
      })
    );
  });

  it('difference with empty equals original', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        expect(difference(array, [])).toEqual(array);
      })
    );
  });
});

describe('groupBy properties', () => {
  it('all elements are preserved', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        const grouped = groupBy(array, n => n % 3);
        const totalElements = Object.values(grouped).reduce(
          (sum, arr) => sum + arr.length,
          0
        );
        expect(totalElements).toBe(array.length);
      })
    );
  });

  it('elements in each group share the same key', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 1000 })), (array) => {
        const keyFn = (n: number) => n % 3;
        const grouped = groupBy(array, keyFn);
        Object.entries(grouped).forEach(([key, values]) => {
          values.forEach(v => {
            expect(keyFn(v)).toBe(Number(key));
          });
        });
      })
    );
  });
});

describe('takeLast properties', () => {
  it('result length is at most n', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.integer({ min: 0, max: 20 }),
        (array, n) => {
          const result = takeLast(array, n);
          expect(result.length).toBeLessThanOrEqual(n);
        }
      )
    );
  });

  it('result length is at most array length', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer()),
        fc.integer({ min: 0, max: 20 }),
        (array, n) => {
          const result = takeLast(array, n);
          expect(result.length).toBeLessThanOrEqual(array.length);
        }
      )
    );
  });

  it('result elements are from end of array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 1 }),
        fc.integer({ min: 1, max: 20 }),
        (array, n) => {
          const result = takeLast(array, n);
          const expected = array.slice(-n);
          expect(result).toEqual(expected);
        }
      )
    );
  });

  it('takeLast 0 returns empty', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (array) => {
        expect(takeLast(array, 0)).toEqual([]);
      })
    );
  });
});
