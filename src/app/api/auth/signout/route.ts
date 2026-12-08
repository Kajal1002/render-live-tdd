import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth/session-server';
import { SESSION_COOKIE_NAME, verifySessionTokenEdge } from '@/lib/auth/session-edge';
import { revokeDbSession } from '@/lib/db/auth-db';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const payload = await verifySessionTokenEdge(token);
    if (payload?.sid) {
      revokeDbSession(payload.sid);
    }
  } catch {
    // Always clear cookie even if DB revocation fails
  }
  const res = NextResponse.json({ ok: true });
  return clearSessionCookie(res);
}
