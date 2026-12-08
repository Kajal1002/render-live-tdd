'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import {
  MepVerticalTransportationData,
  MepEscalatorUnit,
  MepLiftUnit,
  MepVTPhotoEvidenceItem,
  MepVTChecklistItem,
} from '@/lib/types';


// ============================================================================
// 1. SLIDE 146: VERTICAL TRANSPORTATION INTRO & OVERVIEW
// ============================================================================
export interface SlideMEPVTIntroProps {
  data?: MepVerticalTransportationData;
  pageNumber?: number;
  totalPages?: number;
  sectionNumber?: string;
}

export const SlideMEPVTIntro: React.FC<SlideMEPVTIntroProps> = ({
  data,
  pageNumber,
  totalPages,
  sectionNumber = '04',
}) => {
  const photos = data?.introPhotos || [];
  const meetingPhoto = photos[0]?.imageUrl || '/reference-assets/vt/slide_146_img_1.jpg';
  const escalatorGraphic = photos[1]?.imageUrl || '/reference-assets/vt/slide_146_img_2.png';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Vertical Transportation: Lifts and Escalators Overview & Compliance"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden justify-between text-slate-800">
        {/* 1. TOP HERO BANNER (Matching Reference Image 2: Photo on top-right, dark slate block on left) */}
        <div className="relative w-full h-[195px] rounded-lg overflow-hidden border border-slate-300 shadow-2xs shrink-0 bg-slate-100 flex items-stretch mb-3">
          {/* Background Meeting Photo across top & right */}
          <img
            src={meetingPhoto}
            alt="Vertical Transportation"
            className="absolute inset-0 w-full h-full object-cover object-[center_18%]"
          />

          {/* Left Solid Dark Slate Rectangle Block */}
          <div className="relative z-10 w-[54%] max-w-[430px] bg-[#43637D] text-white flex flex-col justify-center px-8 py-4 shadow-md">
            <h2 className="font-heading text-[30px] font-normal tracking-wide text-white leading-tight">
              {data?.introTitle || 'Vertical Transportation'}
            </h2>
          </div>
        </div>

        {/* 2. MAIN BODY CONTENT */}
        <div className="flex-1 flex flex-col justify-between min-h-0 text-[14px] leading-[1.65] text-slate-800 py-1 space-y-3">
          {data?.introParagraphs && data.introParagraphs.length > 0 ? (
            <div className="space-y-3">
              {data.introParagraphs.map((para, pIdx) => (
                <p key={pIdx} className="text-slate-800 whitespace-pre-line font-medium leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Vertical transportation systems include all passenger lifts, service elevators, and escalators within the facility. This section reviews design basis, safety devices, statutory compliance, maintenance status, and walkthrough observations.
              </p>

              {(data?.escalators || []).length > 0 && (
                <div className="space-y-1">
                  <h4 className="text-[14.5px] font-bold text-slate-900">
                    Escalators Summary:
                  </h4>
                  <p>
                    The property has total {data?.escalators?.length} Nos. escalators at the following locations:
                  </p>
                  <div className="pl-6 space-y-0.5 text-slate-900 font-medium">
                    {data?.escalators?.map((esc, eIdx) => (
                      <p key={esc.id || eIdx}>• {esc.unitName}: {esc.location}</p>
                    ))}
                  </div>
                </div>
              )}

              {(data?.lifts || []).length > 0 && (
                <div className="space-y-1">
                  <h4 className="text-[14.5px] font-bold text-slate-900">
                    Lifts &amp; Elevators Summary:
                  </h4>
                  <p>
                    The property has total {data?.lifts?.length} Nos. elevators / lifts installed:
                  </p>
                  <div className="pl-6 space-y-0.5 text-slate-900 font-medium">
                    {data?.lifts?.map((lift, lIdx) => (
                      <p key={lift.id || lIdx}>• {lift.equipmentId}: {lift.type} — {lift.location} ({lift.capacity})</p>
                    ))}
                  </div>
                </div>
              )}

              {(!data?.escalators || data.escalators.length === 0) && (!data?.lifts || data.lifts.length === 0) && (
                <p className="italic text-slate-500">
                  No escalators or lifts inventory configured yet. Add units in the Report Inputs wizard under Vertical Transportation.
                </p>
              )}
            </div>
          )}

          {meetingPhoto && escalatorGraphic && (
            <div className="flex items-center justify-between gap-6 my-1">
              <p className="italic text-slate-600 font-medium pt-1">
                A detailed description of the installations with functional checks and walkthrough observations is provided in the following slides:
              </p>
              {escalatorGraphic && (
                <div
                  className="shrink-0 flex items-center justify-center"
                  style={{ width: '5.73cm', height: '4.5cm' }}
                >
                  <img
                    src={escalatorGraphic}
                    alt="Vertical Transportation Graphic"
                    style={{ width: '5.73cm', height: '4.5cm' }}
                    className="object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SlideShell>
  );
};

// ============================================================================
// 2. SLIDES 147–158: ESCALATOR CHECKLIST (PART 1 & PART 2)
// ============================================================================
export interface SlideMEPEscalatorChecklistProps {
  escalator: MepEscalatorUnit;
  part: 1 | 2;
  escalatorIndex: number;
  totalEscalators?: number;
  pageNumber?: number;
  totalPages?: number;
  sectionNumber?: string;
}

export const SlideMEPEscalatorChecklist: React.FC<SlideMEPEscalatorChecklistProps> = ({
  escalator,
  part,
  escalatorIndex,
  totalEscalators = 6,
  pageNumber,
  totalPages,
  sectionNumber = '04',
}) => {
  const items = part === 1 ? escalator.checklistPart1 : escalator.checklistPart2;

  const subtitle =
    part === 1
      ? `${escalator.unitName}: Technical Specifications & Functional Checklist`
      : `${escalator.unitName}: Functional Safeties Checklist & Site Observations`;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={subtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden justify-start">
        {/* Escalator Checklist Table (Matching Image 1: compact single page with zero scrolling) */}
        <div className="border border-slate-300 bg-white shadow-xs">
          <table className="w-full text-left border-collapse table-fixed">
            <thead className="bg-[#43637D] text-white uppercase font-bold tracking-wider">
              <tr>
                <th className="py-1 px-2 w-[55px] text-center border-r border-[#345066] text-[14px]">
                  Sl. No.
                </th>
                <th className="py-1 px-2.5 w-[48%] border-r border-[#345066] text-[14px]">
                  Check
                </th>
                <th className="py-1 px-2.5 w-[23%] border-r border-[#345066] text-[14px]">
                  Status
                </th>
                <th className="py-1 px-2.5 w-[23%] text-[14px]">
                  Remark
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((row, idx) => {
                const isHeader = !row.check && row.srNo && !row.status;
                if (isHeader) {
                  return (
                    <tr key={idx} className="bg-slate-50 font-bold text-slate-900">
                      <td
                        colSpan={4}
                        className="py-[1.5px] px-2.5 text-[14px] font-bold text-slate-900 border border-slate-300"
                      >
                        {row.srNo}
                      </td>
                    </tr>
                  );
                }
                return (
                  <tr
                    key={idx}
                    className="bg-white hover:bg-slate-50/60"
                  >
                    <td className="py-[1px] px-2 text-center font-bold text-slate-700 border border-slate-300 text-[14px] leading-tight">
                      {row.srNo}
                    </td>
                    <td className="py-[1px] px-2.5 font-medium text-slate-800 border border-slate-300 text-[14px] leading-tight break-words">
                      {row.check}
                    </td>
                    <td className="py-[1px] px-2.5 font-normal text-slate-900 border border-slate-300 text-[14px] leading-tight break-words">
                      {row.status}
                    </td>
                    <td className="py-[1px] px-2.5 text-slate-700 border border-slate-300 text-[14px] leading-tight break-words">
                      {row.remark || ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Part 2: Observations List below table (Matching Image 4) */}
        {part === 2 && escalator.observations && escalator.observations.length > 0 && (
          <div className="mt-3 px-1">
            <h4 className="text-[14px] font-bold text-[#43637D] mb-1">
              Observation:
            </h4>
            <ul className="text-[14px] text-slate-800 space-y-0.5 pl-0 list-none font-normal">
              {escalator.observations.map((obs, oIdx) => (
                <li key={oIdx} className="flex items-start gap-2 leading-snug">
                  <span className="text-slate-800 select-none">•</span>
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SlideShell>
  );
};

// ============================================================================
// 3. SLIDES 159–160: ESCALATOR PHOTOGRAPHIC EVIDENCE (2 SLIDES X 6 PHOTOS)
// ============================================================================
export interface SlideMEPEscalatorPhotosProps {
  photos: MepVTPhotoEvidenceItem[];
  part: 1 | 2;
  pageNumber?: number;
  totalPages?: number;
  sectionNumber?: string;
}

export const SlideMEPEscalatorPhotos: React.FC<SlideMEPEscalatorPhotosProps> = ({
  photos,
  part,
  pageNumber,
  totalPages,
  sectionNumber = '04',
}) => {
  const subtitle =
    part === 1
      ? 'Escalators: Photographic Evidence of Safety Devices & Deficiencies'
      : 'Escalators: Photographic Evidence of Operations & AMC Compliance';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={subtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden justify-start">
        {/* Header Bar: Clean header without '(Part X of 2)' and without '(6 Key...)' */}
        <div className="flex items-center gap-2.5 mb-3 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
          <h3 className="font-heading text-[16px] font-black text-[#43637D] tracking-tight uppercase">
            Escalators — Photographic Evidence
          </h3>
        </div>

        {/* 6-Photo Grid (2 cols x 3 rows matching Reference Images 2 & 3: 7.62cm x 7.62cm, plain captions underneath) */}
        <div className="grid grid-cols-2 justify-items-center gap-x-8 gap-y-3 shrink-0">
          {photos.slice(0, 6).map((item, idx) => (
            <div
              key={item.id || idx}
              className="flex flex-col items-center"
              style={{ width: '7.62cm' }}
            >
              <div
                className="overflow-hidden bg-slate-100 flex items-center justify-center shrink-0"
                style={{ width: '7.62cm', height: '7.62cm' }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.caption}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <p className="mt-1.5 text-[14px] font-medium text-slate-800 text-center leading-snug">
                {item.caption}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};

// ============================================================================
// 4. SLIDES 161–175: LIFT CHECKLIST & SPECS (PARTS 1, 2 & 3)
// ============================================================================
export interface SlideMEPLiftChecklistProps {
  lift: MepLiftUnit;
  part: 1 | 2;
  liftIndex: number;
  totalLifts?: number;
  pageNumber?: number;
  totalPages?: number;
  sectionNumber?: string;
}

export const SlideMEPLiftChecklist: React.FC<SlideMEPLiftChecklistProps> = ({
  lift,
  part,
  liftIndex,
  totalLifts = 5,
  pageNumber,
  totalPages,
  sectionNumber = '04',
}) => {
  const items = (part === 1 ? lift.checklistPart1 : lift.checklistPart2) || [];

  const subtitle =
    part === 1
      ? `${lift.equipmentId}: Specifications & Inspection Checklist`
      : `${lift.equipmentId}: Hoistway & Machine Room Functional Checklist`;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={subtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden justify-start">
        {/* Intro text on starting lift slide (Lift #1 Part 1 matching Reference Image 1) */}
        {liftIndex === 0 && part === 1 && (
          <div className="mb-2 shrink-0 text-slate-800">
            <p className="font-bold text-[#43637D] text-[14px] mb-0.5">Lift:</p>
            <p className="text-[14px] leading-snug text-slate-800">
              There are total 6 Nos lifts provided of Kone (3 Capsules Lifts for customers and 3 Service lifts for back of house services. 5 Lifts are found operational out of total 6. 1 Service lift is in breakdown since long.
            </p>
          </div>
        )}

        {/* Part 1: Specifications 2-column Table at Top (Matching Reference Image 1) */}
        {part === 1 && (
          <div className="border border-slate-300 bg-white shadow-xs mb-2 shrink-0">
            <table className="w-full border-collapse table-fixed text-[14px]">
              <tbody>
                <tr className="border-b border-slate-300">
                  <td className="w-1/2 py-1 px-3 border-r border-slate-300">
                    <span className="font-semibold text-slate-900">Equipment ID : </span>
                    <span className="text-slate-800">{lift.equipmentId}</span>
                  </td>
                  <td className="w-1/2 py-1 px-3">
                    <span className="font-semibold text-slate-900">Capacity : </span>
                    <span className="text-slate-800">{lift.capacity}</span>
                  </td>
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="w-1/2 py-1 px-3 border-r border-slate-300">
                    <span className="font-semibold text-slate-900">Location : </span>
                    <span className="text-slate-800">{lift.location}</span>
                  </td>
                  <td className="w-1/2 py-1 px-3">
                    <span className="font-semibold text-slate-900">Status : </span>
                    <span className="text-slate-800">{lift.status}</span>
                  </td>
                </tr>
                <tr>
                  <td className="w-1/2 py-1 px-3 border-r border-slate-300">
                    <span className="font-semibold text-slate-900">Type : </span>
                    <span className="text-slate-800">
                      {lift.typeAndLevels || `${lift.type || 'Passenger'} / Level : ${lift.level || 'LG to 2nd Floor'}`}
                    </span>
                  </td>
                  <td className="w-1/2 py-1 px-3">
                    <span className="font-semibold text-slate-900">Installation Year : </span>
                    <span className="text-slate-800">{lift.installationYear}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Checklist Table (Matching Reference Images 1 & 5: Zero scrolling, 14px font size) */}
        <div className="border border-slate-300 bg-white shadow-xs">
          <table className="w-full text-left border-collapse table-fixed">
            <thead className="bg-[#43637D] text-white uppercase font-bold tracking-wider">
              <tr>
                <th className="py-1 px-2 w-[55px] text-center border-r border-[#345066] text-[14px]">
                  Sl. No.
                </th>
                <th className="py-1 px-2.5 w-[48%] border-r border-[#345066] text-[14px]">
                  Check
                </th>
                <th className="py-1 px-2.5 w-[23%] border-r border-[#345066] text-[14px]">
                  Status
                </th>
                <th className="py-1 px-2.5 w-[23%] text-[14px]">
                  Remark
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((row, idx) => {
                const isHeader = !row.check && row.srNo && !row.status;
                if (isHeader) {
                  return (
                    <tr key={idx} className="bg-slate-100 font-bold text-slate-900">
                      <td
                        colSpan={4}
                        className="py-[1.5px] px-2.5 text-[14px] font-bold text-slate-900 border border-slate-300"
                      >
                        {row.srNo}
                      </td>
                    </tr>
                  );
                }
                return (
                  <tr
                    key={idx}
                    className="bg-white hover:bg-slate-50/60"
                  >
                    <td className="py-[1px] px-2 text-center font-bold text-slate-700 border border-slate-300 text-[14px] leading-tight">
                      {row.srNo}
                    </td>
                    <td className="py-[1px] px-2.5 font-medium text-slate-800 border border-slate-300 text-[14px] leading-tight break-words">
                      {row.check}
                    </td>
                    <td className="py-[1px] px-2.5 font-normal text-slate-900 border border-slate-300 text-[14px] leading-tight break-words">
                      {row.status}
                    </td>
                    <td className="py-[1px] px-2.5 text-slate-700 border border-slate-300 text-[14px] leading-tight break-words">
                      {row.remark || ''}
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

// ============================================================================
// 5. SLIDES 163, 166, 169, 172, 175: LIFT MACHINE ROOM PHOTOS & OBSERVATIONS
// ============================================================================
export interface SlideMEPLiftPhotosProps {
  lift: MepLiftUnit;
  liftIndex: number;
  totalLifts?: number;
  pageNumber?: number;
  totalPages?: number;
  sectionNumber?: string;
}

export const SlideMEPLiftPhotos: React.FC<SlideMEPLiftPhotosProps> = ({
  lift,
  liftIndex,
  totalLifts = 5,
  pageNumber,
  totalPages,
  sectionNumber = '04',
}) => {
  const photos = lift.photos || [];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={`${lift.equipmentId}: Machine Room Audit Observations & Component Photos`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden justify-start">
        {/* Top: Observations List matching Reference Image 3 (Clean list, no yellow box) */}
        <div className="mb-2 shrink-0">
          <h4 className="text-[14px] font-bold text-[#43637D] mb-1">
            Observations:
          </h4>
          <ul className="text-[14px] text-slate-800 space-y-0.5 list-none pl-0 font-normal">
            {lift.observations && lift.observations.length > 0 ? (
              lift.observations.map((obs, oIdx) => (
                <li key={oIdx} className="flex items-start gap-1.5 leading-snug">
                  <span className="text-slate-800 select-none">•</span>
                  <span>{obs}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-500 italic">No defects recorded for this lift unit.</li>
            )}
          </ul>
        </div>

        {/* Bottom: 6 Component Photos (3 cols x 2 rows, exact 5.84cm x 7.62cm dimensions from Image 3, plain captions below) */}
        <div className="grid grid-cols-3 justify-items-center gap-x-6 gap-y-2.5 shrink-0">
          {photos.slice(0, 6).map((item, idx) => (
            <div
              key={item.id || idx}
              className="flex flex-col items-center"
              style={{ width: '5.84cm' }}
            >
              <div
                className="overflow-hidden bg-slate-100 flex items-center justify-center shrink-0"
                style={{ width: '5.84cm', height: '7.62cm' }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.caption}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <p className="mt-1 text-[14px] font-medium text-slate-800 text-center leading-tight">
                {item.caption}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};

// ============================================================================
// 6. SLIDE 176: LIFT #6 BREAKDOWN & STATUTORY AUDITOR NOTE
// ============================================================================
export interface SlideMEPLiftBreakdownProps {
  breakdownLift?: MepLiftUnit;
  auditorNote?: string;
  pageNumber?: number;
  totalPages?: number;
  sectionNumber?: string;
}

export const SlideMEPLiftBreakdown: React.FC<SlideMEPLiftBreakdownProps> = ({
  breakdownLift,
  auditorNote,
  pageNumber,
  totalPages,
  sectionNumber = '04',
}) => {
  const lift = breakdownLift || {
    id: 'lift-breakdown',
    equipmentId: 'Breakdown Lift',
    location: '—',
    type: '—',
    level: '—',
    typeAndLevels: '—',
    status: 'Non-Operational',
    capacity: '—',
    installationYear: '—',
    observations: [],
    checklistPart1: [],
    checklistPart2: [],
    photos: [],
  };

  const defaultNote = auditorNote || '';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Non-Operational Lift Audit & Statutory Inspection Summary"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden justify-start">
        {/* 1. Specifications Table (2 Columns x 4 Rows) */}
        <div className="border border-slate-300 bg-white shadow-xs shrink-0 mb-6">
          <table className="w-full border-collapse table-fixed text-[14px]">
            <tbody>
              <tr className="border-b border-slate-300">
                <td className="w-1/2 py-2 px-3 border-r border-slate-300">
                  <span className="font-semibold text-slate-900">Equipment ID : </span>
                  <span className="text-slate-800">{lift.equipmentId || '—'}</span>
                </td>
                <td className="w-1/2 py-2 px-3">
                  <span className="font-semibold text-slate-900">Capacity : </span>
                  <span className="text-slate-800">{lift.capacity || '—'}</span>
                </td>
              </tr>
              <tr className="border-b border-slate-300">
                <td className="w-1/2 py-2 px-3 border-r border-slate-300">
                  <span className="font-semibold text-slate-900">Location : </span>
                  <span className="text-slate-800">{lift.location || '—'}</span>
                </td>
                <td className="w-1/2 py-2 px-3">
                  <span className="font-semibold text-slate-900">Status : </span>
                  <span className="text-slate-800">{lift.status || 'Non-Operational'}</span>
                </td>
              </tr>
              <tr className="border-b border-slate-300">
                <td className="w-1/2 py-2 px-3 border-r border-slate-300">
                  <span className="font-semibold text-slate-900">Type : </span>
                  <span className="text-slate-800">{lift.type || lift.typeAndLevels || '—'}</span>
                </td>
                <td className="w-1/2 py-2 px-3">
                  <span className="font-semibold text-slate-900">Installation Year : </span>
                  <span className="text-slate-800">{lift.installationYear || '—'}</span>
                </td>
              </tr>
              <tr>
                <td className="w-1/2 py-2 px-3 border-r border-slate-300">
                  <span className="font-semibold text-slate-900">Travelling levels : </span>
                  <span className="text-slate-800">{lift.level || lift.typeAndLevels || '—'}</span>
                </td>
                <td className="w-1/2 py-2 px-3">
                  <span className="font-semibold text-slate-900">Brand / Make : </span>
                  <span className="text-slate-800">{(lift as any).brand || (lift as any).vendor || (lift as any).make || '—'}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 2. Observations Section */}
        {lift.observations && lift.observations.length > 0 && (
          <div className="mb-6 shrink-0">
            <h4 className="text-[14px] font-bold text-[#43637D] mb-1">
              Observations:
            </h4>
            <p className="text-[14px] leading-relaxed text-slate-800">
              {lift.observations[0]}
            </p>
          </div>
        )}

        {/* 3. Statutory Inspection Note Section */}
        {defaultNote && (
          <div className="shrink-0">
            <p className="text-[14px] leading-relaxed text-slate-800">
              {defaultNote}
            </p>
          </div>
        )}
      </div>
    </SlideShell>
  );
};
