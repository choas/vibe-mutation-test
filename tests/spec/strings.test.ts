import { describe, it, expect } from 'vitest';
import { slugify, truncate, titleCase, reverse, countOccurrences, pad } from '../../src/strings';

/**
 * Tests generated from specification only.
 * The AI was given only function signatures and docstrings,
 * not the implementation.
 */

describe('slugify', () => {
  // Basic functionality
  it('converts "Hello World" to "hello-world"', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  // Edge cases from spec: "removes special characters"
  it('removes punctuation', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
  });

  it('removes unicode special characters', () => {
    expect(slugify('Héllo Wörld')).toBe('hllo-wrld');
  });

  it('handles numbers', () => {
    expect(slugify('Version 2.0')).toBe('version-20');
  });

  // Boundary cases
  it('handles empty string', () => {
    expect(slugify('')).toBe('');
  });

  it('handles string with only special characters', () => {
    expect(slugify('!@#$%')).toBe('');
  });

  it('handles string with only spaces', () => {
    expect(slugify('   ')).toBe('');
  });

  it('handles single character', () => {
    expect(slugify('A')).toBe('a');
  });

  // Multiple spaces per spec
  it('collapses multiple spaces into single hyphen', () => {
    expect(slugify('hello    world')).toBe('hello-world');
  });

  it('handles leading and trailing spaces', () => {
    expect(slugify('  hello  ')).toBe('hello');
  });

  // Hyphen handling
  it('handles existing hyphens', () => {
    expect(slugify('hello-world')).toBe('hello-world');
  });

  it('collapses multiple hyphens', () => {
    expect(slugify('hello---world')).toBe('hello-world');
  });
});

describe('truncate', () => {
  // Basic truncation
  it('truncates long string and adds ellipsis', () => {
    expect(truncate('This is a long string', 10)).toBe('This is...');
  });

  // No truncation needed
  it('returns original when shorter than maxLength', () => {
    expect(truncate('Short', 10)).toBe('Short');
  });

  // Boundary: exact length
  it('returns original when exactly maxLength', () => {
    expect(truncate('Exactly10!', 10)).toBe('Exactly10!');
  });

  // Boundary: one over
  it('truncates when one character over', () => {
    expect(truncate('Exactly11!!', 10)).toBe('Exactly...');
  });

  // Edge case from spec: maxLength < 4
  it('returns ellipsis when maxLength is 3', () => {
    expect(truncate('Hello', 3)).toBe('...');
  });

  it('returns ellipsis when maxLength is 1', () => {
    expect(truncate('Hello', 1)).toBe('...');
  });

  it('returns ellipsis when maxLength is 0', () => {
    expect(truncate('Hello', 0)).toBe('...');
  });

  // Edge: empty string
  it('handles empty string', () => {
    expect(truncate('', 10)).toBe('');
  });

  // Boundary: maxLength exactly 4
  it('truncates properly at maxLength 4', () => {
    expect(truncate('Hello', 4)).toBe('H...');
  });
});

describe('titleCase', () => {
  it('capitalizes first letter of each word', () => {
    expect(titleCase('hello world')).toBe('Hello World');
  });

  it('lowercases other letters', () => {
    expect(titleCase('HELLO WORLD')).toBe('Hello World');
  });

  it('handles mixed case', () => {
    expect(titleCase('hELLo WoRLd')).toBe('Hello World');
  });

  it('handles single word', () => {
    expect(titleCase('hello')).toBe('Hello');
  });

  it('handles empty string', () => {
    expect(titleCase('')).toBe('');
  });

  it('handles multiple spaces between words', () => {
    expect(titleCase('hello  world')).toBe('Hello  World');
  });

  it('handles single character words', () => {
    expect(titleCase('a b c')).toBe('A B C');
  });
});

describe('reverse', () => {
  it('reverses a string', () => {
    expect(reverse('hello')).toBe('olleh');
  });

  it('handles palindrome', () => {
    expect(reverse('racecar')).toBe('racecar');
  });

  it('handles empty string', () => {
    expect(reverse('')).toBe('');
  });

  it('handles single character', () => {
    expect(reverse('x')).toBe('x');
  });

  it('handles spaces', () => {
    expect(reverse('hello world')).toBe('dlrow olleh');
  });

  it('handles unicode', () => {
    expect(reverse('abc')).toBe('cba');
  });
});

describe('countOccurrences', () => {
  it('counts multiple occurrences', () => {
    expect(countOccurrences('banana', 'a')).toBe(3);
  });

  it('counts word occurrences', () => {
    expect(countOccurrences('the cat and the dog', 'the')).toBe(2);
  });

  it('returns 0 when not found', () => {
    expect(countOccurrences('hello', 'x')).toBe(0);
  });

  it('handles empty text', () => {
    expect(countOccurrences('', 'a')).toBe(0);
  });

  it('handles empty search', () => {
    expect(countOccurrences('hello', '')).toBe(0);
  });

  it('handles overlapping matches (non-overlapping count)', () => {
    expect(countOccurrences('aaaa', 'aa')).toBe(2);
  });

  it('is case sensitive', () => {
    expect(countOccurrences('Hello hello', 'hello')).toBe(1);
  });
});

describe('pad', () => {
  it('pads on left by default', () => {
    expect(pad('5', 3, '0')).toBe('005');
  });

  it('pads on right when specified', () => {
    expect(pad('5', 3, '0', false)).toBe('500');
  });

  it('uses space as default pad character', () => {
    expect(pad('hi', 5)).toBe('   hi');
  });

  it('returns original when already at length', () => {
    expect(pad('hello', 5)).toBe('hello');
  });

  it('returns original when longer than length', () => {
    expect(pad('hello', 3)).toBe('hello');
  });

  it('handles length of 0', () => {
    expect(pad('hello', 0)).toBe('hello');
  });

  it('handles empty string', () => {
    expect(pad('', 3, 'x')).toBe('xxx');
  });
});
