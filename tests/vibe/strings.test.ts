import { describe, it, expect } from 'vitest';
import { slugify, truncate, titleCase, reverse, countOccurrences, pad } from '../../src/strings';

describe('slugify', () => {
  it('converts spaces to hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world');
  });

  it('converts to lowercase', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('removes special characters', () => {
    expect(slugify('hello@world!')).toBe('helloworld');
  });

  it('handles multiple spaces', () => {
    expect(slugify('hello   world')).toBe('hello-world');
  });

  it('trims whitespace', () => {
    expect(slugify('  hello world  ')).toBe('hello-world');
  });

  it('handles empty string', () => {
    expect(slugify('')).toBe('');
  });
});

describe('truncate', () => {
  it('returns original string if shorter than maxLength', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates and adds ellipsis', () => {
    expect(truncate('hello world', 8)).toBe('hello...');
  });

  it('handles maxLength less than 4', () => {
    expect(truncate('hello', 3)).toBe('...');
  });

  it('handles exact length', () => {
    expect(truncate('hello', 5)).toBe('hello');
  });
});

describe('titleCase', () => {
  it('capitalizes first letter of each word', () => {
    expect(titleCase('hello world')).toBe('Hello World');
  });

  it('handles already capitalized text', () => {
    expect(titleCase('HELLO WORLD')).toBe('Hello World');
  });

  it('handles single word', () => {
    expect(titleCase('hello')).toBe('Hello');
  });

  it('handles empty string', () => {
    expect(titleCase('')).toBe('');
  });
});

describe('reverse', () => {
  it('reverses a string', () => {
    expect(reverse('hello')).toBe('olleh');
  });

  it('handles empty string', () => {
    expect(reverse('')).toBe('');
  });

  it('handles single character', () => {
    expect(reverse('a')).toBe('a');
  });
});

describe('countOccurrences', () => {
  it('counts occurrences of substring', () => {
    expect(countOccurrences('hello hello hello', 'hello')).toBe(3);
  });

  it('returns 0 for no matches', () => {
    expect(countOccurrences('hello world', 'foo')).toBe(0);
  });

  it('handles empty search string', () => {
    expect(countOccurrences('hello', '')).toBe(0);
  });

  it('handles overlapping potential matches', () => {
    expect(countOccurrences('aaa', 'aa')).toBe(1);
  });
});

describe('pad', () => {
  it('pads string on the left by default', () => {
    expect(pad('hello', 10)).toBe('     hello');
  });

  it('pads string on the right when specified', () => {
    expect(pad('hello', 10, ' ', false)).toBe('hello     ');
  });

  it('uses custom padding character', () => {
    expect(pad('5', 3, '0')).toBe('005');
  });

  it('returns original string if already long enough', () => {
    expect(pad('hello', 3)).toBe('hello');
  });
});
