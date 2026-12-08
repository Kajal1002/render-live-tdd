'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';

interface WaveformItem {
  id: string;
  transformer: string;
  parameter: string;
  imageUrl: string;
  caption?: string;
}

interface SlideMEPPowerQualityWaveformsProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  waveforms?: WaveformItem[];
  pageIndex?: number;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPPowerQualityWaveforms: React.FC<SlideMEPPowerQualityWaveformsProps> = ({
  sectionNumber = '04',
  data,
  waveforms,
  pageIndex = 0,
  pageNumber,
  totalPages,
}) => {
  const d = data;
  const allWaveforms =
    waveforms ||
    d?.powerQuality?.waveformImages ||
    [];

  if (allWaveforms.length === 0) return null;

  // Exactly 2 waveform graphs per slide matching Slides 75-85
  const startIndex = pageIndex * 2;
  const pageGraphs = allWaveforms.slice(startIndex, startIndex + 2);

  const hasTwoHeaders =
    pageGraphs.length > 1 && pageGraphs[0].transformer !== pageGraphs[1].transformer;
  const imgHeightClass = hasTwoHeaders
    ? 'h-[420px]'
    : pageGraphs.length === 1
    ? 'h-[460px]'
    : 'h-[445px]';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Power Quality Waveforms & Harmonic Load Profiles"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      {/* Clean open canvas matching Reference Presentation - justify-start keeps single waveform at the top */}
      <div className="flex flex-col h-full justify-start font-sans select-none overflow-hidden text-slate-800">
        {pageGraphs.map((graph, idx) => {
          const showTransformerHeader =
            idx === 0 || (idx > 0 && graph.transformer !== pageGraphs[idx - 1].transformer);

          return (
            <div
              key={graph.id || idx}
              className={`w-full flex flex-col ${idx > 0 ? (hasTwoHeaders ? 'mt-5' : 'mt-7') : ''}`}
            >
              {/* Transformer Subheader: e.g. "Load profile for Transformer no-1 :" or "Load profile for Transformer no-2 :" */}
              {showTransformerHeader && (
                <h3 className="font-heading text-[16px] sm:text-[17px] font-bold text-[#1B365D] tracking-tight mb-2">
                  Load profile for {graph.transformer} :
                </h3>
              )}

              {/* Parameter Name: e.g. Voltage:, %Thdv:: */}
              <div className="text-[13.5px] sm:text-[14px] font-bold text-slate-800 mb-1.5">
                {graph.parameter.endsWith(':') ? graph.parameter : `${graph.parameter} :`}
              </div>

              {/* Waveform Image Container - prominent large height matching reference */}
              <div
                className={`w-full ${imgHeightClass} border border-slate-300 bg-white flex items-center justify-center overflow-hidden`}
              >
                <img
                  src={graph.imageUrl || '/reference-assets/mep/slide_75_img_1.png'}
                  alt={`${graph.transformer} - ${graph.parameter}`}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          );
        })}
      </div>
    </SlideShell>
  );
};
