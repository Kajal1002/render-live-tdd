import React from 'react';
import { SlideShell } from './SlideShell';

export interface StandardAbbreviation {
  abbr: string;
  full: string;
}

const ALL_STANDARD_ABBREVIATIONS: StandardAbbreviation[] = [
  { abbr: 'FAR', full: 'Floor Area Ratio' },
  { abbr: 'FSI', full: 'Floor Space Index' },
  { abbr: 'DBR', full: 'Design Brief Report' },
  { abbr: 'BUA', full: 'Built Up Area' },
  { abbr: 'Sy. No', full: 'Survey Number' },
  { abbr: 'SL. NO.', full: 'Serial Number' },
  { abbr: 'AMC', full: 'Annual Maintenance Contract' },
  { abbr: 'LEED', full: 'Leadership in Energy and Environmental Design' },
  { abbr: 'IGBC', full: 'Indian Green Building Council' },
  { abbr: 'OSR', full: 'Open Space Ratio' },
  { abbr: 'UDS', full: 'Undivided Share' },
  { abbr: 'DTCP', full: 'Directorate of Town and Country Planning' },
  { abbr: 'CCTV', full: 'Closed-circuit television camera' },
  { abbr: 'FHR', full: 'Fire Hose Reels' },
  { abbr: 'ACP', full: 'Aluminium Cladded Panel' },
  { abbr: 'MS', full: 'Mild Steel' },
  { abbr: 'LGF', full: 'Lower Ground Floor' },
  { abbr: 'UGF', full: 'Upper Ground Floor' },
  { abbr: 'CHWS', full: 'Chilled Water System' },
  { abbr: 'STP', full: 'Sewage Treatment Plant' },
  { abbr: 'MEP', full: 'Mechanical Electrical & Plumbing' },
  { abbr: 'SS', full: 'Stainless Steel' },
  { abbr: 'Pvt.', full: 'Private' },
  { abbr: 'Ltd.', full: 'Limited' },
  { abbr: 'Etc.', full: 'Et cetera' },
  { abbr: 'SBC', full: 'Soil Bearing Capacity' },
  { abbr: 'kN/m2', full: 'Kilo Newton per square meter' },
  { abbr: 'IS', full: 'Indian Standard' },
  { abbr: 'PT', full: 'Post Tension' },
  { abbr: 'RCC', full: 'Reinforced Cement Concrete' },
  { abbr: 'WP', full: 'Water Proofing' },
  { abbr: 'BIS', full: 'Bureau of Indian Standards' },
  { abbr: 'VDF', full: 'Vacuum Dewatered Flooring' },
  { abbr: 'RMU', full: 'Ring Main unit' },
  { abbr: 'HT', full: 'High Tension' },
  { abbr: 'LT', full: 'Low Tension' },
  { abbr: 'VA', full: 'Volts Ampere' },
  { abbr: 'kVA', full: 'Kilo Volts Ampere' },
  { abbr: 'MVA', full: 'Mega Volts Ampere' },
  { abbr: 'W', full: 'Watts' },
  { abbr: 'KW', full: 'Kilo Watts' },
  { abbr: 'MW', full: 'Mega Watts' },
  { abbr: 'V', full: 'Volts' },
  { abbr: 'KV', full: 'Kilo Volts' },
  { abbr: 'MV', full: 'Mega Volts' },
  { abbr: 'DB', full: 'Distribution Board' },
  { abbr: 'PTZ', full: 'Pan tilt zoom' },
  { abbr: 'Sft', full: 'Square feet' },
  { abbr: 'ODU', full: 'Outdoor Unit' },
  { abbr: 'AHU', full: 'Air handling Unit' },
  { abbr: 'TR', full: 'Tons of Refrigeration' },
  { abbr: 'ACH', full: 'Air Changes per Hour' },
  { abbr: 'NBC', full: 'National Building Council' },
  { abbr: 'DB (Temp)', full: 'Dry Bulb' },
  { abbr: 'WB', full: 'Wet Bulb' },
  { abbr: 'RH', full: 'Relative Humidity' },
  {
    abbr: 'ASHRAE',
    full: 'American Society of Heating, Refrigerating and Air-Conditioning Engineers',
  },
  { abbr: 'STD', full: 'Standards' },
  { abbr: 'WS', full: 'Workstation' },
  { abbr: 'VFD', full: 'Variable Frequency Drive' },
  { abbr: 'IEC', full: 'Indian Electricity Code' },
  { abbr: 'FAT', full: 'Factory Acceptance Test' },
  { abbr: 'AAT', full: 'Site Acceptance Test' },
  { abbr: 'CEIG', full: 'Chief Electrical Inspector to Government' },
  { abbr: 'PCB', full: 'Pollution Control Board' },
  { abbr: 'PLC', full: 'Programme Logic Control' },
  { abbr: 'HSD', full: 'High Speed Diesel' },
  { abbr: 'Sq.mm', full: 'Square millimetres' },
  { abbr: 'TRR', full: 'Transformer Losses' },
  { abbr: 'HVAC', full: 'Heating Ventilation & Air conditioning' },
  { abbr: 'IBMS', full: 'Integrated Building Management System' },
  { abbr: 'MERV', full: 'Minimum Efficiency Reporting Value' },
  { abbr: 'L/s', full: 'Litres per second' },
  { abbr: 'CFM', full: 'Cubic feet per minute' },
  { abbr: 'AC', full: 'Air conditioning' },
  { abbr: 'MWC', full: 'Meter of Water Column' },
  { abbr: 'KL', full: 'Kilo Litre' },
  { abbr: 'CO2', full: 'Carbon Dioxide' },
  { abbr: 'FHC', full: 'Fire Hydrant Cabinet' },
  { abbr: 'WC', full: 'Water Curtain / Water Closet' },
  { abbr: 'FACP', full: 'Fire Alarm Control Panel' },
  { abbr: 'NFPA', full: 'National Fire Protection Association' },
  { abbr: 'EN', full: 'European Standards' },
  { abbr: 'FCR', full: 'Fire Control Room' },
  { abbr: 'LPCD', full: 'Litre per Capita per Day' },
  { abbr: 'KLD', full: 'Kilo Litres per Day' },
  { abbr: 'PVC', full: 'Poly Vinyl Chloride' },
  { abbr: 'OHT', full: 'Over Head Tank' },
  { abbr: 'FTA', full: 'Female Threaded Adaptor' },
  { abbr: 'OWC', full: 'Organic Waster Converter' },
  { abbr: 'TDS', full: 'Total Dissolved Solids' },
  { abbr: 'WTP', full: 'Water Treatment Plant' },
  { abbr: 'RO', full: 'Reverse Osmosis' },
  { abbr: 'NOC', full: 'No Objection Certificate' },
  { abbr: 'TNFRS', full: 'Director of Fire & Rescue Services' },
  { abbr: 'MoEF', full: 'Ministry of Environment, Forest and Climate Changes' },
  { abbr: 'AAI', full: 'Airport Authority of India' },
  { abbr: 'AMSL', full: 'Above Mean Sea Level' },
  { abbr: 'SEIAA', full: 'State Environment Impact Assessment Authority' },
  { abbr: 'CC', full: 'Clearance Certificate' },
  { abbr: 'OLTC', full: 'On Load Tap Changer' },
  { abbr: 'EB', full: 'Electricity Board' },
  { abbr: 'DG', full: 'Diesel Generators' },
  { abbr: 'LED', full: 'Light Emitting Diode' },
  { abbr: 'UPS', full: 'Uninterrupted Power supply' },
];

// Split evenly across 2 full pages (49 items on Page 1, 49 items on Page 2)
const halfIdx = Math.ceil(ALL_STANDARD_ABBREVIATIONS.length / 2);
export const STANDARD_ABBREVIATIONS_PAGES: StandardAbbreviation[][] = [
  ALL_STANDARD_ABBREVIATIONS.slice(0, halfIdx),
  ALL_STANDARD_ABBREVIATIONS.slice(halfIdx),
];

interface SlideAbbreviationsProps {
  sectionNumber?: string;
  partIndex?: number;
  totalParts?: number;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideAbbreviations: React.FC<SlideAbbreviationsProps> = ({
  sectionNumber = '06',
  partIndex = 0,
  totalParts = 2,
  pageNumber,
  totalPages,
}) => {
  const items =
    STANDARD_ABBREVIATIONS_PAGES[partIndex] || STANDARD_ABBREVIATIONS_PAGES[0];
  const mid = Math.ceil(items.length / 2);
  const leftCol = items.slice(0, mid);
  const rightCol = items.slice(mid);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="Abbreviations"
      slideSubtitle={`Standard Technical Abbreviations (${partIndex + 1}/${totalParts})`}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full py-1.5 px-1 select-none font-sans">
        <div className="grid grid-cols-2 gap-x-8 bg-white border border-slate-300 rounded-xl px-6 py-4 shadow-2xs flex-1 h-full">
          {/* Left Column (25 rows stretched evenly across full card height) */}
          <div className="flex flex-col justify-between h-full divide-y divide-slate-200/80 pr-4 border-r border-slate-200">
            {leftCol.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-center flex-1 px-2.5 rounded-sm ${
                  idx % 2 === 0 ? 'bg-[#cad5df]/25' : 'bg-white'
                }`}
              >
                <span className="w-24 shrink-0 font-semibold text-[#43637d] text-[12px] tracking-tight">
                  {item.abbr}
                </span>
                <span className="text-slate-400 font-medium mr-2.5 text-[12px]">-</span>
                <span className="text-slate-800 font-normal text-[12px] leading-tight">
                  {item.full}
                </span>
              </div>
            ))}
          </div>

          {/* Right Column (24 rows stretched evenly across full card height) */}
          <div className="flex flex-col justify-between h-full divide-y divide-slate-200/80 pl-1">
            {rightCol.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-center flex-1 px-2.5 rounded-sm ${
                  idx % 2 === 0 ? 'bg-[#cad5df]/25' : 'bg-white'
                }`}
              >
                <span className="w-24 shrink-0 font-semibold text-[#43637d] text-[12px] tracking-tight">
                  {item.abbr}
                </span>
                <span className="text-slate-400 font-medium mr-2.5 text-[12px]">-</span>
                <span className="text-slate-800 font-normal text-[12px] leading-tight">
                  {item.full}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
