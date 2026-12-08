import React from 'react';
import { SlideShell } from './SlideShell';
import { ElevatorEscalatorSpec, FireSystemItem } from '@/lib/types';

interface SlideMEPElevatorFireProps {
  elevators: ElevatorEscalatorSpec[];
  fireSystems: FireSystemItem[];
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPElevatorFire: React.FC<SlideMEPElevatorFireProps> = ({
  elevators,
  fireSystems,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="04"
      sectionTitle="MEP Services"
      slideSubtitle="Vertical Transportation & Life Safety Fire Protection Systems"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="grid grid-cols-2 gap-6 h-full">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <span>Vertical Transportation Systems</span>
              <span className="font-sans text-[10px] text-slate-400 font-medium">Lifts & Escalators</span>
            </h3>

            {elevators.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs italic">
                No lifts or escalators recorded for this project yet.
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {elevators.map((el) => (
                  <div key={el.id} className="bg-slate-50 p-3 rounded border border-slate-200">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-[#1B2A4A]">{el.tag}</span>
                      <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold">{el.make}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mb-2">{el.conditionNotes}</p>
                    <div className="grid grid-cols-3 gap-1.5 text-[10px] text-center font-bold">
                      <span className={`p-1 rounded ${el.hasARD ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        ARD: {el.hasARD ? 'YES' : 'NO'}
                      </span>
                      <span className={`p-1 rounded ${el.hasIntercom ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        Intercom: {el.hasIntercom ? 'YES' : 'NO'}
                      </span>
                      <span className={`p-1 rounded ${el.hasSmokeDetectorMachineRoom ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        Smoke Det: {el.hasSmokeDetectorMachineRoom ? 'YES' : 'NO'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {elevators.length > 0 && elevators.some((el) => !el.hasARD || !el.hasIntercom) ? (
            <div className="bg-red-50 border border-red-200 p-2.5 rounded text-[11px] text-red-900 font-medium">
              ⚠️ <span className="font-bold">Critical Action:</span> Install Automatic Rescue Devices (ARD) and connect 2-way intercoms across all lifts lacking compliance.
            </div>
          ) : elevators.length > 0 ? (
            <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded text-[11px] text-emerald-900 font-medium">
              ✓ <span className="font-bold">Compliance Status:</span> Vertical transportation life-safety devices verified.
            </div>
          ) : null}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <span>Fire Protection & Detection Infrastructure</span>
              <span className="font-sans text-[10px] text-slate-400 font-medium">NBC Part 4</span>
            </h3>

            {fireSystems.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs italic">
                No fire protection or life safety systems recorded for this project yet.
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {fireSystems.map((fs) => (
                  <div key={fs.id} className="bg-slate-50 p-3 rounded border border-slate-200">
                    <span className="font-bold text-[#1B2A4A] block mb-1">{fs.item}</span>
                    <p className="text-[11px] text-slate-600 mb-1">{fs.description}</p>
                    <p className="text-[11px] text-slate-800 font-medium bg-white p-1.5 rounded border border-slate-200">
                      <span className="text-slate-400">Status:</span> {fs.statusNotes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {fireSystems.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded text-[11px] text-amber-900">
              💡 <span className="font-bold">Life Safety Note:</span> Periodic hydrostatic testing and verification of life safety interlocks recommended.
            </div>
          )}
        </div>
      </div>
    </SlideShell>
  );
};
