// ──────────────────────────────────────────────────────────
// GET /api/export/layouts
// Exports all layout data as a real .xlsx Excel file
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';
import { generateXLSX } from '@/lib/xlsx';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'export.data');
    if (authError) return authError;

    const layouts = await prisma.layout.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: { select: { displayName: true } },
        updatedBy: { select: { displayName: true } },
      },
    });

    // Map to flat export rows
    const rows = layouts.map((l) => ({
      productCode: l.productCode,
      size: l.size,
      location: l.location,
      printingStatus: l.printingStatus,
      isActive: l.isActive ? 'Active' : 'Inactive',
      createdAt: l.createdAt?.toISOString() || '',
      updatedAt: l.updatedAt?.toISOString() || '',
      createdBy: l.createdBy?.displayName || '',
      updatedBy: l.updatedBy?.displayName || '',
    }));

    const buffer = generateXLSX(rows, { sheetName: 'Layouts' });
    const filename = `layouts-export-${new Date().toISOString().slice(0, 10)}.xlsx`;

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Export failed:', error);
    return Response.json(
      { error: 'Export failed' },
      { status: 500 }
    );
  }
}
