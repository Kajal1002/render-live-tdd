import React from 'react';
import { SlideShell } from './SlideShell';
import { AccessibilityItem } from '@/lib/types';

interface SlideAccessibilityProps {
  items: AccessibilityItem[];
  categoryTitle: string;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideAccessibility: React.FC<SlideAccessibilityProps> = ({
  items,
  categoryTitle,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="03"
      sectionTitle="Architecture & Structure"
      slideSubtitle={`Universal Accessibility Audit — ${categoryTitle}`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full">
        <div className="overflow-hidden border border-slate-300 rounded-lg shadow-xs bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className="text-white text-xs font-bold uppercase tracking-wider border-b-2 border-[#C8962E]"
                style={{ backgroundColor: '#43637d' }}
              >
                <th className="py-2.5 px-3 w-16 text-center">S. No.</th>
                <th className="py-2.5 px-4">Accessibility Questionnaire (NBC / IS Guidelines)</th>
                <th className="py-2.5 px-3 text-center w-20">YES</th>
                <th className="py-2.5 px-3 text-center w-20">NO</th>
                <th className="py-2.5 px-3 text-center w-24">Not Applicable</th>
                <th className="py-2.5 px-5 w-64">Remarks / Measurements</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {items.map((item, idx) => (
                <tr
                  key={item.id || idx}
                  className={`hover:bg-amber-50/40 transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                  }`}
                >
                  <td className="py-3 px-3 text-center font-bold text-slate-500">
                    {item.slNo}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 leading-relaxed">
                    {item.question}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-base text-emerald-600">
                    {item.status === 'YES' ? '✓' : ''}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-base text-red-500">
                    {item.status === 'NO' ? '✓' : ''}
                  </td>
                  <td className="py-3 px-3 text-center font-medium text-slate-400">
                    {item.status === 'NA' ? '✓' : ''}
                  </td>
                  <td className="py-3 px-5 text-slate-600 italic">
                    {item.remarks || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SlideShell>
  );
};
