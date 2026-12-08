import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, validatePasswordStrength } from '@/lib/auth/password';
import { consumePasswordResetToken } from '@/lib/db/auth-db';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = typeof body?.token === 'string' ? body.token.trim() : '';
    const newPassword = body?.password;

    if (!token || token.length < 32) {
      return NextResponse.json({ error: 'Invalid or missing password reset token.' }, { status: 400 });
    }

    const pwdError = validatePasswordStrength(newPassword);
    if (pwdError) {
      return NextResponse.json({ error: pwdError }, { status: 400 });
    }

    const updated = consumePasswordResetToken(token, hashPassword(newPassword));
    if (!updated) {
      return NextResponse.json(
        { error: 'This password reset link is invalid or has expired.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'Password updated successfully. You can now sign in with your new password.',
    });
  } catch (err) {
    console.error('[AUTH reset-password] Error:', err);
    return NextResponse.json({ error: 'Unable to reset password.' }, { status: 500 });
  }
}
