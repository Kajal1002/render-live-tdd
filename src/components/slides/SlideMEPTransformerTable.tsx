'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, TransformerDetailedAuditItem } from '@/lib/types';

interface SlideMEPTransformerTableProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  transformerItem?: TransformerDetailedAuditItem;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPTransformerTable: React.FC<SlideMEPTransformerTableProps> = ({
  sectionNumber = '04',
  data,
  transformerItem,
  pageNumber,
  totalPages,
}) => {
  const d = data;
  const currentTransformer =
    transformerItem || (d?.detailedTransformers && d.detailedTransformers[0]);

  if (!currentTransformer || (!currentTransformer.rows?.length && !currentTransformer.introText)) {
    return null;
  }

  const rows = currentTransformer.rows || [];

  // Check if this is the continuation / secondary transformer slide (Slide 74: Transformers 2, 3 & 4)
  const isSecondTrOrContinuation =
    currentTransformer.tag.includes('2') ||
    currentTransformer.tag.includes('3') ||
    currentTransformer.tag.includes('4');

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={`Equipment Description: ${currentTransformer.tag} (${currentTransformer.subtitle || ''})`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none text-slate-800">
        {/* On Slide 73 (Transformer 1): Render full definition and gap matching Reference Image 4 */}
        {/* On Slide 74 (Transformers 2, 3 & 4): Heading and definition are COMPLETELY REMOVED per user request */}
        {!isSecondTrOrContinuation && (
          <div className="shrink-0 mb-2.5 pt-0.5">
            <h2 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-tight">
              Equipment Description:
            </h2>
            <h3 className="text-[14.5px] sm:text-[15px] font-bold text-[#1B365D] tracking-tight mt-1.5">
              Transformers:
            </h3>
            {currentTransformer.introText && (
              <p className="text-[12px] sm:text-[12.5px] text-slate-800 leading-relaxed mt-1 max-w-[98%] font-normal">
                {currentTransformer.introText}
              </p>
            )}
          </div>
        )}

        {/* 2-Column Particulars & Status Table - Fills slide gracefully matching Reference Image 4 */}
        <div className="flex-1 rounded-md border border-slate-300 bg-white shadow-2xs overflow-hidden">
          <table className="w-full h-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-[#43637d] text-white text-[12px] sm:text-[12.5px] font-bold tracking-wide">
                <th className="py-2 px-3.5 w-[50%] border-r border-[#344f65]">Particulars</th>
                <th className="py-2 px-3.5 w-[50%]">Status</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-slate-200 text-[11px] sm:text-[11.5px] ${
                isSecondTrOrContinuation ? 'leading-tight' : 'leading-snug'
              }`}
            >
              {rows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className={idx % 2 === 0 ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/70 hover:bg-slate-100'}
                >
                  <td
                    className="px-3.5 py-1 font-semibold text-slate-800 border-r border-slate-200"
                  >
                    {row.particulars}
                  </td>
                  <td
                    className="px-3.5 py-1 text-slate-700 font-normal"
                  >
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SlideShell>
  );
};
