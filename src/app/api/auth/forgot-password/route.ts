import { NextRequest, NextResponse } from 'next/server';
import { normalizeAndValidateEmail } from '@/lib/auth/password';
import { createPasswordResetToken, findUserByEmail } from '@/lib/db/auth-db';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeAndValidateEmail(body?.email);

    if (!email) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const user = findUserByEmail(email);
    if (user) {
      const rawToken = createPasswordResetToken(user.id);
      const origin = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
      const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`;

      let emailSent = false;
      if (process.env.RESEND_API_KEY && process.env.SMTP_FROM) {
        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.SMTP_FROM,
            to: [user.email],
            subject: 'Reset your Build-Audit TDD password',
            html: `<p>Click the link below to reset your password (expires in 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
          }),
        }).catch((err) => {
          console.error('[AUTH] Email send failed:', err);
          return null;
        });
        emailSent = Boolean(mailRes?.ok);
      }

      if (!emailSent) {
        console.info(`[AUTH] Password reset link for ${user.email}: ${resetUrl}`);
        if (process.env.NODE_ENV !== 'production') {
          return NextResponse.json({
            ok: true,
            message:
              'Email provider (RESEND_API_KEY / SMTP_FROM) is not configured in .env.local. Use the development reset link below:',
            devResetUrl: resetUrl,
          });
        }
      }
    }

    // Always return generic response in production so account existence is never leaked
    return NextResponse.json({
      ok: true,
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (err) {
    console.error('[AUTH forgot-password] Error:', err);
    return NextResponse.json({ error: 'Unable to process request.' }, { status: 500 });
  }
}
