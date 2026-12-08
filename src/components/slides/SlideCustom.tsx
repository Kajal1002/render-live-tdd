import React from 'react';
import { SlideShell } from './SlideShell';
import { CustomSlide } from '@/lib/types';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';

interface SlideCustomProps {
  slide: CustomSlide;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideCustom: React.FC<SlideCustomProps> = ({
  slide,
  pageNumber,
  totalPages,
}) => {
  const { layout, content } = slide;

  return (
    <SlideShell
      sectionNumber={slide.sectionNumber || '03'}
      sectionTitle={slide.title || 'Custom Inspection Page'}
      slideSubtitle={slide.subtitle || 'User Added Page'}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      {layout === 'observation' && (
        <div className="flex flex-col h-full gap-4">
          <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden border border-slate-200 shadow-sm relative min-h-[480px]">
            <img
              src={content.photos?.[0] || '/sample-media/site-photo-1.jpg'}
              alt="Observation"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between flex-none">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <span className="font-heading font-bold text-xs text-[#1B2A4A]">Custom Observation Finding</span>
                {content.badgeText && (
                  <span className="font-sans text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    {content.badgeText}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mb-3">
                {content.text || 'Custom observation text entered by inspector.'}
              </p>
              {content.bullets && (
                <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
                  {content.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase pt-2 border-t border-slate-100">
              Custom Inspection Page • VVA Design Studio
            </div>
          </div>
        </div>
      )}

      {layout === 'before_after' && (
        <div className="flex flex-col h-full gap-4">
          <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-sm relative min-h-[480px]">
            <ReactCompareSlider
              itemOne={<ReactCompareSliderImage src={content.beforePhoto || '/sample-media/site-photo-1.jpg'} alt="Before" />}
              itemTwo={<ReactCompareSliderImage src={content.afterPhoto || '/sample-media/site-photo-2.jpg'} alt="After" />}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between flex-none font-sans">
            <div>
              <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-2">Before / After Engineering Analysis</h3>
              <p className="text-xs text-slate-700 leading-relaxed">{content.text || 'Condition comparison.'}</p>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase pt-2 border-t border-slate-100">
              Interactive Slider Slide • VVA Design Studio
            </div>
          </div>
        </div>
      )}

      {layout === 'full_image' && (
        <div className="h-full bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm relative flex flex-col justify-between p-4">
          <div className="flex-1 flex items-center justify-center overflow-hidden bg-slate-50/50 rounded-lg border border-slate-100 p-3">
            {(content.imageUrl || content.photos?.[0]) ? (
              <img
                src={content.imageUrl || content.photos?.[0]}
                alt={slide.subtitle || 'Uploaded Drawing'}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-xs text-slate-400 font-semibold">No drawing uploaded</div>
            )}
          </div>
          {(content.caption || content.text) && (
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span className="font-bold text-[#1B2A4A]">{content.caption || content.text}</span>
              <span className="text-[11px] font-bold text-[#C8962E]">VVA Design Studio</span>
            </div>
          )}
        </div>
      )}

      {layout === 'table' && (
        <div className="overflow-hidden border border-slate-200 rounded-lg shadow-sm bg-white h-full flex flex-col justify-between">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#1B2A4A] text-white font-bold uppercase border-b-2 border-[#C8962E]">
                {content.tableHeaders?.map((h, i) => (
                  <th key={i} className="py-2.5 px-4">{h}</th>
                )) || <th className="py-2.5 px-4">Column 1</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {content.tableRows?.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 px-4">{cell}</td>
                  ))}
                </tr>
              )) || (
                <tr>
                  <td className="py-2.5 px-4">No data rows</td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="bg-slate-100 p-2 text-[10px] text-slate-500 font-medium">Custom Table Slide</div>
        </div>
      )}

      {(layout === 'text_note' || layout === 'blank') && (
        <div className="bg-white border border-slate-200 rounded-lg p-8 shadow-sm h-full flex flex-col justify-between font-sans">
          <div>
            <h3 className="font-heading text-base font-bold text-[#1B2A4A] mb-4 pb-2 border-b border-slate-200">
              {slide.subtitle || 'Executive Notes & Findings'}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed mb-6 whitespace-pre-line">
              {content.text || 'Enter detailed engineering notes, disclaimers, or contractor clarifications here.'}
            </p>
            {content.bullets && (
              <ul className="text-xs text-slate-600 space-y-2 list-disc pl-5">
                {content.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="text-[10px] text-slate-400 font-semibold uppercase">Custom Note Slide</div>
        </div>
      )}
    </SlideShell>
  );
};
