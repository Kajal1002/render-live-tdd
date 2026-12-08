'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepDGSetItem } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPDGSetsProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
  mode: 'dg_1' | 'dg_2_3' | 'dg_4_5';
}

function getDGRows(dg: MepDGSetItem): Array<[string, string]> {
  return [
    ['Equipment Tag No.', dg.tag || '—'],
    ['Make:', dg.engineMake || '—'],
    ['Model', dg.model || '—'],
    ['Engine No.', dg.engineNo || '—'],
    ['Capacity', dg.capacity || '—'],
    ['Max Load', dg.maxLoad || '—'],
    ['Alternator Enclosure', dg.alternatorEnclosure || '—'],
    ['Insulation Class', dg.insulationClass || '—'],
    ['Alternator Make', dg.alternatorMake || '—'],
    ['Location', dg.location || '—'],
    ['Year of Installation', dg.yearOfInstallation || '—'],
    ['Running Hours', dg.runningHours || '—'],
    ['Cumulative kWH', dg.cumulativeKwh || '—'],
    ['Bus Duct / Cable', dg.busDuctCable || '—'],
    ['Battery replacement date', dg.batteryReplacementDate || '—'],
    ['Last B Check done', dg.lastBCheckDone || '—'],
    ['Earthing', dg.earthing || '—'],
    ['Service records', dg.serviceRecords || '—'],
    ['Status', dg.status || '—'],
    ['Remark', dg.remark || '—'],
  ];
}

export const SlideMEPDGSets: React.FC<SlideMEPDGSetsProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
  mode,
}) => {
  const d = data || emptyMEPElectricalSection;
  const dgAux = d.dgAuxiliaries;
  const sets = dgAux?.dgSets || [];

  if (mode === 'dg_1') {
    const dg1 = sets[0];
    if (!dg1) return null;
    const rows = getDGRows(dg1);

    return (
      <SlideShell
        sectionNumber={sectionNumber}
        sectionTitle="MEP Services"
        slideSubtitle="Electrical Audit: Diesel Generators (DG No. 1 Specs & Directives)"
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800">
          {/* Top Section: Intro narrative, Capacity, GRAP Note, CAQM directive & Red Recommendation */}
          {(dgAux?.dgSetsIntro || dgAux?.dgCapacitySummary || dgAux?.dgGrapNote || dgAux?.dgCaqmDirective || dgAux?.dgRecommendation) && (
            <div className="flex-none space-y-2 border-b border-slate-200 pb-3 mb-3">
              <h2 className="text-[20px] sm:text-[21px] font-bold text-[#1B365D] tracking-tight">
                Diesel Generators:
              </h2>
              {dgAux?.dgSetsIntro && (
                <p className="text-[12.5px] sm:text-[13px] leading-[1.55] text-slate-700">
                  {dgAux.dgSetsIntro}
                </p>
              )}
              {dgAux?.dgCapacitySummary && (
                <div className="font-bold text-[13px] sm:text-[13.5px] text-[#1B365D]">
                  {dgAux.dgCapacitySummary}
                </div>
              )}
              {dgAux?.dgGrapNote && (
                <p className="text-[11px] sm:text-[11.5px] leading-[1.5] text-slate-600 italic">
                  {dgAux.dgGrapNote}
                </p>
              )}
              {dgAux?.dgCaqmDirective && (
                <p className="text-[11px] sm:text-[11.5px] leading-[1.5] text-slate-600">
                  {dgAux.dgCaqmDirective}
                </p>
              )}
              {dgAux?.dgRecommendation && (
                <p className="text-[12px] sm:text-[12.5px] leading-[1.5] font-bold text-red-600">
                  {dgAux.dgRecommendation}
                </p>
              )}
            </div>
          )}

          {/* Bottom Section: DG 1 Table & Photo */}
          <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 items-center">
            {/* Table */}
            <div className="col-span-7 border border-slate-300 rounded-md overflow-hidden bg-white shadow-2xs">
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-slate-200">
                  {rows.map(([label, val], idx) => {
                    if (idx === 0) {
                      return (
                        <tr key={idx} className="bg-[#43637d] text-white">
                          <td className="py-2 px-3.5 font-bold text-white border-r border-[#344f65] w-[38%] text-[12.5px] sm:text-[13px]">
                            {label}
                          </td>
                          <td className="py-2 px-3.5 font-bold text-white w-[62%] text-[12.5px] sm:text-[13px]">
                            {val}
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/75'}>
                        <td className="py-[6px] px-3.5 font-semibold text-slate-900 border-r border-slate-200 w-[38%] text-[11.5px] sm:text-[12px]">
                          {label}
                        </td>
                        <td className="py-[6px] px-3.5 text-slate-800 font-medium w-[62%] text-[11.5px] sm:text-[12px]">
                          {val}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Photo */}
            <div className="col-span-5 flex flex-col items-center justify-center">
              <div className="w-full h-[585px] rounded-md border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={dg1.imageUrl || '/reference-assets/mep/slide_86_img_1.jpg'}
                  alt={dg1.tag}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[13px] sm:text-[13.5px] font-bold text-[#1B365D] mt-2.5 text-center">
                {dg1.tag} ({dg1.capacity || '1500 kVA'} {dg1.engineMake || 'Cummins'})
              </span>
            </div>
          </div>
        </div>
      </SlideShell>
    );
  }

  // Double DG Layout: Slide 87 (DG 2 & 3) or Slide 88 (DG 4 & 5)
  const isDG23 = mode === 'dg_2_3';
  const firstDG = isDG23 ? sets[1] : sets[3];
  const secondDG = isDG23 ? sets[2] : sets[4];
  if (!firstDG && !secondDG) return null;
  const rows1 = firstDG ? getDGRows(firstDG) : (secondDG ? getDGRows(secondDG) : []);
  const rows2 = secondDG ? getDGRows(secondDG) : rows1;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={
        isDG23
          ? 'Electrical Audit: Diesel Generators (DG No. 2 & DG No. 3 Specs)'
          : 'Electrical Audit: Diesel Generators (DG No. 4 & DG No. 5 Specs)'
      }
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between py-1">
        {/* Top Half: First DG Set */}
        <div className="grid grid-cols-12 gap-4 items-center border-b border-slate-200 pb-2.5">
          <div className="col-span-7 border border-slate-300 rounded-md overflow-hidden bg-white shadow-2xs">
            <table className="w-full border-collapse">
              <tbody className="divide-y divide-slate-200">
                {rows1.map(([label, val], idx) => {
                  if (idx === 0) {
                    return (
                      <tr key={idx} className="bg-[#43637d] text-white">
                        <td className="py-1 px-3 font-bold text-white border-r border-[#344f65] w-[38%] text-[11px] sm:text-[11.5px]">
                          {label}
                        </td>
                        <td className="py-1 px-3 font-bold text-white w-[62%] text-[11px] sm:text-[11.5px]">
                          {val}
                        </td>
                      </tr>
                    );
                  }
                  return (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/75'}>
                      <td className="py-[1.8px] px-3 font-semibold text-slate-900 border-r border-slate-200 w-[38%] text-[10px] sm:text-[10.5px]">
                        {label}
                      </td>
                      <td className="py-[1.8px] px-3 text-slate-800 font-medium w-[62%] text-[10px] sm:text-[10.5px]">
                        {val}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="col-span-5 flex flex-col items-center justify-center">
            <div className="w-full h-[420px] rounded-md border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
              <img
                src={firstDG.imageUrl || (isDG23 ? '/reference-assets/mep/slide_87_img_1.jpg' : '/reference-assets/mep/slide_88_img_1.jpg')}
                alt={firstDG.tag}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-[11.5px] sm:text-[12px] font-bold text-[#1B365D] mt-1 text-center">
              {firstDG.tag} ({firstDG.capacity || ''})
            </span>
          </div>
        </div>

        {/* Bottom Half: Second DG Set */}
        <div className="grid grid-cols-12 gap-4 items-center pt-2">
          <div className="col-span-7 border border-slate-300 rounded-md overflow-hidden bg-white shadow-2xs">
            <table className="w-full border-collapse">
              <tbody className="divide-y divide-slate-200">
                {rows2.map(([label, val], idx) => {
                  if (idx === 0) {
                    return (
                      <tr key={idx} className="bg-[#43637d] text-white">
                        <td className="py-1 px-3 font-bold text-white border-r border-[#344f65] w-[38%] text-[11px] sm:text-[11.5px]">
                          {label}
                        </td>
                        <td className="py-1 px-3 font-bold text-white w-[62%] text-[11px] sm:text-[11.5px]">
                          {val}
                        </td>
                      </tr>
                    );
                  }
                  return (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/75'}>
                      <td className="py-[1.8px] px-3 font-semibold text-slate-900 border-r border-slate-200 w-[38%] text-[10px] sm:text-[10.5px]">
                        {label}
                      </td>
                      <td className="py-[1.8px] px-3 text-slate-800 font-medium w-[62%] text-[10px] sm:text-[10.5px]">
                        {val}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="col-span-5 flex flex-col items-center justify-center">
            <div className="w-full h-[420px] rounded-md border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
              <img
                src={secondDG.imageUrl || (isDG23 ? '/reference-assets/mep/slide_87_img_2.jpg' : '/reference-assets/mep/slide_88_img_2.jpg')}
                alt={secondDG.tag}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-[11.5px] sm:text-[12px] font-bold text-[#1B365D] mt-1 text-center">
              {secondDG.tag} ({secondDG.capacity || ''})
            </span>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
