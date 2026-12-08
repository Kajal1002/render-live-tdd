import React from 'react';
import { SlideShell } from './SlideShell';
import { FireCircleDiagramItem } from '@/lib/types';

interface SlideFireCircleCheckProps {
  sectionNumber?: string;
  diagrams: FireCircleDiagramItem[];
  inferenceText?: string;
  showInference?: boolean;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideFireCircleCheck: React.FC<SlideFireCircleCheckProps> = ({
  sectionNumber = '03',
  diagrams,
  inferenceText,
  showInference = false,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="ARCHITECTURE & STRUCTURE"
      slideSubtitle="FIRE CIRCLE CHECK"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-start">
        {/* Top Slide Heading matching Reference Slides 32, 33, 34 */}
        <h3 className="font-heading text-[16px] font-bold text-[#43637D] tracking-tight uppercase mb-1.5">
          FIRE CIRCLE CHECK
        </h3>

        {/* Diagrams Stack (Up to 2 per slide) */}
        <div className="flex flex-col space-y-3">
          {diagrams.map((diag) => {
            const showBlue = diag.showBlueCircleOverlay !== false;
            const showTopBox = Boolean(diag.hasTopLeftViolationBox);

            return (
              <div
                key={diag.id}
                className="relative w-full h-[368px] flex items-center justify-center select-none"
              >
                {/* Left Margin Callouts Column (Exact PowerPoint coordinates x=25..152) */}
                <div className="w-[140px] h-full relative shrink-0 pr-2">
                  {/* Top-Left Callout ("This Area is away from 45 Mts Fire Circle") */}
                  {diag.topCalloutText && (
                    <div className="absolute top-[13%] left-0 w-[140px] text-[13.5px] font-bold text-slate-950 leading-[1.3]">
                      {diag.topCalloutText}
                    </div>
                  )}

                  {/* Bottom-Left Callout ("Staircase not Constructed as per OC Drawings & Physical Site Survey.") */}
                  {diag.bottomCalloutText && (
                    <div className="absolute top-[71%] left-0 w-[140px] text-[13.5px] font-bold text-slate-950 leading-[1.3]">
                      {diag.bottomCalloutText}
                    </div>
                  )}
                </div>

                {/* Center Floor Plan & 45m Fire Circle Diagram Image + Vector Blue Overlays */}
                <div className="relative w-[336px] h-[366px] shrink-0 flex items-center justify-center">
                  {diag.imageUrl ? (
                    <img
                      src={diag.imageUrl}
                      alt={diag.title}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full border border-dashed border-slate-300 rounded flex items-center justify-center text-xs text-slate-400 italic text-center p-4">
                      No Fire Circle Diagram uploaded. Upload in Input Form Wizard (Step 6 — Drawings & Images).
                    </div>
                  )}

                  {/* Top-Left Violation Box Overlay (First Level & Second Level) */}
                  {showTopBox && diag.imageUrl && (
                    <div
                      className="absolute pointer-events-none border-[1.8px] border-dashed border-[#2563eb] rounded-md bg-[#3b82f6]/25"
                      style={{
                        left: '21.8%',
                        top: '14.5%',
                        width: '17.2%',
                        height: '9.2%',
                      }}
                    />
                  )}

                  {/* Left Wing 45m Blue Dashed Circle + Shaded Area + Unconstructed Staircase Box */}
                  {showBlue && diag.imageUrl && (
                    <>
                      {/* Shaded Blue Left Wing */}
                      <div
                        className="absolute pointer-events-none bg-[#3b82f6]/25 rounded-xs"
                        style={{
                          left: '10.4%',
                          top: '41.4%',
                          width: '13.8%',
                          height: '35.4%',
                        }}
                      />
                      {/* Dashed Blue Box around Unconstructed Left Staircase */}
                      <div
                        className="absolute pointer-events-none border-[1.8px] border-dashed border-[#1d4ed8] rounded-md"
                        style={{
                          left: '18.2%',
                          top: '58.2%',
                          width: '14.8%',
                          height: '10.6%',
                        }}
                      />
                      {/* Large Dashed Blue 45m Circle */}
                      <div
                        className="absolute pointer-events-none border-[2px] border-dashed border-[#2563eb] rounded-full"
                        style={{
                          left: '0.4%',
                          top: '37.0%',
                          width: '53.6%',
                          height: '48.4%',
                        }}
                      />
                    </>
                  )}
                </div>

                {/* Right Margin Diagram Title (Bottom-Right, underlined bold) */}
                <div className="flex-1 h-full relative pl-1">
                  <div className="absolute bottom-[10px] left-[-18px] right-0 text-[13.5px] font-bold text-slate-950 underline decoration-slate-900 underline-offset-2 leading-[1.3]">
                    {diag.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Inference Block (Reference Slide 34) */}
        {showInference && inferenceText && (
          <div className="mt-8 pl-1 pr-4 font-sans">
            <h4 className="font-heading text-[15.5px] font-bold text-[#43637D] underline decoration-[#43637D] underline-offset-2 uppercase tracking-tight">
              INFERENCE:
            </h4>
            <ul className="mt-2 list-disc pl-6 font-sans">
              <li className="font-sans text-[14px] font-medium text-slate-900 leading-relaxed">
                {inferenceText}
              </li>
            </ul>
          </div>
        )}
      </div>
    </SlideShell>
  );
};
