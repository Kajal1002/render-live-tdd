import React from 'react';
import { SlideShell } from './SlideShell';
import { ProjectMetadata } from '@/lib/types';
import { CheckCircle2, Building, ShieldCheck, Compass, FileCheck, Layers, Accessibility } from 'lucide-react';

interface SlideScopeGeneralArchProps {
  metadata: ProjectMetadata;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideScopeGeneralArch: React.FC<SlideScopeGeneralArchProps> = ({
  metadata,
  pageNumber,
  totalPages,
}) => {
  const generalScopeItems = [
    'General description of the property, site boundaries, orientation, and multi-modal transit accessibility.',
    'Comprehensive evaluation of the entire development with respect to National Building Code (NBC 2016) compliance.',
    'Verification of statutory approvals, sanctioned drawings, and Fire/Environmental NOCs against current site operations.',
    'Independent audit of client-shared drawings against surveyed as-built conditions with discrepancy schedules.',
    'Assessment of external & internal structure, common services, waterproofing integrity, and facade/skylight glazing.',
    'Building completion vintage, structural expansion audit, and physical lifecycle status.',
    'Visual inspection covering defects, snags, maintenance backlog, and abandoned materials with photo-tagging.',
    'Risk stratification (High / Moderate / Low) categorized into Code Compliance, Fire Life Safety, and Maintenance.',
    'Cost-to-cure estimations (CAPEX / OPEX) for recommended immediate, short-term, and medium-term rectifications.',
  ];

  const archScopeItems = [
    'Comprehensive physical survey of the entire property against developer-submitted As-Built architectural drawings.',
    'Discrepancy mapping for floor plates, refuge areas, fire exits, and structural modifications.',
    'Universal Accessibility evaluation against NBC / local Development Control (DC) regulations:',
  ];

  const accessibilityPoints = [
    'Entry & circulation ramps (gradient & anti-skid surfaces)',
    'Continuous handrails & staircase safety features',
    'Braille-enabled accessible elevators & call controls',
    'Dedicated differently-abled toilets & sanitary fixtures',
  ];

  return (
    <SlideShell
      sectionNumber="01"
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle="Scope of Technical Due Diligence: General Scope & Architectural Review"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="grid grid-cols-12 gap-5 h-full">
        {/* Left Column: General Scope */}
        <div className="col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C8962E]" />
                <span>General Due Diligence Scope</span>
              </h3>
              <span className="font-sans text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                Client: {metadata.clientName || 'Appointed Client'}
              </span>
            </div>

            <p className="text-[11px] text-slate-600 mb-2.5 font-medium leading-tight">
              The scope of work for the Technical Due Diligence assignment of <strong className="text-[#1B2A4A]">“{metadata.projectName}”</strong> covers:
            </p>

            <div className="space-y-1.5">
              {generalScopeItems.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[10.5px] text-slate-700 leading-snug">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-none" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
            <span>Methodology: Visual, Non-Destructive On-Site Engineering Audit</span>
            <span className="font-semibold text-[#1B2A4A]">Standards: NBC 2016 / IS Codes</span>
          </div>
        </div>

        {/* Right Column: Architectural Review */}
        <div className="col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#C8962E]" />
                <span>Architectural & Accessibility Review</span>
              </h3>
              <span className="font-sans text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Architecture
              </span>
            </div>

            <div className="space-y-2">
              {archScopeItems.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-700 leading-snug">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-none" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Accessibility Sub-list */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-[#1B2A4A] flex items-center gap-1.5">
                <Accessibility className="w-3.5 h-3.5 text-[#C8962E]" />
                <span>Accessibility Checklist Provisions</span>
              </span>
              <div className="grid grid-cols-1 gap-1 pl-4">
                {accessibilityPoints.map((pt, i) => (
                  <div key={i} className="text-[10.5px] text-slate-600 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8962E]"></span>
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-2.5 bg-amber-50/70 rounded-lg border border-amber-200/80 text-[10.5px] text-amber-950 leading-tight">
              <strong>Discrepancy Remediation:</strong> Identification of deviation between sanction plans and as-built site conditions with suggested engineering mitigation measures.
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
            <span>Survey Team: Architectural & Civil Division</span>
            <span className="font-semibold text-[#1B2A4A]">{metadata.consultantName || 'VVA Design Studio'}</span>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
