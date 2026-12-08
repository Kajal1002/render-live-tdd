'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import {
  computeConsumptionPercentages,
  computeTotalConsumptionKwh,
  computeDemandPercentages,
} from '@/lib/mep-electrical-data';
import { PowerConsumptionPieChart } from '../ui/PowerConsumptionPieChart';

interface SlideMEPPowerConsumptionProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPPowerConsumption: React.FC<SlideMEPPowerConsumptionProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data;
  const rawRows = d?.consumptionRows || [];
  const rawDemandRows = d?.designLoadRows || [];

  if (!d || (rawRows.length === 0 && rawDemandRows.length === 0)) return null;

  const consumptionSlices = computeConsumptionPercentages(rawRows);
  const totalKwh = computeTotalConsumptionKwh(rawRows);
  const demandRows = computeDemandPercentages(rawDemandRows);
  const notes = d?.consumptionNotes || [];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Load Profile: Power Consumption Pattern & Maximum Demand Audit"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full space-y-5 font-sans select-none">
        {/* TOP SECTION CARD: Power Consumption Pattern (Table + SVG Pie Chart) */}
        <div className="p-5 sm:p-5.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-4 flex-1 flex flex-col justify-between">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
            <h3 className="font-heading text-[17px] font-extrabold text-[#43637d] tracking-tight">
              {d.powerConsumptionTitle || 'Power Consumption Pattern:'}
            </h3>
          </div>

          <div className="grid grid-cols-12 gap-5 items-center flex-1">
            {/* Left: Consumption Table with Increased Text Heights & Clear Padding */}
            <div className="col-span-7 overflow-hidden border border-slate-300 rounded-lg shadow-2xs bg-white">
              <table className="w-full text-left border-collapse text-[13px] sm:text-[13.5px]">
                <thead>
                  <tr className="bg-[#43637d] text-white font-extrabold text-center border-b-2 border-[#C8962E]">
                    <th className="py-3 px-3.5 text-left w-[52%] border-r border-slate-300/40">
                      Consumption Area
                    </th>
                    <th className="py-3 px-3 w-[26%] border-r border-slate-300/40">
                      kWH
                    </th>
                    <th className="py-3 px-3 w-[22%]">
                      %
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {consumptionSlices.map((r, idx) => (
                    <tr
                      key={r.id || idx}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                    >
                      <td className="py-2.5 px-3.5 font-medium text-slate-800 border-r border-slate-200 flex items-center space-x-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                          style={{ backgroundColor: r.color }}
                        />
                        <span className="truncate text-slate-900 font-semibold">{r.area}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900 border-r border-slate-200">
                        {typeof r.kwh === 'number' ? r.kwh.toLocaleString('en-IN') : r.kwh}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-extrabold text-[#43637d]">
                        {r.percentageStr}
                      </td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  <tr className="bg-slate-200 font-extrabold text-slate-950 border-t-2 border-slate-400">
                    <td className="py-3 px-3.5 uppercase tracking-wider border-r border-slate-300 text-slate-900 font-black">
                      Total
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-950 border-r border-slate-300 font-black">
                      {totalKwh.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-950 font-black">
                      100%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Right: Circled Part (Enlarged Auto-Generated SVG Pie Chart) */}
            <div className="col-span-5 flex flex-col items-center justify-center p-3 bg-slate-50/80 border border-slate-200 rounded-lg shadow-2xs h-full min-h-[290px]">
              <PowerConsumptionPieChart rows={rawRows} size={275} showLegend={false} />
            </div>
          </div>

          {/* Notes Below Table */}
          {notes.length > 0 && (
            <div className="bg-slate-50/90 p-3.5 rounded-lg border border-slate-200/90 text-[12.5px] sm:text-[13px] text-slate-700 space-y-1.5 leading-relaxed">
              <p className="font-bold text-[#43637d]">Note:</p>
              {notes.map((n, i) => (
                <p key={i} className="font-medium">{n}</p>
              ))}
            </div>
          )}
        </div>

        {/* BOTTOM SECTION CARD: Design Load Consideration */}
        <div className="p-5 sm:p-5.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-3.5 flex-none">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
            <h3 className="font-heading text-[17px] font-extrabold text-[#43637d] tracking-tight">
              {d.designLoadTitle || 'Design Load Consideration:'}
            </h3>
          </div>

          {d.designLoadDescription && (
            <p className="text-[13.5px] sm:text-[14px] text-slate-700 leading-[1.7] font-normal">
              {d.designLoadDescription}
            </p>
          )}

          <div className="overflow-hidden border border-slate-300 rounded-lg shadow-2xs bg-white">
            <table className="w-full text-center border-collapse text-[13px] sm:text-[13.5px]">
              <thead>
                <tr className="bg-[#43637d] text-white font-extrabold border-b-2 border-[#C8962E]">
                  <th className="py-3 px-3.5 w-[16%] border-r border-slate-300/40">Month</th>
                  <th className="py-3 px-3 w-[22%] border-r border-slate-300/40">
                    Maximum Demand load
                  </th>
                  <th className="py-3 px-3 w-[24%] border-r border-slate-300/40">
                    Total Energy Consumption
                  </th>
                  <th className="py-3 px-3 w-[19%] border-r border-slate-300/40">
                    Sanctioned Load
                  </th>
                  <th className="py-3 px-3 w-[19%]">
                    % of Demand load
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {demandRows.map((row, idx) => (
                  <tr
                    key={row.id || idx}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                  >
                    <td className="py-3 px-3.5 font-bold text-slate-900 border-r border-slate-200">
                      {row.month}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-900 border-r border-slate-200 font-semibold">
                      {typeof row.maxDemandKva === 'number'
                        ? `${row.maxDemandKva.toLocaleString('en-IN')} kVA`
                        : row.maxDemandKva}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-900 border-r border-slate-200 font-semibold">
                      {typeof row.totalEnergyKvah === 'number'
                        ? `${row.totalEnergyKvah.toLocaleString('en-IN')} kVAh`
                        : row.totalEnergyKvah}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-900 border-r border-slate-200 font-semibold">
                      {typeof row.sanctionedLoadKva === 'number'
                        ? `${row.sanctionedLoadKva.toLocaleString('en-IN')} kVA`
                        : row.sanctionedLoadKva}
                    </td>
                    <td className="py-3 px-3 font-mono font-extrabold">
                      <span className="inline-block px-3 py-1 rounded font-black text-[#43637d] bg-[#43637d]/10 border border-[#43637d]/30 text-[13px]">
                        {row.demandPercentageStr}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
