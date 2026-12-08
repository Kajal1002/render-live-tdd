import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

import { WAYBACK_YEAR_RELEASES } from '@/lib/wayback-constants';

function deg2TileFloat(latDeg: number, lonDeg: number, zoom: number) {
  const latRad = (latDeg * Math.PI) / 180;
  const n = Math.pow(2, zoom);
  const xFloat = ((lonDeg + 180) / 360) * n;
  const yFloat = ((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * n;
  return {
    x: Math.floor(xFloat),
    y: Math.floor(yFloat),
    fx: xFloat - Math.floor(xFloat),
    fy: yFloat - Math.floor(yFloat),
  };
}

async function fetchSingleReleaseTile(url: string, retries = 3): Promise<Buffer | null> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6500);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const ab = await res.arrayBuffer();
        if (ab.byteLength > 400) {
          return Buffer.from(ab);
        }
      }
    } catch {
      // retry same release URL
    }
    if (attempt < retries - 1) {
      await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
    }
  }
  return null;
}

/**
 * Harmonizes radiometric color differences (orbital satellite swath seams) across a stitched tile grid
 * so that all tiles match the color cast, luminance, and contrast of the central property tile,
 * and feathers any residual seam along tile boundaries.
 */
function harmonizeMosaicColors(
  rawBuf: Buffer,
  width: number,
  height: number,
  cols: number,
  rows: number,
  refCol: number,
  refRow: number
): Buffer {
  const out = Buffer.from(rawBuf);
  const tileW = 256;
  const tileH = 256;

  // Compute mean and std for each tile (r, c) per RGB channel
  const stats = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mean: [0, 0, 0],
      std: [1, 1, 1],
    }))
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sum = [0, 0, 0];
      const sumSq = [0, 0, 0];
      let count = 0;
      const x0 = c * tileW;
      const y0 = r * tileH;
      for (let y = y0; y < y0 + tileH; y += 2) {
        for (let x = x0; x < x0 + tileW; x += 2) {
          const idx = (y * width + x) * 3;
          const R = out[idx];
          const G = out[idx + 1];
          const B = out[idx + 2];
          sum[0] += R;
          sum[1] += G;
          sum[2] += B;
          sumSq[0] += R * R;
          sumSq[1] += G * G;
          sumSq[2] += B * B;
          count++;
        }
      }
      if (count > 0) {
        for (let ch = 0; ch < 3; ch++) {
          const m = sum[ch] / count;
          const v = Math.max(1, sumSq[ch] / count - m * m);
          stats[r][c].mean[ch] = m;
          stats[r][c].std[ch] = Math.sqrt(v);
        }
      }
    }
  }

  const anchor = stats[refRow]?.[refCol] || stats[1]?.[3] || stats[0][0];

  // Adjust any tile whose color/luminance diverges from the central property swath
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === refRow && c === refCol) continue;
      const st = stats[r][c];
      const diffR = Math.abs(st.mean[0] - anchor.mean[0]);
      const diffG = Math.abs(st.mean[1] - anchor.mean[1]);
      const diffB = Math.abs(st.mean[2] - anchor.mean[2]);
      // Check color ratio divergence (e.g. pinkish/brownish swath vs green swath)
      const rgDiff = Math.abs(
        st.mean[0] / Math.max(1, st.mean[1]) - anchor.mean[0] / Math.max(1, anchor.mean[1])
      );

      if (diffR > 5 || diffG > 5 || diffB > 5 || rgDiff > 0.03) {
        // Strength of color transfer (88% toward anchor swath statistics)
        const blend = 0.88;
        const targetMean = [
          st.mean[0] * (1 - blend) + anchor.mean[0] * blend,
          st.mean[1] * (1 - blend) + anchor.mean[1] * blend,
          st.mean[2] * (1 - blend) + anchor.mean[2] * blend,
        ];
        const targetStd = [
          st.std[0] * (1 - blend * 0.75) + anchor.std[0] * (blend * 0.75),
          st.std[1] * (1 - blend * 0.75) + anchor.std[1] * (blend * 0.75),
          st.std[2] * (1 - blend * 0.75) + anchor.std[2] * (blend * 0.75),
        ];

        const x0 = c * tileW;
        const y0 = r * tileH;
        for (let y = y0; y < y0 + tileH; y++) {
          for (let x = x0; x < x0 + tileW; x++) {
            const idx = (y * width + x) * 3;
            for (let ch = 0; ch < 3; ch++) {
              const val = out[idx + ch];
              const mapped =
                ((val - st.mean[ch]) / Math.max(4, st.std[ch])) * targetStd[ch] +
                targetMean[ch];
              out[idx + ch] = Math.max(0, Math.min(255, Math.round(mapped)));
            }
          }
        }
      }
    }
  }

  // Smooth vertical seams at x = c * 256 (for c = 1 .. cols-1) across a ±24px feather window
  const featherRadius = 24;
  for (let c = 1; c < cols; c++) {
    const seamX = c * tileW;
    for (let y = 0; y < height; y++) {
      // Measure 4-pixel average on left and right of seam
      const leftRgb = [0, 0, 0];
      const rightRgb = [0, 0, 0];
      for (let k = 1; k <= 4; k++) {
        const lIdx = (y * width + (seamX - k)) * 3;
        const rIdx = (y * width + (seamX + k - 1)) * 3;
        for (let ch = 0; ch < 3; ch++) {
          leftRgb[ch] += out[lIdx + ch] / 4;
          rightRgb[ch] += out[rIdx + ch] / 4;
        }
      }
      const delta = [
        rightRgb[0] - leftRgb[0],
        rightRgb[1] - leftRgb[1],
        rightRgb[2] - leftRgb[2],
      ];
      for (let dx = -featherRadius; dx < featherRadius; dx++) {
        const px = seamX + dx;
        if (px < 0 || px >= width) continue;
        const idx = (y * width + px) * 3;
        const weight = (1 - Math.abs(dx) / featherRadius) * 0.5;
        const sign = dx < 0 ? 1 : -1;
        for (let ch = 0; ch < 3; ch++) {
          out[idx + ch] = Math.max(
            0,
            Math.min(255, Math.round(out[idx + ch] + sign * delta[ch] * weight))
          );
        }
      }
    }
  }

  // Smooth horizontal seams at y = r * 256 (for r = 1 .. rows-1) across a ±24px feather window
  for (let r = 1; r < rows; r++) {
    const seamY = r * tileH;
    for (let x = 0; x < width; x++) {
      const topRgb = [0, 0, 0];
      const botRgb = [0, 0, 0];
      for (let k = 1; k <= 4; k++) {
        const tIdx = ((seamY - k) * width + x) * 3;
        const bIdx = ((seamY + k - 1) * width + x) * 3;
        for (let ch = 0; ch < 3; ch++) {
          topRgb[ch] += out[tIdx + ch] / 4;
          botRgb[ch] += out[bIdx + ch] / 4;
        }
      }
      const delta = [
        botRgb[0] - topRgb[0],
        botRgb[1] - topRgb[1],
        botRgb[2] - topRgb[2],
      ];
      for (let dy = -featherRadius; dy < featherRadius; dy++) {
        const py = seamY + dy;
        if (py < 0 || py >= height) continue;
        const idx = (py * width + x) * 3;
        const weight = (1 - Math.abs(dy) / featherRadius) * 0.5;
        const sign = dy < 0 ? 1 : -1;
        for (let ch = 0; ch < 3; ch++) {
          out[idx + ch] = Math.max(
            0,
            Math.min(255, Math.round(out[idx + ch] + sign * delta[ch] * weight))
          );
        }
      }
    }
  }

  return out;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get('lat') || '28.6369');
  const lng = parseFloat(searchParams.get('lng') || '77.3712');
  const year = parseInt(searchParams.get('year') || '2023', 10);
  const zoom = parseInt(searchParams.get('zoom') || '15', 10);
  const releaseNumParam = searchParams.get('releaseNum');

  const cacheDir = path.join(process.cwd(), 'public', 'sample-media', 'cache');
  if (!fs.existsSync(cacheDir)) {
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
    } catch {
      // ignore
    }
  }

  // Determine the exact release M number for Esri Wayback at this (lat, lng, year)
  let m = releaseNumParam && releaseNumParam !== '0' ? releaseNumParam : null;
  if (!m) {
    const wbCacheFile = path.join(
      cacheDir,
      `wayback_releases_${lat.toFixed(3)}_${lng.toFixed(3)}_${zoom}.json`
    );
    if (fs.existsSync(wbCacheFile)) {
      try {
        const wbReleases: any[] = JSON.parse(fs.readFileSync(wbCacheFile, 'utf-8'));
        if (Array.isArray(wbReleases) && wbReleases.length > 0) {
          const exact = wbReleases.find((r) => Number(r.year) === year && r.releaseNum);
          const closest =
            exact ||
            wbReleases.reduce((prev, curr) =>
              Math.abs(Number(curr.year) - year) < Math.abs(Number(prev.year) - year) ? curr : prev
            );
          if (closest && closest.releaseNum) {
            m = String(closest.releaseNum);
          }
        }
      } catch {
        // fallback below
      }
    }

    if (!m) {
      try {
        const { getWaybackItemsWithLocalChanges } = await import('@esri/wayback-core');
        const items = await getWaybackItemsWithLocalChanges(
          { longitude: lng, latitude: lat },
          zoom,
          { onlyUseSizeToFilterDuplicates: true }
        );
        if (Array.isArray(items) && items.length > 0) {
          const withYear = items.map((it: any) => ({
            releaseNum: it.releaseNum,
            yr: new Date(it.releaseDatetime).getFullYear(),
          }));
          const closest = withYear.reduce((prev, curr) =>
            Math.abs(curr.yr - year) < Math.abs(prev.yr - year) ? curr : prev
          );
          if (closest?.releaseNum) {
            m = String(closest.releaseNum);
          }
        }
      } catch {
        // fallback below
      }
    }

    if (!m) {
      const releaseInfo = WAYBACK_YEAR_RELEASES[year] || WAYBACK_YEAR_RELEASES[2014];
      m = releaseInfo ? releaseInfo.m : '5232';
    }
  }

  // Version v4 cache key preserves exact zoom (no map changes) with pure single-release tiles + color harmonization
  const cacheKey = `sat_v4_${lat.toFixed(4)}_${lng.toFixed(4)}_rel${m}_yr${year}_z${zoom}.jpg`;
  const cachedFilePath = path.join(cacheDir, cacheKey);

  if (fs.existsSync(cachedFilePath)) {
    try {
      const cachedBuffer = fs.readFileSync(cachedFilePath);
      return new NextResponse(cachedBuffer, {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=3600, must-revalidate',
          'Access-Control-Allow-Origin': '*',
        },
      });
    } catch {
      // continue to generate
    }
  }

  // Keep exact requested zoom so map layout and framing remain 100% unchanged
  const stitchZoom = zoom;
  const { x: cx, y: cy } = deg2TileFloat(lat, lng, stitchZoom);

  const cols = 6;
  const rows = 3;
  const refCol = 3;
  const refRow = 1;

  const tilePromises: Promise<{ col: number; row: number; buffer: Buffer } | null>[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = cx - refCol + c;
      const y = cy - refRow + r;

      // Strictly fetch from the SAME release M so no mismatched fallback tile is ever mixed in
      const primaryUrl = `https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/${m}/${stitchZoom}/${y}/${x}`;

      tilePromises.push(
        fetchSingleReleaseTile(primaryUrl, 3).then((buf) =>
          buf ? { col: c, row: r, buffer: buf } : null
        )
      );
    }
  }

  try {
    const tiles = (await Promise.all(tilePromises)).filter(
      (t): t is { col: number; row: number; buffer: Buffer } => t !== null && !!t.buffer
    );

    if (tiles.length > 0) {
      const compositeArray = tiles.map((t) => ({
        input: t.buffer,
        left: t.col * 256,
        top: t.row * 256,
      }));

      const fullWidth = cols * 256;
      const fullHeight = rows * 256;

      // Render raw 3-channel RGB buffer first
      const rawStitched = await sharp({
        create: {
          width: fullWidth,
          height: fullHeight,
          channels: 3,
          background: { r: 35, g: 42, b: 38 },
        },
      })
        .composite(compositeArray)
        .removeAlpha()
        .raw()
        .toBuffer();

      // Harmonize color differences across orbital swaths & feather tile seams
      const harmonizedRaw = harmonizeMosaicColors(
        rawStitched,
        fullWidth,
        fullHeight,
        cols,
        rows,
        refCol,
        refRow
      );

      const stitchedBuffer = await sharp(harmonizedRaw, {
        raw: {
          width: fullWidth,
          height: fullHeight,
          channels: 3,
        },
      })
        .jpeg({ quality: 90, progressive: true })
        .toBuffer();

      try {
        fs.writeFileSync(cachedFilePath, stitchedBuffer);
      } catch (err) {
        console.warn('Could not write cache file:', err);
      }

      return new NextResponse(stitchedBuffer, {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=604800, immutable',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
  } catch (err) {
    console.error('Error stitching satellite mosaic:', err);
  }

  // Fallback only if entire release failed
  try {
    const { x, y } = deg2TileFloat(lat, lng, zoom);
    const fallbackUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${y}/${x}`;
    const fbRes = await fetch(fallbackUrl);
    if (fbRes.ok) {
      const ab = await fbRes.arrayBuffer();
      return new NextResponse(Buffer.from(ab), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }
  } catch {
    // ignore
  }

  return NextResponse.redirect(new URL('/sample-media/image9.png', req.url));
}
