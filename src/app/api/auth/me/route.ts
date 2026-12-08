import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, getRequestSessionUser } from '@/lib/auth/session-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getRequestSessionUser(req);
  if (!session) {
    const res = NextResponse.json({ authenticated: false }, { status: 401 });
    return clearSessionCookie(res);
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      avatarUrl: session.user.avatarUrl,
      authProvider: session.user.authProvider,
    },
  });
}
