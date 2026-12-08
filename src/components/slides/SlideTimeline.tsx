'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { HistoricalImageryItem, BoundaryPoint, CalloutPin } from '@/lib/types';
import { getSatelliteImageUrl } from '@/lib/location-service';

interface SlideTimelineProps {
  milestone1: HistoricalImageryItem;
  milestone2?: HistoricalImageryItem;
  milestoneIndex1?: number;
  milestoneIndex2?: number;
  lat?: number;
  lng?: number;
  mapZoom?: number;
  zoomScale?: number;
  panX?: number;
  panY?: number;
  pageNumber?: number;
  totalPages?: number;
}

function resolveHistoricalCaptureUrl(
  milestone: HistoricalImageryItem | undefined,
  lat: number,
  lng: number,
  mapZoom: number
): string {
  const safeLat = typeof lat === 'number' && !isNaN(lat) ? lat : 28.6369;
  const safeLng = typeof lng === 'number' && !isNaN(lng) ? lng : 77.3712;
  const safeZoom = mapZoom || 15;
  const year = milestone?.year || 2020;

  // If user uploaded a custom base64/blob image in the wizard, preserve it
  if (
    milestone?.imageUrl &&
    (milestone.imageUrl.startsWith('data:') || milestone.imageUrl.startsWith('blob:'))
  ) {
    return milestone.imageUrl;
  }

  // Extract releaseNum from milestone or from milestone.imageUrl query params
  let relNum = milestone?.releaseNum;
  if (!relNum && milestone?.imageUrl && milestone.imageUrl.includes('releaseNum=')) {
    try {
      const u = new URL(milestone.imageUrl, 'http://localhost');
      const r = u.searchParams.get('releaseNum');
      if (r && r !== '0') relNum = Number(r) || (r as any);
    } catch {
      // ignore
    }
  }

  const relQuery = relNum ? `&releaseNum=${relNum}` : '';
  return `/api/historical-satellite?lat=${safeLat.toFixed(5)}&lng=${safeLng.toFixed(5)}&year=${year}&zoom=${safeZoom}${relQuery}&v=4`;
}

export const SlideTimeline: React.FC<SlideTimelineProps> = ({
  milestone1,
  milestone2,
  milestoneIndex1 = 0,
  milestoneIndex2,
  lat = 28.6369,
  lng = 77.3712,
  mapZoom = 15,
  zoomScale = 1,
  panX = 0,
  panY = 0,
  pageNumber,
  totalPages,
}) => {
  const eff1 = milestone1;
  const eff2 = milestone2;

  const hasSecondMilestone = Boolean(
    eff2 &&
      (eff2.dateLabel !== eff1?.dateLabel || Number(eff2.year) !== Number(eff1?.year))
  );

  const notes1 =
    eff1?.notes && eff1.notes.length > 0
      ? eff1.notes
      : [eff1?.observedChange || 'Site progression observed'];

  const notes2 =
    eff2?.notes && eff2.notes.length > 0
      ? eff2.notes
      : [eff2?.observedChange || 'Site progression observed'];

  const img1 = resolveHistoricalCaptureUrl(eff1, lat, lng, mapZoom);
  const img2 = eff2 ? resolveHistoricalCaptureUrl(eff2, lat, lng, mapZoom) : '';

  // Strictly show red boundary lines & numbered pins ONLY if user explicitly added them
  const pts1 =
    eff1?.boundaryPoints && eff1.boundaryPoints.length > 1
      ? eff1.boundaryPoints
      : [];

  const pins1 =
    eff1?.pins && eff1.pins.length > 0 ? eff1.pins : [];

  const pts2 =
    eff2?.boundaryPoints && eff2.boundaryPoints.length > 1
      ? eff2.boundaryPoints
      : [];

  const pins2 =
    eff2?.pins && eff2.pins.length > 0 ? eff2.pins : [];

  const effectiveScale = typeof zoomScale === 'number' && zoomScale >= 1 ? zoomScale : 1;

  const imageContainerHeight = 'h-[325px]';

  const renderCapturePanel = (
    eff: HistoricalImageryItem,
    imgUrl: string,
    pts: BoundaryPoint[],
    pins: CalloutPin[],
    notes: string[],
    isBottom: boolean
  ) => (
    <div
      className={`flex-1 flex flex-col justify-start min-h-0 space-y-2.5 ${
        isBottom ? 'pt-3 border-t border-slate-200' : ''
      }`}
    >
      {/* Image Container synced with Input Wizard HistoricalInteractiveMap */}
      <div className={`relative w-full ${imageContainerHeight} rounded-lg overflow-hidden border border-slate-300 shadow-sm bg-slate-950 flex-none`}>
        <div
          className="w-full h-full"
          style={{
            transform: `translate(${panX * 100}%, ${panY * 100}%) scale(${effectiveScale})`,
            transformOrigin: 'center center',
          }}
        >
          <img
            src={imgUrl}
            alt={eff?.dateLabel || 'Google Imagery Capture'}
            className="w-full h-full object-cover filter contrast-105"
            crossOrigin="anonymous"
            onError={(e: any) => {
              e.target.src = getSatelliteImageUrl(lat, lng, mapZoom || 16, 1200, 600);
            }}
          />

          {/* Dynamic Red Dashed Site Boundary SVG */}
          {pts && pts.length > 1 && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <polygon
                points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="rgba(239, 68, 68, 0.12)"
                stroke="#EF4444"
                strokeWidth="0.8"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="4 3"
              />
            </svg>
          )}

          {/* Numbered Pins */}
          {pins.map((pin) => (
            <div
              key={pin.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-5.5 h-5.5 rounded-full bg-white text-red-600 border-2 border-red-600 font-black text-[11px] flex items-center justify-center shadow-md z-20"
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            >
              {pin.label || pin.id}
            </div>
          ))}
        </div>

        {/* Top-Right Coordinates Badge matching Input Wizard */}
        <div className="absolute top-2.5 right-2.5 bg-slate-950/90 backdrop-blur-xs px-3 py-1.5 rounded text-[11px] font-mono text-amber-300 border border-slate-700/80 z-20 shadow-md">
          {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
        </div>

        {/* Bottom-Left Date & Authentic Satellite Sensor Banner */}
        <div className="absolute bottom-0 left-0 bg-slate-100/95 backdrop-blur-xs text-[#43637D] px-4 py-2 border-t border-r border-slate-300 shadow-md z-20 flex items-center gap-2.5 rounded-tr-md">
          <span className="font-heading font-extrabold text-[13px] text-[#43637D]">
            {eff?.dateLabel || `Year ${eff?.year || 2020}`}
          </span>
          {(eff?.sensor || eff?.acquisitionDate) && (
            <span className="font-sans text-[11px] font-bold text-slate-600 border-l border-slate-300 pl-2.5">
              {eff.sensor ? `🛰️ ${eff.sensor}` : ''}
              {eff.acquisitionDate ? ` • ${eff.acquisitionDate}` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Numbered Observations List */}
      <div className="px-1">
        <ol className="font-sans text-[13.5px] text-slate-800 space-y-1.5 list-decimal pl-5">
          {notes.map((note: string, i: number) => (
            <li key={i} className="leading-relaxed text-slate-700 font-medium">
              {note}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );

  return (
    <SlideShell
      sectionNumber="01"
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle="Historical Satellite Imagery & Multi-Year Development Progression"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-3 font-sans">
        {/* Main Section Heading matching Reference PPTX */}
        <div className="border-b border-slate-200 pb-2 flex-none">
          <span className="font-sans text-[11px] uppercase font-bold tracking-wider text-slate-500 block mb-0.5">
            Project Brief &amp; Scope of Work
          </span>
          <h2 className="font-heading text-[15px] font-black uppercase tracking-wider text-[#43637D]">
            TIMELINE TRACKING: HISTORICAL SATELLITE IMAGERY
          </h2>
        </div>

        {/* Panel 1: Top Capture */}
        {renderCapturePanel(eff1, img1, pts1, pins1, notes1, false)}

        {/* Panel 2: Bottom Capture (only rendered when a second distinct milestone exists) */}
        {hasSecondMilestone && eff2 && renderCapturePanel(eff2, img2, pts2, pins2, notes2, true)}
      </div>
    </SlideShell>
  );
};
