import React from 'react';
import { SlideShell } from './SlideShell';
import { EquipmentSummaryRow } from '@/lib/types';

export interface EquipmentSummaryTableProps {
  rows: EquipmentSummaryRow[];
  headerColLabel?: 'Equipment' | 'System';
  compact?: boolean;
}

export const EquipmentSummaryTable: React.FC<EquipmentSummaryTableProps> = ({
  rows,
  headerColLabel,
  compact = false,
}) => {
  const resolvedHeaderLabel =
    headerColLabel ||
    rows[0]?.headerColLabel ||
    (rows[0]?.group && ['FIRE', 'PLUMB_1', 'PLUMB_2', 'HVAC', 'BMS'].includes(rows[0].group)
      ? 'System'
      : 'Equipment');

  const totalRemarkLines = rows.reduce((acc, r) => {
    const lines = (r.remarks || '').split('\n').map((s) => s.trim()).filter(Boolean).length;
    return acc + Math.max(1, lines);
  }, 0);

  const totalContentLines = rows.reduce((acc, r) => {
    const remLines = (r.remarks || '').split('\n').map((s) => s.trim()).filter(Boolean).length;
    const detLines = (r.details || '').split('\n').map((s) => s.trim()).filter(Boolean).length;
    return acc + Math.max(1, remLines) + Math.max(1, detLines);
  }, 0);

  const isDense = compact || rows.length >= 6 || totalRemarkLines >= 14 || totalContentLines >= 20;
  const isVeryDense = rows.length >= 8 || totalRemarkLines >= 22 || totalContentLines >= 28;

  const renderStatusCell = (val?: boolean | string) => {
    if (val === true || val === 'true') {
      return (
        <span className="text-slate-900 font-extrabold text-[14px]">
          ✓
        </span>
      );
    }
    if (val === false || val === 'false') {
      return (
        <span className="text-red-600 font-extrabold text-[14px]">
          ✕
        </span>
      );
    }
    return (
      <span className="text-slate-800 font-bold text-[11.5px]">
        NA
      </span>
    );
  };

  const cellPy = rows.length <= 4 ? 'py-3' : 'py-2';
  const textSize = rows.length <= 4 ? 'text-[14px]' : 'text-[13px]';

  return (
    <div className="overflow-hidden border border-slate-300 bg-white shadow-xs font-sans">
      <table className="w-full text-left border-collapse table-fixed font-sans">
        <thead>
          <tr
            className="text-white font-bold tracking-wide uppercase"
            style={{ backgroundColor: '#43637D' }}
          >
            <th className="py-2.5 px-2.5 text-[13px] w-[15%] text-center border border-slate-300/80 font-bold uppercase">
              {resolvedHeaderLabel}
            </th>
            <th className="py-2.5 px-2.5 text-[13px] w-[17%] text-center border border-slate-300/80 font-bold uppercase">
              Details
            </th>
            <th className="py-2 px-1 text-[12px] w-[7%] text-center border border-slate-300/80 font-bold uppercase tracking-tight leading-tight">
              Warranty
            </th>
            <th className="py-2 px-1 text-[12px] w-[8%] text-center border border-slate-300/80 font-bold uppercase tracking-tight leading-tight">
              Statutory
              <br />
              Approval
            </th>
            <th className="py-2 px-1 text-[12px] w-[8%] text-center border border-slate-300/80 font-bold uppercase tracking-tight leading-tight">
              Maintenance
              <br />
              Record
            </th>
            <th className="py-2 px-1 text-[12px] w-[8%] text-center border border-slate-300/80 font-bold uppercase tracking-tight leading-tight">
              Visual
              <br />
              Inspection
            </th>
            <th className="py-2.5 px-3 text-[13px] w-[37%] text-center border border-slate-300/80 font-bold uppercase">
              Remark
            </th>
          </tr>
        </thead>
        <tbody className={`${textSize} text-slate-800`}>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="py-8 text-center text-slate-400 italic border border-slate-300"
              >
                No equipment/system summary rows recorded. Add rows in the Input Form Wizard.
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => {
              const remarkLines = (row.remarks || '')
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);

              return (
                <tr
                  key={row.id || idx}
                  className={idx % 2 === 0 ? 'bg-[#dfe6f0]/55' : 'bg-[#eff3f8]/80'}
                >
                  <td className={`${cellPy} px-2.5 font-extrabold text-slate-900 border border-slate-300 align-middle break-words text-[13.5px]`}>
                    {row.equipment}
                  </td>
                  <td className={`${cellPy} px-2.5 font-medium text-slate-800 border border-slate-300 align-middle whitespace-pre-line leading-[1.25] text-[13px] break-words`}>
                    {row.details}
                  </td>
                  <td className={`${cellPy} px-1 text-center border border-slate-300 align-middle`}>
                    {renderStatusCell(row.warranty)}
                  </td>
                  <td className={`${cellPy} px-1 text-center border border-slate-300 align-middle`}>
                    {renderStatusCell(row.statutoryApproval)}
                  </td>
                  <td className={`${cellPy} px-1 text-center border border-slate-300 align-middle`}>
                    {renderStatusCell(row.maintenanceRecord)}
                  </td>
                  <td className={`${cellPy} px-1 text-center border border-slate-300 align-middle`}>
                    {renderStatusCell(row.visualInspection)}
                  </td>
                  <td className={`${cellPy} px-3 font-medium text-slate-800 border border-slate-300 align-middle leading-[1.25] text-[13px] break-words`}>
                    {remarkLines.length > 1 ? (
                      <ul className="list-disc pl-3.5 space-y-0.5 text-[12.8px] leading-[1.22]">
                        {remarkLines.map((line, lIdx) => (
                          <li key={lIdx}>{line.replace(/^[•\-*]\s*/, '')}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="whitespace-pre-line">{row.remarks}</span>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

interface SlideEquipmentSummaryProps {
  rows: EquipmentSummaryRow[];
  subtitle?: string;
  headerColLabel?: 'Equipment' | 'System';
  part?: number;
  totalParts?: number;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideEquipmentSummary: React.FC<SlideEquipmentSummaryProps> = ({
  rows,
  subtitle = 'Equipment & System Statutory, Warranty & Maintenance Summary',
  headerColLabel,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="02"
      sectionTitle="Executive Summary"
      slideSubtitle={subtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full -mx-1">
        <div className="flex flex-col space-y-2">
          <div className="flex items-end justify-between px-0.5 flex-none">
            <h3 className="font-heading text-[18.5px] font-bold text-[#43637D] tracking-tight leading-none">
              Key observations summary:
            </h3>
          </div>

          <EquipmentSummaryTable rows={rows} headerColLabel={headerColLabel} />
        </div>
      </div>
    </SlideShell>
  );
};

