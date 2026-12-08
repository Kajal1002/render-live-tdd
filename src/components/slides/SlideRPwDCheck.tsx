'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { RPwDCheckPage, RPwDCheckSection, RPwDCheckItem } from '@/lib/types';

interface SlideRPwDCheckProps {
  page: RPwDCheckPage;
  sectionNumber?: string;
  pageNumber?: number;
  totalPages?: number;
  onUpdatePage?: (updatedPage: RPwDCheckPage) => void;
}

export const SlideRPwDCheck: React.FC<SlideRPwDCheckProps> = ({
  page,
  sectionNumber = '03',
  pageNumber,
  totalPages,
  onUpdatePage,
}) => {
  const sections = page.sections || [];
  const totalRowsAcrossPage = sections.reduce((acc, s) => acc + (s.items?.length || 0), 0);

  // Dynamically size row padding & font size so the table blocks fill the 1280px A4 slide cleanly
  const isExtremeDense = totalRowsAcrossPage >= 20; // e.g. Toilets (22 rows)
  const isMediumDense = totalRowsAcrossPage >= 16 && totalRowsAcrossPage < 20; // e.g. 17-19 rows across 2-3 tables

  const rowPy = page.hasHeroBanner
    ? 'py-1.5'
    : isExtremeDense
    ? 'py-1'
    : isMediumDense
    ? 'py-1.5'
    : 'py-2';

  const textSize = page.hasHeroBanner
    ? 'text-[13.5px] leading-snug'
    : isExtremeDense
    ? 'text-[12.8px] leading-tight'
    : isMediumDense
    ? 'text-[13.2px] leading-snug'
    : 'text-[13.8px] leading-snug';

  const headerPy = isExtremeDense ? 'py-1.5' : 'py-2';
  const headerTextSize = isExtremeDense ? 'text-[12.8px]' : 'text-[13.5px]';
  const sectionHeadingSize = 'text-[16px]';

  const handleToggleCell = (
    secIdx: number,
    itemIdx: number,
    targetStatus: 'YES' | 'NO' | 'NA'
  ) => {
    if (!onUpdatePage) return;
    const nextSections: RPwDCheckSection[] = sections.map((sec, sI) => {
      if (sI !== secIdx) return sec;
      const nextItems: RPwDCheckItem[] = (sec.items || []).map((it, iI) => {
        if (iI !== itemIdx) return it;
        return {
          ...it,
          status: it.status === targetStatus ? 'NONE' : targetStatus,
        };
      });
      return { ...sec, items: nextItems };
    });
    onUpdatePage({ ...page, sections: nextSections });
  };

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="ARCHITECTURE & STRUCTURE"
      slideSubtitle={`RPwD Check — ${sections.map((s) => s.title).join(' & ')}`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full w-full select-none overflow-hidden justify-between">
        {/* Hero Banner on the First RPwD Check Slide (Reference Slide 58) */}
        {page.hasHeroBanner && (
          <div className="shrink-0 mb-3">
            <div className="relative w-full h-[210px] overflow-hidden rounded-xs border border-[#43637d]/30 bg-slate-100 shadow-xs">
              <img
                src={page.bannerImageUrl || '/ref-arch-obs/rpwd_banner.jpeg'}
                alt="RPwD Check Banner"
                className="w-full h-full object-cover object-center"
              />
              {/* Overlay Box matching the exact #43637d side border & header color */}
              <div
                className="absolute left-0 bottom-0 w-[62%] h-[136px] flex items-center pl-10 pr-6 shadow-lg border-t-2 border-r-2 border-[#C8962E]/70"
                style={{ backgroundColor: 'rgba(67, 99, 125, 0.95)' }}
              >
                <h2 className="text-[31px] font-normal tracking-wide text-white leading-tight">
                  {page.bannerTitle || 'RPwD check'}
                </h2>
              </div>
            </div>

            {/* Guidelines & Space Standards Subtitle & Description */}
            <div className="mt-3 space-y-1.5">
              <h3 className="text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {page.bannerSubtitle ||
                  'Guidelines & Space Standards for Barrier Free Environment for Persons with Disabilities'}
              </h3>
              <p className="text-[13px] text-slate-700 leading-relaxed font-medium">
                {page.bannerDescription ||
                  'Redesigning and retrofitting to ensure a barrier free environment for persons with disability and the elderly. A comprehensive audit checklist has been formulated to review the accessibility of spaces for ready reference.'}
              </p>
            </div>
          </div>
        )}

        {/* Section Tables */}
        <div className="flex-1 flex flex-col justify-start space-y-4 min-h-0 overflow-hidden">
          {sections.map((sec, secIdx) => {
            const isFourCol = sec.columnsMode === '4col';

            return (
              <div key={sec.id || secIdx} className="w-full shrink-0">
                {/* Category Heading matching #43637d side border */}
                <h4
                  className={`${sectionHeadingSize} font-heading font-bold text-[#43637d] uppercase tracking-tight mb-1.5`}
                >
                  {sec.title}
                </h4>

                <table className="w-full border-collapse table-fixed shadow-2xs font-sans">
                  <thead>
                    <tr className={`bg-[#43637d] text-white ${headerTextSize} font-semibold border border-[#334e63] font-sans`}>
                      <th
                        className={`w-[54px] ${headerPy} px-1.5 text-center border-r border-white/30 font-semibold`}
                      >
                        S. No.
                      </th>
                      <th
                        className={`${headerPy} px-3 text-center border-r border-white/30`}
                      >
                        Questionnaire
                      </th>
                      <th
                        className={`${
                          isFourCol ? 'w-[100px]' : 'w-[58px]'
                        } ${headerPy} px-1 text-center border-r border-white/30`}
                      >
                        YES
                      </th>
                      <th
                        className={`${
                          isFourCol ? 'w-[100px]' : 'w-[58px]'
                        } ${headerPy} px-1 text-center ${
                          isFourCol ? '' : 'border-r border-white/30'
                        }`}
                      >
                        NO
                      </th>
                      {!isFourCol && (
                        <>
                          <th
                            className={`w-[92px] py-1.5 px-1.5 text-center leading-[1.15] border-r border-white/30`}
                          >
                            Not
                            <br />
                            Applicable
                          </th>
                          <th className={`w-[140px] ${headerPy} px-2 text-center`}>
                            Remarks
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {(sec.items || []).map((item, itemIdx) => {
                      const isOdd = itemIdx % 2 === 0;
                      const rowBg = isOdd ? 'bg-[#cad5df]' : 'bg-[#e4eaf0]';

                      return (
                        <tr
                          key={item.id || itemIdx}
                          className={`${rowBg} border-b border-x border-[#334e63]/75 ${textSize} text-[#1e293b]`}
                        >
                          {/* S. No. */}
                          <td
                            className={`${rowPy} px-1.5 text-center font-bold border-r border-[#334e63]/75`}
                          >
                            {item.slNo ?? itemIdx + 1}
                          </td>

                          {/* Questionnaire */}
                          <td
                            className={`${rowPy} px-3 text-left font-semibold border-r border-[#334e63]/75`}
                          >
                            {item.question}
                          </td>

                          {/* YES (Tick) */}
                          <td
                            onClick={() => handleToggleCell(secIdx, itemIdx, 'YES')}
                            title={onUpdatePage ? 'Click to toggle YES (✓)' : undefined}
                            className={`${rowPy} px-1 text-center border-r border-[#334e63]/75 ${
                              onUpdatePage ? 'cursor-pointer hover:bg-emerald-100/60' : ''
                            }`}
                          >
                            {item.status === 'YES' && (
                              <span className="text-[#15803d] font-black text-[14px] leading-none">
                                ✓
                              </span>
                            )}
                          </td>

                          {/* NO (Cross) */}
                          <td
                            onClick={() => handleToggleCell(secIdx, itemIdx, 'NO')}
                            title={onUpdatePage ? 'Click to toggle NO (✕)' : undefined}
                            className={`${rowPy} px-1 text-center ${
                              isFourCol ? '' : 'border-r border-[#334e63]/75'
                            } ${onUpdatePage ? 'cursor-pointer hover:bg-red-100/60' : ''}`}
                          >
                            {item.status === 'NO' && (
                              <span className="text-[#dc2626] font-black text-[13.5px] leading-none">
                                ✕
                              </span>
                            )}
                          </td>

                          {/* Not Applicable & Remarks (for 6-column tables) */}
                          {!isFourCol && (
                            <>
                              <td
                                onClick={() => handleToggleCell(secIdx, itemIdx, 'NA')}
                                title={
                                  onUpdatePage
                                    ? 'Click to toggle Not Applicable (N.A.)'
                                    : undefined
                                }
                                className={`${rowPy} px-1 text-center border-r border-[#334e63]/75 ${
                                  onUpdatePage ? 'cursor-pointer hover:bg-slate-200/70' : ''
                                }`}
                              >
                                {item.status === 'NA' && (
                                  <span className="font-extrabold text-[12px] text-[#0f172a]">
                                    N.A.
                                  </span>
                                )}
                              </td>
                              <td
                                className={`${rowPy} px-2 text-center ${
                                  isExtremeDense ? 'text-[12.2px]' : 'text-[12.8px]'
                                } font-medium text-[#1e293b] leading-tight`}
                              >
                                {item.remarks || ''}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </SlideShell>
  );
};
