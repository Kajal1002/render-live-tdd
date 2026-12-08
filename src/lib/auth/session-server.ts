import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionTokenEdge,
} from './session-edge';
import { AuthUser, createDbSession, findUserById, isDbSessionValid } from '../db/auth-db';

export async function attachSessionCookie(
  res: NextResponse,
  user: AuthUser,
  req: NextRequest
): Promise<NextResponse> {
  const expiresAtMs = Date.now() + SESSION_TTL_SECONDS * 1000;
  const sid = createDbSession({
    userId: user.id,
    expiresAtMs,
    userAgent: req.headers.get('user-agent'),
    ipAddress: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
  });

  const token = await signSessionToken({
    sid,
    uid: user.id,
    email: user.email,
    name: user.fullName,
    exp: expiresAtMs,
  });

  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });

  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}

export async function getRequestSessionUser(req: NextRequest): Promise<{
  user: AuthUser;
  sid: string;
} | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionTokenEdge(token);
  if (!payload) return null;
  if (!isDbSessionValid(payload.sid)) return null;
  const user = findUserById(payload.uid);
  if (!user) return null;
  return { user, sid: payload.sid };
}
