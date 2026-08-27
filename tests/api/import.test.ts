import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the prisma module
vi.mock('@/lib/prisma', () => ({
  prisma: {
    layout: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

// Mock the auth module
vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(),
}));

import { POST } from '@/app/api/import/excel/route';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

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

describe('POST /api/import/excel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getCurrentUser as ReturnType<typeof vi.fn>).mockResolvedValue(createMockUser());
  });

  it('returns 401 when not authenticated', async () => {
    (getCurrentUser as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    const req = new Request('http://localhost/api/import/excel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv: 'productCode,size\nA4,210x297mm' }),
    });
    const response = await POST(req);
    expect(response.status).toBe(401);
  });

  it('returns 400 when no data provided', async () => {
    const req = new Request('http://localhost/api/import/excel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const response = await POST(req);
    expect(response.status).toBe(400);
  });

  it('returns 400 when CSV has no data rows', async () => {
    const req = new Request('http://localhost/api/import/excel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv: 'productCode,size' }),
    });
    const response = await POST(req);
    expect(response.status).toBe(400);
  });

  it('imports valid CSV data', async () => {
    (prisma.layout.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    (prisma.layout.create as ReturnType<typeof vi.fn>).mockResolvedValue({});

    const csv = 'productCode,size,location,printingStatus,isActive\nA4-BLUE,210x297mm,Shelf-A,not_done,true';
    const req = new Request('http://localhost/api/import/excel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv }),
    });
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.created).toBe(1);
    expect(data.updated).toBe(0);
  });

  it('updates existing layouts', async () => {
    (prisma.layout.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue({ id: 1 });
    (prisma.layout.update as ReturnType<typeof vi.fn>).mockResolvedValue({});

    const csv = 'productCode,size,location,printingStatus,isActive\nA4-BLUE,210x297mm,Shelf-A,done,true';
    const req = new Request('http://localhost/api/import/excel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv }),
    });
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.created).toBe(0);
    expect(data.updated).toBe(1);
  });

  it('returns warnings for invalid rows', async () => {
    (prisma.layout.findFirst as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    (prisma.layout.create as ReturnType<typeof vi.fn>).mockResolvedValue({});

    const csv = 'productCode,size\nA4-BLUE,210x297mm\n,210x297mm\nB3,,';
    const req = new Request('http://localhost/api/import/excel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv }),
    });
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.created).toBe(1);
    expect(data.warnings).toBeDefined();
    expect(data.warnings.length).toBeGreaterThan(0);
  });
});
