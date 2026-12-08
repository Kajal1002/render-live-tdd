import { NextRequest, NextResponse } from 'next/server';
import {
  hashPassword,
  normalizeAndValidateEmail,
  validatePasswordStrength,
} from '@/lib/auth/password';
import { createCredentialsUser, findUserByEmail } from '@/lib/db/auth-db';
import { attachSessionCookie } from '@/lib/auth/session-server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeAndValidateEmail(body?.email);
    const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const password = body?.password;

    if (!email) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!fullName || fullName.length < 2 || fullName.length > 100) {
      return NextResponse.json(
        { error: 'Please enter your full name (2 to 100 characters).' },
        { status: 400 }
      );
    }
    const pwdError = validatePasswordStrength(password);
    if (pwdError) {
      return NextResponse.json({ error: pwdError }, { status: 400 });
    }

    const existing = findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const user = createCredentialsUser({ email, fullName, passwordHash });

    const res = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
        },
      },
      { status: 201 }
    );
    return await attachSessionCookie(res, user, req);
  } catch (err) {
    console.error('[AUTH signup] Error:', err);
    return NextResponse.json({ error: 'Unable to create account. Please try again.' }, { status: 500 });
  }
}
