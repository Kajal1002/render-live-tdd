'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPDGVentilationProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
  mode: 'checklist' | 'photos';
}

export const SlideMEPDGVentilation: React.FC<SlideMEPDGVentilationProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
  mode,
}) => {
  const d = data || emptyMEPElectricalSection;
  const dgAux = d.dgAuxiliaries;

  if (mode === 'checklist') {
    const rows = dgAux?.ventilationChecklist || [];
    const ventIntro = dgAux?.ventilationText || '';
    if (rows.length === 0 && !ventIntro) return null;

    const ventRecommendation = dgAux?.ventilationRecommendation || '';

    return (
      <SlideShell
        sectionNumber={sectionNumber}
        sectionTitle="MEP Services"
        slideSubtitle="Electrical Audit: DG Room Exhaust & Ventilation System (Air Washers Checklist)"
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
          {/* Top: Narrative & Recommendation */}
          {(ventIntro || ventRecommendation) && (
            <div className="mb-3.5">
              <h2 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-tight mb-2">
                Exhaust / Ventilation System of DG room:
              </h2>
              {ventIntro && (
                <div className="text-[12.5px] sm:text-[13px] leading-[1.6] text-slate-800 font-normal space-y-1.5 whitespace-pre-line">
                  {ventIntro}
                </div>
              )}
              {ventRecommendation && (
                <p className="text-[12.5px] sm:text-[13px] leading-relaxed font-bold text-[#1B365D] mt-2.5">
                  {ventRecommendation}
                </p>
              )}
            </div>
          )}

          {/* Table: Air Washers Checklist (expanded row padding & font to absorb extra space) */}
          <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs mb-2">
            <table className="w-full border-collapse text-[11.5px] sm:text-[12px]">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold border-b border-[#344f65] text-left text-[12.5px] sm:text-[13px]">
                  <th className="py-2.5 sm:py-3 px-2 border-r border-[#51738f] w-[5%] text-center">Sl. No.</th>
                  <th className="py-2.5 sm:py-3 px-3 border-r border-[#51738f] w-[35%]">Description</th>
                  <th className="py-2.5 sm:py-3 px-2.5 border-r border-[#51738f] w-[20%] text-center">Air Washer 1</th>
                  <th className="py-2.5 sm:py-3 px-2.5 border-r border-[#51738f] w-[20%] text-center">Air Washer 2</th>
                  <th className="py-2.5 sm:py-3 px-2.5 w-[20%] text-center">Air Washer 3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((row, idx) => {
                  const isTagRow = idx === 0;
                  return (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-2 sm:py-2.5 px-2 font-semibold text-center border-r border-slate-200 text-slate-700">
                        {row.slNo}
                      </td>
                      <td className="py-2 sm:py-2.5 px-3 font-medium border-r border-slate-200 text-slate-900">
                        {row.description}
                      </td>
                      <td
                        className={`py-2 sm:py-2.5 px-2.5 border-r border-slate-200 leading-snug ${
                          isTagRow ? 'text-center font-bold text-[#1B365D]' : 'text-center text-slate-700'
                        }`}
                      >
                        {row.comments[0] || '—'}
                      </td>
                      <td
                        className={`py-2 sm:py-2.5 px-2.5 border-r border-slate-200 leading-snug ${
                          isTagRow ? 'text-center font-bold text-[#1B365D]' : 'text-center text-slate-700'
                        }`}
                      >
                        {row.comments[1] || '—'}
                      </td>
                      <td
                        className={`py-2 sm:py-2.5 px-2.5 leading-snug ${
                          isTagRow ? 'text-center font-bold text-[#1B365D]' : 'text-center text-slate-700'
                        }`}
                      >
                        {row.comments[2] || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </SlideShell>
    );
  }

  // mode === 'photos': heading and descriptions below images removed per user request
  const photos = dgAux?.ventilationPhotos || [];
  if (photos.length === 0) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: DG Room Ventilation & Exhaust Fans (Photographic Evidence)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-1">
          {photos.slice(0, 4).map((p, idx) => (
            <div key={p.id || idx} className="flex flex-col items-center">
              <div className="w-full h-[510px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={p.imageUrl || `/reference-assets/mep/slide_96_img_${idx + 1}.jpg`}
                  alt={p.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[13px] sm:text-[13.5px] font-bold text-[#1B365D] mt-2.5 text-center tracking-wide">
                {p.caption}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};
