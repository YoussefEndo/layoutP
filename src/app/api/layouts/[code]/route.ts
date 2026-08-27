// ──────────────────────────────────────────────────────────
// Layout [code] API
// GET    /api/layouts/[code] — Get layout by product code
// PUT    /api/layouts/[code] — Update layout
// DELETE /api/layouts/[code] — Delete layout
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission, hasPermission } from '@/lib/rbac';
import { auditLog, getClientIp } from '@/lib/audit';
import type { User } from '@/lib/rbac';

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
      include: {
        createdBy: { select: { displayName: true } },
        updatedBy: { select: { displayName: true } },
      },
    });

    if (!layout) {
      return Response.json(
        { error: 'Layout not found' },
        { status: 404 }
      );
    }

    return Response.json({ layout }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch layout:', error);
    return Response.json(
      { error: 'Failed to fetch layout' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { code } = await params;

    if (!code || !code.trim()) {
      return Response.json({ error: 'Product code is required' }, { status: 400 });
    }

    const existing = await prisma.layout.findFirst({
      where: { productCode: code.trim() },
    });

    if (!existing) {
      return Response.json(
        { error: 'Layout not found' },
        { status: 404 }
      );
    }

    const body = await request.json() as Record<string, unknown>;

    // ── Field-level permission checks ──────────────────────
    // Admin with layouts.update can edit everything.
    // Autocad has layouts.update.printingStatus → printingStatus only.
    // Technicien has layouts.update.isActive → isActive only.
    const canUpdateAll = hasPermission(user, 'layouts.update');

    // Determine which fields are being changed
    const fieldMap: Record<string, string> = {
      productCode: 'layouts.update',
      size:          'layouts.update',
      location:      'layouts.update',
      printingStatus: 'layouts.update.printingStatus',
      isActive:       'layouts.update.isActive',
      affectByChange: 'layouts.update.affectByChange',
    };

    const requestedFields = Object.keys(fieldMap).filter((f) => body[f] !== undefined);

    if (requestedFields.length === 0) {
      return Response.json({ error: 'No fields to update' }, { status: 400 });
    }

    // Check each field's permission
    for (const field of requestedFields) {
      const required = fieldMap[field];
      // layouts.update covers everything; sub-permissions are field-specific
      if (!canUpdateAll && !hasPermission(user, required)) {
        return Response.json(
          { error: `You don't have permission to update '${field}'` },
          { status: 403 }
        );
      }
    }

    const updateData: Record<string, unknown> = { updatedById: user.id };

    if (body.productCode !== undefined) {
      updateData.productCode = (body.productCode as string).trim();
    }
    if (body.size !== undefined) {
      updateData.size = (body.size as string).trim();
    }
    if (body.location !== undefined) {
      updateData.location = (body.location as string)?.trim() || '';
    }
    if (body.printingStatus !== undefined) {
      const status = (body.printingStatus as string).trim().toLowerCase();
      if (!['done', 'not_done'].includes(status)) {
        return Response.json(
          { error: "Printing status must be 'done' or 'not_done'" },
          { status: 400 }
        );
      }
      updateData.printingStatus = status;
    }
    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive);
    }
    if (body.affectByChange !== undefined) {
      updateData.affectByChange = Boolean(body.affectByChange);
    }

    const updated = await prisma.layout.update({
      where: { id: existing.id },
      data: updateData,
      include: {
        createdBy: { select: { displayName: true } },
        updatedBy: { select: { displayName: true } },
      },
    });

    // Audit log
    auditLog({
      userId: user.id,
      userName: user.displayName,
      action: 'layout.updated',
      resource: 'layout',
      resourceId: String(existing.id),
      details: { productCode: existing.productCode, updates: Object.keys(updateData).filter(k => k !== 'updatedById') },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      { layout: updated, message: 'Layout updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to update layout:', error);
    return Response.json(
      { error: 'Failed to update layout' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteContext): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'layouts.delete');
    if (authError) return authError;

    const { code } = await params;

    if (!code || !code.trim()) {
      return Response.json({ error: 'Product code is required' }, { status: 400 });
    }

    const existing = await prisma.layout.findFirst({
      where: { productCode: code.trim() },
    });

    if (!existing) {
      return Response.json(
        { error: 'Layout not found' },
        { status: 404 }
      );
    }

    await prisma.layout.delete({
      where: { id: existing.id },
    });

    // Audit log
    auditLog({
      userId: user!.id,
      userName: user!.displayName,
      action: 'layout.deleted',
      resource: 'layout',
      resourceId: String(existing.id),
      details: { productCode: existing.productCode },
      ipAddress: getClientIp(request),
    });

    return Response.json(
      { message: 'Layout deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to delete layout:', error);
    return Response.json(
      { error: 'Failed to delete layout' },
      { status: 500 }
    );
  }
}
