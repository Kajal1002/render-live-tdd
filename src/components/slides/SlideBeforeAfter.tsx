import React from 'react';
import { SlideShell } from './SlideShell';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';

interface SlideBeforeAfterProps {
  title: string;
  category: string;
  location: string;
  beforePhoto: string;
  afterPhoto: string;
  issue: string;
  recommendation: string;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideBeforeAfter: React.FC<SlideBeforeAfterProps> = ({
  title,
  category,
  location,
  beforePhoto,
  afterPhoto,
  issue,
  recommendation,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="03"
      sectionTitle="Architecture / Structure"
      slideSubtitle={`Before vs After Rectification Audit — ${title}`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-4">
        <div className="h-96 bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-md relative flex flex-col flex-none">
          <div className="flex-1 relative">
            <ReactCompareSlider
              itemOne={<ReactCompareSliderImage src={beforePhoto || '/sample-media/image100.jpeg'} alt="Before Inspection" />}
              itemTwo={<ReactCompareSliderImage src={afterPhoto || '/sample-media/image102.jpeg'} alt="After Rectification" />}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="bg-slate-900 px-4 py-2 flex items-center justify-between text-xs text-white border-t border-slate-700">
            <span className="text-red-400 font-bold">◀ Initial Defect (Before)</span>
            <span className="text-emerald-400 font-bold">Rectified Standard (After) ▶</span>
          </div>
        </div>

        <div className="flex-1 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Asset Area</span>
                <span className="text-xs font-bold text-[#1B2A4A]">{location} ({category})</span>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                Rectification Verification
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-red-700 mb-1">Pre-Inspection Defect:</h4>
              <p className="text-xs text-slate-700 bg-red-50/60 p-2.5 rounded-lg border border-red-100 leading-relaxed">
                {issue}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-emerald-700 mb-1">Rectification Scope & Way Forward:</h4>
              <p className="text-xs text-slate-700 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-100 leading-relaxed font-medium">
                {recommendation}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-[10px] text-slate-500 text-center font-medium">
            Drag the center divider slider to inspect before and after conditions.
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
