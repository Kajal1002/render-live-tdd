import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionTokenEdge } from '@/lib/auth/session-edge';

const PUBLIC_PAGE_PATHS = new Set(['/login', '/reset-password']);

function isPublicStaticAsset(pathname: string): boolean {
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/sample-media/') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.png' ||
    pathname === '/vva-favicon.png' ||
    pathname === '/vva-logo.png'
  ) {
    return true;
  }
  return /\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff2?|ttf)$/i.test(pathname);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isPublicStaticAsset(pathname) || pathname.startsWith('/api/auth/')) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionTokenEdge(token);

  if (PUBLIC_PAGE_PATHS.has(pathname)) {
    if (session && pathname === '/login') {
      return NextResponse.redirect(new URL('/', req.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    const loginUrl = new URL('/login', req.url);
    if (pathname !== '/') {
      loginUrl.searchParams.set('next', pathname);
    }
    const res = NextResponse.redirect(loginUrl);
    if (token) {
      res.cookies.delete(SESSION_COOKIE_NAME);
    }
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
