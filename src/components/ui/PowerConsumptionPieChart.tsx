'use client';

import React from 'react';
import { PowerConsumptionItem } from '@/lib/types';
import { computeConsumptionPercentages } from '@/lib/mep-electrical-data';

interface PowerConsumptionPieChartProps {
  rows: PowerConsumptionItem[];
  size?: number;
  showLegend?: boolean;
  className?: string;
}

export const PowerConsumptionPieChart: React.FC<PowerConsumptionPieChartProps> = ({
  rows,
  size = 280,
  showLegend = false,
  className = '',
}) => {
  const slices = computeConsumptionPercentages(rows);
  const total = slices.reduce((sum, s) => {
    const val = typeof s.kwh === 'number' ? s.kwh : parseFloat(String(s.kwh || 0).replace(/,/g, ''));
    return sum + (isNaN(val) ? 0 : val);
  }, 0);

  if (total === 0 || slices.length === 0) {
    return (
      <div
        className={`flex items-center justify-center border border-dashed border-slate-300 rounded-full bg-slate-50 text-slate-400 text-xs ${className}`}
        style={{ width: size, height: size }}
      >
        No consumption data
      </div>
    );
  }

  const center = size / 2;
  const radius = (size / 2) * 0.88;
  let currentAngle = -90; // Start at 12 o'clock

  const pathData: Array<{
    d: string;
    color: string;
    label: string;
    kwh: number | string;
    pctStr: string;
    midAngle: number;
    textX: number;
    textY: number;
    pct: number;
  }> = [];

  slices.forEach((slice) => {
    const angle = (slice.percentageNum / 100) * 360;
    if (angle <= 0) return;

    const startAngleRad = (currentAngle * Math.PI) / 180;
    const endAngleRad = ((currentAngle + angle) * Math.PI) / 180;
    const midAngleRad = ((currentAngle + angle / 2) * Math.PI) / 180;

    const x1 = center + radius * Math.cos(startAngleRad);
    const y1 = center + radius * Math.sin(startAngleRad);
    const x2 = center + radius * Math.cos(endAngleRad);
    const y2 = center + radius * Math.sin(endAngleRad);

    const largeArc = angle > 180 ? 1 : 0;

    // Handle full circle
    let d = '';
    if (angle >= 359.9) {
      d = `M ${center} ${center - radius} A ${radius} ${radius} 0 1 1 ${center - 0.001} ${center - radius} Z`;
    } else {
      d = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    }

    // Position for text label (approx 65% out from center)
    const labelRadius = radius * 0.68;
    const textX = center + labelRadius * Math.cos(midAngleRad);
    const textY = center + labelRadius * Math.sin(midAngleRad);

    pathData.push({
      d,
      color: slice.color,
      label: slice.area,
      kwh: slice.kwh,
      pctStr: slice.percentageStr,
      midAngle: currentAngle + angle / 2,
      textX,
      textY,
      pct: slice.percentageNum,
    });

    currentAngle += angle;
  });

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible drop-shadow-xs"
      >
        <g>
          {pathData.map((slice, i) => (
            <path
              key={i}
              d={slice.d}
              fill={slice.color}
              stroke="#ffffff"
              strokeWidth="1.5"
              className="transition-all hover:opacity-90 cursor-pointer"
            >
              <title>{`${slice.label}: ${slice.kwh} kWH (${slice.pctStr})`}</title>
            </path>
          ))}

          {/* Labels on slices with >= 5% share */}
          {pathData.map((slice, i) => {
            if (slice.pct < 5) return null;
            const dynamicFontSize = slice.pct >= 15 ? Math.max(12, Math.round(size * 0.048)) : Math.max(10.5, Math.round(size * 0.040));
            return (
              <text
                key={`txt-${i}`}
                x={slice.textX}
                y={slice.textY}
                fill="#ffffff"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={dynamicFontSize}
                fontWeight="800"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}
                className="font-sans pointer-events-none drop-shadow-md"
              >
                {slice.pct >= 10 ? `${slice.label.replace('Mall Feeder', 'Feeder')} ${slice.pctStr}` : slice.pctStr}
              </text>
            );
          })}
        </g>
      </svg>

      {showLegend && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-3 w-full max-w-[280px] text-[10.5px] font-sans">
          {slices.map((s, idx) => (
            <div key={idx} className="flex items-center space-x-1.5 truncate">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span className="truncate text-slate-700 font-medium">
                {s.area}: <strong className="text-slate-900">{s.percentageStr}</strong>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
