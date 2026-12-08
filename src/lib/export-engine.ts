import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { SlideItem } from '@/components/slides/SlideRenderer';
import { FullTDDReport } from '@/lib/types';

export type ExportFormat = 'pptx' | 'pdf';
export type ExportScope = 'current' | 'summary' | 'all' | 'custom';

export interface ExportProgress {
  current: number;
  total: number;
  percent: number;
  stage: string;
  slideTitle?: string;
}

export interface CapturedSlide {
  imgData: string;
  pageNum: number;
  title: string;
}

/**
 * Standard A4 Portrait Dimensions
 * Physical: 210mm x 297mm
 * Inches: 8.2677 x 11.6929
 * Canvas CSS: 905px x 1280px (~1.414 aspect ratio)
 */
export const A4_WIDTH_INCHES = 8.27;
export const A4_HEIGHT_INCHES = 11.69;
export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;

// Global singleton color cache and canvas helper to maximize conversion speed
let sharedColorCanvas: HTMLCanvasElement | null = null;
let sharedCtx: CanvasRenderingContext2D | null = null;
const globalColorCache = new Map<string, string>();

function getSharedColorCtx() {
  if (typeof document === 'undefined') return null;
  if (!sharedColorCanvas) {
    sharedColorCanvas = document.createElement('canvas');
    sharedColorCanvas.width = 1;
    sharedColorCanvas.height = 1;
    sharedCtx = sharedColorCanvas.getContext('2d', { willReadFrequently: true });
  }
  return sharedCtx;
}

/**
 * Captures a single rendered slide DOM element to a high-DPI JPEG data URL.
 * Optimized for speed and visual fidelity.
 */
export async function captureSlideElement(
  element: HTMLElement,
  scale = 1.25
): Promise<string> {
  // Ensure fonts are loaded before capture
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue if font check fails
    }
  }

  const ctx = getSharedColorCtx();

  const convertColor = (val: any): any => {
    if (!val || typeof val !== 'string') return val;
    if (!val.includes('lab(') && !val.includes('oklch(') && !val.includes('oklab(')) return val;
    if (globalColorCache.has(val)) return globalColorCache.get(val);

    if (!ctx) return val;
    try {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = val;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      const rgba = `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${d[3] / 255})`;
      globalColorCache.set(val, rgba);
      return rgba;
    } catch {
      return val;
    }
  };

  const wrapComputedStyle = (cs: CSSStyleDeclaration) => {
    return new Proxy(cs, {
      get(target, prop: string | symbol) {
        const val = Reflect.get(target, prop);
        if (typeof val === 'function') {
          const bound = val.bind(target);
          if (prop === 'getPropertyValue') {
            return function (name: string) {
              const res = bound(name);
              return convertColor(res);
            };
          }
          return bound;
        }
        if (typeof val === 'string' && (val.includes('lab(') || val.includes('oklch(') || val.includes('oklab('))) {
          return convertColor(val);
        }
        return val;
      },
    });
  };

  // Temporarily patch window.getComputedStyle to intercept modern lab/oklch colors
  const origWindowGetComputedStyle = window.getComputedStyle.bind(window);
  window.getComputedStyle = function (el: Element, pseudo?: string | null): CSSStyleDeclaration {
    const cs = origWindowGetComputedStyle(el, pseudo);
    return wrapComputedStyle(cs);
  };

  try {
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: '#ffffff',
      width: 905,
      height: 1280,
      windowWidth: 905,
      windowHeight: 1280,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc: Document) => {
        const win = clonedDoc.defaultView;
        if (win) {
          const origClonedGetComputedStyle = win.getComputedStyle.bind(win);
          win.getComputedStyle = function (el: Element, pseudo?: string | null): CSSStyleDeclaration {
            const cs = origClonedGetComputedStyle(el, pseudo);
            return wrapComputedStyle(cs);
          };
        }
      },
      ignoreElements: (el) => {
        return el.classList?.contains('no-export') || false;
      },
    });

    return canvas.toDataURL('image/jpeg', 0.90);
  } finally {
    window.getComputedStyle = origWindowGetComputedStyle;
  }
}

/**
 * Generates an authentic A4 Portrait PowerPoint (.pptx) file where every slide
 * contains the pixel-perfect rendered visual of the corresponding web slide.
 */
export async function generatePPTXFromCapturedSlides(
  slides: CapturedSlide[],
  filename: string,
  onProgress?: (msg: string) => void
): Promise<void> {
  if (onProgress) onProgress('Compiling A4 Portrait PowerPoint (.pptx) file...');

  const pptxgenModule = await import('pptxgenjs');
  const pptxgen = (pptxgenModule.default || pptxgenModule) as any;
  const pptx = new pptxgen();
  pptx.defineLayout({
    name: 'A4_VVA_PORTRAIT',
    width: A4_WIDTH_INCHES,
    height: A4_HEIGHT_INCHES,
  });
  pptx.layout = 'A4_VVA_PORTRAIT';
  pptx.author = 'VVA Design Studio';
  pptx.company = 'VVA Design Studio';
  pptx.title = 'Technical Due Diligence Report';

  for (let i = 0; i < slides.length; i++) {
    const s = slides[i];
    const slide = pptx.addSlide();
    slide.addImage({
      data: s.imgData,
      x: 0,
      y: 0,
      w: A4_WIDTH_INCHES,
      h: A4_HEIGHT_INCHES,
    });
  }

  if (onProgress) onProgress('Finalizing PowerPoint file download...');
  await pptx.writeFile({ fileName: filename });
}

/**
 * Generates an authentic A4 Portrait PDF (.pdf) file from captured slide images.
 */
export async function generatePDFFromCapturedSlides(
  slides: CapturedSlide[],
  filename: string,
  onProgress?: (msg: string) => void
): Promise<void> {
  if (onProgress) onProgress('Compiling A4 Portrait PDF (.pdf) file...');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  for (let i = 0; i < slides.length; i++) {
    const s = slides[i];
    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(s.imgData, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM);
  }

  if (onProgress) onProgress('Finalizing PDF document download...');
  pdf.save(filename);
}

/**
 * Computes the target slide indices based on the requested export scope.
 */
export function getTargetSlideIndices(
  scope: ExportScope,
  currentIndex: number,
  totalSlides: number,
  customRange?: { start: number; end: number }
): number[] {
  switch (scope) {
    case 'current':
      return [Math.max(0, Math.min(currentIndex, totalSlides - 1))];
    case 'summary':
      // Slides 1 to 28 (Executive Summary & Project Brief) or up to total
      const limit = Math.min(28, totalSlides);
      return Array.from({ length: limit }, (_, i) => i);
    case 'all':
      return Array.from({ length: totalSlides }, (_, i) => i);
    case 'custom':
      if (!customRange) return [currentIndex];
      const start = Math.max(0, Math.min(customRange.start - 1, totalSlides - 1));
      const end = Math.max(start, Math.min(customRange.end - 1, totalSlides - 1));
      const indices: number[] = [];
      for (let i = start; i <= end; i++) {
        indices.push(i);
      }
      return indices;
    default:
      return [currentIndex];
  }
}
