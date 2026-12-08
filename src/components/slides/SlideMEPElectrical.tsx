import React from 'react';
import { SlideShell } from './SlideShell';
import { TransformerSpecs, PowerQualityReading, MonthlyConsumption } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SlideMEPElectricalProps {
  transformers: TransformerSpecs[];
  powerQuality: PowerQualityReading[];
  monthlyData: MonthlyConsumption[];
  sanctionedLoadKva: number;
  maxDemandKva: number;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPElectrical: React.FC<SlideMEPElectricalProps> = ({
  transformers,
  powerQuality,
  monthlyData,
  sanctionedLoadKva,
  maxDemandKva,
  pageNumber,
  totalPages,
}) => {
  return (
    <SlideShell
      sectionNumber="04"
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Distribution: Transformer Specs & Power Quality Analysis"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="grid grid-cols-12 gap-5 h-full font-sans">
        <div className="col-span-7 flex flex-col justify-between space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-sm font-sans">
            <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-2 flex items-center justify-between">
              <span>Transformers Technical Parameters</span>
              <span className="font-sans text-[10px] text-slate-400 font-normal">33kV / 11kV & 11kV / 415V</span>
            </h3>
            <table className="w-full text-[11px] border-collapse font-sans">
              <thead>
                <tr className="bg-[#1B2A4A] text-white font-semibold">
                  <th className="p-1.5 text-left font-semibold">Tag / Units</th>
                  <th className="p-1.5 text-left font-semibold">Voltage Ratio</th>
                  <th className="p-1.5 text-left font-semibold">Type</th>
                  <th className="p-1.5 text-left font-semibold">Capacity</th>
                  <th className="p-1.5 text-left font-semibold">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                {transformers.map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-50">
                    <td className="p-1.5 font-semibold text-[#1B2A4A]">{tr.tag}</td>
                    <td className="p-1.5">{tr.voltageTransformation}</td>
                    <td className="p-1.5">{tr.type}</td>
                    <td className="p-1.5 font-semibold text-amber-700">{tr.capacity}</td>
                    <td className="p-1.5 text-slate-500">{tr.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-sm font-sans">
            <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-2">
              Power Quality Analyzer Recorded Parameters
            </h3>
            <table className="w-full text-[11px] border-collapse font-sans">
              <thead>
                <tr className="bg-[#1B2A4A] text-white font-semibold">
                  <th className="p-1.5 text-left font-semibold">Location</th>
                  <th className="p-1.5 text-center font-semibold">Voltage</th>
                  <th className="p-1.5 text-center font-semibold">%THDv</th>
                  <th className="p-1.5 text-center font-semibold">Current</th>
                  <th className="p-1.5 text-center font-semibold">kW / kVA</th>
                  <th className="p-1.5 text-center font-semibold">P.F</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                {powerQuality.map((pq, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-1.5 font-medium">{pq.location}</td>
                    <td className="p-1.5 text-center">{pq.voltage}</td>
                    <td className="p-1.5 text-center font-semibold text-red-600">{pq.thdvPercent}</td>
                    <td className="p-1.5 text-center">{pq.current}</td>
                    <td className="p-1.5 text-center">{pq.kw} / {pq.kva}</td>
                    <td className="p-1.5 text-center font-semibold text-emerald-700">{pq.powerFactor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-5 flex flex-col justify-between space-y-4 font-sans">
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-sm flex-1 flex flex-col font-sans">
            <h3 className="font-heading text-xs font-bold uppercase text-[#1B2A4A] mb-1">
              Monthly Energy Consumption (kWH)
            </h3>
            <div className="flex-1 w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip wrapperStyle={{ fontSize: 11 }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="feeder1_kwh" name="Mall Feeder 1" fill="#1B2A4A" />
                  <Bar dataKey="feeder2_kwh" name="Mall Feeder 2" fill="#C8962E" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-3 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-[#1B2A4A]">Sanctioned: {sanctionedLoadKva} kVA</span>
              <span className="font-bold text-emerald-800">Max Demand: {maxDemandKva} kVA</span>
            </div>
            <p className="text-[11px] text-amber-900 leading-snug">
              💡 <span className="font-bold">Recommendation:</span> Sanctioned load can be reduced by 1500 kVA, yielding direct monetary savings of <span className="font-bold text-emerald-700">~INR 72,00,000 / Year</span>.
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
