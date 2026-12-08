import React from 'react';
import { ProjectMetadata } from '@/lib/types';

interface SlideCoverProps {
  metadata: ProjectMetadata;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideCover: React.FC<SlideCoverProps> = ({ metadata }) => {
  const isInvalidClient = !metadata.clientName || /^(not available|n\/a|none|null|undefined)$/i.test(metadata.clientName.trim());
  const hasValidClient = !isInvalidClient && metadata.clientName.trim() !== 'VVA Design Studio';
  const hasCoverPhoto = Boolean(metadata.coverPhotoUrl && metadata.coverPhotoUrl.trim() !== '');
  const projectName = metadata.projectName || 'Project Name';
  const locationText = [metadata.projectName, metadata.city].filter(Boolean).join(', ');
  
  const rawDate = metadata.reportDate || metadata.inspectionDateRange;
  const isInvalidDate = !rawDate || /^(not available|n\/a|null|undefined)$/i.test(rawDate.trim());
  const displayDate = isInvalidDate
    ? new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : rawDate;

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{
        width: '905px',
        height: '1280px',
        minWidth: '905px',
        minHeight: '1280px',
        maxWidth: '905px',
        maxHeight: '1280px',
      }}
    >
      {hasCoverPhoto ? (
        /* MODE A: Photographic Architecture Cover with Signature VVA Orange Title Block */
        <div className="relative w-full h-full bg-slate-950 text-white overflow-hidden">
          {/* Full-bleed Background Photo */}
          <img
            src={metadata.coverPhotoUrl}
            alt="Cover Architecture"
            className="absolute inset-0 w-full h-full object-cover filter brightness-[0.98] contrast-[1.02]"
            crossOrigin="anonymous"
          />

          {/* Elegant Inset White Frame */}
          <div className="absolute top-12 left-12 right-12 bottom-12 border border-white/90 pointer-events-none z-10" />

          {/* Left Signature VVA Orange Block (Docked to left edge) */}
          <div
            className="absolute left-0 z-20 shadow-2xl flex flex-col justify-between"
            style={{
              top: '36%',
              width: '58%',
              minHeight: '340px',
              backgroundColor: '#43637D', // Matches Section Divider Slate Blue
            }}
          >
            <div className="p-10 pt-11">
              {/* Standard Fixed Title */}
              <h2 className="font-heading text-[30px] font-bold tracking-wide text-white leading-tight">
                Technical Due Diligence -  Report
              </h2>

              {/* Dynamic Project Name & City from Client Input */}
              <h1 className="font-heading text-[28px] font-extrabold text-white/95 mt-4 leading-snug">
                {locationText || projectName}
              </h1>
            </div>

            {/* Dynamic Date in Lower-Right of Orange Block */}
            <div className="px-10 pb-8 text-right font-sans">
              <span className="text-[15px] font-semibold text-white/95 tracking-wide">
                {displayDate}
              </span>
            </div>
          </div>

          {/* Bottom Right Logos: Consultant Logo (1st, larger) | Divider | Client Logo (2nd) */}
          <div className="absolute bottom-12 right-12 z-20 flex items-center gap-3.5 pr-6 pb-2 pointer-events-auto font-sans">
            {/* Official Consultant Logo (1st, transparent, larger) */}
            <div className="flex items-center">
              <img
                src={metadata.consultantLogoUrl || '/vva-logo.png'}
                alt={metadata.consultantName || 'VVA Design Studio'}
                className="h-24 max-w-[250px] object-contain"
                crossOrigin="anonymous"
              />
            </div>

            {(metadata.clientLogoUrl || hasValidClient) && (
              <div className="h-10 w-[1.5px] bg-white/80 flex-none" />
            )}

            {metadata.clientLogoUrl ? (
              <div className="flex items-center">
                <img
                  src={metadata.clientLogoUrl}
                  alt={metadata.clientName || 'Client Logo'}
                  className="h-12 max-w-[180px] object-contain"
                  crossOrigin="anonymous"
                />
              </div>
            ) : hasValidClient ? (
              <div className="bg-white px-4 py-2 rounded-xs shadow-lg border border-white flex items-center max-w-[240px]">
                <span className="text-[13.5px] font-bold text-slate-800 tracking-tight truncate">
                  {metadata.clientName}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* MODE B: Clean Minimalist White Canvas with Signature VVA Orange Block */
        <div className="relative w-full h-full bg-white text-slate-900 overflow-hidden font-sans">
          {/* Subtle Outer Frame */}
          <div className="absolute top-12 left-12 right-12 bottom-12 border border-slate-200 pointer-events-none z-10" />

          {/* Left Signature VVA Orange Block (Docked to left edge) */}
          <div
            className="absolute left-0 z-20 shadow-xl flex flex-col justify-between"
            style={{
              top: '36%',
              width: '58%',
              minHeight: '340px',
              backgroundColor: '#43637D', // Matches Section Divider Slate Blue
            }}
          >
            <div className="p-10 pt-11">
              {/* Standard Fixed Title */}
              <h2 className="font-heading text-[30px] font-bold tracking-wide text-white leading-tight">
                Technical Due Diligence -  Report
              </h2>

              {/* Dynamic Project Name & City from Client Input */}
              <h1 className="font-heading text-[28px] font-extrabold text-white mt-4 leading-snug">
                {locationText || projectName}
              </h1>
            </div>

            {/* Dynamic Date in Lower-Right of Orange Block */}
            <div className="px-10 pb-8 text-right font-sans">
              <span className="text-[15px] font-semibold text-white/95 tracking-wide">
                {displayDate}
              </span>
            </div>
          </div>

          {/* Bottom Right Logos: Consultant Logo (1st, larger) | Divider | Client Logo (2nd) */}
          <div className="absolute bottom-12 right-12 z-20 flex items-center gap-3.5 pr-6 pb-2 pointer-events-auto font-sans">
            {/* Official Consultant Logo (1st, transparent, larger) */}
            <div className="flex items-center">
              <img
                src={metadata.consultantLogoUrl || '/vva-logo.png'}
                alt={metadata.consultantName || 'VVA Design Studio'}
                className="h-24 max-w-[250px] object-contain"
                crossOrigin="anonymous"
              />
            </div>

            {(metadata.clientLogoUrl || hasValidClient) && (
              <div className="h-10 w-[1.5px] bg-slate-300 flex-none" />
            )}

            {metadata.clientLogoUrl ? (
              <div className="flex items-center">
                <img
                  src={metadata.clientLogoUrl}
                  alt={metadata.clientName || 'Client Logo'}
                  className="h-12 max-w-[180px] object-contain"
                  crossOrigin="anonymous"
                />
              </div>
            ) : hasValidClient ? (
              <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xs flex items-center max-w-[240px]">
                <span className="text-[13.5px] font-bold text-slate-700 truncate">
                  {metadata.clientName}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
