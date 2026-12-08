'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepCondenserPumpItem } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPCondenserPumpsProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
  mode: 'pumps_1_2' | 'pumps_3_7' | 'pumps_8_10_pipelines';
}

export const SlideMEPCondenserPumps: React.FC<SlideMEPCondenserPumpsProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
  mode,
}) => {
  const d = data || emptyMEPElectricalSection;
  const dgAux = d.dgAuxiliaries;
  const pumps = dgAux?.condenserPumps || [];

  const renderPumpRow = (
    pump: MepCondenserPumpItem,
    slNo: number,
    imgFallback: string,
    imgClass: string = 'w-[140px] h-[90px]',
    pyClass: string = 'py-2',
    textSize: string = 'text-[12px]'
  ) => (
    <tr key={pump.id || slNo} className="border-b border-slate-200">
      <td className={`${pyClass} px-2 font-semibold text-center text-slate-800 border-r border-slate-200 w-[5%] ${textSize}`}>
        {slNo}
      </td>
      <td className={`${pyClass} px-2.5 font-bold text-slate-900 border-r border-slate-200 w-[15%] ${textSize}`}>
        {pump.tag}
      </td>
      <td className={`${pyClass} px-2 text-center text-slate-800 border-r border-slate-200 w-[9%] ${textSize}`}>
        {pump.capacity}
      </td>
      <td className={`${pyClass} px-2 text-center text-slate-800 border-r border-slate-200 w-[10%] ${textSize}`}>
        {pump.make}
      </td>
      <td className={`${pyClass} px-2 text-center text-slate-800 border-r border-slate-200 w-[12%] ${textSize}`}>
        {pump.feedingDg}
      </td>
      <td className={`${pyClass} px-2 text-center border-r border-slate-200 w-[23%]`}>
        <div className={`${imgClass} mx-auto rounded border border-slate-200 overflow-hidden bg-slate-100 shadow-2xs`}>
          <img
            src={pump.imageUrl || imgFallback}
            alt={pump.tag}
            className="w-full h-full object-cover"
          />
        </div>
      </td>
      <td className={`${pyClass} px-3 ${textSize} text-slate-800 leading-snug whitespace-pre-line w-[26%]`}>
        {pump.remark}
      </td>
    </tr>
  );

  if (mode === 'pumps_1_2') {
    const p1 = pumps[0];
    const p2 = pumps[1];
    if (!p1 && !p2) return null;

    return (
      <SlideShell
        sectionNumber={sectionNumber}
        sectionTitle="MEP Services"
        slideSubtitle="Electrical Audit: Condenser Pumps for DG Sets (Pumps 1 & 2)"
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
          {/* Top: Narrative */}
          <div>
            <h2 className="text-[20px] sm:text-[21px] font-bold text-[#1B365D] tracking-tight mb-2">
              Condenser Pumps of DG sets:
            </h2>
            <p className="text-[14px] sm:text-[14.5px] leading-[1.65] text-slate-800 mb-2.5">
              {dgAux?.condenserPumpsIntro ||
                'There are total 10 Nos condenser pumps of different capacity provided for 5 Nos DG sets in configuration of 1 working and 1 standby for each DG set. Headers of pump sets are looped with each other and have isolation butterfly valves for emergency use.'}
            </p>
          </div>

          {/* Upper Photo: Overview (Width: 13.55 cm, Height: 10.16 cm aspect ratio, centered) */}
          <div className="w-full flex justify-center mb-3.5">
            <div className="w-[560px] h-[420px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
              <img
                src={dgAux?.condenserOverviewPhoto || '/reference-assets/mep/slide_89_img_1.jpg'}
                alt="Condenser Pumps Overview"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Table: Summary of DG Condenser pumps (1 & 2) */}
          <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs">
            <div className="bg-[#43637d] text-white py-2 px-3 font-bold text-[13.5px] sm:text-[14px] text-center tracking-wide">
              Summary of DG Condenser pumps
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold border-b border-[#344f65] text-center text-[12.5px] sm:text-[13px]">
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[5%]">Sl. No.</th>
                  <th className="py-2.5 px-2.5 border-r border-[#51738f] text-left w-[15%]">Equipment Tag</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[8%]">Capacity</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[9%]">Make</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[11%]">Feeding Equipment</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[25%]">Image</th>
                  <th className="py-2.5 px-3 text-left w-[27%]">Remark</th>
                </tr>
              </thead>
              <tbody>
                {renderPumpRow(p1, 1, '/reference-assets/mep/slide_89_img_3.jpg', 'w-[210px] h-[152px]', 'py-4', 'text-[13px] sm:text-[13.5px]')}
                {renderPumpRow(p2, 2, '/reference-assets/mep/slide_89_img_2.jpg', 'w-[210px] h-[152px]', 'py-4', 'text-[13px] sm:text-[13.5px]')}
              </tbody>
            </table>
          </div>
        </div>
      </SlideShell>
    );
  }

  if (mode === 'pumps_3_7') {
    const subset = [
      pumps[2] && { pump: pumps[2], sl: 3, img: '/reference-assets/mep/slide_90_img_3.jpg' },
      pumps[3] && { pump: pumps[3], sl: 4, img: '/reference-assets/mep/slide_90_img_1.jpg' },
      pumps[4] && { pump: pumps[4], sl: 5, img: '/reference-assets/mep/slide_90_img_4.jpg' },
      pumps[5] && { pump: pumps[5], sl: 6, img: '/reference-assets/mep/slide_90_img_5.jpg' },
      pumps[6] && { pump: pumps[6], sl: 7, img: '/reference-assets/mep/slide_90_img_2.jpg' },
    ].filter(Boolean) as Array<{ pump: MepCondenserPumpItem; sl: number; img: string }>;

    if (subset.length === 0) return null;

    return (
      <SlideShell
        sectionNumber={sectionNumber}
        sectionTitle="MEP Services"
        slideSubtitle="Electrical Audit: Condenser Pumps for DG Sets"
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
          <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs">
            <div className="bg-[#43637d] text-white py-2.5 px-3 font-bold text-[14px] sm:text-[14.5px] text-center tracking-wide">
              Summary of DG Condenser pumps
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold border-b border-[#344f65] text-center text-[12.5px] sm:text-[13px]">
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[5%]">Sl. No.</th>
                  <th className="py-2.5 px-2.5 border-r border-[#51738f] text-left w-[15%]">Equipment Tag</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[8%]">Capacity</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[9%]">Make</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[11%]">Feeding Equipment</th>
                  <th className="py-2.5 px-2 border-r border-[#51738f] w-[25%]">Image</th>
                  <th className="py-2.5 px-3 text-left w-[27%]">Remark</th>
                </tr>
              </thead>
              <tbody>
                {subset.map((item) =>
                  renderPumpRow(item.pump, item.sl, item.img, 'w-[205px] h-[142px]', 'py-3 sm:py-3.5', 'text-[12.5px] sm:text-[13px]')
                )}
              </tbody>
            </table>
          </div>
        </div>
      </SlideShell>
    );
  }

  // mode === 'pumps_8_10_pipelines'
  const subset = [
    pumps[7] && { pump: pumps[7], sl: 8, img: '/reference-assets/mep/slide_91_img_1.jpg' },
    pumps[8] && { pump: pumps[8], sl: 9, img: '/reference-assets/mep/slide_91_img_3.jpg' },
    pumps[9] && { pump: pumps[9], sl: 10, img: '/reference-assets/mep/slide_91_img_2.jpg' },
  ].filter(Boolean) as Array<{ pump: MepCondenserPumpItem; sl: number; img: string }>;
  const pipePhotos = dgAux?.pipelinePhotos || [];
  if (subset.length === 0 && pipePhotos.length === 0) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Condenser Pumps (8 to 10) & Header Pipelines"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        {/* Top: Pumps 8-10 Table (Identical row/col sizes to Slide 92, without '(Pumps 8 to 10)') */}
        <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs">
          <div className="bg-[#43637d] text-white py-2.5 px-3 font-bold text-[14px] sm:text-[14.5px] text-center tracking-wide">
            Summary of DG Condenser pumps
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#43637d] text-white font-bold border-b border-[#344f65] text-center text-[12.5px] sm:text-[13px]">
                <th className="py-2.5 px-2 border-r border-[#51738f] w-[5%]">Sl. No.</th>
                <th className="py-2.5 px-2.5 border-r border-[#51738f] text-left w-[15%]">Equipment Tag</th>
                <th className="py-2.5 px-2 border-r border-[#51738f] w-[8%]">Capacity</th>
                <th className="py-2.5 px-2 border-r border-[#51738f] w-[9%]">Make</th>
                <th className="py-2.5 px-2 border-r border-[#51738f] w-[11%]">Feeding Equipment</th>
                <th className="py-2.5 px-2 border-r border-[#51738f] w-[25%]">Image</th>
                <th className="py-2.5 px-3 text-left w-[27%]">Remark</th>
              </tr>
            </thead>
            <tbody>
              {subset.map((item) =>
                renderPumpRow(item.pump, item.sl, item.img, 'w-[205px] h-[142px]', 'py-3 sm:py-3.5', 'text-[12.5px] sm:text-[13px]')
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom: Condenser Pipelines narrative & 2 defect photos */}
        <div className="mt-5 sm:mt-6">
          <div>
            <h3 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-tight mb-1.5">
              DG Condenser Pipelines:
            </h3>
            <p className="text-[12.5px] sm:text-[13px] leading-[1.55] text-red-600 font-medium mb-3.5">
              {dgAux?.pipelineConditionText ||
                'Pipelines of DG condenser line are deteriorated and have so many pin hole leakages. There are many welding spots identified on the pipeline for fixing the leakages in past. Some part of pipeline is already replaced and remaining old pipeline requires replacement.'}
            </p>
          </div>

          {/* Left image: Height 7.62 cm, Width 5.72 cm. Right image: Height 7.62 cm, Width 10.16 cm */}
          {/* Spans full table width: 264px (left) + gap + 468px (right) matching reference slide */}
          <div className="flex flex-row items-center justify-between w-full">
            <div className="w-[264px] h-[350px] shrink-0 rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
              <img
                src={pipePhotos[0]?.imageUrl || '/reference-assets/mep/slide_91_img_4.jpg'}
                alt="Condenser Header Pipe Welding Patches"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="w-[468px] h-[350px] shrink-0 rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
              <img
                src={pipePhotos[1]?.imageUrl || '/reference-assets/mep/slide_91_img_5.jpg'}
                alt="Pinhole Leakage & Rusting"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
