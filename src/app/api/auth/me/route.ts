// ──────────────────────────────────────────────────────────
// GET /api/auth/me
// Returns the current authenticated user from the JWT cookie
// ──────────────────────────────────────────────────────────

import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }

    return Response.json({ user }, { status: 200 });
  } catch (error) {
    console.error('Auth me error:', error);
    return Response.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
