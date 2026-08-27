// ──────────────────────────────────────────────────────────
// LayoutFlow — Audit Log utility
// Logs user actions for security and compliance tracking
// ──────────────────────────────────────────────────────────

import { prisma } from './prisma';

interface AuditLogOptions {
  userId?: number | null;
  userName?: string;
  action: string;
  resource: string;
  resourceId?: string | number | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}

/**
 * Log an action to the audit trail.
 */
export async function auditLog({
  userId,
  userName,
  action,
  resource,
  resourceId,
  details,
  ipAddress,
}: AuditLogOptions): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        userName: userName || 'System',
        action,
        resource,
        resourceId: resourceId ? String(resourceId) : null,
        details: details ? JSON.stringify(details) : null,
        ipAddress: ipAddress || null,
      },
    });
  } catch (error) {
    // Audit logging should never break the main flow
    console.error('Failed to create audit log:', error);
  }
}

/**
 * Extract client IP from a request object.
 */
export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || request.headers.get('cf-connecting-ip') || null;
}
