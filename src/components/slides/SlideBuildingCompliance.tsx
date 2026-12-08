'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { BuildingComplianceItem } from '@/lib/types';

interface SlideBuildingComplianceProps {
  items?: BuildingComplianceItem[];
  sectionNumber?: string;
  sectionTitle?: string;
  pageNumber?: number;
  totalPages?: number;
  part?: number;
  totalParts?: number;
  stage?: 'Pre-Construction' | 'Post-Construction' | 'All';
  reviewNotes?: string[];
}

export const SlideBuildingCompliance: React.FC<SlideBuildingComplianceProps> = ({
  items,
  sectionNumber,
  sectionTitle = 'BUILDING COMPLIANCE',
  pageNumber,
  totalPages,
  part = 1,
  totalParts = 1,
  stage,
  reviewNotes,
}) => {
  const displayItems = Array.isArray(items) ? items : [];

  // Determine stage context
  const detectedStage =
    stage ||
    (displayItems.every((i) => i.stage === 'Pre-Construction')
      ? 'Pre-Construction'
      : displayItems.every((i) => i.stage === 'Post-Construction' || i.stage === 'Operational')
      ? 'Post-Construction'
      : 'All');

  const bannerTitle =
    detectedStage === 'Pre-Construction'
      ? 'REGULATORY & STATUTORY CLEARANCES — Pre Construction'
      : detectedStage === 'Post-Construction'
      ? 'REGULATORY & STATUTORY CLEARANCES — Post Construction'
      : 'REGULATORY & STATUTORY CLEARANCES';

  const subBarTitle =
    detectedStage === 'Pre-Construction'
      ? 'Pre - Construction NOC & Approval List'
      : detectedStage === 'Post-Construction'
      ? 'Post - Construction NOC & Approval List'
      : 'Statutory Clearances & NOC Approvals Matrix';

  const slideSubtitle =
    detectedStage === 'Pre-Construction'
      ? totalParts > 1
        ? `Pre-Construction Statutory Approvals & Sanctions Matrix (Part ${part} of ${totalParts})`
        : 'Pre-Construction Statutory Approvals & Sanctions Matrix'
      : detectedStage === 'Post-Construction'
      ? totalParts > 1
        ? `Post-Construction & Operational Clearances Matrix (Part ${part} of ${totalParts})`
        : 'Post-Construction & Operational Clearances Matrix'
      : totalParts > 1
      ? `Building Compliance — Statutory Approvals & NOCs Matrix (Part ${part} of ${totalParts})`
      : 'Building Compliance — Statutory Approvals & NOCs Matrix';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle={sectionTitle}
      slideSubtitle={slideSubtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between font-sans select-none">
        {/* Top Hero Banner Matching Reference Style */}
        <div className="flex-none mb-2.5 rounded-lg bg-gradient-to-r from-[#1B365D] via-[#24487A] to-[#1B365D] border-l-4 border-[#C8962E] shadow-xs text-white px-3.5 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center border border-white/20">
              <svg className="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-heading font-bold text-[17px] tracking-wide text-white leading-tight">
                  {bannerTitle}
                </h3>
                {totalParts > 1 && (
                  <span className="text-[11px] font-semibold bg-white/20 px-2 py-0.5 rounded text-amber-200">
                    Part {part} of {totalParts}
                  </span>
                )}
              </div>
              <p className="text-[12px] text-amber-200/90 font-medium">{subBarTitle}</p>
            </div>
          </div>
        </div>

        {/* 7-Column Compliance Matrix Table Matching Reference */}
        <div className="flex-1 overflow-hidden border border-slate-300 rounded-lg shadow-2xs bg-white flex flex-col">
          <table className="w-full text-left border-collapse table-fixed">
            <thead>
              <tr className="bg-[#2B547E] text-white text-[13.5px] font-bold uppercase tracking-wider border-b-2 border-[#C8962E]">
                <th className="py-2.5 px-1 w-[36px] text-center border-r border-[#3E6B99]">Sl No.</th>
                <th className="py-2.5 px-2.5 w-[170px] border-r border-[#3E6B99]">Particulars</th>
                <th className="py-2.5 px-2 w-[130px] border-r border-[#3E6B99]">Approval authority</th>
                <th className="py-2.5 px-1.5 w-[145px] text-center border-r border-[#3E6B99]">Reference No</th>
                <th className="py-2.5 px-1 w-[92px] text-center border-r border-[#3E6B99]">Date of Approval</th>
                <th className="py-2.5 px-1.5 w-[95px] text-center border-r border-[#3E6B99]">Valid upto</th>
                <th className="py-2.5 px-2 w-[152px] text-center">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13.5px]">
              {displayItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 italic text-[14px]">
                    No statutory compliance or approval records recorded yet.
                  </td>
                </tr>
              ) : (
                displayItems.map((row, idx) => {
                  const isRefNA =
                    !row.refNo ||
                    row.refNo === 'Not Available' ||
                    row.refNo === 'NA' ||
                    row.refNo === '-' ||
                    row.refNo === '--' ||
                    row.refNo.trim() === '';

                  const isDateNA =
                    !row.effectiveFrom ||
                    row.effectiveFrom === 'Not Available' ||
                    row.effectiveFrom === '-' ||
                    row.effectiveFrom === '--' ||
                    row.effectiveFrom.trim() === '';

                  const isTillNA =
                    !row.effectiveTill ||
                    row.effectiveTill === 'Not Available' ||
                    row.effectiveTill === '-' ||
                    row.effectiveTill === '--' ||
                    row.effectiveTill.trim() === '';

                  const hasRemark =
                    row.remark &&
                    row.remark !== '-' &&
                    row.remark !== 'Not Available' &&
                    row.remark.trim() !== '';

                  const isEven = idx % 2 === 0;
                  const particulars = row.particulars || row.complianceDetails || '';

                  return (
                    <tr
                      key={row.id || `${row.sn}-${idx}`}
                      className={`transition-colors hover:bg-amber-50/40 ${
                        isEven ? 'bg-white' : 'bg-[#F9FBFC]'
                      }`}
                    >
                      {/* Sl No. */}
                      <td className="py-2 px-1 text-center font-bold text-slate-700 border-r border-slate-200 text-[13.5px]">
                        {row.sn || idx + 1}
                      </td>

                      {/* Particulars */}
                      <td className="py-2 px-2.5 font-semibold text-[#1F3864] border-r border-slate-200 text-[13.5px]">
                        <div className="leading-snug break-words" title={particulars}>
                          {particulars}
                        </div>
                      </td>

                      {/* Approval Authority */}
                      <td className="py-2 px-2 text-slate-800 border-r border-slate-200 text-[13.5px]">
                        <div className="leading-snug break-words" title={row.authority || ''}>
                          {row.authority || '-'}
                        </div>
                      </td>

                      {/* Reference No (Dark bold if present, italic grey only if Not Available) */}
                      <td
                        className={`py-2 px-1.5 text-center border-r border-slate-200 text-[13.5px] ${
                          isRefNA ? 'text-slate-400 italic font-sans' : 'font-bold text-slate-900 font-mono'
                        }`}
                        title={row.refNo}
                      >
                        <div className="leading-snug break-words">
                          {isRefNA ? 'Not Available' : row.refNo}
                        </div>
                      </td>

                      {/* Date of Approval */}
                      <td
                        className={`py-2 px-1 text-center border-r border-slate-200 text-[13.5px] ${
                          isDateNA ? 'text-slate-400 italic' : 'text-slate-800 font-medium'
                        }`}
                      >
                        <div className="line-clamp-2 leading-snug">
                          {isDateNA ? 'Not Available' : row.effectiveFrom}
                        </div>
                      </td>

                      {/* Valid upto */}
                      <td
                        className={`py-2 px-1.5 text-center border-r border-slate-200 text-[13.5px] ${
                          isTillNA
                            ? 'text-slate-400 italic'
                            : (row.effectiveTill === 'Not Applicable' ? 'text-slate-600 font-semibold' : 'text-emerald-700 font-bold')
                        }`}
                      >
                        <div className="leading-snug break-words">
                          {isTillNA ? 'Not Available' : row.effectiveTill}
                        </div>
                      </td>

                      {/* Remarks (Visible with dedicated width & wrapping) */}
                      <td className="py-2 px-2 text-center text-[13.5px] text-slate-800">
                        <div className="leading-snug break-words" title={hasRemark ? row.remark : ''}>
                          {hasRemark ? row.remark : '-'}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Review Notes Section (Matching Reference Image bottom bullets) */}
        {reviewNotes && reviewNotes.length > 0 && (
          <div className="flex-none mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 shadow-2xs">
            <h4 className="text-[14px] font-bold text-[#1F497D] mb-1.5">
              {detectedStage === 'Pre-Construction'
                ? 'Review of Pre Construction Approval & NOC'
                : detectedStage === 'Post-Construction'
                ? 'Review of Post Construction Approval & NOC'
                : 'Review of Statutory Approvals & NOC'}
            </h4>
            <ul className="space-y-1 text-[14px] text-slate-700 leading-snug">
              {reviewNotes.map((note, nIdx) => (
                <li key={nIdx} className="flex items-start gap-2">
                  <span className="text-[#1F497D] font-bold mt-0.5">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SlideShell>
  );
};
