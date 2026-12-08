import React from 'react';
import { SlideShell } from './SlideShell';
import { ProjectMetadata, ScopePillar } from '@/lib/types';
import { defaultScopePillars } from '@/lib/sample-data';
import { ShieldCheck, Building2, Cpu, Layers, CheckCircle2, ListOrdered, FileCheck2 } from 'lucide-react';

interface SlideScopeOfWorkProps {
  metadata: ProjectMetadata;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideScopeOfWork: React.FC<SlideScopeOfWorkProps> = ({
  metadata,
  pageNumber,
  totalPages,
}) => {
  const pillars: ScopePillar[] =
    Array.isArray(metadata.scopePillars) && metadata.scopePillars.length > 0
      ? metadata.scopePillars
      : [];

  const scopePoints: string[] =
    Array.isArray(metadata.scopePoints) && metadata.scopePoints.length > 0
      ? metadata.scopePoints
      : [];

  const isPointsMode =
    metadata.scopeFormat === 'points' ||
    (metadata.scopeFormat !== 'pillars' && scopePoints.length > 0 && pillars.length <= 1);

  const getPillarIcon = (idx: number, category?: string) => {
    const cat = (category || '').toLowerCase();
    if (cat.includes('reg') || cat.includes('stat') || idx === 0)
      return <ShieldCheck className="w-4 h-4 text-[#C8962E]" />;
    if (cat.includes('arch') || idx === 1)
      return <Building2 className="w-4 h-4 text-[#C8962E]" />;
    if (cat.includes('mep') || cat.includes('serv') || idx === 2)
      return <Cpu className="w-4 h-4 text-[#C8962E]" />;
    if (cat.includes('struct') || cat.includes('civil') || idx === 3)
      return <Layers className="w-4 h-4 text-[#C8962E]" />;
    return <CheckCircle2 className="w-4 h-4 text-[#C8962E]" />;
  };

  const slideSubtitle = isPointsMode
    ? `Scope of Technical Due Diligence: ${scopePoints.length} Key Audit Deliverables & Terms of Reference`
    : `Scope of Technical Due Diligence: ${pillars.length} Core Engineering Review Pillars`;

  return (
    <SlideShell
      sectionNumber="01"
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle={slideSubtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-start space-y-4 font-sans overflow-hidden">
        {/* Scope of Work Section Intro */}
        <div className="bg-white border border-slate-200/90 rounded-xl px-5 py-3 shadow-2xs flex-none flex items-center justify-between">
          <div>
            <h3 className="font-heading text-[13px] font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#C8962E] rounded-xs inline-block"></span>
              <span>SCOPE OF WORK &amp; TERMS OF REFERENCE:</span>
            </h3>
            <p className="font-sans text-[13px] text-slate-700 font-medium mt-0.5 leading-relaxed">
              The Scope of work for the Technical Due Diligence (TDD) audit assignment encompasses:
            </p>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#1B2A4A]/5 text-[#1B2A4A] border border-[#1B2A4A]/10">
            {isPointsMode ? `${scopePoints.length} Audit Points` : `${pillars.length} Review Pillars`}
          </span>
        </div>

        {/* Content Body: Either Points Format OR Pillars Format */}
        {isPointsMode ? (
          /* Points Format Grid */
          scopePoints.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 italic text-sm shadow-xs">
              No scope points defined yet. Upload your appointment letter in Document Intake or add points in Report Inputs.
            </div>
          ) : (
            <div className={`grid grid-cols-1 md:grid-cols-2 ${scopePoints.length > 8 ? 'gap-2.5' : 'gap-3.5'} items-start overflow-y-auto pr-1`}>
              {scopePoints.map((point, idx) => (
                <div
                  key={idx}
                  className={`bg-white border border-slate-200 rounded-xl ${scopePoints.length > 8 ? 'p-2.5' : 'p-3.5'} shadow-xs hover:border-[#C8962E]/50 transition-all flex items-start gap-2.5`}
                >
                  <div className={`${scopePoints.length > 8 ? 'w-6 h-6 text-[11px]' : 'w-7 h-7 text-xs'} rounded-lg bg-[#1B2A4A] text-white flex items-center justify-center font-heading font-bold flex-none shadow-xs mt-0.5`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-sans ${scopePoints.length > 10 ? 'text-[11.5px] leading-snug' : 'text-[13px] leading-relaxed'} text-slate-800 font-medium whitespace-pre-line break-words`}>
                      {point}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* Dynamic Pillars Format Grid (Handles ANY number of pillars without capping at 4) */
          pillars.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 italic text-sm shadow-xs">
              No review pillars defined yet. Upload your appointment letter in Document Intake or configure pillars in Report Inputs.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start overflow-y-auto pr-1">
              {pillars.map((pillar, pIdx) => (
              <div
                key={pillar.id || pIdx}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-[#C8962E]/50 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3 font-sans">
                  <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
                    <h4 className="font-heading text-[14px] font-bold uppercase text-[#1B2A4A] flex items-center gap-2">
                      {getPillarIcon(pIdx, pillar.category)}
                      <span>{pillar.title}</span>
                    </h4>
                    {pillar.category && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {pillar.category}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 text-[12.5px] text-slate-700 leading-relaxed">
                    {Array.isArray(pillar.items) &&
                      pillar.items.map((item, itemIdx) => (
                        <div key={itemIdx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-none" />
                          <span className="font-medium">{item}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {pillar.footerNote && (
                  <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-sans italic">
                    {pillar.footerNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </SlideShell>
  );
};
