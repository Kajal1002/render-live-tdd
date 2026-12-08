import React from 'react';
import { SlideShell } from './SlideShell';
import { DefectObservation } from '@/lib/types';

interface SlideObservationProps {
  sectionNumber: string;
  sectionTitle: string;
  observation: DefectObservation | any;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideObservation: React.FC<SlideObservationProps> = ({
  sectionNumber,
  sectionTitle,
  observation,
  pageNumber,
  totalPages,
}) => {
  const validPhotos: string[] = (observation.photos || []).filter(
    (p: string) => p && !p.startsWith('/sample-media/')
  );
  const hasPhoto = validPhotos.length > 0;

  const categoryName = observation.category || observation.discipline || 'Observation';
  const issueText = observation.issue || observation.observationText || 'No issue description';
  const recText = observation.recommendation || 'Standard rectification recommended';
  const criticalityVal = observation.criticality || observation.risk || 'Medium';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle={sectionTitle}
      slideSubtitle={`Observation Defect #${observation.slNo} — ${categoryName}`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-4">
        {/* Top: Defect Photo Gallery (Only shown when a real photo is uploaded) */}
        {hasPhoto && (
          <div className="h-96 rounded-xl overflow-hidden border border-slate-200 shadow-md relative bg-slate-900 flex-none">
            <img
              src={validPhotos[0]}
              alt={`Observation Photo`}
              className="w-full h-full object-cover"
              crossOrigin="anonymous"
            />
            <div className="absolute top-3 right-3 bg-black/75 text-white text-[10px] font-bold px-3 py-1 rounded backdrop-blur-sm border border-white/20">
              Defect Snag #{observation.slNo}
            </div>
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3.5 text-white flex items-center justify-between">
              <span className="text-xs font-semibold">Location: {observation.location}</span>
              <span className="text-[10px] text-amber-300 font-mono">Discipline: {categoryName}</span>
            </div>
          </div>
        )}

        {/* Bottom: Engineering Findings & Remediation */}
        <div
          className={`flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col justify-between font-sans ${
            hasPhoto ? 'p-5 space-y-3' : 'p-8 space-y-6'
          }`}
        >
          <div className={hasPhoto ? 'space-y-3' : 'space-y-6'}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-heading text-xs font-bold text-[#1B2A4A] uppercase tracking-wider block">
                  Technical Audit Findings — Snag #{observation.slNo}
                </span>
                {!hasPhoto && (
                  <span className="font-sans text-[11px] text-slate-500 mt-1 block">
                    Location: <strong className="text-slate-800 font-semibold">{observation.location}</strong> • Discipline:{' '}
                    <strong className="text-[#1B2A4A] font-semibold">{categoryName}</strong>
                  </span>
                )}
              </div>
              <span
                className={`font-sans font-semibold text-xs px-3 py-1 rounded uppercase tracking-wider ${
                  criticalityVal === 'High'
                    ? 'bg-red-100 text-red-700 border border-red-200'
                    : criticalityVal === 'Medium'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                }`}
              >
                {criticalityVal} Priority Risk
              </span>
            </div>

            <div>
              <span className="font-sans text-[10.5px] uppercase font-semibold text-slate-500 block mb-1.5 tracking-wider">
                Visual Finding / Observed Defect:
              </span>
              <p
                className={`${
                  hasPhoto ? 'text-xs p-3' : 'text-sm p-5'
                } font-sans text-slate-800 leading-relaxed font-normal bg-slate-50 rounded-lg border border-slate-100`}
              >
                {issueText}
              </p>
            </div>

            <div>
              <span className="font-sans text-[10.5px] uppercase font-semibold text-slate-500 block mb-1.5 tracking-wider">
                Engineering Recommendation / Remedial Action Plan:
              </span>
              <p
                className={`${
                  hasPhoto ? 'text-xs p-3' : 'text-sm p-5'
                } font-sans text-slate-900 leading-relaxed font-normal bg-amber-50/50 rounded-lg border border-amber-200`}
              >
                {recText}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-sans">
            <span>
              Confidence: <strong className="font-semibold">High (On-Site Visual Survey)</strong>
            </span>
            <span className="text-[#1B2A4A] font-semibold">VVA Design Studio Verified</span>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
