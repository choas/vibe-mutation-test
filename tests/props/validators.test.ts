import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';
import {
  isValidEmail,
  isValidUrl,
  isValidCreditCard,
  isValidPhone,
  isValidPassword,
  isValidHexColor
} from '../../src/validators';

/**
 * Property-based tests using fast-check.
 * These test invariants that must hold for any input.
 *
 * Note: numRuns reduced for demo purposes. In production CI/CD,
 * you'd use higher values (100+) for thorough coverage, accepting
 * longer run times (e.g., nightly builds).
 */
beforeAll(() => {
  fc.configureGlobal({ numRuns: 20 });
});

describe('isValidEmail properties', () => {
  it('adding whitespace invalidates any email', () => {
    fc.assert(
      fc.property(fc.emailAddress(), (email) => {
        expect(isValidEmail(' ' + email)).toBe(false);
        expect(isValidEmail(email + ' ')).toBe(false);
        expect(isValidEmail(email.replace('@', ' @'))).toBe(false);
      })
    );
  });

  it('removing @ invalidates any email', () => {
    fc.assert(
      fc.property(fc.emailAddress(), (email) => {
        const withoutAt = email.replace('@', '');
        expect(isValidEmail(withoutAt)).toBe(false);
      })
    );
  });

  it('valid emails from generator are accepted', () => {
    fc.assert(
      fc.property(fc.emailAddress(), (email) => {
        expect(isValidEmail(email)).toBe(true);
      })
    );
  });

  it('empty string is invalid', () => {
    expect(isValidEmail('')).toBe(false);
  });

  it('random strings without @ are invalid', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !s.includes('@')),
        (str) => {
          expect(isValidEmail(str)).toBe(false);
        }
      )
    );
  });
});

describe('isValidUrl properties', () => {
  it('valid http URLs are accepted', () => {
    fc.assert(
      fc.property(fc.webUrl({ validSchemes: ['http'] }), (url) => {
        expect(isValidUrl(url)).toBe(true);
      })
    );
  });

  it('valid https URLs are accepted', () => {
    fc.assert(
      fc.property(fc.webUrl({ validSchemes: ['https'] }), (url) => {
        expect(isValidUrl(url)).toBe(true);
      })
    );
  });

  it('removing protocol invalidates URL', () => {
    fc.assert(
      fc.property(fc.webUrl(), (url) => {
        const withoutProtocol = url.replace(/^https?:\/\//, '');
        expect(isValidUrl(withoutProtocol)).toBe(false);
      })
    );
  });

  it('empty string is invalid', () => {
    expect(isValidUrl('')).toBe(false);
  });

  it('random strings are mostly invalid', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !s.startsWith('http')),
        (str) => {
          expect(isValidUrl(str)).toBe(false);
        }
      )
    );
  });
});

describe('isValidCreditCard properties', () => {
  // Luhn-valid test numbers
  const validCards = [
    '4111111111111111',
    '5500000000000004',
    '340000000000009',
    '4222222222222'
  ];

  it('known valid cards pass', () => {
    validCards.forEach(card => {
      expect(isValidCreditCard(card)).toBe(true);
    });
  });

  it('changing last digit invalidates Luhn check', () => {
    validCards.forEach(card => {
      const lastDigit = parseInt(card[card.length - 1]);
      const newLastDigit = (lastDigit + 1) % 10;
      const invalid = card.slice(0, -1) + newLastDigit;
      expect(isValidCreditCard(invalid)).toBe(false);
    });
  });

  it('too short numbers are invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'0123456789'), { minLength: 1, maxLength: 12 }),
        (num) => {
          expect(isValidCreditCard(num)).toBe(false);
        }
      )
    );
  });

  it('too long numbers are invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'0123456789'), { minLength: 20, maxLength: 30 }),
        (num) => {
          expect(isValidCreditCard(num)).toBe(false);
        }
      )
    );
  });

  it('formatting does not affect validity', () => {
    validCards.forEach(card => {
      const withSpaces = card.match(/.{1,4}/g)!.join(' ');
      const withDashes = card.match(/.{1,4}/g)!.join('-');
      expect(isValidCreditCard(withSpaces)).toBe(true);
      expect(isValidCreditCard(withDashes)).toBe(true);
    });
  });
});

describe('isValidPhone properties', () => {
  it('valid phone patterns are accepted', () => {
    const validPhones = [
      '+14155551234',
      '4155551234',
      '+442071234567',
      '12345678'
    ];
    validPhones.forEach(phone => {
      expect(isValidPhone(phone)).toBe(true);
    });
  });

  it('adding formatting does not change validity', () => {
    const baseNumber = '4155551234';
    expect(isValidPhone(baseNumber)).toBe(true);
    expect(isValidPhone('415-555-1234')).toBe(true);
    expect(isValidPhone('(415) 555-1234')).toBe(true);
    expect(isValidPhone('415.555.1234')).toBe(true);
  });

  it('numbers starting with 0 are invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'0123456789'), { minLength: 9, maxLength: 14 }),
        (num) => {
          const withZero = '0' + num;
          expect(isValidPhone(withZero)).toBe(false);
        }
      )
    );
  });

  it('very short numbers are invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'0123456789'), { minLength: 1, maxLength: 5 }),
        (num) => {
          expect(isValidPhone(num)).toBe(false);
        }
      )
    );
  });
});

describe('isValidPassword properties', () => {
  it('password with all requirements is valid', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 5, maxLength: 20 }),
        (base) => {
          const password = 'Aa1' + base.slice(0, 5);
          if (password.length >= 8) {
            expect(isValidPassword(password)).toBe(true);
          }
        }
      )
    );
  });

  it('all lowercase is invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz'), { minLength: 8, maxLength: 20 }),
        (password) => {
          expect(isValidPassword(password + '1')).toBe(false);
        }
      )
    );
  });

  it('all uppercase is invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'), { minLength: 8, maxLength: 20 }),
        (password) => {
          expect(isValidPassword(password + '1')).toBe(false);
        }
      )
    );
  });

  it('no digits is invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz'), { minLength: 4, maxLength: 10 }),
        fc.stringOf(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'), { minLength: 4, maxLength: 10 }),
        (lower, upper) => {
          const password = lower + upper;
          if (password.length >= 8) {
            expect(isValidPassword(password)).toBe(false);
          }
        }
      )
    );
  });

  it('short passwords are always invalid', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 7 }),
        (password) => {
          expect(isValidPassword(password)).toBe(false);
        }
      )
    );
  });
});

describe('isValidHexColor properties', () => {
  it('valid 6-digit hex is accepted', () => {
    fc.assert(
      fc.property(
        fc.hexaString({ minLength: 6, maxLength: 6 }),
        (hex) => {
          expect(isValidHexColor(hex)).toBe(true);
          expect(isValidHexColor('#' + hex)).toBe(true);
        }
      )
    );
  });

  it('valid 3-digit hex is accepted', () => {
    fc.assert(
      fc.property(
        fc.hexaString({ minLength: 3, maxLength: 3 }),
        (hex) => {
          expect(isValidHexColor(hex)).toBe(true);
          expect(isValidHexColor('#' + hex)).toBe(true);
        }
      )
    );
  });

  it('case insensitive', () => {
    fc.assert(
      fc.property(
        fc.hexaString({ minLength: 6, maxLength: 6 }),
        (hex) => {
          expect(isValidHexColor(hex.toLowerCase())).toBe(true);
          expect(isValidHexColor(hex.toUpperCase())).toBe(true);
        }
      )
    );
  });

  it('wrong lengths are invalid', () => {
    const invalidLengths = [1, 2, 4, 5, 7, 8];
    invalidLengths.forEach(len => {
      fc.assert(
        fc.property(
          fc.hexaString({ minLength: len, maxLength: len }),
          (hex) => {
            expect(isValidHexColor(hex)).toBe(false);
          }
        )
      );
    });
  });

  it('non-hex characters are invalid', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...'ghijklmnopqrstuvwxyz'), { minLength: 1, maxLength: 3 }),
        fc.stringOf(fc.constantFrom(...'0123456789abcdef'), { minLength: 3, maxLength: 5 }),
        (nonHex, hex) => {
          const str = (nonHex + hex).slice(0, 6);
          if (str.length === 6) {
            expect(isValidHexColor(str)).toBe(false);
          }
        }
      )
    );
  });
});
