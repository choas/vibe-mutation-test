import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isValidUrl,
  isValidCreditCard,
  isValidPhone,
  isValidPassword,
  isValidHexColor
} from '../../src/validators';

describe('isValidEmail', () => {
  it('accepts valid email', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });

  it('accepts email with subdomain', () => {
    expect(isValidEmail('user@mail.example.com')).toBe(true);
  });

  it('rejects email without @', () => {
    expect(isValidEmail('userexample.com')).toBe(false);
  });

  it('rejects email without domain', () => {
    expect(isValidEmail('user@')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidEmail('')).toBe(false);
  });

  it('rejects email with spaces', () => {
    expect(isValidEmail('user @example.com')).toBe(false);
  });
});

describe('isValidUrl', () => {
  it('accepts valid http URL', () => {
    expect(isValidUrl('http://example.com')).toBe(true);
  });

  it('accepts valid https URL', () => {
    expect(isValidUrl('https://example.com')).toBe(true);
  });

  it('accepts URL with path', () => {
    expect(isValidUrl('https://example.com/path/to/page')).toBe(true);
  });

  it('rejects URL without protocol', () => {
    expect(isValidUrl('example.com')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidUrl('')).toBe(false);
  });

  it('rejects ftp protocol', () => {
    expect(isValidUrl('ftp://example.com')).toBe(false);
  });
});

describe('isValidCreditCard', () => {
  it('accepts valid Visa card', () => {
    expect(isValidCreditCard('4111111111111111')).toBe(true);
  });

  it('accepts valid card with spaces', () => {
    expect(isValidCreditCard('4111 1111 1111 1111')).toBe(true);
  });

  it('accepts valid card with dashes', () => {
    expect(isValidCreditCard('4111-1111-1111-1111')).toBe(true);
  });

  it('rejects invalid card number', () => {
    expect(isValidCreditCard('1234567890123456')).toBe(false);
  });

  it('rejects too short number', () => {
    expect(isValidCreditCard('411111111111')).toBe(false);
  });

  it('rejects too long number', () => {
    expect(isValidCreditCard('41111111111111111111')).toBe(false);
  });
});

describe('isValidPhone', () => {
  it('accepts valid phone number', () => {
    expect(isValidPhone('+1234567890')).toBe(true);
  });

  it('accepts phone with spaces', () => {
    expect(isValidPhone('+1 234 567 890')).toBe(true);
  });

  it('accepts phone with dashes', () => {
    expect(isValidPhone('123-456-7890')).toBe(true);
  });

  it('rejects too short number', () => {
    expect(isValidPhone('12345')).toBe(false);
  });

  it('rejects number starting with 0', () => {
    expect(isValidPhone('0123456789')).toBe(false);
  });
});

describe('isValidPassword', () => {
  it('accepts valid password', () => {
    expect(isValidPassword('Password1')).toBe(true);
  });

  it('rejects password without uppercase', () => {
    expect(isValidPassword('password1')).toBe(false);
  });

  it('rejects password without lowercase', () => {
    expect(isValidPassword('PASSWORD1')).toBe(false);
  });

  it('rejects password without digit', () => {
    expect(isValidPassword('Password')).toBe(false);
  });

  it('rejects too short password', () => {
    expect(isValidPassword('Pass1')).toBe(false);
  });
});

describe('isValidHexColor', () => {
  it('accepts 6-digit hex with #', () => {
    expect(isValidHexColor('#FF0000')).toBe(true);
  });

  it('accepts 6-digit hex without #', () => {
    expect(isValidHexColor('FF0000')).toBe(true);
  });

  it('accepts 3-digit hex', () => {
    expect(isValidHexColor('#F00')).toBe(true);
  });

  it('accepts lowercase', () => {
    expect(isValidHexColor('#ff0000')).toBe(true);
  });

  it('rejects invalid characters', () => {
    expect(isValidHexColor('#GG0000')).toBe(false);
  });

  it('rejects wrong length', () => {
    expect(isValidHexColor('#FF00')).toBe(false);
  });
});
