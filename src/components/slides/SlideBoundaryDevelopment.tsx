'use client';

import React from 'react';
import { FullTDDReport } from '@/lib/types';
import { SlideShell } from './SlideShell';
import { Compass, MapPin } from 'lucide-react';
import { sanitizeCoordinates } from '@/lib/location-service';
import { BOUNDARY_SLOT_CONFIGS } from '@/lib/boundary-constants';

interface Props {
  report: FullTDDReport;
  slide?: any;
  pageNumber?: number;
  totalPages?: number;
  onUpdateReport?: (updated: FullTDDReport) => void;
}

export const DEFAULT_TOP_BANNER =
  'GOOGLE IMAGERY – Showing Development along Boundary wall From August 2015 till 2022';
export const DEFAULT_BOTTOM_BANNER =
  'Site Photographs – September 2023, Sheds Removed.';

export function resolveReportCoords(report: FullTDDReport): {
  lat: number;
  lng: number;
} {
  const rawLat =
    report.location?.lat ??
    (report.location as any)?.latitude ??
    report.metadata?.lat ??
    28.63832;
  const rawLng =
    report.location?.lng ??
    (report.location as any)?.longitude ??
    report.metadata?.lng ??
    77.37025;

  const [lat, lng] = sanitizeCoordinates(rawLat, rawLng);
  return { lat, lng };
}

export function getBoundarySlotStreetViewUrl(
  lat: number,
  lng: number,
  slotIndex: number
): {
  embedUrl: string;
  mapsUrl: string;
  targetLat: number;
  targetLng: number;
  yaw: number;
  pitch: number;
  fov: number;
  label: string;
} {
  const cfg = BOUNDARY_SLOT_CONFIGS[slotIndex] || BOUNDARY_SLOT_CONFIGS[0];
  const targetLat = lat + cfg.dLat;
  const targetLng = lng + cfg.dLng;
  const embedUrl = `https://maps.google.com/maps?q=&layer=c&cbll=${targetLat.toFixed(6)},${targetLng.toFixed(6)}&cbp=11,${cfg.yaw},0,0,0&output=svembed`;
  const mapsUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${targetLat.toFixed(6)},${targetLng.toFixed(6)}&heading=${cfg.yaw}`;
  return {
    embedUrl,
    mapsUrl,
    targetLat,
    targetLng,
    yaw: cfg.yaw,
    pitch: cfg.pitch,
    fov: cfg.fov,
    label: cfg.label,
  };
}

export function getBoundarySlotImageUrl(
  report: FullTDDReport,
  section: 'top' | 'bottom',
  index: number
): { url: string; isCustomUpload: boolean } {
  const bd = report.boundaryDevelopment;
  const customUrl =
    section === 'top' ? bd?.topImages?.[index] : bd?.bottomImages?.[index];

  if (customUrl && customUrl.trim().length > 0) {
    return { url: customUrl, isCustomUpload: true };
  }

  const { lat, lng } = resolveReportCoords(report);
  const slot = section === 'top' ? index : index + 4;
  const userKey = bd?.googleApiKey ? `&key=${encodeURIComponent(bd.googleApiKey)}` : '';

  return {
    url: `/api/boundary-street-imagery?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&slot=${slot}${userKey}`,
    isCustomUpload: false,
  };
}

function formatBannerText(text: string) {
  const dashIdx = text.indexOf('–') !== -1 ? text.indexOf('–') : text.indexOf('-');
  if (dashIdx !== -1) {
    const prefix = text.slice(0, dashIdx).trim();
    const suffix = text.slice(dashIdx).trim();
    return (
      <>
        <span className="font-extrabold text-[#C8962E]">{prefix}</span>{' '}
        <span className="font-semibold text-white">{suffix}</span>
      </>
    );
  }
  return <span className="font-extrabold text-white">{text}</span>;
}

export function SlideBoundaryDevelopment({
  report,
  slide,
  pageNumber,
  totalPages,
}: Props) {
  const topTitle = report.boundaryDevelopment?.topTitle || DEFAULT_TOP_BANNER;
  const bottomTitle =
    report.boundaryDevelopment?.bottomTitle || DEFAULT_BOTTOM_BANNER;

  const { lat, lng } = resolveReportCoords(report);

  return (
    <SlideShell
      sectionNumber={slide?.sectionNum || '01'}
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle="Boundary Wall Development Imagery & Site Photographs"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-2.5 overflow-hidden select-none font-sans">
        {/* Main Section Heading matching Reference PPTX */}
        <div className="border-b border-slate-200 pb-1.5 flex-none">
          <span className="font-sans text-[11px] uppercase font-bold tracking-wider text-slate-500 block mb-0.5">
            Project Brief &amp; Scope of Work
          </span>
          <h2 className="font-heading text-[15px] font-black uppercase tracking-wider text-[#43637D]">
            TIMELINE TRACKING- GOOGLE IMAGERY
          </h2>
        </div>

        {/* TOP SECTION: GOOGLE IMAGERY (2x2 GRID) */}
        <div className="flex-[56] flex flex-col min-h-0">
          <div className="font-heading bg-[#43637D] border-y-2 border-[#C8962E] px-4 py-1 text-center text-white text-[13px] leading-snug tracking-wide shrink-0 shadow-xs rounded-xs flex items-center justify-between">
            <div className="flex-1 text-center">
              {formatBannerText(topTitle)}
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-black/40 px-2 py-0.5 rounded text-amber-300 font-semibold tracking-normal">
              <Compass className="w-3 h-3" />
              Street Perspective
            </span>
          </div>

          <div className="grid grid-cols-2 grid-rows-2 gap-1.5 flex-1 min-h-0 mt-1.5">
            {[0, 1, 2, 3].map((idx) => {
              const { url, isCustomUpload } = getBoundarySlotImageUrl(
                report,
                'top',
                idx
              );
              const svInfo = getBoundarySlotStreetViewUrl(lat, lng, idx);

              return (
                <div
                  key={`top-${idx}`}
                  className="relative w-full h-full overflow-hidden bg-slate-200 border border-slate-300 rounded-xs shadow-2xs"
                >
                  <img
                    src={url}
                    alt={svInfo.label}
                    className="w-full h-full object-cover block"
                    loading="eager"
                  />

                  {/* Clean Top Status & Heading Badge - Display Only */}
                  <div className="absolute top-1.5 left-1.5 pointer-events-none z-10">
                    <span className="inline-flex items-center gap-1 bg-black/75 backdrop-blur-xs text-white text-[9.5px] px-2 py-0.5 rounded font-bold border border-white/20">
                      <Compass className="w-3 h-3 text-amber-400" />
                      {isCustomUpload
                        ? `Client Photo ${idx + 1}`
                        : `${svInfo.label} • ${svInfo.yaw}°`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM SECTION: SITE PHOTOGRAPHS (1x2 GRID) */}
        <div className="flex-[44] flex flex-col min-h-0">
          <div className="font-heading bg-[#43637D] border-y-2 border-[#C8962E] px-4 py-1 text-center text-white text-[13px] leading-snug tracking-wide shrink-0 shadow-xs rounded-xs flex items-center justify-between">
            <div className="flex-1 text-center">
              {formatBannerText(bottomTitle)}
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-black/40 px-2 py-0.5 rounded text-amber-300 font-semibold tracking-normal">
              <MapPin className="w-3 h-3" />
              Perimeter Ground Views
            </span>
          </div>

          <div className="grid grid-cols-2 grid-rows-1 gap-2 flex-1 min-h-0 mt-1.5">
            {[0, 1].map((idx) => {
              const { url, isCustomUpload } = getBoundarySlotImageUrl(
                report,
                'bottom',
                idx
              );
              const svInfo = getBoundarySlotStreetViewUrl(lat, lng, idx + 4);

              return (
                <div
                  key={`bottom-${idx}`}
                  className="relative w-full h-full overflow-hidden bg-slate-200 border border-slate-300 rounded-xs shadow-2xs"
                >
                  <img
                    src={url}
                    alt={svInfo.label}
                    className="w-full h-full object-cover block"
                    loading="eager"
                  />

                  {/* Clean Top Status & Heading Badge - Display Only */}
                  <div className="absolute top-1.5 left-1.5 pointer-events-none z-10">
                    <span className="inline-flex items-center gap-1 bg-black/75 backdrop-blur-xs text-white text-[9.5px] px-2 py-0.5 rounded font-bold border border-white/20">
                      <Compass className="w-3 h-3 text-amber-400" />
                      {isCustomUpload
                        ? `Site Photo ${idx + 1}`
                        : `${svInfo.label} • ${svInfo.yaw}°`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SlideShell>
  );
}
