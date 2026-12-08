import React from 'react';

interface SlideSectionDividerProps {
  sectionNumber: string;
  sectionTitle: string;
  photoUrl?: string;
  subtitle?: string;
  pageNumber?: number;
  totalPages?: number;
  consultantLogoUrl?: string;
  consultantName?: string;
}

export const SlideSectionDivider: React.FC<SlideSectionDividerProps> = ({
  sectionNumber,
  sectionTitle,
  photoUrl,
  subtitle,
  pageNumber,
  totalPages,
  consultantLogoUrl,
  consultantName,
}) => {
  const hasRealPhoto = Boolean(
    photoUrl && photoUrl.trim() !== '' && !photoUrl.includes('/sample-media/')
  );
  const formattedSecNum = sectionNumber.padStart(2, '0');

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{
        width: '905px',
        height: '1280px',
        minWidth: '905px',
        minHeight: '1280px',
        maxWidth: '905px',
        maxHeight: '1280px',
      }}
    >
      {/* Signature VVA Architecture Section Divider */}
      <div
        className={`relative w-full h-full ${
          hasRealPhoto ? 'bg-[#162338] text-white' : 'bg-white text-slate-900'
        } overflow-hidden`}
      >
        {hasRealPhoto ? (
          <>
            {/* Full-bleed User-Uploaded Photo */}
            <img
              src={photoUrl}
              alt={`Section ${formattedSecNum} Background`}
              className="absolute inset-0 w-full h-full object-cover filter brightness-[0.85] contrast-[1.05]"
              crossOrigin="anonymous"
            />
            {/* Ambient Dark Gradient Layer for Contrast & Polish */}
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/80 via-slate-900/40 to-transparent pointer-events-none" />
          </>
        ) : (
          /* Clean Professional Architectural Minimalist White Canvas */
          <div className="absolute inset-0 bg-white pointer-events-none">
            {/* Subtle, refined architectural blueprint grid */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: 'radial-gradient(#43637D 1.2px, transparent 1.2px)',
                backgroundSize: '24px 24px',
              }}
            />
          </div>
        )}

        {/* Elegant Inset Architectural Frame */}
        <div
          className={`absolute top-12 left-12 right-12 bottom-12 border ${
            hasRealPhoto ? 'border-white/40' : 'border-slate-300'
          } pointer-events-none z-10`}
        />

        {/* Left Signature VVA Dark Slate Block with Gold Accents (Docked to left edge) */}
        <div
          className={`absolute left-0 z-20 shadow-xl flex flex-col justify-between ${
            hasRealPhoto
              ? 'border-y border-r border-slate-700/50'
              : 'border-y border-r border-[#334e63]'
          }`}
          style={{
            top: '34%',
            width: '64%',
            minHeight: '300px',
            backgroundColor: '#43637D', // Signature VVA Dark Slate
            borderLeft: '8px solid #C8962E', // Signature VVA Gold
          }}
        >
          <div className="p-10 pt-9">
            {/* Section Number */}
            <div className="font-heading text-[52px] font-black text-[#C8962E] tracking-tight leading-none mb-3 drop-shadow-sm">
              {formattedSecNum}
            </div>

            {/* Section Title */}
            <h1 className="font-heading text-[32px] font-extrabold text-white tracking-wide leading-tight max-w-md">
              {sectionTitle}
            </h1>

            {subtitle && (
              <p className="font-sans text-[13.5px] text-slate-100 mt-3 font-normal max-w-md leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Right: Transparent Official Logo */}
        <div className="absolute bottom-12 right-12 z-20 flex items-center gap-3 pr-6 pb-2 pointer-events-auto">
          <div className="flex items-center p-2">
            <img
              src={consultantLogoUrl || '/vva-logo.png'}
              alt={consultantName || 'VVA Design Studio'}
              className="h-24 max-w-[250px] object-contain"
              crossOrigin="anonymous"
            />
          </div>
        </div>

        {/* Subtle Page Number in bottom border */}
        {pageNumber !== undefined && totalPages !== undefined && (
          <div
            className={`absolute bottom-6 left-12 z-20 font-sans text-[12px] font-medium ${
              hasRealPhoto ? 'text-white/90' : 'text-slate-500'
            } tracking-wider`}
          >
            Page {pageNumber} of {totalPages}
          </div>
        )}
      </div>
    </div>
  );
};
