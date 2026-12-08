import React from 'react';
import { SlideShell } from './SlideShell';
import { ArchEntranceObservationPage, PropertyBuilding } from '@/lib/types';

interface FloorLevelScheduleItem {
  id?: string;
  slNo?: number;
  floorLevel: string;
  floorNomenclature: string;
}

interface SlideArchEntranceObservationProps {
  sectionNumber?: string;
  entryPage: ArchEntranceObservationPage;
  property?: PropertyBuilding;
  pageNumber?: number;
  totalPages?: number;
}

const DEFAULT_FLOOR_SCHEDULE: FloorLevelScheduleItem[] = [
  { id: 'fls-1', slNo: 1, floorLevel: 'Lvl (-6450 / -6300 )', floorNomenclature: 'Lower Basement Level' },
  { id: 'fls-2', slNo: 2, floorLevel: 'Lvl (-4300 )', floorNomenclature: 'Basement Level' },
  { id: 'fls-3', slNo: 3, floorLevel: 'Lvl (-300 )', floorNomenclature: 'Ground Level' },
  { id: 'fls-4', slNo: 4, floorLevel: 'Lvl (+3700 )', floorNomenclature: 'First Floor Level' },
  { id: 'fls-5', slNo: 5, floorLevel: 'Lvl (+7700 )', floorNomenclature: 'Second Floor Level' },
  { id: 'fls-6', slNo: 6, floorLevel: 'Lvl (+11700 )', floorNomenclature: 'Terrace Level' },
  { id: 'fls-7', slNo: 7, floorLevel: 'Lvl (+14165 )', floorNomenclature: 'Projection Room Level' },
  { id: 'fls-8', slNo: 8, floorLevel: 'Lvl (+17165 )', floorNomenclature: 'Office Level' },
  { id: 'fls-9', slNo: 9, floorLevel: 'Lvl (+20490 )', floorNomenclature: 'Office Terrace Level' },
];

export const SlideArchEntranceObservation: React.FC<SlideArchEntranceObservationProps> = ({
  sectionNumber = '03',
  entryPage,
  property,
  pageNumber,
  totalPages,
}) => {
  const floorSchedule: FloorLevelScheduleItem[] =
    property?.floorLevelSchedule && property.floorLevelSchedule.length > 0
      ? property.floorLevelSchedule
      : DEFAULT_FLOOR_SCHEDULE;

  const pos = entryPage.calloutPosition || 'top';
  const label = entryPage.calloutLabel || '';
  const showCompass = entryPage.showCompass !== false;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="ARCHITECTURE & STRUCTURE"
      slideSubtitle={entryPage.heading || 'GENERAL OBSERVATIONS: Mall Building'}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-2.5">
        {/* Top Section Heading + Full-Width Entrance Photograph + Grey Caption Bar */}
        <div className="space-y-1.5">
          <h3 className="font-heading text-[16.5px] font-bold text-[#43637D] tracking-tight uppercase">
            {entryPage.heading || 'GENERAL OBSERVATIONS: Mall Building'}
          </h3>

          <div className="w-full border border-slate-300 shadow-2xs overflow-hidden bg-white">
            <div className="w-full h-[355px] bg-slate-100 overflow-hidden relative">
              {entryPage.photoUrl ? (
                <img
                  src={entryPage.photoUrl}
                  alt={entryPage.captionBoldPrefix || entryPage.heading}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs italic">
                  No entrance photograph uploaded. Upload in Input Form Wizard (Step 6 — Drawings & Images).
                </div>
              )}
            </div>

            {/* Grey Description Strip matching Reference Slides 29, 30, 31 */}
            <div className="bg-[#d9d9d9] px-4 py-2 text-[14px] leading-relaxed text-slate-900 border-t border-slate-300">
              {entryPage.captionBoldPrefix && (
                <span className="font-extrabold text-slate-950 mr-1.5">
                  {entryPage.captionBoldPrefix}
                </span>
              )}
              <span className="font-medium text-slate-900">{entryPage.captionText}</span>
            </div>
          </div>
        </div>

        {/* Bottom 2-Column Area: Left = Architectural Floor Key Plan + Compass + Callout Arrow | Right = Floor Level Schedule Table */}
        <div className="grid grid-cols-12 gap-2 items-center flex-1 pt-1">
          {/* Left Column: Fixed Coordinate Stage (315x338) matching Reference PPTX Slides 29, 30, 31 */}
          <div className="col-span-6 flex items-center justify-start">
            <div className="relative w-[315px] h-[338px] select-none">
              {/* Architectural Floor Plan Drawing Image */}
              <div
                className="absolute left-[4px] flex items-center justify-center"
                style={{
                  top: pos === 'top' ? '48px' : '20px',
                  width: '205px',
                  height: pos === 'top' ? '282px' : '305px',
                }}
              >
                {entryPage.drawingUrl ? (
                  <img
                    src={entryPage.drawingUrl}
                    alt="Architectural Key Floor Plan"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full border border-dashed border-slate-300 rounded flex items-center justify-center text-xs text-slate-400 italic text-center p-4">
                    Upload Key Floor Plan Drawing in Input Form Wizard (Step 6 — Drawings & Images)
                  </div>
                )}
              </div>

              {/* North Compass Symbol ("N" + Circle with North Line) at x=210px */}
              {showCompass && (
                <div
                  className="absolute left-[210px] flex flex-col items-center pointer-events-none"
                  style={{ top: pos === 'top' ? '44px' : '16px' }}
                >
                  <span className="text-[14px] font-extrabold text-slate-950 leading-none mb-0.5">
                    N
                  </span>
                  <div className="w-8 h-8 rounded-full border-[1.8px] border-slate-900 flex items-start justify-center bg-white/95">
                    <div className="w-[3px] h-4 bg-slate-950" />
                  </div>
                </div>
              )}

              {/* Top Callout ("Front Entrance" — Reference Slide 29) */}
              {pos === 'top' && label && (
                <div className="absolute left-[48px] top-[0px] flex flex-col items-center z-10">
                  <span className="text-[14.5px] font-bold text-slate-950 tracking-tight leading-none whitespace-nowrap">
                    {label}
                  </span>
                  <svg
                    width="48"
                    height="30"
                    viewBox="0 0 54 32"
                    className="mt-0.5 overflow-visible"
                  >
                    <path
                      d="M16 2 L32 8 L28 16 L40 20 L22 28 L6 12 L14 14 Z"
                      fill="#e11d48"
                    />
                  </svg>
                </div>
              )}

              {/* Bottom-Right Callout ("Side Entrance" — Reference Slide 30) */}
              {pos === 'bottom-right' && label && (
                <div className="absolute left-[190px] bottom-[10px] flex items-end gap-1 z-10">
                  <svg width="34" height="42" viewBox="0 0 36 44" className="shrink-0">
                    <path
                      d="M24 4 L18 16 L8 12 L6 38 L22 24 L14 20 L28 8 Z"
                      fill="#e11d48"
                    />
                  </svg>
                  <span className="text-[14.5px] font-bold text-slate-950 leading-[1.15] w-[76px] pb-1">
                    {label}
                  </span>
                </div>
              )}

              {/* Right Callout ("Service Entrance" — Reference Slide 31) */}
              {pos === 'right' && label && (
                <div className="absolute left-[232px] top-[14px] flex flex-col items-start z-10">
                  <span className="text-[14.5px] font-bold text-slate-950 leading-[1.15] w-[82px] pl-3">
                    {label}
                  </span>
                  <svg width="36" height="42" viewBox="0 0 38 46" className="mt-1">
                    <path
                      d="M26 4 L20 16 L10 12 L6 38 L22 24 L14 20 L30 8 Z"
                      fill="#e11d48"
                    />
                  </svg>
                </div>
              )}

              {/* Left Callout (Optional Custom Position) */}
              {pos === 'left' && label && (
                <div className="absolute left-0 top-[38%] flex flex-col items-start z-10 bg-white/90 px-1 rounded">
                  <span className="text-[14px] font-bold text-slate-950 leading-tight">
                    {label}
                  </span>
                  <svg width="32" height="32" viewBox="0 0 36 36">
                    <path d="M2 14 L18 14 L18 4 L34 18 L18 32 L18 22 L2 22 Z" fill="#e11d48" />
                  </svg>
                </div>
              )}

              {/* Bottom Callout (Optional Custom Position) */}
              {pos === 'bottom' && label && (
                <div className="absolute bottom-0 left-[55px] flex items-center gap-1.5 z-10 bg-white/90 px-1 rounded">
                  <svg width="28" height="24" viewBox="0 0 32 28">
                    <path d="M16 2 L28 16 L20 16 L20 26 L12 26 L12 16 L4 16 Z" fill="#e11d48" />
                  </svg>
                  <span className="text-[14px] font-bold text-slate-950 leading-tight">
                    {label}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sl. No. | Floor Level | Floor Nomenclature Schedule Table */}
          <div className="col-span-6 flex flex-col justify-center">
            <div className="border border-slate-300 bg-white overflow-hidden shadow-2xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className="text-white text-[13.8px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: '#43637d' }}
                  >
                    <th className="py-2.5 px-2 w-[52px] text-center border border-slate-300">
                      Sl. No.
                    </th>
                    <th className="py-2.5 px-2.5 w-[44%] text-center border border-slate-300">
                      Floor Level
                    </th>
                    <th className="py-2.5 px-2.5 text-center border border-slate-300">
                      Floor Nomenclature
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[13.8px] text-slate-800">
                  {floorSchedule.map((row, idx) => (
                    <tr
                      key={row.id || idx}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                    >
                      <td className="py-2 px-2 text-center font-bold border border-slate-300">
                        {row.slNo ?? idx + 1}
                      </td>
                      <td className="py-2 px-2.5 font-medium text-slate-800 border border-slate-300">
                        {row.floorLevel}
                      </td>
                      <td className="py-2 px-2.5 font-medium text-slate-800 border border-slate-300">
                        {row.floorNomenclature}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
