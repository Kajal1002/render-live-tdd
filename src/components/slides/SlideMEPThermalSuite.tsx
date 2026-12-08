'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { MEPElectricalSectionData, MepThermalScanItem } from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { Flame } from 'lucide-react';

interface SlideMEPThermalBaseProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

interface SlideMEPThermalContinuationProps extends SlideMEPThermalBaseProps {
  items: MepThermalScanItem[];
  pageIndex: number;
  totalSubPages: number;
}

/**
 * Returns background color for the temperature cell
 */
export function getTempCellColor(
  item: MepThermalScanItem,
  severity?: string,
  temp?: number | string,
  ambient?: number | string
): string {
  if (item.tempColor && item.tempColor.trim()) {
    return item.tempColor.trim();
  }

  const sev = (item.severity || severity || '').toLowerCase();
  const t = typeof (item.tempC ?? temp) === 'number' ? Number(item.tempC ?? temp) : parseFloat(String(item.tempC ?? temp)) || 0;
  const amb = typeof (item.ambientTempC ?? ambient) === 'number' ? Number(item.ambientTempC ?? ambient) : parseFloat(String(item.ambientTempC ?? ambient)) || 0;
  const delta = t - amb;

  if (sev.includes('severe') || sev.includes('critical') || delta >= 35) {
    return '#800000'; // Severe dark red / maroon matching reference report
  }
  if (sev.includes('high') || delta >= 20) {
    return '#FF4500'; // High bright red-orange matching reference report
  }
  if (sev.includes('alert') || delta >= 10) {
    return '#FFD700'; // Alert yellow/gold matching reference report
  }
  return '#00D000'; // Normal bright green matching reference report
}

/**
 * Returns high-contrast text color based on background luminance
 */
export function getContrastTextColor(hexColor: string): string {
  if (!hexColor || !hexColor.startsWith('#')) return '#000000';
  const c = hexColor.replace('#', '');
  const fullHex = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  const num = parseInt(fullHex, 16);
  if (isNaN(num)) return '#000000';
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luma < 135 ? '#ffffff' : '#000000';
}

/**
 * Circle Graph (Pie Chart) with Legend and Caption matching Reference Slide 106
 */
export const ThermographySummaryPieChart: React.FC<{
  normal: number;
  alert: number;
  high: number;
  severe: number;
}> = ({ normal, alert, high, severe }) => {
  const total = normal + alert + high + severe || 1;
  const normPct = Math.round((normal / total) * 100);
  const alertPct = Math.round((alert / total) * 100);
  const highPct = Math.round((high / total) * 100);
  const severePct = Math.max(0, 100 - normPct - alertPct - highPct);

  // Slices definitions in clockwise order
  const data = [
    { label: 'Normal', count: normal, pct: normPct, color: '#00D000', textColor: '#000000' },
    { label: 'Alert', count: alert, pct: alertPct, color: '#FFD700', textColor: '#000000' },
    { label: 'High', count: high, pct: highPct, color: '#FF4500', textColor: '#FFFFFF' },
    { label: 'Severe', count: severe, pct: severePct, color: '#800000', textColor: '#FFFFFF' },
  ];

  const cx = 105;
  const cy = 105;
  const r = 92;

  let currentAngle = -Math.PI / 2;

  const paths = data.map((d) => {
    if (d.count <= 0) return null;
    const sliceAngle = (d.count / total) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    currentAngle = endAngle;

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);

    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    const pathD = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    const midAngle = (startAngle + endAngle) / 2;
    const labelR = r * 0.65;
    const labelX = cx + labelR * Math.cos(midAngle);
    const labelY = cy + labelR * Math.sin(midAngle);

    return {
      pathD,
      color: d.color,
      pct: d.pct,
      labelX,
      labelY,
      textColor: d.textColor,
      label: d.label,
    };
  });

  return (
    <div className="flex flex-col items-center select-none">
      <div className="flex items-center gap-7">
        {/* SVG Pie Chart - Enlarged */}
        <div className="relative w-[210px] h-[210px] shrink-0">
          <svg viewBox="0 0 210 210" className="w-full h-full drop-shadow-2xs">
            {paths.map((p, idx) =>
              p ? (
                <g key={idx}>
                  <path d={p.pathD} fill={p.color} stroke="#ffffff" strokeWidth="1.5" />
                  {p.pct > 3 && (
                    <text
                      x={p.labelX}
                      y={p.labelY + 4.5}
                      fill={p.textColor}
                      fontSize="13.5"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {p.pct}%
                    </text>
                  )}
                </g>
              ) : null
            )}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 text-[13.5px] sm:text-[14px] font-semibold text-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded-2xs" style={{ backgroundColor: '#43637D' }} />
            <span>Summary</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded-2xs" style={{ backgroundColor: '#00D000' }} />
            <span>Normal</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded-2xs" style={{ backgroundColor: '#FFD700' }} />
            <span>Alert</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded-2xs" style={{ backgroundColor: '#FF4500' }} />
            <span>High</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded-2xs" style={{ backgroundColor: '#800000' }} />
            <span>Severe</span>
          </div>
        </div>
      </div>

      <div className="font-bold text-slate-900 text-[14.5px] sm:text-[15px] mt-2.5 tracking-wide">
        Thermography Summary
      </div>
    </div>
  );
};

/**
 * Shared Thermal Scan Table Component
 * - Table header in `#43637D` (matching the right side border color)
 * - Captured Thermal Image column has more width (28%) and edge-to-edge full box coverage
 * - Temp °C cell has full colored background
 * - Continuation slides with 6 rows fit cleanly without cutoff (~170px height)
 * - Continuation slides with fewer rows (e.g. Slide 126 with 2 rows) sit at the upper side without stretching
 */
export const ThermalScanTable: React.FC<{
  items: MepThermalScanItem[];
  isIntroTable?: boolean;
}> = ({ items, isIntroTable = false }) => {
  const rowHeight = isIntroTable ? 186 : 170;

  return (
    <div
      className={`w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs flex flex-col ${
        isIntroTable ? 'flex-1' : 'flex-none'
      }`}
    >
      <table className="w-full border-collapse text-left leading-normal table-fixed">
        <thead>
          <tr className="bg-[#43637D] text-white font-bold text-[13px] sm:text-[13.5px] border-b border-[#355167]">
            <th className="py-2.5 px-1 border-r border-[#547590] w-[3.5%] text-center">Sr. No.</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[13.5%]">Panel Detail</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[15%]">Panel's Feeder</th>
            <th className="py-2.5 px-1 border-r border-[#547590] w-[7%] text-center">Ambient Temp °C</th>
            <th className="py-2.5 px-1 border-r border-[#547590] w-[7%] text-center">Temp °C</th>
            <th className="py-2.5 px-1.5 border-r border-[#547590] w-[28%] text-center">Captured Thermal Image</th>
            <th className="py-2.5 px-2 border-r border-[#547590] w-[13%]">Observation</th>
            <th className="py-2.5 px-2 w-[13%]">Suggested Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-300">
          {items.map((item, idx) => {
            const sr = item.srNo ?? idx + 1;
            const panelName = item.panelDetail || item.panelTag || 'Main LT Panel';
            const feederName = item.panelFeeder || item.location || `Feeder ${sr}`;
            const amb = item.ambientTempC !== undefined ? `${item.ambientTempC}` : '38';
            const tempVal = item.tempC ?? item.maxTempC ?? '41.4';
            const imgUrl = item.thermalImageUrl || item.irImageUrl || `/reference-assets/mep/thermal/thermal_scan_${sr}.png`;

            const cellBg = getTempCellColor(item);
            const textContrast = getContrastTextColor(cellBg);

            return (
              <tr
                key={item.id || idx}
                className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                style={{ height: `${rowHeight}px`, maxHeight: `${rowHeight}px` }}
              >
                {/* Sr. No. */}
                <td className="py-2 px-1 text-center border-r border-slate-300 font-bold text-slate-800 text-[13.5px]">
                  {sr}
                </td>

                {/* Panel Detail */}
                <td className="py-1.5 px-2 border-r border-slate-300 font-bold text-slate-900 text-[13px] sm:text-[13.5px] leading-snug">
                  {panelName}
                </td>

                {/* Panel's Feeder */}
                <td className="py-1.5 px-2 border-r border-slate-300 font-semibold text-slate-900 text-[13px] sm:text-[13.5px] leading-snug">
                  {feederName}
                </td>

                {/* Ambient Temp */}
                <td className="py-1.5 px-1 text-center border-r border-slate-300 font-mono font-bold text-slate-800 text-[13.5px]">
                  {amb}
                </td>

                {/* Temp °C with full colored cell background */}
                <td
                  className="p-0 text-center border-r border-slate-300 align-middle"
                  style={{ backgroundColor: cellBg }}
                >
                  <div
                    className="w-full h-full flex items-center justify-center p-1.5 font-mono font-black text-[14px] sm:text-[14.5px]"
                    style={{ color: textContrast }}
                  >
                    {tempVal}
                  </div>
                </td>

                {/* Captured Thermal Image: Covers full box with wider 28% column */}
                <td className="p-0 border-r border-slate-300 bg-black text-center align-middle overflow-hidden">
                  <div
                    className="w-full h-full flex items-center justify-center bg-black overflow-hidden"
                    style={{ height: `${rowHeight}px` }}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thermal scan ${sr}`}
                      className="w-full h-full object-fill"
                      style={{ height: `${rowHeight}px`, maxHeight: `${rowHeight}px` }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                      }}
                    />
                  </div>
                </td>

                {/* Observation */}
                <td className="py-1.5 px-2 border-r border-slate-300 text-[12px] sm:text-[12.5px] text-slate-800 leading-tight">
                  {item.observation || 'Normal'}
                </td>

                {/* Suggested Action */}
                <td className="py-1.5 px-2 text-[12px] sm:text-[12.5px] text-slate-800 leading-tight font-medium">
                  {item.suggestedAction || item.recommendation || 'No Action Required'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

/**
 * Slide 106: Thermal Inspection Intro & Part 1 Table (Items 1 to 3)
 */
export const SlideMEPThermalIntro: React.FC<SlideMEPThermalBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const th = d.thermalInspection;
  const allScans = th?.scanItems || [];
  if (!th || allScans.length === 0) return null;
  const introScans = allScans.slice(0, 3);

  const normalCount = th?.summaryNormal ?? allScans.filter((s) => (s.severity || '').toLowerCase() === 'normal').length;
  const alertCount = th?.summaryAlert ?? allScans.filter((s) => (s.severity || '').toLowerCase() === 'alert').length;
  const highCount = th?.summaryHigh ?? allScans.filter((s) => (s.severity || '').toLowerCase() === 'high').length;
  const severeCount = th?.summarySevere ?? allScans.filter((s) => {
    const sev = (s.severity || '').toLowerCase();
    return sev === 'severe' || sev === 'critical';
  }).length;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Thermal Inspection of Electrical Panels (ΔT)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between space-y-3">
        {/* Top Header Card: Title, Narrative & Side-by-Side Summary Table & Pie Chart */}
        <div className="bg-white border border-slate-300 rounded-lg p-3.5 shadow-2xs space-y-2.5 flex-none">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
            <h3 className="font-heading text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-wide flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-600 shrink-0" />
              <span>Thermal Inspection of Electrical Panels:</span>
            </h3>
          </div>

          <p className="text-[14.5px] sm:text-[15px] text-slate-800 leading-relaxed font-normal">
            {th.introText ||
              'Thermography is a method of inspecting electrical and mechanical equipment by obtaining heat distribution pictures. It is a non-invasive, non-destructive type of predictive maintenance tool which can monitor the condition of plant machinery and electrical equipment. Thermographic study can be conducted for the plant and machinery even when the plant is operational. The increase in temperature in an electrical circuit could be due to loose connections or a worn bearing in the case of mechanical equipment. By observing the heat patterns in operational system components, faults can be located, and their seriousness evaluated.'}
          </p>

          {/* Side-by-Side: Summary Table (Left) & Circle Graph (Right) matching Reference Slide 106 */}
          <div className="pt-2 flex items-center justify-between gap-8 border-t border-slate-200">
            {/* Left: Summary Table with Header in #43637D */}
            <div className="w-[42%] flex flex-col justify-center">
              <table className="w-full border-collapse border border-[#43637D] text-[14px] sm:text-[14.5px] bg-white shadow-2xs">
                <thead>
                  <tr className="bg-[#43637D] text-white font-bold">
                    <th colSpan={2} className="py-2 px-3 text-center tracking-wide text-[14.5px] sm:text-[15px]">
                      Summary
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 px-4 border-r border-slate-300 font-semibold text-slate-800">Normal</td>
                    <td className="py-2 px-4 text-center font-bold font-mono text-slate-900">{normalCount}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 px-4 border-r border-slate-300 font-semibold text-slate-800">Alert</td>
                    <td className="py-2 px-4 text-center font-bold font-mono text-slate-900">{alertCount}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 px-4 border-r border-slate-300 font-semibold text-slate-800">High</td>
                    <td className="py-2 px-4 text-center font-bold font-mono text-slate-900">{highCount}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 px-4 border-r border-slate-300 font-semibold text-slate-800">Severe</td>
                    <td className="py-2 px-4 text-center font-bold font-mono text-slate-900">{severeCount}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Right: Pie Chart + Legend */}
            <div className="w-[58%] flex items-center justify-center">
              <ThermographySummaryPieChart
                normal={normalCount}
                alert={alertCount}
                high={highCount}
                severe={severeCount}
              />
            </div>
          </div>
        </div>

        {/* Bottom: Table Part 1 (First 3 Items) */}
        <div className="flex-1 min-h-0 flex flex-col justify-end">
          <ThermalScanTable items={introScans} isIntroTable={true} />
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slides 107 to 124: Thermal Inspection Continuation Slides (6 items per page)
 * - Upper-aligned (`justify-start`)
 * - Fixed row heights: even with 2 rows (like Slide 126), rows stay at 170px without stretching
 */
export const SlideMEPThermalContinuation: React.FC<SlideMEPThermalContinuationProps> = ({
  sectionNumber = '04',
  items,
  pageIndex,
  totalSubPages,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={`Electrical Audit: Thermal Inspection of Electrical Panels (Page ${pageIndex} of ${totalSubPages})`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <ThermalScanTable items={items} isIntroTable={false} />
      </div>
    </SlideShell>
  );
};
