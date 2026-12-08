import React from 'react';

interface SlideDisclaimerProps {
  pageNumber?: number;
  totalPages?: number;
  consultantLogoUrl?: string;
  consultantName?: string;
}

export const SlideDisclaimer: React.FC<SlideDisclaimerProps> = ({
  consultantLogoUrl,
  consultantName,
}) => {
  return (
    <div
      className="relative bg-[#43637d] text-white flex flex-col justify-between overflow-hidden shadow-2xl rounded-sm border border-slate-700 select-none p-12 font-sans"
      style={{
        width: '905px',
        height: '1280px',
        minWidth: '905px',
        minHeight: '1280px',
      }}
    >
      {/* Outer White Frame Line matching reference slide */}
      <div className="absolute inset-8 border border-white/40 pointer-events-none rounded-sm"></div>

      {/* Top Section with Prominent Transparent Logo */}
      <div className="relative z-10 flex items-start justify-end px-4 pt-6">
        <div className="flex items-center">
          <img
            src={consultantLogoUrl || '/vva-logo.png'}
            alt={consultantName || 'VVA Design Studio'}
            className="h-24 max-w-[250px] object-contain"
          />
        </div>
      </div>

      {/* Center Watermark & Brand Accent */}
      <div className="relative z-10 my-auto flex flex-col items-center text-center px-8">
        <div className="w-24 h-1 bg-[#C8962E] mb-6 rounded-full"></div>
        <span className="font-heading text-3xl font-extrabold tracking-wider text-white mb-2">
          Accelerating success.
        </span>
        <span className="font-sans text-xs uppercase tracking-[0.2em] text-slate-200 font-semibold">
          {consultantName || 'VVA Design Studio'} • Comprehensive Engineering Assessment
        </span>
      </div>

      {/* Bottom Section */}
      <div className="relative z-10 px-4 pb-4">
        <div className="bg-[#43637d] p-8 rounded-xl border border-white/25 text-justify space-y-3 shadow-xl font-sans">
          <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#C8962E]">
            Important Notice & Limitation of Liability
          </h4>
          <p className="font-sans text-xs leading-relaxed text-slate-200 font-normal">
            This document has been prepared by {consultantName || 'VVA Design Studio'} for general information and business purposes only. While every reasonable effort has been made to ensure the accuracy and relevance of the information presented, {consultantName || 'VVA Design Studio'} does not guarantee its completeness, accuracy, or suitability for any particular purpose.
          </p>
          <p className="font-sans text-xs leading-relaxed text-slate-200 font-normal">
            Recipients are advised to conduct their own independent assessment and verify engineering assumptions before relying on any information contained herein. {consultantName || 'VVA Design Studio'} accepts no liability for any loss or damage arising from such reliance. All content, designs, photographs, architectural layouts, and engineering data remain the exclusive intellectual property of {consultantName || 'VVA Design Studio'} unless otherwise stated.
          </p>
          <div className="pt-4 border-t border-white/20 flex items-center justify-end text-[11px] text-slate-300 font-sans">
            <span>© 2026 {consultantName || 'VVA Design Studio'}. All rights reserved.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
