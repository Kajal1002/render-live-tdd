'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { Flame, AlertTriangle, CheckCircle, ShieldAlert, Thermometer } from 'lucide-react';

interface SlideMEPThermalInspectionProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPThermalInspection: React.FC<SlideMEPThermalInspectionProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const th = d.thermalInspection;
  const scans = th?.scanItems || [];

  const isEmpty = !th || scans.length === 0;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Infrared Thermographic Inspection & Delta-T (ΔT) Hotspot Analysis"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-3 font-sans select-none overflow-hidden">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
            <span className="w-3 h-3 rounded-full bg-[#C8962E]" />
            <h3 className="font-heading text-lg font-bold text-[#43637d]">
              Thermal / Infrared Thermographic Inspection
            </h3>
            <p className="text-[14px] text-slate-500 max-w-lg leading-relaxed">
              No infrared thermography scans or Delta-T hotspot records available for this project yet. Thermal images, component temperatures, and findings will appear here when added.
            </p>
          </div>
        ) : (
          <>
        {/* Top: Thermography Overview & Summary Counter Badges */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15px] font-extrabold text-[#43637d] tracking-tight">
                Thermal / Thermographic Inspection of Electrical Panels
              </h3>
            </div>
            <span className="text-[11px] text-[#43637d] font-bold bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
              NFPA 70B & ASTM E1934 Standard
            </span>
          </div>

          <p className="text-[12px] sm:text-[12.5px] text-slate-700 leading-relaxed font-normal">
            {th?.introText ||
              'Non-invasive infrared thermography scan across all incoming switchboards, busbars, circuit breakers, capacitor banks, and distribution boards to detect loose connections, uneven loading, and contact hotspots.'}
          </p>

          {/* Severity Counters Bar */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-emerald-900">Normal (ΔT &lt; 10°C)</span>
              </div>
              <span className="text-base font-extrabold font-mono text-emerald-800">
                {th?.summaryNormal ?? 72}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-amber-900">Alert (ΔT 10°C - 35°C)</span>
              </div>
              <span className="text-base font-extrabold font-mono text-amber-800">
                {th?.summaryAlert ?? 19}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span className="text-xs font-bold text-red-900">Critical (ΔT &gt; 35°C)</span>
              </div>
              <span className="text-base font-extrabold font-mono text-red-800">
                {th?.summaryCritical ?? 10}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom: Thermogram Scanned Cards (Dual IR + Visual photo cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
          {scans.slice(0, 2).map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-2"
            >
              <div>
                {/* Card Title & Severity Badge */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <div>
                    <h5 className="font-heading text-xs font-bold text-[#1B2A4A] truncate max-w-[220px]">
                      {item.panelTag}
                    </h5>
                    <span className="text-[10px] text-slate-500">{item.location}</span>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase ${
                      item.severity === 'Critical'
                        ? 'bg-red-100 text-red-800 border-red-300'
                        : item.severity === 'Alert'
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}
                  >
                    {item.severity} (ΔT {item.deltaT}°C)
                  </span>
                </div>

                {/* Dual Image Box: IR Thermogram + Visual Photo */}
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="h-28 bg-slate-900 rounded overflow-hidden relative border border-slate-300 flex items-center justify-center">
                    <img
                      src={item.irImageUrl || '/reference-assets/mep/slide_68_img_1.png'}
                      alt="IR Thermogram"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 bg-black/70 text-amber-300 text-[9px] px-1 rounded font-mono font-bold">
                      IR: {item.maxTempC}°C
                    </span>
                  </div>

                  <div className="h-28 bg-slate-100 rounded overflow-hidden relative border border-slate-300 flex items-center justify-center">
                    <img
                      src={item.visualImageUrl || '/sample-media/site-photo-1.jpg'}
                      alt="Visual Reference"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] px-1 rounded font-mono">
                      Visual Photo
                    </span>
                  </div>
                </div>

                {/* Temperature Readings */}
                <div className="grid grid-cols-3 gap-1.5 mt-2 text-[10.5px] font-mono text-center">
                  <div className="p-1 rounded bg-slate-50 border border-slate-200">
                    <span className="block text-[9px] text-slate-500 font-sans">Hotspot</span>
                    <span className="font-bold text-red-700">{item.maxTempC}°C</span>
                  </div>
                  <div className="p-1 rounded bg-slate-50 border border-slate-200">
                    <span className="block text-[9px] text-slate-500 font-sans">Ambient</span>
                    <span className="font-bold text-slate-700">{item.ambientTempC}°C</span>
                  </div>
                  <div className="p-1 rounded bg-slate-50 border border-slate-200">
                    <span className="block text-[9px] text-slate-500 font-sans">Delta-T (ΔT)</span>
                    <span className="font-bold text-amber-700">+{item.deltaT}°C</span>
                  </div>
                </div>

                {/* Observation Narrative */}
                <p className="text-[11px] text-slate-700 mt-2 leading-snug">
                  <strong>Finding:</strong> {item.observation}
                </p>
              </div>

              {/* Action Recommendation */}
              <div className="p-2 rounded bg-slate-50 border border-slate-200 text-[10.5px] text-slate-800 leading-snug">
                <strong className="text-[#43637d]">Action:</strong> {item.recommendation}
              </div>
            </div>
          ))}
        </div>
        </>
        )}
      </div>
    </SlideShell>
  );
};
