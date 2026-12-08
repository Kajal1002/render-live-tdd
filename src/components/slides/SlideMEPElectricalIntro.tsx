'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPElectricalIntroProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPElectricalIntro: React.FC<SlideMEPElectricalIntroProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const bannerImg = d.bannerImage || '';
  const bannerTitle = d.bannerTitle || 'Electrical, DG & ELV';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical, DG & ELV — Design Basis & Applicable Engineering Codes"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full space-y-4 font-sans select-none">
        {/* Top Banner Image with Slate Blue Overlay Card (Matching Right Sidebar #43637d & Gold #C8962E) */}
        <div className="relative w-full h-[290px] rounded-lg overflow-hidden border border-slate-300 shadow-sm flex-none bg-slate-900">
          {bannerImg ? (
            <img
              src={bannerImg}
              alt={bannerTitle}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-[#1B365D] via-[#2A4D7A] to-[#43637D]" />
          )}
          {/* Blue Title Box Overlay matching #43637d with #C8962E border */}
          <div
            className="absolute left-0 bottom-0 top-[22%] w-[64%] text-white p-6 flex flex-col justify-center border-t-2 border-r-2 border-[#C8962E] shadow-xl"
            style={{ backgroundColor: 'rgba(67, 99, 125, 0.95)' }}
          >
            <span className="text-[12px] uppercase tracking-widest font-extrabold text-amber-300 mb-1.5">
              Engineering Assessment • Systems & Infrastructure
            </span>
            <h1 className="font-heading font-black text-2xl sm:text-[30px] tracking-wide text-white leading-tight">
              {bannerTitle}
            </h1>
          </div>
        </div>

        {/* Narrative Content Area - Expanded & Balanced to fill page without bottom gap */}
        {!d.introText && !d.designBasisText && (!d.inspectionAreas || d.inspectionAreas.length === 0) && (!d.standardCodes || d.standardCodes.length === 0) ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Electrical, DG & ELV — Design Basis
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No design basis or standards data added yet for this project. Use the Section 04 MEP Editor or upload documentation to populate standards, distribution, and equipment.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between space-y-4 text-slate-800">
            {/* Intro Paragraph in stylized summary card */}
            {d.introText && (
              <div className="p-4.5 rounded-lg bg-slate-50/90 border-l-4 border-[#43637d] border-t border-r border-b border-slate-200 shadow-2xs">
                <p className="text-[14.5px] leading-[1.8] text-slate-800 font-medium">
                  {d.introText}
                </p>
              </div>
            )}

            {/* Design Basis Section */}
            <div className="p-5 sm:p-5.5 rounded-lg bg-white border border-slate-200/90 shadow-2xs space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E]" />
                  <h3 className="font-heading text-[17px] font-extrabold text-[#43637d] tracking-tight">
                    Design Basis
                  </h3>
                </div>

                {d.designBasisText && (
                  <p className="text-[14px] leading-[1.75] text-slate-700 font-normal mt-2.5">
                    {d.designBasisText}
                  </p>
                )}
              </div>

              {d.inspectionAreas && d.inspectionAreas.length > 0 && (
                <div className="bg-slate-50/70 p-4 rounded-md border border-slate-200/80">
                  <p className="text-[13.5px] font-bold text-slate-800 mb-2.5">
                    The inspection for Electrical System shall cover the following areas:
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px] text-slate-700">
                    {d.inspectionAreas.map((area, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-[#43637d] shrink-0" />
                        <span className="font-semibold text-slate-800 leading-snug">{area}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Design Standards and Codes Section */}
            <div className="p-5 sm:p-5.5 rounded-lg bg-white border border-slate-200/90 shadow-2xs space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E]" />
                  <h3 className="font-heading text-[17px] font-extrabold text-[#43637d] tracking-tight">
                    Design standards and codes:
                  </h3>
                </div>

                {d.designStandardsText && (
                  <p className="text-[14px] leading-[1.75] text-slate-700 font-normal mt-2.5">
                    {d.designStandardsText}
                  </p>
                )}
              </div>

              {d.standardCodes && d.standardCodes.length > 0 && (
                <div className="bg-slate-50/70 p-4 rounded-md border border-slate-200/80">
                  <p className="text-[13.5px] font-bold text-slate-800 mb-2.5">
                    All relevant IS codes and standards i.e.
                  </p>
                  <ul className="text-[13px] text-slate-700 space-y-2 pl-4 list-disc marker:text-[#43637d]">
                    {d.standardCodes.map((code, idx) => (
                      <li key={idx} className="leading-snug font-medium text-slate-800">{code}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Custom user-added paragraph blocks if any */}
            {d.customIntroBlocks && d.customIntroBlocks.map((block) => (
              <div key={block.id} className="p-4.5 rounded-lg bg-white border border-slate-200 space-y-2">
                <h3 className="font-heading text-[15.5px] font-bold text-[#43637d] tracking-tight">
                  {block.title}
                </h3>
                <p className="text-[13.5px] leading-[1.7] text-slate-700 whitespace-pre-line">
                  {block.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </SlideShell>
  );
};
