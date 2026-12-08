'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPFuelStorageProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPFuelStorage: React.FC<SlideMEPFuelStorageProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const dgAux = d.dgAuxiliaries;
  const observations = dgAux?.fuelStorageObservations || [];
  const photos = dgAux?.fuelStoragePhotos || [];
  if (!dgAux?.fuelStorageText && observations.length === 0 && photos.length === 0) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Bulk Fuel Storage & Diesel Transfer System"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        {/* Top: Narrative and Observations with increased text size to bridge space */}
        <div className="mb-4 sm:mb-5">
          {dgAux?.fuelStorageText && (
            <div className="mb-3.5">
              <h2 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-tight mb-2">
                Fuel Storage:
              </h2>
              <p className="text-[13px] sm:text-[13.5px] leading-[1.65] text-slate-800 font-normal whitespace-pre-line">
                {dgAux.fuelStorageText}
              </p>
            </div>
          )}

          <div>
            <h3 className="text-[14.5px] sm:text-[15px] font-bold text-[#1B365D] mb-2 tracking-tight">
              Observations:
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 text-[12.5px] sm:text-[13px] text-slate-800 leading-snug">
              {observations.map((obs, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-bold text-[#1B365D] shrink-0 mt-0.5">•</span>
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom: 4 Photos in 2x2 Grid */}
        <div className="grid grid-cols-2 gap-5 mt-1">
          {photos.slice(0, 4).map((p, idx) => (
            <div key={p.id || idx} className="flex flex-col items-center">
              <div className="w-full h-[365px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={p.imageUrl || `/reference-assets/mep/slide_97_img_${idx + 1}.jpg`}
                  alt={p.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[12.5px] sm:text-[13px] font-bold text-[#1B365D] mt-2 text-center tracking-wide">
                {p.caption}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};
