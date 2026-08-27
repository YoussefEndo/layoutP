// ──────────────────────────────────────────────────────────
// Admin Roles [id] API
// PUT    /api/admin/roles/[id] — Update role (name, description, permissions)
// DELETE /api/admin/roles/[id] — Delete role (only non-system roles)
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';
import { auditLog, getClientIp } from '@/lib/audit';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'roles.update');
    if (authError) return authError;

    const { id } = await params;
    const roleId = parseInt(id, 10);
    if (isNaN(roleId)) {
      return Response.json({ error: 'Invalid role ID' }, { status: 400 });
    }

    const existing = await prisma.role.findUnique({ where: { id: roleId } });
    if (!existing) {
      return Response.json({ error: 'Role not found' }, { status: 404 });
    }

    const body = await request.json() as Record<string, unknown>;
    const updateData: Record<string, unknown> = {};

    if (body.name !== undefined) {
      updateData.name = (body.name as string).trim();
    }
    if (body.description !== undefined) {
      updateData.description = (body.description as string).trim();
    }

    // Update role
    await prisma.role.update({
      where: { id: roleId },
      data: updateData,
    });

    // Update permissions if provided (wrapped in transaction to prevent partial updates)
    if (body.permissionIds !== undefined && Array.isArray(body.permissionIds)) {
      await prisma.$transaction(async (tx) => {
        await tx.rolePermission.deleteMany({
          where: { roleId },
        });
        for (const permId of body.permissionIds as string[]) {
          await tx.rolePermission.create({
            data: {
              roleId,
              permissionId: parseInt(permId, 10),
            },
          });
        }
      });
    }

    // Fetch complete role with permissions for response
    const complete = await prisma.role.findUnique({
      where: { id: roleId },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        rolePermissions: {
          select: {
            permission: {
              select: { id: true, name: true, resource: true, action: true },
            },
          },
        },
      },
    });

    // Audit log
    auditLog({
      userId: user!.id,
      userName: user!.displayName,
      action: 'role.updated',
      resource: 'role',
      resourceId: String(roleId),
      details: { name: complete!.name, changes: Object.keys(updateData) },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      {
        role: {
          ...complete,
          permissions: complete!.rolePermissions.map((rp) => rp.permission),
        },
        message: 'Role updated successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to update role:', error);
    return Response.json(
      { error: 'Failed to update role' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'roles.delete');
    if (authError) return authError;

    const { id } = await params;
    const roleId = parseInt(id, 10);
    if (isNaN(roleId)) {
      return Response.json({ error: 'Invalid role ID' }, { status: 400 });
    }

    const existing = await prisma.role.findUnique({ where: { id: roleId } });
    if (!existing) {
      return Response.json({ error: 'Role not found' }, { status: 404 });
    }

    if (existing.isSystem) {
      return Response.json(
        { error: 'Cannot delete system roles' },
        { status: 403 }
      );
    }

    // Check if any users have this role
    const userCount = await prisma.userRole.count({
      where: { roleId },
    });

    // Delete role permissions first, then user roles, then the role itself
    await prisma.rolePermission.deleteMany({ where: { roleId } });
    await prisma.userRole.deleteMany({ where: { roleId } });
    await prisma.role.delete({ where: { id: roleId } });

    // Audit log
    auditLog({
      userId: user!.id,
      userName: user!.displayName,
      action: 'role.deleted',
      resource: 'role',
      resourceId: String(roleId),
      details: { name: existing.name, userCount },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      { message: 'Role deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to delete role:', error);
    return Response.json(
      { error: 'Failed to delete role' },
      { status: 500 }
    );
  }
}
