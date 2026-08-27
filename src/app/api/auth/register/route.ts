// ──────────────────────────────────────────────────────────
// POST /api/auth/register
// Creates a new user account (admin-only feature typically,
// but exposed for initial setup). Requires admin permission.
// ──────────────────────────────────────────────────────────

import { prisma } from '@/lib/prisma';
import { hashPassword, signToken, createAuthCookie, getCurrentUser } from '@/lib/auth';
import { requirePermission } from '@/lib/rbac';
import { validateEmail, validatePassword, validateDisplayName, validateUsername } from '@/lib/validations';

export async function POST(request: Request): Promise<Response> {
  try {
    // Require authentication + admin permission to create users
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, 'users.create');
    if (authError) return authError;

    const { email, password, displayName, username } = await request.json() as {
      email?: string;
      password?: string;
      displayName?: string;
      username?: string;
    };

    // Validate inputs
    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
      return Response.json({ error: emailResult.error }, { status: 400 });
    }

    const pwdResult = validatePassword(password);
    if (!pwdResult.valid) {
      return Response.json({ error: pwdResult.error }, { status: 400 });
    }

    const nameResult = validateDisplayName(displayName || username);
    if (!nameResult.valid) {
      return Response.json({ error: nameResult.error }, { status: 400 });
    }

    const usernameResult = validateUsername(username || emailResult.value!.split('@')[0]);
    if (!usernameResult.valid) {
      return Response.json({ error: usernameResult.error }, { status: 400 });
    }

    // Check for existing user
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailResult.value! },
          { username: usernameResult.value! },
        ],
      },
    });

    if (existing) {
      const field = existing.email === emailResult.value! ? 'email' : 'username';
      return Response.json(
        { error: `A user with this ${field} already exists` },
        { status: 409 }
      );
    }

    // Create user
    const passwordHash = await hashPassword(pwdResult.value!);
    const newUser = await prisma.user.create({
      data: {
        email: emailResult.value!,
        username: usernameResult.value!,
        displayName: nameResult.value!,
        passwordHash,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        createdAt: true,
      },
    });

    return Response.json(
      { user: newUser, message: 'User created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return Response.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
