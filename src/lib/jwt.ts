// ──────────────────────────────────────────────────────────
// LayoutFlow — JWT utilities (standalone, no Node deps)
// Used by both middleware (Edge runtime) and API routes
// ──────────────────────────────────────────────────────────

import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

// ── JWT Configuration ─────────────────────────────────────
interface TokenUser {
  id: number;
  email: string;
  displayName: string;
  username: string;
}

// Generate a secret key from the env variable (min 32 chars)
function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET environment variable must be set to a string of at least 32 characters'
    );
  }
  return new TextEncoder().encode(secret);
}

const TOKEN_EXPIRY = '8h';

/**
 * Create a signed JWT for the given user.
 * The payload includes id, email, and displayName.
 */
export async function signToken(user: TokenUser): Promise<string> {
  const secret = getSecret();
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    displayName: user.displayName,
    username: user.username,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(secret);
}

/**
 * Verify a JWT and return its payload.
 * Returns null on any verification failure.
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const secret = getSecret();
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}
