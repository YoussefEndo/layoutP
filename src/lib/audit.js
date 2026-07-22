// ──────────────────────────────────────────────────────────
// LayoutFlow — Audit Log utility
// Logs user actions for security and compliance tracking
// ──────────────────────────────────────────────────────────

import { prisma } from "./prisma";

/**
 * Log an action to the audit trail.
 *
 * @param {Object} options
 * @param {number}  options.userId      - ID of the user performing the action
 * @param {string}  options.userName    - Display name of the user (denormalized)
 * @param {string}  options.action      - Action type (e.g. "login", "user.created", "layout.updated")
 * @param {string}  options.resource    - Resource type (e.g. "auth", "user", "layout", "role")
 * @param {string}  [options.resourceId] - ID of the affected resource
 * @param {Object}  [options.details]   - Additional context data (will be JSON-stringified)
 * @param {string}  [options.ipAddress] - Client IP address
 */
export async function auditLog({
  userId,
  userName,
  action,
  resource,
  resourceId,
  details,
  ipAddress,
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        userName: userName || "System",
        action,
        resource,
        resourceId: resourceId ? String(resourceId) : null,
        details: details ? JSON.stringify(details) : null,
        ipAddress: ipAddress || null,
      },
    });
  } catch (error) {
    // Audit logging should never break the main flow
    console.error("Failed to create audit log:", error);
  }
}

/**
 * Extract client IP from a request object.
 */
export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || request.headers.get("cf-connecting-ip") || null;
}
