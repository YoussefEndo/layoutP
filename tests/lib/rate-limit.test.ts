import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { checkRateLimit } from '@/lib/rate-limit';

describe('checkRateLimit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows first request', () => {
    const result = checkRateLimit('rl-test-1');
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9); // 10 - 1
    expect(result.retryAfterMs).toBe(0);
  });

  it('allows requests within limit', () => {
    for (let i = 0; i < 10; i++) {
      const result = checkRateLimit('rl-test-2');
      expect(result.allowed).toBe(true);
    }
  });

  it('blocks requests over limit', () => {
    for (let i = 0; i < 10; i++) {
      checkRateLimit('rl-test-3');
    }
    const result = checkRateLimit('rl-test-3');
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it('resets after window expires', () => {
    for (let i = 0; i < 10; i++) {
      checkRateLimit('rl-test-4');
    }
    // Advance time past the window
    vi.advanceTimersByTime(61_000);
    const result = checkRateLimit('rl-test-4');
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9);
  });

  it('uses custom options', () => {
    const result = checkRateLimit('rl-test-5', { maxHits: 3, windowMs: 30_000 });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(2);
  });

  it('tracks different keys independently', () => {
    for (let i = 0; i < 10; i++) {
      checkRateLimit('rl-test-6a');
    }
    const result = checkRateLimit('rl-test-6b');
    expect(result.allowed).toBe(true);
  });
});
