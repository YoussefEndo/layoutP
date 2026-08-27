// ──────────────────────────────────────────────────────────
// Admin Users [id] API
// GET    /api/admin/users/[id] — Get user details
// PUT    /api/admin/users/[id] — Update user
// DELETE /api/admin/users/[id] — Deactivate user
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser, hashPassword } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';
import { auditLog, getClientIp } from '@/lib/audit';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'users.read');
    if (authError) return authError;

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      return Response.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        mustChangePwd: true,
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

    if (!target) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    return Response.json({
      user: {
        ...target,
        roles: target.userRoles.map((ur) => ur.role),
      },
    }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch user:', error);
    return Response.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const currentUser = await getCurrentUser(request);
    const authError = requirePermission(currentUser, 'users.update');
    if (authError) return authError;

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      return Response.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    const body = await request.json() as Record<string, unknown>;
    const updateData: Record<string, unknown> = {};

    // Allowed updatable fields
    if (body.displayName !== undefined) {
      updateData.displayName = (body.displayName as string).trim();
    }
    if (body.email !== undefined) {
      updateData.email = (body.email as string).trim().toLowerCase();
    }
    if (body.username !== undefined) {
      updateData.username = (body.username as string).trim();
    }
    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive);
    }
    if (body.password && (body.password as string).trim()) {
      updateData.passwordHash = await hashPassword(body.password as string);
    }

    // Update roles if provided (wrapped in transaction to prevent partial updates)
    if (body.roles !== undefined && Array.isArray(body.roles)) {
      await prisma.$transaction(async (tx) => {
        await tx.userRole.deleteMany({ where: { userId } });
        for (const roleId of body.roles as string[]) {
          await tx.userRole.create({
            data: {
              userId,
              roleId: parseInt(roleId, 10),
            },
          });
        }
      });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        isActive: true,
        lastLogin: true,
        updatedAt: true,
        userRoles: {
          select: {
            role: {
              select: { id: true, name: true, description: true },
            },
          },
        },
      },
    });

    // Audit log
    auditLog({
      userId: currentUser!.id,
      userName: currentUser!.displayName,
      action: 'user.updated',
      resource: 'user',
      resourceId: String(userId),
      details: { displayName: updated.displayName, changes: Object.keys(updateData) },
      ipAddress: getClientIp(request),
    });

    return Response.json({
      user: {
        ...updated,
        roles: updated.userRoles.map((ur) => ur.role),
      },
      message: 'User updated successfully',
    }, { status: 200 });
  } catch (error) {
    console.error('Failed to update user:', error);
    return Response.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const currentUser = await getCurrentUser(request);
    const authError = requirePermission(currentUser, 'users.delete');
    if (authError) return authError;

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId)) {
      return Response.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    // Prevent self-deactivation
    if (currentUser!.id === userId) {
      return Response.json(
        { error: 'You cannot deactivate your own account' },
        { status: 403 }
      );
    }

    // Soft-delete by deactivating
    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });

    // Audit log
    const target = await prisma.user.findUnique({ where: { id: userId }, select: { displayName: true, email: true } });
    auditLog({
      userId: currentUser!.id,
      userName: currentUser!.displayName,
      action: 'user.deactivated',
      resource: 'user',
      resourceId: String(userId),
      details: { displayName: target?.displayName, email: target?.email },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      { message: 'User deactivated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to deactivate user:', error);
    return Response.json(
      { error: 'Failed to deactivate user' },
      { status: 500 }
    );
  }
}
