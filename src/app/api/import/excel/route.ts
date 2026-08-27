// ──────────────────────────────────────────────────────────
// POST /api/import/excel
// Import layouts from CSV/Excel data
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { parseCSV, parseLayoutImport } from '@/lib/excel';

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse the request body — supports both JSON and FormData
    let csvText: string | undefined;
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      if (!file) {
        return Response.json({ error: 'No file uploaded' }, { status: 400 });
      }
      csvText = await file.text();
    } else if (contentType.includes('application/json')) {
      const body = await request.json() as { csv?: string; data?: string };
      csvText = body.csv || body.data;
      if (!csvText) {
        return Response.json(
          { error: "No CSV data provided. Send either 'csv' or 'data' field in JSON body" },
          { status: 400 }
        );
      }
    } else {
      csvText = await request.text();
    }

    if (!csvText || csvText.trim().length === 0) {
      return Response.json({ error: 'No data provided' }, { status: 400 });
    }

    // Limit input size to prevent DoS (max 5MB)
    if (csvText.length > 5 * 1024 * 1024) {
      return Response.json(
        { error: 'File too large. Maximum import size is 5MB.' },
        { status: 413 }
      );
    }

    // Parse CSV
    const parsed = parseCSV(csvText);
    if (parsed.errors.length > 0 && parsed.rows.length === 0) {
      return Response.json(
        { error: 'Failed to parse data', details: parsed.errors },
        { status: 400 }
      );
    }

    // Convert to layout format
    const { layouts, errors } = parseLayoutImport(parsed.rows);

    if (layouts.length === 0) {
      return Response.json(
        { error: 'No valid layout data found', details: errors },
        { status: 400 }
      );
    }

    // Limit to 1000 rows per import
    if (layouts.length > 1000) {
      return Response.json(
        { error: 'Too many rows. Maximum import is 1000 layouts at a time.' },
        { status: 413 }
      );
    }

    // Import layouts: create or update by productCode
    let created = 0;
    let updated = 0;

    for (const layout of layouts) {
      const existing = await prisma.layout.findFirst({
        where: { productCode: layout.productCode },
      });

      if (existing) {
        await prisma.layout.update({
          where: { id: existing.id },
          data: {
            size: layout.size,
            location: layout.location,
            printingStatus: layout.printingStatus,
            isActive: layout.isActive,
            updatedById: user.id,
          },
        });
        updated++;
      } else {
        await prisma.layout.create({
          data: {
            ...layout,
            createdById: user.id,
            updatedById: user.id,
          },
        });
        created++;
      }
    }

    return Response.json(
      {
        message: `Import complete: ${created} created, ${updated} updated`,
        created,
        updated,
        warnings: errors,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Import error:', error);
    return Response.json(
      { error: 'Import failed' },
      { status: 500 }
    );
  }
}
