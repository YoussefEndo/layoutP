// ──────────────────────────────────────────────────────────
// GET /api/admin/permissions
// Returns all available permissions
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'roles.read');
    if (authError) return authError;

    const permissions = await prisma.permission.findMany({
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });

    return Response.json({ permissions }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch permissions:', error);
    return Response.json(
      { error: 'Failed to fetch permissions' },
      { status: 500 }
    );
  }
}
