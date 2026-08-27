// ──────────────────────────────────────────────────────────
// LayoutFlow — Authentication utilities
// JWT signing/verification (jose) + password hashing (bcryptjs)
// ──────────────────────────────────────────────────────────

import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { signToken, verifyToken } from './jwt';
import type { JWTPayload } from 'jose';

// ── JWT Configuration ─────────────────────────────────────
const SALT_ROUNDS = 12;
const COOKIE_NAME = 'lflow_token';

// Re-export JWT utilities so API routes can import them from a single module
export { signToken, verifyToken };

// ── Password utilities ────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface CurrentUser {
  id: number;
  email: string;
  username: string;
  displayName: string;
  isActive: boolean;
  lastLogin: Date | null;
  roles: Array<{
    id: number;
    name: string;
    description: string | null;
  }>;
  permissions: Array<{
    id: number;
    name: string;
    resource: string;
    action: string;
  }>;
}

/**
 * Extract the current user from the request's JWT cookie.
 * Returns the full user record (with roles & permissions) or null.
 */
export async function getCurrentUser(request: Request): Promise<CurrentUser | null> {
  const token =
    request.cookies.get(COOKIE_NAME)?.value ??
    request.headers.get('Authorization')?.replace('Bearer ', '');

  if (!token) return null;

  const payload: JWTPayload | null = await verifyToken(token);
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
export function createAuthCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${
    8 * 60 * 60
  }; ${process.env.NODE_ENV === 'production' ? 'Secure;' : ''}`;
}

/**
 * Create a Set-Cookie header value that clears the auth token.
 */
export function clearAuthCookie(): string {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0; ${
    process.env.NODE_ENV === 'production' ? 'Secure;' : ''
  }`;
}
