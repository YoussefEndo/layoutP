// ──────────────────────────────────────────────────────────
// LayoutFlow — Next.js Middleware
// Route protection via JWT cookie validation
// ──────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/jwt';

// Routes that don't require authentication
const PUBLIC_ROUTES = [
  '/login',
  '/api/auth/login',
  '/_next/static',
  '/_next/image',
  '/favicon.ico',
];

const AUTH_COOKIE = 'lflow_token';

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Allow static files
  if (
    pathname.includes('.') &&
    !pathname.startsWith('/api') &&
    !pathname.startsWith('/_next')
  ) {
    return NextResponse.next();
  }

  // Check for auth cookie
  const token = request.cookies.get(AUTH_COOKIE)?.value;

  if (!token) {
    // Redirect to login with return URL
    const loginUrl = new URL('/login', request.url);
    // Only pass relative paths to prevent open redirect
    if (pathname.startsWith('/') && !pathname.startsWith('//')) {
      loginUrl.searchParams.set('from', pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  // Verify the JWT signature — prevents forged cookies
  const payload = await verifyToken(token);

  if (!payload?.sub) {
    // Token is invalid or expired — clear it and redirect
    const loginUrl = new URL('/login', request.url);
    // Only pass relative paths to prevent open redirect
    if (pathname.startsWith('/') && !pathname.startsWith('//')) {
      loginUrl.searchParams.set('from', pathname);
    }
    const response = NextResponse.redirect(loginUrl);
    response.cookies.set(AUTH_COOKIE, '', { maxAge: 0, path: '/' });
    return response;
  }

  // Attach verified user info to the request header for downstream use
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', payload.sub);
  requestHeaders.set('x-user-email', (payload.email as string) || '');

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    // Match all routes except static files and some internal paths
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
