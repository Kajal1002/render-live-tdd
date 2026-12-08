'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepParagraphBlock } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPPowerDistributionProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPPowerDistribution: React.FC<SlideMEPPowerDistributionProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const blocks: MepParagraphBlock[] = d.distributionBlocks || [];
  if (blocks.length === 0) return null;

  // Extract common blocks for structured, proportional layout
  const distBlock = blocks.find((b) => b.title.toLowerCase().includes('power distribution')) || blocks[0];
  const dgBlock = blocks.find((b) => b.title.toLowerCase().includes('dg power')) || blocks[1];
  const transformerToLtBlock =
    blocks.find((b) => b.title.toLowerCase().includes('transformer')) || blocks[2];
  const ltRoomBlock =
    blocks.find(
      (b) =>
        b.title.toLowerCase().includes('panel room') &&
        !b.title.toLowerCase().includes('transformer')
    ) ||
    blocks.find((b) => b.title.trim().toLowerCase().startsWith('lt panel room')) ||
    blocks[3];

  const otherBlocks = blocks.filter(
    (b) => b !== distBlock && b !== dgBlock && b !== transformerToLtBlock && b !== ltRoomBlock
  );

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Distribution: Power Distribution, DG Backup & Substation Rooms"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full space-y-3.5 font-sans select-none overflow-hidden">
        {/* SECTION 1: POWER DISTRIBUTION */}
        {distBlock && (
          <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[16px] font-extrabold text-[#43637d] tracking-tight">
                {distBlock.title}
              </h3>
            </div>
            <div className="text-[13px] sm:text-[13.5px] leading-[1.7] text-slate-800 whitespace-pre-line font-normal space-y-1.5">
              <p>{distBlock.content}</p>
            </div>
          </div>
        )}

        {/* SECTION 2: DG POWER (WITH HIGHLIGHT, STATUTORY NOTE & CPCB NOISE LIMITS IMAGE) */}
        {dgBlock && (
          <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[16px] font-extrabold text-[#43637d] tracking-tight">
                {dgBlock.title}
              </h3>
            </div>

            <p className="text-[13px] sm:text-[13.5px] leading-[1.65] text-slate-800 font-normal">
              {dgBlock.content}
            </p>

            {/* Red Warning Alert Banner */}
            {dgBlock.highlightText && (
              <div className="border-l-4 border-red-600 bg-red-50/95 py-2 px-3.5 rounded-md border-t border-r border-b border-red-200 shadow-2xs">
                <p className="font-bold text-[13px] text-red-700 leading-snug">
                  {dgBlock.highlightText}
                </p>
              </div>
            )}

            {/* CPCB Noise Limits Table Image & Regulatory Footnote */}
            {(dgBlock.image || dgBlock.note) && (
              <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-200/80 space-y-2">
                {dgBlock.note && (
                  <p className="text-[11.5px] text-slate-700 italic leading-relaxed">
                    {dgBlock.note}
                  </p>
                )}

                {dgBlock.image && (
                  <div className="flex justify-center pt-0.5 pb-0.5">
                    <div className="max-w-[440px] max-h-[175px] w-full border border-slate-300 rounded shadow-xs overflow-hidden bg-white">
                      <img
                        src={dgBlock.image}
                        alt="CPCB Noise Limits for DG Sets"
                        className="w-full h-auto max-h-[175px] object-contain block mx-auto"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SECTION 3 & 4: TRANSFORMER TO LT PANEL & LT PANEL ROOM (TWO-CARD GRID) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {transformerToLtBlock && (
            <div className="p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex flex-col justify-start">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#43637d] shrink-0" />
                <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                  {transformerToLtBlock.title}
                </h3>
              </div>
              <p className="text-[13px] sm:text-[13.5px] leading-[1.7] text-slate-800 font-normal">
                {transformerToLtBlock.content}
              </p>
            </div>
          )}

          {ltRoomBlock && (
            <div className="p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex flex-col justify-start">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#43637d] shrink-0" />
                <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                  {ltRoomBlock.title}
                </h3>
              </div>
              <p className="text-[13px] sm:text-[13.5px] leading-[1.7] text-slate-800 font-normal">
                {ltRoomBlock.content}
              </p>
            </div>
          )}
        </div>

        {/* Any custom distribution blocks */}
        {otherBlocks.map((block, idx) => (
          <div key={block.id || idx} className="p-4.5 rounded-xl bg-white border border-slate-200 space-y-2">
            <h3 className="font-heading text-[15px] font-bold text-[#43637d]">
              {block.title}
            </h3>
            <p className="text-[13.5px] leading-[1.7] text-slate-800 whitespace-pre-line">
              {block.content}
            </p>
          </div>
        ))}
      </div>
    </SlideShell>
  );
};
