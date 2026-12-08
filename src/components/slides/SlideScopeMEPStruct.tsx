import React from 'react';
import { SlideShell } from './SlideShell';
import { ProjectMetadata } from '@/lib/types';
import { Cpu, Hammer, CheckCircle2, Zap, Wind, Droplets, ArrowUpDown, ShieldAlert, Sun, Layers } from 'lucide-react';

interface SlideScopeMEPStructProps {
  metadata: ProjectMetadata;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideScopeMEPStruct: React.FC<SlideScopeMEPStructProps> = ({
  metadata,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="01"
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle="Scope of Technical Due Diligence: MEP Services & Structural / Envelope Review"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="grid grid-cols-12 gap-5 h-full">
        {/* Left Column: MEP Services Review (7 cols) */}
        <div className="col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#C8962E]" />
                <span>MEP High-Side & Utility Services Review</span>
              </h3>
              <span className="font-sans text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                MEP Engineering
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-[10.5px]">
              {/* General MEP & Equipment Health */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-[#1B2A4A] flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#C8962E]" />
                  <span>High-Side Equipment & Power</span>
                </span>
                <p className="text-slate-600 text-[10px] leading-snug">
                  • Visual inspection & remaining life audit<br />
                  • Replacement risk & obsolete assets<br />
                  • Maintenance & AMC contract review<br />
                  • DG backup & outage frequency
                </p>
              </div>

              {/* HVAC */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-[#1B2A4A] flex items-center gap-1">
                  <Wind className="w-3 h-3 text-[#C8962E]" />
                  <span>HVAC & Chiller Plant</span>
                </span>
                <p className="text-slate-600 text-[10px] leading-snug">
                  • Chillers, cooling towers & AHU capacity<br />
                  • Occupancy comfort standards<br />
                  • Ductwork & air balance condition<br />
                  • Upgradation & efficiency recommendations
                </p>
              </div>

              {/* Plumbing & STP */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-[#1B2A4A] flex items-center gap-1">
                  <Droplets className="w-3 h-3 text-[#C8962E]" />
                  <span>Plumbing, Water & STP Plant</span>
                </span>
                <p className="text-slate-600 text-[10px] leading-snug">
                  • Piping leaks, corrosion & pressure audit<br />
                  • Water testing & supply adequacy<br />
                  • STP aeration, output quality & reuse<br />
                  • Stormwater & external drain connection
                </p>
              </div>

              {/* Vertical Transport & Life Safety */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-[#1B2A4A] flex items-center gap-1">
                  <ArrowUpDown className="w-3 h-3 text-[#C8962E]" />
                  <span>Lifts, Fire & ELV Systems</span>
                </span>
                <p className="text-slate-600 text-[10px] leading-snug">
                  • Passenger/service lifts & escalators<br />
                  • Fire hydrants, alarms & fire stops<br />
                  • Lightning protection & solar panels<br />
                  • BMS, CCTV, PA & Gas Bank metering
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
            <span>Audit Scope: Electro-Mechanical Asset Longevity & Operational Risk</span>
            <span className="font-semibold text-[#1B2A4A]">RUL & Warranty Analysis</span>
          </div>
        </div>

        {/* Right Column: Structural & Envelope Review (5 cols) */}
        <div className="col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
                <Hammer className="w-4 h-4 text-[#C8962E]" />
                <span>Structural & Building Envelope Review</span>
              </h3>
              <span className="font-sans text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Structure
              </span>
            </div>

            <div className="space-y-2.5 text-[11px]">
              {/* Structural Frame */}
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-[#1B2A4A] block mb-0.5">Structural Framing & Foundation</strong>
                <p className="text-slate-600 text-[10px] leading-snug">
                  Visual survey of reinforced concrete (RCC) / structural steel framing, deflection, shear cracks, column spalling, and compliance with original structural drawings.
                </p>
              </div>

              {/* Waterproofing */}
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-[#1B2A4A] block mb-0.5">Waterproofing & Moisture Protection</strong>
                <p className="text-slate-600 text-[10px] leading-snug">
                  Basement retaining walls, podium expansion joints, terrace waterproofing, wet area membranes, and review of valid contractor waterproofing warranties.
                </p>
              </div>

              {/* Facade & Glazing */}
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-[#1B2A4A] block mb-0.5">Facade, Curtain Wall & Glazing</strong>
                <p className="text-slate-600 text-[10px] leading-snug">
                  Inspection of structural glazing, spider fittings, atrium skylights, weather sealants, and testing for thermal or rainwater ingress.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
            <span>Specialist: Structural & Building Physics</span>
            <span className="font-semibold text-[#1B2A4A]">{metadata.consultantName || 'VVA Design Studio'}</span>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
