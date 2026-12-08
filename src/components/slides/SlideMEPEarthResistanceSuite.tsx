'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepEarthPitItem, MepEarthResistanceData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { Shield, Zap, CheckCircle2 } from 'lucide-react';

interface SlideMEPEarthBaseProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export interface SlideMEPEarthContinuationProps extends SlideMEPEarthBaseProps {
  items: MepEarthPitItem[];
  pageIndex: number;
  totalSubPages: number;
}

/**
 * Shared Earth Resistance Pit Table Component
 * - Table header in `#43637D` (matching the website branding and sidebar strip)
 * - Reference / Photo column displays high-res photo of tester at the pit
 * - Measured Resistance in bold monospace font
 * - Clean alternating rows and border styling
 */
export const EarthResistancePitTable: React.FC<{
  items: MepEarthPitItem[];
  isIntroTable?: boolean;
}> = ({ items, isIntroTable = false }) => {
  // Intro table has 4 rows (~155px height); continuation has 7 rows (~142px height)
  const rowHeight = isIntroTable ? 155 : 142;

  return (
    <div
      className={`w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs flex flex-col ${
        isIntroTable ? 'flex-1' : 'flex-none'
      }`}
    >
      <table className="w-full border-collapse text-left leading-normal table-fixed">
        <thead>
          <tr className="bg-[#43637D] text-white font-bold text-[13px] sm:text-[13.5px] border-b border-[#355167]">
            <th className="py-2.5 px-1 border-r border-[#547590] w-[6%] text-center">SL. NO.</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[24%] text-center">REFERENCE/ PHOTO</th>
            <th className="py-2.5 px-3 border-r border-[#547590] w-[18%]">Location</th>
            <th className="py-2.5 px-3 border-r border-[#547590] w-[24%]">EARTH PIT DETAIL</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[14%] text-center">
              MEASURED RESISTANCE (ohm)
            </th>
            <th className="py-2.5 px-2 w-[14%] text-center">Remark</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-300">
          {items.map((item, idx) => {
            const sr = item.srNo ?? item.slNo ?? idx + 1;
            const photoUrl =
              item.photoUrl ||
              item.reportImageUrl ||
              `/reference-assets/mep/earth-pits/pit_${sr}.png`;
            const loc = item.location || '—';
            const detail = item.earthPitDetail || item.pitDetail || '—';
            const res = item.measuredResistance ?? item.measuredOhms ?? '—';
            const remarkText = item.remark || item.conditionRemark || '—';

            return (
              <tr
                key={item.id || idx}
                className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                style={{ height: `${rowHeight}px`, maxHeight: `${rowHeight}px` }}
              >
                {/* SL. NO. */}
                <td className="py-2 px-1 text-center border-r border-slate-300 font-bold text-slate-800 text-[13.5px]">
                  {sr}
                </td>

                {/* REFERENCE/ PHOTO */}
                <td className="p-1 border-r border-slate-300 text-center align-middle overflow-hidden bg-slate-900/5">
                  <div
                    className="w-full h-full flex items-center justify-center overflow-hidden rounded-xs border border-slate-200 bg-white"
                    style={{ height: `${rowHeight - 10}px` }}
                  >
                    <img
                      src={photoUrl}
                      alt={`Earth pit photo ${sr}`}
                      className="w-full h-full object-cover"
                      style={{ height: `${rowHeight - 10}px`, maxHeight: `${rowHeight - 10}px` }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                      }}
                    />
                  </div>
                </td>

                {/* Location */}
                <td className="py-2 px-3 border-r border-slate-300 font-semibold text-slate-900 text-[13px] sm:text-[13.5px] leading-snug">
                  {loc}
                </td>

                {/* EARTH PIT DETAIL */}
                <td className="py-2 px-3 border-r border-slate-300 font-bold text-slate-900 text-[13px] sm:text-[13.5px] leading-snug">
                  {detail}
                </td>

                {/* MEASURED RESISTANCE (ohm) - Clean number only without ohm below */}
                <td className="py-2 px-2 text-center border-r border-slate-300 align-middle">
                  <span className="font-semibold text-slate-800 text-[14.5px] sm:text-[15px]">
                    {res}
                  </span>
                </td>

                {/* Remark - Plain text written normally without badge box */}
                <td className="py-2 px-3 text-center align-middle font-normal text-slate-800 text-[13px] sm:text-[13.5px] leading-snug">
                  {remarkText}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

/**
 * Slide 125: Earth Resistance Test Intro & Part 1 Table (Items 1 to 4)
 * - Matches Slide 125 of Reference PPTX
 * - Left: 3 narrative methodology paragraphs
 * - Right: Fall of Potential equipment setup diagram (8.28 cm x 10.16 cm proportion)
 * - Bottom: Table of first 4 earth pit items filling full remaining height
 */
export const SlideMEPEarthResistanceIntro: React.FC<SlideMEPEarthBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const earth = d.earthResistance;
  const allItems = earth?.items || [];
  if (!earth || allItems.length === 0) return null;
  const introItems = allItems.slice(0, 4);

  const title = earth.introTitle || 'Earth Resistance Test:';
  const p1 =
    earth.introParagraph1 ||
    'Earth Resistance test is done to measure the resistance between a grounding electrode and the earth. For measuring the resistance, the "Fall of potential earth ground Test" method is used.';
  const p2 =
    earth.introParagraph2 ||
    "Fall of potential measurement uses two stakes and the electrode under test to prove the correct installation of a system, check the grounding system that's already in place before building, or this type of test can be used as part of a continued maintenance program.";
  const p3 =
    earth.introParagraph3 ||
    'Two earth stakes are placed in the soil in a direct line–line them up away from the earth electrode of interest, usually 20 meters apart is sufficient. Then tester generated a known current between the outer stake and the ground electrode while the inner stake measured for any drop in voltage potential.';
  const diagUrl = earth.diagramUrl || '/reference-assets/mep/earth-pits/earth_test_diagram.jpg';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Earth Resistance Testing (ΔR / Fall of Potential Method)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between space-y-3">
        {/* Top Header Section: Title, Narrative (Left) & Fall of Potential Diagram (Right) */}
        <div className="flex-none pt-0.5">
          <div className="flex flex-col md:flex-row items-stretch justify-between gap-6">
            {/* Left Column: Title and 3 Explanatory Paragraphs */}
            <div className="flex-1 flex flex-col justify-start">
              <h3 className="font-heading text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-wide mb-2">
                {title}
              </h3>

              <div className="space-y-2.5 text-[13px] sm:text-[13.5px] text-slate-700 leading-relaxed font-normal">
                <p>{p1}</p>
                <p>{p2}</p>
                <p>{p3}</p>
              </div>
            </div>

            {/* Right Column: Fall of Potential Measurement Diagram (Exact 8.28 cm x 10.16 cm ratio from PPT) */}
            <div
              className="w-[330px] h-[395px] shrink-0 border border-slate-300 rounded overflow-hidden bg-white shadow-2xs"
            >
              <img
                src={diagUrl}
                alt="Fall of potential earth ground test setup diagram"
                className="w-full h-full object-fill"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom: Table Part 1 (First 4 Items) */}
        <div className="flex-1 min-h-0 flex flex-col justify-end">
          <EarthResistancePitTable items={introItems} isIntroTable={true} />
        </div>
      </div>
    </SlideShell>
  );
};


/**
 * Slides 126 to 131: Earth Resistance Continuation Slides (7 items per page, last slide 5 items)
 * - Upper-aligned (`justify-start`)
 * - Fixed row heights: even with 5 rows (Slide 131), rows stay at 142px without artificial stretching
 */
export const SlideMEPEarthResistanceContinuation: React.FC<SlideMEPEarthContinuationProps> = ({
  sectionNumber = '04',
  items,
  pageIndex,
  totalSubPages,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={`Electrical Audit: Earth Resistance Testing (Part ${pageIndex} of ${totalSubPages})`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <EarthResistancePitTable items={items} isIntroTable={false} />
      </div>
    </SlideShell>
  );
};
