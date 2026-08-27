// ──────────────────────────────────────────────────────────
// LayoutFlow — In-memory rate limiter
// Simple sliding-window counter per IP address
// ──────────────────────────────────────────────────────────

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

interface RateLimitOptions {
  maxHits?: number;
  windowMs?: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

const hits = new Map<string, RateLimitEntry>();

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of hits) {
    if (now - entry.windowStart > 10 * 60 * 1000) {
      hits.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Check rate limit for a given key (typically IP address).
 *
 * @param key       — Unique identifier (e.g. IP address)
 * @param options.maxHits   — Maximum allowed requests in the window
 * @param options.windowMs  — Time window in milliseconds
 * @returns { allowed, remaining, retryAfterMs }
 */
export function checkRateLimit(
  key: string,
  { maxHits = 10, windowMs = 60_000 }: RateLimitOptions = {}
): RateLimitResult {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now - entry.windowStart > windowMs) {
    // Start a new window
    hits.set(key, { count: 1, windowStart: now });
    return { allowed: true, remaining: maxHits - 1, retryAfterMs: 0 };
  }

  entry.count++;

  if (entry.count > maxHits) {
    const retryAfterMs = windowMs - (now - entry.windowStart);
    return { allowed: false, remaining: 0, retryAfterMs };
  }

  return { allowed: true, remaining: maxHits - entry.count, retryAfterMs: 0 };
}
