import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the prisma module
vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

// Mock the auth module
vi.mock('@/lib/auth', () => ({
  verifyPassword: vi.fn(),
  signToken: vi.fn(),
  createAuthCookie: vi.fn(),
  clearAuthCookie: vi.fn(),
  getCurrentUser: vi.fn(),
  hashPassword: vi.fn(),
}));

// Mock the audit module
vi.mock('@/lib/audit', () => ({
  auditLog: vi.fn(),
  getClientIp: vi.fn().mockReturnValue('127.0.0.1'),
}));

// Mock the rate-limit module
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn().mockReturnValue({ allowed: true, remaining: 9, retryAfterMs: 0 }),
}));

import { POST } from '@/app/api/auth/login/route';
import { prisma } from '@/lib/prisma';
import { verifyPassword, signToken, createAuthCookie } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';

function createMockRequest(body: Record<string, unknown>): Request {
  return new Request('http://localhost/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (checkRateLimit as ReturnType<typeof vi.fn>).mockReturnValue({ allowed: true, remaining: 9, retryAfterMs: 0 });
  });

  it('returns 400 when username is missing', async () => {
    const req = createMockRequest({ password: 'password123' });
    const response = await POST(req);
    const data = await response.json();
    expect(response.status).toBe(400);
    expect(data.error).toContain('Username');
  });

  it('returns 400 when password is missing', async () => {
    const req = createMockRequest({ username: 'admin' });
    const response = await POST(req);
    const data = await response.json();
    expect(response.status).toBe(400);
    expect(data.error).toContain('Password');
  });

  it('returns 429 when rate limited', async () => {
    (checkRateLimit as ReturnType<typeof vi.fn>).mockReturnValue({ allowed: false, remaining: 0, retryAfterMs: 30000 });
    const req = createMockRequest({ username: 'admin', password: 'password123' });
    const response = await POST(req);
    expect(response.status).toBe(429);
  });

  it('returns 401 when user not found', async () => {
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(null);
    const req = createMockRequest({ username: 'nonexistent', password: 'password123' });
    const response = await POST(req);
    const data = await response.json();
    expect(response.status).toBe(401);
    expect(data.error).toContain('Invalid');
  });

  it('returns 403 when user is inactive', async () => {
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 1,
      isActive: false,
      passwordHash: 'hash',
    });
    const req = createMockRequest({ username: 'admin', password: 'password123' });
    const response = await POST(req);
    const data = await response.json();
    expect(response.status).toBe(403);
    expect(data.error).toContain('deactivated');
  });

  it('returns 401 when password is wrong', async () => {
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 1,
      isActive: true,
      passwordHash: 'hash',
    });
    (verifyPassword as ReturnType<typeof vi.fn>).mockResolvedValue(false);
    const req = createMockRequest({ username: 'admin', password: 'wrongpassword' });
    const response = await POST(req);
    expect(response.status).toBe(401);
  });

  it('returns 200 with user data on successful login', async () => {
    const mockUser = {
      id: 1,
      email: 'admin@example.com',
      username: 'admin',
      displayName: 'Admin User',
      isActive: true,
      passwordHash: 'hash',
      userRoles: [
        {
          role: {
            id: 1,
            name: 'admin',
            description: 'Administrator',
            rolePermissions: [
              { permission: { id: 1, name: 'create', resource: 'layouts', action: 'create' } },
            ],
          },
        },
      ],
    };
    (prisma.user.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(mockUser);
    (verifyPassword as ReturnType<typeof vi.fn>).mockResolvedValue(true);
    (signToken as ReturnType<typeof vi.fn>).mockResolvedValue('mock-jwt-token');
    (createAuthCookie as ReturnType<typeof vi.fn>).mockReturnValue('lflow_token=mock-jwt-token; HttpOnly');

    const req = createMockRequest({ username: 'admin', password: 'password123' });
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.user).toBeDefined();
    expect(data.user.username).toBe('admin');
    expect(data.user.roles).toHaveLength(1);
  });
});
