// ──────────────────────────────────────────────────────────
// Layout Print API
// GET  /api/layouts/[code]/print — Get print data for a layout
// POST /api/layouts/[code]/print — Toggle printing status to "done"
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission, hasPermission } from '@/lib/rbac';

interface RouteContext {
  params: Promise<{ code: string }>;
}

export async function GET(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }
    // Any authenticated user can view layouts

    const { code } = await params;

    if (!code || !code.trim()) {
      return Response.json({ error: 'Product code is required' }, { status: 400 });
    }

    const layout = await prisma.layout.findFirst({
      where: { productCode: code.trim() },
      select: {
        id: true,
        productCode: true,
        size: true,
        location: true,
        printingStatus: true,
        updatedAt: true,
      },
    });

    if (!layout) {
      return Response.json({ error: 'Layout not found' }, { status: 404 });
    }

    return Response.json({ layout }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch print data:', error);
    return Response.json(
      { error: 'Failed to fetch print data' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    // Accept layouts.update (admin) OR layouts.update.printingStatus (autocad)
    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }
    if (!hasPermission(user, 'layouts.update') && !hasPermission(user, 'layouts.update.printingStatus')) {
      return Response.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const { code } = await params;

    if (!code || !code.trim()) {
      return Response.json({ error: 'Product code is required' }, { status: 400 });
    }

    const layout = await prisma.layout.findFirst({
      where: { productCode: code.trim() },
    });

    if (!layout) {
      return Response.json({ error: 'Layout not found' }, { status: 404 });
    }

    // Toggle printing status
    const newStatus = layout.printingStatus === 'done' ? 'not_done' : 'done';

    const updated = await prisma.layout.update({
      where: { id: layout.id },
      data: {
        printingStatus: newStatus,
        updatedById: user.id,
      },
      select: {
        id: true,
        productCode: true,
        printingStatus: true,
        updatedAt: true,
      },
    });

    return Response.json(
      {
        layout: updated,
        message: `Printing status set to "${newStatus}"`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to toggle print status:', error);
    return Response.json(
      { error: 'Failed to toggle print status' },
      { status: 500 }
    );
  }
}
