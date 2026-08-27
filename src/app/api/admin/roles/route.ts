// ──────────────────────────────────────────────────────────
// Admin Roles API
// GET  /api/admin/roles — List all roles with permissions
// POST /api/admin/roles — Create a new role
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';
import { auditLog, getClientIp } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'roles.read');
    if (authError) return authError;

    const roles = await prisma.role.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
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
        _count: {
          select: { userRoles: true },
        },
      },
    });

    const mapped = roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      isSystem: r.isSystem,
      permissions: r.rolePermissions.map((rp) => rp.permission),
      userCount: r._count.userRoles,
    }));

    return Response.json({ roles: mapped }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch roles:', error);
    return Response.json(
      { error: 'Failed to fetch roles' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'roles.create');
    if (authError) return authError;

    const { name, description, permissionIds } = await request.json() as {
      name?: string;
      description?: string;
      permissionIds?: string[];
    };

    if (!name || !name.trim()) {
      return Response.json({ error: 'Role name is required' }, { status: 400 });
    }

    const trimmedName = name.trim().toLowerCase();

    // Check for duplicate
    const existing = await prisma.role.findUnique({
      where: { name: trimmedName },
    });
    if (existing) {
      return Response.json(
        { error: 'A role with this name already exists' },
        { status: 409 }
      );
    }

    const role = await prisma.role.create({
      data: {
        name: trimmedName,
        description: description?.trim() || null,
      },
    });

    // Assign permissions if provided (wrapped in transaction to prevent partial assignment)
    if (permissionIds && Array.isArray(permissionIds)) {
      await prisma.$transaction(async (tx) => {
        for (const permId of permissionIds) {
          await tx.rolePermission.create({
            data: {
              roleId: role.id,
              permissionId: parseInt(permId, 10),
            },
          });
        }
      });
    }

    // Fetch complete role with permissions
    const complete = await prisma.role.findUnique({
      where: { id: role.id },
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
      action: 'role.created',
      resource: 'role',
      resourceId: String(role.id),
      details: { name: trimmedName },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      {
        role: {
          ...complete,
          permissions: complete!.rolePermissions.map((rp) => rp.permission),
        },
        message: 'Role created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create role:', error);
    return Response.json(
      { error: 'Failed to create role' },
      { status: 500 }
    );
  }
}
