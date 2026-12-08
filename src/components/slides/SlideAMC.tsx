import React from 'react';
import { SlideShell } from './SlideShell';
import { AMCEntry } from '@/lib/types';

interface SlideAMCProps {
  records: AMCEntry[];
  pageNumber?: number;
  totalPages?: number;
}

export const SlideAMC: React.FC<SlideAMCProps> = ({
  records,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="04"
      sectionTitle="MEP Services"
      slideSubtitle="Annual Maintenance Contracts (AMC) Compliance Log"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between">
        <div className="overflow-hidden border border-slate-200 rounded-lg shadow-sm bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1B2A4A] text-white text-xs font-bold uppercase tracking-wider border-b-2 border-[#C8962E]">
                <th className="py-2.5 px-3 w-16 text-center">Sl. No.</th>
                <th className="py-2.5 px-4 w-44">System Details</th>
                <th className="py-2.5 px-3 w-32 text-center">Equipment Count</th>
                <th className="py-2.5 px-4">Vendor / Contractor</th>
                <th className="py-2.5 px-4 w-36">Contract Type</th>
                <th className="py-2.5 px-3 text-center w-32">Effective Till</th>
                <th className="py-2.5 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {records.map((r, idx) => (
                <tr
                  key={r.id || idx}
                  className={`hover:bg-amber-50/40 transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                  }`}
                >
                  <td className="py-2.5 px-3 text-center font-bold text-slate-500">{r.slNo}</td>
                  <td className="py-2.5 px-4 font-bold text-[#1B2A4A]">{r.systemDetails}</td>
                  <td className="py-2.5 px-3 text-center text-slate-600">{r.equipmentCount}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{r.vendorName}</td>
                  <td className="py-2.5 px-4 text-slate-600">{r.contractType}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-emerald-700">{r.effectiveTill}</td>
                  <td className="py-2.5 px-4 text-slate-600 italic">{r.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-100 p-2.5 rounded border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
          <span>All statutory certificates and quarterly OEM service inspection slips verified on site.</span>
          <span className="font-bold text-[#1B2A4A]">OEM AUDIT</span>
        </div>
      </div>
    </SlideShell>
  );
};
