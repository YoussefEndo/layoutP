// ──────────────────────────────────────────────────────────
// Layouts API
// GET  /api/layouts — List all layouts (requires auth)
// POST /api/layouts — Create a new layout (requires layouts.create)
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

const formatDateTime = (date: Date): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Any authenticated user can view layouts
    // (permission gates are for write operations)

    // ── Parse query parameters ──
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const pageSize = Math.min(
      1000,
      Math.max(1, parseInt(searchParams.get('pageSize') || '50', 10))
    );
    const search = searchParams.get('search')?.trim() || '';
    const location = searchParams.get('location')?.trim() || '';
    const status = searchParams.get('status') || '';
    const isActiveParam = (searchParams.get('isActive') || '').trim().toLowerCase();
    const sortBy = searchParams.get('sortBy') || 'updatedAt';
    const sortDir =
      searchParams.get('sortDirection') === 'asc' ? 'asc' : 'desc';

    // ── Build Prisma where clause ──
    const where: Record<string, unknown> = {};

    if (search) {
      // Split by whitespace to support multi-term search
      const terms = search.split(/\s+/).filter(Boolean);
      if (terms.length > 0) {
        where.AND = terms.map((term) => ({
          productCode: { contains: term },
        }));
      }
    }

    if (location) {
      const terms = location.split(/\s+/).filter(Boolean);
      if (terms.length > 0) {
        where.location = {
          contains: terms.join(' '),
        };
      }
    }

    if (status && status !== 'All') {
      where.printingStatus = status;
    }

    if (['true', '1', 'active', 'yes'].includes(isActiveParam)) {
      where.isActive = true;
    } else if (['false', '0', 'inactive', 'no'].includes(isActiveParam)) {
      where.isActive = false;
    }

    // ── Map sort column to Prisma orderBy ──
    const sortFieldMap: Record<string, unknown> = {
      productCode: { productCode: sortDir },
      size: { size: sortDir },
      location: { location: sortDir },
      printingStatus: { printingStatus: sortDir },
      isActive: { isActive: sortDir },
      lastUpdate: { updatedAt: sortDir },
      updatedBy: {
        updatedBy: { displayName: sortDir },
      },
    };

    const orderBy = sortFieldMap[sortBy] || { updatedAt: 'desc' };

    // ── Execute paginated query ──
    const skip = (page - 1) * pageSize;

    const [layouts, total, statsTotal, activeCount, doneCount, locatedCount] =
      await prisma.$transaction([
        prisma.layout.findMany({
          where,
          orderBy,
          skip,
          take: pageSize,
          include: {
            createdBy: { select: { displayName: true } },
            updatedBy: { select: { displayName: true } },
          },
        }),
        prisma.layout.count({ where }),
        prisma.layout.count(),
        prisma.layout.count({ where: { isActive: true } }),
        prisma.layout.count({ where: { printingStatus: 'done' } }),
        prisma.layout.count({ where: { location: { notIn: ['', 'not_located'] } } }),
      ]);

    const mapped = layouts.map((l) => ({
      id: l.id,
      productCode: l.productCode,
      size: l.size,
      location: l.location,
      printingStatus: l.printingStatus,
      isActive: l.isActive,
      affectByChange: l.affectByChange,
      lastUpdate: formatDateTime(l.updatedAt || l.createdAt),
      updatedBy:
        l.updatedBy?.displayName ||
        l.createdBy?.displayName ||
        'System',
    }));

    return Response.json(
      {
        layouts: mapped,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
        // Global dashboard stats (unaffected by filters)
        stats: {
          total: statsTotal,
          active: activeCount,
          inactive: statsTotal - activeCount,
          printed: doneCount,
          notPrinted: statsTotal - doneCount,
          located: locatedCount,
          notLocated: statsTotal - locatedCount,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to fetch layouts:', error);
    return Response.json(
      { error: 'Failed to fetch layouts' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'layouts.create');
    if (authError) return authError;

    const { productCode, size, location, printingStatus, isActive } =
      await request.json() as {
        productCode?: string;
        size?: string;
        location?: string;
        printingStatus?: string;
        isActive?: boolean;
      };

    if (!productCode || !productCode.trim()) {
      return Response.json(
        { error: 'Product code is required' },
        { status: 400 }
      );
    }
    if (!size || !size.trim()) {
      return Response.json({ error: 'Size is required' }, { status: 400 });
    }

    const status = (printingStatus || 'not_done').trim().toLowerCase();
    if (!['done', 'not_done'].includes(status)) {
      return Response.json(
        { error: "Printing status must be 'done' or 'not_done'" },
        { status: 400 }
      );
    }

    // isActive defaults to true if not provided
    const active = isActive !== undefined ? Boolean(isActive) : true;

    const existing = await prisma.layout.findFirst({
      where: { productCode: productCode.trim() },
    });

    if (existing) {
      return Response.json(
        { error: 'A layout with this product code already exists' },
        { status: 409 }
      );
    }

    const layout = await prisma.layout.create({
      data: {
        productCode: productCode.trim(),
        size: size.trim(),
        location: location?.trim() || '',
        printingStatus: status,
        isActive: active,
        createdById: user!.id,
        updatedById: user!.id,
      },
      include: {
        createdBy: { select: { displayName: true } },
      },
    });

    return Response.json(
      { layout, message: 'Layout created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create layout:', error);
    return Response.json(
      { error: 'Failed to create layout' },
      { status: 500 }
    );
  }
}
