'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepLuxScheduleItem, MepLuxLevelTestingData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { defaultEastAtriumAnnotations } from '@/lib/mep-lux-data';
import { ImageAnnotationsOverlay } from '@/components/common/ImageAnnotationsOverlay';

interface SlideMEPLuxBaseProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export interface SlideMEPLuxContinuationProps extends SlideMEPLuxBaseProps {
  items: MepLuxScheduleItem[];
  pageIndex: number;
  totalSubPages: number;
}

/**
 * Shared Lux Testing Schedule Table Component
 * - Table header in `#43637D` (matching the website branding and sidebar strip)
 * - Reference / Photo column displays meter measurement photo
 * - Measured Lux level in bold centered font (number only)
 * - Recommended level centered
 * - Remark column in normal plain text (no pill badges)
 */
export const LuxScheduleTable: React.FC<{
  items: MepLuxScheduleItem[];
  rowHeight?: number;
  isIntroTable?: boolean;
}> = ({ items, rowHeight = 205, isIntroTable = false }) => {
  const actualRowHeight = isIntroTable ? 220 : rowHeight;

  return (
    <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs flex flex-col">
      <table className="w-full border-collapse text-left leading-normal table-fixed">
        <thead>
          <tr className="bg-[#43637D] text-white font-bold text-[13px] sm:text-[13.5px] border-b border-[#355167]">
            <th className="py-2.5 px-1 border-r border-[#547590] w-[5.5%] text-center">SL. NO.</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[33%] text-center">REFERENCE/ PHOTO</th>
            <th className="py-2.5 px-3 border-r border-[#547590] w-[23%]">Location</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[12%] text-center">
              Lux level
            </th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[12.5%] text-center">
              Recommended
            </th>
            <th className="py-2.5 px-2 w-[14%] text-center">Remark</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-300">
          {items.map((item, idx) => {
            const sr = item.srNo ?? idx + 1;
            const photoUrl =
              item.photoUrl ||
              `/reference-assets/mep/lux/items/lux_${sr}.png`;
            const loc = item.location || 'Drive Way';
            const lux = item.luxLevel ?? '-';
            const rec = item.recommended || '50-100';
            const remarkText = item.remark || 'Within recommended limits';

            return (
              <tr
                key={item.id || idx}
                className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                style={{ height: `${actualRowHeight}px`, maxHeight: `${actualRowHeight}px` }}
              >
                {/* SL. NO. */}
                <td className="py-2 px-1 text-center border-r border-slate-300 font-bold text-slate-800 text-[13.5px]">
                  {sr}
                </td>

                {/* REFERENCE/ PHOTO - 33% width with object-contain so image is NEVER cropped */}
                <td className="p-1 border-r border-slate-300 text-center align-middle overflow-hidden bg-slate-50/50">
                  <div
                    className="w-full h-full flex items-center justify-center overflow-hidden rounded-xs border border-slate-200 bg-white p-0.5"
                    style={{ height: `${actualRowHeight - 8}px` }}
                  >
                    <img
                      src={photoUrl}
                      alt={`Lux level photo ${sr}`}
                      className="w-auto h-full max-h-full max-w-full object-contain mx-auto"
                      style={{ height: `${actualRowHeight - 12}px`, maxHeight: `${actualRowHeight - 12}px` }}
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

                {/* Lux level - Clean number only */}
                <td className="py-2 px-2 text-center border-r border-slate-300 align-middle">
                  <span className="font-bold text-slate-800 text-[15px] sm:text-[16px]">
                    {lux}
                  </span>
                </td>

                {/* Recommended */}
                <td className="py-2 px-2 text-center border-r border-slate-300 align-middle font-medium text-slate-700 text-[13.5px]">
                  {rec}
                </td>

                {/* Remark - Plain text written normally without badge box */}
                <td className="py-2 px-3 text-center align-middle font-normal text-slate-800 text-[12.5px] sm:text-[13px] leading-snug">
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
 * Slide 132: Lux Level Testing Intro & Part 1 Table (Items 1 to 3)
 * - Matches Slide 132 of Reference PPTX
 * - Left: 3 narrative methodology paragraphs (larger font size)
 * - Right: Digital lux meter photo (exact 7.62 cm x 7.62 cm square)
 * - Bottom: Table starts immediately below with no extra gap and covers slide
 */
export const SlideMEPLuxTestingIntro: React.FC<SlideMEPLuxBaseProps> = ({
  sectionNumber = '04',
  data = emptyMEPElectricalSection,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lux = d.luxLevelTesting;
  const allItems = lux?.items || [];
  if (allItems.length === 0) return null;
  const introItems = allItems.slice(0, 3);

  const title = lux?.introTitle || 'Lux Level Testing:';
  const p1 =
    lux?.introParagraph1 ||
    'Lux is simply the unit of measure used to describe the number of lumens falling on a square foot (footcandles) or square meter (lux) of a surface.';
  const p2 =
    lux?.introParagraph2 ||
    'We use a light meter (also called an illuminance meter or lux meter) to measure the amount of light in a space/on a particular work surface. The light meter has a sensor that measures the light falling on it and provides the user with a measurable illuminance reading.';
  const p3 =
    lux?.introParagraph3 ||
    'Measurement of light is taken during night at around 8:00pm at following areas.';
  const meterPhotoUrl = lux?.luxMeterPhotoUrl || '/reference-assets/mep/lux/slide_132_img_1.png';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Lux Level Testing (Illuminance Measurement)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start space-y-3.5">
        {/* Top Header Section: Title, Narrative (Left) & Lux Meter Image (Right, 7.62cm x 7.62cm) */}
        <div className="flex-none pt-0.5">
          <div className="flex flex-col md:flex-row items-stretch justify-between gap-6">
            {/* Left Column: Title and 3 Explanatory Paragraphs with increased legible font size */}
            <div className="flex-1 flex flex-col justify-start">
              <h3 className="font-heading text-[19px] sm:text-[20px] font-bold text-[#1B365D] tracking-wide mb-2.5">
                {title}
              </h3>

              <div className="space-y-3 text-[14px] sm:text-[14.5px] text-slate-800 leading-relaxed font-normal">
                <p>{p1}</p>
                <p>{p2}</p>
                <p>{p3}</p>
              </div>
            </div>

            {/* Right Column: Digital Lux Meter Photo (Exact 7.62 cm x 7.62 cm ratio: 310px x 310px) */}
            <div
              className="w-[310px] h-[310px] shrink-0 border border-slate-300 rounded overflow-hidden bg-white shadow-2xs flex items-center justify-center p-2"
            >
              <img
                src={meterPhotoUrl}
                alt="Digital Lux Meter with sensor probe"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom: Table Part 1 (First 3 Items) - Starts right below with zero awkward gap */}
        <div className="flex-1 min-h-0 flex flex-col justify-start">
          <LuxScheduleTable items={introItems} isIntroTable={true} rowHeight={220} />
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slides 133 to 135: Lux Level Continuation Slides (5 items per page)
 * - 5 rows per slide covering the page cleanly (~205px row height) with zero cropping
 */
export const SlideMEPLuxTestingContinuation: React.FC<SlideMEPLuxContinuationProps> = ({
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
      slideSubtitle={`Electrical Audit: Lux Level Testing (Part ${pageIndex} of ${totalSubPages})`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <LuxScheduleTable items={items} rowHeight={205} />
      </div>
    </SlideShell>
  );
};

/**
 * Vector Red Circles & Pointer Arrows Callout Overlay for East Atrium
 * Exact coordinates matched to PowerPoint Presentation Oval 4, 5, 7 and Arrows 8, 9, 10
 */
export const EastAtriumDefectAnnotationsOverlay: React.FC = () => {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
      viewBox="0 0 6465566 4849492"
      preserveAspectRatio="none"
    >
      <defs>
        <marker
          id="luxRedArrowHead"
          viewBox="0 0 12 12"
          refX="7"
          refY="6"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 6 L 0 10.5 z" fill="#ED1B34" />
        </marker>
      </defs>

      {/* 3 Red Circles (Ovals) encircling the light fixtures */}
      {/* Left Oval (Oval 7) */}
      <ellipse
        cx={455928 - 455928 + 1077592 / 2}
        cy={6687821 - 4941573 + 1067433 / 2}
        rx={1077592 / 2}
        ry={1067433 / 2}
        fill="none"
        stroke="#ED1B34"
        strokeWidth={38000}
      />
      {/* Middle Oval (Oval 4) */}
      <ellipse
        cx={2009778 - 455928 + 1077592 / 2}
        cy={6550020 - 4941573 + 1067433 / 2}
        rx={1077592 / 2}
        ry={1067433 / 2}
        fill="none"
        stroke="#ED1B34"
        strokeWidth={38000}
      />
      {/* Right Oval (Oval 5) */}
      <ellipse
        cx={4112257 - 455928 + 1077592 / 2}
        cy={6391912 - 4941573 + 1067433 / 2}
        rx={1077592 / 2}
        ry={1067433 / 2}
        fill="none"
        stroke="#ED1B34"
        strokeWidth={38000}
      />

      {/* 3 Red Directional Arrows pointing to the fixtures */}
      {/* Left Arrow (Connector 10) */}
      <line
        x1={1176018 - 455928 + 443228}
        y1={5979791 - 4941573}
        x2={1176018 - 455928}
        y2={5979791 - 4941573 + 708030}
        stroke="#ED1B34"
        strokeWidth={32000}
        markerEnd="url(#luxRedArrowHead)"
      />
      {/* Middle Arrow (Connector 9) */}
      <line
        x1={2644143 - 455928 + 443228}
        y1={5779136 - 4941573}
        x2={2644143 - 455928}
        y2={5779136 - 4941573 + 708019}
        stroke="#ED1B34"
        strokeWidth={32000}
        markerEnd="url(#luxRedArrowHead)"
      />
      {/* Right Arrow (Connector 8) */}
      <line
        x1={4862193 - 455928 + 443228}
        y1={5599428 - 4941573}
        x2={4862193 - 455928}
        y2={5599428 - 4941573 + 708030}
        stroke="#ED1B34"
        strokeWidth={32000}
        markerEnd="url(#luxRedArrowHead)"
      />
    </svg>
  );
};

/**
 * Slide 136: Lux Level Testing Part 5 Table (2 rows: items 19 & 20) + East Atrium Photographic Evidence
 * - 2 rows matching previous slide row height (205px)
 * - East atrium photo matching 17.96 cm x 13.47 cm (4:3 ratio) with red circles & arrows overlay
 * - Prominent, larger plain text caption
 */
export const SlideMEPLuxTestingPart5Photos: React.FC<SlideMEPLuxBaseProps> = ({
  sectionNumber = '04',
  data = emptyMEPElectricalSection,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lux = d.luxLevelTesting;
  const allItems = lux?.items || [];
  // Items 19 and 20
  const part5Items = allItems.slice(18, 20);
  if (part5Items.length === 0 && !lux?.eastAtriumPhotoUrl) return null;

  const eastPhoto = lux?.eastAtriumPhotoUrl || '';
  const eastCaption = lux?.eastAtriumCaption || '';
  const showAnnotations = lux?.showEastAtriumAnnotations !== false;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Lux Level Testing (Part 5 & Photographic Evidence)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start space-y-3.5">
        {/* Top: 2 items table (rows 19 & 20) with height matching previous slide rows (205px) */}
        <div className="flex-none">
          <LuxScheduleTable items={part5Items} rowHeight={205} />
        </div>

        {/* Bottom: East Atrium Photo (Exact 17.96 cm x 13.47 cm / 4:3 ratio: max-w-[730px] h-[525px]) */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-start pt-1">
          <div className="w-full max-w-[730px] h-[525px] border border-slate-300 rounded overflow-hidden bg-white shadow-2xs relative flex items-center justify-center">
            <img
              src={eastPhoto}
              alt={eastCaption}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
              }}
            />
            {showAnnotations && (
              <ImageAnnotationsOverlay
                annotations={
                  lux?.eastAtriumAnnotations && lux.eastAtriumAnnotations.length > 0
                    ? lux.eastAtriumAnnotations
                    : defaultEastAtriumAnnotations
                }
              />
            )}
          </div>
          {/* Normal plain text caption with increased font size */}
          <p className="mt-2.5 text-center text-slate-900 font-semibold text-[16px] sm:text-[17px] tracking-wide leading-snug">
            {eastCaption}
          </p>
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slide 137: Photographic Evidence 1 (West Atrium + Front of Mall)
 * - Clean photos with normal, larger centered captions (no colored banner box)
 */
export const SlideMEPLuxTestingPhotoEvidence1: React.FC<SlideMEPLuxBaseProps> = ({
  sectionNumber = '04',
  data = emptyMEPElectricalSection,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lux = d.luxLevelTesting;
  if (!lux?.slide137TopPhotoUrl && !lux?.slide137BottomPhotoUrl) return null;

  const topPhoto = lux.slide137TopPhotoUrl || '';
  const topCaption = lux.slide137TopCaption || '';

  const bottomPhoto = lux.slide137BottomPhotoUrl || '';
  const bottomCaption = lux.slide137BottomCaption || '';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Lux Level Testing (Photographic Evidence - Atrium & Facade)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between gap-3">
        {/* Top Photo Card (West Atrium) */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-start">
          <div className="w-full flex-1 min-h-0 border border-slate-300 rounded overflow-hidden bg-slate-900/5 shadow-2xs relative">
            <img
              src={topPhoto}
              alt={topCaption}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
              }}
            />
            {lux.slide137TopAnnotations && lux.slide137TopAnnotations.length > 0 && (
              <ImageAnnotationsOverlay annotations={lux.slide137TopAnnotations} />
            )}
          </div>
          <p className="mt-2.5 text-center text-slate-900 font-semibold text-[16px] sm:text-[17px] tracking-wide leading-snug">
            {topCaption}
          </p>
        </div>

        {/* Bottom Photo Card (Front of Mall) */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-start">
          <div className="w-full flex-1 min-h-0 border border-slate-300 rounded overflow-hidden bg-slate-900/5 shadow-2xs relative">
            <img
              src={bottomPhoto}
              alt={bottomCaption}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
              }}
            />
            {lux.slide137BottomAnnotations && lux.slide137BottomAnnotations.length > 0 && (
              <ImageAnnotationsOverlay annotations={lux.slide137BottomAnnotations} />
            )}
          </div>
          <p className="mt-2.5 text-center text-slate-900 font-semibold text-[15.5px] sm:text-[16.5px] tracking-wide leading-snug">
            {bottomCaption}
          </p>
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slide 138: Photographic Evidence 2 (Entrance Staircase + External Pole Lights)
 * - Clean photos with normal, larger centered captions (no colored banner box)
 */
export const SlideMEPLuxTestingPhotoEvidence2: React.FC<SlideMEPLuxBaseProps> = ({
  sectionNumber = '04',
  data = emptyMEPElectricalSection,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lux = d.luxLevelTesting;
  if (!lux?.slide138TopPhotoUrl && !lux?.slide138BottomLeftPhotoUrl && !lux?.slide138BottomRightPhotoUrl) return null;

  const topPhoto = lux.slide138TopPhotoUrl || '';
  const topCaption = lux.slide138TopCaption || '';

  const bLeftPhoto = lux.slide138BottomLeftPhotoUrl || '';
  const bRightPhoto = lux.slide138BottomRightPhotoUrl || '';
  const bottomCaption = lux.slide138BottomCaption || '';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Lux Level Testing (Photographic Evidence - Staircases & External Lights)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between gap-3">
        {/* Top Photo Card: Staircases */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-start">
          <div className="w-full flex-1 min-h-0 border border-slate-300 rounded overflow-hidden bg-slate-900/5 shadow-2xs relative">
            <img
              src={topPhoto}
              alt={topCaption}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
              }}
            />
            {lux.slide138TopAnnotations && lux.slide138TopAnnotations.length > 0 && (
              <ImageAnnotationsOverlay annotations={lux.slide138TopAnnotations} />
            )}
          </div>
          <p className="mt-2.5 text-center text-slate-900 font-semibold text-[16px] sm:text-[17px] tracking-wide leading-snug">
            {topCaption}
          </p>
        </div>

        {/* Bottom Dual-Photo Card: 2 Pole Light photos side-by-side with shared normal caption */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-start">
          <div className="w-full flex-1 min-h-0 grid grid-cols-2 gap-2 p-1.5 border border-slate-300 rounded bg-slate-100 shadow-2xs">
            <div className="w-full h-full overflow-hidden rounded-xs border border-slate-200 bg-white">
              <img
                src={bLeftPhoto}
                alt="Pole lights external area left"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                }}
              />
            </div>
            <div className="w-full h-full overflow-hidden rounded-xs border border-slate-200 bg-white">
              <img
                src={bRightPhoto}
                alt="Pole lights external area right"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                }}
              />
            </div>
          </div>
          <p className="mt-2.5 text-center text-slate-900 font-semibold text-[16px] sm:text-[17px] tracking-wide leading-snug">
            {bottomCaption}
          </p>
        </div>
      </div>
    </SlideShell>
  );
};
