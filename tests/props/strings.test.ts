import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { slugify, truncate, titleCase, reverse, countOccurrences, pad } from '../../src/strings';

/**
 * Property-based tests using fast-check.
 * These test invariants that must hold for any input.
 */

describe('slugify properties', () => {
  it('output is always lowercase', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const result = slugify(input);
        expect(result).toBe(result.toLowerCase());
      })
    );
  });

  it('output contains only allowed characters', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const result = slugify(input);
        expect(result).toMatch(/^[a-z0-9-]*$/);
      })
    );
  });

  it('output never starts or ends with hyphen', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const result = slugify(input);
        if (result.length > 0) {
          expect(result[0]).not.toBe('-');
          expect(result[result.length - 1]).not.toBe('-');
        }
      })
    );
  });

  it('output never has consecutive hyphens', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const result = slugify(input);
        expect(result).not.toContain('--');
      })
    );
  });

  it('is idempotent', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const once = slugify(input);
        const twice = slugify(once);
        expect(twice).toBe(once);
      })
    );
  });
});

describe('truncate properties', () => {
  it('output is never longer than maxLength', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer({ min: 0, max: 1000 }),
        (text, maxLength) => {
          const result = truncate(text, maxLength);
          if (maxLength >= 4) {
            expect(result.length).toBeLessThanOrEqual(maxLength);
          }
        }
      )
    );
  });

  it('short strings are unchanged', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 10 }),
        fc.integer({ min: 20, max: 100 }),
        (text, maxLength) => {
          expect(truncate(text, maxLength)).toBe(text);
        }
      )
    );
  });

  it('truncated strings end with ellipsis', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 20 }),
        fc.integer({ min: 4, max: 15 }),
        (text, maxLength) => {
          const result = truncate(text, maxLength);
          if (result !== text) {
            expect(result).toMatch(/\.\.\.$/);
          }
        }
      )
    );
  });
});

describe('titleCase properties', () => {
  it('first letter of each word is uppercase', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const result = titleCase(input);
        const words = result.split(' ').filter(w => w.length > 0);
        words.forEach(word => {
          if (/[a-zA-Z]/.test(word[0])) {
            expect(word[0]).toBe(word[0].toUpperCase());
          }
        });
      })
    );
  });

  it('preserves word count', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const inputWords = input.split(' ').length;
        const resultWords = titleCase(input).split(' ').length;
        expect(resultWords).toBe(inputWords);
      })
    );
  });
});

describe('reverse properties', () => {
  it('double reverse is identity', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        expect(reverse(reverse(input))).toBe(input);
      })
    );
  });

  it('preserves length', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        expect(reverse(input).length).toBe(input.length);
      })
    );
  });

  it('empty string reverses to empty', () => {
    expect(reverse('')).toBe('');
  });

  it('single char reverses to itself', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 1 }), (input) => {
        expect(reverse(input)).toBe(input);
      })
    );
  });
});

describe('countOccurrences properties', () => {
  it('count is non-negative', () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (text, search) => {
        expect(countOccurrences(text, search)).toBeGreaterThanOrEqual(0);
      })
    );
  });

  it('count of empty search is 0', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        expect(countOccurrences(text, '')).toBe(0);
      })
    );
  });

  it('count in empty text is 0', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (search) => {
        expect(countOccurrences('', search)).toBe(0);
      })
    );
  });

  it('repeated string has correct count', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 5 }),
        fc.integer({ min: 1, max: 10 }),
        (pattern, count) => {
          const text = pattern.repeat(count);
          // Non-overlapping count
          expect(countOccurrences(text, pattern)).toBe(count);
        }
      )
    );
  });
});

describe('pad properties', () => {
  it('result is at least target length', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer({ min: 0, max: 100 }),
        fc.string({ minLength: 1, maxLength: 1 }),
        fc.boolean(),
        (text, length, char, padLeft) => {
          const result = pad(text, length, char, padLeft);
          expect(result.length).toBeGreaterThanOrEqual(Math.max(text.length, length));
        }
      )
    );
  });

  it('original text is preserved', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer({ min: 0, max: 100 }),
        fc.string({ minLength: 1, maxLength: 1 }),
        fc.boolean(),
        (text, length, char, padLeft) => {
          const result = pad(text, length, char, padLeft);
          expect(result).toContain(text);
        }
      )
    );
  });

  it('left pad starts with padding', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 5 }),
        fc.integer({ min: 10, max: 20 }),
        (text, length) => {
          const result = pad(text, length, 'X', true);
          if (text.length < length) {
            expect(result.startsWith('X')).toBe(true);
          }
        }
      )
    );
  });

  it('right pad ends with padding', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 5 }),
        fc.integer({ min: 10, max: 20 }),
        (text, length) => {
          const result = pad(text, length, 'X', false);
          if (text.length < length) {
            expect(result.endsWith('X')).toBe(true);
          }
        }
      )
    );
  });
});
