'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPCoolingTowersProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
  mode: 'ct_01' | 'checklist' | 'photos';
}

export const SlideMEPCoolingTowers: React.FC<SlideMEPCoolingTowersProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
  mode,
}) => {
  const d = data || emptyMEPElectricalSection;
  const dgAux = d.dgAuxiliaries;

  if (mode === 'ct_01') {
    const ct1 = dgAux?.coolingTower1Status || {
      tag: 'Cooling Tower / DG - 01',
      location: '—',
      status: '—',
      photo: '/reference-assets/mep/slide_92_img_1.jpg',
    };

    const introText = dgAux?.coolingTowersIntro || '';
    if (!dgAux?.coolingTower1Status && !dgAux?.coolingTowersIntro) return null;

    const hasPipelines = introText.includes('MS pipelines');
    const part1 = hasPipelines
      ? introText.slice(0, introText.indexOf('MS pipelines')).trim()
      : introText;
    const part2 = hasPipelines
      ? introText.slice(introText.indexOf('MS pipelines')).trim()
      : '';

    return (
      <SlideShell
        sectionNumber={sectionNumber}
        sectionTitle="MEP Services"
        slideSubtitle="Electrical Audit: Cooling Towers for DG Sets (Cooling Tower / DG - 01)"
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
          {/* Top Narrative: Line 1 in dark font, Line 2 in red font */}
          <div className="mb-3">
            <h2 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-tight mb-1.5">
              Cooling Towers of DG sets:
            </h2>
            <p className="text-[13px] sm:text-[13.5px] leading-relaxed text-slate-800 font-medium">
              {part1}
            </p>
            {part2 && (
              <p className="text-[13px] sm:text-[13.5px] leading-relaxed text-red-600 font-semibold mt-1">
                {part2}
              </p>
            )}
          </div>

          {/* 3-Row Summary Table matching reference image */}
          <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs mb-4">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold text-[13px] sm:text-[13.5px]">
                  <th className="py-2 px-3 border-r border-[#51738f] w-[10%] text-center">Sl. No.</th>
                  <th className="py-2 px-4 border-r border-[#51738f] w-[45%] text-left">Description</th>
                  <th className="py-2 px-4 w-[45%] text-left">Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[13px] sm:text-[13.5px]">
                <tr className="bg-white">
                  <td className="py-2.5 px-3 font-semibold text-center border-r border-slate-200">1</td>
                  <td className="py-2.5 px-4 font-semibold border-r border-slate-200 text-slate-900">Cooling Tower Tag No.</td>
                  <td className="py-2.5 px-4 font-bold text-[#1B365D]">{ct1.tag}</td>
                </tr>
                <tr className="bg-slate-50/70">
                  <td className="py-2.5 px-3 font-semibold text-center border-r border-slate-200">2</td>
                  <td className="py-2.5 px-4 font-semibold border-r border-slate-200 text-slate-900">Location</td>
                  <td className="py-2.5 px-4 text-slate-800">{ct1.location}</td>
                </tr>
                <tr className="bg-white">
                  <td className="py-2.5 px-3 font-semibold text-center border-r border-slate-200">3</td>
                  <td className="py-2.5 px-4 font-semibold border-r border-slate-200 text-slate-900">Status</td>
                  <td className="py-2.5 px-4 font-bold text-red-600">{ct1.status}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Large Photo (Height: 19.15 cm, Width: 14.36 cm, no caption below) */}
          <div className="w-full flex justify-center items-center flex-1">
            <div className="w-[585px] h-[780px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
              <img
                src={ct1.photo || '/reference-assets/mep/slide_92_img_1.jpg'}
                alt={ct1.tag}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </SlideShell>
    );
  }

  if (mode === 'checklist') {
    const rows = dgAux?.coolingTowersChecklist || [];
    if (rows.length === 0) return null;

    return (
      <SlideShell
        sectionNumber={sectionNumber}
        sectionTitle="MEP Services"
        slideSubtitle="Electrical Audit: Cooling Towers for DG Sets (Checklist CT/DG-02 to 05)"
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
          <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs">
            <table className="w-full border-collapse text-[12px] sm:text-[12.5px]">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold border-b border-[#344f65] text-left text-[12.5px] sm:text-[13px]">
                  <th className="py-3 px-2 border-r border-[#51738f] w-[5%] text-center">Sl. No.</th>
                  <th className="py-3 px-2.5 border-r border-[#51738f] w-[27%] text-left">Description</th>
                  <th colSpan={4} className="py-3 px-2 w-[68%] text-center font-bold tracking-wide">Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((row, idx) => {
                  const isTagRow = idx === 0;
                  const isSingleVal =
                    row.comments.length === 1 ||
                    !row.comments[1] ||
                    (row.comments[0] === row.comments[1] &&
                      row.comments[1] === row.comments[2] &&
                      row.comments[2] === row.comments[3] &&
                      row.comments[0].toLowerCase().includes('no specification'));

                  return (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-2.5 sm:py-3 px-2 font-semibold text-center border-r border-slate-200 text-slate-700">
                        {row.slNo}
                      </td>
                      <td className="py-2.5 sm:py-3 px-2.5 font-medium border-r border-slate-200 text-slate-900">
                        {row.description}
                      </td>
                      {isSingleVal ? (
                        <td colSpan={4} className="py-2.5 sm:py-3 px-2.5 text-center text-slate-700 italic">
                          {row.comments[0]}
                        </td>
                      ) : (
                        <>
                          <td
                            className={`py-2.5 sm:py-3 px-2 border-r border-slate-200 leading-snug ${
                              isTagRow ? 'text-center font-bold text-[#1B365D]' : row.comments[0]?.length > 25 ? 'text-left text-slate-800' : 'text-center text-slate-700'
                            }`}
                          >
                            {row.comments[0] || '—'}
                          </td>
                          <td
                            className={`py-2.5 sm:py-3 px-2 border-r border-slate-200 leading-snug ${
                              isTagRow ? 'text-center font-bold text-[#1B365D]' : row.comments[1]?.length > 25 ? 'text-left text-slate-800' : 'text-center text-slate-700'
                            }`}
                          >
                            {row.comments[1] || '—'}
                          </td>
                          <td
                            className={`py-2.5 sm:py-3 px-2 border-r border-slate-200 leading-snug ${
                              isTagRow ? 'text-center font-bold text-[#1B365D]' : row.comments[2]?.length > 25 ? 'text-left text-slate-800' : 'text-center text-slate-700'
                            }`}
                          >
                            {row.comments[2] || '—'}
                          </td>
                          <td
                            className={`py-2.5 sm:py-3 px-2 leading-snug ${
                              isTagRow ? 'text-center font-bold text-[#1B365D]' : row.comments[3]?.length > 25 ? 'text-left text-slate-800' : 'text-center text-slate-700'
                            }`}
                          >
                            {row.comments[3] || '—'}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </SlideShell>
    );
  }

  // mode === 'photos': heading and descriptions below images removed per user request
  const photos = dgAux?.coolingTowersPhotos || [];
  if (photos.length === 0) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Cooling Towers for DG Sets (Photographic Evidence)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-1">
          {photos.slice(0, 4).map((p, idx) => (
            <div key={p.id || idx} className="flex flex-col items-center">
              <div className="w-full h-[510px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={p.imageUrl || `/reference-assets/mep/slide_94_img_${idx + 1}.jpg`}
                  alt={p.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[13px] sm:text-[13.5px] font-bold text-[#1B365D] mt-2.5 text-center tracking-wide">
                {p.caption || `Cooling Tower / DG - 0${idx + 2}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};
