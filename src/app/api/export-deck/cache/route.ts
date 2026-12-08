import { NextRequest, NextResponse } from 'next/server';

// Server-side in-memory cache for export payloads
const globalCache = (global as any).__exportPayloadCache || new Map<string, any>();
(global as any).__exportPayloadCache = globalCache;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id || !globalCache.has(id)) {
    return NextResponse.json({ error: 'Payload not found' }, { status: 404 });
  }
  return NextResponse.json(globalCache.get(id));
}
