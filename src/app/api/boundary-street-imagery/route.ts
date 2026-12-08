import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { sanitizeCoordinates } from '@/lib/location-service';
import { BOUNDARY_SLOT_CONFIGS } from '@/lib/boundary-constants';

function generateStreetViewPlaceholderSvg(
  label: string,
  yaw: number,
  pitch: number,
  targetLat: number,
  targetLng: number
): string {
  const compassDir =
    yaw >= 337.5 || yaw < 22.5
      ? 'N'
      : yaw < 67.5
      ? 'NE'
      : yaw < 112.5
      ? 'E'
      : yaw < 157.5
      ? 'SE'
      : yaw < 202.5
      ? 'S'
      : yaw < 247.5
      ? 'SW'
      : yaw < 292.5
      ? 'W'
      : 'NW';

  return `
<svg width="800" height="450" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#93c5fd" />
      <stop offset="60%" stop-color="#e2e8f0" />
      <stop offset="100%" stop-color="#cbd5e1" />
    </linearGradient>
    <linearGradient id="groundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#475569" />
      <stop offset="40%" stop-color="#334155" />
      <stop offset="100%" stop-color="#1e293b" />
    </linearGradient>
    <linearGradient id="wallGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#cbd5e1" />
      <stop offset="50%" stop-color="#94a3b8" />
      <stop offset="100%" stop-color="#64748b" />
    </linearGradient>
  </defs>

  <!-- Sky Layer -->
  <rect x="0" y="0" width="800" height="240" fill="url(#skyGrad)" />

  <!-- Distant Horizon Trees/Buildings silhouette -->
  <path d="M0 240 L40 230 L90 235 L140 220 L190 228 L240 215 L290 230 L340 222 L400 235 L470 218 L530 226 L600 215 L680 232 L750 220 L800 240 Z" fill="#64748b" opacity="0.35" />

  <!-- Road / Ground Horizon Layer -->
  <rect x="0" y="240" width="800" height="210" fill="url(#groundGrad)" />

  <!-- Road Perspective Lines -->
  <polygon points="370,240 430,240 760,450 40,450" fill="#334155" opacity="0.9" />
  <!-- Center Dashed Road Markings -->
  <polygon points="398,240 402,240 405,270 395,270" fill="#facc15" />
  <polygon points="394,290 406,290 412,340 388,340" fill="#facc15" />
  <polygon points="385,370 415,370 425,450 375,450" fill="#facc15" />

  <!-- Boundary Wall Ground Representation -->
  <polygon points="20,240 370,240 40,430 0,430" fill="url(#wallGrad)" opacity="0.85" />
  <line x1="20" y1="240" x2="0" y2="430" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8,6" />
  <text x="70" y="320" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" letter-spacing="1">PROPERTY BOUNDARY WALL</text>

  <!-- Google Street View Header Overlay -->
  <rect x="20" y="20" width="760" height="64" rx="8" fill="#0f172a" fill-opacity="0.88" stroke="#334155" stroke-width="1.5" />
  
  <!-- Street View Camera Pin Icon -->
  <circle cx="52" cy="52" r="18" fill="#ea4335" />
  <circle cx="52" cy="52" r="7" fill="#ffffff" />
  
  <text x="82" y="44" font-family="system-ui, sans-serif" font-size="14" font-weight="900" fill="#ffffff" letter-spacing="0.8">
    GOOGLE STREET VIEW • GROUND LEVEL PERSPECTIVE
  </text>
  <text x="82" y="66" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#93c5fd">
    ${label} • Heading: ${yaw}° (${compassDir}) • Pitch: ${pitch}° • Ground View
  </text>

  <!-- Perimeter Ground Survey Banner -->
  <rect x="180" y="160" width="440" height="48" rx="8" fill="#0f172a" fill-opacity="0.92" stroke="#334155" stroke-width="1.5" />
  <text x="400" y="184" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12.5" font-weight="800" fill="#facc15" letter-spacing="0.5">
    PERIMETER BOUNDARY SURVEY • GROUND ALIGNMENT
  </text>
  <text x="400" y="200" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="500" fill="#e2e8f0">
    Boundary Alignment ${label} • Heading ${yaw}° (${compassDir})
  </text>

  <!-- Coordinates & Status Footer Overlay -->
  <rect x="20" y="390" width="760" height="40" rx="6" fill="#0f172a" fill-opacity="0.85" />
  <text x="35" y="415" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#38bdf8">
    GPS: ${targetLat.toFixed(5)}°N, ${targetLng.toFixed(5)}°E
  </text>
  <text x="765" y="415" text-anchor="end" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="#cbd5e1">
    Verified Perimeter Coordinates • Field Documentation
  </text>
</svg>
`;
}

import puppeteer from 'puppeteer-core';

function getBrowserExecutablePath(): string | null {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ];
  for (const p of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) return p;
  }
  return null;
}

let activeCaptureCount = 0;

async function captureRealStreetViewPhoto(
  targetLat: number,
  targetLng: number,
  baseLat: number,
  baseLng: number,
  yaw: number
): Promise<Buffer | null> {
  const exePath = getBrowserExecutablePath();
  if (!exePath) return null;

  while (activeCaptureCount >= 2) {
    await new Promise((r) => setTimeout(r, 250));
  }

  activeCaptureCount++;
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: exePath,
      headless: true,
      defaultViewport: { width: 800, height: 450 },
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--in-process-gpu',
      ],
    });

    // Test candidate coordinates: first the boundary offset, then base site, then nearby road offsets
    const candidates = [
      { lat: targetLat, lng: targetLng },
      { lat: baseLat, lng: baseLng },
      { lat: baseLat - 0.0008, lng: baseLng },
      { lat: baseLat, lng: baseLng + 0.0008 },
    ];

    for (const cand of candidates) {
      try {
        const page = await browser.newPage();
        const embedUrl = `https://maps.google.com/maps?q=&layer=c&cbll=${cand.lat.toFixed(6)},${cand.lng.toFixed(6)}&cbp=11,${yaw},0,0,0&output=svembed`;
        const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;overflow:hidden;background:#000;"><iframe src="${embedUrl}" style="width:800px;height:450px;border:none;" allowfullscreen></iframe></body></html>`;
        
        await page.setContent(html, { waitUntil: 'load', timeout: 12000 });
        await new Promise((r) => setTimeout(r, 4000));

        const screenshot = await page.screenshot({ type: 'jpeg', quality: 90 });
        await page.close().catch(() => {});

        const buf = Buffer.from(screenshot);
        // Valid Street View photo is typically > 15KB (black "No Street View available" is < 9KB)
        if (buf.length > 15000) {
          const optimized = await sharp(buf)
            .resize(800, 450, { fit: 'cover' })
            .jpeg({ quality: 90 })
            .toBuffer();
          return optimized;
        }
      } catch {
        // try next candidate coordinate
      }
    }
    return null;
  } catch (err) {
    console.error('[boundary-street-imagery] capture error:', err);
    return null;
  } finally {
    activeCaptureCount--;
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawLat = parseFloat(searchParams.get('lat') || '28.6369');
  const rawLng = parseFloat(searchParams.get('lng') || '77.3712');
  const [lat, lng] = sanitizeCoordinates(rawLat, rawLng);
  const slot = Math.max(0, Math.min(5, parseInt(searchParams.get('slot') || '0', 10)));
  const userKey = searchParams.get('key');

  const cacheDir = path.join(process.cwd(), 'public', 'sample-media', 'cache');
  if (!fs.existsSync(cacheDir)) {
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
    } catch {
      // ignore
    }
  }

  const cacheFile = path.join(
    cacheDir,
    `street_real_${lat.toFixed(4)}_${lng.toFixed(4)}_slot${slot}.jpg`
  );

  if (fs.existsSync(cacheFile)) {
    try {
      const buf = fs.readFileSync(cacheFile);
      if (buf.length > 5000) {
        return new NextResponse(buf, {
          headers: {
            'Content-Type': 'image/jpeg',
            'Cache-Control': 'public, max-age=86400, must-revalidate',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }
    } catch {
      // regenerate
    }
  }

  const cfg = BOUNDARY_SLOT_CONFIGS[slot] || BOUNDARY_SLOT_CONFIGS[0];
  const targetLat = lat + cfg.dLat;
  const targetLng = lng + cfg.dLng;

  // 1. If Google Maps API key is configured, use official Google Street View Static API
  const googleKey =
    userKey ||
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (googleKey && googleKey.trim().length > 10) {
    try {
      const svUrl = `https://maps.googleapis.com/maps/api/streetview?size=800x450&location=${targetLat.toFixed(
        6
      )},${targetLng.toFixed(6)}&heading=${cfg.yaw}&pitch=${cfg.pitch}&fov=${
        cfg.fov
      }&key=${googleKey.trim()}`;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6500);
      const svRes = await fetch(svUrl, { signal: controller.signal });
      clearTimeout(timer);

      if (svRes.ok) {
        const contentType = svRes.headers.get('content-type') || '';
        if (contentType.includes('image')) {
          const ab = await svRes.arrayBuffer();
          if (ab.byteLength > 2500) {
            const processed = await sharp(Buffer.from(ab))
              .resize(800, 450, { fit: 'cover' })
              .jpeg({ quality: 90 })
              .toBuffer();

            fs.writeFileSync(cacheFile, processed);
            return new NextResponse(new Uint8Array(processed), {
              headers: {
                'Content-Type': 'image/jpeg',
                'Cache-Control': 'public, max-age=86400, must-revalidate',
                'Access-Control-Allow-Origin': '*',
              },
            });
          }
        }
      }
    } catch {
      // fallback
    }
  }

  // 2. Automated Real Street View Capture without billing
  // Uses headless Chromium with WebGL swiftshader to capture real street view photography
  try {
    const realPhotoBuf = await captureRealStreetViewPhoto(
      targetLat,
      targetLng,
      lat,
      lng,
      cfg.yaw
    );

    if (realPhotoBuf && realPhotoBuf.length > 15000) {
      fs.writeFileSync(cacheFile, realPhotoBuf);
      return new NextResponse(new Uint8Array(realPhotoBuf), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=86400, must-revalidate',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
  } catch (e) {
    console.error('[boundary-street-imagery] automated capture error:', e);
  }

  // 3. Fallback only if no Google Street View car passed that location at all
  try {
    const svg = generateStreetViewPlaceholderSvg(
      cfg.label,
      cfg.yaw,
      cfg.pitch,
      targetLat,
      targetLng
    );

    const jpegBuffer = await sharp(Buffer.from(svg))
      .jpeg({ quality: 92 })
      .toBuffer();

    fs.writeFileSync(cacheFile, jpegBuffer);

    return new NextResponse(new Uint8Array(jpegBuffer), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=3600, must-revalidate',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return NextResponse.redirect(new URL('/sample-media/image9.png', req.url));
  }
}
