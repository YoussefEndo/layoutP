// ──────────────────────────────────────────────────────────
// LayoutFlow — Authentication utilities
// JWT signing/verification (jose) + password hashing (bcryptjs)
// ──────────────────────────────────────────────────────────

import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

// ── JWT Configuration ─────────────────────────────────────
// Generate a secret key from the env variable (min 32 chars)
function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET environment variable must be set to a string of at least 32 characters"
    );
  }
  return new TextEncoder().encode(secret);
}

const SALT_ROUNDS = 12;
const TOKEN_EXPIRY = "8h";
const COOKIE_NAME = "lflow_token";

// ── Password utilities ────────────────────────────────────

export async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// ── JWT utilities ─────────────────────────────────────────

/**
 * Create a signed JWT for the given user.
 * The payload includes id, email, and displayName.
 */
export async function signToken(user) {
  const secret = getSecret();
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    displayName: user.displayName,
    username: user.username,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(secret);
}

/**
 * Verify a JWT and return its payload.
 * Returns null on any verification failure.
 */
export async function verifyToken(token) {
  try {
    const secret = getSecret();
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

/**
 * Extract the current user from the request's JWT cookie.
 * Returns the full user record (with roles & permissions) or null.
 */
export async function getCurrentUser(request) {
  const token =
    request.cookies.get(COOKIE_NAME)?.value ??
    request.headers.get("Authorization")?.replace("Bearer ", "");

  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload?.sub) return null;

  const userId = parseInt(payload.sub, 10);
  if (isNaN(userId)) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        isActive: true,
        lastLogin: true,
        userRoles: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
                rolePermissions: {
                  select: {
                    permission: {
                      select: {
                        id: true,
                        name: true,
                        resource: true,
                        action: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) return null;

    // Flatten permissions for easy checking
    const permissions = user.userRoles.flatMap((ur) =>
      ur.role.rolePermissions.map((rp) => ({
        id: rp.permission.id,
        name: rp.permission.name,
        resource: rp.permission.resource,
        action: rp.permission.action,
      }))
    );

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      roles: user.userRoles.map((ur) => ({
        id: ur.role.id,
        name: ur.role.name,
        description: ur.role.description,
      })),
      permissions,
    };
  } catch {
    return null;
  }
}

// ── Cookie helpers ────────────────────────────────────────

export const AUTH_COOKIE_NAME = COOKIE_NAME;

/**
 * Create a Set-Cookie header value for the auth token.
 */
export function createAuthCookie(token) {
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${
    8 * 60 * 60
  }; ${process.env.NODE_ENV === "production" ? "Secure;" : ""}`;
}

/**
 * Create a Set-Cookie header value that clears the auth token.
 */
export function clearAuthCookie() {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0; ${
    process.env.NODE_ENV === "production" ? "Secure;" : ""
  }`;
}
