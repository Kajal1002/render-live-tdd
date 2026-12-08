import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { findOrCreateGoogleUser } from '@/lib/db/auth-db';
import { attachSessionCookie } from '@/lib/auth/session-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const origin = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', origin));
  }

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const storedState = req.cookies.get('oauth_google_state')?.value;
  const oauthError = req.nextUrl.searchParams.get('error');

  if (oauthError || !code || !state || !storedState) {
    return NextResponse.redirect(new URL('/login?error=google_auth_failed', origin));
  }

  const stateBuf = Buffer.from(state);
  const storedBuf = Buffer.from(storedState);
  if (stateBuf.length !== storedBuf.length || !crypto.timingSafeEqual(stateBuf, storedBuf)) {
    return NextResponse.redirect(new URL('/login?error=google_state_mismatch', origin));
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/login?error=google_token_exchange_failed', origin));
    }

    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token;
    if (!accessToken) {
      return NextResponse.redirect(new URL('/login?error=google_token_missing', origin));
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) {
      return NextResponse.redirect(new URL('/login?error=google_profile_failed', origin));
    }

    const profile = await profileRes.json();
    if (!profile?.sub || !profile?.email || profile.email_verified === false) {
      return NextResponse.redirect(new URL('/login?error=google_unverified_email', origin));
    }

    const user = findOrCreateGoogleUser({
      googleId: String(profile.sub),
      email: String(profile.email).toLowerCase(),
      fullName: String(profile.name || profile.email.split('@')[0]),
      avatarUrl: profile.picture || null,
    });

    const res = NextResponse.redirect(new URL('/', origin));
    res.cookies.delete('oauth_google_state');
    return await attachSessionCookie(res, user, req);
  } catch (err) {
    console.error('[AUTH google callback] Error:', err);
    return NextResponse.redirect(new URL('/login?error=google_auth_failed', origin));
  }
}
