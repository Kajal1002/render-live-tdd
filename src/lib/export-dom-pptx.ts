import pptxgen from 'pptxgenjs';
import html2canvas from 'html2canvas';

// Standard A4 Portrait Dimensions matching SlideRenderer (905px x 1280px)
export const PPTX_A4_WIDTH = 8.267361;
export const PPTX_A4_HEIGHT = 11.692708;
const STAGE_W = 905;
const STAGE_H = 1280;
const SCALE_X = PPTX_A4_WIDTH / STAGE_W;
const SCALE_Y = PPTX_A4_HEIGHT / STAGE_H;
const PX_TO_PT = SCALE_X * 72; // ~0.6577 pt per CSS px on 905px A4 canvas

let colorCanvas: HTMLCanvasElement | null = null;
let colorCtx: CanvasRenderingContext2D | null = null;
const colorCache = new Map<string, { hex: string; alpha: number }>();

function getColorCtx(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!colorCanvas) {
    colorCanvas = document.createElement('canvas');
    colorCanvas.width = 1;
    colorCanvas.height = 1;
    colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });
  }
  return colorCtx;
}

/**
 * Converts any CSS color (including Tailwind v4 oklch/lab/color-mix) to 6-char hex + alpha [0..1].
 */
function parseCssColor(cssColor: string | null | undefined): { hex: string; alpha: number } {
  if (!cssColor || cssColor === 'transparent' || cssColor === 'none') {
    return { hex: '000000', alpha: 0 };
  }
  const cached = colorCache.get(cssColor);
  if (cached) return cached;

  const ctx = getColorCtx();
  if (!ctx) return { hex: '000000', alpha: 1 };

  try {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000000';
    ctx.fillStyle = cssColor;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    const hex = [d[0], d[1], d[2]]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    const alpha = d[3] / 255;
    const res = { hex, alpha };
    colorCache.set(cssColor, res);
    return res;
  } catch {
    return { hex: '000000', alpha: 0 };
  }
}

function toRgbaString(cssColor: string): string {
  if (!cssColor || (!cssColor.includes('lab(') && !cssColor.includes('oklch(') && !cssColor.includes('oklab('))) {
    return cssColor;
  }
  const { hex, alpha } = parseCssColor(cssColor);
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Wraps getComputedStyle so html2canvas never chokes on Tailwind v4 lab()/oklch() colors.
 */
function withPatchedComputedStyle<T>(fn: () => Promise<T>): Promise<T> {
  const wrapCS = (cs: CSSStyleDeclaration) =>
    new Proxy(cs, {
      get(target, prop: string | symbol) {
        const val = Reflect.get(target, prop);
        if (typeof val === 'function') {
          const bound = val.bind(target);
          if (prop === 'getPropertyValue') {
            return (name: string) => toRgbaString(bound(name));
          }
          return bound;
        }
        if (typeof val === 'string') return toRgbaString(val);
        return val;
      },
    });

  const orig = window.getComputedStyle.bind(window);
  window.getComputedStyle = (el: Element, pseudo?: string | null) => wrapCS(orig(el, pseudo));
  return fn().finally(() => {
    window.getComputedStyle = orig;
  });
}

/**
 * Captures a DOM element (e.g., SVG, Leaflet map, Recharts, or background-only layer) to a transparent PNG data URL.
 */
async function captureSubtreePng(
  el: HTMLElement,
  opts: { backgroundOnly?: boolean; scale?: number } = {}
): Promise<string | null> {
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return null;

  const markerAttr = 'data-pptx-capture-target';
  el.setAttribute(markerAttr, '1');

  try {
    const canvas = await withPatchedComputedStyle(() =>
      html2canvas(el, {
        scale: opts.scale ?? 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        backgroundColor: null,
        onclone: (clonedDoc: Document) => {
          const win = clonedDoc.defaultView;
          if (win) {
            const origCloned = win.getComputedStyle.bind(win);
            win.getComputedStyle = (node: Element, pseudo?: string | null) =>
              new Proxy(origCloned(node, pseudo), {
                get(target, prop: string | symbol) {
                  const val = Reflect.get(target, prop);
                  if (typeof val === 'function') {
                    const bound = val.bind(target);
                    if (prop === 'getPropertyValue') {
                      return (name: string) => toRgbaString(bound(name));
                    }
                    return bound;
                  }
                  if (typeof val === 'string') return toRgbaString(val);
                  return val;
                },
              });
          }
          if (opts.backgroundOnly) {
            const clonedTarget = clonedDoc.querySelector(`[${markerAttr}="1"]`) as HTMLElement | null;
            if (clonedTarget) {
              Array.from(clonedTarget.children).forEach((child) => {
                (child as HTMLElement).style.visibility = 'hidden';
              });
              clonedTarget.style.color = 'transparent';
            }
          }
        },
      })
    );
    return canvas.toDataURL('image/png');
  } catch (err) {
    console.warn('Subtree capture failed, skipping:', err);
    return null;
  } finally {
    el.removeAttribute(markerAttr);
  }
}

/**
 * Renders an <img> element onto an offscreen canvas respecting CSS object-fit (cover/contain)
 * so PowerPoint displays the exact cropped/fitted pixels without aspect distortion.
 */
function imageElementToDataUrl(img: HTMLImageElement, boxW: number, boxH: number, objectFit: string): string | null {
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) return null;
  try {
    const targetW = Math.max(1, Math.round(boxW * 2));
    const targetH = Math.max(1, Math.round(boxH * 2));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const imgRatio = nw / nh;
    const boxRatio = targetW / targetH;

    if (objectFit === 'cover') {
      let sx = 0, sy = 0, sw = nw, sh = nh;
      if (imgRatio > boxRatio) {
        sw = nh * boxRatio;
        sx = (nw - sw) / 2;
      } else {
        sh = nw / boxRatio;
        sy = (nh - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
    } else if (objectFit === 'contain') {
      let dw = targetW, dh = targetH, dx = 0, dy = 0;
      if (imgRatio > boxRatio) {
        dh = targetW / imgRatio;
        dy = (targetH - dh) / 2;
      } else {
        dw = targetH * imgRatio;
        dx = (targetW - dw) / 2;
      }
      ctx.drawImage(img, 0, 0, nw, nh, dx, dy, dw, dh);
    } else {
      ctx.drawImage(img, 0, 0, nw, nh, 0, 0, targetW, targetH);
    }
    return canvas.toDataURL('image/png');
  } catch {
    // Tainted canvas fallback
    return img.src.startsWith('data:') ? img.src : null;
  }
}

function cleanFontFamily(raw: string): string {
  const first = raw.split(',')[0]?.replace(/['"]/g, '').trim() || 'Manrope';
  if (first.toLowerCase().includes('manrope')) return 'Manrope';
  if (first.toLowerCase().includes('inter')) return 'Inter';
  if (first.toLowerCase().includes('mono') || first.toLowerCase().includes('courier')) return 'Consolas';
  return first;
}

function ptFromPx(pxStr: string): number {
  const px = parseFloat(pxStr) || 12;
  return Math.max(5, Math.round(px * PX_TO_PT * 10) / 10);
}

function isBoldWeight(weightStr: string): boolean {
  const num = parseInt(weightStr, 10);
  if (!isNaN(num)) return num >= 600;
  return weightStr === 'bold' || weightStr === 'bolder';
}

function mapAlign(textAlign: string): 'left' | 'center' | 'right' | 'justify' {
  if (textAlign === 'center') return 'center';
  if (textAlign === 'right' || textAlign === 'end') return 'right';
  if (textAlign === 'justify') return 'justify';
  return 'left';
}

const BLOCK_TAGS = new Set([
  'DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'UL', 'OL', 'LI', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER',
  'ASIDE', 'MAIN', 'NAV', 'BLOCKQUOTE', 'PRE', 'FIGURE', 'FIGCAPTION', 'HR',
]);

function hasBlockChild(el: Element): boolean {
  for (let i = 0; i < el.children.length; i++) {
    const child = el.children[i];
    const tag = child.tagName;
    if (BLOCK_TAGS.has(tag) || tag === 'TABLE' || tag === 'SVG' || tag === 'IMG' || tag === 'CANVAS') {
      return true;
    }
    const display = window.getComputedStyle(child).display;
    if (display === 'block' || display === 'flex' || display === 'grid' || display === 'table' || display === 'list-item') {
      return true;
    }
    if (hasBlockChild(child)) return true;
  }
  return false;
}

/**
 * Collects rich text runs from an element that contains only inline/text nodes.
 */
function collectTextRuns(el: Element): pptxgen.TextProps[] {
  const runs: pptxgen.TextProps[] = [];

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = node.textContent || '';
      const parent = node.parentElement;
      if (!parent) return;
      const cs = window.getComputedStyle(parent);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;

      // Collapse HTML whitespace like browser layout unless pre-wrap
      const isPre = cs.whiteSpace.includes('pre');
      const text = isPre ? raw : raw.replace(/\s+/g, ' ');
      if (!text || (runs.length === 0 && text === ' ')) return;

      const color = parseCssColor(cs.color);
      const transform = cs.textTransform;
      let finalTxt = text;
      if (transform === 'uppercase') finalTxt = text.toUpperCase();
      else if (transform === 'lowercase') finalTxt = text.toLowerCase();

      runs.push({
        text: finalTxt,
        options: {
          fontFace: cleanFontFamily(cs.fontFamily),
          fontSize: ptFromPx(cs.fontSize),
          color: color.hex,
          bold: isBoldWeight(cs.fontWeight),
          italic: cs.fontStyle === 'italic',
          underline: cs.textDecorationLine.includes('underline') ? { style: 'sng' } : undefined,
        },
      });
      return;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const elem = node as Element;
      if (elem.tagName === 'BR') {
        if (runs.length > 0) {
          runs[runs.length - 1].options = { ...runs[runs.length - 1].options, breakLine: true };
        }
        return;
      }
      const cs = window.getComputedStyle(elem);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      for (let i = 0; i < elem.childNodes.length; i++) {
        walk(elem.childNodes[i]);
      }
    }
  };

  walk(el);

  // Trim trailing whitespace on last run
  if (runs.length > 0) {
    const last = runs[runs.length - 1];
    last.text = (last.text || '').replace(/\s+$/, '');
    if (!last.text && !last.options?.breakLine) {
      runs.pop();
    }
  }
  return runs;
}

/**
 * Converts an HTML <table> into a native editable PowerPoint table.
 */
function addHtmlTableToSlide(
  slide: pptxgen.Slide,
  table: HTMLTableElement,
  rootRect: DOMRect
) {
  const tableRect = table.getBoundingClientRect();
  if (tableRect.width < 2 || tableRect.height < 2) return;

  const trList = Array.from(table.querySelectorAll('tr'));
  if (trList.length === 0) return;

  // Determine column count and exact column widths from cells
  let maxCols = 0;
  const colWidthsPx: number[] = [];

  trList.forEach((tr) => {
    let colIdx = 0;
    Array.from(tr.children).forEach((cell) => {
      if (cell.tagName !== 'TD' && cell.tagName !== 'TH') return;
      const td = cell as HTMLTableCellElement;
      const span = td.colSpan || 1;
      if (span === 1) {
        const w = td.getBoundingClientRect().width;
        if (w > 0 && !colWidthsPx[colIdx]) {
          colWidthsPx[colIdx] = w;
        }
      }
      colIdx += span;
    });
    if (colIdx > maxCols) maxCols = colIdx;
  });

  if (maxCols === 0) return;
  const fallbackW = tableRect.width / maxCols;
  const colW: number[] = [];
  for (let c = 0; c < maxCols; c++) {
    colW.push((colWidthsPx[c] || fallbackW) * SCALE_X);
  }

  const rows: pptxgen.TableRow[] = [];
  const rowH: number[] = [];

  for (const tr of trList) {
    const trCs = window.getComputedStyle(tr);
    if (trCs.display === 'none') continue;
    const trRect = tr.getBoundingClientRect();
    rowH.push(Math.max(0.14, trRect.height * SCALE_Y));

    const trBg = parseCssColor(trCs.backgroundColor);
    const cells: pptxgen.TableCell[] = [];

    for (const child of Array.from(tr.children)) {
      if (child.tagName !== 'TD' && child.tagName !== 'TH') continue;
      const td = child as HTMLTableCellElement;
      const tdCs = window.getComputedStyle(td);
      const tdBg = parseCssColor(tdCs.backgroundColor);
      const effectiveBg = tdBg.alpha > 0.02 ? tdBg : trBg;

      const bTop = parseFloat(tdCs.borderTopWidth) || 0;
      const bRight = parseFloat(tdCs.borderRightWidth) || 0;
      const bBottom = parseFloat(tdCs.borderBottomWidth) || 0;
      const bLeft = parseFloat(tdCs.borderLeftWidth) || 0;

      const mkBorder = (wPx: number, colorStr: string) => {
        if (wPx <= 0.1) return { type: 'none' as const };
        const c = parseCssColor(colorStr);
        if (c.alpha <= 0.02) return { type: 'none' as const };
        return { pt: Math.max(0.5, wPx * PX_TO_PT), color: c.hex };
      };

      const runs = collectTextRuns(td);
      const cellText: pptxgen.TextProps[] = runs.length > 0 ? runs : [{ text: '' }];

      const padT = Math.round((parseFloat(tdCs.paddingTop) || 0) * PX_TO_PT);
      const padR = Math.round((parseFloat(tdCs.paddingRight) || 0) * PX_TO_PT);
      const padB = Math.round((parseFloat(tdCs.paddingBottom) || 0) * PX_TO_PT);
      const padL = Math.round((parseFloat(tdCs.paddingLeft) || 0) * PX_TO_PT);

      const valign: 'top' | 'middle' | 'bottom' =
        tdCs.verticalAlign === 'middle' ? 'middle' : tdCs.verticalAlign === 'bottom' ? 'bottom' : 'top';

      cells.push({
        text: cellText,
        options: {
          colspan: td.colSpan > 1 ? td.colSpan : undefined,
          rowspan: td.rowSpan > 1 ? td.rowSpan : undefined,
          fill: effectiveBg.alpha > 0.02 ? { color: effectiveBg.hex, transparency: Math.round((1 - effectiveBg.alpha) * 100) } : undefined,
          border: [
            mkBorder(bTop, tdCs.borderTopColor),
            mkBorder(bRight, tdCs.borderRightColor),
            mkBorder(bBottom, tdCs.borderBottomColor),
            mkBorder(bLeft, tdCs.borderLeftColor),
          ],
          align: mapAlign(tdCs.textAlign),
          valign,
          margin: [padT, padR, padB, padL],
        },
      });
    }

    if (cells.length > 0) {
      rows.push(cells);
    }
  }

  if (rows.length === 0) return;

  slide.addTable(rows, {
    x: (tableRect.left - rootRect.left) * SCALE_X,
    y: (tableRect.top - rootRect.top) * SCALE_Y,
    w: tableRect.width * SCALE_X,
    colW,
    rowH,
    autoPage: false,
  });
}

/**
 * Draws box background, border, or single-edge divider shapes for a DOM element.
 */
function addElementBoxShape(
  slide: pptxgen.Slide,
  el: HTMLElement,
  cs: CSSStyleDeclaration,
  rect: DOMRect,
  rootRect: DOMRect
) {
  const x = (rect.left - rootRect.left) * SCALE_X;
  const y = (rect.top - rootRect.top) * SCALE_Y;
  const w = rect.width * SCALE_X;
  const h = rect.height * SCALE_Y;
  if (w <= 0.005 || h <= 0.005) return;

  const bg = parseCssColor(cs.backgroundColor);
  const bTop = parseFloat(cs.borderTopWidth) || 0;
  const bRight = parseFloat(cs.borderRightWidth) || 0;
  const bBottom = parseFloat(cs.borderBottomWidth) || 0;
  const bLeft = parseFloat(cs.borderLeftWidth) || 0;

  const hasUniformBorder =
    bTop > 0.2 && bRight > 0.2 && bBottom > 0.2 && bLeft > 0.2 &&
    cs.borderTopColor === cs.borderBottomColor;

  const borderCol = parseCssColor(cs.borderTopColor);
  const radiusPx = parseFloat(cs.borderTopLeftRadius) || 0;
  const hasRadius = radiusPx > 1;

  if (bg.alpha > 0.02 || (hasUniformBorder && borderCol.alpha > 0.02)) {
    const shapeOpts: pptxgen.ShapeProps = {
      x,
      y,
      w,
      h,
      fill:
        bg.alpha > 0.02
          ? { color: bg.hex, transparency: Math.round((1 - bg.alpha) * 100) }
          : { type: 'none' },
      line:
        hasUniformBorder && borderCol.alpha > 0.02
          ? {
              color: borderCol.hex,
              width: Math.max(0.5, bTop * PX_TO_PT),
              transparency: Math.round((1 - borderCol.alpha) * 100),
            }
          : { type: 'none' },
    };
    if (hasRadius) {
      const minSidePx = Math.min(rect.width, rect.height);
      shapeOpts.rectRadius = Math.min(1, (radiusPx * 2) / Math.max(1, minSidePx));
    }
    slide.addShape(hasRadius ? 'roundRect' : 'rect', shapeOpts);
  }

  // Handle non-uniform partial borders (e.g. bottom divider or left accent bar)
  if (!hasUniformBorder) {
    const drawEdge = (ex: number, ey: number, ew: number, eh: number, colStr: string) => {
      const c = parseCssColor(colStr);
      if (c.alpha <= 0.02) return;
      slide.addShape('rect', {
        x: ex,
        y: ey,
        w: Math.max(0.008, ew),
        h: Math.max(0.008, eh),
        fill: { color: c.hex, transparency: Math.round((1 - c.alpha) * 100) },
        line: { type: 'none' },
      });
    };
    if (bTop > 0.2) drawEdge(x, y, w, bTop * SCALE_Y, cs.borderTopColor);
    if (bBottom > 0.2) drawEdge(x, y + h - bBottom * SCALE_Y, w, bBottom * SCALE_Y, cs.borderBottomColor);
    if (bLeft > 0.2) drawEdge(x, y, bLeft * SCALE_X, h, cs.borderLeftColor);
    if (bRight > 0.2) drawEdge(x + w - bRight * SCALE_X, y, bRight * SCALE_X, h, cs.borderRightColor);
  }
}

/**
 * Converts a single rendered SlideRenderer DOM node (905x1280) into an editable native PPTX slide
 * that matches the live website 1:1.
 */
export async function appendDomSlideToPptx(
  stageNode: HTMLElement,
  pptx: pptxgen
): Promise<void> {
  const slide = pptx.addSlide();
  const rootRect = stageNode.getBoundingClientRect();

  // Ensure slide background matches root element
  const rootCs = window.getComputedStyle(stageNode);
  const rootBg = parseCssColor(rootCs.backgroundColor);
  slide.background = { color: rootBg.alpha > 0.1 ? rootBg.hex : 'FFFFFF' };

  const visit = async (el: Element): Promise<void> => {
    const htmlEl = el as HTMLElement;
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0.5 || rect.height <= 0.5) return;
    // Skip elements completely outside the slide frame
    if (
      rect.right < rootRect.left - 2 ||
      rect.left > rootRect.right + 2 ||
      rect.bottom < rootRect.top - 2 ||
      rect.top > rootRect.bottom + 2
    ) {
      return;
    }

    const x = (rect.left - rootRect.left) * SCALE_X;
    const y = (rect.top - rootRect.top) * SCALE_Y;
    const w = rect.width * SCALE_X;
    const h = rect.height * SCALE_Y;

    const tag = el.tagName.toUpperCase();

    // 1. Leaf visual subtrees: Leaflet maps, Recharts, SVGs -> crisp PNG image
    if (
      el.classList.contains('leaflet-container') ||
      el.classList.contains('recharts-wrapper') ||
      tag === 'SVG'
    ) {
      const png = await captureSubtreePng(htmlEl, { scale: 2 });
      if (png) {
        slide.addImage({ data: png, x, y, w, h });
      }
      return;
    }

    // 2. HTML <canvas>
    if (tag === 'CANVAS') {
      try {
        const data = (el as HTMLCanvasElement).toDataURL('image/png');
        slide.addImage({ data, x, y, w, h });
      } catch {
        // Ignore tainted canvas
      }
      return;
    }

    // 3. HTML <img>
    if (tag === 'IMG') {
      const img = el as HTMLImageElement;
      const data = imageElementToDataUrl(img, rect.width, rect.height, cs.objectFit);
      if (data) {
        slide.addImage({ data, x, y, w, h });
      } else if (img.src) {
        try {
          slide.addImage({ path: img.src, x, y, w, h });
        } catch {
          // Skip unreachable image
        }
      }
      return;
    }

    // 4. HTML <table> -> Native Editable PowerPoint Table
    if (tag === 'TABLE') {
      addHtmlTableToSlide(slide, el as HTMLTableElement, rootRect);
      return;
    }

    // 5. Element background-image (CSS gradients, background photos, cover shapes)
    if (cs.backgroundImage && cs.backgroundImage !== 'none' && el !== stageNode) {
      const hasChildren = el.children.length > 0 || (el.textContent?.trim().length ?? 0) > 0;
      const bgPng = await captureSubtreePng(htmlEl, {
        backgroundOnly: hasChildren,
        scale: 2,
      });
      if (bgPng) {
        slide.addImage({ data: bgPng, x, y, w, h });
      }
      if (!hasChildren) return;
    } else if (el !== stageNode) {
      // Standard solid background / borders / divider lines
      addElementBoxShape(slide, htmlEl, cs, rect, rootRect);
    }

    // 6. Leaf Text Block (no block-level children inside) -> Native Editable TextBox
    if (!hasBlockChild(el)) {
      const runs = collectTextRuns(el);
      if (runs.length > 0) {
        const padT = Math.round((parseFloat(cs.paddingTop) || 0) * PX_TO_PT);
        const padR = Math.round((parseFloat(cs.paddingRight) || 0) * PX_TO_PT);
        const padB = Math.round((parseFloat(cs.paddingBottom) || 0) * PX_TO_PT);
        const padL = Math.round((parseFloat(cs.paddingLeft) || 0) * PX_TO_PT);

        const isFlexCenter =
          (cs.display.includes('flex') || cs.display.includes('grid')) &&
          cs.alignItems === 'center';

        slide.addText(runs, {
          x,
          y,
          w: w + 0.03, // Slight width cushion prevents unexpected font-substitution wrap
          h: h + 0.02,
          align: mapAlign(cs.textAlign),
          valign: isFlexCenter ? 'middle' : 'top',
          margin: [padT, padR, padB, padL],
          wrap: true,
        });
      }
      return;
    }

    // 7. Mixed container: emit any direct non-empty Text nodes, then recurse into child elements
    for (let i = 0; i < el.childNodes.length; i++) {
      const child = el.childNodes[i];
      if (child.nodeType === Node.TEXT_NODE) {
        const txt = (child.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt) {
          const range = document.createRange();
          range.selectNodeContents(child);
          const tRect = range.getBoundingClientRect();
          if (tRect.width > 1 && tRect.height > 1) {
            const c = parseCssColor(cs.color);
            slide.addText(
              [
                {
                  text: txt,
                  options: {
                    fontFace: cleanFontFamily(cs.fontFamily),
                    fontSize: ptFromPx(cs.fontSize),
                    color: c.hex,
                    bold: isBoldWeight(cs.fontWeight),
                    italic: cs.fontStyle === 'italic',
                  },
                },
              ],
              {
                x: (tRect.left - rootRect.left) * SCALE_X,
                y: (tRect.top - rootRect.top) * SCALE_Y,
                w: tRect.width * SCALE_X + 0.04,
                h: tRect.height * SCALE_Y + 0.02,
                margin: 0,
                valign: 'top',
              }
            );
          }
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        await visit(child as Element);
      }
    }
  };

  await visit(stageNode);
}

/**
 * Creates a configured A4 Portrait PptxGenJS instance.
 */
export function createA4EditablePptx(title?: string): pptxgen {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'A4_PORTRAIT', width: PPTX_A4_WIDTH, height: PPTX_A4_HEIGHT });
  pptx.layout = 'A4_PORTRAIT';
  pptx.author = 'VVA Design Studio';
  pptx.company = 'VVA Design Studio';
  pptx.title = title || 'Technical Due Diligence Report';
  return pptx;
}
