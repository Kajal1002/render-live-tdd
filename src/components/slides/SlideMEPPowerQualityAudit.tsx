'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData } from '@/lib/types';

interface SlideMEPPowerQualityAuditProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPPowerQualityAudit: React.FC<SlideMEPPowerQualityAuditProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data;
  const pq = d?.powerQuality;
  if (!pq || (!pq.summaryRows?.length && !pq.observations?.length && !pq.introText)) {
    return null;
  }

  const rows = pq?.summaryRows || [];
  const observations = pq?.observations || [];
  const recommendations =
    pq?.recommendations ||
    'It is recommended to reduce and limit the harmonics level by installing the harmonic filter for the load of transformer no-1.';

  // Split introText into paragraphs
  const introParagraphs = pq?.introText
    ? pq.introText.split('\n\n').filter(Boolean)
    : [
        "Power quality refers to electric power that drives an electrical load and the load's ability to function properly. Without proper power quality, an electrical device (or load) may malfunction, fail prematurely, or not operate at all.",
        "Power quality analysis is a process that determines the overall safety and efficiency of a building or facility's power supply. This process determines power quality by analyzing both power flow and related factors such as grounding and harmonics.",
        "In power distribution problems such as harmonic distortion, voltage variation, and poor power factor occur regardless of the size of a facility. These events generate from inside a facility, from neighboring buildings, or directly from the power company.",
      ];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Power Quality Analysis & Harmonic Distortion Measurements"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between py-1">
        {/* Top Section: Power Quality Analysis Heading, 3 Paragraphs & Meter Photo */}
        <div>
          <h2 className="text-[22px] sm:text-[23px] font-bold text-[#1B365D] tracking-tight mb-3">
            Power Quality Analysis:
          </h2>
          <div className="flex items-start gap-6">
            <div className="flex-1 space-y-3.5 text-[14px] sm:text-[14.5px] text-slate-800 leading-[1.7] font-normal">
              {introParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {pq?.meterImage && (
              <div className="w-[310px] h-[355px] shrink-0 overflow-hidden border border-slate-300 bg-white shadow-xs">
                <img
                  src={pq.meterImage}
                  alt="Power Quality Analyzer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {/* Middle Section: Summary of Recorded Parameters Table */}
        <div className="w-full border border-slate-300 bg-white shadow-2xs my-1">
          {/* Table Header Bar */}
          <div className="bg-[#43637d] text-white py-2.5 text-center font-bold text-[14px] tracking-wide border-b border-[#344f65]">
            Summary of recorded Parameters
          </div>
          <table className="w-full text-center border-collapse text-[13px] sm:text-[13.5px]">
            <thead>
              <tr className="bg-[#43637d] text-white font-bold border-b border-[#344f65]">
                <th className="py-2.5 px-3 text-left w-[18%] border-r border-[#344f65]">Location</th>
                <th className="py-2.5 px-2 w-[16%] border-r border-[#344f65]">Voltage</th>
                <th className="py-2.5 px-2 w-[10%] border-r border-[#344f65]">%Thdv</th>
                <th className="py-2.5 px-2 w-[14%] border-r border-[#344f65]">Current</th>
                <th className="py-2.5 px-2 w-[10%] border-r border-[#344f65]">%Thdi</th>
                <th className="py-2.5 px-2 w-[11%] border-r border-[#344f65]">KW</th>
                <th className="py-2.5 px-2 w-[11%] border-r border-[#344f65]">KVA</th>
                <th className="py-2.5 px-2 w-[10%]">P. F</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                >
                  <td className="py-3.5 px-3 text-left font-semibold text-slate-900 border-r border-slate-200">
                    {row.location}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800 border-r border-slate-200">
                    {row.voltage}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800 border-r border-slate-200">
                    {row.thdv}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800 border-r border-slate-200">
                    {row.current}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800 border-r border-slate-200">
                    {row.thdi}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800 border-r border-slate-200">
                    {row.kw}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800 border-r border-slate-200">
                    {row.kva}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-slate-800">
                    {row.pf}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Section: Observations & Recommendations */}
        <div className="space-y-4">
          <div>
            <h3 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D]">
              Observations:
            </h3>
            <p className="text-[13.5px] sm:text-[14px] text-slate-800 font-medium mt-1 mb-2">
              On the basis of summary of recorded parameters, it is concluded that:
            </p>
            <ul className="space-y-2.5 text-[13.5px] sm:text-[14px] text-slate-800 leading-[1.65]">
              {observations.map((obs, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-bold text-slate-900 mt-0.5">•</span>
                  <span>{obs}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D]">
              Recommendations:
            </h3>
            <p className="text-[13.5px] sm:text-[14px] text-slate-800 leading-[1.7] mt-1">
              {recommendations}
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
