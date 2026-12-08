import React from 'react';
import { SlideShell } from './SlideShell';
import { RiskObservation, EquipmentSummaryRow } from '@/lib/types';
import { EquipmentSummaryTable } from './SlideEquipmentSummary';

export const RISK_COLOR_MAP: Record<string, string> = {
  High: '#DC2626',
  Medium: '#D97706',
  Low: '#16A34A',
  'For Information': '#2563EB',
  Informational: '#2563EB',
};

export function resolveRiskFillColor(row: Partial<RiskObservation>): string {
  if (row.riskColor && row.riskColor.trim().startsWith('#')) {
    return row.riskColor.trim();
  }
  const r = (row.risk || row.riskRating || 'Low').trim();
  if (r.toLowerCase().includes('high')) return RISK_COLOR_MAP.High;
  if (r.toLowerCase().includes('med')) return RISK_COLOR_MAP.Medium;
  if (r.toLowerCase().includes('info')) return RISK_COLOR_MAP['For Information'];
  return RISK_COLOR_MAP.Low;
}

interface SlideExecutiveSummaryProps {
  observations: RiskObservation[];
  sectionCategory?: string;
  sectionCode?: string;
  equipmentRows?: EquipmentSummaryRow[];
  equipmentHeaderLabel?: 'Equipment' | 'System';
  pageNumber?: number;
  totalPages?: number;
}

export const SlideExecutiveSummary: React.FC<SlideExecutiveSummaryProps> = ({
  observations = [],
  sectionCategory = 'ARCHITECTURE',
  sectionCode,
  equipmentRows,
  equipmentHeaderLabel,
  pageNumber,
  totalPages,
}) => {
  const hasEquipmentTable = Array.isArray(equipmentRows) && equipmentRows.length > 0;
  const totalCombinedRows = observations.length + (equipmentRows?.length || 0);
  const isCombinedCrowded = hasEquipmentTable && totalCombinedRows >= 10;
  // Determine section code letter (e.g. 'B' for ARCHITECTURE, 'C' for MEP, or from first row)
  const resolvedCode =
    sectionCode ||
    observations[0]?.sectionCode ||
    (sectionCategory.toUpperCase().includes('ARCH') ? 'B' : 'C');

  // Compute rowSpan for consecutive identical non-empty Way Forward texts (matching Reference Slide 14)
  const wayForwardSpans: number[] = new Array(observations.length).fill(1);
  for (let i = 0; i < observations.length; i++) {
    if (wayForwardSpans[i] === 0) continue;
    const currentWf = (observations[i]?.wayForward || observations[i]?.recommendation || '').trim();
    if (!currentWf) continue;
    let span = 1;
    while (
      i + span < observations.length &&
      (observations[i + span]?.wayForward || observations[i + span]?.recommendation || '').trim() ===
        currentWf &&
      currentWf.length > 35
    ) {
      wayForwardSpans[i + span] = 0;
      span++;
    }
    wayForwardSpans[i] = span;
  }

  return (
    <SlideShell
      sectionNumber="02"
      sectionTitle="Executive Summary"
      slideSubtitle={`Key Observations Summary Table — ${sectionCategory}`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full -mx-1 font-sans">
        <div className={`flex flex-col ${isCombinedCrowded ? 'space-y-1' : 'space-y-2.5'}`}>
          {/* Top Heading + 4-Level Risk Legend Bar (shown only when risk observations exist on this page) */}
          <div className="flex items-end justify-between px-0.5 flex-none">
            <h3 className="font-heading text-[19px] font-bold text-[#43637D] tracking-tight leading-none">
              Key observations summary:
            </h3>

            {observations.length > 0 && (
              <div className="flex items-center border border-slate-300 rounded-xs overflow-hidden shadow-2xs font-sans text-[12.5px] font-bold uppercase tracking-wider">
                <div
                  className="px-4 py-1.5 text-white text-center min-w-[68px]"
                  style={{ backgroundColor: '#DC2626' }}
                >
                  HIGH
                </div>
                <div
                  className="px-4 py-1.5 text-white text-center min-w-[76px]"
                  style={{ backgroundColor: '#D97706' }}
                >
                  MEDIUM
                </div>
                <div
                  className="px-4 py-1.5 text-white text-center min-w-[68px]"
                  style={{ backgroundColor: '#16A34A' }}
                >
                  LOW
                </div>
                <div
                  className="px-4 py-1.5 text-white text-center min-w-[120px]"
                  style={{ backgroundColor: '#2563EB' }}
                >
                  FOR INFORMATION
                </div>
              </div>
            )}
          </div>

          {/* Main Observations Summary Grid Table — Balanced Prominent Typography */}
          <div className="overflow-hidden border border-slate-300 bg-white shadow-xs font-sans">
            <table className="w-full text-left border-collapse table-fixed">
              <thead>
                {/* Header Row with same color (#43637d) as the SlideShell side border */}
                <tr
                  className={`text-white font-bold tracking-wide font-sans uppercase ${
                    isCombinedCrowded ? 'text-[12.5px]' : 'text-[14.2px]'
                  }`}
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th
                    className={`${
                      isCombinedCrowded ? 'py-1 px-2' : 'py-2.5 px-2'
                    } w-[52px] text-center border border-slate-300/80 leading-tight`}
                  >
                    Sl.
                    <br />
                    No.
                  </th>
                  <th
                    className={`${
                      isCombinedCrowded ? 'py-1 px-3' : 'py-2.5 px-3'
                    } w-[47%] text-center border border-slate-300/80`}
                  >
                    Description
                  </th>
                  <th
                    className={`${
                      isCombinedCrowded ? 'py-1 px-3' : 'py-2.5 px-3'
                    } w-[38%] text-center border border-slate-300/80`}
                  >
                    Way Forward
                  </th>
                  <th
                    className={`${
                      isCombinedCrowded ? 'py-1 px-2' : 'py-2.5 px-2'
                    } w-[76px] text-center border border-slate-300/80`}
                  >
                    Risk
                  </th>
                </tr>
              </thead>

              <tbody
                className={`${
                  isCombinedCrowded
                    ? 'text-[13.5px]'
                    : observations.length <= 4
                    ? 'text-[14.8px]'
                    : observations.length <= 7
                    ? 'text-[14.2px]'
                    : observations.length <= 10
                    ? 'text-[13.8px]'
                    : 'text-[13.5px]'
                } text-slate-800`}
              >
                {/* Category Sub-header Row (e.g. B | ARCHITECTURE, D | MEP – Fire Fighting System) */}
                <tr className="bg-slate-100 font-extrabold text-[#1B2A4A]">
                  <td
                    className={`${
                      isCombinedCrowded ? 'py-0.5 px-2 text-[12.5px]' : 'py-2 px-2 text-[14.2px]'
                    } text-center border border-slate-300`}
                  >
                    {resolvedCode}
                  </td>
                  <td
                    colSpan={3}
                    className={`${
                      isCombinedCrowded ? 'py-0.5 px-3 text-[12.5px]' : 'py-2 px-3 text-[14.2px]'
                    } tracking-wide border border-slate-300`}
                  >
                    {sectionCategory}
                  </td>
                </tr>

                {observations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-10 text-center text-slate-400 italic border border-slate-300 text-sm"
                    >
                      No observations recorded for {sectionCategory}. Add rows in the Input Form Wizard.
                    </td>
                  </tr>
                ) : (
                  observations.map((row, idx) => {
                    const descText =
                      row.description ||
                      row.observation ||
                      (row as any).observationText ||
                      '';
                    const wfText =
                      row.wayForward ||
                      row.recommendation ||
                      '';
                    const fillColor = resolveRiskFillColor(row);
                    const wfSpan = wayForwardSpans[idx];
                    const rowPy = isCombinedCrowded
                      ? 'py-0.5'
                      : observations.length <= 7
                      ? 'py-3'
                      : observations.length <= 10
                      ? 'py-2.5'
                      : observations.length <= 14
                      ? 'py-2'
                      : 'py-1';
                    const minH = isCombinedCrowded
                      ? 'min-h-[18px]'
                      : observations.length <= 7
                      ? 'min-h-[46px]'
                      : observations.length <= 10
                      ? 'min-h-[40px]'
                      : observations.length <= 14
                      ? 'min-h-[34px]'
                      : 'min-h-[24px]';
                    const lineLeading = isCombinedCrowded
                      ? 'leading-[1.16]'
                      : observations.length <= 10
                      ? 'leading-[1.45]'
                      : observations.length <= 14
                      ? 'leading-[1.38]'
                      : 'leading-[1.22]';

                    return (
                      <tr key={row.id || idx} className="bg-white">
                        {/* Sl. No. */}
                        <td
                          className={`${rowPy} px-2 text-center font-bold text-slate-900 border border-slate-300 align-middle ${
                            isCombinedCrowded
                              ? 'text-[13.5px]'
                              : observations.length <= 14
                              ? 'text-[14px]'
                              : 'text-[13.5px]'
                          }`}
                        >
                          {row.slNo ?? idx + 1}
                        </td>

                        {/* Description */}
                        <td
                          className={`${rowPy} px-3 ${lineLeading} font-medium text-slate-800 border border-slate-300 align-middle break-words`}
                        >
                          {descText}
                        </td>

                        {/* Way Forward (supports rowSpan when consecutive rows share identical text) */}
                        {wfSpan > 0 && (
                          <td
                            rowSpan={wfSpan}
                            className={`${rowPy} px-3 ${lineLeading} font-medium text-slate-800 border border-slate-300 align-middle break-words`}
                          >
                            {wfText}
                          </td>
                        )}

                        {/* Solid Risk Color Cell (#DC2626, #D97706, #16A34A, #2563EB, or custom manual hex) */}
                        <td
                          className="border border-slate-300 p-0 align-stretch"
                          style={{ backgroundColor: fillColor }}
                          title={`Risk: ${row.risk || row.riskRating || 'Low'} (${fillColor})`}
                        >
                          <div
                            className={`w-full h-full ${minH}`}
                            style={{ backgroundColor: fillColor }}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {hasEquipmentTable && (
            <div className={isCombinedCrowded ? 'pt-0.5' : 'pt-1'}>
              <EquipmentSummaryTable
                rows={equipmentRows!}
                headerColLabel={equipmentHeaderLabel}
                compact={isCombinedCrowded}
              />
            </div>
          )}
        </div>
      </div>
    </SlideShell>
  );
};

