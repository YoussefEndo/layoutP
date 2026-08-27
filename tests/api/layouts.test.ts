import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the prisma module
vi.mock('@/lib/prisma', () => ({
  prisma: {
    layout: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn((fns: unknown[]) => Promise.all(fns)),
  },
}));

// Mock the auth module
vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(),
}));

// Mock the rbac module
vi.mock('@/lib/rbac', () => ({
  requirePermission: vi.fn(),
  hasPermission: vi.fn(),
}));

// Mock the audit module
vi.mock('@/lib/audit', () => ({
  auditLog: vi.fn(),
  getClientIp: vi.fn().mockReturnValue('127.0.0.1'),
}));

import { GET, POST } from '@/app/api/layouts/route';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';

function createMockUser() {
  return {
    id: 1,
    email: 'admin@example.com',
    username: 'admin',
    displayName: 'Admin User',
    isActive: true,
    roles: [{ id: 1, name: 'admin' }],
    permissions: [{ id: 1, name: 'create', resource: 'layouts', action: 'create' }],
  };
}

describe('GET /api/layouts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getCurrentUser as ReturnType<typeof vi.fn>).mockResolvedValue(createMockUser());
  });

  it('returns 401 when not authenticated', async () => {
    (getCurrentUser as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    const req = new Request('http://localhost/api/layouts');
    const response = await GET(req);
    expect(response.status).toBe(401);
  });

  it('returns layouts with pagination', async () => {
    const mockLayouts = [
      { id: 1, productCode: 'A4-BLUE', size: '210x297mm', location: 'Shelf-A', printingStatus: 'done', isActive: true, affectByChange: false, updatedAt: new Date(), createdAt: new Date(), createdBy: { displayName: 'Admin' }, updatedBy: { displayName: 'Admin' } },
    ];
    (prisma.layout.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(mockLayouts);
    (prisma.layout.count as ReturnType<typeof vi.fn>).mockResolvedValue(1);

    const req = new Request('http://localhost/api/layouts?page=1&pageSize=10');
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.layouts).toHaveLength(1);
    expect(data.pagination).toBeDefined();
    expect(data.pagination.total).toBe(1);
  });

  it('returns stats', async () => {
    (prisma.layout.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    (prisma.layout.count as ReturnType<typeof vi.fn>).mockResolvedValue(0);

    const req = new Request('http://localhost/api/layouts');
    const response = await GET(req);
    const data = await response.json();

    expect(data.stats).toBeDefined();
    expect(data.stats.total).toBeDefined();
  });
});

describe('POST /api/layouts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getCurrentUser as ReturnType<typeof vi.fn>).mockResolvedValue(createMockUser());
    (requirePermission as ReturnType<typeof vi.fn>).mockReturnValue(null);
  });

  it('returns 401 when not authenticated', async () => {
    (getCurrentUser as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    // Mock requirePermission to return 401 when user is null
    (requirePermission as ReturnType<typeof vi.fn>).mockReturnValue(
      new Response(JSON.stringify({ error: 'Authentication required' }), { status: 401 })
    );
    const req = new Request('http://localhost/api/layouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const response = await POST(req);
    expect(response.status).toBe(401);
  });

  it('returns 400 when product code is missing', async () => {
    const req = new Request('http://localhost/api/layouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ size: '210x297mm' }),
    });
    const response = await POST(req);
    const data = await response.json();
    expect(response.status).toBe(400);
    expect(data.error).toContain('Product code');
  });

  it('returns 400 when size is missing', async () => {
    const req = new Request('http://localhost/api/layouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productCode: 'A4-BLUE' }),
    });
    const response = await POST(req);
    const data = await response.json();
    expect(response.status).toBe(400);
    expect(data.error).toContain('Size');
  });

  it('returns 409 when product code already exists', async () => {
    (prisma.layout.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 1 });
    const req = new Request('http://localhost/api/layouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productCode: 'A4-BLUE', size: '210x297mm' }),
    });
    const response = await POST(req);
    expect(response.status).toBe(409);
  });

  it('creates layout successfully', async () => {
    (prisma.layout.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    (prisma.layout.create as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 1,
      productCode: 'A4-BLUE',
      size: '210x297mm',
      createdBy: { displayName: 'Admin' },
    });

    const req = new Request('http://localhost/api/layouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productCode: 'A4-BLUE', size: '210x297mm', location: 'Shelf-A' }),
    });
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.layout).toBeDefined();
    expect(data.layout.productCode).toBe('A4-BLUE');
  });
});
