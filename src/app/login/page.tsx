import React, { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE_NAME, verifySessionTokenEdge } from '@/lib/auth/session-edge';
import { AuthScreen } from '@/components/auth/AuthScreen';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionTokenEdge(token);

  if (session) {
    redirect('/');
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-100" />}>
      <AuthScreen />
    </Suspense>
  );
}
