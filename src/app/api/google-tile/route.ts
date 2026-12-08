import { NextRequest, NextResponse } from 'next/server';

// In-memory LRU cache to serve repeated tile requests in sub-millisecond time
const tileMemoryCache = new Map<string, { buffer: Buffer; contentType: string }>();
const MAX_CACHE_ITEMS = 500;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const x = searchParams.get('x');
  const y = searchParams.get('y');
  const z = searchParams.get('z');
  const lyrs = searchParams.get('lyrs') || 'y';

  if (!x || !y || !z) {
    return new NextResponse('Missing tile coordinates x, y, z', { status: 400 });
  }

  const cacheKey = `${lyrs}-${z}-${x}-${y}`;
  if (tileMemoryCache.has(cacheKey)) {
    const cached = tileMemoryCache.get(cacheKey)!;
    return new NextResponse(new Uint8Array(cached.buffer), {
      headers: {
        'Content-Type': cached.contentType,
        'Cache-Control': 'public, max-age=604800, immutable',
        'Access-Control-Allow-Origin': '*',
        'X-Tile-Cache': 'HIT',
      },
    });
  }

  // Use round-robin Google tile server subdomain (mt0, mt1, mt2, mt3)
  const subdomain = `mt${(Math.abs(parseInt(x, 10) + parseInt(y, 10)) % 4)}`;
  const tileUrl = `https://${subdomain}.google.com/vt/lyrs=${lyrs}&x=${x}&y=${y}&z=${z}`;

  try {
    const res = await fetch(tileUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
      // Fast timeout
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      return new NextResponse(`Tile upstream error: ${res.status}`, { status: res.status });
    }

    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Cache management
    if (tileMemoryCache.size >= MAX_CACHE_ITEMS) {
      const firstKey = tileMemoryCache.keys().next().value;
      if (firstKey) tileMemoryCache.delete(firstKey);
    }
    tileMemoryCache.set(cacheKey, { buffer, contentType });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=604800, immutable',
        'Access-Control-Allow-Origin': '*',
        'X-Tile-Cache': 'MISS',
      },
    });
  } catch (err: any) {
    return new NextResponse(`Tile fetch failed: ${err.message}`, { status: 502 });
  }
}
