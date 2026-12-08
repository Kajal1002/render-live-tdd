'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepElectricalObservationItem } from '@/lib/types';

interface SlideMEPElectricalObservationsProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
  pageIndex?: number;
  totalSubPages?: number;
}

export const SlideMEPElectricalObservations: React.FC<SlideMEPElectricalObservationsProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
  pageIndex = 0,
  totalSubPages = 7,
}) => {
  const d = data;
  const allObservations: MepElectricalObservationItem[] = d?.electricalObservations || [];
  if (allObservations.length === 0) return null;

  const pageSize = 6;
  const startIndex = pageIndex * pageSize;
  const pageItems = allObservations.slice(startIndex, startIndex + pageSize);

  const rawCat = (pageItems[0]?.areaLocation || allObservations[0]?.areaLocation || 'MEP Services').trim();
  const isGeneralMep = /mep/i.test(rawCat);
  const isElectrical = /electrical/i.test(rawCat);
  const subtitlePrefix = isElectrical ? 'Electrical Engineering' : isGeneralMep ? 'MEP Services' : rawCat;
  const categoryHeader = rawCat.toUpperCase();

  const subtitle =
    totalSubPages > 1
      ? `${subtitlePrefix} Audit: Walk-Through Observations & Defect Register (${pageIndex + 1} of ${totalSubPages})`
      : `${subtitlePrefix} Audit: Walk-Through Observations & Defect Register`;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={subtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden">
        {/* Slide Title Bar */}
        <div className="flex items-center mb-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
            <h3 className="font-heading text-[16px] font-extrabold text-[#43637D] tracking-tight uppercase">
              Site Walk Through Observations: ({categoryHeader})
            </h3>
          </div>
        </div>

        {/* 5-Column Defect Register Table */}
        <div className="flex-1 min-h-0 border border-slate-300 rounded-lg overflow-hidden bg-white shadow-2xs flex flex-col">
          <table className="w-full h-full table-fixed border-collapse">
            <colgroup>
              <col style={{ width: '7%' }} />
              <col style={{ width: '29%' }} />
              <col style={{ width: '28.5%' }} />
              <col style={{ width: '23.5%' }} />
              <col style={{ width: '12%' }} />
            </colgroup>
            <thead>
              <tr className="bg-[#43637D] text-white text-[12px] font-bold uppercase tracking-wide border-b-2 border-[#C8962E]">
                <th className="py-2.5 px-2 text-center border-r border-slate-400/30">
                  SL. NO.
                </th>
                <th className="py-2.5 px-3 text-center border-r border-slate-400/30">
                  REFERENCE/ PHOTO
                </th>
                <th className="py-2.5 px-3 text-left border-r border-slate-400/30">
                  ISSUE / OBSERVATION
                </th>
                <th className="py-2.5 px-3 text-left border-r border-slate-400/30">
                  NEXT STEP / RECOMMENDATION
                </th>
                <th className="py-2.5 px-2 text-center">
                  CRITICALITY
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((obs, rowIdx) => {
                const slNo = obs.slNo || startIndex + rowIdx + 1;
                const photoSrc = obs.photoUrl || obs.imageUrl || '';
                const isEven = rowIdx % 2 === 0;
                const isLastRow = rowIdx === pageItems.length - 1;

                const crit = (obs.criticality || 'Medium').toString().trim();
                let critBadgeClass = 'bg-amber-50 text-amber-800 border-amber-300';
                if (crit.toLowerCase() === 'high') {
                  critBadgeClass = 'bg-red-50 text-red-700 border-red-300';
                } else if (crit.toLowerCase() === 'low') {
                  critBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-300';
                } else if (crit.toLowerCase() === 'na' || crit.toLowerCase() === 'n/a') {
                  critBadgeClass = 'bg-slate-100 text-slate-600 border-slate-300';
                }

                return (
                  <tr
                    key={obs.id || `obs-${slNo}`}
                    className={`${isEven ? 'bg-white' : 'bg-slate-50/60'} ${
                      !isLastRow ? 'border-b border-slate-200' : ''
                    } hover:bg-slate-100/40 transition-colors`}
                    style={{ height: `${100 / Math.max(pageItems.length, 1)}%` }}
                  >
                    {/* SL. NO. */}
                    <td className="py-2 px-1 text-center align-middle font-bold text-[#1B365D] text-[13px] border-r border-slate-200">
                      {slNo}
                    </td>

                    {/* REFERENCE / PHOTO */}
                    <td className="p-2 align-middle border-r border-slate-200">
                      <div className="w-full h-[142px] bg-slate-50 rounded border border-slate-200 overflow-hidden flex items-center justify-center p-0.5 shadow-2xs">
                        {photoSrc ? (
                          <img
                            src={photoSrc}
                            alt={`Observation ${slNo}`}
                            className="w-full h-full object-cover rounded-xs"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-slate-400 bg-slate-50/50">
                            <svg className="w-6 h-6 mb-1 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider text-center">
                              No Photo Reference
                            </span>
                            <span className="text-[9px] text-slate-400/80 text-center mt-0.5">
                              Documentation Item
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* ISSUE / OBSERVATION */}
                    <td className="p-3 align-middle text-[12px] sm:text-[12.5px] text-slate-800 leading-snug font-normal border-r border-slate-200">
                      {obs.issueObservation}
                    </td>

                    {/* NEXT STEP / RECOMMENDATION */}
                    <td className="p-3 align-middle text-[12px] sm:text-[12.5px] text-slate-800 leading-snug font-normal border-r border-slate-200">
                      {obs.nextStepRecommendation || '—'}
                    </td>

                    {/* CRITICALITY */}
                    <td className="py-2 px-2 text-center align-middle">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wide border shadow-2xs ${critBadgeClass}`}
                      >
                        {crit}
                      </span>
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
};
