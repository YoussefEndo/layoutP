// ──────────────────────────────────────────────────────────
// GET /api/admin/audit-logs
// Returns paginated audit logs with optional filtering
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'audit.read');
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
    const action = searchParams.get('action') || '';
    const resource = searchParams.get('resource') || '';
    const search = searchParams.get('search') || '';
    const from = searchParams.get('from') || '';
    const to = searchParams.get('to') || '';

    const where: Record<string, unknown> = {};

    if (action) {
      where.action = action;
    }
    if (resource) {
      where.resource = resource;
    }
    if (search) {
      where.OR = [
        { userName: { contains: search } },
        { action: { contains: search } },
        { resource: { contains: search } },
        { resourceId: { contains: search } },
        { details: { contains: search } },
      ];
    }
    if (from || to) {
      where.createdAt = {};
      const createdAt = where.createdAt as Record<string, Date>;
      if (from) createdAt.gte = new Date(from);
      if (to) createdAt.lte = new Date(to + 'T23:59:59.999Z');
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { id: true, displayName: true, email: true } },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    // Get distinct actions and resources for filter dropdowns
    const [actions, resources] = await Promise.all([
      prisma.auditLog.findMany({
        select: { action: true },
        distinct: ['action'],
        orderBy: { action: 'asc' },
      }),
      prisma.auditLog.findMany({
        select: { resource: true },
        distinct: ['resource'],
        orderBy: { resource: 'asc' },
      }),
    ]);

    return Response.json(
      {
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          actions: actions.map((a) => a.action),
          resources: resources.map((r) => r.resource),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to fetch audit logs:', error);
    return Response.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}
