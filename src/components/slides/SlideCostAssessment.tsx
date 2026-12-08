import React from 'react';
import { SlideShell } from './SlideShell';
import { CostItem, StandardCostAssessmentData } from '@/lib/types';
import {
  computeCostAssessmentTables,
  defaultStandardCostAssessment,
  emptyStandardCostAssessment,
  formatLakhINR,
  STANDARD_COST_ASSESSMENT_NOTES,
} from '@/lib/cost-assessment-data';

interface SlideCostAssessmentProps {
  costs?: CostItem[];
  standardData?: StandardCostAssessmentData;
  sectionNumber?: string;
  onUpdateStandardData?: (updated: StandardCostAssessmentData) => void;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideCostAssessment: React.FC<SlideCostAssessmentProps> = ({
  standardData,
  sectionNumber = '05',
  onUpdateStandardData,
  pageNumber,
  totalPages,
}) => {
  const rawData = standardData || emptyStandardCostAssessment;
  const computed = computeCostAssessmentTables(rawData);

  const handleUpdateCivilRow = (
    idx: number,
    field: 'immediately' | 'goodToHave' | 'directTotal',
    valStr: string
  ) => {
    if (!onUpdateStandardData) return;
    const trimmed = valStr.trim().replace(/,/g, '');
    const parsed = trimmed === '' ? null : Number(trimmed);
    const nextCivil = (rawData.civilRows || []).map(
      (r, i) => {
        if (i !== idx) return r;
        if (field === 'directTotal') {
          return {
            ...r,
            directTotal: Number.isFinite(parsed as number) ? parsed : null,
          };
        }
        return {
          ...r,
          [field]: Number.isFinite(parsed as number) ? parsed : null,
        };
      }
    );
    onUpdateStandardData({
      ...rawData,
      civilRows: nextCivil,
    });
  };

  const handleUpdateMepRow = (
    idx: number,
    field: 'capex' | 'opex',
    valStr: string
  ) => {
    if (!onUpdateStandardData) return;
    const trimmed = valStr.trim().replace(/,/g, '');
    const parsed = trimmed === '' ? 0 : Number(trimmed);
    const nextMep = (rawData.mepRows || []).map(
      (r, i) => {
        if (i !== idx) return r;
        return {
          ...r,
          [field]: Number.isFinite(parsed) ? parsed : 0,
        };
      }
    );
    onUpdateStandardData({
      ...rawData,
      mepRows: nextMep,
    });
  };

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="Cost Assessment"
      slideSubtitle="Cost Assessment & CAPEX / OPEX Summary (In Lakh INR)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col py-2 px-1 select-none space-y-4 font-sans">
        {/* Top Heading & Subtitle (Standard VVA Format, no banner image) */}
        <div className="space-y-1">
          <h3 className="font-heading font-bold text-[#43637d] text-[15px] tracking-tight">
            Cost Assessment:
          </h3>
          <p className="font-sans text-slate-700 text-[12px] font-normal leading-relaxed">
            The cost assessment is based on site visit and documents received.
          </p>
        </div>

          {/* TABLE 1: Standard Civil / Approval / Architecture / Structure Table */}
          <div className="w-full overflow-hidden font-sans">
            <table className="w-full border-collapse border border-slate-500 text-[12px]">
              <thead>
                <tr className="bg-[#43637d] text-white font-semibold">
                  <th className="border border-slate-500 py-2.5 px-2 w-[64px] text-center font-semibold">
                    Sl. No.
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 text-center">
                    Particulars
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 w-[170px] text-center">
                    Immediately
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 w-[185px] text-center leading-tight">
                    Good to have/
                    <br />
                    upgradation
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 w-[170px] text-center leading-tight">
                    Total
                    <br />
                    (In Lakh INR)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white text-slate-900">
                {computed.civilRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="border border-slate-500 py-6 text-center text-slate-400 italic font-normal text-xs">
                      No Civil, Approval or Architecture cost items recorded yet. Add rows in the input wizard.
                    </td>
                  </tr>
                ) : (
                  computed.civilRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="border border-slate-500 py-2.5 px-2 text-center font-medium">
                        {row.slNo}
                      </td>
                      <td className="border border-slate-500 py-2.5 px-3 text-left font-medium">
                        {row.particulars}
                      </td>
                      {/* Immediately */}
                      <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                        {formatLakhINR(row.immediately, true)}
                      </td>
                      {/* Good to have/ upgradation */}
                      <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                        {formatLakhINR(row.goodToHave, true)}
                      </td>
                      {/* Total (In Lakh INR) */}
                      <td className="border border-slate-500 py-2.5 px-3 text-right font-semibold text-slate-900">
                        {formatLakhINR(row.rowTotal)}
                      </td>
                    </tr>
                  ))
                )}

                {/* Row 4: Contingency @ 5% */}
                <tr>
                  <td className="border border-slate-500 py-2.5 px-2 text-center font-medium">
                    {computed.civilContingency.slNo}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-left font-medium">
                    {computed.civilContingency.particulars}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                    {formatLakhINR(computed.civilContingency.immediately)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                    {formatLakhINR(computed.civilContingency.goodToHave)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-semibold">
                    {formatLakhINR(computed.civilContingency.rowTotal)}
                  </td>
                </tr>

                {/* Table 1 Footer: Total Cost */}
                <tr className="bg-[#b7d9ef] font-bold text-slate-900">
                  <td
                    colSpan={2}
                    className="border border-slate-500 py-2.5 px-3 text-center font-bold"
                  >
                    Total Cost
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-bold">
                    {formatLakhINR(computed.civilTotals.immediately)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-bold">
                    {formatLakhINR(computed.civilTotals.goodToHave)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-extrabold">
                    {formatLakhINR(computed.civilTotals.grandTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* TABLE 2: Standard MEP (Mall and External area) CAPEX / OPEX Table */}
          <div className="w-full overflow-hidden pt-2 font-sans">
            <table className="w-full border-collapse border border-slate-500 text-[12px]">
              <thead>
                <tr className="bg-[#43637d] text-white font-semibold">
                  <th className="border border-slate-500 py-2.5 px-2 w-[64px] text-center font-semibold">
                    Sl. No.
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 text-center font-semibold">
                    Particulars
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 w-[170px] text-center leading-tight font-semibold">
                    Budget Provisioning
                    <br />
                    CAPEX
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 w-[185px] text-center leading-tight">
                    Budget Provisioning
                    <br />
                    OPEX
                  </th>
                  <th className="border border-slate-500 py-2.5 px-3 w-[170px] text-center leading-tight">
                    Total
                    <br />
                    (In Lakh INR)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white text-slate-900">
                {computed.mepRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="border border-slate-500 py-6 text-center text-slate-400 italic font-normal text-xs">
                      No MEP CAPEX / OPEX cost items recorded yet. Add rows in the input wizard.
                    </td>
                  </tr>
                ) : (
                  computed.mepRows.map((row) => {
                    if (row.isHeaderRow) {
                      return (
                        <tr key={row.id} className="bg-white">
                          <td className="border border-slate-500 py-2.5 px-2 text-center font-medium">
                            {row.slNo}
                          </td>
                          <td className="border border-slate-500 py-2.5 px-3 text-left font-medium">
                            {row.particulars}
                          </td>
                          <td className="border border-slate-500 py-2.5 px-3"></td>
                          <td className="border border-slate-500 py-2.5 px-3"></td>
                          <td className="border border-slate-500 py-2.5 px-3"></td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={row.id} className="hover:bg-slate-50/80">
                        <td className="border border-slate-500 py-2.5 px-2 text-center font-medium">
                          {row.slNo}
                        </td>
                        <td className="border border-slate-500 py-2.5 px-4 text-left font-medium">
                          {row.particulars}
                        </td>
                        {/* Budget Provisioning CAPEX */}
                        <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                          {formatLakhINR(row.capex)}
                        </td>
                        {/* Budget Provisioning OPEX */}
                        <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                          {formatLakhINR(row.opex)}
                        </td>
                        {/* Auto-Calculated Row Total */}
                        <td className="border border-slate-500 py-2.5 px-3 text-right font-semibold">
                          {formatLakhINR(row.rowTotal)}
                        </td>
                      </tr>
                    );
                  })
                )}

                {/* Row 6: Contingency @ 5% */}
                <tr>
                  <td className="border border-slate-500 py-2.5 px-2 text-center font-medium">
                    {computed.mepContingency.slNo}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-left font-medium">
                    {computed.mepContingency.particulars}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                    {formatLakhINR(computed.mepContingency.capex)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-medium">
                    {formatLakhINR(computed.mepContingency.opex)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-semibold">
                    {formatLakhINR(computed.mepContingency.rowTotal)}
                  </td>
                </tr>

                {/* Table 2 Footer: Total Cost */}
                <tr className="bg-[#b7d9ef] font-bold text-slate-900">
                  <td
                    colSpan={2}
                    className="border border-slate-500 py-2.5 px-3 text-center font-bold"
                  >
                    Total Cost
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-bold">
                    {formatLakhINR(computed.mepTotals.capex)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-bold">
                    {formatLakhINR(computed.mepTotals.opex)}
                  </td>
                  <td className="border border-slate-500 py-2.5 px-3 text-right font-extrabold">
                    {formatLakhINR(computed.mepTotals.grandTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

        {/* Standard Note Section (Directly below Table 2) */}
        <div className="pt-2 text-slate-700 text-[11px] leading-relaxed font-sans">
          <div className="font-semibold text-slate-900 mb-1">Note:</div>
          <ul className="list-disc pl-5 space-y-0.5">
            {STANDARD_COST_ASSESSMENT_NOTES.map((note, nIdx) => (
              <li key={nIdx} className="text-slate-700 font-normal">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SlideShell>
  );
};
