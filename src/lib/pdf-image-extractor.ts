import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { createRequire } from 'module';
import type { ExtractedImageInfo } from './ai-extraction-types';

let cachedCanvasModule: any = null;

function getCanvasModule(): any {
  if (cachedCanvasModule) return cachedCanvasModule;
  try {
    const pkgPath = path.join(process.cwd(), 'node_modules', 'pdf-parse', 'package.json');
    if (fs.existsSync(pkgPath)) {
      const req = createRequire(pkgPath);
      const canvas = req('@napi-rs/canvas');
      if (canvas && typeof canvas.createCanvas === 'function') {
        cachedCanvasModule = canvas;
        initCanvasGlobals(canvas);
        return canvas;
      }
    }
  } catch {}
  try {
    const req = createRequire(path.join(process.cwd(), 'package.json'));
    const canvas = req('@napi-rs/canvas');
    if (canvas && typeof canvas.createCanvas === 'function') {
      cachedCanvasModule = canvas;
      initCanvasGlobals(canvas);
      return canvas;
    }
  } catch {}
  return null;
}

function initCanvasGlobals(canvasPkg: any): void {
  if (!canvasPkg) return;
  if (!(globalThis as any).DOMMatrix && canvasPkg.DOMMatrix) {
    (globalThis as any).DOMMatrix = canvasPkg.DOMMatrix;
  }
  if (!(globalThis as any).ImageData && canvasPkg.ImageData) {
    (globalThis as any).ImageData = canvasPkg.ImageData;
  }
  if (!(globalThis as any).Path2D && canvasPkg.Path2D) {
    (globalThis as any).Path2D = canvasPkg.Path2D;
  }
}

// Canvas globals are initialized lazily on-demand inside getCanvasModule()


const OBS_UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'observation-photos');

function ensureUploadDir(): void {
  if (!fs.existsSync(OBS_UPLOAD_DIR)) {
    fs.mkdirSync(OBS_UPLOAD_DIR, { recursive: true });
  }
}

export interface CropBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Computes the exact bounding box of the architectural drawing/plan on a page.
 * Isolates the CAD drawing and all its vector color fills while strictly excluding
 * outer page headers, document metadata, slide titles, footers, and confidentiality notices.
 */
async function computeDrawingCropBox(page: any, existingOps?: any): Promise<CropBox> {
  const scale = 2.0;
  const viewport = page.getViewport({ scale });
  const pageH = page.getViewport({ scale: 1.0 }).height;

  try {
    const ops = existingOps || (typeof page.getOperatorList === 'function' ? await page.getOperatorList() : null);
    const tc = typeof page.getTextContent === 'function' ? await page.getTextContent() : null;

    const imgBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];
    if (ops && ops.fnArray && ops.argsArray) {
      for (let j = 0; j < ops.fnArray.length; j++) {
        const fn = ops.fnArray[j];
        if (fn === 85 || fn === 82 || fn === 86) {
          for (let k = j - 1; k >= Math.max(0, j - 6); k--) {
            if (ops.fnArray[k] === 12) {
              const tr = ops.argsArray[k];
              const w = Math.abs(tr[0]);
              const h = Math.abs(tr[3]);
              if (w >= 70 && h >= 70) {
                imgBoxes.push({ x: tr[4], y: tr[5], w, h });
              }
              break;
            }
          }
        }
      }
    }

    if (imgBoxes.length > 0) {
      const minX = Math.min(...imgBoxes.map((b) => b.x));
      const maxX = Math.max(...imgBoxes.map((b) => b.x + b.w));
      const minY = Math.min(...imgBoxes.map((b) => b.y));
      const maxY = Math.max(...imgBoxes.map((b) => b.y + b.h));

      const left = Math.max(0, Math.floor(minX * scale));
      const top = Math.max(0, Math.floor((pageH - maxY) * scale));
      const right = Math.min(viewport.width, Math.ceil(maxX * scale));
      let bottom = Math.min(viewport.height, Math.floor((pageH - minY) * scale));

      // Guard against capturing text below the drawing (e.g. "5th Basement Level", "Measured Carpet Area", etc.)
      if (tc && tc.items) {
        let textBelowTop = viewport.height;
        for (const it of tc.items) {
          if (!it.str || !it.str.trim()) continue;
          const itY = it.transform ? it.transform[5] : 0;
          const itFontSize = it.transform ? Math.abs(it.transform[0]) : 12;
          if (itY <= minY + 20 && itY >= pageH * 0.05) {
            const textTopCanv = (pageH - (itY + itFontSize)) * scale;
            if (textTopCanv < textBelowTop) {
              textBelowTop = textTopCanv;
            }
          }
        }
        if (textBelowTop < bottom) {
          bottom = Math.floor(textBelowTop - 12);
        } else {
          bottom = Math.max(top + 50, bottom - 12);
        }
      } else {
        bottom = Math.max(top + 50, bottom - 12);
      }

      return {
        left,
        top,
        width: Math.max(50, right - left),
        height: Math.max(50, bottom - top),
      };
    }
  } catch (err) {
    console.warn('[ImageExtraction] Failed to compute drawing crop box, using safe margins:', err);
  }

  // Safe fallback for vector-only drawings: exclude header banner (top 14%) and footer banner (bottom 8%)
  const top = Math.floor(viewport.height * 0.14);
  const bottom = Math.floor(viewport.height * 0.92);
  return { left: 0, top, width: viewport.width, height: bottom - top };
}

/**
 * Render the full-color page using native canvas and crop ONLY the CAD drawing itself.
 * Essential for architectural CAD floor plans, area diagrams, and layout drawings
 * where colored zoning (carpet area, corridors, toilets, lift lobbies) is drawn with vector operators
 * on top of monochrome CAD base bitmaps. Excludes all source report headers, titles, and footers.
 */
async function renderColorPage(
  page: any,
  pageNumber: number,
  cleanDocId: string,
  drawingCropBox?: CropBox | null
): Promise<ExtractedImageInfo | null> {
  const canvasMod = getCanvasModule();
  if (!canvasMod || typeof page.render !== 'function' || typeof page.getViewport !== 'function') {
    return null;
  }
  try {
    ensureUploadDir();
    const scale = 2.0;
    const viewport = page.getViewport({ scale });
    const canvas = canvasMod.createCanvas(Math.floor(viewport.width), Math.floor(viewport.height));
    const context = canvas.getContext('2d');

    // Protect against native binding argument mismatches (e.g. unexpected Path/String types)
    const origClip = context.clip.bind(context);
    context.clip = function (...args: any[]) {
      try {
        return origClip(...args);
      } catch {
        try {
          return origClip();
        } catch {
          return;
        }
      }
    };

    const origFill = context.fill.bind(context);
    context.fill = function (...args: any[]) {
      try {
        return origFill(...args);
      } catch {
        try {
          return origFill();
        } catch {
          return;
        }
      }
    };

    const origStroke = context.stroke.bind(context);
    context.stroke = function (...args: any[]) {
      try {
        return origStroke(...args);
      } catch {
        try {
          return origStroke();
        } catch {
          return;
        }
      }
    };

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;

    const rawBuf = canvas.toBuffer('image/png');
    if (!rawBuf || rawBuf.length === 0) return null;

    // Crop ONLY the actual CAD drawing / layout to strictly exclude
    // report headers, chapter titles, duplicate slide text, and confidentiality footers
    const crop = drawingCropBox || (await computeDrawingCropBox(page));
    let finalBuf: Buffer;
    try {
      const meta = await sharp(rawBuf).metadata();
      const maxW = meta.width || Math.floor(viewport.width);
      const maxH = meta.height || Math.floor(viewport.height);
      const cLeft = Math.max(0, Math.min(maxW - 10, Math.floor(crop.left)));
      const cTop = Math.max(0, Math.min(maxH - 10, Math.floor(crop.top)));
      const cWidth = Math.max(10, Math.min(maxW - cLeft, Math.floor(crop.width)));
      const cHeight = Math.max(10, Math.min(maxH - cTop, Math.floor(crop.height)));

      const extractedBuf = await sharp(rawBuf)
        .extract({ left: cLeft, top: cTop, width: cWidth, height: cHeight })
        .png()
        .toBuffer();

      try {
        finalBuf = await sharp(extractedBuf).trim().png().toBuffer();
      } catch {
        finalBuf = extractedBuf;
      }
    } catch (err) {
      console.warn(`[ImageExtraction] Crop failed for page ${pageNumber}, falling back to trim:`, err);
      try {
        finalBuf = await sharp(rawBuf).trim().png().toBuffer();
      } catch {
        finalBuf = rawBuf;
      }
    }

    const fileName = `${cleanDocId}_p${pageNumber}_color_drawing.png`;
    const diskPath = path.join(OBS_UPLOAD_DIR, fileName);
    fs.writeFileSync(diskPath, finalBuf);

    // Also overwrite any existing monochrome raster img1 for this page so cached/active browser views immediately update to color
    try {
      const fallbackRasterPath = path.join(OBS_UPLOAD_DIR, `${cleanDocId}_p${pageNumber}_img1.png`);
      if (fs.existsSync(fallbackRasterPath)) {
        fs.writeFileSync(fallbackRasterPath, finalBuf);
      }
    } catch {}

    const meta = await sharp(finalBuf).metadata();

    return {
      id: `img-p${pageNumber}-drawing`,
      url: `/uploads/observation-photos/${fileName}`,
      width: meta.width || Math.floor(viewport.width),
      height: meta.height || Math.floor(viewport.height),
    };
  } catch (err) {
    console.warn(`[ImageExtraction] Failed to render color page ${pageNumber}:`, err);
    return null;
  }
}

/**
 * Extracts embedded image objects or renders full-color architectural drawings from a PDF page
 * and persists them to public storage.
 * Returns public relative URLs accessible via Next.js static asset serving.
 */
export async function extractImagesFromPdfPage(
  page: any,
  pageNumber: number,
  docIdentifier: string,
  pageText?: string
): Promise<ExtractedImageInfo[]> {
  const extractedImages: ExtractedImageInfo[] = [];
  if (!page || typeof page.getOperatorList !== 'function') {
    return extractedImages;
  }

  try {
    ensureUploadDir();
    const cleanDocId = (docIdentifier || 'doc')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .toLowerCase();

    const effectiveText = (pageText || '').trim();

    // Text-only analysis chapters (such as Area Details / Carpet Area Analysis) must NOT be converted to images!
    const isTextAnalysisPage =
      /(?:Carpet\s*Area\s*Analysis\s*:|Area\s*Details\b)/i.test(effectiveText) &&
      !/Carpet\s*Area\s*Diagram/i.test(effectiveText);
    if (isTextAnalysisPage) {
      return [];
    }

    const isPlanOrDrawing =
      /(?:Floor\s*(?:Plan|Layout)|Parking\s*(?:Allotment\s*)?Layout\s*Plan|Carpet\s*Area\s*Diagram|BUA\s*Diagram|Sanction(?:ed)?\s*Plan|Site\s*Plan|Key\s*Plan|Location\s*Plan|Fa[çc]ade\s*Elevation|Elevation\s*(?:Plan|Details)?|Architectural\s*Drawing|Engineering\s*Drawing|Layout\s*Plan|Master\s*(?:Layout|Plan)|Zoning\s*Plan|Demarcation\s*Plan|Single\s*Line\s*Diagram|\bSLD\b|Electrical\s*Layout|Reflected\s*Ceiling\s*Plan|\bRCP\b|Building\s*Section|Section\s+[A-Z]-[A-Z]|Dwg\s*(?:No|Title)?|Scale\s*[:=]\s*1\s*:)/i.test(
        effectiveText
      ) && !/EXECUTIVE\s+SUMMARY|TABLE\s+OF\s+CONTENTS|DISCLAIMER/i.test(effectiveText);

    const ops = await page.getOperatorList();
    if (!ops || !ops.fnArray || !ops.argsArray) {
      if (isPlanOrDrawing) {
        const fallback = await renderColorPage(page, pageNumber, cleanDocId);
        if (fallback) return [fallback];
      }
      return extractedImages;
    }

    const fns = ops.fnArray;
    const args = ops.argsArray;
    const imageOpCount = fns.filter((fn: number) => fn === 85 || fn === 82 || fn === 86).length;

    // Architectural CAD floor plans, area diagrams, and parking layouts:
    // If it's a dedicated drawing page (1 drawing raster or 0-2 images), render the full-color page canvas
    // cropped strictly to the CAD drawing itself, preserving all vector colors while omitting outer headers/footers.
    if (isPlanOrDrawing && imageOpCount <= 2) {
      const cropBox = await computeDrawingCropBox(page, ops);
      const renderedDrawing = await renderColorPage(page, pageNumber, cleanDocId, cropBox);
      if (renderedDrawing) {
        return [renderedDrawing];
      }
    }

    // Extract individual embedded image objects (photos, site observations)
    for (let i = 0; i < fns.length; i++) {
      const fn = fns[i];
      // Check paintImageXObject (typically 85 or 82 in pdfjs-dist)
      if (fn === 85 || fn === 82 || fn === 86 || (page.pdfjsLib && page.pdfjsLib.OPS && fn === page.pdfjsLib.OPS.paintImageXObject)) {
        const imgName = args[i] && args[i][0] ? args[i][0] : null;
        if (!imgName || typeof imgName !== 'string') continue;

        let obj: any = null;
        if (page.objs && typeof page.objs.get === 'function') {
          if (page.objs.has && page.objs.has(imgName)) {
            obj = page.objs.get(imgName);
          } else {
            obj = await Promise.race([
              new Promise((resolve) => {
                try {
                  page.objs.get(imgName, (res: any) => resolve(res));
                } catch {
                  resolve(null);
                }
              }),
              new Promise((resolve) => setTimeout(() => resolve(null), 600)),
            ]);
          }
        }

        if (obj && obj.data && obj.width >= 60 && obj.height >= 60) {
          const channels =
            obj.data.length === obj.width * obj.height * 4
              ? 4
              : obj.data.length === obj.width * obj.height * 3
              ? 3
              : 1;

          const fileName = `${cleanDocId}_p${pageNumber}_img${extractedImages.length + 1}.png`;
          const diskPath = path.join(OBS_UPLOAD_DIR, fileName);

          if (!fs.existsSync(diskPath)) {
            try {
              await sharp(Buffer.from(obj.data), {
                raw: {
                  width: obj.width,
                  height: obj.height,
                  channels: channels as any,
                },
              })
                .png()
                .toFile(diskPath);
            } catch (err) {
              console.warn(`[ImageExtraction] Failed to encode ${fileName}:`, err);
              continue;
            }
          }

          extractedImages.push({
            id: `img-p${pageNumber}-${extractedImages.length + 1}`,
            url: `/uploads/observation-photos/${fileName}`,
            width: obj.width,
            height: obj.height,
          });
        }
      }
    }

    // Monochrome Check: If 1 or 2 images were extracted and any is a sizable drawing bitmap (>= 400x400)
    // with no color (< 5 color pixels), check if rendering full-color canvas restores vector color
    if (extractedImages.length >= 1 && extractedImages.length <= 2) {
      try {
        const firstImg = extractedImages[0];
        const diskPath = path.join(process.cwd(), 'public', firstImg.url.replace(/^\//, ''));
        if (fs.existsSync(diskPath)) {
          const { data, info } = await sharp(diskPath).raw().toBuffer({ resolveWithObject: true });
          if (info.width >= 400 && info.height >= 400) {
            let colorCount = 0;
            const step = Math.max(1, Math.floor((info.width * info.height) / 4000));
            for (let p = 0; p < data.length; p += info.channels * step) {
              const r = data[p], g = data[p + 1], b = data[p + 2];
              if (Math.max(r, g, b) - Math.min(r, g, b) > 30) colorCount++;
            }
            if (colorCount < 5) {
              const cropBox = await computeDrawingCropBox(page, ops);
              const rendered = await renderColorPage(page, pageNumber, cleanDocId, cropBox);
              if (rendered) {
                // Overwrite the monochrome raster on disk so existing cached references immediately show color
                try {
                  const renderedDiskPath = path.join(OBS_UPLOAD_DIR, `${cleanDocId}_p${pageNumber}_color_drawing.png`);
                  if (fs.existsSync(renderedDiskPath) && fs.existsSync(diskPath)) {
                    fs.copyFileSync(renderedDiskPath, diskPath);
                  }
                } catch {}
                return [rendered];
              }
            }
          }
        }
      } catch {}
    }

    // Fallback: If 0 images were extracted but the page is an architectural drawing/plan, render full page canvas
    if (extractedImages.length === 0 && isPlanOrDrawing) {
      const cropBox = await computeDrawingCropBox(page, ops);
      const rendered = await renderColorPage(page, pageNumber, cleanDocId, cropBox);
      if (rendered) {
        return [rendered];
      }
    }
  } catch (err) {
    console.warn(`[ImageExtraction] Error extracting images on page ${pageNumber}:`, err);
  }

  return extractedImages;
}
