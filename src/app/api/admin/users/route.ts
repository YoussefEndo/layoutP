// ──────────────────────────────────────────────────────────
// Admin Users API
// GET  /api/admin/users — List all users (requires users.read)
// POST /api/admin/users — Create a new user (requires users.create)
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser, hashPassword } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';
import { auditLog, getClientIp } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'users.read');
    if (authError) return authError;

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        userRoles: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        },
      },
    });

    const mapped = users.map((u) => ({
      id: u.id,
      email: u.email,
      username: u.username,
      displayName: u.displayName,
      isActive: u.isActive,
      lastLogin: u.lastLogin,
      createdAt: u.createdAt,
      roles: u.userRoles.map((ur) => ur.role),
    }));

    return Response.json({ users: mapped }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch users:', error);
    return Response.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const currentUser = await getCurrentUser(request);
    const authError = requirePermission(currentUser, 'users.create');
    if (authError) return authError;

    const { email, password, displayName, username, roles } = await request.json() as {
      email?: string;
      password?: string;
      displayName?: string;
      username?: string;
      roles?: string[];
    };

    // Validate required fields
    if (!email || !email.trim()) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }
    if (!password || !password.trim()) {
      return Response.json({ error: 'Password is required' }, { status: 400 });
    }
    if (!displayName || !displayName.trim()) {
      return Response.json({ error: 'Display name is required' }, { status: 400 });
    }

    const finalUsername = username || email.split('@')[0];

    // Check duplicates
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email.trim().toLowerCase() },
          { username: finalUsername.trim() },
        ],
      },
    });

    if (existing) {
      const field = existing.email === email.trim().toLowerCase() ? 'email' : 'username';
      return Response.json(
        { error: `A user with this ${field} already exists` },
        { status: 409 }
      );
    }

    // Create user
    const passwordHash = await hashPassword(password);
    const newUser = await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        username: finalUsername.trim(),
        displayName: displayName.trim(),
        passwordHash,
        isActive: true,
        userRoles: roles && roles.length > 0
          ? {
              create: roles.map((roleId) => ({
                role: { connect: { id: parseInt(roleId, 10) } },
              })),
            }
          : undefined,
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Audit log
    auditLog({
      userId: currentUser!.id,
      userName: currentUser!.displayName,
      action: 'user.created',
      resource: 'user',
      resourceId: String(newUser.id),
      details: { email: newUser.email, displayName: newUser.displayName },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      { user: newUser, message: 'User created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create user:', error);
    return Response.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
