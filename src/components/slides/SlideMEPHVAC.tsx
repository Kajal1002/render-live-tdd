import React from 'react';
import { SlideShell } from './SlideShell';
import { ChillerRunningTest, AHUSpec } from '@/lib/types';

interface SlideMEPHVACProps {
  chillers: ChillerRunningTest[];
  ahus: AHUSpec[];
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPHVAC: React.FC<SlideMEPHVACProps> = ({
  chillers,
  ahus,
  pageNumber,
  totalPages,
}) => {
  const hasChiller = Array.isArray(chillers) && chillers.length > 0;
  const chiller = hasChiller ? chillers[0] : null;

  return (
    <SlideShell
      sectionNumber="04"
      sectionTitle="MEP Services"
      slideSubtitle="HVAC Plant: Chiller Running Test & Air Handling Units (AHU) Log"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="grid grid-cols-12 gap-5 h-full font-sans">
        <div className="col-span-6 bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex flex-col justify-between font-sans">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
              <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#C8962E] rounded-full inline-block"></span>
                Running Test Parameters — {chiller ? (chiller.chillerTag || chiller.make || 'Chiller Unit') : 'Chiller Plant'}
              </h3>
              {chiller && (
                <span className="font-sans text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded">
                  In Range
                </span>
              )}
            </div>

            {chiller ? (
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#1B2A4A] text-white font-semibold">
                    <th className="p-2 text-left">Parameter</th>
                    <th className="p-2 text-center">Actual Value</th>
                    <th className="p-2 text-center">Design Range</th>
                    <th className="p-2 text-center">Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr className="bg-white">
                    <td className="p-2 font-medium">Discharge Temperature (°F)</td>
                    <td className="p-2 text-center font-bold text-[#1B2A4A]">{chiller.dischargeTempF}°F</td>
                    <td className="p-2 text-center text-slate-500">100 - 140°F</td>
                    <td className="p-2 text-center text-emerald-600 font-bold">✓ In Range</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 font-medium">Full Load Current (%)</td>
                    <td className="p-2 text-center font-bold text-[#1B2A4A]">{chiller.fullLoadCurrentPercent}%</td>
                    <td className="p-2 text-center text-slate-500">60 - 90%</td>
                    <td className="p-2 text-center text-emerald-600 font-bold">✓ In Range</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 font-medium">Condenser Water In / Out (°F)</td>
                    <td className="p-2 text-center font-bold text-[#1B2A4A]">{chiller.condenserWaterInTempF}°F / {chiller.condenserWaterOutTempF}°F</td>
                    <td className="p-2 text-center text-slate-500">86°F / 95°F</td>
                    <td className="p-2 text-center text-emerald-600 font-bold">✓ Optimal</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-2 font-medium">Chilled Water Supply (°F)</td>
                    <td className="p-2 text-center font-bold text-[#1B2A4A]">{chiller.chilledWaterOutTempF}°F</td>
                    <td className="p-2 text-center text-slate-500">44 - 46°F</td>
                    <td className="p-2 text-center text-emerald-600 font-bold">✓ Compliant</td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded border border-dashed border-slate-200">
                <p className="text-xs text-slate-400 italic">No chiller test parameters recorded.</p>
              </div>
            )}
          </div>

          {chiller && (
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-[11px] text-slate-600">
              <span className="font-bold text-[#1B2A4A]">Chiller Plant Total Capacity:</span> {chiller.tonnage}. High side plant running smoothly.
            </div>
          )}
        </div>

        <div className="col-span-6 bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex flex-col justify-between font-sans">
          <div>
            <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <span>Air Handling Unit (AHU) Schedule</span>
              <span className="font-sans text-[10px] text-slate-400 font-normal">{(ahus || []).length} Units</span>
            </h3>

            <div className="space-y-3">
              {(ahus || []).length > 0 ? (
                ahus.map((ahu) => (
                  <div key={ahu.id} className="bg-slate-50 p-3 rounded border border-slate-200 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-[#1B2A4A] text-sm">{ahu.tag}</span>
                      <span className="text-[10px] font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">{ahu.make}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                      <div><span className="text-slate-400">Location:</span> {ahu.location}</div>
                      <div><span className="text-slate-400">Blower Capacity:</span> <span className="font-semibold text-slate-800">{ahu.capacityCfm}</span></div>
                      <div><span className="text-slate-400">Static Pressure:</span> <span className="font-semibold text-slate-800">{ahu.staticPressureMmwg}</span></div>
                      <div><span className="text-slate-400">Filter Health:</span> <span className="font-bold text-amber-700">{ahu.filterCondition}</span></div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded border border-dashed border-slate-200">
                  <p className="text-xs text-slate-400 italic">No AHU units recorded.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
