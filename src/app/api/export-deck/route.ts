import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import crypto from 'crypto';
import pptxgen from 'pptxgenjs';
import jsPDF from 'jspdf';
import puppeteer from 'puppeteer-core';
import { FullTDDReport } from '@/lib/types';

export const maxDuration = 120; // 2 minutes max execution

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
  for (const path of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ path)) {
      return path;
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      format = 'pptx',
      scope = 'current',
      currentIndex = 0,
      customStart = 1,
      customEnd = 10,
      targetIndices: requestedIndices,
      report,
    } = body;

    const chromePath = getBrowserExecutablePath();
    if (!chromePath) {
      return NextResponse.json(
        { error: 'Chrome / Edge browser not found on host machine for high-res export.' },
        { status: 500 }
      );
    }

    // Register report in cache for headless browser to load
    const exportId = crypto.randomUUID();
    const globalCache = (global as any).__exportPayloadCache || new Map<string, any>();
    (global as any).__exportPayloadCache = globalCache;
    globalCache.set(exportId, { report });

    let targetIndices: number[] = [];
    if (Array.isArray(requestedIndices) && requestedIndices.length > 0) {
      targetIndices = requestedIndices;
    } else if (scope === 'current') {
      targetIndices = [typeof currentIndex === 'number' ? currentIndex : 0];
    } else if (scope === 'custom') {
      const s = Math.max(0, (customStart || 1) - 1);
      const e = Math.max(s, (customEnd || 10) - 1);
      for (let i = s; i <= e; i++) targetIndices.push(i);
    } else {
      // Fallback: will be populated once browser loads and gets total count
      targetIndices = [typeof currentIndex === 'number' ? currentIndex : 0];
    }

    // Launch headless Chromium
    const browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--window-size=905,1280',
        '--hide-scrollbars',
      ],
    });

    const page = await browser.newPage();
    // 2x deviceScaleFactor yields 1810x2560 crisp print quality
    await page.setViewport({ width: 905, height: 1280, deviceScaleFactor: 2 });

    const hostUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const firstIdx = targetIndices[0];

    // Direct zero-latency report injection: Guarantees exact report is loaded on the very first React render
    await page.evaluateOnNewDocument((rep) => {
      (window as any).__INITIAL_REPORT__ = rep;
    }, report);

    const reqCookie = req.headers.get('cookie');
    if (reqCookie) {
      await page.setExtraHTTPHeaders({ cookie: reqCookie });
    }

    await page.goto(`${hostUrl}/export-render?exportId=${exportId}&slide=${firstIdx}`, {
      waitUntil: 'domcontentloaded',
      timeout: 20000,
    });

    await page.addStyleTag({
      content: `
        nextjs-portal,
        #__next-build-watcher,
        [data-nextjs-dialog-overlay],
        [data-nextjs-toast],
        div[class*="nextjs"] {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
        }
      `,
    });

    // Wait for the render element to exist
    await page.waitForSelector('#export-slide-node', { timeout: 15000 });

    if (scope === 'all') {
      const total = await page.evaluate(() => ((window as any).__getTotalSlides ? (window as any).__getTotalSlides() : 1));
      targetIndices = Array.from({ length: total }, (_, i) => i);
    } else if (scope === 'summary') {
      const total = await page.evaluate(() => ((window as any).__getTotalSlides ? (window as any).__getTotalSlides() : 1));
      targetIndices = Array.from({ length: Math.min(8, total) }, (_, i) => i);
    }

    const captured: Array<{ buffer: Buffer; pageNum: number; title: string }> = [];

    for (let i = 0; i < targetIndices.length; i++) {
      const slideIdx = targetIndices[i];
      const pageNum = slideIdx + 1;

      // Update slide via exposed window function
      await page.evaluate((idx) => {
        if ((window as any).__setSlide) {
          (window as any).__setSlide(idx);
        }
      }, slideIdx);

      // Wait for all images, leaflet maps, and React settling
      await page.evaluate(async () => {
        if ((window as any).__isSlideReady) {
          await (window as any).__isSlideReady();
        }
      });

      const slideTitle = await page.evaluate(
        (idx) => ((window as any).__getSlideTitle ? (window as any).__getSlideTitle(idx) : `Slide ${idx + 1}`),
        slideIdx
      );

      const slideNode = await page.$('#export-slide-node');
      if (slideNode) {
        const screenshot = await slideNode.screenshot({
          type: 'jpeg',
          quality: 92,
        });

        captured.push({
          buffer: Buffer.from(screenshot),
          pageNum,
          title: slideTitle,
        });
      }
    }

    await browser.close();
    globalCache.delete(exportId);

    // Build PPTX or PDF
    const projectNameSafe = (report?.metadata?.projectName || 'TDD_Report').replace(/[^a-zA-Z0-9]/g, '_');
    const scopeSuffix =
      scope === 'current'
        ? `_Slide_${targetIndices[0] + 1}`
        : scope === 'summary'
        ? '_Executive_Summary'
        : scope === 'custom'
        ? `_Slides_${customStart}_to_${customEnd}`
        : '_Full_Deck';

    if (format === 'pptx') {
      const pptx = new pptxgen();
      pptx.defineLayout({
        name: 'A4_VVA_PORTRAIT',
        width: 8.27,
        height: 11.69,
      });
      pptx.layout = 'A4_VVA_PORTRAIT';
      pptx.author = 'VVA Design Studio';
      pptx.company = 'VVA Design Studio';
      pptx.title = 'Technical Due Diligence Report';

      for (const item of captured) {
        const slide = pptx.addSlide();
        slide.addImage({
          data: 'data:image/jpeg;base64,' + item.buffer.toString('base64'),
          x: 0,
          y: 0,
          w: 8.27,
          h: 11.69,
        });
      }

      const pptxBuffer = (await pptx.write({ outputType: 'nodebuffer' })) as Buffer;
      const filename = `${projectNameSafe}${scopeSuffix}_A4.pptx`;

      return new NextResponse(new Uint8Array(pptxBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Length': pptxBuffer.length.toString(),
        },
      });
    } else {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      for (let i = 0; i < captured.length; i++) {
        if (i > 0) pdf.addPage('a4', 'portrait');
        const base64 = captured[i].buffer.toString('base64');
        pdf.addImage('data:image/jpeg;base64,' + base64, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      }

      const pdfArrayBuffer = pdf.output('arraybuffer');
      const filename = `${projectNameSafe}${scopeSuffix}_A4.pdf`;

      return new NextResponse(new Uint8Array(pdfArrayBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Length': pdfArrayBuffer.byteLength.toString(),
        },
      });
    }
  } catch (err: any) {
    console.error('API Export Deck Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to generate presentation export' },
      { status: 500 }
    );
  }
}
