import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isValidUrl,
  isValidCreditCard,
  isValidPhone,
  isValidPassword,
  isValidHexColor
} from '../../src/validators';

/**
 * Tests generated from specification only.
 * The AI was given only function signatures and docstrings,
 * not the implementation.
 */

describe('isValidEmail', () => {
  // Valid cases
  it('accepts standard email', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('accepts email with plus addressing', () => {
    expect(isValidEmail('user+tag@example.com')).toBe(true);
  });

  it('accepts email with subdomain', () => {
    expect(isValidEmail('user@mail.example.com')).toBe(true);
  });

  it('accepts email with numbers in local part', () => {
    expect(isValidEmail('user123@example.com')).toBe(true);
  });

  it('accepts email with dots in local part', () => {
    expect(isValidEmail('first.last@example.com')).toBe(true);
  });

  it('accepts email with hyphen in domain', () => {
    expect(isValidEmail('user@my-domain.com')).toBe(true);
  });

  // Invalid cases
  it('rejects email without @', () => {
    expect(isValidEmail('userexample.com')).toBe(false);
  });

  it('rejects email with multiple @', () => {
    expect(isValidEmail('user@@example.com')).toBe(false);
  });

  it('rejects email without local part', () => {
    expect(isValidEmail('@example.com')).toBe(false);
  });

  it('rejects email without domain', () => {
    expect(isValidEmail('user@')).toBe(false);
  });

  it('rejects email without TLD', () => {
    expect(isValidEmail('user@example')).toBe(false);
  });

  it('rejects email with space', () => {
    expect(isValidEmail('user @example.com')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidEmail('')).toBe(false);
  });

  // Type edge cases
  it('handles non-string gracefully', () => {
    expect(isValidEmail(null as any)).toBe(false);
    expect(isValidEmail(undefined as any)).toBe(false);
  });
});

describe('isValidUrl', () => {
  // Valid cases
  it('accepts http URL', () => {
    expect(isValidUrl('http://example.com')).toBe(true);
  });

  it('accepts https URL', () => {
    expect(isValidUrl('https://example.com')).toBe(true);
  });

  it('accepts URL with path', () => {
    expect(isValidUrl('https://example.com/path/to/page')).toBe(true);
  });

  it('accepts URL with query string', () => {
    expect(isValidUrl('https://example.com?foo=bar')).toBe(true);
  });

  it('accepts URL with port', () => {
    expect(isValidUrl('https://example.com:8080')).toBe(true);
  });

  it('accepts URL with fragment', () => {
    expect(isValidUrl('https://example.com#section')).toBe(true);
  });

  it('accepts localhost', () => {
    expect(isValidUrl('http://localhost:3000')).toBe(true);
  });

  // Invalid cases per spec: only http/https
  it('rejects ftp protocol', () => {
    expect(isValidUrl('ftp://example.com')).toBe(false);
  });

  it('rejects file protocol', () => {
    expect(isValidUrl('file:///path/to/file')).toBe(false);
  });

  it('rejects URL without protocol', () => {
    expect(isValidUrl('example.com')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidUrl('')).toBe(false);
  });

  it('rejects malformed URL', () => {
    expect(isValidUrl('not a url at all')).toBe(false);
  });

  // Type edge cases
  it('handles non-string gracefully', () => {
    expect(isValidUrl(null as any)).toBe(false);
  });
});

describe('isValidCreditCard', () => {
  // Valid test card numbers (Luhn-valid)
  it('accepts valid Visa', () => {
    expect(isValidCreditCard('4111111111111111')).toBe(true);
  });

  it('accepts valid Mastercard', () => {
    expect(isValidCreditCard('5500000000000004')).toBe(true);
  });

  it('accepts valid Amex', () => {
    expect(isValidCreditCard('340000000000009')).toBe(true);
  });

  it('accepts card with spaces', () => {
    expect(isValidCreditCard('4111 1111 1111 1111')).toBe(true);
  });

  it('accepts card with dashes', () => {
    expect(isValidCreditCard('4111-1111-1111-1111')).toBe(true);
  });

  // Invalid cases
  it('rejects invalid Luhn checksum', () => {
    expect(isValidCreditCard('4111111111111112')).toBe(false);
  });

  it('rejects too short number', () => {
    expect(isValidCreditCard('411111111111')).toBe(false);
  });

  it('rejects too long number', () => {
    expect(isValidCreditCard('41111111111111111111')).toBe(false);
  });

  it('accepts all zeros (Luhn-valid)', () => {
    // All zeros passes Luhn algorithm: sum=0, 0%10=0
    expect(isValidCreditCard('0000000000000000')).toBe(true);
  });

  it('rejects random digits', () => {
    expect(isValidCreditCard('1234567890123456')).toBe(false);
  });

  it('rejects non-numeric', () => {
    expect(isValidCreditCard('abcd1111111111111')).toBe(false);
  });

  // Boundary: exactly 13 digits (minimum)
  it('accepts 13 digit valid card', () => {
    expect(isValidCreditCard('4222222222222')).toBe(true);
  });

  // Boundary: exactly 19 digits (maximum)
  it('handles 19 digit number', () => {
    // Luhn-valid 19-digit number: 6011000000000000001
    expect(isValidCreditCard('6011000000000000001')).toBe(true);
  });
});

describe('isValidPhone', () => {
  it('accepts international format', () => {
    expect(isValidPhone('+14155551234')).toBe(true);
  });

  it('accepts with spaces', () => {
    expect(isValidPhone('+1 415 555 1234')).toBe(true);
  });

  it('accepts with dashes', () => {
    expect(isValidPhone('415-555-1234')).toBe(true);
  });

  it('accepts with parentheses', () => {
    expect(isValidPhone('(415) 555-1234')).toBe(true);
  });

  it('accepts with dots', () => {
    expect(isValidPhone('415.555.1234')).toBe(true);
  });

  it('accepts minimum length (7 digits)', () => {
    expect(isValidPhone('5551234')).toBe(true);
  });

  it('rejects too short', () => {
    expect(isValidPhone('12345')).toBe(false);
  });

  it('rejects starting with 0', () => {
    expect(isValidPhone('0123456789')).toBe(false);
  });

  it('rejects letters', () => {
    expect(isValidPhone('555-CALL-ME')).toBe(false);
  });

  it('rejects too long', () => {
    expect(isValidPhone('+123456789012345678')).toBe(false);
  });
});

describe('isValidPassword', () => {
  it('accepts valid password', () => {
    expect(isValidPassword('Password1')).toBe(true);
  });

  it('accepts complex password', () => {
    expect(isValidPassword('MyP@ssw0rd!123')).toBe(true);
  });

  // Missing requirements
  it('rejects without uppercase', () => {
    expect(isValidPassword('password1')).toBe(false);
  });

  it('rejects without lowercase', () => {
    expect(isValidPassword('PASSWORD1')).toBe(false);
  });

  it('rejects without digit', () => {
    expect(isValidPassword('Password')).toBe(false);
  });

  // Length boundary
  it('rejects 7 characters', () => {
    expect(isValidPassword('Pass1ab')).toBe(false);
  });

  it('accepts exactly 8 characters', () => {
    expect(isValidPassword('Pass1abc')).toBe(true);
  });

  it('accepts long password', () => {
    expect(isValidPassword('VeryLongPassword123')).toBe(true);
  });

  it('rejects empty', () => {
    expect(isValidPassword('')).toBe(false);
  });
});

describe('isValidHexColor', () => {
  // Valid 6-digit
  it('accepts 6-digit with #', () => {
    expect(isValidHexColor('#FF0000')).toBe(true);
  });

  it('accepts 6-digit without #', () => {
    expect(isValidHexColor('FF0000')).toBe(true);
  });

  it('accepts lowercase', () => {
    expect(isValidHexColor('#ff0000')).toBe(true);
  });

  it('accepts mixed case', () => {
    expect(isValidHexColor('#Ff00aB')).toBe(true);
  });

  // Valid 3-digit
  it('accepts 3-digit with #', () => {
    expect(isValidHexColor('#F00')).toBe(true);
  });

  it('accepts 3-digit without #', () => {
    expect(isValidHexColor('F00')).toBe(true);
  });

  // Invalid
  it('rejects 4-digit', () => {
    expect(isValidHexColor('#FF00')).toBe(false);
  });

  it('rejects 5-digit', () => {
    expect(isValidHexColor('#FF000')).toBe(false);
  });

  it('rejects invalid hex character', () => {
    expect(isValidHexColor('#GG0000')).toBe(false);
  });

  it('rejects 8-digit (with alpha)', () => {
    expect(isValidHexColor('#FF0000FF')).toBe(false);
  });

  it('rejects empty', () => {
    expect(isValidHexColor('')).toBe(false);
  });

  it('rejects just #', () => {
    expect(isValidHexColor('#')).toBe(false);
  });
});
