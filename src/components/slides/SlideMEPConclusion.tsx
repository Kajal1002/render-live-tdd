'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, PowerConsumptionChartItem } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

interface SlideMEPConclusionProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
  charts?: PowerConsumptionChartItem[];
  pageIndex?: number;
}

export const SlideMEPConclusion: React.FC<SlideMEPConclusionProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
  charts,
  pageIndex = 0,
}) => {
  const d = data || emptyMEPElectricalSection;
  const allCharts = charts || d.consumptionCharts || [];
  if (allCharts.length === 0) return null;
  
  // Exactly 2 charts per page matching Reference Image 3
  const startIndex = pageIndex * 2;
  const pageCharts = allCharts.slice(startIndex, startIndex + 2);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Engineering Audit: Power Consumption Conclusion & HVAC Optimization"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      {/* Clean open canvas matching Reference Image 5 */}
      <div className="flex flex-col h-full justify-start font-sans select-none overflow-hidden pt-1 pb-2 px-3 space-y-7">
        {pageCharts.map((chartItem, idx) => (
          <div
            key={chartItem.id || idx}
            className="w-full flex flex-col shrink-0"
          >
            {/* Chart Title - Centered Bold Navy matching Reference Image 5 */}
            <h3 className="font-heading text-center text-[22px] sm:text-[23px] font-bold text-[#1B365D] tracking-tight mb-2 shrink-0">
              {chartItem.title}
            </h3>

            {/* Chart Graphic Area - Prominent height matching reference */}
            <div className="w-full flex items-center justify-center h-[350px] shrink-0">
              {chartItem.image ? (
                <img
                  src={chartItem.image}
                  alt={chartItem.title}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <ReactiveSvgLineChart chart={chartItem} />
              )}
            </div>

            {/* Conclusion text directly underneath chart */}
            <div className="mt-2.5 shrink-0">
              <div className="font-bold text-[#1B365D] text-[15px] leading-snug mb-1">
                Conclusion:
              </div>
              <p className="text-[13px] sm:text-[13.5px] text-slate-800 leading-relaxed font-normal">
                {chartItem.conclusion}
              </p>
            </div>
          </div>
        ))}
      </div>
    </SlideShell>
  );
};

// Clean reactive SVG Line Chart component matching reference PPTX
function ReactiveSvgLineChart({ chart }: { chart: PowerConsumptionChartItem }) {
  const labels = chart.labels || ['Apr 23', 'May 23', 'Jun 23', 'Jul 23', 'Aug 23'];
  const seriesList = chart.series || [];

  if (seriesList.length === 0) {
    return <div className="text-xs text-slate-400">No chart data available</div>;
  }

  // Calculate scales
  let allVals: number[] = [];
  seriesList.forEach((s) => allVals.push(...s.values));
  const maxVal = Math.max(...allVals, 100);
  
  // Custom round max and ticks matching reference image 5
  let roundedMax = 6000;
  let steps = 6;
  if (maxVal > 500000) {
    roundedMax = 900000;
    steps = 9;
  } else if (maxVal > 100000) {
    roundedMax = Math.ceil(maxVal / 100000) * 100000;
    steps = 6;
  } else if (maxVal > 5000) {
    roundedMax = 6000;
    steps = 6;
  } else if (maxVal > 1000) {
    roundedMax = Math.ceil(maxVal / 500) * 500;
    steps = 6;
  } else {
    roundedMax = Math.ceil(maxVal / 100) * 100;
    steps = 5;
  }

  const width = 760;
  const height = 350;
  const padLeft = 85;
  const padRight = 30;
  const padTop = 15;
  const padBottom = 30;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yTicks: number[] = [];
  for (let i = 0; i <= steps; i++) {
    yTicks.push(Math.round((roundedMax / steps) * i));
  }

  const getX = (index: number) => {
    if (labels.length <= 1) return padLeft + chartW / 2;
    return padLeft + (index / (labels.length - 1)) * chartW;
  };

  const getY = (val: number) => {
    return padTop + chartH - (val / roundedMax) * chartH;
  };

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[760px] h-[335px] sm:h-[350px] overflow-visible"
      >
        {/* Y Axis Label */}
        {chart.yAxisLabel && (
          <text
            x={20}
            y={padTop + chartH / 2}
            fill="#1B365D"
            fontSize="13"
            fontWeight="bold"
            textAnchor="middle"
            transform={`rotate(-90 20 ${padTop + chartH / 2})`}
          >
            {chart.yAxisLabel}
          </text>
        )}

        {/* Gridlines & Y-ticks */}
        {yTicks.map((tickVal, i) => {
          const y = getY(tickVal);
          return (
            <g key={i}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#D1E4FA"
                strokeWidth={1}
              />
              <text
                x={padLeft - 12}
                y={y + 4}
                fill="#334155"
                fontSize="11.5"
                fontWeight="500"
                textAnchor="end"
                fontFamily="sans-serif"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {/* X Axis Base Line */}
        <line
          x1={padLeft}
          y1={padTop + chartH}
          x2={width - padRight}
          y2={padTop + chartH}
          stroke="#D1E4FA"
          strokeWidth={1}
        />

        {/* X Axis Labels */}
        {labels.map((lbl, i) => {
          const x = getX(i);
          return (
            <g key={i}>
              <text
                x={x}
                y={padTop + chartH + 18}
                fill="#334155"
                fontSize="11.5"
                fontWeight="500"
                textAnchor="middle"
              >
                {lbl}
              </text>
            </g>
          );
        })}

        {/* Series Lines */}
        {seriesList.map((series, sIdx) => {
          const color = series.color || (sIdx === 0 ? '#1B2A4A' : '#00A3E0');
          const points = series.values.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');

          return (
            <g key={sIdx}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
            </g>
          );
        })}
      </svg>

      {/* Legend below chart matching Reference Image 2 */}
      <div className="flex flex-wrap items-center justify-center gap-7 mt-1.5">
        {seriesList.map((series, sIdx) => {
          const color = series.color || (sIdx === 0 ? '#1B2A4A' : '#00A3E0');
          return (
            <div key={sIdx} className="flex items-center gap-2">
              <span
                className="w-6 h-[2.5px] inline-block rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-[12px] font-semibold text-[#1B365D]">
                {series.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
