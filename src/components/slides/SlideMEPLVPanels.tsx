'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { Sliders, Layers, FileText, CheckCircle2 } from 'lucide-react';

interface SlideMEPLVPanelsProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPLVPanels: React.FC<SlideMEPLVPanelsProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels;
  const panels = lv?.panels || [];
  const sldNotes = lv?.sldNotes || [];

  const isEmpty = !lv || (panels.length === 0 && sldNotes.length === 0 && !lv.sldImageUrl);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Switchgear Panels, APFC Banks & Single Line Diagram (SLD)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-3 font-sans select-none overflow-hidden">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Low Voltage (LV) Distribution Panels
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No low voltage switchgear panels or SLD schematics documented for this project. Main LT room specs, panel ratings, and SLD drawings will appear here when added.
            </p>
          </div>
        ) : (
          <>
        {/* Top: LV Switchgear Technical Summary */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                Equipment Description: Low Voltage (LV) Distribution Panels
              </h3>
            </div>
            {panels.length > 0 && (
              <span className="text-[11px] text-[#43637d] font-bold bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
                {panels.length} Panel{panels.length > 1 ? 's' : ''} Documented
              </span>
            )}
          </div>

          {lv?.introText && (
            <p className="text-[12px] sm:text-[12.5px] text-slate-700 leading-relaxed font-normal">
              {lv.introText}
            </p>
          )}

          {/* Panels Specs Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="bg-[#43637d] text-white font-bold">
                  <th className="py-1 px-2.5">Panel Name</th>
                  <th className="py-1 px-2.5">Location</th>
                  <th className="py-1 px-2.5">Make & Busbar</th>
                  <th className="py-1 px-2.5">Feeder Configuration</th>
                  <th className="py-1 px-2.5">Condition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {panels.map((p, idx) => (
                  <tr key={p.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    <td className="py-1 px-2.5 font-bold text-slate-800">{p.name}</td>
                    <td className="py-1 px-2.5 text-slate-700">{p.location}</td>
                    <td className="py-1 px-2.5 text-slate-700">{p.make} • {p.busbar}</td>
                    <td className="py-1 px-2.5 text-slate-700">{p.feederSpecs || 'Standard'}</td>
                    <td className="py-1 px-2.5 font-bold text-emerald-700">{p.condition || 'Operational'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom: Single Line Diagram (SLD) & Distribution Architecture */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex-1 min-h-0 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#43637d]" />
              <h4 className="font-heading text-[14.5px] font-extrabold text-[#43637d] tracking-tight">
                Single Line Diagram (SLD) Architecture Review
              </h4>
            </div>
            <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              Interlock & Scheme Verification
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {/* SLD Drawing / Diagram Preview */}
            <div className="h-44 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 relative flex items-center justify-center p-2">
              <img
                src={lv?.sldImageUrl || '/reference-assets/mep/slide_68_img_1.png'}
                alt="SLD Schematic"
                className="w-full h-full object-contain"
              />
              <span className="absolute bottom-2 right-2 bg-slate-900/80 text-white text-[10px] px-2 py-0.5 rounded">
                SLD Schematic Drawing
              </span>
            </div>

            {/* SLD Engineering Notes */}
            <div className="flex flex-col justify-between space-y-2">
              <div className="space-y-2 text-[12px] text-slate-700 leading-relaxed">
                <span className="font-bold text-[#43637d] block text-xs">Scheme Observations:</span>
                {sldNotes.map((note, nIdx) => (
                  <div key={nIdx} className="flex items-start gap-1.5">
                    <span className="text-[#C8962E] font-bold text-sm shrink-0 leading-none mt-0.5">•</span>
                    <span>{note}</span>
                  </div>
                ))}
              </div>

              {lv?.protectionStatus ? (
                <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-[11.5px] text-emerald-900 leading-snug flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Protection Status:</strong> {lv.protectionStatus}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </SlideShell>
  );
};
