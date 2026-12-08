'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import {
  MEPElectricalSectionData,
  TransformerDetailItem,
  MepGraphImageItem,
  CustomMepTable,
} from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPTransformersAndAnalysisProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPTransformersAndAnalysis: React.FC<SlideMEPTransformersAndAnalysisProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const conclusions = d.conclusions || [];
  const transformers: TransformerDetailItem[] = d.transformers || [];
  const graphs: MepGraphImageItem[] = d.graphImages || [];
  const customTables: CustomMepTable[] = d.customTables || [];

  const isEmpty =
    conclusions.length === 0 &&
    transformers.length === 0 &&
    graphs.length === 0 &&
    customTables.length === 0;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Engineering Audit: Equipment Specifications, Transformers & Conclusions"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-4 font-sans select-none overflow-hidden">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Equipment Description: Transformers & Conclusions
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No transformer specifications or electrical audit conclusions recorded for this project yet. Use Section 04 MEP Editor or upload documentation to populate transformer parameters.
            </p>
          </div>
        ) : (
          <>
        {/* Conclusions Section Card */}
        {conclusions.length > 0 && (
          <div className="p-4.5 sm:p-5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[16px] font-extrabold text-[#43637d] tracking-tight uppercase">
                Conclusion & Strategic Recommendations:
              </h3>
            </div>
            <div className="text-[13.5px] text-slate-700 space-y-2 leading-[1.7]">
              {conclusions.map((c, i) => (
                <div key={i} className="flex items-start space-x-2.5">
                  <span className="font-bold text-[#C8962E] text-base shrink-0 leading-snug">•</span>
                  <p className="font-medium text-slate-800">{c}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transformer Technical Parameters Table Card */}
        {transformers.length > 0 && (
          <div className="p-4.5 sm:p-5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-3 flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
                <h3 className="font-heading text-[16px] font-extrabold text-[#43637d] tracking-tight">
                  Equipment Description: Transformers
                </h3>
              </div>
              <span className="text-[11.5px] text-[#43637d] font-bold bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
                {transformers.length} Unit{transformers.length > 1 ? 's' : ''} Documented
              </span>
            </div>

            {d.transformerIntro && (
              <p className="text-[13px] sm:text-[13.5px] text-slate-700 leading-relaxed font-normal">
                {d.transformerIntro}
              </p>
            )}

            <div className="border border-slate-300 rounded-lg shadow-2xs bg-white overflow-hidden">
              {transformers.map((tr) => (
                <div key={tr.id} className="border-b last:border-b-0 border-slate-200">
                  <div className="bg-[#43637d] text-white px-4 py-2 font-heading text-[13px] sm:text-[13.5px] font-bold flex items-center justify-between border-b border-[#C8962E]">
                    <span>{tr.tag} ({tr.type})</span>
                    <span className="text-amber-300 text-xs sm:text-[12px] font-mono font-semibold">{tr.capacity} • {tr.voltageRatio}</span>
                  </div>

                  <table className="w-full text-left text-[12px] sm:text-[12.5px] border-collapse">
                    <tbody>
                      <tr className="border-b border-slate-100 bg-white">
                        <td className="py-1.5 px-3.5 font-bold text-slate-700 w-1/3 border-r border-slate-100">Location</td>
                        <td className="py-1.5 px-3.5 text-slate-800 font-medium">{tr.location}</td>
                      </tr>
                      <tr className="border-b border-slate-100 bg-slate-50/60">
                        <td className="py-1.5 px-3.5 font-bold text-slate-700 border-r border-slate-100">Make & Installation Year</td>
                        <td className="py-1.5 px-3.5 text-slate-800 font-medium">{tr.make} ({tr.installationYear})</td>
                      </tr>
                      <tr className="border-b border-slate-100 bg-white">
                        <td className="py-1.5 px-3.5 font-bold text-slate-700 border-r border-slate-100">Cooling & Status</td>
                        <td className="py-1.5 px-3.5 text-slate-800 font-medium">{tr.cooling} • <span className="font-bold text-emerald-700">{tr.status}</span></td>
                      </tr>
                      {tr.specs && tr.specs.map((sp, sIdx) => (
                        <tr key={sp.id || sIdx} className={sIdx % 2 === 0 ? 'bg-slate-50/60 border-b border-slate-100' : 'bg-white border-b border-slate-100'}>
                          <td className="py-1.5 px-3.5 font-semibold text-slate-700 border-r border-slate-100">{sp.key}</td>
                          <td className="py-1.5 px-3.5 text-slate-800 font-medium">{sp.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom User-Created Tables Card if any */}
        {customTables.length > 0 && (
          <div className="p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-3">
            {customTables.map((tbl) => (
              <div key={tbl.id} className="space-y-2">
                <h4 className="font-heading text-[14.5px] font-bold text-[#43637d]">
                  {tbl.title}
                </h4>
                <div className="overflow-hidden border border-slate-300 rounded-lg shadow-2xs bg-white">
                  <table className="w-full text-[12px] sm:text-[12.5px] text-left border-collapse">
                    <thead>
                      <tr className="bg-[#43637d] text-white font-bold border-b border-[#C8962E]">
                        {tbl.headers.map((h, hIdx) => (
                          <th key={hIdx} className="py-2.5 px-3 border-r border-slate-300/40 last:border-r-0">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2 px-3 border-r last:border-r-0 border-slate-200 font-medium text-slate-800">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {tbl.note && (
                  <p className="text-[11.5px] text-slate-600 italic">{tbl.note}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Graph Images Section */}
        {graphs.length > 0 && (
          <div className="p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <h4 className="font-heading text-[14.5px] font-extrabold text-[#43637d] flex items-center justify-between border-b border-slate-100 pb-2">
              <span>Analyzer Waveform & Load Profile Records</span>
              <span className="text-[11.5px] text-slate-500 font-normal">Real site recordings</span>
            </h4>
            <div className={`grid ${graphs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
              {graphs.map((g) => (
                <div key={g.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center space-x-3.5">
                  <div className="w-44 h-24 bg-slate-900 rounded-md overflow-hidden flex-none border border-slate-300 shadow-2xs">
                    <img src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-slate-900 truncate">{g.title}</p>
                    {g.description && (
                      <p className="text-[12px] text-slate-600 leading-snug line-clamp-2 mt-0.5">{g.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </>
    )}
  </div>
    </SlideShell>
  );
};
