import React, { createContext, useContext } from 'react';

const ReportBrandingContext = createContext<{
  companyName?: string;
  isSectionStart?: boolean;
  sectionHeaderPhotoUrl?: string;
  sectionHeaderTitle?: string;
}>({});

export const ReportBrandingProvider = ReportBrandingContext.Provider;

interface SlideShellProps {
  sectionNumber?: string;
  sectionTitle?: string;
  slideSubtitle?: string;
  children: React.ReactNode;
  pageNumber?: number;
  totalPages?: number;
  hideHeader?: boolean;
  companyName?: string;
}

export const SlideShell: React.FC<SlideShellProps> = ({
  sectionNumber,
  sectionTitle,
  slideSubtitle,
  children,
  pageNumber,
  totalPages,
  hideHeader = false,
  companyName,
}) => {
  const ctx = useContext(ReportBrandingContext);
  const resolvedCompanyName = (companyName || ctx.companyName || 'VVA Design Studio').trim() || 'VVA Design Studio';
  const resolvedSectionTitle = sectionTitle || ctx.sectionHeaderTitle || 'Technical Due Diligence';
  const headerBgUrl = ctx.sectionHeaderPhotoUrl || '/images/auth-arch-bg.jpg';

  return (
    <div
      className="relative bg-white text-slate-800 flex flex-row overflow-hidden shadow-2xl rounded-xs border border-slate-300 select-none transition-all"
      style={{
        width: '905px',
        height: '1280px',
        minWidth: '905px',
        minHeight: '1280px',
        maxWidth: '905px',
        maxHeight: '1280px',
      }}
    >
      {/* Left / Main Content Container */}
      <div className="flex-1 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-slate-50/40 to-white font-sans">
        {!hideHeader && (
          ctx.isSectionStart ? (
            <div className="relative flex-none h-[168px] w-full overflow-hidden border-b-[3px] border-[#43637d] bg-slate-100">
              <img
                src={headerBgUrl}
                alt={resolvedSectionTitle}
                className="absolute inset-0 w-full h-full object-cover"
                crossOrigin="anonymous"
              />
              <div className="relative z-10 w-[68%] h-full bg-[#43637d]/95 flex flex-col justify-center px-9 py-5">
                {sectionNumber && (
                  <span className="font-heading text-[24px] font-semibold text-white/95 leading-none mb-1.5">
                    {sectionNumber.padStart(2, '0')}
                  </span>
                )}
                <h2 className="font-heading text-[24px] font-normal text-white leading-tight tracking-tight">
                  {resolvedSectionTitle}
                </h2>
              </div>
            </div>
          ) : (
            <div className="flex-none bg-white px-7 pt-5 pb-1.5">
              <h2 className="font-heading font-bold text-[11px] tracking-[0.06em] uppercase text-[#43637d]">
                {resolvedSectionTitle}
              </h2>
            </div>
          )
        )}

        {/* Main Slide Content Area */}
        <div className="flex-1 p-6 overflow-hidden relative flex flex-col font-sans">
          {children}
        </div>

        {/* Slide Footer (page number lives in the right stripe) */}
        <div className="flex-none px-6 py-2 bg-slate-100/90 border-t border-slate-200 flex items-center justify-between text-[11.5px] text-slate-500 font-medium font-sans">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C8962E]"></span>
            <span>{resolvedCompanyName} • Technical Due Diligence Report</span>
          </div>
        </div>
      </div>

      {/* Right Branding Strip matching Reference Report Format */}
      <div className="relative w-9 bg-[#43637d] text-white flex flex-col justify-between items-center py-6 border-l-2 border-[#C8962E]/60 select-none flex-none">
        <div className="flex items-start justify-center w-full select-none">
          <svg width="28" height="460" viewBox="0 0 28 460" className="overflow-visible select-none">
            <text
              x="0"
              y="-17"
              transform="rotate(90)"
              textAnchor="start"
              fill="#C8962E"
              fontSize="10"
              fontWeight="800"
              letterSpacing="0.16em"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {resolvedCompanyName.toUpperCase()}
            </text>
          </svg>
        </div>
        {pageNumber !== undefined && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-sans text-xs font-bold bg-[#C8962E] text-slate-950 w-6 h-6 rounded-full flex items-center justify-center shadow z-10">
            {pageNumber}
          </div>
        )}
        <div className="flex items-center justify-center w-full select-none">
          <svg width="28" height="130" viewBox="0 0 28 130" className="overflow-visible select-none">
            <text
              x="65"
              y="-17"
              transform="rotate(90)"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="9"
              fontWeight="600"
              letterSpacing="0.14em"
              fontFamily="system-ui, -apple-system, sans-serif"
              opacity="0.8"
            >
              CONFIDENTIAL
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
