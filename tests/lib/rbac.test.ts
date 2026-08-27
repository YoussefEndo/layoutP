import { describe, it, expect } from 'vitest';
import {
  hasPermission,
  hasRole,
  getUserResources,
  requirePermission,
  requireRole,
} from '@/lib/rbac';
import type { User } from '@/lib/rbac';

function createMockUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    email: 'test@example.com',
    username: 'testuser',
    displayName: 'Test User',
    isActive: true,
    roles: [],
    permissions: [],
    ...overrides,
  };
}

describe('hasPermission', () => {
  it('returns true when user has the exact permission', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'create', resource: 'layouts', action: 'create' }],
    });
    expect(hasPermission(user, 'layouts.create')).toBe(true);
  });

  it('returns false when user lacks the permission', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'read', resource: 'layouts', action: 'read' }],
    });
    expect(hasPermission(user, 'layouts.create')).toBe(false);
  });

  it('returns false for null user', () => {
    expect(hasPermission(null, 'layouts.create')).toBe(false);
  });

  it('returns false for user with empty permissions', () => {
    expect(hasPermission(createMockUser(), 'layouts.create')).toBe(false);
  });

  it('handles wildcard resource', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'manage', resource: '*', action: 'manage' }],
    });
    expect(hasPermission(user, 'layouts.create')).toBe(true);
  });

  it('handles wildcard action', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'manage', resource: 'layouts', action: '*' }],
    });
    expect(hasPermission(user, 'layouts.create')).toBe(true);
  });

  it('handles manage action', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'manage', resource: 'layouts', action: 'manage' }],
    });
    expect(hasPermission(user, 'layouts.create')).toBe(true);
    expect(hasPermission(user, 'layouts.delete')).toBe(true);
  });

  it('returns false for invalid permission string', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'create', resource: 'layouts', action: 'create' }],
    });
    expect(hasPermission(user, 'invalid')).toBe(false);
    expect(hasPermission(user, '')).toBe(false);
  });
});

describe('hasRole', () => {
  it('returns true when user has the role', () => {
    const user = createMockUser({
      roles: [{ id: 1, name: 'admin' }],
    });
    expect(hasRole(user, 'admin')).toBe(true);
  });

  it('returns false when user lacks the role', () => {
    const user = createMockUser({
      roles: [{ id: 1, name: 'user' }],
    });
    expect(hasRole(user, 'admin')).toBe(false);
  });

  it('returns false for null user', () => {
    expect(hasRole(null, 'admin')).toBe(false);
  });

  it('exact match required (no case-insensitive)', () => {
    const user = createMockUser({
      roles: [{ id: 1, name: 'Admin' }],
    });
    // hasRole does r.name === roleName || r.name === roleName.toLowerCase()
    // 'Admin' !== 'admin' and 'Admin' !== 'admin' => false
    expect(hasRole(user, 'Admin')).toBe(true);
    expect(hasRole(user, 'admin')).toBe(false);
  });
});

describe('getUserResources', () => {
  it('returns unique resources', () => {
    const user = createMockUser({
      permissions: [
        { id: 1, name: 'read', resource: 'layouts', action: 'read' },
        { id: 2, name: 'create', resource: 'layouts', action: 'create' },
        { id: 3, name: 'read', resource: 'users', action: 'read' },
      ],
    });
    expect(getUserResources(user)).toEqual(['layouts', 'users']);
  });

  it('returns empty array for null user', () => {
    expect(getUserResources(null)).toEqual([]);
  });

  it('returns empty array for user with no permissions', () => {
    expect(getUserResources(createMockUser())).toEqual([]);
  });
});

describe('requirePermission', () => {
  it('returns null when user has permission', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'create', resource: 'layouts', action: 'create' }],
    });
    expect(requirePermission(user, 'layouts.create')).toBeNull();
  });

  it('returns 401 when user is null', () => {
    const response = requirePermission(null, 'layouts.create');
    expect(response).not.toBeNull();
    expect(response!.status).toBe(401);
  });

  it('returns 403 when user lacks permission', () => {
    const user = createMockUser({
      permissions: [{ id: 1, name: 'read', resource: 'layouts', action: 'read' }],
    });
    const response = requirePermission(user, 'layouts.create');
    expect(response).not.toBeNull();
    expect(response!.status).toBe(403);
  });
});

describe('requireRole', () => {
  it('returns null when user has role', () => {
    const user = createMockUser({
      roles: [{ id: 1, name: 'admin' }],
    });
    expect(requireRole(user, 'admin')).toBeNull();
  });

  it('returns 401 when user is null', () => {
    const response = requireRole(null, 'admin');
    expect(response).not.toBeNull();
    expect(response!.status).toBe(401);
  });

  it('returns 403 when user lacks role', () => {
    const user = createMockUser({
      roles: [{ id: 1, name: 'user' }],
    });
    const response = requireRole(user, 'admin');
    expect(response).not.toBeNull();
    expect(response!.status).toBe(403);
  });
});
