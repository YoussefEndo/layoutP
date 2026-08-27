// ──────────────────────────────────────────────────────────
// POST /api/auth/login
// Validates user credentials and returns a JWT in an httpOnly cookie
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { verifyPassword, signToken, createAuthCookie } from '@/lib/auth';
import { auditLog, getClientIp } from '@/lib/audit';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(request: Request): Promise<Response> {
  try {
    // Rate limit: 10 attempts per minute per IP
    const ip = getClientIp(request) || 'unknown';
    const { allowed, remaining, retryAfterMs } = checkRateLimit(`login:${ip}`, {
      maxHits: 10,
      windowMs: 60_000,
    });

    if (!allowed) {
      return Response.json(
        { error: 'Too many login attempts. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(Math.ceil(retryAfterMs / 1000)) },
        }
      );
    }

    const { username, password } = await request.json() as {
      username?: string;
      password?: string;
    };

    // Validate input
    if (!username || !username.trim()) {
      return Response.json({ error: 'Username is required' }, { status: 400 });
    }
    if (!password || !password.trim()) {
      return Response.json({ error: 'Password is required' }, { status: 400 });
    }

    // Find user by username
    const user = await prisma.user.findUnique({
      where: { username: username.trim() },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        passwordHash: true,
        isActive: true,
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

    // User not found
    if (!user) {
      return Response.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Account disabled
    if (!user.isActive) {
      return Response.json(
        { error: 'This account has been deactivated' },
        { status: 403 }
      );
    }

    // No password hash (AD-only account without local password set)
    if (!user.passwordHash) {
      return Response.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Verify password
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return Response.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Update last login timestamp
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Audit log
    auditLog({
      userId: user.id,
      userName: user.displayName,
      action: 'login',
      resource: 'auth',
      ipAddress: getClientIp(request),
    });

    // Sign JWT
    const token = await signToken(user);

    // Build response with user data
    const permissions = user.userRoles.flatMap((ur) =>
      ur.role.rolePermissions.map((rp) => ({
        id: rp.permission.id,
        name: rp.permission.name,
        resource: rp.permission.resource,
        action: rp.permission.action,
      }))
    );

    const userData = {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      roles: user.userRoles.map((ur) => ({
        id: ur.role.id,
        name: ur.role.name,
        description: ur.role.description,
      })),
      permissions,
    };

    // Return JWT in both httpOnly cookie and JSON response (for flexibility)
    return new Response(JSON.stringify({ user: userData }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': createAuthCookie(token),
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return Response.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
