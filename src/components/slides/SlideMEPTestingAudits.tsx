'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { CheckCircle2, XCircle, Sun, Shield, AlertCircle } from 'lucide-react';

interface SlideMEPTestingAuditsProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPTestingAudits: React.FC<SlideMEPTestingAuditsProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const tests = d.testingAudits;
  const pits = tests?.earthPits || [];
  const luxList = tests?.luxReadings || [];

  const isEmpty = !tests || (pits.length === 0 && luxList.length === 0);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Earth Resistance Testing & Lux Level Illumination Measurement"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-3 font-sans select-none overflow-hidden">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Earth Resistance & Lux Testing
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No earth resistance test logs or lux illumination measurements recorded for this project yet. Earth pit values and area illumination levels will appear here when added.
            </p>
          </div>
        ) : (
          <>
        {/* Section 1: Earth Resistance Testing (Slides 125-131) */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                Earth Resistance Test (Fall of Potential Method)
              </h3>
            </div>
            <span className="text-[11px] text-[#43637d] font-bold bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
              IS 3043:1993 Standard
            </span>
          </div>

          <p className="text-[12px] sm:text-[12.5px] text-slate-700 leading-relaxed font-normal">
            {tests?.earthTestIntro ||
              'Measured using calibrated Earth Tester via 3-point Fall of Potential method. Permissible limit: Neutral/Substation earth &lt; 1.0 Ω; Equipment/Body earthing &lt; 2.0 Ω.'}
          </p>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold">
                  <th className="py-1 px-2.5">Pit Tag</th>
                  <th className="py-1 px-2.5">Location & Equipment Connected</th>
                  <th className="py-1 px-2.5 text-center">Measured (Ω)</th>
                  <th className="py-1 px-2.5 text-center">Permissible (Ω)</th>
                  <th className="py-1 px-2.5 text-center">Test Status</th>
                  <th className="py-1 px-2.5">Condition & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pits.slice(0, 5).map((pit, idx) => (
                  <tr key={pit.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    <td className="py-1 px-2.5 font-bold text-slate-800">{pit.pitTag}</td>
                    <td className="py-1 px-2.5 text-slate-700">{pit.location}</td>
                    <td className="py-1 px-2.5 text-center font-mono font-bold">{pit.measuredOhms} Ω</td>
                    <td className="py-1 px-2.5 text-center font-mono text-slate-600">&lt; {pit.allowableLimitOhms} Ω</td>
                    <td className="py-1 px-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        pit.status === 'Pass' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {pit.status}
                      </span>
                    </td>
                    <td className="py-1 px-2.5 text-slate-600 text-[10.5px] truncate max-w-[200px]">{pit.conditionRemark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Lux Level Testing (Slides 132-138) */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex-1 min-h-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#43637d]" />
                <h4 className="font-heading text-[14.5px] font-extrabold text-[#43637d] tracking-tight">
                  Lux Level Testing: Illumination Survey
                </h4>
              </div>
              <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                NBC 2016 Part 8 / IS 3646 Standards
              </span>
            </div>

            <p className="text-[12px] text-slate-700 leading-relaxed mt-1">
              {tests?.luxTestIntro ||
                'Illumination levels tested across common mall areas, atriums, corridors, stairwells, and plant rooms using calibrated digital lux meter.'}
            </p>

            {/* Lux Measurement Table */}
            <div className="mt-2 border border-slate-200 rounded-lg overflow-hidden shadow-2xs">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="bg-[#43637d] text-white font-bold">
                    <th className="py-1 px-2.5">Area / Functional Zone</th>
                    <th className="py-1 px-2.5 text-center">Measured Lux</th>
                    <th className="py-1 px-2.5 text-center">NBC Standard Lux</th>
                    <th className="py-1 px-2.5 text-center">Compliance</th>
                    <th className="py-1 px-2.5">Physical Observation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {luxList.slice(0, 4).map((lx, idx) => (
                    <tr key={lx.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-1 px-2.5 font-bold text-slate-800">{lx.areaZone}</td>
                      <td className="py-1 px-2.5 text-center font-mono font-bold">{lx.measuredLux} Lux</td>
                      <td className="py-1 px-2.5 text-center font-mono text-slate-600">{lx.standardLux} Lux</td>
                      <td className="py-1 px-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          lx.status === 'Compliant'
                            ? 'bg-emerald-100 text-emerald-800'
                            : lx.status === 'Sub-optimal'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {lx.status}
                        </span>
                      </td>
                      <td className="py-1 px-2.5 text-slate-600 text-[10.5px] truncate max-w-[220px]">
                        {lx.observation || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Key Findings Box */}
          {tests?.criticalObservation ? (
            <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-xs font-bold text-amber-800">Testing Observations:</strong>
                <span>{tests.criticalObservation}</span>
              </div>
            </div>
          ) : null}
        </div>
        </>
        )}
      </div>
    </SlideShell>
  );
};
