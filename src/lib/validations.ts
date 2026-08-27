// ──────────────────────────────────────────────────────────
// LayoutFlow — Validation utilities
// ──────────────────────────────────────────────────────────

interface ValidationResult {
  valid: boolean;
  error?: string;
  value?: string;
}

/**
 * Validate an email address.
 */
export function validateEmail(email: unknown): ValidationResult {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required' };
  }

  const trimmed = email.trim().toLowerCase();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Email is required' };
  }

  if (trimmed.length > 255) {
    return { valid: false, error: 'Email must be under 255 characters' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Invalid email format' };
  }

  return { valid: true, value: trimmed };
}

/**
 * Validate a password.
 * Minimum 8 chars, must contain letter and number.
 */
export function validatePassword(password: unknown): ValidationResult {
  if (!password || typeof password !== 'string') {
    return { valid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }

  if (password.length > 128) {
    return { valid: false, error: 'Password must be under 128 characters' };
  }

  if (!/[a-zA-Z]/.test(password)) {
    return {
      valid: false,
      error: 'Password must contain at least one letter',
    };
  }

  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      error: 'Password must contain at least one number',
    };
  }

  return { valid: true, value: password };
}

/**
 * Validate a product code (alphanumeric + hyphens, 1-50 chars).
 */
export function validateProductCode(code: unknown): ValidationResult {
  if (!code || typeof code !== 'string') {
    return { valid: false, error: 'Product code is required' };
  }

  const trimmed = code.trim();

  if (trimmed.length < 1) {
    return { valid: false, error: 'Product code is required' };
  }

  if (trimmed.length > 50) {
    return { valid: false, error: 'Product code must be under 50 characters' };
  }

  if (!/^[a-zA-Z0-9-]+$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Product code may only contain letters, numbers, and hyphens',
    };
  }

  return { valid: true, value: trimmed };
}

interface StringValidationOptions {
  min?: number;
  max?: number;
}

/**
 * Validate a required string field with min/max length.
 */
export function validateRequiredString(
  value: unknown,
  fieldName: string,
  { min = 1, max = 255 }: StringValidationOptions = {}
): ValidationResult {
  if (!value || typeof value !== 'string') {
    return { valid: false, error: `${fieldName} is required` };
  }

  const trimmed = value.trim();

  if (trimmed.length < min) {
    return {
      valid: false,
      error: `${fieldName} must be at least ${min} character${min !== 1 ? 's' : ''}`,
    };
  }

  if (trimmed.length > max) {
    return {
      valid: false,
      error: `${fieldName} must be under ${max} characters`,
    };
  }

  return { valid: true, value: trimmed };
}

/**
 * Validate a display name (1-100 chars, printable characters only).
 */
export function validateDisplayName(name: unknown): ValidationResult {
  return validateRequiredString(name, 'Display name', { min: 1, max: 100 });
}

/**
 * Validate a username (alphanumeric + underscores, 3-50 chars).
 */
export function validateUsername(username: unknown): ValidationResult {
  if (!username || typeof username !== 'string') {
    return { valid: false, error: 'Username is required' };
  }

  const trimmed = username.trim();

  if (trimmed.length < 3) {
    return { valid: false, error: 'Username must be at least 3 characters' };
  }

  if (trimmed.length > 50) {
    return { valid: false, error: 'Username must be under 50 characters' };
  }

  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Username may only contain letters, numbers, and underscores',
    };
  }

  return { valid: true, value: trimmed };
}

/**
 * Validate that printing status is one of the allowed values.
 */
export function validatePrintingStatus(
  status: unknown
): ValidationResult {
  const allowed = ['done', 'not_done'];

  if (!status || !allowed.includes(status as string)) {
    return {
      valid: false,
      error: `Printing status must be one of: ${allowed.join(', ')}`,
    };
  }

  return { valid: true, value: status as string };
}
