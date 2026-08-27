// ──────────────────────────────────────────────────────────
// LayoutFlow — RBAC (Role-Based Access Control) utilities
// ──────────────────────────────────────────────────────────

export interface Permission {
  id: number;
  name: string;
  resource: string;
  action: string;
}

export interface Role {
  id: number;
  name: string;
  description?: string | null;
}

export interface User {
  id: number;
  email: string;
  username: string;
  displayName: string;
  isActive: boolean;
  roles: Role[];
  permissions: Permission[];
}

/**
 * Check if a user has a specific permission.
 * Permission format: "resource.action" (e.g. "layouts.create", "users.read")
 */
export function hasPermission(user: User | null, permissionString: string): boolean {
  if (!user || !user.permissions || user.permissions.length === 0) {
    return false;
  }

  const parts = permissionString.split('.');
  const resource = parts[0];
  const action = parts.slice(1).join('.');
  if (!resource || !action) return false;

  return user.permissions.some(
    (p) =>
      (p.resource === resource || p.resource === '*') &&
      (p.action === action || p.action === 'manage' || p.action === '*')
  );
}

/**
 * Check if a user has a specific role.
 */
export function hasRole(user: User | null, roleName: string): boolean {
  if (!user || !user.roles) return false;
  return user.roles.some(
    (r) => r.name === roleName || r.name === roleName.toLowerCase()
  );
}

/**
 * Get all unique resources a user has access to.
 */
export function getUserResources(user: User | null): string[] {
  if (!user || !user.permissions) return [];
  return [...new Set(user.permissions.map((p) => p.resource))];
}

/**
 * Middleware-style permission check for API routes.
 * Returns an error response if the user lacks the permission, otherwise null.
 *
 * Usage in API routes:
 *   const authError = requirePermission(user, "layouts.create");
 *   if (authError) return authError;
 */
export function requirePermission(
  user: User | null,
  permissionString: string
): Response | null {
  if (!user) {
    return Response.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }

  if (!hasPermission(user, permissionString)) {
    return Response.json(
      { error: 'Insufficient permissions' },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Middleware-style role check for API routes.
 */
export function requireRole(
  user: User | null,
  roleName: string
): Response | null {
  if (!user) {
    return Response.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }

  if (!hasRole(user, roleName)) {
    return Response.json(
      {
        error: `Requires role: ${roleName}`,
      },
      { status: 403 }
    );
  }

  return null;
}
