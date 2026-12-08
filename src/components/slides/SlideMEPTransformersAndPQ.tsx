'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import {
  MEPElectricalSectionData,
  TransformerDetailItem,
} from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { Zap, AlertTriangle, Activity, BarChart2 } from 'lucide-react';

interface SlideMEPTransformersAndPQProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPTransformersAndPQ: React.FC<SlideMEPTransformersAndPQProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const transformers: TransformerDetailItem[] = d.transformers || [];
  const pq = d.powerQuality;
  const pqRows = pq?.summaryRows || [];
  const waveforms = pq?.waveformImages || [];

  const isEmpty = transformers.length === 0 && !pq;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Transformers Specification & Power Quality Analysis (Harmonics & Load Profile)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-3.5 font-sans select-none overflow-hidden">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Transformers & Power Quality Analysis
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No transformer specifications or power quality audit records available for this project. Equipment ratings, harmonics logs, and waveforms will appear here when added.
            </p>
          </div>
        ) : (
          <>
        {/* Section 1: Transformers Technical Overview */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                Equipment Description: Step-Down Transformers
              </h3>
            </div>
            {transformers.length > 0 && (
              <span className="text-[11px] text-[#43637d] font-bold bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
                {transformers.map((t) => `${t.tag} (${t.capacity})`).join(' + ')}
              </span>
            )}
          </div>

          {d.transformerIntro && (
            <p className="text-[12px] sm:text-[12.5px] text-slate-700 leading-relaxed font-normal">
              {d.transformerIntro}
            </p>
          )}

          {/* Compact Transformer Specs Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-[11.5px] border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold">
                  <th className="py-1 px-2.5">Tag</th>
                  <th className="py-1 px-2.5">Type & Ratio</th>
                  <th className="py-1 px-2.5">Capacity</th>
                  <th className="py-1 px-2.5">Make & Year</th>
                  <th className="py-1 px-2.5">Cooling</th>
                  <th className="py-1 px-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transformers.map((tr, idx) => (
                  <tr key={tr.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    <td className="py-1 px-2.5 font-bold text-slate-800">{tr.tag}</td>
                    <td className="py-1 px-2.5 text-slate-700">{tr.type} ({tr.voltageRatio})</td>
                    <td className="py-1 px-2.5 font-semibold text-[#1d4ed8]">{tr.capacity}</td>
                    <td className="py-1 px-2.5 text-slate-700">{tr.make} ({tr.installationYear})</td>
                    <td className="py-1 px-2.5 text-slate-700">{tr.cooling}</td>
                    <td className="py-1 px-2.5 font-bold text-emerald-700">{tr.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Power Quality Analysis & Harmonics Summary Table */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5 flex-1 min-h-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#43637d]" />
                <h4 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                  Power Quality Audit: Harmonics & Load Parameters
                </h4>
              </div>
              <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                IEEE 519 Standard Reference
              </span>
            </div>

            <p className="text-[12px] text-slate-700 leading-relaxed mt-1">
              {pq?.introText ||
                'Power quality audit determines supply safety and efficiency by analyzing voltage harmonics (%THDv), current harmonics (%THDi), load profiles, and power factor across operating transformers.'}
            </p>

            {/* Harmonics Log Table */}
            {pqRows.length > 0 && (
              <div className="mt-2 border border-slate-200 rounded-lg overflow-hidden shadow-2xs">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-[#43637d] text-white font-bold">
                      <th className="py-1.5 px-2.5">Transformer Tag</th>
                      <th className="py-1.5 px-2.5 text-center">Voltage (V)</th>
                      <th className="py-1.5 px-2.5 text-center">%THDv (Harmonics)</th>
                      <th className="py-1.5 px-2.5 text-center">Current (A)</th>
                      <th className="py-1.5 px-2.5 text-center">%THDi (Current)</th>
                      <th className="py-1.5 px-2.5 text-center">Load (kW / kVA)</th>
                      <th className="py-1.5 px-2.5 text-center">Power Factor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pqRows.map((row, idx) => (
                      <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                        <td className="py-1 px-2.5 font-bold text-slate-800">{row.location}</td>
                        <td className="py-1 px-2.5 text-center text-slate-700 font-mono">{row.voltage}</td>
                        <td className={`py-1 px-2.5 text-center font-bold font-mono ${
                          parseFloat(row.thdv) > 5 ? 'text-red-700 bg-red-50/70' : 'text-emerald-700'
                        }`}>
                          {row.thdv}
                        </td>
                        <td className="py-1 px-2.5 text-center text-slate-700 font-mono">{row.current}</td>
                        <td className={`py-1 px-2.5 text-center font-bold font-mono ${
                          parseFloat(row.thdi) > 15 ? 'text-amber-800 bg-amber-50/70' : 'text-slate-700'
                        }`}>
                          {row.thdi}
                        </td>
                        <td className="py-1 px-2.5 text-center text-slate-700 font-mono">{row.kw} / {row.kva}</td>
                        <td className="py-1 px-2.5 text-center font-bold text-slate-800 font-mono">{row.pf}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Observations & Waveform Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11.5px] text-slate-700 space-y-1">
              <span className="font-bold text-[#43637d] block text-xs">Audit Observations:</span>
              {(pq?.observations || []).slice(0, 3).map((obs, oIdx) => (
                <div key={oIdx} className="flex items-start gap-1.5 leading-snug">
                  <span className="text-[#C8962E] font-bold">•</span>
                  <span>{obs}</span>
                </div>
              ))}
            </div>

            {pq?.criticalFinding ? (
              <div className="p-2.5 rounded-lg bg-red-50/60 border border-red-200 text-[11.5px] text-red-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-xs font-bold text-red-800">Critical Harmonics Finding:</strong>
                  <span>{pq.criticalFinding}</span>
                </div>
              </div>
            ) : pqRows.some((r) => parseFloat(r.thdv) > 5) ? (
              <div className="p-2.5 rounded-lg bg-red-50/60 border border-red-200 text-[11.5px] text-red-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-xs font-bold text-red-800">Harmonics Finding:</strong>
                  <span>Elevated %THDv observed on transformer feeders exceeding IEEE 519 limit (5%). Harmonic filter review recommended.</span>
                </div>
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
