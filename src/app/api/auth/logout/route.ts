// ──────────────────────────────────────────────────────────
// POST /api/auth/logout
// Clears the JWT authentication cookie
// ──────────────────────────────────────────────────────────

import { clearAuthCookie } from '@/lib/auth';
import { getCurrentUser } from '@/lib/auth';
import { auditLog, getClientIp } from '@/lib/audit';

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);
    if (user) {
      auditLog({
        userId: user.id,
        userName: user.displayName,
        action: 'logout',
        resource: 'auth',
        ipAddress: getClientIp(request),
      });
    }
  } catch {
    // Non-critical: audit should not break logout
  }

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': clearAuthCookie(),
    },
  });
}
