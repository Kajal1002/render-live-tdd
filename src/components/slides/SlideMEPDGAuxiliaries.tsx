'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { Zap, AlertTriangle, Droplets, Wind, ShieldCheck, Wrench } from 'lucide-react';

interface SlideMEPDGAuxiliariesProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPDGAuxiliaries: React.FC<SlideMEPDGAuxiliariesProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const dg = d.dgAuxiliaries;
  const dgSets = dg?.dgSets || [];
  const pumps = dg?.condenserPumps || [];
  const coolingTowers = dg?.coolingTowers || [];

  const isEmpty = !dg || (dgSets.length === 0 && pumps.length === 0 && coolingTowers.length === 0);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Diesel Generators, Condenser Pumps, Cooling Towers & Fuel Storage"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-3 font-sans select-none overflow-hidden">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Diesel Generators & Auxiliaries
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No diesel generator sets or auxiliary equipment documented for this project. Equipment specifications, condenser pumps, and fuel systems will appear here when added.
            </p>
          </div>
        ) : (
          <>
        {/* Top: DG Sets Technical Inventory Table */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                Diesel Generators (DG Sets): Emergency Backup
              </h3>
            </div>
            {dgSets.length > 0 && (
              <span className="text-[11px] text-[#43637d] font-bold bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
                {dgSets.length} DG Set{dgSets.length > 1 ? 's' : ''} Documented
              </span>
            )}
          </div>

          {dg?.dgSetsIntro && (
            <p className="text-[12px] sm:text-[12.5px] text-slate-700 leading-relaxed font-normal">
              {dg.dgSetsIntro}
            </p>
          )}

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold">
                  <th className="py-1 px-2.5">Tag</th>
                  <th className="py-1 px-2.5">Capacity & Voltage</th>
                  <th className="py-1 px-2.5">Engine Make & Model</th>
                  <th className="py-1 px-2.5">Engine No.</th>
                  <th className="py-1 px-2.5">Alternator</th>
                  <th className="py-1 px-2.5">Operational Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dgSets.map((s, idx) => (
                  <tr key={s.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    <td className="py-1 px-2.5 font-bold text-slate-800">{s.tag}</td>
                    <td className="py-1 px-2.5 font-semibold text-[#1d4ed8]">{s.capacity}</td>
                    <td className="py-1 px-2.5 text-slate-700">{s.engineMake} ({s.model})</td>
                    <td className="py-1 px-2.5 text-slate-700 font-mono">{s.engineNo || '—'}</td>
                    <td className="py-1 px-2.5 text-slate-700">{s.alternatorMake || 'Stamford'}</td>
                    <td className="py-1 px-2.5 font-bold">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        (s.status || '').includes('Standby')
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {s.status || 'Operational'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Middle: Condenser Pumps & Cooling Towers Two-Column */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
          {/* Condenser Pumps & Pipelines */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-2">
            <div>
              <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                <Droplets className="w-3.5 h-3.5 text-[#43637d]" />
                <h4 className="font-heading text-[13.5px] font-bold text-[#43637d]">
                  Condenser Pumps & Header Pipelines
                </h4>
              </div>

              {pumps.length > 0 && (
                <p className="text-[11.5px] text-slate-700 leading-snug mt-1">
                  {dg?.condenserPumpsIntro || `${pumps.length} condenser pumps with looped headers and isolation valves.`}
                </p>
              )}

              <div className="space-y-1.5 mt-2">
                {pumps.slice(0, 3).map((p, idx) => (
                  <div key={p.id || idx} className="p-1.5 rounded bg-slate-50 border border-slate-200 text-[11px] flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-800">{p.tag}</span>
                      <span className="text-slate-500 text-[10px] ml-1.5">({p.capacity} • {p.feedingDg})</span>
                    </div>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      p.status === 'Faulty' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {dg?.pipelineConditionText ? (
              <div className="p-2 rounded bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 leading-snug flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Pipeline Status:</strong> {dg.pipelineConditionText}
                </span>
              </div>
            ) : null}
          </div>

          {/* Cooling Towers & Ventilation */}
          <div className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-2">
            <div>
              <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                <Wind className="w-3.5 h-3.5 text-[#43637d]" />
                <h4 className="font-heading text-[13.5px] font-bold text-[#43637d]">
                  Cooling Towers & Room Ventilation
                </h4>
              </div>

              {coolingTowers.length > 0 && (
                <p className="text-[11.5px] text-slate-700 leading-snug mt-1">
                  {dg?.coolingTowersIntro || `${coolingTowers.length} cooling towers and ventilation equipment.`}
                </p>
              )}

              <div className="space-y-1.5 mt-2">
                {coolingTowers.slice(0, 3).map((ct, idx) => (
                  <div key={ct.id || idx} className="p-1.5 rounded bg-slate-50 border border-slate-200 text-[11px] flex justify-between items-center">
                    <span className="font-bold text-slate-800">{ct.tag}</span>
                    <span className="text-slate-600 text-[10.5px] truncate max-w-[200px]">{ct.comments || ct.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {dg?.fuelStorageText ? (
              <div className="p-2 rounded bg-blue-50/70 border border-blue-200 text-[11px] text-blue-900 leading-snug flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Fuel Storage:</strong> {dg.fuelStorageText}
                </span>
              </div>
            ) : null}
          </div>
        </div>
        </>
        )}
      </div>
    </SlideShell>
  );
};
