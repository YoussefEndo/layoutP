import { describe, it, expect } from 'vitest';
import {
  validateEmail,
  validatePassword,
  validateProductCode,
  validateRequiredString,
  validateDisplayName,
  validateUsername,
  validatePrintingStatus,
} from '@/lib/validations';

describe('validateEmail', () => {
  it('returns valid for correct email', () => {
    const result = validateEmail('user@example.com');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('user@example.com');
  });

  it('trims and lowercases email', () => {
    const result = validateEmail('  User@Example.COM  ');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('user@example.com');
  });

  it('rejects empty string', () => {
    expect(validateEmail('').valid).toBe(false);
  });

  it('rejects null/undefined', () => {
    expect(validateEmail(null).valid).toBe(false);
    expect(validateEmail(undefined).valid).toBe(false);
  });

  it('rejects invalid format', () => {
    expect(validateEmail('not-an-email').valid).toBe(false);
    expect(validateEmail('user@').valid).toBe(false);
    expect(validateEmail('@example.com').valid).toBe(false);
  });

  it('rejects email over 255 chars', () => {
    const longEmail = 'a'.repeat(250) + '@test.com';
    expect(validateEmail(longEmail).valid).toBe(false);
  });
});

describe('validatePassword', () => {
  it('returns valid for correct password', () => {
    const result = validatePassword('Password123');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('Password123');
  });

  it('rejects empty string', () => {
    expect(validatePassword('').valid).toBe(false);
  });

  it('rejects password shorter than 8 chars', () => {
    expect(validatePassword('Pass1').valid).toBe(false);
  });

  it('rejects password without letter', () => {
    expect(validatePassword('12345678').valid).toBe(false);
  });

  it('rejects password without number', () => {
    expect(validatePassword('abcdefgh').valid).toBe(false);
  });

  it('rejects password over 128 chars', () => {
    const longPwd = 'A' + '1' + 'a'.repeat(127);
    expect(validatePassword(longPwd).valid).toBe(false);
  });

  it('accepts password with exactly 8 chars', () => {
    expect(validatePassword('Abcdef12').valid).toBe(true);
  });
});

describe('validateProductCode', () => {
  it('returns valid for correct code', () => {
    const result = validateProductCode('A4-BLUE');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('A4-BLUE');
  });

  it('trims whitespace', () => {
    const result = validateProductCode('  ABC-123  ');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('ABC-123');
  });

  it('rejects empty string', () => {
    expect(validateProductCode('').valid).toBe(false);
  });

  it('rejects special characters', () => {
    expect(validateProductCode('ABC@123').valid).toBe(false);
    expect(validateProductCode('ABC 123').valid).toBe(false);
  });

  it('accepts alphanumeric and hyphens', () => {
    expect(validateProductCode('abc-123-DEF').valid).toBe(true);
  });

  it('rejects over 50 chars', () => {
    const longCode = 'A'.repeat(51);
    expect(validateProductCode(longCode).valid).toBe(false);
  });
});

describe('validateRequiredString', () => {
  it('returns valid for correct string', () => {
    const result = validateRequiredString('hello', 'Field');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('hello');
  });

  it('trims whitespace', () => {
    const result = validateRequiredString('  hello  ', 'Field');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('hello');
  });

  it('rejects empty string', () => {
    expect(validateRequiredString('', 'Field').valid).toBe(false);
  });

  it('rejects null', () => {
    expect(validateRequiredString(null, 'Field').valid).toBe(false);
  });

  it('respects custom min length', () => {
    expect(validateRequiredString('ab', 'Field', { min: 3 }).valid).toBe(false);
    expect(validateRequiredString('abc', 'Field', { min: 3 }).valid).toBe(true);
  });

  it('respects custom max length', () => {
    expect(validateRequiredString('a'.repeat(10), 'Field', { max: 5 }).valid).toBe(false);
    expect(validateRequiredString('a'.repeat(5), 'Field', { max: 5 }).valid).toBe(true);
  });
});

describe('validateDisplayName', () => {
  it('returns valid for correct name', () => {
    expect(validateDisplayName('John Doe').valid).toBe(true);
  });

  it('rejects empty string', () => {
    expect(validateDisplayName('').valid).toBe(false);
  });
});

describe('validateUsername', () => {
  it('returns valid for correct username', () => {
    const result = validateUsername('john_doe');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('john_doe');
  });

  it('rejects too short username', () => {
    expect(validateUsername('ab').valid).toBe(false);
  });

  it('rejects special characters', () => {
    expect(validateUsername('john-doe').valid).toBe(false);
    expect(validateUsername('john doe').valid).toBe(false);
  });

  it('accepts alphanumeric and underscores', () => {
    expect(validateUsername('user_123').valid).toBe(true);
  });

  it('rejects over 50 chars', () => {
    expect(validateUsername('a'.repeat(51)).valid).toBe(false);
  });
});

describe('validatePrintingStatus', () => {
  it('returns valid for "done"', () => {
    const result = validatePrintingStatus('done');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('done');
  });

  it('returns valid for "not_done"', () => {
    const result = validatePrintingStatus('not_done');
    expect(result.valid).toBe(true);
    expect(result.value).toBe('not_done');
  });

  it('rejects invalid status', () => {
    expect(validatePrintingStatus('pending').valid).toBe(false);
    expect(validatePrintingStatus('').valid).toBe(false);
    expect(validatePrintingStatus(null).valid).toBe(false);
  });
});
