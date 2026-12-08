import pptxgen from 'pptxgenjs';
import {
  FullTDDReport,
  ScopePillar,
  FloorRecord,
  RiskObservation,
  CustomSlide,
  MEPElectricalSectionData,
  DynamicMepPage,
  MepPhotoItem,
  TransformerDetailedAuditItem,
  MepDGSetItem,
  MepLVGeneralSpecItem,
  MepLVFeederItem,
  MepThermalScanItem,
  MepEarthPitItem,
  MepLuxScheduleItem,
  MepLuxLevelTestingData,
  ImageAnnotation,
  MepVerticalTransportationData,
  MepLVPanelDetailedItem,
  MepEscalatorUnit,
  MepLiftUnit,
  MepVTChecklistItem,
  MepVTPhotoEvidenceItem,
  ConnectivityPoint,
} from './types';
import { compileSlideDeck, SlideItem, hasMEPContent, hasComplianceContent } from '@/components/slides/SlideRenderer';
import { getActiveSections } from '@/components/slides/SlideTOC';
import {
  computeConsumptionPercentages,
  computeTotalConsumptionKwh,
  computeDemandPercentages,
} from './mep-electrical-data';
import { defaultBuildingCompliance } from './sample-data';
import { resolveAllTransitTypesForLocation } from './location-service';

// Corporate Color Palette
export const FONT_DISPLAY = 'Manrope';
export const FONT_BODY = 'Inter';
export const FONT_HEADING = 'Manrope';

const COLORS = {
  navy: '1B2A4A',
  darkNavy: '0B1120',
  gold: 'C8962E',
  orange: 'E06D26',
  amberLight: 'FDE68A',
  white: 'FFFFFF',
  slateDark: '1E293B',
  slateMuted: '64748B',
  slateBg: 'F8FAFC',
  borderGray: 'E2E8F0',
  riskHighText: 'DC2626',
  riskHighBg: 'FEE2E2',
  riskMedText: 'D97706',
  riskMedBg: 'FEF3C7',
  riskLowText: '059669',
  riskLowBg: 'D1FAE5',
};

// Exact Standard A4 Portrait Dimensions matching Reference PPTX: 7559675 x 10691813 EMUs (209.99mm x 296.99mm)
const A4_WIDTH = 8.267361;
const A4_HEIGHT = 11.692708;

/**
 * URL Helper to convert relative URLs to absolute URLs for browser fetch in PPTX
 */
function getFullUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return `http://localhost:3000${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Safe Image Embedding Helper
 */
function safeAddImage(
  slide: pptxgen.Slide,
  opts: {
    path?: string;
    data?: string;
    x: number;
    y: number;
    w: number;
    h: number;
    placeholderText?: string;
    sizing?: { type: 'contain' | 'cover' | 'crop'; w?: number; h?: number };
  }
) {
  const imgProps: any = { x: opts.x, y: opts.y, w: opts.w, h: opts.h };
  if (opts.sizing) imgProps.sizing = opts.sizing;

  if (opts.data) {
    try {
      slide.addImage({ data: opts.data, ...imgProps });
      return;
    } catch (e) {
      console.warn('Could not add image data:', e);
    }
  }
  if (opts.path) {
    try {
      slide.addImage({ path: opts.path, ...imgProps });
      return;
    } catch (e) {
      console.warn('Could not add image path:', e);
    }
  }

  // Fallback styled placeholder card
  slide.addShape('rect', {
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h,
    fill: { color: 'F1F5F9' },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.05,
  });
  if (opts.placeholderText) {
    slide.addText(opts.placeholderText, {
      x: opts.x,
      y: opts.y + opts.h / 2 - 0.25,
      w: opts.w,
      h: 0.5,
      fontSize: 10,
      color: COLORS.slateMuted,
      align: 'center',
      fontFace: FONT_BODY,
    });
  }
}

/**
 * Standard Header Component for Slides in A4 Portrait
 */
let currentCompanyName = 'VVA Design Studio';
let currentIsSectionStart = false;
let currentSectionHeaderPhotoUrl: string | undefined;

function addSlideHeader(
  slide: pptxgen.Slide,
  sectionNum?: string,
  sectionTitle?: string,
  _slideSubtitle?: string
) {
  const titleText = sectionTitle || 'Technical Due Diligence';

  if (currentIsSectionStart) {
    // Section-start header: full-width background photo + left half-stripe #43637D overlay
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: 7.82,
      h: 1.0,
      fill: { color: 'F1F5F9' },
    });

    if (currentSectionHeaderPhotoUrl) {
      try {
        const imgPath =
          currentSectionHeaderPhotoUrl.startsWith('/') && typeof window !== 'undefined'
            ? `${window.location.origin}${currentSectionHeaderPhotoUrl}`
            : currentSectionHeaderPhotoUrl;
        slide.addImage({
          path: imgPath,
          x: 0,
          y: 0,
          w: 7.82,
          h: 1.0,
          sizing: { type: 'cover', w: 7.82, h: 1.0 },
        });
      } catch {
        // Fallback to slate background if image cannot be embedded
      }
    }

    // Left half-stripe overlay in #43637D
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: 5.3,
      h: 1.0,
      fill: { color: '43637D' },
    });

    if (sectionNum) {
      slide.addText(sectionNum.padStart(2, '0'), {
        x: 0.45,
        y: 0.14,
        w: 4.5,
        h: 0.3,
        fontSize: 15,
        bold: true,
        color: 'FFFFFF',
        fontFace: FONT_DISPLAY,
      });
    }

    slide.addText(titleText, {
      x: 0.45,
      y: sectionNum ? 0.44 : 0.28,
      w: 4.5,
      h: 0.45,
      fontSize: 15,
      bold: false,
      color: 'FFFFFF',
      fontFace: FONT_DISPLAY,
      valign: 'top',
    });

    // Bottom accent line
    slide.addShape('rect', {
      x: 0,
      y: 1.0,
      w: 7.82,
      h: 0.025,
      fill: { color: '43637D' },
    });
    return;
  }

  // Subsequent content slides: clean white header with uppercase section name
  slide.addText(titleText.toUpperCase(), {
    x: 0.4,
    y: 0.22,
    w: 6.8,
    h: 0.28,
    fontSize: 9.5,
    bold: true,
    color: '43637D',
    fontFace: FONT_DISPLAY,
  });
}

/**
 * Standard Footer & Right Navy Strip for Slides in A4 Portrait
 */
function addSlideFooterAndSidebar(
  slide: pptxgen.Slide,
  pageNumber: number,
  totalPages: number,
  companyName?: string
) {
  const resolvedCompany = (companyName || currentCompanyName || 'VVA Design Studio').trim() || 'VVA Design Studio';

  // Bottom Footer Note
  slide.addShape('rect', {
    x: 0,
    y: 11.2,
    w: 7.82,
    h: 0.493,
    fill: { color: COLORS.slateBg },
    line: { color: COLORS.borderGray, width: 0.75 },
  });

  slide.addText(
    [
      { text: '● ', options: { color: COLORS.gold, bold: true } },
      { text: `${resolvedCompany} • Technical Due Diligence Report`, options: { color: COLORS.slateMuted } },
    ],
    {
      x: 0.4,
      y: 11.28,
      w: 6.8,
      h: 0.3,
      fontSize: 8,
      fontFace: FONT_DISPLAY,
    }
  );

  // Right Sidebar Strip matching SlideShell.tsx
  slide.addShape('rect', {
    x: 7.82,
    y: 0,
    w: 0.447361,
    h: A4_HEIGHT,
    fill: { color: '43637D' },
  });

  // Left gold border accent on right sidebar
  slide.addShape('rect', {
    x: 7.82,
    y: 0,
    w: 0.02,
    h: A4_HEIGHT,
    fill: { color: COLORS.gold },
  });

  // Rotated vertical company name at top of right bar
  slide.addText(resolvedCompany.toUpperCase(), {
    x: 6.29,
    y: 2.0,
    w: 3.5,
    h: 0.35,
    fontSize: 7.5,
    bold: true,
    color: COLORS.gold,
    align: 'left',
    valign: 'middle',
    rotate: 90,
    fontFace: FONT_DISPLAY,
  });

  // Page Number Pill centered vertically in Right Bar
  const pillY = (A4_HEIGHT - 0.3) / 2;
  slide.addShape('rect', {
    x: 7.89,
    y: pillY,
    w: 0.3,
    h: 0.3,
    fill: { color: COLORS.gold },
    rectRadius: 0.05,
  });
  slide.addText(String(pageNumber), {
    x: 7.89,
    y: pillY,
    w: 0.3,
    h: 0.3,
    fontSize: 8.5,
    bold: true,
    color: COLORS.darkNavy,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_BODY,
  });

  // Rotated vertical CONFIDENTIAL at bottom of right bar
  slide.addText('CONFIDENTIAL', {
    x: 7.04,
    y: 9.8,
    w: 2.0,
    h: 0.35,
    fontSize: 7,
    bold: true,
    color: 'CBD5E1',
    align: 'right',
    valign: 'middle',
    rotate: 90,
    fontFace: FONT_DISPLAY,
  });
}

/**
 * Currency Formatter
 */
function formatINR(val?: number): string {
  if (!val || val === 0) return '₹ 0';
  if (val >= 10000000) {
    return `₹ ${(val / 10000000).toFixed(2)} Cr`;
  }
  if (val >= 100000) {
    return `₹ ${(val / 100000).toFixed(2)} Lakhs`;
  }
  return `₹ ${val.toLocaleString('en-IN')}`;
}

/**
 * 1. COVER SLIDE (A4 Portrait)
 */
function renderCoverSlide(pptx: pptxgen, report: FullTDDReport) {
  const slide = pptx.addSlide();
  const meta = report.metadata;
  const hasCoverPhoto = Boolean(meta.coverPhotoUrl && meta.coverPhotoUrl.trim() !== '');
  const projectName = meta.projectName || 'Project Name';
  const locationText = [meta.projectName, meta.city].filter(Boolean).join(', ');

  const rawDate = meta.reportDate || meta.inspectionDateRange;
  const isInvalidDate = !rawDate || /^(not available|n\/a|null|undefined)$/i.test(rawDate.trim());
  const displayDate = isInvalidDate
    ? new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : rawDate;

  const isInvalidClient = !meta.clientName || /^(not available|n\/a|none|null|undefined)$/i.test(meta.clientName.trim());
  const hasValidClient = !isInvalidClient && meta.clientName.trim() !== 'VVA Design Studio';

  if (hasCoverPhoto) {
    // MODE A: Full-bleed architectural cover photo + inset white frame
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      fill: { color: '020617' },
    });
    safeAddImage(slide, {
      data: meta.coverPhotoUrl!.startsWith('data:') ? meta.coverPhotoUrl : undefined,
      path: !meta.coverPhotoUrl!.startsWith('data:') ? getFullUrl(meta.coverPhotoUrl) : undefined,
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      sizing: { type: 'cover', w: A4_WIDTH, h: A4_HEIGHT },
    });
    slide.addShape('rect', {
      x: 0.44,
      y: 0.44,
      w: A4_WIDTH - 0.88,
      h: A4_HEIGHT - 0.88,
      line: { color: 'FFFFFF', width: 1 },
      fill: { type: 'none' },
    });
  } else {
    // MODE B: Clean Minimalist White Canvas + subtle outer frame
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      fill: { color: 'FFFFFF' },
    });
    slide.addShape('rect', {
      x: 0.44,
      y: 0.44,
      w: A4_WIDTH - 0.88,
      h: A4_HEIGHT - 0.88,
      line: { color: 'E2E8F0', width: 1 },
      fill: { type: 'none' },
    });
  }

  // Left Signature Orange Block (Docked to left edge)
  const blockY = 4.2;
  const blockW = 4.8;
  const blockH = 3.15;
  slide.addShape('rect', {
    x: 0,
    y: blockY,
    w: blockW,
    h: blockH,
    fill: { color: '43637D' },
  });

  slide.addText('Technical Due Diligence - Report', {
    x: 0.55,
    y: blockY + 0.45,
    w: blockW - 0.9,
    h: 0.65,
    fontSize: 20,
    bold: true,
    color: 'FFFFFF',
    fontFace: FONT_DISPLAY,
    valign: 'top',
  });

  slide.addText(locationText || projectName, {
    x: 0.55,
    y: blockY + 1.18,
    w: blockW - 0.9,
    h: 1.15,
    fontSize: 19,
    bold: true,
    color: 'FFFFFF',
    fontFace: FONT_DISPLAY,
    valign: 'top',
  });

  slide.addText(displayDate, {
    x: 0.55,
    y: blockY + blockH - 0.55,
    w: blockW - 0.9,
    h: 0.35,
    fontSize: 10.5,
    bold: true,
    color: 'FFFFFF',
    align: 'right',
    fontFace: FONT_BODY,
  });

  // Bottom Right Transparent Logos: Consultant Logo (1st, larger) | Divider | Client Logo (2nd)
  const logoY = A4_HEIGHT - 1.45;
  const consultantLogoSrc = meta.consultantLogoUrl;
  const hasClient = Boolean(meta.clientLogoUrl || hasValidClient);

  safeAddImage(slide, {
    data: consultantLogoSrc?.startsWith('data:') ? consultantLogoSrc : undefined,
    path: !consultantLogoSrc?.startsWith('data:') ? getFullUrl(consultantLogoSrc || '/vva-logo.png') : undefined,
    x: hasClient ? A4_WIDTH - 4.85 : A4_WIDTH - 2.95,
    y: logoY,
    w: 2.3,
    h: 0.95,
    sizing: { type: 'contain', w: 2.3, h: 0.95 },
  });

  if (hasClient) {
    slide.addShape('rect', {
      x: A4_WIDTH - 2.42,
      y: logoY + 0.22,
      w: 0.015,
      h: 0.52,
      fill: { color: hasCoverPhoto ? 'FFFFFF' : 'CBD5E1' },
    });
  }

  if (meta.clientLogoUrl) {
    safeAddImage(slide, {
      data: meta.clientLogoUrl.startsWith('data:') ? meta.clientLogoUrl : undefined,
      path: !meta.clientLogoUrl.startsWith('data:') ? getFullUrl(meta.clientLogoUrl) : undefined,
      x: A4_WIDTH - 2.28,
      y: logoY + 0.19,
      w: 1.68,
      h: 0.58,
      sizing: { type: 'contain', w: 1.68, h: 0.58 },
    });
  } else if (hasValidClient) {
    slide.addShape('rect', {
      x: A4_WIDTH - 2.48,
      y: logoY + 0.12,
      w: 1.88,
      h: 0.42,
      fill: { color: hasCoverPhoto ? 'FFFFFF' : 'F8FAFC' },
      line: { color: hasCoverPhoto ? 'FFFFFF' : 'E2E8F0', width: 0.75 },
      rectRadius: 0.04,
    });
    slide.addText(meta.clientName!, {
      x: A4_WIDTH - 2.48,
      y: logoY + 0.12,
      w: 1.88,
      h: 0.42,
      fontSize: 9.5,
      bold: true,
      color: '1E293B',
      align: 'center',
      valign: 'middle',
      fontFace: FONT_BODY,
    });
  }
}

/**
 * 2. TABLE OF CONTENTS SLIDE (Matching Reference Image 2!)
 */
function renderTOCSlide(
  pptx: pptxgen,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const hasTocPhoto = Boolean(
    report.metadata.tocPhotoUrl &&
    report.metadata.tocPhotoUrl.trim() !== '' &&
    !report.metadata.tocPhotoUrl.includes('/sample-media/')
  );

  // Top Visual Banner (clean, full-width, zero overlaid badges/text)
  const bannerH = hasTocPhoto ? 3.5 : 2.45;
  const bannerW = 7.82;

  if (hasTocPhoto) {
    safeAddImage(slide, {
      data: report.metadata.tocPhotoUrl!.startsWith('data:') ? report.metadata.tocPhotoUrl : undefined,
      path: !report.metadata.tocPhotoUrl!.startsWith('data:') ? getFullUrl(report.metadata.tocPhotoUrl) : undefined,
      x: 0,
      y: 0,
      w: bannerW,
      h: bannerH,
      sizing: { type: 'cover', w: bannerW, h: bannerH },
    });
    slide.addShape('rect', {
      x: 0,
      y: bannerH,
      w: bannerW,
      h: 0.03,
      fill: { color: COLORS.gold },
    });
  } else {
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: bannerW,
      h: bannerH,
      fill: { color: '1B2A4A' },
    });
    slide.addShape('rect', {
      x: 0,
      y: bannerH,
      w: bannerW,
      h: 0.04,
      fill: { color: COLORS.gold },
    });
  }

  // Title "Contents"
  const titleY = bannerH + 0.65;
  slide.addText('Contents', {
    x: 0.72,
    y: titleY,
    w: 4.5,
    h: 0.65,
    fontSize: 32,
    bold: false,
    color: '1B2A4A',
    fontFace: FONT_DISPLAY,
  });
  slide.addShape('rect', {
    x: 0.72,
    y: titleY + 0.68,
    w: 0.85,
    h: 0.03,
    fill: { color: COLORS.gold },
  });

  const riskObs = report.riskObservations || [];
  const equipRows = report.equipmentSummaries || [];
  const hasExec = riskObs.length > 0 || equipRows.length > 0;
  const hasMep = hasMEPContent(report);
  const hasCompliance = hasComplianceContent(report);
  const rawSections = report.metadata.selectedSections || [];
  const effectiveSections = rawSections.filter((s) => {
    if (!hasExec && s === '02_exec_summary') return false;
    if (!hasMep && (s.startsWith('04_mep_') || s === '04_amc_records')) return false;
    if (!hasCompliance && s === '04_building_compliance') return false;
    return true;
  });
  const activeSections = getActiveSections(effectiveSections);

  // Clean 3-column (<=6 sections) or 4-column (>6) grid with horizontal divider between rows
  const cols = activeSections.length <= 6 ? 3 : 4;
  const gridStartY = titleY + 1.2;
  const colW = cols === 3 ? 2.0 : 1.55;
  const colGap = cols === 3 ? 0.28 : 0.2;
  const rowH = 2.25;

  activeSections.forEach((sec, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 0.72 + col * (colW + colGap);
    const y = gridStartY + row * rowH;

    // Horizontal divider before row 2+
    if (col === 0 && row > 0) {
      slide.addShape('line', {
        x: 0.72,
        y: y - 0.45,
        w: 6.45,
        h: 0,
        line: { color: '94A3B8', width: 0.75 },
      });
    }

    // Prominent Section Number (01, 02, 03...)
    slide.addText(sec.sectionNum, {
      x,
      y,
      w: colW,
      h: 0.5,
      fontSize: 28,
      bold: true,
      color: '1B2A4A',
      fontFace: FONT_DISPLAY,
      valign: 'top',
    });

    // Subtle gold accent bar
    slide.addShape('rect', {
      x,
      y: y + 0.54,
      w: 0.4,
      h: 0.025,
      fill: { color: COLORS.gold },
    });

    // Clean Section Name
    slide.addText(sec.title, {
      x,
      y: y + 0.68,
      w: colW,
      h: 0.95,
      fontSize: 12,
      bold: false,
      color: '1B2A4A',
      fontFace: FONT_BODY,
      valign: 'top',
      lineSpacing: 16,
    });
  });
}

/**
 * 3. SECTION DIVIDER SLIDE (A4 Portrait)
 */
function renderDividerSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const secNum = slideItem.sectionNum || '01';
  const paddedNum = secNum.padStart(2, '0');
  const secPhotos = report.metadata.sectionPhotos || {};
  const photoUrl =
    secPhotos[paddedNum] ||
    secPhotos[secNum] ||
    secPhotos[slideItem.id] ||
    secPhotos[slideItem.id.replace('sec-', '')] ||
    Object.entries(secPhotos).find(([k]) => k.startsWith(paddedNum))?.[1];

  const hasPhoto = Boolean(photoUrl && photoUrl.trim() !== '' && !photoUrl.includes('/sample-media/'));

  if (hasPhoto) {
    // Mode A: Photo background with Inset White Frame
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      fill: { color: '162338' },
    });

    safeAddImage(slide, {
      data: photoUrl?.startsWith('data:') ? photoUrl : undefined,
      path: !photoUrl?.startsWith('data:') ? getFullUrl(photoUrl) : undefined,
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      sizing: { type: 'cover', w: A4_WIDTH, h: A4_HEIGHT },
    });

    // Subtle dark gradient overlay
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      fill: { color: '0F172A', transparency: 55 },
    });

    // Inset White Frame
    slide.addShape('rect', {
      x: 0.44,
      y: 0.44,
      w: A4_WIDTH - 0.88,
      h: A4_HEIGHT - 0.88,
      line: { color: 'FFFFFF', width: 0.75, transparency: 50 },
      fill: { type: 'none' },
    });
  } else {
    // Mode B: Clean White Canvas with Subtle Architectural Border
    slide.addShape('rect', {
      x: 0,
      y: 0,
      w: A4_WIDTH,
      h: A4_HEIGHT,
      fill: { color: 'FFFFFF' },
    });

    // Subtle Outer Frame
    slide.addShape('rect', {
      x: 0.44,
      y: 0.44,
      w: A4_WIDTH - 0.88,
      h: A4_HEIGHT - 0.88,
      line: { color: 'CBD5E1', width: 1 },
      fill: { type: 'none' },
    });
  }

  // Left Signature Dark Slate Block (#43637D) with Gold Left Border (#C8962E)
  const boxX = 0;
  const boxY = 3.98;
  const boxW = 5.3;
  const boxH = 2.75;

  slide.addShape('rect', {
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: { color: '43637D' },
    line: { color: '334E63', width: 0.75 },
  });

  // Gold left accent bar
  slide.addShape('rect', {
    x: 0,
    y: boxY,
    w: 0.08,
    h: boxH,
    fill: { color: COLORS.gold },
  });

  // Section Number in Gold (e.g. 01)
  slide.addText(paddedNum, {
    x: boxX + 0.55,
    y: boxY + 0.35,
    w: boxW - 0.85,
    h: 0.65,
    fontSize: 34,
    bold: true,
    color: COLORS.gold,
    fontFace: FONT_DISPLAY,
  });

  // Section Title in White
  slide.addText(slideItem.title, {
    x: boxX + 0.55,
    y: boxY + 1.05,
    w: boxW - 0.85,
    h: 1.25,
    fontSize: 22,
    bold: true,
    color: 'FFFFFF',
    fontFace: FONT_DISPLAY,
    valign: 'top',
  });

  // Bottom Right Transparent Consultant Logo (no white container box)
  const consultantLogoSrc = report.metadata.consultantLogoUrl;
  safeAddImage(slide, {
    data: consultantLogoSrc?.startsWith('data:') ? consultantLogoSrc : undefined,
    path: !consultantLogoSrc?.startsWith('data:') ? getFullUrl(consultantLogoSrc || '/vva-logo.png') : undefined,
    x: A4_WIDTH - 2.95,
    y: A4_HEIGHT - 1.45,
    w: 2.3,
    h: 0.95,
    sizing: { type: 'contain', w: 2.3, h: 0.95 },
  });

  // Page number footer
  slide.addText(`Page ${pageNum} of ${totalPages}`, {
    x: 0.65,
    y: A4_HEIGHT - 0.85,
    w: 3.0,
    h: 0.3,
    fontSize: 8.5,
    color: hasPhoto ? 'E2E8F0' : '94A3B8',
    fontFace: FONT_BODY,
  });
}

/**
 * 4. PROJECT BRIEF & SPECIFICATIONS (A4 Portrait)
 */
function renderProjectBriefSlide(
  pptx: pptxgen,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number,
  slideItem?: SlideItem
) {
  const slide = pptx.addSlide();
  const data = slideItem?.data || {};
  const hideTopBrief = Boolean(data.hideTopBrief);
  const part: number | undefined = data.part;
  const totalParts: number | undefined = data.totalParts;

  addSlideHeader(
    slide,
    slideItem?.sectionNum || '01',
    'Project Brief & Scope of Work',
    hideTopBrief ? 'Built-Up Area & Floor Level Schedule (Continued)' : 'Executive Project Brief & Assignment Context'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const meta = report.metadata;
  const property = report.property;
  const identity = report.identity;

  const isInvalidClient = !meta.clientName || /^(not available|n\/a|none|null|undefined)$/i.test(meta.clientName.trim());
  const clientName = isInvalidClient ? 'The Client' : `M/s ${meta.clientName}`;
  const consultantName =
    !meta.consultantName || /^(not available|n\/a|appointed engineering consultant)$/i.test(meta.consultantName.trim())
      ? currentCompanyName
      : meta.consultantName;
  const projectName = meta.projectName || 'Subject Property';
  const propertyType = meta.propertyType || 'Commercial Asset';
  const fullAddress = [meta.address, meta.city, meta.state].filter(Boolean).join(', ') || 'Subject Location';
  const isInvalidInspection = !meta.inspectionDateRange || /^(not available|n\/a|null|undefined)$/i.test(meta.inspectionDateRange.trim());
  const floorConfig = meta.floorConfiguration;
  const isInvalidFloorConfig = !floorConfig || /^(not available|n\/a|null|undefined)$/i.test(floorConfig.trim());

  const isLand = Boolean(
    (meta.propertyType && /land|plot/i.test(meta.propertyType)) ||
    (property?.propertyType && /land|plot/i.test(property.propertyType))
  );

  const rawHeight = meta.buildingHeightMeters || property?.buildingHeightMeters;
  const hasNumericHeight =
    typeof rawHeight === 'number' ||
    (typeof rawHeight === 'string' && !isNaN(parseFloat(rawHeight)) && isFinite(Number(rawHeight)));
  const buildingHeight = hasNumericHeight ? `${parseFloat(String(rawHeight))} Mts.` : null;

  const propertyTypeShort = propertyType.toLowerCase().includes('mall')
    ? 'retail'
    : propertyType.toLowerCase().includes('hotel')
    ? 'hospitality'
    : propertyType.toLowerCase().includes('commercial')
    ? 'commercial'
    : propertyType.toLowerCase().includes('land') || propertyType.toLowerCase().includes('plot')
    ? 'land parcel'
    : propertyType.toLowerCase();

  const assetNoun = isLand
    ? 'Land Parcel'
    : propertyType.toLowerCase().includes('mall')
    ? 'Mall'
    : propertyType.toLowerCase().includes('hotel')
    ? 'Hotel'
    : propertyType.toLowerCase().includes('hospital')
    ? 'Hospital'
    : 'Building';

  const getStatusSentence = (status?: string) => {
    const s = (status || '').toLowerCase().trim();
    if (isLand) {
      if (s.includes('agri')) return 'The site is currently zoned for agricultural / institutional use slated for development.';
      if (s.includes('vacant') || !s) return 'The subject property is a vacant land parcel slated for proposed development.';
      return `The subject property is an unencumbered land parcel slated for ${s} development.`;
    }
    if (s.includes('operation') || s === 'operational') return 'The project is fully constructed and is under operation.';
    if (s.includes('under construction') || s.includes('construction')) return 'The project is currently under construction.';
    if (s.includes('partially')) return 'The project is partially constructed and is under operation.';
    if (s.includes('vacant')) return 'The project is fully constructed and is currently vacant.';
    if (s.includes('redevelopment')) return 'The project is undergoing active redevelopment.';
    if (s) return `The project is fully constructed and is under ${s}.`;
    return 'The project is fully constructed and is under operation.';
  };

  let tableCardY = 1.05;

  if (!hideTopBrief) {
    // Top Narrative Box (content-sized, no dead blank space)
    const briefY = 1.05;
    const briefH = 3.55;
    slide.addShape('rect', {
      x: 0.4,
      y: briefY,
      w: 7.02,
      h: briefH,
      fill: { color: COLORS.white },
      line: { color: COLORS.borderGray, width: 1 },
      rectRadius: 0.06,
    });
    slide.addText('PROJECT BRIEF & ASSIGNMENT CONTEXT', {
      x: 0.58,
      y: briefY + 0.14,
      w: 6.66,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: COLORS.navy,
      fontFace: FONT_DISPLAY,
    });

    const leadText =
      `${clientName} has appointed ${consultantName} to carry out Technical Due Diligence (TDD) for “ ${projectName} ” at ${fullAddress}. ` +
      (isInvalidInspection
        ? 'Technical Due Diligence & Physical Site Verification.'
        : `Inspection on ${meta.inspectionDateRange}.`);

    slide.addText(leadText, {
      x: 0.58,
      y: briefY + 0.44,
      w: 6.66,
      h: 0.58,
      fontSize: 8.5,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
      lineSpacing: 13,
    });

    const bullet3 = isLand
      ? `${projectName} encompasses a site plot area of ${property?.sitePlotAreaSqFt ? `${Number(property.sitePlotAreaSqFt).toLocaleString('en-IN')} Sq.Ft` : 'prime acreage'} with planned development potential.`
      : isInvalidFloorConfig
      ? `${projectName} comprises an approved multi-level development configuration.`
      : `${projectName} is a ${floorConfig}.`;

    const bullet4 = isLand
      ? 'Development on the subject site is governed by statutory ground coverage and permissible FAR controls from Road Level.'
      : buildingHeight
      ? `The ${assetNoun} has a height of ${buildingHeight} from Road Level.`
      : `The ${assetNoun} height is governed as per statutory sanction limits from Road Level.`;

    const cards2x2 = [
      `The project “ ${projectName} ” is a ${propertyTypeShort} project at ${fullAddress}.`,
      getStatusSentence(identity?.currentStatus),
      bullet3,
      bullet4,
    ];

    cards2x2.forEach((txt, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 0.58 + col * 3.38;
      const cy = briefY + 1.12 + row * 1.14;
      slide.addShape('rect', {
        x: cx,
        y: cy,
        w: 3.28,
        h: 1.02,
        fill: { color: 'F8FAFC' },
        line: { color: 'E2E8F0', width: 0.75 },
        rectRadius: 0.05,
      });
      slide.addText(`>  ${txt}`, {
        x: cx + 0.1,
        y: cy + 0.08,
        w: 3.08,
        h: 0.86,
        fontSize: 8,
        color: '334155',
        fontFace: FONT_BODY,
        lineSpacing: 11.5,
        valign: 'top',
      });
    });

    tableCardY = briefY + briefH + 0.22;
  }

  // Floor Schedule Table Card
  const tableCardH = 11.0 - tableCardY;
  slide.addShape('rect', {
    x: 0.4,
    y: tableCardY,
    w: 7.02,
    h: tableCardH,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });

  const isFarOnly = Boolean(
    property?.buaIsFarOnly ||
    property?.buaType === 'far_only' ||
    (property?.floorRecords && property.floorRecords.some((f) => f.isFarOnly))
  );

  slide.addText(
    `${isFarOnly ? 'Built-Up Area (BUA - FAR only) & Floor Level Schedule' : 'Built-Up Area & Floor Level Schedule'}${hideTopBrief ? ' (Continued)' : ''}`,
    {
      x: 0.58,
      y: tableCardY + 0.14,
      w: 6.66,
      h: 0.26,
      fontSize: 9.5,
      bold: true,
      color: COLORS.navy,
      fontFace: FONT_DISPLAY,
    }
  );

  const floors: FloorRecord[] = Array.isArray(data.floorsChunk)
    ? data.floorsChunk
    : property?.floorRecords || [];
  const allFloors: FloorRecord[] = Array.isArray(data.allFloorsForTotal)
    ? data.allFloorsForTotal
    : property?.floorRecords || [];
  const hasLeasable =
    allFloors.some((f) => f.leasableAreaSqFt !== undefined && f.leasableAreaSqFt > 0) ||
    (property?.leasableAreaSqFt ? property.leasableAreaSqFt > 0 : false);

  const singleBuaSqFt = Number(property?.builtUpAreaSqFt) || 0;
  const singleBuaSqM = singleBuaSqFt > 0 ? Math.round((singleBuaSqFt / 10.7639104) * 100) / 100 : 0;
  const singlePlotSqFt = Number(property?.sitePlotAreaSqFt) || (hasLeasable ? Number(property?.leasableAreaSqFt) || 0 : singleBuaSqFt);
  const singlePlotSqM = singlePlotSqFt > 0 ? Math.round((singlePlotSqFt / 10.7639104) * 100) / 100 : 0;

  let bodyRows: any[][] = [];
  if (floors.length > 0) {
    bodyRows = floors.map((f, idx) => {
      const devSqFt = Number(f.approvedAreaSqFt || (f as any).approvedArea || 0);
      const devSqM = f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0 ? Number(f.approvedAreaSqM) : devSqFt / 10.7639104;
      const survSqFt = hasLeasable
        ? Number(f.leasableAreaSqFt || 0)
        : Number(f.surveyAreaSqFt || (f as any).surveyArea || f.approvedAreaSqFt || 0);
      const survSqM = hasLeasable
        ? (f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0 ? Number(f.leasableAreaSqM) : Number(f.leasableAreaSqFt || 0) / 10.7639104)
        : (f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0 ? Number(f.surveyAreaSqM) : Number(f.surveyAreaSqFt || 0) / 10.7639104);
      const rowFill = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';

      return [
        { text: f.floorName, options: { bold: true, color: COLORS.navy, fill: { color: rowFill } } },
        { text: devSqM > 0 ? devSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-', options: { align: 'right', fill: { color: rowFill } } },
        { text: devSqFt > 0 ? devSqFt.toLocaleString('en-IN') : '-', options: { align: 'right', fill: { color: rowFill } } },
        { text: survSqM > 0 ? survSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-', options: { align: 'right', fill: { color: rowFill } } },
        { text: survSqFt > 0 ? survSqFt.toLocaleString('en-IN') : '-', options: { align: 'right', fill: { color: rowFill } } },
        { text: f.usage || 'Commercial / Services', options: { fill: { color: rowFill } } },
      ];
    });
  } else if (singleBuaSqFt > 0 || singlePlotSqFt > 0) {
    bodyRows = [[
      { text: isLand ? 'Site / Plot Area' : 'Built-Up Area (BUA)', options: { bold: true, color: COLORS.navy, fill: { color: 'FFFFFF' } } },
      { text: singleBuaSqM > 0 ? singleBuaSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-', options: { align: 'right', fill: { color: 'FFFFFF' } } },
      { text: singleBuaSqFt > 0 ? singleBuaSqFt.toLocaleString('en-IN') : '-', options: { align: 'right', fill: { color: 'FFFFFF' } } },
      { text: singlePlotSqM > 0 ? singlePlotSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-', options: { align: 'right', fill: { color: 'FFFFFF' } } },
      { text: singlePlotSqFt > 0 ? singlePlotSqFt.toLocaleString('en-IN') : '-', options: { align: 'right', fill: { color: 'FFFFFF' } } },
      { text: property?.propertyType || meta.propertyType || 'Subject Property', options: { fill: { color: 'FFFFFF' } } },
    ]];
  } else {
    bodyRows = [[
      { text: 'No floor schedule recorded in dossier', options: { colSpan: 6, italic: true, color: COLORS.slateMuted, fill: { color: 'FFFFFF' } } },
      { text: '' }, { text: '' }, { text: '' }, { text: '' }, { text: '' },
    ]];
  }

  // Footer Total / Subtotal Row
  const isSubtotal = Boolean(totalParts && totalParts > 1 && !hideTopBrief && part === 1);
  const sumSource = isSubtotal ? floors : allFloors;
  const totAppM = sumSource.length > 0
    ? sumSource.reduce((s, f) => s + (f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0 ? Number(f.approvedAreaSqM) : Number(f.approvedAreaSqFt || (f as any).approvedArea || 0) / 10.7639104), 0)
    : singleBuaSqM;
  const totAppF = sumSource.length > 0
    ? sumSource.reduce((s, f) => s + Number(f.approvedAreaSqFt || (f as any).approvedArea || 0), 0)
    : singleBuaSqFt;
  const totSrvM = sumSource.length > 0
    ? sumSource.reduce((s, f) => s + (hasLeasable ? (f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0 ? Number(f.leasableAreaSqM) : Number(f.leasableAreaSqFt || 0) / 10.7639104) : (f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0 ? Number(f.surveyAreaSqM) : Number(f.surveyAreaSqFt || 0) / 10.7639104)), 0)
    : singlePlotSqM;
  const totSrvF = sumSource.length > 0
    ? sumSource.reduce((s, f) => s + (hasLeasable ? Number(f.leasableAreaSqFt || 0) : Number(f.surveyAreaSqFt || (f as any).surveyArea || f.approvedAreaSqFt || 0)), 0)
    : singlePlotSqFt;

  const totalFill = isSubtotal ? 'FFFBEB' : 'F1F5F9';
  const totalRow = [
    { text: isSubtotal ? 'SUBTOTAL:' : (allFloors.length > 0 ? 'TOTAL BUA:' : (isLand ? 'TOTAL LAND / BUA:' : 'TOTAL BUA:')), options: { bold: true, color: COLORS.navy, fill: { color: totalFill } } },
    { text: totAppM > 0 ? totAppM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-', options: { bold: true, align: 'right', fill: { color: totalFill } } },
    { text: totAppF > 0 ? totAppF.toLocaleString('en-IN') : '-', options: { bold: true, align: 'right', fill: { color: totalFill } } },
    { text: totSrvM > 0 ? totSrvM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-', options: { bold: true, align: 'right', fill: { color: totalFill } } },
    { text: totSrvF > 0 ? totSrvF.toLocaleString('en-IN') : '-', options: { bold: true, align: 'right', fill: { color: totalFill } } },
    { text: isSubtotal ? 'Continued...' : (allFloors.length === 0 && (singleBuaSqFt > 0 || singlePlotSqFt > 0) ? 'Verified Metrics' : ''), options: { italic: isSubtotal, color: '475569', fill: { color: totalFill } } },
  ];

  const floorTableData: any[][] = [
    [
      { text: 'Floor Level', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white } },
      { text: isFarOnly ? 'BUA (FAR) (sm)' : 'Approved (sm)', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'right' } },
      { text: isFarOnly ? 'BUA (FAR) (sf)' : 'Approved (sf)', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'right' } },
      { text: hasLeasable ? 'Leasable (sm)' : 'Survey (sm)', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'right' } },
      { text: hasLeasable ? 'Leasable (sf)' : 'Survey (sf)', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'right' } },
      { text: 'Designated Usage', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white } },
    ],
    ...bodyRows,
    totalRow,
  ];

  slide.addTable(floorTableData, {
    x: 0.55,
    y: tableCardY + 0.48,
    w: 6.72,
    colW: [1.52, 0.96, 0.96, 0.96, 0.96, 1.36],
    fontSize: 7.5,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [3, 3, 3, 3],
  });
}

/**
 * 5. SCOPE OF WORK (4 PILLARS in A4 Portrait)
 */
function renderScopeOfWorkSlide(
  pptx: pptxgen,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const pillars: ScopePillar[] =
    Array.isArray(report.metadata.scopePillars) && report.metadata.scopePillars.length > 0
      ? report.metadata.scopePillars
      : [];
  const scopePoints: string[] =
    Array.isArray(report.metadata.scopePoints) && report.metadata.scopePoints.length > 0
      ? report.metadata.scopePoints
      : [];

  const isPointsMode =
    report.metadata.scopeFormat === 'points' ||
    (report.metadata.scopeFormat !== 'pillars' && scopePoints.length > 0 && pillars.length <= 1);

  const subtitle = isPointsMode
    ? `Scope of Technical Due Diligence: ${scopePoints.length} Key Audit Deliverables & Terms of Reference`
    : `Scope of Technical Due Diligence: ${pillars.length} Core Engineering Review Pillars`;

  addSlideHeader(slide, '01', 'Project Brief & Scope of Work', subtitle);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  // Top Scope of Work Intro Box
  slide.addShape('rect', {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    h: 0.68,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });
  slide.addShape('rect', {
    x: 0.56,
    y: 1.15,
    w: 0.06,
    h: 0.22,
    fill: { color: COLORS.gold },
  });
  slide.addText('SCOPE OF WORK & TERMS OF REFERENCE:', {
    x: 0.7,
    y: 1.13,
    w: 4.8,
    h: 0.25,
    fontSize: 9.5,
    bold: true,
    color: COLORS.navy,
    fontFace: FONT_DISPLAY,
  });
  slide.addText('The Scope of work for the Technical Due Diligence (TDD) audit assignment encompasses:', {
    x: 0.56,
    y: 1.4,
    w: 5.0,
    h: 0.24,
    fontSize: 8.2,
    color: COLORS.slateDark,
    fontFace: FONT_BODY,
  });

  // Right count badge
  slide.addShape('rect', {
    x: 5.95,
    y: 1.22,
    w: 1.32,
    h: 0.34,
    fill: { color: 'F1F5F9' },
    line: { color: 'CBD5E1', width: 0.75 },
    rectRadius: 0.04,
  });
  slide.addText(isPointsMode ? `${scopePoints.length} AUDIT POINTS` : `${pillars.length} REVIEW PILLARS`, {
    x: 5.95,
    y: 1.22,
    w: 1.32,
    h: 0.34,
    fontSize: 7.5,
    bold: true,
    color: COLORS.navy,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_BODY,
  });

  if (isPointsMode) {
    if (scopePoints.length === 0) {
      slide.addShape('rect', {
        x: 0.4,
        y: 1.9,
        w: 7.02,
        h: 1.2,
        fill: { color: COLORS.white },
        line: { color: COLORS.borderGray, width: 1 },
        rectRadius: 0.06,
      });
      slide.addText('No scope points defined yet. Add points in Report Inputs.', {
        x: 0.6,
        y: 2.3,
        w: 6.62,
        h: 0.4,
        fontSize: 9,
        italic: true,
        color: COLORS.slateMuted,
        align: 'center',
        fontFace: FONT_BODY,
      });
      return;
    }

    const totalRows = Math.ceil(scopePoints.length / 2);
    const availH = 11.0 - 1.9;
    const gapY = scopePoints.length > 10 ? 0.12 : 0.18;
    const cardH = Math.min(1.55, Math.max(0.75, (availH - (totalRows - 1) * gapY) / totalRows));
    const fontSize = scopePoints.length > 12 ? 7.2 : scopePoints.length > 8 ? 7.8 : 8.2;

    scopePoints.forEach((point, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cardX = 0.4 + col * 3.6;
      const cardY = 1.9 + row * (cardH + gapY);
      const cardW = 3.42;

      slide.addShape('rect', {
        x: cardX,
        y: cardY,
        w: cardW,
        h: cardH,
        fill: { color: COLORS.white },
        line: { color: COLORS.borderGray, width: 0.75 },
        rectRadius: 0.06,
      });

      // Number badge
      slide.addShape('rect', {
        x: cardX + 0.14,
        y: cardY + 0.14,
        w: 0.3,
        h: 0.3,
        fill: { color: COLORS.navy },
        rectRadius: 0.05,
      });
      slide.addText(String(idx + 1), {
        x: cardX + 0.14,
        y: cardY + 0.14,
        w: 0.3,
        h: 0.3,
        fontSize: 8.5,
        bold: true,
        color: COLORS.white,
        align: 'center',
        valign: 'middle',
        fontFace: FONT_DISPLAY,
      });

      slide.addText(point, {
        x: cardX + 0.52,
        y: cardY + 0.12,
        w: cardW - 0.64,
        h: cardH - 0.22,
        fontSize,
        color: COLORS.slateDark,
        fontFace: FONT_BODY,
        lineSpacing: fontSize * 1.35,
        valign: 'top',
      });
    });
    return;
  }

  // Pillars Format Grid (2 columns matching SlideScopeOfWork.tsx)
  if (pillars.length === 0) {
    slide.addShape('rect', {
      x: 0.4,
      y: 1.9,
      w: 7.02,
      h: 1.2,
      fill: { color: COLORS.white },
      line: { color: COLORS.borderGray, width: 1 },
      rectRadius: 0.06,
    });
    slide.addText('No review pillars defined yet. Configure pillars in Report Inputs.', {
      x: 0.6,
      y: 2.3,
      w: 6.62,
      h: 0.4,
      fontSize: 9,
      italic: true,
      color: COLORS.slateMuted,
      align: 'center',
      fontFace: FONT_BODY,
    });
    return;
  }

  const totalRows = Math.max(1, Math.ceil(pillars.length / 2));
  const availH = 11.0 - 1.9;
  const gapY = 0.2;
  const cardH = Math.min(4.4, (availH - (totalRows - 1) * gapY) / totalRows);

  pillars.forEach((pillar, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cardX = 0.4 + col * 3.6;
    const cardY = 1.9 + row * (cardH + gapY);
    const cardW = 3.42;

    slide.addShape('rect', {
      x: cardX,
      y: cardY,
      w: cardW,
      h: cardH,
      fill: { color: COLORS.white },
      line: { color: COLORS.borderGray, width: 1 },
      rectRadius: 0.06,
    });

    // Header band
    slide.addShape('rect', {
      x: cardX,
      y: cardY,
      w: cardW,
      h: 0.4,
      fill: { color: '43637D' },
      rectRadius: 0.06,
    });
    slide.addText(pillar.title.toUpperCase(), {
      x: cardX + 0.14,
      y: cardY + 0.05,
      w: cardW - 0.28,
      h: 0.3,
      fontSize: 8.5,
      bold: true,
      color: COLORS.white,
      valign: 'middle',
      fontFace: FONT_DISPLAY,
    });

    const items = Array.isArray(pillar.items) ? pillar.items : [];
    const bulletText = items.map((it) => `✓  ${it}`).join('\n\n');
    slide.addText(bulletText, {
      x: cardX + 0.14,
      y: cardY + 0.48,
      w: cardW - 0.28,
      h: cardH - (pillar.footerNote ? 0.88 : 0.56),
      fontSize: 7.8,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
      lineSpacing: 11.5,
      valign: 'top',
    });

    if (pillar.footerNote) {
      slide.addText(pillar.footerNote, {
        x: cardX + 0.14,
        y: cardY + cardH - 0.32,
        w: cardW - 0.28,
        h: 0.24,
        fontSize: 7,
        italic: true,
        color: COLORS.slateMuted,
        fontFace: FONT_BODY,
      });
    }
  });
}

/**
 * 6. SITE CONNECTIVITY (A4 Portrait)
 */
async function fetchImageAsDataUrl(url: string): Promise<string | undefined> {
  if (!url) return undefined;
  if (url.startsWith('data:')) return url;
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 20000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(tid);
    if (!res.ok) return undefined;
    if (typeof FileReader !== 'undefined') {
      const blob = await res.blob();
      return await new Promise<string | undefined>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
        reader.onerror = () => resolve(undefined);
        reader.readAsDataURL(blob);
      });
    }
    const ab = await res.arrayBuffer();
    const ct = res.headers.get('content-type') || 'image/jpeg';
    return `data:${ct};base64,${Buffer.from(ab).toString('base64')}`;
  } catch {
    return undefined;
  }
}

function projectToMapBox(
  lat: number,
  lng: number,
  centerLat: number,
  centerLng: number,
  zoom: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
): { x: number; y: number } {
  const worldScale = 256 * Math.pow(2, zoom);
  const toWorldX = (lon: number) => ((lon + 180) / 360) * worldScale;
  const toWorldY = (la: number) => {
    const rad = (la * Math.PI) / 180;
    return ((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2) * worldScale;
  };
  const dxPx = toWorldX(lng) - toWorldX(centerLng);
  const dyPx = toWorldY(lat) - toWorldY(centerLat);
  const pxPerIn = 640 / boxW;
  const rawX = boxX + boxW / 2 + dxPx / pxPerIn;
  const rawY = boxY + boxH / 2 + dyPx / pxPerIn;
  return {
    x: Math.max(boxX + 0.55, Math.min(boxX + boxW - 0.55, rawX)),
    y: Math.max(boxY + 0.4, Math.min(boxY + boxH - 0.4, rawY)),
  };
}

async function renderConnectivitySlide(
  pptx: pptxgen,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number,
  slideItem?: SlideItem
) {
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    slideItem?.sectionNum || '01',
    'Project Brief & Scope of Work',
    slideItem?.title || 'Site Connectivity: Road Network & Transit Links'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const siteLat = report.location?.lat || 28.4595;
  const siteLng = report.location?.lng || 77.0266;
  const projectName = report.metadata.projectName || 'Subject Property';

  const chunkPoints: ConnectivityPoint[] =
    Array.isArray(slideItem?.data?.points) && slideItem.data.points.length > 0
      ? slideItem.data.points
      : Array.isArray(report.location?.transitPoints) && report.location.transitPoints.length > 0
      ? report.location.transitPoints.slice(0, 2)
      : Array.isArray(report.connectivityPoints) && report.connectivityPoints.length > 0
      ? report.connectivityPoints.slice(0, 2)
      : Object.values(
          resolveAllTransitTypesForLocation(siteLat, siteLng, report.location?.formattedAddress || '')
        ).filter((p): p is ConnectivityPoint => Boolean(p)).slice(0, 2);

  const panels = chunkPoints.slice(0, 2);

  const getPanelTitle = (pt: ConnectivityPoint) => {
    switch (pt.type) {
      case 'road': return 'SITE CONNECTIVITY: ACCESS ROAD / HIGHWAY';
      case 'metro': return 'SITE CONNECTIVITY: METRO STATION';
      case 'railway': return 'SITE CONNECTIVITY: RAILWAY STATION';
      case 'airport': return 'SITE CONNECTIVITY: AIRPORT';
      case 'bus': return 'SITE CONNECTIVITY: BUS / TRANSIT HUB';
      default: return `SITE CONNECTIVITY: ${String(pt.type || 'TRANSIT').toUpperCase()}`;
    }
  };

  // Pre-fetch satellite maps in parallel for all panels on this slide
  const panelMeta = panels.map((pt) => {
    const targetLat = typeof pt.lat === 'number' && isFinite(pt.lat) ? pt.lat : siteLat + 0.012;
    const targetLng = typeof pt.lng === 'number' && isFinite(pt.lng) ? pt.lng : siteLng + 0.015;
    const midLat = (siteLat + targetLat) / 2;
    const midLng = (siteLng + targetLng) / 2;
    const distNum = parseFloat(String(pt.distanceKm || '').replace(/[^0-9.]/g, '')) || 2.0;
    const zoom = pt.type === 'road' || distNum < 1.2 ? 15 : distNum < 4 ? 14 : distNum < 10 ? 13 : 12;
    const satUrl = getFullUrl(
      `/api/historical-satellite?lat=${midLat.toFixed(6)}&lng=${midLng.toFixed(6)}&year=2024&zoom=${zoom}`
    );
    return { pt, targetLat, targetLng, midLat, midLng, zoom, satUrl };
  });

  const mapDataUrls = await Promise.all(panelMeta.map((m) => fetchImageAsDataUrl(m.satUrl)));

  for (let idx = 0; idx < panelMeta.length; idx++) {
    const { pt, targetLat, targetLng, midLat, midLng, zoom } = panelMeta[idx];
    const mapDataUrl = mapDataUrls[idx];
    const baseY = idx === 0 ? 1.02 : 5.55;
    const mapX = 0.4;
    const mapY = baseY + 0.3;
    const mapW = 7.02;
    const mapH = 3.25;

    slide.addText(getPanelTitle(pt), {
      x: 0.4,
      y: baseY,
      w: 7.02,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: COLORS.navy,
      fontFace: FONT_DISPLAY,
    });

    if (mapDataUrl) {
      safeAddImage(slide, {
        data: mapDataUrl,
        x: mapX,
        y: mapY,
        w: mapW,
        h: mapH,
        sizing: { type: 'cover', w: mapW, h: mapH },
      });
    } else {
      slide.addShape('rect', {
        x: mapX,
        y: mapY,
        w: mapW,
        h: mapH,
        fill: { color: 'E2E8F0' },
        line: { color: 'CBD5E1', width: 1 },
      });
    }

    // Thin border around map
    slide.addShape('rect', {
      x: mapX,
      y: mapY,
      w: mapW,
      h: mapH,
      fill: { type: 'none' },
      line: { color: '94A3B8', width: 0.75 },
    });

    const sPos = projectToMapBox(siteLat, siteLng, midLat, midLng, zoom, mapX, mapY, mapW, mapH);
    const tPos = projectToMapBox(targetLat, targetLng, midLat, midLng, zoom, mapX, mapY, mapW, mapH);

    // Editable Dashed Route Line between Site and Target
    slide.addShape('line', {
      x: Math.min(sPos.x, tPos.x),
      y: Math.min(sPos.y, tPos.y),
      w: Math.max(0.05, Math.abs(tPos.x - sPos.x)),
      h: Math.max(0.05, Math.abs(tPos.y - sPos.y)),
      flipH: (tPos.x < sPos.x) !== (tPos.y < sPos.y),
      line: { color: '2563EB', width: 2.2, dashType: 'dash' },
    });

    // Site Pin & Label
    slide.addShape('ellipse', {
      x: sPos.x - 0.08,
      y: sPos.y - 0.08,
      w: 0.16,
      h: 0.16,
      fill: { color: 'DC2626' },
      line: { color: 'FFFFFF', width: 1.5 },
    });
    const sLabelW = Math.min(2.1, Math.max(1.2, projectName.length * 0.075));
    const sLabelX = Math.max(mapX + 0.08, Math.min(mapX + mapW - sLabelW - 0.08, sPos.x - sLabelW / 2));
    const sLabelY = Math.max(mapY + 0.08, sPos.y - 0.36);
    slide.addShape('roundRect', {
      x: sLabelX,
      y: sLabelY,
      w: sLabelW,
      h: 0.24,
      fill: { color: 'FEF2F2' },
      line: { color: 'DC2626', width: 1 },
      rectRadius: 0.06,
    });
    slide.addText(projectName, {
      x: sLabelX,
      y: sLabelY,
      w: sLabelW,
      h: 0.24,
      fontSize: 7,
      bold: true,
      color: '991B1B',
      align: 'center',
      valign: 'middle',
      fontFace: FONT_BODY,
    });

    // Target Transit Pin & Label
    slide.addShape('ellipse', {
      x: tPos.x - 0.08,
      y: tPos.y - 0.08,
      w: 0.16,
      h: 0.16,
      fill: { color: '1D4ED8' },
      line: { color: 'FFFFFF', width: 1.5 },
    });
    const tName = pt.name || 'Transit Point';
    const tLabelW = Math.min(2.3, Math.max(1.25, tName.length * 0.075));
    const tLabelX = Math.max(mapX + 0.08, Math.min(mapX + mapW - tLabelW - 0.08, tPos.x - tLabelW / 2));
    const tLabelY = Math.min(mapY + mapH - 0.3, tPos.y + 0.12);
    slide.addShape('roundRect', {
      x: tLabelX,
      y: tLabelY,
      w: tLabelW,
      h: 0.24,
      fill: { color: 'FFFFFF' },
      line: { color: '1D4ED8', width: 1 },
      rectRadius: 0.06,
    });
    slide.addText(tName, {
      x: tLabelX,
      y: tLabelY,
      w: tLabelW,
      h: 0.24,
      fontSize: 7,
      bold: true,
      color: '1E3A8A',
      align: 'center',
      valign: 'middle',
      fontFace: FONT_BODY,
    });

    // Distance & Time Badge at Midpoint
    const distLabel = pt.distanceKm || '';
    const timeLabel = pt.travelTime || '';
    const badgeText = [distLabel, timeLabel].filter(Boolean).join(' • ') || 'Verified Route';
    const badgeX = Math.max(mapX + 0.1, Math.min(mapX + mapW - 1.5, (sPos.x + tPos.x) / 2 - 0.7));
    const badgeY = Math.max(mapY + 0.1, Math.min(mapY + mapH - 0.3, (sPos.y + tPos.y) / 2 - 0.12));
    slide.addShape('roundRect', {
      x: badgeX,
      y: badgeY,
      w: 1.4,
      h: 0.24,
      fill: { color: '1B2A4A' },
      line: { color: COLORS.gold, width: 0.75 },
      rectRadius: 0.06,
    });
    slide.addText(badgeText, {
      x: badgeX,
      y: badgeY,
      w: 1.4,
      h: 0.24,
      fontSize: 7,
      bold: true,
      color: COLORS.white,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_BODY,
    });

    // Bullet Description below map
    const fallbackDesc = pt.type === 'road'
      ? `The ${projectName} has direct road connectivity via ${tName}${distLabel ? ` (${distLabel})` : ''}${timeLabel ? `, approx. ${timeLabel} drive` : ''}.`
      : `Nearest ${pt.type || 'transit'} connectivity to ${projectName} is ${tName}, located approx. ${distLabel || 'nearby'}${timeLabel ? ` (${timeLabel})` : ''} by road.`;
    slide.addText(`•  ${pt.customDescription || pt.routeSummary || fallbackDesc}`, {
      x: 0.4,
      y: mapY + mapH + 0.1,
      w: 7.02,
      h: 0.55,
      fontSize: 8.2,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
      lineSpacing: 12,
      valign: 'top',
    });

    if (idx === 0 && panels.length > 1) {
      slide.addShape('line', {
        x: 0.4,
        y: 5.38,
        w: 7.02,
        h: 0,
        line: { color: 'E2E8F0', width: 1 },
      });
    }
  }
}

/**
 * 7. SITE LAYOUT & GENERAL OBSERVATIONS (A4 Portrait)
 */
function renderSiteLayoutSlide(
  pptx: pptxgen,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  addSlideHeader(slide, '01', 'Project Brief & Scope of Work', 'Site Layout & General Observations');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const meta = report.metadata;
  const property = report.property;
  const identity = report.identity;
  const docs = report.documents || [];

  const uploadedSiteLayoutDoc = [...docs].reverse().find(
    (d) =>
      d.fileUrl &&
      d.fileUrl.startsWith('data:image/') &&
      (d.placementTarget === 'site_layout' || (d.placementLabel || '').toLowerCase().includes('site layout'))
  );
  const hasUploadedDrawing = Boolean(uploadedSiteLayoutDoc?.fileUrl);

  const projectName = (meta.projectName || identity?.projectName || '').trim() || 'Subject Property';
  const propertyType = (meta.propertyType || property?.propertyType || 'Commercial Building').trim();
  const floorConfigText = (meta.floorConfiguration || 'Multi-level structure').trim();
  const buildingStatus = identity?.currentStatus || 'Operational';
  const constructedScope = property?.constructedScope?.trim() || identity?.propertySubtype?.trim() || propertyType;

  const floorRecords = property?.floorRecords || [];
  const buaSqFt =
    property?.builtUpAreaSqFt && property.builtUpAreaSqFt > 0
      ? property.builtUpAreaSqFt
      : floorRecords.reduce((sum, f) => sum + (Number(f.surveyAreaSqFt) || Number(f.approvedAreaSqFt) || 0), 0);
  const buaText = buaSqFt > 0
    ? `The building has a built-up area of ${(buaSqFt / 10.763995).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Sqm i.e. ${buaSqFt.toLocaleString('en-IN')} SqFt as shared by the Developer.`
    : 'Built-up area details are recorded in the Floor Level Schedule.';

  const leasableSqFt = Number(property?.leasableAreaSqFt) || 0;
  const leasableText = leasableSqFt > 0
    ? `The Leasable area is ${(leasableSqFt / 10.763995).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Sqm i.e. ${leasableSqFt.toLocaleString('en-IN')} SqFt.`
    : 'Leasable area breakup is subject to developer confirmation.';

  const rawHeight = meta.buildingHeightMeters || property?.buildingHeightMeters;
  const heightText = rawHeight
    ? `The maximum building height from Road lvl. (+/- 0.0 Lvl) is ${rawHeight} Mts.`
    : 'Building height conforms to sanctioned drawing limits from Road Level.';

  const floorToFloor = property?.typicalFloorHeightMeters || 4;
  const rampSlope = (property?.rampSlope || '1:12').trim();

  const layoutPoints = [
    `•  ${projectName} is a ${propertyType}. Configuration is ${floorConfigText}.`,
    `•  Building status: ${buildingStatus}.`,
    `•  Presently as per Sanctioned scheme, ${constructedScope} is constructed at Site.`,
    `•  ${buaText}`,
    `•  ${leasableText}`,
    `•  ${heightText}`,
    `•  Floor to floor height: ${floorToFloor} Mts for typical floor levels.`,
    `•  Access ramps to the Entrance are designed in ${rampSlope} slope.`,
  ];

  // Top General Observations Card
  const obsH = hasUploadedDrawing ? 4.35 : 9.6;
  slide.addShape('rect', {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    h: obsH,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });
  slide.addText('GENERAL OBSERVATIONS', {
    x: 0.6,
    y: 1.22,
    w: 6.62,
    h: 0.3,
    fontSize: 10,
    bold: true,
    color: COLORS.navy,
    fontFace: FONT_DISPLAY,
  });
  slide.addShape('rect', {
    x: 0.6,
    y: 1.54,
    w: 6.62,
    h: 0.015,
    fill: { color: 'E2E8F0' },
  });

  slide.addText(layoutPoints.join('\n\n'), {
    x: 0.6,
    y: 1.68,
    w: 6.62,
    h: obsH - 0.8,
    fontSize: hasUploadedDrawing ? 8.2 : 9.2,
    color: COLORS.slateDark,
    fontFace: FONT_BODY,
    lineSpacing: hasUploadedDrawing ? 13 : 16,
    valign: 'top',
  });

  // Bottom Uploaded Site Drawing (only if user uploaded a site_layout drawing)
  if (hasUploadedDrawing && uploadedSiteLayoutDoc?.fileUrl) {
    const imgCardY = 5.6;
    const imgCardH = 5.4;
    slide.addShape('rect', {
      x: 0.4,
      y: imgCardY,
      w: 7.02,
      h: imgCardH,
      fill: { color: COLORS.white },
      line: { color: COLORS.borderGray, width: 1 },
      rectRadius: 0.06,
    });
    safeAddImage(slide, {
      data: uploadedSiteLayoutDoc.fileUrl,
      x: 0.55,
      y: imgCardY + 0.15,
      w: 6.72,
      h: imgCardH - 0.3,
      sizing: { type: 'contain', w: 6.72, h: imgCardH - 0.3 },
    });
  }
}

/**
 * 8. TIMELINE PROGRESSION: GOOGLE IMAGERY (A4 Portrait matching Reference PPTX Slides 8-12)
 */
function renderTimelineSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  addSlideHeader(slide, '01', 'Project Brief & Scope of Work', 'Timeline Tracking: Google Imagery');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const m1 = slideItem.data?.m1 || report.timelineMilestones?.[0] || {
    dateLabel: 'December 2009',
    imageUrl: '/sample-media/image9.png',
    notes: [
      'The Image shows Deep Excavation in the Hotel Land Parcel. There is a Direct access provided from road.',
      'Small structure near the Proposed Hotel.',
      'Energy Center Block – Same is not part of the Completion Drawings package.',
      'No Satellite data is available before Dec 2009.',
    ],
  };

  const m2 = slideItem.data?.m2 || report.timelineMilestones?.[1] || {
    dateLabel: 'October 2010',
    imageUrl: '/sample-media/image10.png',
    notes: [
      'The Image shows Filled up area in the Hotel Land Parcel with some vegetation.',
    ],
  };

  // Section Sub-title Header
  slide.addText('PROJECT BRIEF & SCOPE OF WORK', {
    x: 0.4,
    y: 0.95,
    w: 7.02,
    h: 0.2,
    fontSize: 7.5,
    bold: true,
    color: COLORS.slateMuted,
    fontFace: FONT_DISPLAY,
  });
  slide.addText('TIMELINE TRACKING: GOOGLE IMAGERY', {
    x: 0.4,
    y: 1.12,
    w: 7.02,
    h: 0.28,
    fontSize: 11,
    bold: true,
    color: COLORS.navy,
    fontFace: FONT_BODY,
  });

  // PANEL 1: Top Capture
  safeAddImage(slide, {
    path: getFullUrl(m1.imageUrl || '/sample-media/image9.png'),
    x: 0.4,
    y: 1.45,
    w: 7.02,
    h: 3.1,
    placeholderText: `Satellite Capture ${m1.dateLabel}`,
  });

  // Panel 1: Render boundary box if points exist
  if (m1.boundaryPoints && m1.boundaryPoints.length > 1) {
    const xs = m1.boundaryPoints.map((p: any) => p.x);
    const ys = m1.boundaryPoints.map((p: any) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    slide.addShape('rect', {
      x: 0.4 + (minX / 100) * 7.02,
      y: 1.45 + (minY / 100) * 3.1,
      w: ((maxX - minX) / 100) * 7.02,
      h: ((maxY - minY) / 100) * 3.1,
      line: { color: 'DC2626', width: 1.5, dashType: 'dash' },
      fill: { color: 'DC2626', transparency: 88 },
    });
  }

  // Panel 1: Render pins
  if (m1.pins && m1.pins.length > 0) {
    m1.pins.forEach((p: any) => {
      const pinX = 0.4 + (p.x / 100) * 7.02 - 0.11;
      const pinY = 1.45 + (p.y / 100) * 3.1 - 0.11;
      slide.addShape('ellipse', {
        x: pinX,
        y: pinY,
        w: 0.22,
        h: 0.22,
        fill: { color: 'FFFFFF' },
        line: { color: 'DC2626', width: 1.5 },
      });
      slide.addText(String(p.label || p.id), {
        x: pinX,
        y: pinY,
        w: 0.22,
        h: 0.22,
        fontSize: 7.5,
        bold: true,
        color: 'DC2626',
        align: 'center',
        valign: 'middle',
      });
    });
  }

  // Date banner at bottom-left corner of top image
  slide.addShape('rect', {
    x: 0.4,
    y: 4.22,
    w: 1.85,
    h: 0.33,
    fill: { color: 'E2E8F0' },
    line: { color: 'CBD5E1', width: 1 },
  });
  slide.addText(m1.dateLabel || 'December 2009', {
    x: 0.45,
    y: 4.24,
    w: 1.75,
    h: 0.29,
    fontSize: 9.5,
    bold: true,
    color: '1E3A8A',
    fontFace: FONT_BODY,
    valign: 'middle',
  });

  // Panel 1 Numbered Notes below image
  const rawNotes1: string[] =
    m1.notes && m1.notes.length > 0
      ? m1.notes
      : [m1.observedChange || 'Site progression observed'];
  const notes1Formatted = rawNotes1.map((n, idx) => `${idx + 1}.  ${n}`).join('\n');
  slide.addText(notes1Formatted, {
    x: 0.4,
    y: 4.65,
    w: 7.02,
    h: 1.35,
    fontSize: 8,
    color: COLORS.slateDark,
    fontFace: FONT_BODY,
    lineSpacing: 13,
  });

  // PANEL 2: Bottom Capture
  safeAddImage(slide, {
    path: getFullUrl(m2.imageUrl || '/sample-media/image10.png'),
    x: 0.4,
    y: 6.15,
    w: 7.02,
    h: 3.1,
    placeholderText: `Satellite Capture ${m2.dateLabel}`,
  });

  // Panel 2: Render boundary box if points exist
  if (m2.boundaryPoints && m2.boundaryPoints.length > 1) {
    const xs = m2.boundaryPoints.map((p: any) => p.x);
    const ys = m2.boundaryPoints.map((p: any) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    slide.addShape('rect', {
      x: 0.4 + (minX / 100) * 7.02,
      y: 6.15 + (minY / 100) * 3.1,
      w: ((maxX - minX) / 100) * 7.02,
      h: ((maxY - minY) / 100) * 3.1,
      line: { color: 'DC2626', width: 1.5, dashType: 'dash' },
      fill: { color: 'DC2626', transparency: 88 },
    });
  }

  // Panel 2: Render pins
  if (m2.pins && m2.pins.length > 0) {
    m2.pins.forEach((p: any) => {
      const pinX = 0.4 + (p.x / 100) * 7.02 - 0.11;
      const pinY = 6.15 + (p.y / 100) * 3.1 - 0.11;
      slide.addShape('ellipse', {
        x: pinX,
        y: pinY,
        w: 0.22,
        h: 0.22,
        fill: { color: 'FFFFFF' },
        line: { color: 'DC2626', width: 1.5 },
      });
      slide.addText(String(p.label || p.id), {
        x: pinX,
        y: pinY,
        w: 0.22,
        h: 0.22,
        fontSize: 7.5,
        bold: true,
        color: 'DC2626',
        align: 'center',
        valign: 'middle',
      });
    });
  }

  // Date banner at bottom-left corner of bottom image
  slide.addShape('rect', {
    x: 0.4,
    y: 8.92,
    w: 1.85,
    h: 0.33,
    fill: { color: 'E2E8F0' },
    line: { color: 'CBD5E1', width: 1 },
  });
  slide.addText(m2.dateLabel || 'October 2010', {
    x: 0.45,
    y: 8.94,
    w: 1.75,
    h: 0.29,
    fontSize: 9.5,
    bold: true,
    color: '1E3A8A',
    fontFace: FONT_BODY,
    valign: 'middle',
  });

  // Panel 2 Numbered Notes below image
  const rawNotes2: string[] =
    m2.notes && m2.notes.length > 0
      ? m2.notes
      : [m2.observedChange || 'Site progression observed'];
  const notes2Formatted = rawNotes2.map((n, idx) => `${idx + 1}.  ${n}`).join('\n');
  slide.addText(notes2Formatted, {
    x: 0.4,
    y: 9.35,
    w: 7.02,
    h: 1.35,
    fontSize: 8,
    color: COLORS.slateDark,
    fontFace: FONT_BODY,
    lineSpacing: 13,
  });
}

/**
 * 9. EXECUTIVE SUMMARY RISK MATRIX (A4 Portrait)
 */
function renderExecSummarySlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const category = slideItem.data?.category || 'ARCHITECTURE & MEP';
  addSlideHeader(slide, '02', 'Executive Summary', `Key Observations Summary Table — ${category}`);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const obs: RiskObservation[] = slideItem.data?.obs || [];

  const tableData: any[][] = [
    [
      { text: 'Sl.', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white, align: 'center' } },
      { text: 'Section', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Description / Finding', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Way Forward / Action Plan', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Risk', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white, align: 'center' } },
    ],
    ...obs.slice(0, 8).map((row, idx) => {
      const risk = (row.riskRating || row.risk || 'Low').toUpperCase();
      const isHigh = risk.includes('HIGH');
      const isMed = risk.includes('MED');

      return [
        { text: String(row.slNo || idx + 1), options: { align: 'center', bold: true, color: COLORS.slateMuted, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: row.section || row.discipline || 'General', options: { bold: true, color: COLORS.navy, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: (row as any).description || (row as any).observation || (row as any).observationText || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: (row as any).wayForward || (row as any).recommendation || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        {
          text: risk,
          options: {
            bold: true,
            align: 'center',
            color: isHigh ? COLORS.riskHighText : isMed ? COLORS.riskMedText : COLORS.riskLowText,
            fill: { color: isHigh ? COLORS.riskHighBg : isMed ? COLORS.riskMedBg : COLORS.riskLowBg },
          },
        },
      ];
    }),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    colW: [0.5, 1.3, 2.4, 2.02, 0.8],
    fontSize: 8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [3, 4, 3, 4],
  });
}

/**
 * 10. OBSERVATION / DEFECT SLIDE (A4 Portrait)
 */
function renderObservationSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const obs = slideItem.data?.observation || {};
  const secNum = slideItem.sectionNum || '03';
  const secTitle = slideItem.data?.sectionTitle || 'Architecture / Structure';

  addSlideHeader(slide, secNum, secTitle, `Defect Finding #${obs.slNo || 1} — ${obs.category || obs.discipline || 'Observation'}`);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  // Top Photo Frame
  slide.addShape('rect', {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    h: 4.8,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });

  safeAddImage(slide, {
    path: getFullUrl(obs.photoUrl || obs.beforePhoto || '/sample-media/image100.jpeg'),
    x: 0.55,
    y: 1.2,
    w: 6.72,
    h: 3.8,
    placeholderText: 'Observation Snag Photographic Evidence',
  });

  // Photo Caption
  slide.addShape('rect', {
    x: 0.55,
    y: 5.08,
    w: 6.72,
    h: 0.65,
    fill: { color: COLORS.slateBg },
    line: { color: COLORS.borderGray, width: 0.5 },
    rectRadius: 0.04,
  });
  slide.addText(`Location: ${obs.location || 'Site Wide'}  •  Discipline: ${obs.discipline || 'Civil / Architecture'}  •  Snag #${obs.slNo || 1}`, {
    x: 0.7,
    y: 5.15,
    w: 6.4,
    h: 0.5,
    fontSize: 8,
    bold: true,
    color: COLORS.navy,
    fontFace: FONT_DISPLAY,
  });

  // Bottom Engineering Findings Box
  slide.addShape('rect', {
    x: 0.4,
    y: 6.0,
    w: 7.02,
    h: 5.0,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });

  const risk = (obs.risk || obs.riskRating || 'Medium').toUpperCase();
  const isHigh = risk.includes('HIGH');
  const isMed = risk.includes('MED');

  slide.addShape('rect', {
    x: 0.4,
    y: 6.0,
    w: 7.02,
    h: 0.4,
    fill: { color: isHigh ? COLORS.riskHighBg : isMed ? COLORS.riskMedBg : COLORS.riskLowBg },
    rectRadius: 0.06,
  });
  slide.addText(`RISK LEVEL: ${risk}  •  PRIORITY: ${obs.priority || 'Short Term'}`, {
    x: 0.6,
    y: 6.05,
    w: 6.6,
    h: 0.3,
    fontSize: 9,
    bold: true,
    color: isHigh ? COLORS.riskHighText : isMed ? COLORS.riskMedText : COLORS.riskLowText,
    fontFace: FONT_BODY,
  });

  const detailBlocks = [
    { title: 'OBSERVED DEFECT / SNAG DESCRIPTION', content: obs.observationText || obs.issue || obs.observation || '—' },
    { title: 'ROOT CAUSE & IMPACT ANALYSIS', content: obs.rootCause || obs.impact || 'Material degradation, lack of scheduled preventive maintenance, or weathering exposure.' },
    { title: 'ENGINEERING REMEDIAL RECOMMENDATION', content: obs.recommendation || obs.wayForward || '—' },
  ];

  detailBlocks.forEach((blk, idx) => {
    const blkY = 6.55 + idx * 1.15;
    slide.addText(blk.title, {
      x: 0.6,
      y: blkY,
      w: 6.6,
      h: 0.22,
      fontSize: 8,
      bold: true,
      color: COLORS.navy,
      fontFace: FONT_DISPLAY,
    });
    slide.addText(blk.content, {
      x: 0.6,
      y: blkY + 0.22,
      w: 6.6,
      h: 0.85,
      fontSize: 8,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
      lineSpacing: 13,
    });
  });

  // Cost to Cure Box
  slide.addShape('rect', {
    x: 0.6,
    y: 10.15,
    w: 6.62,
    h: 0.7,
    fill: { color: COLORS.navy },
    rectRadius: 0.05,
  });
  slide.addText(`ESTIMATED COST TO CURE: ${formatINR(obs.estimatedCostINR || obs.cost)}`, {
    x: 0.8,
    y: 10.25,
    w: 6.2,
    h: 0.5,
    fontSize: 11,
    bold: true,
    color: COLORS.gold,
    fontFace: FONT_BODY,
  });
}

/**
 * 10.1 ARCHITECTURAL / GENERAL PHOTOGRAPHIC OBSERVATION SLIDE (A4 Portrait)
 */
function renderArchPhotoObservationSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const page = slideItem.data?.page || {};
  const items = page.items || [];
  const totalItems = items.length;
  const secNum = slideItem.sectionNum || '03';
  const secTitle = 'Architecture / Structure';

  addSlideHeader(slide, secNum, secTitle, page.heading || 'General Photographic Observations');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  if (totalItems === 0) return;

  const isTextOnly = totalItems > 0 && items.every((it: any) => !it.imageUrl);
  if (isTextOnly) {
    let currentY = 1.3;
    const cardW = 7.02;
    const cardX = 0.4;

    items.forEach((item: any, idx: number) => {
      const text = item.caption || item.text || '';
      slide.addShape('rect', {
        x: cardX,
        y: currentY,
        w: cardW,
        h: 1.15,
        fill: { color: 'F8FAFC' },
        line: { color: COLORS.borderGray, width: 0.5 },
      });
      slide.addShape('rect', {
        x: cardX + 0.2,
        y: currentY + 0.2,
        w: 0.35,
        h: 0.35,
        fill: { color: '43637D' },
        line: { color: '43637D', width: 0.5 },
      });
      slide.addText(String(idx + 1), {
        x: cardX + 0.2,
        y: currentY + 0.2,
        w: 0.35,
        h: 0.35,
        align: 'center',
        valign: 'middle',
        fontSize: 10,
        bold: true,
        color: 'FFFFFF',
      });
      slide.addText(text, {
        x: cardX + 0.7,
        y: currentY + 0.15,
        w: cardW - 0.9,
        h: 0.85,
        fontSize: 11,
        color: COLORS.slateDark,
        valign: 'top',
      });
      currentY += 1.15 + 0.25;
    });
    return;
  }

  const rows: any[][] = [];
  if (totalItems === 1) {
    rows.push(items);
  } else if (totalItems === 2) {
    // 2 stacked rows on portrait page for large, crisp photos
    rows.push([items[0]]);
    rows.push([items[1]]);
  } else if (totalItems === 3) {
    // 2 on top row, 1 centered on bottom row
    rows.push(items.slice(0, 2));
    rows.push(items.slice(2, 3));
  } else if (totalItems === 4) {
    rows.push(items.slice(0, 2));
    rows.push(items.slice(2, 4));
  } else if (totalItems === 5) {
    rows.push(items.slice(0, 3));
    rows.push(items.slice(3, 5));
  } else if (totalItems === 6) {
    rows.push(items.slice(0, 3));
    rows.push(items.slice(3, 6));
  } else if (totalItems === 7) {
    rows.push(items.slice(0, 3));
    rows.push(items.slice(3, 5));
    rows.push(items.slice(5, 7));
  } else if (totalItems === 8) {
    rows.push(items.slice(0, 4));
    rows.push(items.slice(4, 8));
  } else {
    const c = page.gridCols || 3;
    for (let i = 0; i < totalItems; i += c) {
      rows.push(items.slice(i, i + c));
    }
  }

  const numRows = rows.length;
  const availHeight = 9.5;
  const availWidth = 7.02;
  const gap = 0.15;
  const rowH = availHeight / numRows;

  rows.forEach((rowItems, rIdx) => {
    const colCount = rowItems.length;
    let colW = (availWidth - (colCount - 1) * gap) / colCount;
    let rowStartX = 0.4;
    let imgH = rowH - 0.75;

    // Special balanced sizing & centering based on image count
    if (totalItems === 1) {
      colW = 6.8;
      imgH = Math.min(rowH - 0.75, 8.0);
      rowStartX = 0.4 + (availWidth - colW) / 2;
    } else if (totalItems === 2) {
      colW = 5.4;
      imgH = Math.min(imgH, 3.4);
      rowStartX = 0.4 + (availWidth - colW) / 2;
    } else if (totalItems === 3 && colCount === 1) {
      // Row 1 of 3 images: match width of the 2-column cards in Row 0 and center
      const twoColW = (availWidth - gap) / 2;
      colW = twoColW;
      rowStartX = 0.4 + (availWidth - colW) / 2;
    } else if (totalItems === 5 && colCount === 2) {
      // Row 1 of 5 images: match width of 3-column cards in Row 0 and center
      const threeColW = (availWidth - 2 * gap) / 3;
      colW = threeColW;
      const pairW = 2 * colW + gap;
      rowStartX = 0.4 + (availWidth - pairW) / 2;
    }

    const startY = 1.1 + rIdx * rowH + (rowH - (imgH + 0.75)) / 2;

    rowItems.forEach((item: any, cIdx: number) => {
      const startX = rowStartX + cIdx * (colW + gap);
      const isDrawing = totalItems === 1 || /(?:Plan|Diagram|Layout|Elevation|Drawing)/i.test(page.heading || '');

      if (item.imageUrl) {
        safeAddImage(slide, {
          path: getFullUrl(item.imageUrl),
          x: startX,
          y: startY,
          w: colW,
          h: imgH,
          placeholderText: 'Observation Photographic Evidence',
          sizing: isDrawing ? { type: 'contain', w: colW, h: imgH } : undefined,
        });
      } else {
        slide.addShape('rect', {
          x: startX,
          y: startY,
          w: colW,
          h: imgH,
          fill: { color: COLORS.slateBg },
          line: { color: COLORS.borderGray, width: 0.5 },
        });
        slide.addText('Observation Photographic Evidence', {
          x: startX,
          y: startY + imgH / 2 - 0.2,
          w: colW,
          h: 0.4,
          align: 'center',
          fontSize: 8,
          color: COLORS.slateMuted,
        });
      }

      slide.addShape('rect', {
        x: startX,
        y: startY + imgH + 0.05,
        w: colW,
        h: 0.6,
        fill: { color: 'D9D9D9' },
        line: { color: COLORS.borderGray, width: 0.5 },
      });
      slide.addText(item.caption || '—', {
        x: startX + 0.05,
        y: startY + imgH + 0.08,
        w: colW - 0.1,
        h: 0.52,
        fontSize: 7.5,
        bold: true,
        color: '111827',
        align: 'left',
        valign: 'middle',
      });
    });
  });
}

/**
 * 11. BEFORE / AFTER RECTIFICATION SLIDE (A4 Portrait)
 */
function renderBeforeAfterSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d = slideItem.data || {};
  addSlideHeader(slide, '03', 'Architecture / Structure', `Before vs After Rectification — ${d.title || 'Civil Defect'}`);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  // Before Photo
  slide.addShape('rect', {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    h: 3.5,
    fill: { color: COLORS.white },
    line: { color: 'DC2626', width: 1.5 },
    rectRadius: 0.06,
  });
  slide.addText('INITIAL DEFECT (BEFORE INSPECTION)', {
    x: 0.55,
    y: 1.15,
    w: 6.7,
    h: 0.25,
    fontSize: 8.5,
    bold: true,
    color: 'DC2626',
    fontFace: FONT_BODY,
  });
  safeAddImage(slide, {
    path: getFullUrl(d.beforePhoto || '/sample-media/image100.jpeg'),
    x: 0.55,
    y: 1.45,
    w: 6.72,
    h: 3.0,
    placeholderText: 'Initial Defect Photo (Before)',
  });

  // After Photo
  slide.addShape('rect', {
    x: 0.4,
    y: 4.75,
    w: 7.02,
    h: 3.5,
    fill: { color: COLORS.white },
    line: { color: '059669', width: 1.5 },
    rectRadius: 0.06,
  });
  slide.addText('RECTIFIED / BENCHMARK STANDARD (AFTER)', {
    x: 0.55,
    y: 4.85,
    w: 6.7,
    h: 0.25,
    fontSize: 8.5,
    bold: true,
    color: '059669',
    fontFace: FONT_BODY,
  });
  safeAddImage(slide, {
    path: getFullUrl(d.afterPhoto || '/sample-media/image102.jpeg'),
    x: 0.55,
    y: 5.15,
    w: 6.72,
    h: 3.0,
    placeholderText: 'Rectified Standard Photo (After)',
  });

  // Bottom Notes
  slide.addShape('rect', {
    x: 0.4,
    y: 8.45,
    w: 7.02,
    h: 2.55,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });
  slide.addText(`Location: ${d.location || 'Site Wide'}  •  Discipline: ${d.category || 'Architecture'}`, {
    x: 0.6,
    y: 8.55,
    w: 6.6,
    h: 0.25,
    fontSize: 8.5,
    bold: true,
    color: COLORS.navy,
    fontFace: FONT_BODY,
  });
  slide.addText(`Pre-Inspection Defect: ${d.issue || 'Material degradation or water seepage observed.'}\n\nRectification Scope: ${d.recommendation || 'Complete PU grouting, elastomeric coating, and surface refinishing completed as per VVA specifications.'}`, {
    x: 0.6,
    y: 8.85,
    w: 6.6,
    h: 2.0,
    fontSize: 8,
    color: COLORS.slateDark,
    fontFace: FONT_BODY,
    lineSpacing: 14,
  });
}

/**
 * 12. COST ASSESSMENT SLIDE (A4 Portrait)
 */
function renderCostAssessmentSlide(
  pptx: pptxgen,
  report: FullTDDReport,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  addSlideHeader(slide, '05', 'Cost Assessment & CAPEX Budgeting', 'Itemized Cost-to-Cure & Lifecycle Upgrade Budget Projections');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const costs = report.costAssessments || [];
  const totalCost = costs.reduce((sum, c) => sum + (c.estimatedCostINR || c.totalEstimatedCostINR || 0), 0);

  const tableData: any[][] = [
    [
      { text: 'Sl.', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white, align: 'center' } },
      { text: 'Category', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Discipline', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Description of Remedial Works', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Cost (INR)', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white, align: 'right' } },
    ],
    ...costs.slice(0, 10).map((c, idx) => [
      { text: String(c.slNo || idx + 1), options: { align: 'center', bold: true, color: COLORS.slateMuted, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: c.category || c.priority || 'Immediate', options: { bold: true, color: COLORS.navy, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: c.discipline || 'Civil', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: c.description || 'Remediation works', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: formatINR(c.estimatedCostINR || c.totalEstimatedCostINR), options: { align: 'right', bold: true, color: COLORS.navy, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
    ]),
    [
      { text: '', options: { fill: { color: COLORS.slateBg } } },
      { text: 'TOTAL CAPEX', options: { bold: true, color: COLORS.navy, fill: { color: COLORS.slateBg } } },
      { text: '', options: { fill: { color: COLORS.slateBg } } },
      { text: 'All Remedial Upgrades Total', options: { bold: true, color: COLORS.slateDark, fill: { color: COLORS.slateBg } } },
      { text: formatINR(totalCost), options: { align: 'right', bold: true, color: 'DC2626', fill: { color: COLORS.slateBg } } },
    ],
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    colW: [0.5, 1.3, 1.2, 2.52, 1.5],
    fontSize: 8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [3, 4, 3, 4],
  });
}

/**
 * 13. ABBREVIATIONS & GLOSSARY (A4 Portrait)
 */
function renderAbbreviationsSlide(
  pptx: pptxgen,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  addSlideHeader(slide, '06', 'Abbreviations & Glossary', 'Standard Engineering Terminology & Acronyms');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const abbrList = [
    ['AHU', 'Air Handling Unit', 'NBC', 'National Building Code 2016'],
    ['AMC', 'Annual Maintenance Contract', 'NOC', 'No Objection Certificate'],
    ['ARD', 'Automatic Rescue Device', 'PCB', 'Pollution Control Board'],
    ['BMS', 'Building Management System', 'PHE', 'Public Health Engineering'],
    ['BUA', 'Built Up Area', 'RCC', 'Reinforced Cement Concrete'],
    ['CAPEX', 'Capital Expenditure', 'RUL', 'Remaining Useful Life'],
    ['CFM', 'Cubic Feet per Minute', 'STP', 'Sewage Treatment Plant'],
    ['CCTV', 'Closed Circuit Television', 'TDD', 'Technical Due Diligence'],
    ['DG', 'Diesel Generator Set', 'THD', 'Total Harmonic Distortion'],
    ['FSI', 'Floor Space Index', 'TR', 'Tons of Refrigeration'],
    ['HT/LT', 'High Tension / Low Tension', 'VFD', 'Variable Frequency Drive'],
    ['IAQ', 'Indoor Air Quality', 'WTP', 'Water Treatment Plant'],
  ];

  const tableData: any[][] = [
    [
      { text: 'Abbr.', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Full Form Description', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Abbr.', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
      { text: 'Full Form Description', options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white } },
    ],
    ...abbrList.map((row, idx) => [
      { text: row[0], options: { bold: true, color: COLORS.navy, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: row[1], options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: row[2], options: { bold: true, color: COLORS.navy, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: row[3], options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
    ]),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    colW: [1.0, 2.51, 1.0, 2.51],
    fontSize: 8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [3, 4, 3, 4],
  });
}

/**
 * 14. DISCLAIMER & LEGAL NOTES (A4 Portrait)
 */
function renderDisclaimerSlide(
  pptx: pptxgen,
  report: FullTDDReport,
  _pageNum: number,
  _totalPages: number
) {
  const slide = pptx.addSlide();
  const company = (report.metadata.consultantName || report.metadata.companyName || currentCompanyName || 'VVA Design Studio').trim() || 'VVA Design Studio';

  // Full Dark Slate Background (#43637d)
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: A4_WIDTH,
    h: A4_HEIGHT,
    fill: { color: '43637D' },
  });

  // Outer White Frame Line matching SlideDisclaimer.tsx
  slide.addShape('rect', {
    x: 0.35,
    y: 0.35,
    w: A4_WIDTH - 0.7,
    h: A4_HEIGHT - 0.7,
    line: { color: 'FFFFFF', width: 0.75, transparency: 55 },
    fill: { type: 'none' },
  });

  // Top-Right Transparent Consultant Logo
  const consultantLogoSrc = report.metadata.consultantLogoUrl;
  safeAddImage(slide, {
    data: consultantLogoSrc?.startsWith('data:') ? consultantLogoSrc : undefined,
    path: !consultantLogoSrc?.startsWith('data:') ? getFullUrl(consultantLogoSrc || '/vva-logo.png') : undefined,
    x: A4_WIDTH - 2.95,
    y: 0.55,
    w: 2.3,
    h: 0.95,
    sizing: { type: 'contain', w: 2.3, h: 0.95 },
  });

  // Center Watermark & Brand Accent
  slide.addShape('rect', {
    x: A4_WIDTH / 2 - 0.5,
    y: 4.35,
    w: 1.0,
    h: 0.05,
    fill: { color: COLORS.gold },
    rectRadius: 0.02,
  });

  slide.addText('Accelerating success.', {
    x: 0.6,
    y: 4.58,
    w: A4_WIDTH - 1.2,
    h: 0.55,
    fontSize: 22,
    bold: true,
    color: COLORS.white,
    align: 'center',
    fontFace: FONT_DISPLAY,
  });

  slide.addText(`${company.toUpperCase()} • COMPREHENSIVE ENGINEERING ASSESSMENT`, {
    x: 0.6,
    y: 5.15,
    w: A4_WIDTH - 1.2,
    h: 0.3,
    fontSize: 8.5,
    bold: true,
    color: 'E2E8F0',
    align: 'center',
    fontFace: FONT_BODY,
  });

  // Bottom Legal Box
  const boxX = 0.65;
  const boxY = 7.45;
  const boxW = A4_WIDTH - 1.3;
  const boxH = 3.55;

  slide.addShape('rect', {
    x: boxX,
    y: boxY,
    w: boxW,
    h: boxH,
    fill: { color: '43637D' },
    line: { color: 'FFFFFF', width: 0.75, transparency: 70 },
    rectRadius: 0.1,
  });

  slide.addText('IMPORTANT NOTICE & LIMITATION OF LIABILITY', {
    x: boxX + 0.3,
    y: boxY + 0.25,
    w: boxW - 0.6,
    h: 0.28,
    fontSize: 9,
    bold: true,
    color: COLORS.gold,
    fontFace: FONT_DISPLAY,
  });

  const p1 = `This document has been prepared by ${company} for general information and business purposes only. While every reasonable effort has been made to ensure the accuracy and relevance of the information presented, ${company} does not guarantee its completeness, accuracy, or suitability for any particular purpose.`;
  const p2 = `Recipients are advised to conduct their own independent assessment and verify engineering assumptions before relying on any information contained herein. ${company} accepts no liability for any loss or damage arising from such reliance. All content, designs, photographs, architectural layouts, and engineering data remain the exclusive intellectual property of ${company} unless otherwise stated.`;

  slide.addText(`${p1}\n\n${p2}`, {
    x: boxX + 0.3,
    y: boxY + 0.62,
    w: boxW - 0.6,
    h: 2.25,
    fontSize: 8.5,
    color: 'E2E8F0',
    fontFace: FONT_BODY,
    lineSpacing: 13.5,
    valign: 'top',
  });

  slide.addShape('rect', {
    x: boxX + 0.3,
    y: boxY + 2.98,
    w: boxW - 0.6,
    h: 0.01,
    fill: { color: 'FFFFFF', transparency: 75 },
  });

  slide.addText(`© 2026 ${company}. All rights reserved.`, {
    x: boxX + 0.3,
    y: boxY + 3.08,
    w: boxW - 0.6,
    h: 0.28,
    fontSize: 8,
    color: 'CBD5E1',
    align: 'right',
    fontFace: FONT_BODY,
  });
}

/**
 * 15. CUSTOM SLIDE (A4 Portrait)
 */
function renderCustomSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const cs: CustomSlide = slideItem.data || {};
  addSlideHeader(slide, cs.sectionNumber || 'CUSTOM', cs.title || slideItem.title, cs.subtitle || 'Custom Engineering Observation');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  slide.addShape('rect', {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    h: 9.8,
    fill: { color: COLORS.white },
    line: { color: COLORS.borderGray, width: 1 },
    rectRadius: 0.06,
  });

  slide.addText(cs.title || slideItem.title, {
    x: 0.6,
    y: 1.3,
    w: 6.6,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: COLORS.navy,
    fontFace: FONT_DISPLAY,
  });

  const contentText =
    typeof cs.content === 'string'
      ? cs.content
      : cs.content?.text ||
        cs.content?.issue ||
        cs.content?.recommendation ||
        (cs.content?.bullets ? cs.content.bullets.join('\n• ') : 'Custom slide content.');

  slide.addText(contentText, {
    x: 0.6,
    y: 1.8,
    w: 6.6,
    h: 8.5,
    fontSize: 9,
    color: COLORS.slateDark,
    fontFace: FONT_BODY,
    lineSpacing: 15,
  });
}

/**
 * MEP 1. Electrical, DG & ELV - Design Basis & Standards (Slide 67)
 */
function renderMepElectricalIntroSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical, DG & ELV — Design Basis & Applicable Engineering Codes');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  if (d.bannerImage) {
    safeAddImage(slide, {
      path: getFullUrl(d.bannerImage),
      x: 0.4,
      y: 1.05,
      w: 7.02,
      h: 2.2,
      placeholderText: 'MEP Electrical Banner',
    });
  } else {
    slide.addShape('rect', {
      x: 0.4,
      y: 1.05,
      w: 7.02,
      h: 2.2,
      fill: { color: '1B365D' },
    });
  }

  slide.addShape('rect', {
    x: 0.4,
    y: 2.0,
    w: 4.2,
    h: 1.25,
    fill: { color: '43637D' },
    line: { color: COLORS.gold, width: 1.5 },
  });
  slide.addText(d.bannerTitle || 'Electrical, DG & ELV', {
    x: 0.6,
    y: 2.25,
    w: 3.8,
    h: 0.7,
    fontSize: 16,
    bold: true,
    color: 'FFFFFF',
    fontFace: FONT_HEADING,
  });

  let curY = 3.4;
  if (d.introText) {
    slide.addText(d.introText, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.45,
      fontSize: 9,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
    curY += 0.55;
  }

  slide.addText('Design Basis', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 10,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });
  curY += 0.3;

  if (d.designBasisText) {
    slide.addText(d.designBasisText, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.6,
      fontSize: 8.5,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
    curY += 0.7;
  }

  if (d.inspectionAreas && d.inspectionAreas.length > 0) {
    const areasText = 'The inspection for Electrical System shall cover the following areas:\n' +
      d.inspectionAreas.map((a) => `•  ${a}`).join('\n');
    slide.addText(areasText, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.9,
      fontSize: 8.5,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
    curY += 1.0;
  }

  slide.addText('Design standards and codes:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 10,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });
  curY += 0.3;

  if (d.standardCodes && d.standardCodes.length > 0) {
    const codesText = (d.designStandardsText ? `${d.designStandardsText}\n\n` : '') +
      'All relevant IS codes and standards i.e.\n' +
      d.standardCodes.map((c) => `•  ${c}`).join('\n');
    slide.addText(codesText, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 2.2,
      fontSize: 8,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
  }
}

/**
 * MEP 2. Power Distribution & DG Backup (Slide 68)
 */
function renderMepPowerDistributionSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical Distribution: Power Distribution, DG Backup & Substation Rooms');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const blocks = d.distributionBlocks || [];
  let curY = 1.05;

  blocks.forEach((b) => {
    slide.addText(b.title, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    curY += 0.28;

    slide.addText(b.content, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.8,
      fontSize: 8,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
    curY += 0.85;

    if (b.highlightText) {
      slide.addText(b.highlightText, {
        x: 0.4,
        y: curY,
        w: 7.02,
        h: 0.3,
        fontSize: 8.5,
        bold: true,
        color: 'DC2626',
        fill: { color: 'FEE2E2' },
        fontFace: FONT_BODY,
      });
      curY += 0.35;
    }

    if (b.image) {
      safeAddImage(slide, {
        path: getFullUrl(b.image),
        x: 1.5,
        y: curY,
        w: 4.8,
        h: 1.6,
        placeholderText: 'CPCB Noise Limits Table',
      });
      curY += 1.7;
    }

    if (b.note) {
      slide.addText(b.note, {
        x: 0.4,
        y: curY,
        w: 7.02,
        h: 0.5,
        fontSize: 7.5,
        italic: true,
        color: COLORS.slateMuted,
        fontFace: FONT_BODY,
      });
      curY += 0.55;
    }
  });
}

/**
 * MEP 3. Power Consumption Pattern & Design Load (Slide 69)
 */
function renderMepPowerConsumptionSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical Load Profile: Power Consumption Pattern & Maximum Demand Audit');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  slide.addText(d.powerConsumptionTitle || 'Power Consumption Pattern:', {
    x: 0.4,
    y: 1.05,
    w: 7.02,
    h: 0.25,
    fontSize: 10,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });

  const rawRows = d.consumptionRows || [];
  const slices = computeConsumptionPercentages(rawRows);
  const totalKwh = computeTotalConsumptionKwh(rawRows);

  const tableData: any[][] = [
    [
      { text: 'Consumption Area', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white } },
      { text: 'kWH', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
      { text: '%', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
    ],
    ...slices.map((r, idx) => [
      { text: r.area, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, color: COLORS.slateDark } },
      { text: typeof r.kwh === 'number' ? r.kwh.toLocaleString('en-IN') : String(r.kwh), options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: r.percentageStr, options: { align: 'center', bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, color: '43637D' } },
    ]),
    [
      { text: 'Total', options: { bold: true, fill: { color: 'E2E8F0' }, color: COLORS.navy } },
      { text: totalKwh.toLocaleString('en-IN'), options: { align: 'center', bold: true, fill: { color: 'E2E8F0' } } },
      { text: '100%', options: { align: 'center', bold: true, fill: { color: 'E2E8F0' } } },
    ],
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: 1.35,
    w: 4.2,
    colW: [2.2, 1.1, 0.9],
    fontSize: 8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });

  safeAddImage(slide, {
    path: getFullUrl('/reference-assets/mep/slide_69_img_1.png'),
    x: 4.8,
    y: 1.35,
    w: 2.6,
    h: 2.5,
    placeholderText: 'Auto Pie Chart',
  });

  const notes = d.consumptionNotes || [];
  if (notes.length > 0) {
    const noteText = 'Note:\n' + notes.join('\n');
    slide.addText(noteText, {
      x: 0.4,
      y: 4.4,
      w: 7.02,
      h: 0.6,
      fontSize: 7.5,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
  }

  slide.addText(d.designLoadTitle || 'Design Load Consideration:', {
    x: 0.4,
    y: 5.15,
    w: 7.02,
    h: 0.25,
    fontSize: 10,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });

  if (d.designLoadDescription) {
    slide.addText(d.designLoadDescription, {
      x: 0.4,
      y: 5.42,
      w: 7.02,
      h: 0.35,
      fontSize: 8,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
  }

  const demandRows = computeDemandPercentages(d.designLoadRows || []);
  const dlTableData: any[][] = [
    [
      { text: 'Month', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
      { text: 'Maximum Demand load', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
      { text: 'Total Energy Consumption', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
      { text: 'Sanctioned Load', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
      { text: '% of Demand load', options: { bold: true, fill: { color: '43637D' }, color: COLORS.white, align: 'center' } },
    ],
    ...demandRows.map((r, idx) => [
      { text: r.month, options: { bold: true, align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: typeof r.maxDemandKva === 'number' ? r.maxDemandKva.toLocaleString('en-IN') : String(r.maxDemandKva), options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: typeof r.totalEnergyKvah === 'number' ? r.totalEnergyKvah.toLocaleString('en-IN') : String(r.totalEnergyKvah), options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: typeof r.sanctionedLoadKva === 'number' ? r.sanctionedLoadKva.toLocaleString('en-IN') : String(r.sanctionedLoadKva), options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: r.demandPercentageStr, options: { bold: true, align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, color: '43637D' } },
    ]),
  ];

  slide.addTable(dlTableData, {
    x: 0.4,
    y: 5.85,
    w: 7.02,
    colW: [1.2, 1.5, 1.6, 1.3, 1.42],
    fontSize: 8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });
}

/**
 * MEP 4. Transformers, Conclusions & Custom Tables (Slide 70+)
 */
function renderMepTransformersAnalysisSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Equipment Description: Transformers, Audit Conclusions & Analyzer Profiles');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  let curY = 1.05;

  const conclusions = d.conclusions || [];
  if (conclusions.length > 0) {
    slide.addText('CONCLUSION & RECOMMENDATIONS:', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    curY += 0.28;

    const concText = conclusions.map((c) => `•  ${c}`).join('\n\n');
    slide.addText(concText, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 1.3,
      fontSize: 8,
      color: COLORS.slateDark,
      fontFace: FONT_BODY,
    });
    curY += 1.4;
  }

  const transformers = d.transformers || [];
  if (transformers.length > 0) {
    slide.addText('Equipment Description: Transformers', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    curY += 0.28;

    const firstTr = transformers[0];
    const trData: any[][] = [
      [
        { text: `${firstTr.tag} (${firstTr.type})`, options: { bold: true, fill: { color: COLORS.navy }, color: COLORS.white, colspan: 2 } },
      ],
      [
        { text: 'Location', options: { bold: true, fill: { color: 'F1F5F9' }, color: COLORS.slateDark } },
        { text: firstTr.location, options: { fill: { color: 'FFFFFF' } } },
      ],
      [
        { text: 'Capacity / Voltage', options: { bold: true, fill: { color: 'F1F5F9' }, color: COLORS.slateDark } },
        { text: `${firstTr.capacity} • ${firstTr.voltageRatio}`, options: { fill: { color: 'FFFFFF' } } },
      ],
      [
        { text: 'Make / Installation Year', options: { bold: true, fill: { color: 'F1F5F9' }, color: COLORS.slateDark } },
        { text: `${firstTr.make} (${firstTr.installationYear})`, options: { fill: { color: 'FFFFFF' } } },
      ],
      ...(firstTr.specs || []).slice(0, 6).map((sp) => [
        { text: sp.key, options: { bold: true, fill: { color: 'F1F5F9' }, color: COLORS.slateDark } },
        { text: sp.value, options: { fill: { color: 'FFFFFF' } } },
      ]),
    ];

    slide.addTable(trData, {
      x: 0.4,
      y: curY,
      w: 7.02,
      colW: [2.5, 4.52],
      fontSize: 7.5,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
      margin: [2, 3, 2, 3],
    });
    curY += 2.4;
  }

  const graphs = d.graphImages || [];
  if (graphs.length > 0) {
    slide.addText('Load Profile Analyzer Waveform:', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.22,
      fontSize: 8.5,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    curY += 0.25;

    safeAddImage(slide, {
      path: getFullUrl(graphs[0].imageUrl),
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 2.2,
      placeholderText: graphs[0].title,
    });
  }
}

/**
 * MEP Slide 70: Conclusion & Recommendations (Load Reduction & HVAC - 2 Charts per slide)
 */
function renderMepConclusionSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical Load Audit: Power Consumption Conclusion & HVAC Optimization');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const charts = d.consumptionCharts || [];
  const pageIdx = slideItem.chartPageIndex || 0;
  const pageCharts = charts.slice(pageIdx * 2, pageIdx * 2 + 2);

  let curY = 1.05;
  const cardH = 4.45;

  pageCharts.forEach((chartItem) => {
    // Chart Title - Bold Navy matching Reference
    slide.addText(chartItem.title, {
      x: 0.5,
      y: curY + 0.05,
      w: 6.82,
      h: 0.35,
      fontSize: 12,
      bold: true,
      align: 'center',
      color: '1B365D',
      fontFace: FONT_HEADING,
    });

    // Chart graphic / image
    if (chartItem.image) {
      slide.addImage({
        path: chartItem.image,
        x: 0.8,
        y: curY + 0.45,
        w: 6.22,
        h: 2.6,
      });
    } else if (chartItem.series && chartItem.series.length > 0) {
      const chartData = chartItem.series.map((s) => ({
        name: s.name,
        labels: chartItem.labels || ['Apr 23', 'May 23', 'Jun 23', 'Jul 23', 'Aug 23'],
        values: s.values,
      }));
      slide.addChart(pptx.ChartType.line, chartData, {
        x: 0.6,
        y: curY + 0.42,
        w: 6.6,
        h: 2.65,
        showLegend: true,
        legendPos: 'b',
        showTitle: false,
        lineSize: 2,
      });
    }

    // Conclusion text directly on open canvas - matching Reference Slide 70
    slide.addText(
      [
        { text: 'Conclusion:\n', options: { bold: true, color: '1B365D', fontSize: 10 } },
        { text: chartItem.conclusion, options: { color: COLORS.slateDark, fontSize: 9.5 } },
      ],
      {
        x: 0.55,
        y: curY + 3.25,
        w: 6.72,
        h: 1.1,
        fontFace: FONT_BODY,
      }
    );

    curY += cardH + 0.2;
  });
}

/**
 * MEP Slides 71-72: Detailed Step-Down Transformers Specification & Checklist Table
 */
function renderMepTransformerTableSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const trItem: TransformerDetailedAuditItem = slideItem.transformerItem || {
    id: 'tr-detail-1',
    tag: 'Transformer No. 1',
    title: 'Equipment Description: Step-Down Transformers',
    subtitle: 'Oil Type Transformer (33kV/11kV)',
    rows: [],
  };

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    `Equipment Description: ${trItem.tag} (${trItem.subtitle || ''})`
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  let curY = 1.05;
  const isSecondTr = trItem.tag.includes('2') || trItem.tag.includes('3') || trItem.tag.includes('4');
  if (trItem.introText && !isSecondTr) {
    slide.addText('Equipment Description:', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.3,
      fontSize: 14,
      bold: true,
      color: '1B2A4A',
      fontFace: FONT_HEADING,
    });
    curY += 0.35;
    slide.addText('Transformers:', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.25,
      fontSize: 11,
      bold: true,
      color: '1B2A4A',
      fontFace: FONT_HEADING,
    });
    curY += 0.3;
    slide.addText(trItem.introText, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.55,
      fontSize: 9.5,
      color: '1E293B',
      fontFace: FONT_BODY,
    });
    curY += 0.65;
  }

  const rows = trItem.rows || [];
  const tableData: any[][] = [
    [
      { text: 'Particulars', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, fontSize: 9 } },
      { text: 'Status', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, fontSize: 9 } },
    ],
  ];

  rows.forEach((r: any, idx: number) => {
    const bg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
    tableData.push([
      { text: r.particulars, options: { bold: true, color: '1E293B', fill: { color: bg }, fontSize: 8 } },
      { text: r.status, options: { color: '334155', fill: { color: bg }, fontSize: 8 } },
    ]);
  });

  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 7.02,
    colW: [3.8, 3.22],
    border: { pt: 0.5, color: 'CBD5E1' },
    fontSize: 7.5,
    fontFace: FONT_BODY,
    autoPage: false,
  });
}

/**
 * MEP Slide 73: Transformer Photographic Evidence (6-Photo Grid)
 */
function renderMepTransformerPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical Audit: Transformer Photographic Inspection & Field Evidence');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const photos = d.transformerPhotos || [];
  const pageIdx = slideItem.photoPageIndex || 0;
  const pagePhotos = photos.slice(pageIdx * 6, pageIdx * 6 + 6);

  const startY = 1.1;
  const photoW = 3.35;
  const photoH = 2.6;
  const gapX = 0.32;
  const gapY = 0.35;

  pagePhotos.forEach((photo, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.4 + col * (photoW + gapX);
    const y = startY + row * (photoH + gapY);

    slide.addShape('rect', {
      x,
      y,
      w: photoW,
      h: photoH,
      fill: { color: 'FFFFFF' },
      line: { color: 'CBD5E1', width: 0.8 },
    });

    if (photo.imageUrl) {
      slide.addImage({
        path: photo.imageUrl,
        x: x + 0.08,
        y: y + 0.08,
        w: photoW - 0.16,
        h: photoH - 0.5,
      });
    }

    slide.addText(photo.title, {
      x,
      y: y + photoH - 0.4,
      w: photoW,
      h: 0.35,
      fontSize: 8.5,
      bold: true,
      align: 'center',
      color: '1B2A4A',
      fontFace: FONT_HEADING,
    });
  });
}

/**
 * MEP Slide 74: Power Quality Analysis Table & Findings
 */
function renderMepPowerQualityAuditSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical Audit: Power Quality Analysis & Harmonic Distortion Measurements');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const pq: any = d.powerQuality || {};
  let curY = 1.1;

  // Header
  slide.addText('Power Quality Analysis:', {
    x: 0.5,
    y: curY,
    w: 7.2,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.42;

  const introParagraphs = pq.introText
    ? pq.introText.split('\n\n').filter(Boolean)
    : [
        "Power quality refers to electric power that drives an electrical load and the load's ability to function properly. Without proper power quality, an electrical device (or load) may malfunction, fail prematurely, or not operate at all.",
        "Power quality analysis is a process that determines the overall safety and efficiency of a building or facility's power supply. This process determines power quality by analyzing both power flow and related factors such as grounding and harmonics.",
        "In power distribution problems such as harmonic distortion, voltage variation, and poor power factor occur regardless of the size of a facility. These events generate from inside a facility, from neighboring buildings, or directly from the power company.",
      ];

  const introText = introParagraphs.join('\n\n');
  const meterW = pq.meterImage ? 2.45 : 0;
  const textW = pq.meterImage ? 4.6 : 7.2;

  slide.addText(introText, {
    x: 0.5,
    y: curY,
    w: textW,
    h: 2.2,
    fontSize: 9.5,
    color: '1E293B',
    fontFace: FONT_BODY,
    lineSpacing: 14,
  });

  if (pq.meterImage) {
    slide.addImage({
      path: pq.meterImage,
      x: 5.25,
      y: curY,
      w: 2.45,
      h: 2.2,
    });
  }
  curY += 2.35;

  // Summary Table Header Bar
  slide.addShape('rect', {
    x: 0.5,
    y: curY,
    w: 7.2,
    h: 0.32,
    fill: { color: '43637D' },
    line: { color: '344F65', width: 0.5 },
  });
  slide.addText('Summary of recorded Parameters', {
    x: 0.5,
    y: curY + 0.02,
    w: 7.2,
    h: 0.28,
    fontSize: 10,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
    fontFace: FONT_HEADING,
  });
  curY += 0.32;

  // 8-column Table
  const tableData: any[][] = [
    [
      { text: 'Location', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: 'Voltage', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: '%Thdv', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: 'Current', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: '%Thdi', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: 'KW', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: 'KVA', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      { text: 'P. F', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
    ],
  ];

  (pq.summaryRows || []).forEach((r: any) => {
    tableData.push([
      { text: r.location, options: { bold: true, align: 'left' } },
      { text: r.voltage },
      { text: r.thdv },
      { text: r.current },
      { text: r.thdi },
      { text: r.kw },
      { text: r.kva },
      { text: r.pf },
    ]);
  });

  slide.addTable(tableData, {
    x: 0.5,
    y: curY,
    w: 7.2,
    colW: [1.4, 1.15, 0.65, 1.0, 0.65, 0.78, 0.78, 0.78],
    fontSize: 9.5,
    fontFace: FONT_BODY,
    border: { pt: 0.5, color: 'CBD5E1' },
    align: 'center',
  });
  curY += (tableData.length * 0.32) + 0.35;

  // Observations
  slide.addText('Observations:\nOn the basis of summary of recorded parameters, it is concluded that:', {
    x: 0.5,
    y: curY,
    w: 7.2,
    h: 0.5,
    fontSize: 10,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.55;

  const obsItems = (pq.observations || []).map((o: any) => `• ${o}`).join('\n');
  slide.addText(obsItems, {
    x: 0.5,
    y: curY,
    w: 7.2,
    h: 1.6,
    fontSize: 9.5,
    color: '1E293B',
    fontFace: FONT_BODY,
    lineSpacing: 16,
  });
  curY += 1.7;

  // Recommendations
  slide.addText('Recommendations:', {
    x: 0.5,
    y: curY,
    w: 7.2,
    h: 0.3,
    fontSize: 10.5,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.32;

  const recText = pq.recommendations || 'It is recommended to reduce and limit the harmonics level by installing the harmonic filter for the load of transformer no-1.';
  slide.addText(recText, {
    x: 0.5,
    y: curY,
    w: 7.2,
    h: 0.7,
    fontSize: 9.5,
    color: '1E293B',
    fontFace: FONT_BODY,
    lineSpacing: 15,
  });
}

/**
 * MEP Slides 75-85: Power Quality Waveforms & Load Profile Graphs (2 per slide)
 */
function renderMepPowerQualityWaveformsSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Electrical Audit: Power Quality Waveforms & Harmonic Load Profiles');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const waveforms = d.powerQuality?.waveformImages || [];
  const pageIdx = slideItem.waveformPageIndex || 0;
  const pageWaveforms = waveforms.slice(pageIdx * 2, pageIdx * 2 + 2);

  let curY = 1.1;
  pageWaveforms.forEach((wf, idx) => {
    const showHeader = idx === 0 || (idx > 0 && wf.transformer !== pageWaveforms[idx - 1].transformer);
    if (showHeader) {
      slide.addText(`Load profile for ${wf.transformer} :`, {
        x: 0.5,
        y: curY,
        w: 7.05,
        h: 0.3,
        fontSize: 11,
        bold: true,
        color: '1B365D',
        fontFace: FONT_HEADING,
      });
      curY += 0.32;
    }

    const paramLabel = wf.parameter.endsWith(':') ? wf.parameter : `${wf.parameter} :`;
    slide.addText(paramLabel, {
      x: 0.5,
      y: curY,
      w: 7.05,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: '1E293B',
      fontFace: FONT_HEADING,
    });
    curY += 0.28;

    if (wf.imageUrl) {
      slide.addImage({
        path: wf.imageUrl,
        x: 0.5,
        y: curY,
        w: 7.05,
        h: 3.85,
      });
    }

    curY += 4.05;
  });
}

/**
 * MEP Slides 71-85: Transformers & Power Quality Analysis
 */
function renderMepTransformersPQSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Equipment Description: Transformers & Power Quality Harmonics Audit');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  let curY = 1.05;
  slide.addText('Equipment Description: Transformers', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 9.5,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });
  curY += 0.28;

  const transformers = d.transformers || [];
  if (transformers.length > 0) {
    const trTableData: any[][] = [
      [
        { text: 'Tag', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Type & Ratio', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Capacity', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Make & Year', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Cooling / Status', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      ],
      ...transformers.map((tr, idx) => [
        { text: tr.tag, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${tr.type} (${tr.voltageRatio})`, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: tr.capacity, options: { bold: true, color: '1D4ED8', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${tr.make} (${tr.installationYear})`, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${tr.cooling} • ${tr.status}`, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ]),
    ];
    slide.addTable(trTableData, {
      x: 0.4,
      y: curY,
      w: 7.02,
      fontSize: 7.5,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
      margin: [2, 3, 2, 3],
    });
    curY += 0.25 * (transformers.length + 1) + 0.2;
  }

  // Power Quality Table
  const pq = d.powerQuality;
  const pqRows = pq?.summaryRows || [];
  if (pqRows.length > 0) {
    slide.addText('Power Quality Audit: Harmonics & Load Profile (%THDv / %THDi)', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    curY += 0.28;

    const pqTableData: any[][] = [
      [
        { text: 'Location', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Voltage', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: '%THDv', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Current', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: '%THDi', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'kW / kVA', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'PF', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      ],
      ...pqRows.map((r, idx) => [
        { text: r.location, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.voltage, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.thdv, options: { bold: true, color: parseFloat(r.thdv) > 5 ? 'DC2626' : '166534', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.current, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.thdi, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${r.kw} / ${r.kva}`, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.pf, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ]),
    ];
    slide.addTable(pqTableData, {
      x: 0.4,
      y: curY,
      w: 7.02,
      fontSize: 7.5,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
      margin: [2, 3, 2, 3],
    });
  }
}

/**
 * MEP Slides 86-97: Diesel Generators & Auxiliaries (12 Slides)
 */
function getDGTableData(dg: MepDGSetItem): any[][] {
  const rows: Array<[string, string]> = [
    ['Equipment Tag No.', dg.tag || '—'],
    ['Make:', dg.engineMake || 'Cummins'],
    ['Model', dg.model || '—'],
    ['Engine No.', dg.engineNo || '—'],
    ['Capacity', dg.capacity || '—'],
    ['Max Load', dg.maxLoad || '—'],
    ['Alternator Enclosure', dg.alternatorEnclosure || 'IP23'],
    ['Insulation Class', dg.insulationClass || 'H'],
    ['Alternator Make', dg.alternatorMake || 'Stamford'],
    ['Location', dg.location || 'Energy Centre'],
    ['Year of Installation', dg.yearOfInstallation || '2005-06'],
    ['Running Hours', dg.runningHours || '—'],
    ['Cumulative kWH', dg.cumulativeKwh || '—'],
    ['Bus Duct / Cable', dg.busDuctCable || '—'],
    ['Battery replacement date', dg.batteryReplacementDate || '—'],
    ['Last B Check done', dg.lastBCheckDone || '—'],
    ['Earthing', dg.earthing || '—'],
    ['Service records', dg.serviceRecords || '—'],
    ['Status', dg.status || '—'],
    ['Remark', dg.remark || '—'],
  ];
  return rows.map(([label, val], idx) => {
    if (idx === 0) {
      return [
        { text: label, options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
        { text: val, options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' } } },
      ];
    }
    return [
      { text: label, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: val, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
    ];
  });
}

function renderMepDGSet1Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Diesel Generators (DG No. 1 Specs & Directives)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const dg1 = dgAux?.dgSets?.[0] || {
    id: 'dg-1',
    tag: 'DG No. 1',
    capacity: '1500 kVA',
    engineMake: 'Cummins',
    model: 'KTA 50',
    imageUrl: '/reference-assets/mep/slide_86_img_1.jpg',
  };

  let curY = 0.95;
  slide.addText('Diesel Generators:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.28,
    fontSize: 12,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.28;

  const intro = dgAux?.dgSetsIntro || '100% backup power is supplied through DG sets of 415V, 50Hz with Synchronization Panel equipped with Siemens PLC...';
  slide.addText(intro, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.95,
    fontSize: 7.5,
    color: '334155',
    fontFace: FONT_BODY,
    lineSpacing: 11,
  });
  curY += 0.98;

  const cap = dgAux?.dgCapacitySummary || 'Capacity : 2x1500 kVA, 1x1250 kVA, 1x1010 kVA, 1x750 kVA, 415V';
  slide.addText(cap, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.22,
    fontSize: 8.0,
    bold: true,
    color: '1B365D',
    fontFace: FONT_BODY,
  });
  curY += 0.24;

  const directive = (dgAux?.dgGrapNote || '') + '\n' + (dgAux?.dgCaqmDirective || '');
  slide.addText(directive, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.85,
    fontSize: 7.0,
    color: '475569',
    fontFace: FONT_BODY,
    lineSpacing: 10,
  });
  curY += 0.88;

  const rec = dgAux?.dgRecommendation || 'Recommendation: To get the RECT or Dual fuel system installed at all the DG sets to comply with CAQM directions.';
  slide.addText(rec, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.38,
    fontSize: 7.5,
    bold: true,
    color: 'DC2626',
    fontFace: FONT_BODY,
  });
  curY += 0.42;

  // DG 1 Table (left) & Photo (right)
  const tableData = getDGTableData(dg1);
  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 4.2,
    fontSize: 7.2,
    fontFace: FONT_BODY,
    colW: [1.6, 2.6],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });

  safeAddImage(slide, {
    path: getFullUrl(dg1.imageUrl || '/reference-assets/mep/slide_86_img_1.jpg'),
    x: 4.8,
    y: curY,
    w: 2.65,
    h: 3.2,
  });
}

function renderMepDoubleDGSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number,
  isDG23: boolean
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    isDG23 ? 'Diesel Generators (DG No. 2 & DG No. 3 Specs)' : 'Diesel Generators (DG No. 4 & DG No. 5 Specs)'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const sets = dgAux?.dgSets || [];
  const dgA = isDG23 ? sets[1] || sets[0] : sets[3] || sets[0];
  const dgB = isDG23 ? sets[2] || sets[1] : sets[4] || sets[1];

  let curY = 0.95;

  // Top DG
  const tableA = getDGTableData(dgA);
  slide.addTable(tableA, {
    x: 0.4,
    y: curY,
    w: 4.2,
    fontSize: 6.8,
    fontFace: FONT_BODY,
    colW: [1.6, 2.6],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1.5, 2.5, 1.5, 2.5],
  });

  safeAddImage(slide, {
    path: getFullUrl(dgA.imageUrl || (isDG23 ? '/reference-assets/mep/slide_87_img_1.jpg' : '/reference-assets/mep/slide_88_img_1.jpg')),
    x: 4.8,
    y: curY,
    w: 2.65,
    h: 2.5,
  });

  curY += 2.75;

  // Bottom DG
  const tableB = getDGTableData(dgB);
  slide.addTable(tableB, {
    x: 0.4,
    y: curY,
    w: 4.2,
    fontSize: 6.8,
    fontFace: FONT_BODY,
    colW: [1.6, 2.6],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1.5, 2.5, 1.5, 2.5],
  });

  safeAddImage(slide, {
    path: getFullUrl(dgB.imageUrl || (isDG23 ? '/reference-assets/mep/slide_87_img_2.jpg' : '/reference-assets/mep/slide_88_img_2.jpg')),
    x: 4.8,
    y: curY,
    w: 2.65,
    h: 2.5,
  });
}

function renderMepCondenserPumps12Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Condenser Pumps for DG Sets (Pumps 1 & 2)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const pumps = dgAux?.condenserPumps || [];
  let curY = 0.95;

  slide.addText('Condenser Pumps of DG sets:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.25;

  const intro = dgAux?.condenserPumpsIntro || 'There are total 10 Nos condenser pumps of different capacity provided for 5 Nos DG sets...';
  slide.addText(intro, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.5,
    fontSize: 7.5,
    color: '334155',
    fontFace: FONT_BODY,
  });
  curY += 0.55;

  // Overview photo
  safeAddImage(slide, {
    path: getFullUrl(dgAux?.condenserOverviewPhoto || '/reference-assets/mep/slide_89_img_1.jpg'),
    x: 1.5,
    y: curY,
    w: 4.5,
    h: 2.2,
  });
  curY += 2.35;

  // Pumps 1 & 2 Table
  const tableData: any[][] = [
    [
      { text: 'Summary of DG Condenser pumps', options: { colspan: 6, bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    [
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Equipment Tag', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Capacity', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Make', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Feeding Equipment', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Remark', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ],
    ...pumps.slice(0, 2).map((p, idx) => [
      { text: String(idx + 1), options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.tag, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: p.capacity, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.make, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.feedingDg || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.remark || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
    ]),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 7.02,
    fontSize: 7.2,
    fontFace: FONT_BODY,
    colW: [0.6, 1.4, 0.9, 0.9, 1.2, 2.02],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });
}

function renderMepCondenserPumps37Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Condenser Pumps for DG Sets');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const pumps = (dgAux?.condenserPumps || []).slice(2, 7);

  const tableData: any[][] = [
    [
      { text: 'Summary of DG Condenser pumps', options: { colspan: 6, bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    [
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Equipment Tag', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Capacity', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Make', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Feeding Equipment', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Remark', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ],
    ...pumps.map((p, idx) => [
      { text: String(idx + 3), options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.tag, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: p.capacity, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.make, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.feedingDg || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.remark || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
    ]),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: 1.0,
    w: 7.02,
    fontSize: 7.2,
    fontFace: FONT_BODY,
    colW: [0.6, 1.4, 0.9, 0.9, 1.2, 2.02],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });
}

function renderMepCondenserPumps810Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Condenser Pumps (8 to 10) & Header Pipelines');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const pumps = (dgAux?.condenserPumps || []).slice(7, 10);
  let curY = 0.95;

  const tableData: any[][] = [
    [
      { text: 'Summary of DG Condenser pumps', options: { colspan: 6, bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    [
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Equipment Tag', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Capacity', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Make', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Feeding Equipment', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Remark', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ],
    ...pumps.map((p, idx) => [
      { text: String(idx + 8), options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.tag, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      { text: p.capacity, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.make, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.feedingDg || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      { text: p.remark || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
    ]),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 7.02,
    fontSize: 7.2,
    fontFace: FONT_BODY,
    colW: [0.6, 1.4, 0.9, 0.9, 1.2, 2.02],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });
  curY += 2.0;

  slide.addText('DG Condenser Pipelines:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 10,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.25;

  const pipeText = dgAux?.pipelineConditionText || 'Pipelines of DG condenser line are deteriorated and have so many pin hole leakages. There are many welding spots identified on the pipeline for fixing the leakages in past. Some part of pipeline is already replaced and remaining old pipeline requires replacement.';
  slide.addText(pipeText, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.45,
    fontSize: 7.2,
    color: 'DC2626',
    fontFace: FONT_BODY,
  });
  curY += 0.5;

  const pipePhotos = dgAux?.pipelinePhotos || [];
  // Left: 5.72 cm (2.25 in), Right: 10.16 cm (4.0 in), Height: 7.62 cm (3.0 in)
  // Table x: 0.4, w: 7.02 -> spans 0.4 to 7.42.
  // Left image: x: 0.4, w: 2.25 -> spans 0.4 to 2.65.
  // Right image: x: 3.42, w: 4.0 -> spans 3.42 to 7.42.
  safeAddImage(slide, {
    path: getFullUrl(pipePhotos[0]?.imageUrl || '/reference-assets/mep/slide_91_img_4.jpg'),
    x: 0.4,
    y: curY,
    w: 2.25,
    h: 3.0,
  });
  safeAddImage(slide, {
    path: getFullUrl(pipePhotos[1]?.imageUrl || '/reference-assets/mep/slide_91_img_5.jpg'),
    x: 3.42,
    y: curY,
    w: 4.0,
    h: 3.0,
  });
}

function renderMepCoolingTowers01Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Cooling Towers for DG Sets (Cooling Tower / DG - 01)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  let curY = 0.95;

  slide.addText('Cooling Towers of DG sets:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.25;

  const intro = dgAux?.coolingTowersIntro || 'There are total 5 cooling towers provided, each for one DG set. All cooling towers are in poor condition. MS pipelines of cooling towers are deteriorated and corroded, recommended to replace all the DG cooling towers and its pipelines';
  const hasPipelines = intro.includes('MS pipelines');
  const part1 = hasPipelines ? intro.slice(0, intro.indexOf('MS pipelines')).trim() : intro;
  const part2 = hasPipelines ? intro.slice(intro.indexOf('MS pipelines')).trim() : '';

  slide.addText(part1, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.35,
    fontSize: 7.5,
    color: '334155',
    fontFace: FONT_BODY,
  });
  curY += 0.35;

  if (part2) {
    slide.addText(part2, {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.35,
      fontSize: 7.5,
      bold: true,
      color: 'DC2626',
      fontFace: FONT_BODY,
    });
    curY += 0.4;
  }

  const ct1 = dgAux?.coolingTower1Status || {
    tag: 'Cooling Tower / DG - 01',
    location: 'Energy Centre',
    status: 'Damaged & Non-functional',
  };

  const tableData: any[][] = [
    [
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Description', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Comments', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ],
    [
      { text: '1', options: { fill: { color: 'FFFFFF' }, align: 'center' } },
      { text: 'Cooling Tower Tag No.', options: { bold: true, fill: { color: 'FFFFFF' } } },
      { text: ct1.tag, options: { bold: true, color: '1B365D', fill: { color: 'FFFFFF' } } },
    ],
    [
      { text: '2', options: { fill: { color: 'F8FAFC' }, align: 'center' } },
      { text: 'Location', options: { bold: true, fill: { color: 'F8FAFC' } } },
      { text: ct1.location, options: { fill: { color: 'F8FAFC' } } },
    ],
    [
      { text: '3', options: { fill: { color: 'FFFFFF' }, align: 'center' } },
      { text: 'Status', options: { bold: true, fill: { color: 'FFFFFF' } } },
      { text: ct1.status, options: { bold: true, color: 'DC2626', fill: { color: 'FFFFFF' } } },
    ],
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 7.02,
    fontSize: 7.5,
    fontFace: FONT_BODY,
    colW: [0.8, 2.7, 3.52],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });
  curY += 1.25;

  safeAddImage(slide, {
    path: getFullUrl((ct1 as any).photo || '/reference-assets/mep/slide_92_img_1.jpg'),
    x: 1.18,
    y: curY,
    w: 5.06,
    h: 6.75,
  });
}

function renderMepCoolingTowersChecklistSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Cooling Towers for DG Sets (Checklist CT/DG-02 to 05)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const rows = dgAux?.coolingTowersChecklist || [];

  const tableData: any[][] = [
    [
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Description', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Comments', options: { colspan: 4, bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    ...rows.map((r, idx) => {
      const isTagRow = idx === 0;
      const isSingleVal =
        r.comments.length === 1 ||
        !r.comments[1] ||
        (r.comments[0] === r.comments[1] &&
          r.comments[1] === r.comments[2] &&
          r.comments[2] === r.comments[3] &&
          r.comments[0].toLowerCase().includes('no specification'));

      if (isSingleVal) {
        return [
          { text: r.slNo, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
          { text: r.description, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
          { text: r.comments[0], options: { colspan: 4, italic: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        ];
      }

      return [
        { text: r.slNo, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: r.description, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.comments[0] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: isTagRow ? 'center' : 'left' } },
        { text: r.comments[1] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: isTagRow ? 'center' : 'left' } },
        { text: r.comments[2] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: isTagRow ? 'center' : 'left' } },
        { text: r.comments[3] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: isTagRow ? 'center' : 'left' } },
      ];
    }),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: 0.95,
    w: 7.02,
    fontSize: 5.5,
    fontFace: FONT_BODY,
    colW: [0.5, 2.3, 1.05, 1.05, 1.05, 1.07],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });
}

function renderMepCoolingTowersPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Cooling Towers for DG Sets (Photographic Evidence)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const photos = dgAux?.coolingTowersPhotos || [];

  // No heading text above photos per user request
  const coords = [
    { x: 0.45, y: 0.95, w: 3.35, h: 4.4 },
    { x: 4.02, y: 0.95, w: 3.35, h: 4.4 },
    { x: 0.45, y: 5.75, w: 3.35, h: 4.4 },
    { x: 4.02, y: 5.75, w: 3.35, h: 4.4 },
  ];

  coords.forEach((c, idx) => {
    const p = photos[idx];
    safeAddImage(slide, {
      path: getFullUrl(p?.imageUrl || `/reference-assets/mep/slide_94_img_${idx + 1}.jpg`),
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
    });
    slide.addText(p?.caption || `Cooling Tower / DG - 0${idx + 2}`, {
      x: c.x,
      y: c.y + c.h + 0.05,
      w: c.w,
      h: 0.22,
      fontSize: 8.0,
      bold: true,
      color: '1B365D',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

function renderMepDGVentilationChecklistSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'DG Room Exhaust & Ventilation (Air Washers Checklist)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  let curY = 0.95;

  slide.addText('Exhaust / Ventilation System of DG room:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.28;

  const ventText = dgAux?.ventilationText || '3 Nos Air washers are provided to condition and ventilate the air to the DG rooms by 3 Nos Air Washers and its ducts. Air washer is also known as an evaporative air cooler because it follows the principles of evaporative cooling (also termed as adiabatic cooling). Hot air of DG room get exhausted by 2 Nos heavy duty axial exhaust fans.\nNo Air washer is taken into use while running of DG set. Only 2 Nos axial exhaust fans are operated to exhaust the hot air of the DG room and therefore fresh air with ambient temperature comes into the DG room through entry way.\nBoth Air washers are Exhaust fans are not having any Technical Data Labels on it so specifications of the units could not be identified.';
  slide.addText(ventText, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.85,
    fontSize: 7.5,
    color: '334155',
    fontFace: FONT_BODY,
  });
  curY += 0.9;

  const rec = dgAux?.ventilationRecommendation || 'Recommendation: Carry out the service of all the air washers and bring them into operation while running of DG sets to supply and filter cool air to the DG room.';
  slide.addText(rec, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.35,
    fontSize: 7.5,
    bold: true,
    color: '1B365D',
    fontFace: FONT_BODY,
  });
  curY += 0.4;

  const rows = dgAux?.ventilationChecklist || [];
  const tableData: any[][] = [
    [
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Description', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Air Washer 1', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Air Washer 2', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Air Washer 3', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    ...rows.map((r, idx) => {
      const isTagRow = idx === 0;
      return [
        { text: r.slNo, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: r.description, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: r.comments[0] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: r.comments[1] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: r.comments[2] || '—', options: { bold: isTagRow, color: isTagRow ? '1B365D' : undefined, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
      ];
    }),
  ];

  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 7.02,
    fontSize: 6.8,
    fontFace: FONT_BODY,
    colW: [0.5, 2.5, 1.34, 1.34, 1.34],
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });
}

function renderMepDGVentilationPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'DG Room Exhaust & Ventilation (Photographic Evidence)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  const photos = dgAux?.ventilationPhotos || [];

  // No heading text above photos per user request
  const coords = [
    { x: 0.45, y: 0.95, w: 3.35, h: 4.4 },
    { x: 4.02, y: 0.95, w: 3.35, h: 4.4 },
    { x: 0.45, y: 5.75, w: 3.35, h: 4.4 },
    { x: 4.02, y: 5.75, w: 3.35, h: 4.4 },
  ];

  coords.forEach((c, idx) => {
    const p = photos[idx];
    safeAddImage(slide, {
      path: getFullUrl(p?.imageUrl || `/reference-assets/mep/slide_96_img_${idx + 1}.jpg`),
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
    });
    slide.addText(p?.caption || 'Ventilation System', {
      x: c.x,
      y: c.y + c.h + 0.05,
      w: c.w,
      h: 0.22,
      fontSize: 8.0,
      bold: true,
      color: '1B365D',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

function renderMepFuelStorageSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Bulk Fuel Storage & Day Tanks for DG Sets');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const dgAux = d.dgAuxiliaries;
  let curY = 0.95;

  slide.addText('Fuel Storage:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.25;

  const fuelText = dgAux?.fuelStorageText || 'For Fuel storage of Diesel Generators there is a provision of underground Diesel tank of 20 KL which falls under category of Petroleum Class B Bulk storage. NOC for this bulk storage is also available issued by Petroleum and Explosive Department which is valid till 31 Dec 2024.\nAlong with it there are Diesel day tanks (990 Ltr each) also provided for each DG sets.';
  slide.addText(fuelText, {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.65,
    fontSize: 7.5,
    color: '334155',
    fontFace: FONT_BODY,
  });
  curY += 0.7;

  // Observations
  const obs = dgAux?.fuelStorageObservations || [];
  slide.addText('Observations:', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.22,
    fontSize: 9.5,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.24;

  // 2-column observations list across 7.02 width
  const mid = Math.ceil(obs.length / 2);
  const col1Obs = obs.slice(0, mid).map(o => `• ${o}`).join('\n');
  const col2Obs = obs.slice(mid).map(o => `• ${o}`).join('\n');

  slide.addText(col1Obs, {
    x: 0.4,
    y: curY,
    w: 3.4,
    h: 0.65,
    fontSize: 7.2,
    color: '334155',
    fontFace: FONT_BODY,
  });
  slide.addText(col2Obs, {
    x: 4.0,
    y: curY,
    w: 3.4,
    h: 0.65,
    fontSize: 7.2,
    color: '334155',
    fontFace: FONT_BODY,
  });
  curY += 0.75;

  // 4 Photos in 2x2 grid below observations
  const photos = dgAux?.fuelStoragePhotos || [];
  const coords = [
    { x: 0.45, y: curY, w: 3.35, h: 3.4 },
    { x: 4.02, y: curY, w: 3.35, h: 3.4 },
    { x: 0.45, y: curY + 3.8, w: 3.35, h: 3.4 },
    { x: 4.02, y: curY + 3.8, w: 3.35, h: 3.4 },
  ];

  coords.forEach((c, idx) => {
    const p = photos[idx];
    safeAddImage(slide, {
      path: getFullUrl(p?.imageUrl || `/reference-assets/mep/slide_97_img_${idx + 1}.jpg`),
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
    });
    slide.addText(p?.caption || 'Fuel Yard', {
      x: c.x,
      y: c.y + c.h + 0.05,
      w: c.w,
      h: 0.2,
      fontSize: 7.8,
      bold: true,
      color: '1B365D',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

function renderMepDGAuxiliariesSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  renderMepDGSet1Slide(pptx, slideItem, pageNum, totalPages);
}

/**
 * MEP Slides 98-105: LV Panels & SLD
 */
function buildPanelScheduleTableData(
  panelName: string,
  generalSpecs?: MepLVGeneralSpecItem[],
  feeders: MepLVFeederItem[] = [],
  showSpecs: boolean = true
): any[][] {
  const tableData: any[][] = [];

  if (showSpecs && generalSpecs && generalSpecs.length > 0) {
    tableData.push([
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Description', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Particulars', options: { colspan: 9, bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ]);
    tableData.push([
      { text: 'A', options: { fill: { color: 'F8FAFC' }, align: 'center' } },
      { text: 'Panel Name', options: { bold: true, fill: { color: 'F8FAFC' } } },
      { text: panelName, options: { colspan: 9, bold: true, color: '1B365D', fill: { color: 'F8FAFC' } } },
    ]);
    generalSpecs.forEach((spec, idx) => {
      tableData.push([
        { text: spec.slNo, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: spec.description, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: spec.particulars, options: { colspan: 9, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ]);
    });
  }

  if (feeders && feeders.length > 0) {
    tableData.push([
      { text: 'Sl. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Switchgear Description', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Feeder Name', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Current Rating', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'ACB/MCCB/MCB', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Fault Rating', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Make / Model', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Switchgear Condition', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Indicating Lamps', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Operating Handle', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Special Comments', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ]);
    feeders.forEach((f, idx) => {
      tableData.push([
        { text: f.slNo, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.description, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.feederName, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: f.currentRating, options: { bold: true, color: '1B365D', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.breakerType, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.faultRating, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.makeModel, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.condition, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.indicatingLamps, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.operatingHandle, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' }, align: 'center' } },
        { text: f.specialComments || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ]);
    });
  }

  return tableData;
}

const LV_COL_WIDTHS = [0.35, 0.65, 1.25, 0.55, 0.55, 0.5, 0.6, 0.7, 0.75, 0.55, 0.7];

const createEmptyLVPanel = (name: string): MepLVPanelDetailedItem => ({
  panelName: name,
  equipmentDescription: [],
  generalSpecs: [],
  feeders: [],
  photos: [],
});

/**
 * Slide 98: Main LT Panel (Schedule)
 */
function renderMepLVMainLTPanelSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: Main LT Panel');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const panel = lv.mainLT || createEmptyLVPanel('Main LT Panel');
  let curY = 0.95;

  slide.addText('Equipment Description:', {
    x: 0.4,
    y: curY,
    w: 7.15,
    h: 0.22,
    fontSize: 10,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });
  curY += 0.22;

  slide.addText('LV Panel:', {
    x: 0.4,
    y: curY,
    w: 7.15,
    h: 0.18,
    fontSize: 8.5,
    bold: true,
    color: '1E293B',
    fontFace: FONT_HEADING,
  });
  curY += 0.18;

  const bullets = (panel.equipmentDescription || [
    'Bus bar Material: Aluminum',
    'Feeder below 800A: Fixed type MCCB with rotary type operating handle',
    'All the incoming and outgoing feeder breakers (ACB’s only) in the MLTP are of EDO & MDO type.',
    'All ACB’s and MCCB’s in the Main LT panels are with Microprocessor based releases.',
  ]).map((b: string) => `• ${b}`).join('\n');

  slide.addText(bullets, {
    x: 0.4,
    y: curY,
    w: 7.15,
    h: 0.65,
    fontSize: 7.5,
    color: '334155',
    fontFace: FONT_BODY,
  });
  curY += 0.72;

  const tableData = buildPanelScheduleTableData(panel.panelName, panel.generalSpecs, panel.feeders);
  slide.addTable(tableData, {
    x: 0.4,
    y: curY,
    w: 7.15,
    colW: LV_COL_WIDTHS,
    fontSize: 5.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });
}

/**
 * Slide 99: Main LT Panel Photographic Evidence (3 Photos)
 */
function renderMepLVMainLTPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: Main LT Panel (Photographic Evidence)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const photos = lv.mainLT?.photos || [];

  // Top wide photo
  safeAddImage(slide, {
    path: getFullUrl(photos[0]?.imageUrl || '/reference-assets/mep/slide_99_img_1.jpg'),
    x: 0.55,
    y: 0.95,
    w: 6.9,
    h: 4.8,
  });
  slide.addText(photos[0]?.caption || 'Main LT Panel', {
    x: 0.55,
    y: 5.8,
    w: 6.9,
    h: 0.22,
    fontSize: 8.5,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });

  // Bottom 2 photos side-by-side
  const bottomCoords = [
    { x: 0.55, y: 6.1, w: 3.3, h: 4.2 },
    { x: 4.15, y: 6.1, w: 3.3, h: 4.2 },
  ];
  photos.slice(1, 3).forEach((p, idx) => {
    const c = bottomCoords[idx];
    safeAddImage(slide, {
      path: getFullUrl(p?.imageUrl || `/reference-assets/mep/slide_99_img_${idx + 2}.jpg`),
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
    });
    slide.addText(p?.caption || (idx === 0 ? 'Capacitor Banks' : 'Power Factor Controller'), {
      x: c.x,
      y: c.y + c.h + 0.05,
      w: c.w,
      h: 0.2,
      fontSize: 8.0,
      bold: true,
      color: '1B365D',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

/**
 * Slide 100: DG Synchronization Panel (Schedule & Photo)
 */
function renderMepLVDGSyncPanelSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: DG Synchronization Panel');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const panel = lv.dgSync || createEmptyLVPanel('DG Synchronization Panel');

  const tableData = buildPanelScheduleTableData(panel.panelName, panel.generalSpecs, panel.feeders);
  slide.addTable(tableData, {
    x: 0.4,
    y: 0.95,
    w: 7.15,
    colW: LV_COL_WIDTHS,
    fontSize: 5.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });

  const photo = panel.photos?.[0];
  safeAddImage(slide, {
    path: getFullUrl(photo?.imageUrl || '/reference-assets/mep/slide_100_img_1.jpg'),
    x: 2.8,
    y: 7.7,
    w: 2.4,
    h: 2.9,
  });
  slide.addText(photo?.caption || 'DG Synchronization Panel', {
    x: 2.8,
    y: 10.65,
    w: 2.4,
    h: 0.2,
    fontSize: 7.5,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });
}

/**
 * Slide 101: HVAC Panel (Schedule & 3 Photos)
 */
function renderMepLVHVACPanelSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: HVAC Panel');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const panel = lv.hvac || createEmptyLVPanel('HVAC Panel');

  const tableData = buildPanelScheduleTableData(panel.panelName, panel.generalSpecs, panel.feeders);
  slide.addTable(tableData, {
    x: 0.4,
    y: 0.95,
    w: 7.15,
    colW: LV_COL_WIDTHS,
    fontSize: 5.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });

  const photos = panel.photos || [];
  const coords = [
    { x: 0.45, y: 7.8, w: 2.25, h: 2.8 },
    { x: 2.85, y: 7.8, w: 2.25, h: 2.8 },
    { x: 5.25, y: 7.8, w: 2.25, h: 2.8 },
  ];

  photos.slice(0, 3).forEach((p, idx) => {
    const c = coords[idx];
    safeAddImage(slide, {
      path: getFullUrl(p?.imageUrl || `/reference-assets/mep/slide_101_img_${idx + 1}.jpg`),
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
    });
    slide.addText(p?.caption || `HVAC Panel - View ${idx + 1}`, {
      x: c.x,
      y: c.y + c.h + 0.05,
      w: c.w,
      h: 0.18,
      fontSize: 7.2,
      bold: true,
      color: '1B365D',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

/**
 * Slide 102: Mall Panel - Part 1 (Schedule: Feeders 1 to 19)
 */
function renderMepLVMallPanelPart1Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: Mall Panel (Part 1)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const panel = lv.mall || createEmptyLVPanel('Mall Panel');
  const feedersPart1 = (panel.feeders || []).slice(0, 19);

  const tableData = buildPanelScheduleTableData(panel.panelName, panel.generalSpecs, feedersPart1);
  slide.addTable(tableData, {
    x: 0.4,
    y: 0.95,
    w: 7.15,
    colW: LV_COL_WIDTHS,
    fontSize: 5.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });
}

/**
 * Slide 103: Mall Panel - Part 2 (Schedule: Feeders 20 to 46)
 */
function renderMepLVMallPanelPart2Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: Mall Panel (Part 2)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const panel = lv.mall || createEmptyLVPanel('Mall Panel');
  const feedersPart2 = (panel.feeders || []).slice(19);

  const tableData = buildPanelScheduleTableData(panel.panelName, [], feedersPart2, false);
  slide.addTable(tableData, {
    x: 0.4,
    y: 0.95,
    w: 7.15,
    colW: LV_COL_WIDTHS,
    fontSize: 5.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });
}

/**
 * Slide 104: Mall Panel Photographic Evidence (4 Photos)
 */
function renderMepLVMallPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Low Voltage (LV) Distribution Panels: Mall Panel (Photographic Evidence)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};
  const photos = lv.mall?.photos || [];

  // Top wide photo
  safeAddImage(slide, {
    path: getFullUrl(photos[0]?.imageUrl || '/reference-assets/mep/slide_104_img_1.jpg'),
    x: 0.45,
    y: 0.95,
    w: 7.1,
    h: 5.0,
  });
  slide.addText(photos[0]?.caption || 'Mall Panel', {
    x: 0.45,
    y: 6.0,
    w: 7.1,
    h: 0.22,
    fontSize: 8.5,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });

  // Bottom 3 photos in a row
  const coords = [
    { x: 0.45, y: 6.35, w: 2.25, h: 3.8 },
    { x: 2.87, y: 6.35, w: 2.25, h: 3.8 },
    { x: 5.3, y: 6.35, w: 2.25, h: 3.8 },
  ];

  photos.slice(1, 4).forEach((p, idx) => {
    const c = coords[idx];
    safeAddImage(slide, {
      path: getFullUrl(p?.imageUrl || `/reference-assets/mep/slide_104_img_${idx + 2}.jpg`),
      x: c.x,
      y: c.y,
      w: c.w,
      h: c.h,
    });
    slide.addText(p?.caption || 'Mall Panel Feeder', {
      x: c.x,
      y: c.y + c.h + 0.05,
      w: c.w,
      h: 0.2,
      fontSize: 7.5,
      bold: true,
      color: '1B365D',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

/**
 * Slide 105: Single Line Diagram of Electrical Distribution System (SLD)
 */
function renderMepSLDSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Single Line Diagram of Electrical Distribution System (SLD)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lv = d.lvPanels || {};

  slide.addText(lv.sldTitle || 'Single Line Diagram of Electrical Distribution System:', {
    x: 0.4,
    y: 0.95,
    w: 7.15,
    h: 0.25,
    fontSize: 10,
    bold: true,
    color: '1B365D',
    fontFace: FONT_HEADING,
  });

  safeAddImage(slide, {
    path: getFullUrl(lv.sldImageUrl || '/reference-assets/mep/slide_105_img_1.jpg'),
    x: 0.4,
    y: 1.35,
    w: 7.15,
    h: 9.2,
  });
}

function renderMepLVPanelsSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  renderMepLVMainLTPanelSlide(pptx, slideItem, pageNum, totalPages);
}

/**
 * Helper to build and add thermal table with image overlays in PPTX
 */
function buildAndAddThermalTable(
  slide: pptxgen.Slide,
  items: MepThermalScanItem[],
  yPos: number,
  hAvailable: number
) {
  if (!items || items.length === 0) return;

  const rowCount = items.length;
  const rowHeight = Math.min(1.4, (hAvailable - 0.3) / (rowCount || 1));

  const tableData: any[][] = [
    [
      { text: 'Sr. No.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Panel Detail', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: "Panel's Feeder", options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Ambient °C', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Temp °C', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Thermal Scan Photo', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Observation', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Suggested Action', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
    ],
    ...items.map((item, idx) => {
      const sr = item.srNo ?? idx + 1;
      const panel = item.panelDetail || item.panelTag || 'Main LT Panel';
      const feeder = item.panelFeeder || item.location || `Feeder ${sr}`;
      const amb = item.ambientTempC !== undefined ? `${item.ambientTempC}` : '38';
      const tempVal = item.tempC ?? item.maxTempC ?? '41.4';
      const sev = (item.severity || 'Normal').toLowerCase();

      // Determine cell background and text color
      let cellBg = item.tempColor ? item.tempColor.replace('#', '') : '';
      let textColor = '000000';
      if (!cellBg) {
        if (sev.includes('severe') || sev.includes('critical')) {
          cellBg = '800000';
          textColor = 'FFFFFF';
        } else if (sev.includes('high')) {
          cellBg = 'FF4500';
          textColor = 'FFFFFF';
        } else if (sev.includes('alert')) {
          cellBg = 'FFD700';
          textColor = '000000';
        } else {
          cellBg = '00D000';
          textColor = '000000';
        }
      } else {
        const r = parseInt(cellBg.substring(0, 2), 16) || 0;
        const g = parseInt(cellBg.substring(2, 4), 16) || 0;
        const b = parseInt(cellBg.substring(4, 6), 16) || 0;
        const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        textColor = luma < 135 ? 'FFFFFF' : '000000';
      }

      return [
        { text: `${sr}`, options: { bold: true, align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: panel, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: feeder, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: amb, options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${tempVal}°C`, options: { bold: true, align: 'center', color: textColor, fill: { color: cellBg } } },
        { text: '', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: item.observation || 'Normal', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: item.suggestedAction || item.recommendation || 'No Action Required', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ];
    }),
  ];

  const colW = [0.45, 1.15, 1.25, 0.65, 0.65, 1.45, 1.05, 0.5];
  slide.addTable(tableData, {
    x: 0.4,
    y: yPos,
    w: 7.15,
    colW,
    fontSize: 6.8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 2, 2, 2],
  });

  const imgColX = 0.4 + colW[0] + colW[1] + colW[2] + colW[3] + colW[4] + 0.05;
  const imgW = colW[5] - 0.1;
  const headerHeight = 0.3;

  items.forEach((item, idx) => {
    const sr = item.srNo ?? idx + 1;
    const imgY = yPos + headerHeight + idx * rowHeight + 0.05;
    const imgH = rowHeight - 0.1;
    const imgPath = getFullUrl(item.thermalImageUrl || `/reference-assets/mep/thermal/thermal_scan_${sr}.png`);

    safeAddImage(slide, {
      path: imgPath,
      x: imgColX,
      y: imgY,
      w: imgW,
      h: imgH,
    });
  });
}

/**
 * MEP Slide 106: Thermal Inspection Intro & Part 1 Table
 */
function renderMepThermalIntroSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Thermal Inspection of Electrical Panels (ΔT)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const th = d.thermalInspection || { scanItems: [] };
  const scans = th.scanItems || [];
  const introScans = scans.slice(0, 3);

  // Methodology narrative
  slide.addText(
    th.introText ||
      'Thermography is a method of inspecting electrical and mechanical equipment by obtaining heat distribution pictures. It is a non-invasive, non-destructive type of predictive maintenance tool which can monitor the condition of plant machinery and electrical equipment. Thermographic study can be conducted for the plant and machinery even when the plant is operational.',
    {
      x: 0.4,
      y: 0.92,
      w: 7.15,
      h: 0.65,
      fontSize: 8.5,
      fontFace: FONT_BODY,
      color: COLORS.slateDark,
      fill: { color: 'F8FAFC' },
      line: { color: COLORS.borderGray, pt: 0.5 },
      margin: [3, 5, 3, 5],
    }
  );

  // Side-by-side: Summary Table (Left)
  const normVal = th.summaryNormal ?? 72;
  const alertVal = th.summaryAlert ?? 19;
  const highVal = th.summaryHigh ?? 10;
  const severeVal = th.summarySevere ?? 6;

  const summaryTableData: any[][] = [
    [{ text: 'Summary', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center', colspan: 2 } }],
    [
      { text: 'Normal', options: { bold: true, fill: { color: 'FFFFFF' } } },
      { text: `${normVal}`, options: { bold: true, align: 'center', fill: { color: 'FFFFFF' } } },
    ],
    [
      { text: 'Alert', options: { bold: true, fill: { color: 'F8FAFC' } } },
      { text: `${alertVal}`, options: { bold: true, align: 'center', fill: { color: 'F8FAFC' } } },
    ],
    [
      { text: 'High', options: { bold: true, fill: { color: 'FFFFFF' } } },
      { text: `${highVal}`, options: { bold: true, align: 'center', fill: { color: 'FFFFFF' } } },
    ],
    [
      { text: 'Severe', options: { bold: true, fill: { color: 'F8FAFC' } } },
      { text: `${severeVal}`, options: { bold: true, align: 'center', fill: { color: 'F8FAFC' } } },
    ],
  ];

  slide.addTable(summaryTableData, {
    x: 0.4,
    y: 1.62,
    w: 3.2,
    colW: [2.0, 1.2],
    fontSize: 8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 4, 2, 4],
  });

  // Side-by-side: Chart on the Right
  try {
    const chartData = [
      {
        name: 'Thermography Summary',
        labels: ['Normal', 'Alert', 'High', 'Severe'],
        values: [normVal, alertVal, highVal, severeVal],
      },
    ];
    slide.addChart(pptx.ChartType.pie, chartData, {
      x: 3.8,
      y: 1.6,
      w: 3.75,
      h: 1.05,
      chartColors: ['00D000', 'FFD700', 'FF4500', '800000'],
      showLegend: true,
      legendPos: 'r',
      showPercent: true,
      legendFontSize: 8,
    });
  } catch (e) {
    // Fallback if chart addition fails
    const summaryText = `Summary: Normal (${normVal}) | Alert (${alertVal}) | High (${highVal}) | Severe (${severeVal})`;
    slide.addText(summaryText, {
      x: 3.8,
      y: 1.62,
      w: 3.75,
      h: 0.95,
      fontSize: 8.5,
      bold: true,
      color: '1B365D',
      fill: { color: 'E2E8F0' },
      align: 'center',
    });
  }

  buildAndAddThermalTable(slide, introScans, 2.75, 7.2);
}

/**
 * MEP Slides 107-124: Thermal Inspection Continuation Slides (6 items per page)
 */
function renderMepThermalContinuationSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: any = slideItem.data || {};
  const cont = d.thermalContinuation || { items: [], pageIndex: 2, totalSubPages: 19 };
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', `Thermal Inspection of Electrical Panels (Part ${cont.pageIndex} of ${cont.totalSubPages})`);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

}

/**
 * Helper to build and add Earth Resistance Table with pit photos in PPTX
 */
function buildAndAddEarthPitTable(
  slide: pptxgen.Slide,
  items: MepEarthPitItem[],
  yPos: number,
  hAvailable: number
) {
  if (!items || items.length === 0) return;

  const rowCount = items.length;
  const rowHeight = Math.min(1.2, (hAvailable - 0.3) / (rowCount || 1));

  const tableData: any[][] = [
    [
      { text: 'SL. NO.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'REFERENCE/ PHOTO', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Location', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'EARTH PIT DETAIL', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'MEASURED RESISTANCE (ohm)', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Remark', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    ...items.map((item, idx) => {
      const sr = item.srNo ?? item.slNo ?? idx + 1;
      const loc = item.location || 'LT Panel Back side';
      const detail = item.earthPitDetail || item.pitDetail || 'LT Panel Body Earthing';
      const res = item.measuredResistance ?? item.measuredOhms ?? 0.5;
      const remark = item.remark || item.conditionRemark || 'Within recommended limit';

      return [
        { text: `${sr}`, options: { bold: true, align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: '', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: loc, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: detail, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${res}`, options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: remark, options: { align: 'center', color: COLORS.slateDark, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ];
    }),
  ];

  const colW = [0.6, 1.8, 1.4, 1.6, 0.9, 0.85];
  slide.addTable(tableData, {
    x: 0.4,
    y: yPos,
    w: 7.15,
    colW,
    fontSize: 7.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });

  const imgColX = 0.4 + colW[0] + 0.05;
  const imgW = colW[1] - 0.1;
  const headerHeight = 0.3;

  items.forEach((item, idx) => {
    const sr = item.srNo ?? item.slNo ?? idx + 1;
    const imgY = yPos + headerHeight + idx * rowHeight + 0.04;
    const imgH = rowHeight - 0.08;
    const imgPath = getFullUrl(item.photoUrl || `/reference-assets/mep/earth-pits/pit_${sr}.png`);

    safeAddImage(slide, {
      path: imgPath,
      x: imgColX,
      y: imgY,
      w: imgW,
      h: imgH,
    });
  });
}

/**
 * MEP Slide 125: Earth Resistance Test Intro & Part 1 Table
 */
function renderMepEarthIntroSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Earth Resistance Testing (ΔR / Fall of Potential Method)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const earth = d.earthResistance || { items: [] };
  const allItems = earth.items || [];
  const introItems = allItems.slice(0, 4);

  const title = earth.introTitle || 'Earth Resistance Test:';
  const p1 = earth.introParagraph1 || 'Earth Resistance test is done to measure the resistance between a grounding electrode and the earth. For measuring the resistance, the "Fall of potential earth ground Test" method is used.';
  const p2 = earth.introParagraph2 || 'Fall of potential measurement uses two stakes and the electrode under test to prove the correct installation of a system, check the grounding system that\'s already in place before building, or this type of test can be used as part of a continued maintenance program.';
  const p3 = earth.introParagraph3 || 'Two earth stakes are placed in the soil in a direct line--line them up away from the earth electrode of interest, usually 20 meters apart is sufficient. Then tester generated a known current between the outer stake and the ground electrode while the inner stake measured for any drop in voltage potential.';

  // Left Narrative Box with Title and Paragraphs (No outer box/line)
  slide.addText([
    { text: `${title}\n\n`, options: { fontSize: 11, bold: true, color: '1B365D' } },
    { text: `${p1}\n\n${p2}\n\n${p3}`, options: { fontSize: 7.2, color: COLORS.slateDark } }
  ], {
    x: 0.4,
    y: 0.95,
    w: 3.8,
    h: 3.9,
    margin: [2, 2, 2, 2],
  });

  // Right Diagram Image (Exact 8.28 cm x 10.16 cm ratio -> 3.1in x 3.8in)
  const diagPath = getFullUrl(earth.diagramUrl || '/reference-assets/mep/earth-pits/earth_test_diagram.jpg');
  safeAddImage(slide, {
    path: diagPath,
    x: 4.4,
    y: 0.95,
    w: 3.15,
    h: 3.86,
  });

  // Bottom Table: First 4 rows
  buildAndAddEarthPitTable(slide, introItems, 5.0, 5.0);
}

/**
 * MEP Slides 126-131: Earth Resistance Continuation Slides
 */
function renderMepEarthContinuationSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: any = slideItem.data || {};
  const cont = d.earthContinuation || { items: [], pageIndex: 2, totalSubPages: 7 };
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', `Earth Resistance Testing (Part ${cont.pageIndex} of ${cont.totalSubPages})`);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  buildAndAddEarthPitTable(slide, cont.items, 0.95, 9.5);
}

/**
 * Shared Helper to render Lux Schedule Table in PPTX
 */
function buildAndAddLuxScheduleTable(
  slide: pptxgen.Slide,
  items: MepLuxScheduleItem[],
  yPos: number,
  totalHeight: number
) {
  if (!items || items.length === 0) return;
  const rowHeight = totalHeight / (items.length + 1);
  const tableData: any[][] = [
    [
      { text: 'SL. NO.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'REFERENCE/ PHOTO', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Location', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      { text: 'Lux level', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Recommended', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
      { text: 'Remark', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center' } },
    ],
    ...items.map((item, idx) => {
      const sr = item.srNo ?? idx + 1;
      const loc = item.location || 'Drive Way';
      const lux = item.luxLevel ?? '-';
      const rec = item.recommended || '50-100';
      const remark = item.remark || 'Within recommended limits';

      return [
        { text: `${sr}`, options: { bold: true, align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: '', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: loc, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${lux}`, options: { bold: true, align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: rec, options: { align: 'center', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: remark, options: { align: 'center', color: COLORS.slateDark, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ];
    }),
  ];

  const colW = [0.45, 2.45, 1.5, 0.85, 0.95, 0.95];
  slide.addTable(tableData, {
    x: 0.4,
    y: yPos,
    w: 7.15,
    colW,
    fontSize: 7.2,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });

  const imgColX = 0.4 + colW[0] + 0.05;
  const imgW = colW[1] - 0.1;
  const headerHeight = 0.3;

  items.forEach((item, idx) => {
    const sr = item.srNo ?? idx + 1;
    const imgY = yPos + headerHeight + idx * rowHeight + 0.04;
    const imgH = rowHeight - 0.08;
    const imgPath = getFullUrl(item.photoUrl || `/reference-assets/mep/lux/items/lux_${sr}.png`);

    // Center photo horizontally to preserve square aspect ratio without distortion
    const targetW = Math.min(imgW, imgH * 1.05);
    const offsetX = imgColX + (imgW - targetW) / 2;

    safeAddImage(slide, {
      path: imgPath,
      x: offsetX,
      y: imgY,
      w: targetW,
      h: imgH,
    });
  });
}

/**
 * Slide 132: Lux Level Testing Intro & Part 1 Table
 */
function renderMepLuxIntroSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Lux Level Testing (Illuminance Measurement)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lux = d.luxLevelTesting || { items: [] };
  const allItems = lux.items || [];
  const introItems = allItems.slice(0, 3);

  const title = lux.introTitle || 'Lux Level Testing:';
  const p1 = lux.introParagraph1 || 'Lux is simply the unit of measure used to describe the number of lumens falling on a square foot (footcandles) or square meter (lux) of a surface.';
  const p2 = lux.introParagraph2 || 'We use a light meter (also called an illuminance meter or lux meter) to measure the amount of light in a space/on a particular work surface. The light meter has a sensor that measures the light falling on it and provides the user with a measurable illuminance reading.';
  const p3 = lux.introParagraph3 || 'Measurement of light is taken during night at around 8:00pm at following areas.';

  // Left Narrative Box with increased legible font size
  slide.addText([
    { text: `${title}\n\n`, options: { fontSize: 12, bold: true, color: '1B365D' } },
    { text: `${p1}\n\n${p2}\n\n${p3}`, options: { fontSize: 8.5, color: COLORS.slateDark } }
  ], {
    x: 0.4,
    y: 0.95,
    w: 3.9,
    h: 3.0,
    margin: [2, 2, 2, 2],
  });

  // Right Meter Image (Exact 7.62 cm x 7.62 cm = 3.0 in x 3.0 in square)
  const meterPath = getFullUrl(lux.luxMeterPhotoUrl || '/reference-assets/mep/lux/slide_132_img_1.png');
  safeAddImage(slide, {
    path: meterPath,
    x: 4.55,
    y: 0.95,
    w: 3.0,
    h: 3.0,
  });

  // Bottom Table: First 3 rows - Starts right below with zero extra gap
  buildAndAddLuxScheduleTable(slide, introItems, 4.1, 6.2);
}

/**
 * Slides 133-135: Lux Level Testing Continuation Slides
 */
function renderMepLuxContinuationSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: any = slideItem.data || {};
  const cont = d.luxContinuation || { items: [], pageIndex: 2, totalSubPages: 5 };
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', `Lux Level Testing (Part ${cont.pageIndex} of ${cont.totalSubPages})`);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  // 5 rows covering the entire slide page cleanly
  buildAndAddLuxScheduleTable(slide, cont.items, 0.95, 9.4);
}

/**
 * Helper to render vector annotations (circles, pointer arrows, boxes, text) on a PPTX photo
 */
function addVectorAnnotationsToPptxSlide(
  slide: any,
  annotations: ImageAnnotation[] | undefined,
  imgX: number,
  imgY: number,
  imgW: number,
  imgH: number
) {
  if (!annotations || annotations.length === 0) return;

  annotations.forEach((ann) => {
    const col = (ann.color || '#ED1B34').replace('#', '');
    const strokeWidth = ann.strokeWidth ? Math.max(1, Math.round(ann.strokeWidth * 0.7)) : 2;

    if (ann.type === 'circle') {
      const w = ((ann.width || 12) / 100) * imgW;
      const h = ((ann.height || 12) / 100) * imgH;
      const x = imgX + (ann.x / 100) * imgW;
      const y = imgY + (ann.y / 100) * imgH;
      try {
        slide.addShape('ellipse', {
          x,
          y,
          w,
          h,
          fill: { type: 'none' },
          line: { color: col, width: strokeWidth },
        });
      } catch (e) {
        console.warn('Error adding circle annotation to slide:', e);
      }
    } else if (ann.type === 'arrow') {
      const x1 = imgX + (ann.x / 100) * imgW;
      const y1 = imgY + (ann.y / 100) * imgH;
      const x2 = imgX + ((ann.endX ?? ann.x) / 100) * imgW;
      const y2 = imgY + ((ann.endY ?? ann.y) / 100) * imgH;
      const w = x2 - x1;
      const h = y2 - y1;
      try {
        slide.addShape('line', {
          x: x1,
          y: y1,
          w,
          h,
          line: {
            color: col,
            width: strokeWidth,
            endArrowType: 'triangle',
          },
        });
      } catch (e) {
        console.warn('Error adding arrow annotation to slide:', e);
      }
    } else if (ann.type === 'rectangle') {
      const w = ((ann.width || 12) / 100) * imgW;
      const h = ((ann.height || 12) / 100) * imgH;
      const x = imgX + (ann.x / 100) * imgW;
      const y = imgY + (ann.y / 100) * imgH;
      try {
        slide.addShape('rect', {
          x,
          y,
          w,
          h,
          fill: { type: 'none' },
          line: { color: col, width: strokeWidth },
        });
      } catch (e) {
        console.warn('Error adding rect annotation to slide:', e);
      }
    } else if (ann.type === 'text' && ann.text) {
      const x = imgX + (ann.x / 100) * imgW;
      const y = imgY + (ann.y / 100) * imgH;
      try {
        slide.addText(ann.text, {
          x,
          y,
          w: 2.0,
          h: 0.35,
          color: col,
          fontSize: 10,
          bold: true,
        });
      } catch (e) {
        console.warn('Error adding text annotation to slide:', e);
      }
    }
  });
}

/**
 * Slide 136: Lux Level Testing Part 5 Table & East Atrium Photo
 * - 2 rows matching previous slide row height
 * - Exact 17.96 cm x 13.47 cm (7.07 in x 5.30 in) East Atrium photo with red circles and arrows
 * - Normal plain text caption without colored banner box
 */
function renderMepLuxPart5PhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Lux Level Testing (Part 5 & Photographic Evidence)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lux = d.luxLevelTesting || { items: [] };
  const allItems = lux.items || [];
  const part5Items = allItems.slice(18, 20);

  // Top table: 2 rows with height matching previous slide rows (~4.36 in total table height)
  buildAndAddLuxScheduleTable(slide, part5Items, 0.85, 4.36);

  // Bottom photo: East Atrium (Exact 17.96 cm x 13.47 cm = 7.07 in x 5.30 in)
  const showAnnotations = lux.showEastAtriumAnnotations !== false;
  const rawEastPhoto = lux.eastAtriumPhotoUrl || '/reference-assets/mep/lux/slide_136_img_2.jpg';
  const hasCustomAnnotations = lux.eastAtriumAnnotations && lux.eastAtriumAnnotations.length > 0;
  const eastPhotoPath = (showAnnotations && !hasCustomAnnotations && rawEastPhoto.includes('slide_136_img_2.jpg'))
    ? '/reference-assets/mep/lux/slide_136_annotated.jpg'
    : rawEastPhoto;
  const eastPhoto = getFullUrl(eastPhotoPath);
  const eastCaption = lux.eastAtriumCaption || 'LED lights of East atrium are out of order';

  safeAddImage(slide, {
    path: eastPhoto,
    x: 0.45,
    y: 5.35,
    w: 7.07,
    h: 5.30,
  });

  // If custom annotations are configured, overlay vector shapes on top of clean photo
  if (showAnnotations && hasCustomAnnotations) {
    addVectorAnnotationsToPptxSlide(slide, lux.eastAtriumAnnotations, 0.45, 5.35, 7.07, 5.30);
  }

  // Normal plain text caption centered below image with larger font size
  slide.addText(eastCaption, {
    x: 0.45,
    y: 10.70,
    w: 7.07,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });
}

/**
 * Slide 137: Lux Level Testing Photographic Evidence 1 (West Atrium & Front of Mall)
 * - Plain normal text captions with larger font size
 */
function renderMepLuxPhotoEvidence1Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Lux Level Testing (Photographic Evidence - Atrium & Facade)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lux: Partial<MepLuxLevelTestingData> = d.luxLevelTesting || {};
  const topPhoto = getFullUrl(lux.slide137TopPhotoUrl || '/reference-assets/mep/lux/slide_137_img_1.jpg');
  const topCaption = lux.slide137TopCaption || 'West Atrium is well lit';

  const btmPhoto = getFullUrl(lux.slide137BottomPhotoUrl || '/reference-assets/mep/lux/slide_137_img_2.jpg');
  const btmCaption = lux.slide137BottomCaption || 'Light is uneven at front side of mall, Some areas are having high lux and some are dark.';

  // Top Card (West Atrium)
  safeAddImage(slide, {
    path: topPhoto,
    x: 0.45,
    y: 0.95,
    w: 7.07,
    h: 4.60,
  });
  if (lux.slide137TopAnnotations && lux.slide137TopAnnotations.length > 0) {
    addVectorAnnotationsToPptxSlide(slide, lux.slide137TopAnnotations, 0.45, 0.95, 7.07, 4.60);
  }
  slide.addText(topCaption, {
    x: 0.45,
    y: 5.58,
    w: 7.07,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });

  // Bottom Card (Front of Mall)
  safeAddImage(slide, {
    path: btmPhoto,
    x: 0.45,
    y: 5.95,
    w: 7.07,
    h: 4.80,
  });
  if (lux.slide137BottomAnnotations && lux.slide137BottomAnnotations.length > 0) {
    addVectorAnnotationsToPptxSlide(slide, lux.slide137BottomAnnotations, 0.45, 5.95, 7.07, 4.80);
  }
  slide.addText(btmCaption, {
    x: 0.45,
    y: 10.78,
    w: 7.07,
    h: 0.35,
    fontSize: 10.5,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });
}

/**
 * Slide 138: Lux Level Testing Photographic Evidence 2 (Entrance Staircases & External Pole Lights)
 * - Plain normal text captions with larger font size
 */
function renderMepLuxPhotoEvidence2Slide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Lux Level Testing (Photographic Evidence - Staircases & External Lights)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const lux: Partial<MepLuxLevelTestingData> = d.luxLevelTesting || {};
  const topPhoto = getFullUrl(lux.slide138TopPhotoUrl || '/reference-assets/mep/lux/slide_138_img_1.jpg');
  const topCaption = lux.slide138TopCaption || 'Lux levels are less at entrance staircases to the East atrium';

  const bLeftPhoto = getFullUrl(lux.slide138BottomLeftPhotoUrl || '/reference-assets/mep/lux/slide_138_img_2.jpg');
  const bRightPhoto = getFullUrl(lux.slide138BottomRightPhotoUrl || '/reference-assets/mep/lux/slide_138_img_3.jpg');
  const btmCaption = lux.slide138BottomCaption || 'Most of the Pole lights at external areas are out of order.';

  // Top Card (Staircase)
  safeAddImage(slide, {
    path: topPhoto,
    x: 0.45,
    y: 0.95,
    w: 7.07,
    h: 4.80,
  });
  if (lux.slide138TopAnnotations && lux.slide138TopAnnotations.length > 0) {
    addVectorAnnotationsToPptxSlide(slide, lux.slide138TopAnnotations, 0.45, 0.95, 7.07, 4.80);
  }
  slide.addText(topCaption, {
    x: 0.45,
    y: 5.80,
    w: 7.07,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });

  // Bottom Dual Photo (2 Pole Lights side by side)
  safeAddImage(slide, {
    path: bLeftPhoto,
    x: 0.45,
    y: 6.20,
    w: 3.48,
    h: 4.40,
  });
  safeAddImage(slide, {
    path: bRightPhoto,
    x: 4.04,
    y: 6.20,
    w: 3.48,
    h: 4.40,
  });
  slide.addText(btmCaption, {
    x: 0.45,
    y: 10.65,
    w: 7.07,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: '1B365D',
    align: 'center',
    fontFace: FONT_BODY,
  });
}

/**
 * MEP Slides 125-138: Earth Resistance & Lux Testing
 */
function renderMepTestingAuditsSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', 'Earth Resistance (IS 3043) & Lux Level Testing (NBC 2016)');
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  let curY = 1.05;
  const tests = d.testingAudits;
  const pits = tests?.earthPits || [];
  const luxList = tests?.luxReadings || [];

  slide.addText('Earth Resistance Testing (Fall of Potential Method per IS 3043:1993)', {
    x: 0.4,
    y: curY,
    w: 7.02,
    h: 0.25,
    fontSize: 9.5,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });
  curY += 0.28;

  if (pits.length > 0) {
    const pitTableData: any[][] = [
      [
        { text: 'Pit Tag', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Location', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Measured (Ω)', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Limit (Ω)', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Status', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      ],
      ...pits.map((p, idx) => [
        { text: p.pitTag, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: p.location, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${p.measuredOhms} Ω`, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `< ${p.allowableLimitOhms} Ω`, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: p.status, options: { bold: true, color: p.status === 'Pass' ? '166534' : 'DC2626', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ]),
    ];
    slide.addTable(pitTableData, {
      x: 0.4,
      y: curY,
      w: 7.02,
      fontSize: 7.2,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
      margin: [2, 3, 2, 3],
    });
    curY += 0.25 * (pits.length + 1) + 0.25;
  }

  // Lux Table
  if (luxList.length > 0) {
    slide.addText('Lux Level Testing: Illumination Survey (NBC 2016 Part 8)', {
      x: 0.4,
      y: curY,
      w: 7.02,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    curY += 0.28;

    const luxTableData: any[][] = [
      [
        { text: 'Area / Zone', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Measured Lux', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Standard Lux', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Compliance', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
        { text: 'Observation', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF' } },
      ],
      ...luxList.map((lx, idx) => [
        { text: lx.areaZone, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${lx.measuredLux} Lux`, options: { bold: true, fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: `${lx.standardLux} Lux`, options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: lx.status, options: { bold: true, color: lx.status === 'Compliant' ? '166534' : 'DC2626', fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
        { text: lx.observation || '—', options: { fill: { color: idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' } } },
      ]),
    ];
    slide.addTable(luxTableData, {
      x: 0.4,
      y: curY,
      w: 7.02,
      fontSize: 7.2,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
      margin: [2, 3, 2, 3],
    });
  }
}

/**
 * MEP Slides 139-145: Site Walk-Through Observations
 */
function renderMepElectricalObservationsSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MEPElectricalSectionData = slideItem.data || {};
  const allObs = d.electricalObservations || [];
  const pageIdx = slideItem.obsPageIndex ?? 0;
  const pageSize = 6;
  const pageObs = allObs.slice(pageIdx * pageSize, (pageIdx + 1) * pageSize);
  const totalObsPages = slideItem.totalObsPages ?? Math.max(1, Math.ceil(allObs.length / pageSize));

  const categoryLabel = (pageObs[0]?.areaLocation || allObs[0]?.areaLocation || 'MEP Services').trim();
  const isElectrical = /electrical/i.test(categoryLabel);
  const isGeneralMep = /mep/i.test(categoryLabel);
  const subtitlePrefix = isElectrical ? 'Electrical Engineering' : isGeneralMep ? 'MEP Services' : categoryLabel;
  const titleLabel = `Site Walk Through Observations: (${categoryLabel.toUpperCase()})`;

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    totalObsPages > 1
      ? `${subtitlePrefix} Audit: Walk-Through Observations & Defect Register (${pageIdx + 1} of ${totalObsPages})`
      : `${subtitlePrefix} Audit: Walk-Through Observations & Defect Register`
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  const curY = 1.05;
  const tableW = 7.02;

  // Header banner / title
  slide.addText(titleLabel, {
    x: startX,
    y: curY,
    w: tableW,
    h: 0.25,
    fontSize: 9.5,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });

  const tableTopY = curY + 0.28;
  const colW = [0.45, 2.05, 2.00, 1.65, 0.87];
  const headerH = 0.35;
  const rowH = 1.45;

  if (pageObs.length > 0) {
    const obsTableData: any[][] = [
      [
        { text: 'SL. NO.', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center', valign: 'middle' } },
        { text: 'REFERENCE/ PHOTO', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center', valign: 'middle' } },
        { text: 'ISSUE / OBSERVATION', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'left', valign: 'middle' } },
        { text: 'NEXT STEP / RECOMMENDATION', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'left', valign: 'middle' } },
        { text: 'CRITICALITY', options: { bold: true, fill: { color: '43637D' }, color: 'FFFFFF', align: 'center', valign: 'middle' } },
      ],
      ...pageObs.map((obs, idx) => {
        const slNo = obs.slNo || (pageIdx * pageSize + idx + 1);
        const photoSrc = obs.photoUrl || obs.imageUrl || '';
        const isEven = idx % 2 === 0;
        const rowFill = isEven ? 'FFFFFF' : 'F8FAFC';
        const crit = (obs.criticality || 'Medium').toString().trim();
        const critColor =
          crit.toLowerCase() === 'high'
            ? 'DC2626'
            : crit.toLowerCase() === 'low'
            ? '166534'
            : crit.toLowerCase() === 'na' || crit.toLowerCase() === 'n/a'
            ? '64748B'
            : 'D97706';

        return [
          { text: String(slNo), options: { bold: true, color: '1B365D', fill: { color: rowFill }, align: 'center', valign: 'middle' } },
          {
            text: photoSrc ? '' : 'No photo reference',
            options: {
              fill: { color: rowFill },
              align: 'center',
              valign: 'middle',
              fontSize: 6.5,
              italic: true,
              color: '94A3B8',
            },
          },
          { text: obs.issueObservation, options: { fill: { color: rowFill }, align: 'left', valign: 'middle' } },
          { text: obs.nextStepRecommendation || '—', options: { fill: { color: rowFill }, align: 'left', valign: 'middle' } },
          { text: crit, options: { bold: true, color: critColor, fill: { color: rowFill }, align: 'center', valign: 'middle' } },
        ];
      }),
    ];

    slide.addTable(obsTableData, {
      x: startX,
      y: tableTopY,
      w: tableW,
      colW,
      rowH: [headerH, ...pageObs.map(() => rowH)],
      fontSize: 7.2,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
      margin: [2, 3, 2, 3],
    });

    // Overlay photos into REFERENCE/ PHOTO column if present
    pageObs.forEach((obs, idx) => {
      const slNo = obs.slNo || (pageIdx * pageSize + idx + 1);
      const photoSrc = obs.photoUrl || obs.imageUrl || '';
      if (!photoSrc) return;

      const photoX = startX + colW[0] + 0.05;
      const photoY = tableTopY + headerH + idx * rowH + 0.05;
      const photoW = colW[1] - 0.1;
      const photoHeight = rowH - 0.1;

      safeAddImage(slide, {
        path: getFullUrl(photoSrc),
        x: photoX,
        y: photoY,
        w: photoW,
        h: photoHeight,
        placeholderText: `Obs #${slNo}`,
      });
    });
  }
}

/**
 * SlideMEPCustomPage -> PPTX Direct Vector Renderer
 * Renders custom MEP consultant report pages (Plumbing, Fire Protection, HVAC, site photos with descriptions, tables, graphs, etc.)
 */
function renderMepCustomSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const page: DynamicMepPage = slideItem.data || { id: 'mep-custom', title: 'MEP Services', blocks: [] };
  const subTitle = page.subtitle ? `${page.title} — ${page.subtitle}` : page.title;
  addSlideHeader(slide, slideItem.sectionNum || '04', 'MEP Services', subTitle);
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  let curY = 1.05;
  const contentWidth = 7.02;
  const leftX = 0.4;
  const maxY = 10.8;

  const blocks = page.blocks || [];
  for (let idx = 0; idx < blocks.length; idx++) {
    if (curY >= maxY) break;
    const block = blocks[idx];

    switch (block.type) {
      case 'paragraph': {
        if (block.title) {
          slide.addText(block.title, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.25,
            fontSize: 9.5,
            bold: true,
            color: '43637D',
            fontFace: FONT_HEADING,
          });
          curY += 0.28;
        }

        if (block.text) {
          const lineCount = Math.max(1, Math.ceil(block.text.length / 90));
          const textH = Math.min(2.5, Math.max(0.35, lineCount * 0.2));
          slide.addText(block.text, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: textH,
            fontSize: 8.5,
            color: COLORS.slateDark,
            fontFace: FONT_BODY,
          });
          curY += textH + 0.1;
        }

        if (block.highlightText) {
          const bgCol = block.highlightType === 'warning' ? 'FEE2E2' : block.highlightType === 'success' ? 'D1FAE5' : 'F1F5F9';
          const txtCol = block.highlightType === 'warning' ? 'DC2626' : block.highlightType === 'success' ? '059669' : '43637D';
          const borderCol = block.highlightType === 'warning' ? 'DC2626' : block.highlightType === 'success' ? '059669' : '43637D';

          slide.addShape('rect', {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.45,
            fill: { color: bgCol },
            line: { color: borderCol, width: 1 },
            rectRadius: 0.04,
          });
          slide.addText(block.highlightText, {
            x: leftX + 0.1,
            y: curY + 0.05,
            w: contentWidth - 0.2,
            h: 0.35,
            fontSize: 8,
            bold: true,
            color: txtCol,
            fontFace: FONT_BODY,
          });
          curY += 0.55;
        }
        curY += 0.1;
        break;
      }

      case 'bullet_points': {
        if (block.title) {
          slide.addText(block.title, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.25,
            fontSize: 9.5,
            bold: true,
            color: '43637D',
            fontFace: FONT_HEADING,
          });
          curY += 0.28;
        }

        const bullets = block.bullets || [];
        if (bullets.length > 0) {
          const bulletText = bullets.map((b) => `•  ${b}`).join('\n');
          const bulletH = Math.min(2.5, Math.max(0.4, bullets.length * 0.28));
          slide.addText(bulletText, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: bulletH,
            fontSize: 8.5,
            color: COLORS.slateDark,
            fontFace: FONT_BODY,
          });
          curY += bulletH + 0.15;
        }
        break;
      }

      case 'image':
      case 'photo_grid': {
        if (block.title) {
          slide.addText(block.title, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.25,
            fontSize: 9.5,
            bold: true,
            color: '43637D',
            fontFace: FONT_HEADING,
          });
          curY += 0.28;
        }

        const photos: MepPhotoItem[] =
          block.photos && block.photos.length > 0
            ? block.photos
            : block.imageUrl
            ? [
                {
                  id: 'photo-1',
                  imageUrl: block.imageUrl,
                  caption: block.imageCaption || '',
                  description: block.imageDescription || '',
                  badge: block.badge,
                },
              ]
            : [];

        const effectiveGrid =
          block.gridLayout ||
          page.imageGridLayout ||
          (block.type === 'photo_grid'
            ? (photos.length > 2 ? '4_col_grid' : '2_col')
            : (photos.length > 1 ? '2_col' : '1_col_split'));

        if (effectiveGrid === '1_col_split') {
          const p = photos[0] || { imageUrl: '', caption: '', description: '' };
          const imgW = 2.8;
          const imgH = 1.85;
          if (p.imageUrl) {
            safeAddImage(slide, {
              path: getFullUrl(p.imageUrl),
              x: leftX,
              y: curY,
              w: imgW,
              h: imgH,
              placeholderText: p.caption || 'Site Photo',
            });
          }

          const textX = p.imageUrl ? leftX + imgW + 0.2 : leftX;
          const textW = p.imageUrl ? contentWidth - imgW - 0.2 : contentWidth;

          let descY = curY;
          if (p.caption) {
            slide.addText(p.caption, {
              x: textX,
              y: descY,
              w: textW,
              h: 0.3,
              fontSize: 9,
              bold: true,
              color: COLORS.slateDark,
              fontFace: FONT_HEADING,
            });
            descY += 0.32;
          }

          if (p.description) {
            slide.addText(p.description, {
              x: textX,
              y: descY,
              w: textW,
              h: Math.max(0.6, imgH - (descY - curY)),
              fontSize: 8,
              color: COLORS.slateDark,
              fontFace: FONT_BODY,
            });
          }

          curY += Math.max(imgH, 1.2) + 0.2;
        } else if (effectiveGrid === '1_col_full') {
          const p = photos[0] || { imageUrl: '', caption: '', description: '' };
          const imgW = contentWidth;
          const imgH = 2.2;
          if (p.imageUrl) {
            safeAddImage(slide, {
              path: getFullUrl(p.imageUrl),
              x: leftX,
              y: curY,
              w: imgW,
              h: imgH,
              placeholderText: p.caption || 'Site Photo',
            });
            curY += imgH + 0.1;
          }

          if (p.caption) {
            slide.addText(p.caption, {
              x: leftX,
              y: curY,
              w: contentWidth,
              h: 0.25,
              fontSize: 8.5,
              bold: true,
              color: COLORS.slateDark,
              fontFace: FONT_HEADING,
            });
            curY += 0.28;
          }

          if (p.description) {
            slide.addText(p.description, {
              x: leftX,
              y: curY,
              w: contentWidth,
              h: 0.5,
              fontSize: 7.8,
              color: COLORS.slateDark,
              fontFace: FONT_BODY,
            });
            curY += 0.55;
          }
          curY += 0.1;
        } else {
          // Multi-photo grids: 2_col, 3_col, 4_col_grid, 4_col_row
          let cols = 2;
          let photoH = 1.3;
          let cardH = 2.1;
          if (effectiveGrid === '3_col') {
            cols = 3;
            photoH = 1.15;
            cardH = 1.95;
          } else if (effectiveGrid === '4_col_row') {
            cols = 4;
            photoH = 0.95;
            cardH = 1.75;
          } else if (effectiveGrid === '4_col_grid') {
            cols = 2;
            photoH = 1.1;
            cardH = 1.85;
          }

          const gap = 0.15;
          const cardW = (contentWidth - gap * (cols - 1)) / cols;

          photos.slice(0, effectiveGrid === '4_col_grid' ? 4 : cols).forEach((p, pIdx) => {
            const rowIdx = effectiveGrid === '4_col_grid' ? Math.floor(pIdx / 2) : 0;
            const colIdx = effectiveGrid === '4_col_grid' ? pIdx % 2 : pIdx;
            const colX = leftX + colIdx * (cardW + gap);
            const cardY = curY + rowIdx * (cardH + 0.1);

            slide.addShape('rect', {
              x: colX,
              y: cardY,
              w: cardW,
              h: cardH,
              fill: { color: 'F8FAFC' },
              line: { color: COLORS.borderGray, width: 0.8 },
              rectRadius: 0.04,
            });

            safeAddImage(slide, {
              path: getFullUrl(p.imageUrl),
              x: colX + 0.06,
              y: cardY + 0.06,
              w: cardW - 0.12,
              h: photoH,
              placeholderText: p.caption || 'Site Photo',
            });

            const capText = p.caption ? p.caption : '';
            const descText = p.description ? `\n${p.description}` : '';
            slide.addText(`${capText}${descText}`, {
              x: colX + 0.06,
              y: cardY + photoH + 0.06,
              w: cardW - 0.12,
              h: cardH - photoH - 0.1,
              fontSize: 7.2,
              color: COLORS.slateDark,
              fontFace: FONT_BODY,
            });
          });

          const totalRows = effectiveGrid === '4_col_grid' && photos.length > 2 ? 2 : 1;
          curY += totalRows * (cardH + 0.1) + 0.1;
        }
        break;
      }

      case 'table': {
        if (block.title) {
          slide.addText(block.title, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.25,
            fontSize: 9.5,
            bold: true,
            color: '43637D',
            fontFace: FONT_HEADING,
          });
          curY += 0.28;
        }

        const headers = block.tableHeaders || ['Item', 'Specification', 'Capacity', 'Status'];
        const rows = block.tableRows || [];

        const tableData: any[][] = [
          headers.map((h) => ({
            text: h,
            options: {
              bold: true,
              fill: { color: '43637D' },
              color: 'FFFFFF',
              fontSize: 7.5,
            },
          })),
          ...rows.map((row, rIdx) =>
            row.map((cell, cIdx) => ({
              text: cell,
              options: {
                fill: { color: rIdx % 2 === 0 ? 'FFFFFF' : 'F8FAFC' },
                color: COLORS.slateDark,
                bold: cIdx === 0,
                fontSize: 7.2,
              },
            }))
          ),
        ];

        const rowCount = tableData.length;
        const estTableH = Math.min(3.2, Math.max(0.6, rowCount * 0.25));

        slide.addTable(tableData, {
          x: leftX,
          y: curY,
          w: contentWidth,
          fontSize: 7.2,
          fontFace: FONT_BODY,
          border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
          margin: [2, 3, 2, 3],
        });
        curY += estTableH + 0.1;

        if (block.tableNote) {
          slide.addText(block.tableNote, {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.2,
            fontSize: 7,
            italic: true,
            color: COLORS.slateMuted,
            fontFace: FONT_BODY,
          });
          curY += 0.25;
        }
        break;
      }

      case 'graph_image': {
        if (block.title || block.graphTitle) {
          slide.addText(block.title || block.graphTitle || 'Waveform / Graph Analysis', {
            x: leftX,
            y: curY,
            w: contentWidth,
            h: 0.25,
            fontSize: 9.5,
            bold: true,
            color: '43637D',
            fontFace: FONT_HEADING,
          });
          curY += 0.28;
        }

        const graphW = 3.2;
        const graphH = 1.9;
        if (block.graphImageUrl) {
          safeAddImage(slide, {
            path: getFullUrl(block.graphImageUrl),
            x: leftX,
            y: curY,
            w: graphW,
            h: graphH,
            placeholderText: block.graphTitle || 'Waveform Analysis',
          });
        }

        const gTextX = block.graphImageUrl ? leftX + graphW + 0.2 : leftX;
        const gTextW = block.graphImageUrl ? contentWidth - graphW - 0.2 : contentWidth;

        let gDescY = curY;
        if (block.graphTitle) {
          slide.addText(block.graphTitle, {
            x: gTextX,
            y: gDescY,
            w: gTextW,
            h: 0.25,
            fontSize: 8.5,
            bold: true,
            color: COLORS.slateDark,
            fontFace: FONT_HEADING,
          });
          gDescY += 0.28;
        }

        if (block.graphDescription) {
          slide.addText(block.graphDescription, {
            x: gTextX,
            y: gDescY,
            w: gTextW,
            h: 0.8,
            fontSize: 7.8,
            color: COLORS.slateDark,
            fontFace: FONT_BODY,
          });
          gDescY += 0.85;
        }

        const metrics = block.graphMetrics || [];
        if (metrics.length > 0) {
          const mText = metrics.map((m) => `${m.label}: ${m.value}`).join('  |  ');
          slide.addText(mText, {
            x: gTextX,
            y: gDescY,
            w: gTextW,
            h: 0.25,
            fontSize: 7.2,
            bold: true,
            color: '43637D',
            fontFace: FONT_BODY,
          });
        }

        curY += Math.max(graphH, 1.4) + 0.2;
        break;
      }
    }
  }
}

/**
 * SlideMEPVTIntro -> PPTX Vector Renderer (Slide 146)
 */
function renderMepVTIntroSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const d: MepVerticalTransportationData = slideItem.data || { introPhotos: [] };
  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    'Vertical Transportation: Lifts and Escalators Overview & Compliance'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  const totalW = 7.02;
  const startY = 1.05;

  const photos = d.introPhotos || [];
  const meetingPhoto = photos[0]?.imageUrl || '/reference-assets/vt/slide_146_img_1.jpg';
  const escalatorGraphic = photos[1]?.imageUrl || '/reference-assets/vt/slide_146_img_2.png';

  // 1. Hero Banner across top
  const heroH = 1.4;
  safeAddImage(slide, {
    path: getFullUrl(meetingPhoto),
    x: startX,
    y: startY,
    w: totalW,
    h: heroH,
    placeholderText: 'Vertical Transportation Assessment',
  });

  // Dark slate overlay block on left of hero banner
  const blockW = 3.9;
  slide.addShape(pptx.ShapeType.rect, {
    x: startX,
    y: startY,
    w: blockW,
    h: heroH,
    fill: { color: '43637D' },
  });
  slide.addText(d.introTitle || 'Vertical Transportation', {
    x: startX + 0.3,
    y: startY + 0.45,
    w: blockW - 0.6,
    h: 0.5,
    fontSize: 20,
    color: 'FFFFFF',
    fontFace: FONT_HEADING,
  });

  // 2. Main Body Content (Exact format as reference image 2)
  const bodyY = startY + heroH + 0.2;
  const introTextPart1 = [
    'Vertical transportation system includes all kinds of transportation media within the mall, such as lifts and escalators. This is the most important building services system for multi-story buildings. Every customer or visitor of the mall needs to take lifts or escalators multiple times during the visit.',
    'In this section, we shall look into the design basis, safety devices, Maintenance status and compliance aspects of the lifts and escalators.',
    'Escalators:\nThe mall has total 10 Nos escalators of Kone (Model ECO3000) at the following locations:\n  West atrium - 6 Nos\n  East atrium - 3 Nos\n  Shoppers stop - 1 Nos',
    'Out of Total 10 Nos Escalators, only 7 escalators are found operational during audit. 3 Nos escalators were in breakdown due to belt issue. Complaint was logged with AMC vendor and required material was in transit. Therefore inspection was done for only 6 escalators. Due to crowd in Shoppers stop their one escalator also could not be taken into shutdown and testing.',
    'All Escalators are under comprehensive AMC with OEM Kone so periodic maintenance is carried out by Kone maintenance team as per schedule. All the maintenance records are found at site.',
    'All Escalators were inspected by the Electrical Safety Department Uttar Pradesh dt. 06 Sept 2021 and issued NOC for the next three years.',
    '  Installation year of escalators – 2005\n  Duty cycle of escalators - 16 hours/ day\n  Typical Service life of escalators - 100,000 hours\n  Therefore tentative useful life of escalators - 17 Years i.e. By 2022.\nSo recommended to get the escalators modernized to overcome the challenge of High maintenance and repair costs, frequent downtime, lagging compliance with modern safety standards and high energy consumption.',
    'A detailed description of the installations with functional checks and walk-through observations of the escalators is given below:',
  ].join('\n\n');

  slide.addText(introTextPart1, {
    x: startX,
    y: bodyY,
    w: 4.65,
    h: 5.8,
    fontSize: 7.8,
    color: '334155',
    fontFace: FONT_BODY,
    lineSpacing: 12,
  });

  // Floating Escalator Graphic on Right (Exact 5.73cm x 5.98cm = 2.256in x 2.354in)
  safeAddImage(slide, {
    path: getFullUrl(escalatorGraphic),
    x: startX + 4.75,
    y: bodyY + 1.2,
    w: 2.26,
    h: 2.35,
    placeholderText: 'Escalator Graphic',
  });
}

/**
 * SlideMEPEscalatorChecklist -> PPTX Vector Renderer (Slides 147–158)
 */
function renderMepEscalatorChecklistSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const esc: MepEscalatorUnit = slideItem.escalator;
  const part = slideItem.part || 1;
  const items = part === 1 ? esc.checklistPart1 : esc.checklistPart2;

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    part === 1
      ? `${esc.unitName}: Technical Specifications & Functional Checklist (Part 1 of 2)`
      : `${esc.unitName}: Functional Safeties Checklist & Site Observations (Part 2 of 2)`
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  const tableW = 7.02;

  // Table starts directly at top (upper heading removed as requested)
  const tableTopY = 1.05;
  const colW = [0.65, 3.8, 1.3, 1.27];
  const tableData: any[] = [
    [
      { text: 'Sl. No.', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'center' } },
      { text: 'Check Parameter', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'left' } },
      { text: 'Status / Value', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'left' } },
      { text: 'Remark', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'left' } },
    ],
    ...items.map((r, rIdx) => {
      const isHeader = !r.check && r.srNo && !r.status;
      if (isHeader) {
        return [
          { text: r.srNo, options: { bold: true, color: '43637D', fill: { color: 'EAEFEF' }, colspan: 4, align: 'left' } },
          { text: '' },
          { text: '' },
          { text: '' },
        ];
      }
      const fill = rIdx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
      return [
        { text: r.srNo, options: { bold: true, color: '334155', fill: { color: fill }, align: 'center' } },
        { text: r.check, options: { color: '0F172A', fill: { color: fill }, align: 'left' } },
        { text: r.status, options: { bold: true, color: r.status === 'No' ? 'B91C1C' : '0F172A', fill: { color: fill }, align: 'left' } },
        { text: r.remark || '-', options: { color: '475569', fill: { color: fill }, align: 'left' } },
      ];
    }),
  ];

  const maxTableH = part === 1 ? 9.2 : 6.8;
  slide.addTable(tableData, {
    x: startX,
    y: tableTopY,
    w: tableW,
    colW,
    fontSize: 6.8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.4, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });

  // If part 2, render Observations below table
  if (part === 2 && esc.observations && esc.observations.length > 0) {
    const obsY = tableTopY + 7.0;
    slide.addText('Observation:', {
      x: startX,
      y: obsY,
      w: tableW,
      h: 0.22,
      fontSize: 8.0,
      bold: true,
      color: '43637D',
      fontFace: FONT_HEADING,
    });
    const obsText = esc.observations.map((o) => `• ${o}`).join('\n');
    slide.addText(obsText, {
      x: startX,
      y: obsY + 0.25,
      w: tableW,
      h: 1.8,
      fontSize: 7.2,
      color: '1E293B',
      fontFace: FONT_BODY,
      lineSpacing: 10,
    });
  }
}

/**
 * SlideMEPEscalatorPhotos -> PPTX Vector Renderer (Slides 159 & 160)
 */
function renderMepEscalatorPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const part = slideItem.part || 1;
  const photos = slideItem.photos || [];

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    part === 1
      ? 'Escalators: Photographic Evidence of Safety Devices & Deficiencies'
      : 'Escalators: Photographic Evidence of Operations & AMC Compliance'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  // 2 columns x 3 rows with exact 7.62cm (3.0 inch) square pictures and plain captions underneath
  const photoW = 3.0; // 7.62 cm = 3.0 inches
  const photoH = 3.0; // 7.62 cm = 3.0 inches
  const colGap = 0.55;
  const rowGap = 0.4;
  const startX = 0.55;
  const startY = 1.05;

  photos.slice(0, 6).forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = startX + col * (photoW + colGap);
    const py = startY + row * (photoH + rowGap);

    safeAddImage(slide, {
      path: getFullUrl(item.imageUrl),
      x: px,
      y: py,
      w: photoW,
      h: photoH,
      placeholderText: item.caption,
    });
    // Plain text caption normally written below (no box)
    slide.addText(item.caption, {
      x: px - 0.2,
      y: py + photoH + 0.05,
      w: photoW + 0.4,
      h: 0.3,
      fontSize: 7.5,
      bold: false,
      color: '1E293B',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

/**
 * SlideMEPLiftChecklist -> PPTX Vector Renderer (Slides 161, 162, 164, 165, etc.)
 */
function renderMepLiftChecklistSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const lift: MepLiftUnit = slideItem.lift;
  const part = slideItem.part || 1;
  const items = (part === 1 ? lift.checklistPart1 : lift.checklistPart2) || [];
  const liftIndex = slideItem.liftIndex || 0;

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    part === 1
      ? `${lift.equipmentId}: Specifications & Inspection Checklist (Part 1 of 3)`
      : `${lift.equipmentId}: Hoistway & Machine Room Functional Checklist (Part 2 of 3)`
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  let curY = 1.05;
  const tableW = 7.02;

  // Intro text on starting lift slide (Lift #1 Part 1 matching Reference Image 1)
  if (liftIndex === 0 && part === 1) {
    slide.addText('Lift:\nThere are total 6 Nos lifts provided of Kone (3 Capsules Lifts for customers and 3 Service lifts for back of house services. 5 Lifts are found operational out of total 6. 1 Service lift is in breakdown since long.', {
      x: startX,
      y: curY,
      w: tableW,
      h: 0.45,
      fontSize: 7.2,
      color: '1E293B',
      fontFace: FONT_BODY,
    });
    curY += 0.52;
  }

  // If part 1: Specifications 2-column Table at top matching Reference Image 1
  if (part === 1) {
    const specsData: any[] = [
      [
        { text: `Equipment ID : ${lift.equipmentId}`, options: { bold: true, color: '0F172A', align: 'left' } },
        { text: `Capacity : ${lift.capacity}`, options: { bold: true, color: '0F172A', align: 'left' } },
      ],
      [
        { text: `Location : ${lift.location}`, options: { bold: true, color: '0F172A', align: 'left' } },
        { text: `Status : ${lift.status}`, options: { bold: true, color: '0F172A', align: 'left' } },
      ],
      [
        { text: `Type : ${lift.typeAndLevels || `${lift.type || 'Passenger'} / Level: ${lift.level || 'LG to 2nd Floor'}`}`, options: { bold: true, color: '0F172A', align: 'left' } },
        { text: `Installation Year : ${lift.installationYear}`, options: { bold: true, color: '0F172A', align: 'left' } },
      ],
    ];
    slide.addTable(specsData, {
      x: startX,
      y: curY,
      w: tableW,
      colW: [tableW / 2, tableW / 2],
      fontSize: 6.8,
      fontFace: FONT_BODY,
      border: { type: 'solid', pt: 0.4, color: COLORS.borderGray },
      margin: [1, 2, 1, 2],
    });
    curY += 0.72;
  }

  // Checklist Table
  const colW = [0.65, 3.8, 1.3, 1.27];
  const tableData: any[] = [
    [
      { text: 'Sl. No.', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'center' } },
      { text: 'Check', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'left' } },
      { text: 'Status', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'left' } },
      { text: 'Remark', options: { bold: true, color: 'FFFFFF', fill: { color: '43637D' }, align: 'left' } },
    ],
    ...items.map((r, rIdx) => {
      const isHeader = !r.check && r.srNo && !r.status;
      if (isHeader) {
        return [
          { text: r.srNo, options: { bold: true, color: '43637D', fill: { color: 'EAEFEF' }, colspan: 4, align: 'left' } },
          { text: '' },
          { text: '' },
          { text: '' },
        ];
      }
      const fill = rIdx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
      return [
        { text: r.srNo, options: { bold: true, color: '334155', fill: { color: fill }, align: 'center' } },
        { text: r.check, options: { color: '0F172A', fill: { color: fill }, align: 'left' } },
        { text: r.status, options: { bold: true, color: r.status === 'No' || r.status === 'Not functional' ? 'B91C1C' : '0F172A', fill: { color: fill }, align: 'left' } },
        { text: r.remark || '-', options: { color: '475569', fill: { color: fill }, align: 'left' } },
      ];
    }),
  ];

  slide.addTable(tableData, {
    x: startX,
    y: curY,
    w: tableW,
    colW,
    fontSize: 6.8,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.4, color: COLORS.borderGray },
    margin: [1, 2, 1, 2],
  });
}

/**
 * SlideMEPLiftPhotos -> PPTX Vector Renderer (Slides 163, 166, 169, 172, 175)
 */
function renderMepLiftPhotosSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const lift: MepLiftUnit = slideItem.lift;
  const photos = lift.photos || [];

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    `${lift.equipmentId}: Machine Room Audit Observations & Component Photos (Part 3 of 3)`
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  let curY = 1.05;
  const tableW = 7.02;

  // Top Observations List matching Reference Image 3 (Clean list, no yellow box)
  slide.addText('Observations:', {
    x: startX,
    y: curY,
    w: tableW,
    h: 0.22,
    fontSize: 8.5,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });
  curY += 0.25;

  const obsText = (lift.observations || []).map((o) => `• ${o}`).join('\n');
  slide.addText(obsText, {
    x: startX,
    y: curY,
    w: tableW,
    h: 1.8,
    fontSize: 6.8,
    color: '1E293B',
    fontFace: FONT_BODY,
    lineSpacing: 9.5,
  });
  curY += 1.95;

  // Bottom: 6 Component Photos (3 cols x 2 rows, exact 5.84cm x 7.62cm / 2.30in x 3.00in)
  const photoW = 2.30; // 5.84 cm = 2.30 in
  const photoH = 3.00; // 7.62 cm = 3.00 in
  const colGap = 0.06;
  const rowGap = 0.35;

  photos.slice(0, 6).forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const px = startX + col * (photoW + colGap);
    const py = curY + row * (photoH + rowGap);

    safeAddImage(slide, {
      path: getFullUrl(item.imageUrl),
      x: px,
      y: py,
      w: photoW,
      h: photoH,
      placeholderText: item.caption,
    });
    // Plain text caption normally written below (no box)
    slide.addText(item.caption, {
      x: px - 0.1,
      y: py + photoH + 0.05,
      w: photoW + 0.2,
      h: 0.28,
      fontSize: 7.2,
      bold: false,
      color: '1E293B',
      align: 'center',
      fontFace: FONT_BODY,
    });
  });
}

/**
 * SlideMEPLiftBreakdown -> PPTX Vector Renderer (Slide 176 / 178)
 */
function renderMepLiftBreakdownSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  const lift: MepLiftUnit = slideItem.breakdownLift || {
    id: 'lift-6',
    equipmentId: 'Lift # 6',
    location: 'Food Court back side',
    typeAndLevels: 'Service',
    status: 'Non-Operational',
    capacity: 'Not mentioned',
    installationYear: '2004-05 (Confirmed by Site team)',
    observations: [
      'Lift#06 which is located at back side of food court is not operational since long due to door and controlling issue.',
    ],
    checklistPart1: [],
    checklistPart2: [],
    photos: [],
  };
  const auditorNote =
    slideItem.auditorNote ||
    'Note: All Lifts and Escalators are inspected by Ex. Chief Electrical Inspector & Inspector of Lifts - Delhi Mr. Krishan Lal Grover along with MEP Consultant Deekshit Kumar.';

  addSlideHeader(
    slide,
    slideItem.sectionNum || '04',
    'MEP Services',
    'Non-Operational Lift No. 6 Audit & Statutory Inspection Summary'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  const tableW = 7.02;

  // 1. Specifications 2-column x 4-row Table matching Image 1
  const specsData: any[] = [
    [
      { text: `Equipment ID : ${lift.equipmentId || 'Lift # 6'}`, options: { bold: true, color: '0F172A', align: 'left' } },
      { text: `Capacity : ${lift.capacity && lift.capacity !== '3.6 kW' && !lift.capacity.includes('3.6') ? lift.capacity : 'Not mentioned'}`, options: { bold: true, color: '0F172A', align: 'left' } },
    ],
    [
      { text: `Location : ${lift.location || 'Food Court back side'}`, options: { bold: true, color: '0F172A', align: 'left' } },
      { text: `Status : ${lift.status || 'Non-Operational'}`, options: { bold: true, color: '0F172A', align: 'left' } },
    ],
    [
      { text: `Type : Service`, options: { bold: true, color: '0F172A', align: 'left' } },
      { text: `Installation Year : ${lift.installationYear || '2004-05 (Confirmed by Site team)'}`, options: { bold: true, color: '0F172A', align: 'left' } },
    ],
    [
      { text: `Travelling levels : LG to 2nd Floor`, options: { bold: true, color: '0F172A', align: 'left' } },
      { text: `Motor Capacity : 3.6 kW`, options: { bold: true, color: '0F172A', align: 'left' } },
    ],
  ];
  slide.addTable(specsData, {
    x: startX,
    y: 1.15,
    w: tableW,
    colW: [tableW / 2, tableW / 2],
    fontSize: 8.0,
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: COLORS.borderGray },
    margin: [2, 3, 2, 3],
  });

  // 2. Observations Section
  let curY = 1.15 + 1.25;
  slide.addText('Observations:', {
    x: startX,
    y: curY,
    w: tableW,
    h: 0.28,
    fontSize: 8.5,
    bold: true,
    color: '43637D',
    fontFace: FONT_HEADING,
  });
  curY += 0.32;
  const obsText =
    (lift.observations && lift.observations[0]) ||
    'Lift#06 which is located at back side of food court is not operational since long due to door and controlling issue.';
  slide.addText(obsText, {
    x: startX,
    y: curY,
    w: tableW,
    h: 0.6,
    fontSize: 8.0,
    color: '1E293B',
    fontFace: FONT_BODY,
    lineSpacing: 12,
  });
  curY += 0.75;

  // 3. Statutory Note Section
  const noteText = auditorNote.startsWith('Note:') ? auditorNote : `Note: ${auditorNote}`;
  slide.addText(noteText, {
    x: startX,
    y: curY,
    w: tableW,
    h: 0.8,
    fontSize: 8.0,
    color: '1E293B',
    fontFace: FONT_BODY,
    lineSpacing: 12,
  });
}

function renderBuildingComplianceSlide(
  pptx: pptxgen,
  slideItem: SlideItem,
  pageNum: number,
  totalPages: number
) {
  const slide = pptx.addSlide();
  addSlideHeader(
    slide,
    slideItem.sectionNum,
    'BUILDING COMPLIANCE',
    slideItem.title || 'Building Compliance — Statutory Approvals & NOCs Matrix'
  );
  addSlideFooterAndSidebar(slide, pageNum, totalPages);

  const startX = 0.4;
  let curY = 1.05;
  const tableW = 7.02;

  const detectedStage = slideItem.data?.stage || 'All';
  const bannerTitle =
    detectedStage === 'Pre-Construction'
      ? 'REGULATORY & STATUTORY CLEARANCES — Pre Construction'
      : detectedStage === 'Post-Construction'
      ? 'REGULATORY & STATUTORY CLEARANCES — Post Construction'
      : 'Building Compliance — Statutory Approvals, Environmental Consents & Clearances';

  // Top banner (clean, without badges as requested)
  slide.addShape(pptx.ShapeType.rect, {
    x: startX,
    y: curY,
    w: tableW,
    h: 0.52,
    fill: { color: '1B2A4A' },
    line: { color: 'C8962E', width: 1.5 },
  });

  slide.addText(bannerTitle, {
    x: startX + 0.2,
    y: curY + 0.1,
    w: tableW - 0.4,
    h: 0.32,
    fontSize: 9.5,
    bold: true,
    color: 'FFFFFF',
    fontFace: FONT_HEADING,
  });
  curY += 0.62;

  const items = slideItem.data?.items || [];

  const headers = [
    { text: 'Sl No.', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', align: 'center', fontSize: 8.5 } },
    { text: 'Particulars', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', fontSize: 8.5 } },
    { text: 'Approval authority', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', fontSize: 8.5 } },
    { text: 'Reference No', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', align: 'center', fontSize: 8.5 } },
    { text: 'Date of Approval', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', align: 'center', fontSize: 8.5 } },
    { text: 'Valid upto', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', align: 'center', fontSize: 8.5 } },
    { text: 'Remarks', options: { bold: true, fill: { color: '2B547E' }, color: 'FFFFFF', align: 'center', fontSize: 8.5 } },
  ];

  const rows = items.map((row: any, idx: number) => {
    const isEven = idx % 2 === 0;
    const bg = isEven ? 'FFFFFF' : 'F8FAFC';
    const particulars = row.particulars || row.complianceDetails || '';
    return [
      { text: String(row.sn || idx + 1), options: { fill: { color: bg }, color: '1E293B', align: 'center', fontSize: 8 } },
      { text: particulars, options: { fill: { color: bg }, color: '1E293B', bold: true, fontSize: 8 } },
      { text: row.authority || '-', options: { fill: { color: bg }, color: '334155', fontSize: 8 } },
      { text: row.refNo || 'Not Available', options: { fill: { color: bg }, color: '334155', align: 'center', fontSize: 8 } },
      { text: row.effectiveFrom || '-', options: { fill: { color: bg }, color: '475569', align: 'center', fontSize: 8 } },
      { text: row.effectiveTill || '-', options: { fill: { color: bg }, color: '059669', align: 'center', bold: true, fontSize: 8 } },
      { text: (row.remark && row.remark !== '-' && row.remark !== 'Not Available') ? row.remark : '-', options: { fill: { color: bg }, color: '475569', align: 'center', fontSize: 8 } },
    ];
  });

  slide.addTable([headers, ...rows], {
    x: startX,
    y: curY,
    w: tableW,
    colW: [0.38, 1.7, 1.35, 1.3, 0.75, 0.75, 0.79],
    fontFace: FONT_BODY,
    border: { type: 'solid', pt: 0.5, color: 'CBD5E1' },
    margin: [2, 3, 2, 3],
  });

  // Review Notes box below the table
  const reviewNotes: string[] | undefined = slideItem.data?.reviewNotes;
  if (reviewNotes && reviewNotes.length > 0) {
    const tableEstHeight = Math.min(5.2, (rows.length + 1) * 0.28);
    const notesY = Math.min(8.6, curY + tableEstHeight + 0.25);
    const stageTitle = detectedStage === 'Pre-Construction'
      ? 'Review of Pre Construction Approval & NOC'
      : detectedStage === 'Post-Construction'
      ? 'Review of Post Construction Approval & NOC'
      : 'Review of Statutory Approvals & NOC';

    slide.addShape(pptx.ShapeType.rect, {
      x: startX,
      y: notesY,
      w: tableW,
      h: 0.28,
      fill: { color: 'F1F5F9' },
      line: { color: 'CBD5E1', width: 0.5 },
    });

    slide.addText(stageTitle, {
      x: startX + 0.15,
      y: notesY + 0.04,
      w: tableW - 0.3,
      h: 0.2,
      fontSize: 8.5,
      bold: true,
      color: '1F497D',
      fontFace: FONT_HEADING,
    });

    const bulletsText = reviewNotes.map((pt: string) => `•  ${pt}`).join('\n');
    slide.addText(bulletsText, {
      x: startX + 0.15,
      y: notesY + 0.32,
      w: tableW - 0.3,
      h: 1.2,
      fontSize: 8,
      color: '334155',
      fontFace: FONT_BODY,
      lineSpacingMultiple: 1.15,
    });
  }
}

/**
 * Main Direct Native Vector PowerPoint Exporter in Standard A4 Portrait (7559675 x 10691813 EMUs)
 */
export async function exportToPowerPoint(
  report: FullTDDReport,
  _containerElementId = 'pdf-export-container',
  onProgress?: (progress: string) => void,
  targetIndices?: number[]
): Promise<void> {
  const pptx = new pptxgen();

  // Define Exact Standard A4 Portrait Dimensions (209.99mm x 296.99mm)
  pptx.defineLayout({
    name: 'A4_VVA_PORTRAIT',
    width: A4_WIDTH,
    height: A4_HEIGHT,
  });
  currentCompanyName =
    (report.metadata?.companyName || report.metadata?.consultantName || 'VVA Design Studio').trim() ||
    'VVA Design Studio';

  pptx.layout = 'A4_VVA_PORTRAIT';
  pptx.author = report.metadata.consultantName || currentCompanyName;
  pptx.company = currentCompanyName;
  pptx.title = `${report.metadata.projectName} — Technical Due Diligence Report`;

  if (onProgress) {
    onProgress('Compiling native A4 Portrait PowerPoint report slides...');
  }

  const slides: SlideItem[] = compileSlideDeck(report);
  const total = slides.length;

  for (let i = 0; i < total; i++) {
    if (targetIndices && targetIndices.length > 0 && !targetIndices.includes(i)) {
      continue;
    }
    const s = slides[i];
    const pageNum = i + 1;
    currentIsSectionStart = Boolean(s.isSectionStart);
    currentSectionHeaderPhotoUrl = s.sectionHeaderPhotoUrl;

    try {
      switch (s.type) {
        case 'cover':
          renderCoverSlide(pptx, report);
          break;
        case 'toc':
          renderTOCSlide(pptx, report, pageNum, total);
          break;
        case 'divider':
          renderDividerSlide(pptx, s, report, pageNum, total);
          break;
        case 'project_brief':
          renderProjectBriefSlide(pptx, report, pageNum, total, s);
          break;
        case 'scope_of_work':
          renderScopeOfWorkSlide(pptx, report, pageNum, total);
          break;
        case 'site_connectivity':
          await renderConnectivitySlide(pptx, report, pageNum, total, s);
          break;
        case 'site_layout':
          renderSiteLayoutSlide(pptx, report, pageNum, total);
          break;
        case 'timeline':
          renderTimelineSlide(pptx, s, report, pageNum, total);
          break;
        case 'exec_summary':
          renderExecSummarySlide(pptx, s, pageNum, total);
          break;
        case 'observation':
          renderObservationSlide(pptx, s, pageNum, total);
          break;
        case 'arch_photo_observation':
          renderArchPhotoObservationSlide(pptx, s, pageNum, total);
          break;
        case 'before_after':
          renderBeforeAfterSlide(pptx, s, pageNum, total);
          break;
        case 'mep_electrical_intro':
          renderMepElectricalIntroSlide(pptx, s, pageNum, total);
          break;
        case 'mep_power_distribution':
          renderMepPowerDistributionSlide(pptx, s, pageNum, total);
          break;
        case 'mep_power_consumption':
          renderMepPowerConsumptionSlide(pptx, s, pageNum, total);
          break;
        case 'mep_transformers_analysis':
          renderMepTransformersAnalysisSlide(pptx, s, pageNum, total);
          break;
        case 'mep_consumption_conclusion':
          renderMepConclusionSlide(pptx, s, pageNum, total);
          break;
        case 'mep_transformer_table':
          renderMepTransformerTableSlide(pptx, s, pageNum, total);
          break;
        case 'mep_transformer_photos':
          renderMepTransformerPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_power_quality_audit':
          renderMepPowerQualityAuditSlide(pptx, s, pageNum, total);
          break;
        case 'mep_power_quality_waveforms':
          renderMepPowerQualityWaveformsSlide(pptx, s, pageNum, total);
          break;
        case 'mep_transformers_pq':
          renderMepTransformersPQSlide(pptx, s, pageNum, total);
          break;
        case 'mep_dg_set_1':
          renderMepDGSet1Slide(pptx, s, pageNum, total);
          break;
        case 'mep_dg_set_2_3':
          renderMepDoubleDGSlide(pptx, s, pageNum, total, true);
          break;
        case 'mep_dg_set_4_5':
          renderMepDoubleDGSlide(pptx, s, pageNum, total, false);
          break;
        case 'mep_condenser_pumps_1_2':
          renderMepCondenserPumps12Slide(pptx, s, pageNum, total);
          break;
        case 'mep_condenser_pumps_3_7':
          renderMepCondenserPumps37Slide(pptx, s, pageNum, total);
          break;
        case 'mep_condenser_pumps_8_10':
          renderMepCondenserPumps810Slide(pptx, s, pageNum, total);
          break;
        case 'mep_cooling_towers_01':
          renderMepCoolingTowers01Slide(pptx, s, pageNum, total);
          break;
        case 'mep_cooling_towers_checklist':
          renderMepCoolingTowersChecklistSlide(pptx, s, pageNum, total);
          break;
        case 'mep_cooling_towers_photos':
          renderMepCoolingTowersPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_dg_ventilation_checklist':
          renderMepDGVentilationChecklistSlide(pptx, s, pageNum, total);
          break;
        case 'mep_dg_ventilation_photos':
          renderMepDGVentilationPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_fuel_storage':
          renderMepFuelStorageSlide(pptx, s, pageNum, total);
          break;
        case 'mep_dg_auxiliaries':
          renderMepDGAuxiliariesSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_main_lt':
          renderMepLVMainLTPanelSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_main_lt_photos':
          renderMepLVMainLTPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_dg_sync':
          renderMepLVDGSyncPanelSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_hvac':
          renderMepLVHVACPanelSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_mall_part1':
          renderMepLVMallPanelPart1Slide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_mall_part2':
          renderMepLVMallPanelPart2Slide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_mall_photos':
          renderMepLVMallPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_sld':
          renderMepSLDSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lv_panels':
          renderMepLVPanelsSlide(pptx, s, pageNum, total);
          break;
        case 'mep_thermal_intro':
          renderMepThermalIntroSlide(pptx, s, pageNum, total);
          break;
        case 'mep_thermal_continuation':
          renderMepThermalContinuationSlide(pptx, s, pageNum, total);
          break;
        case 'mep_thermal_inspection':
          renderMepThermalIntroSlide(pptx, s, pageNum, total);
          break;
        case 'mep_earth_intro':
          renderMepEarthIntroSlide(pptx, s, pageNum, total);
          break;
        case 'mep_earth_continuation':
          renderMepEarthContinuationSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lux_intro':
          renderMepLuxIntroSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lux_continuation':
          renderMepLuxContinuationSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lux_part5_photos':
          renderMepLuxPart5PhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lux_photos_1':
          renderMepLuxPhotoEvidence1Slide(pptx, s, pageNum, total);
          break;
        case 'mep_lux_photos_2':
          renderMepLuxPhotoEvidence2Slide(pptx, s, pageNum, total);
          break;
        case 'mep_testing_audits':
          renderMepTestingAuditsSlide(pptx, s, pageNum, total);
          break;
        case 'mep_electrical_observations':
          renderMepElectricalObservationsSlide(pptx, s, pageNum, total);
          break;
        case 'mep_custom_page':
          renderMepCustomSlide(pptx, s, pageNum, total);
          break;
        case 'mep_vt_intro':
          renderMepVTIntroSlide(pptx, s, pageNum, total);
          break;
        case 'mep_escalator_checklist':
          renderMepEscalatorChecklistSlide(pptx, s, pageNum, total);
          break;
        case 'mep_escalator_photos':
          renderMepEscalatorPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lift_checklist':
          renderMepLiftChecklistSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lift_photos':
          renderMepLiftPhotosSlide(pptx, s, pageNum, total);
          break;
        case 'mep_lift_breakdown':
          renderMepLiftBreakdownSlide(pptx, s, pageNum, total);
          break;
        case 'building_compliance':
          renderBuildingComplianceSlide(pptx, s, pageNum, total);
          break;
        case 'cost_assessment':
          renderCostAssessmentSlide(pptx, report, pageNum, total);
          break;
        case 'abbreviations':
          renderAbbreviationsSlide(pptx, pageNum, total);
          break;
        case 'disclaimer':
          renderDisclaimerSlide(pptx, report, pageNum, total);
          break;
        case 'custom':
          renderCustomSlide(pptx, s, pageNum, total);
          break;
        default:
          renderObservationSlide(pptx, s, pageNum, total);
          break;
      }
    } catch (err) {
      console.warn(`Error generating slide ${pageNum}:`, err);
      renderObservationSlide(pptx, s, pageNum, total);
    }
  }

  if (onProgress) {
    onProgress('Saving PowerPoint (.pptx) file...');
  }

  const filename = `${report.metadata.projectName.replace(/[^a-zA-Z0-9]/g, '_')}_TDD_Report_A4.pptx`;
  await pptx.writeFile({ fileName: filename });
}
