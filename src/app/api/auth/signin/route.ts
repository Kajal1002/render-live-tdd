import { NextRequest, NextResponse } from 'next/server';
import { normalizeAndValidateEmail, verifyPassword } from '@/lib/auth/password';
import { findUserByEmail } from '@/lib/db/auth-db';
import { attachSessionCookie } from '@/lib/auth/session-server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeAndValidateEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        { error: 'This account uses Google Sign-In. Please click "Continue with Google" or reset your password.' },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
      },
    });
    return await attachSessionCookie(res, user, req);
  } catch (err) {
    console.error('[AUTH signin] Error:', err);
    return NextResponse.json({ error: 'Unable to sign in. Please try again.' }, { status: 500 });
  }
}
