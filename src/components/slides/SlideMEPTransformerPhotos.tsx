'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, TransformerPhotoItem } from '@/lib/types';

interface SlideMEPTransformerPhotosProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  photos?: TransformerPhotoItem[];
  pageIndex?: number;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPTransformerPhotos: React.FC<SlideMEPTransformerPhotosProps> = ({
  sectionNumber = '04',
  data,
  photos,
  pageIndex = 0,
  pageNumber,
  totalPages,
}) => {
  const d = data;
  const allPhotos = photos || d?.transformerPhotos || [];
  if (allPhotos.length === 0) return null;

  // Exactly 6 photos per page (2 columns x 3 rows) matching reference Slide 73
  const startIndex = pageIndex * 6;
  const pagePhotos = allPhotos.slice(startIndex, startIndex + 6);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Transformer Photographic Inspection & Field Evidence"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden pt-1">
        {/* Sub-header line and '6 Photos Documented' removed per user request */}

        {/* 2 x 3 Photo Grid - Maximized photo area */}
        <div className="flex-1 grid grid-cols-2 grid-rows-3 gap-3 min-h-0">
          {pagePhotos.map((photo, idx) => (
            <div
              key={photo.id || idx}
              className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs p-2 justify-between"
            >
              {/* Photo Area */}
              <div className="flex-1 relative bg-slate-900 rounded-lg overflow-hidden min-h-[160px]">
                <img
                  src={photo.imageUrl || '/reference-assets/mep/slide_73_img_0.jpg'}
                  alt={photo.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* Title only underneath photo - descriptions removed per user request */}
              <div className="pt-2 pb-0.5 text-center shrink-0">
                <div className="text-[13px] sm:text-[14px] font-bold text-[#1B2A4A] tracking-tight">
                  {photo.title}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};
