'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import {
  MEPElectricalSectionData,
  MepLVGeneralSpecItem,
  MepLVFeederItem,
  MepLVPanelDetailedItem,
} from '@/lib/types';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';

const createEmptyPanel = (name: string): MepLVPanelDetailedItem => ({
  panelName: name,
  generalSpecs: [],
  feeders: [],
  photos: [],
});

interface SlideBaseProps {
  sectionNumber?: string;
  data?: MEPElectricalSectionData;
  pageNumber?: number;
  totalPages?: number;
}

/**
 * Reusable Panel Schedule Table Component
 */
export const PanelScheduleTable: React.FC<{
  panelName: string;
  generalSpecs?: MepLVGeneralSpecItem[];
  feeders: MepLVFeederItem[];
  showSpecs?: boolean;
  density?: 'spacious' | 'normal' | 'dense' | 'mallPart1';
}> = ({ panelName, generalSpecs = [], feeders = [], showSpecs = true, density = 'normal' }) => {
  const isSpacious = density === 'spacious';
  const isDense = density === 'dense';
  const isMallPart1 = density === 'mallPart1';

  const tableFontSize = isSpacious
    ? 'text-[11.5px] sm:text-[12px]'
    : isMallPart1
    ? 'text-[11.5px] sm:text-[12px]'
    : isDense
    ? 'text-[9.5px] sm:text-[10px]'
    : 'text-[10.5px] sm:text-[11px]';

  const thPadding = isSpacious
    ? 'py-2 px-2.5'
    : isMallPart1
    ? 'py-[7px] px-2'
    : isDense
    ? 'py-1 px-1.5'
    : 'py-1.5 px-2';

  const tdPadding = isSpacious
    ? 'py-2 px-2'
    : isMallPart1
    ? 'py-[7px] px-1.5'
    : isDense
    ? 'py-0.5 px-1.5'
    : 'py-1 px-1.5';

  const specPadding = isSpacious
    ? 'py-2 px-2'
    : isMallPart1
    ? 'py-[7px] px-1.5'
    : isDense
    ? 'py-0.5 px-1.5'
    : 'py-1 px-2';

  const commentsFontSize = isSpacious || isMallPart1
    ? 'text-[11px] sm:text-[11.5px]'
    : isDense
    ? 'text-[9px] sm:text-[9.5px]'
    : 'text-[9.5px] sm:text-[10px]';

  return (
    <div className="w-full border border-slate-300 rounded overflow-hidden bg-white shadow-2xs">
      <table className={`w-full border-collapse ${tableFontSize} leading-tight`}>
        {showSpecs && generalSpecs.length > 0 && (
          <>
            <thead>
              <tr className="bg-[#43637D] text-white font-bold border-b border-[#344f65] text-left">
                <th className={`${thPadding} border-r border-[#51738f] w-[5%] text-center`}>Sl. No.</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[22%]`}>Description</th>
                <th className={`${thPadding} w-[73%]`} colSpan={9}>Particulars</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr className="bg-slate-50 font-bold">
                <td className={`${specPadding} text-center border-r border-slate-200 text-slate-800`}>A</td>
                <td className={`${specPadding} border-r border-slate-200 text-slate-900`}>Panel Name</td>
                <td className={`${specPadding} text-[#1B365D]`} colSpan={9}>{panelName}</td>
              </tr>
              {generalSpecs.map((spec, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                  <td className={`${specPadding} text-center border-r border-slate-200 font-medium text-slate-700`}>
                    {spec.slNo}
                  </td>
                  <td className={`${specPadding} border-r border-slate-200 font-medium text-slate-900`}>
                    {spec.description}
                  </td>
                  <td className={`${specPadding} text-slate-800`} colSpan={9}>
                    {spec.particulars}
                  </td>
                </tr>
              ))}
            </tbody>
          </>
        )}

        {feeders.length > 0 && (
          <>
            <thead>
              <tr className="bg-[#43637D] text-white font-bold border-b border-[#344f65] text-left">
                <th className={`${thPadding} border-r border-[#51738f] w-[4%] text-center`}>Sl. No.</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[7%] text-center`}>Switchgear</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[16%]`}>Feeder Name</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[7%] text-center`}>Current</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[7%] text-center`}>Breaker</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[6%] text-center`}>Fault</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[8%] text-center`}>Make</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[11%] text-center`}>Condition</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[13%] text-center`}>Indicating Lamps</th>
                <th className={`${thPadding} border-r border-[#51738f] w-[9%] text-center`}>Handle</th>
                <th className={`${thPadding} w-[11%]`}>Comments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {feeders.map((f, idx) => (
                <tr
                  key={idx}
                  className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                >
                  <td className={`${tdPadding} text-center border-r border-slate-200 font-medium text-slate-700`}>
                    {f.slNo}
                  </td>
                  <td className={`${tdPadding} text-center border-r border-slate-200 font-semibold text-slate-800`}>
                    {f.description}
                  </td>
                  <td className={`${tdPadding} border-r border-slate-200 font-medium text-slate-900`}>
                    {f.feederName}
                  </td>
                  <td className={`${tdPadding} text-center border-r border-slate-200 font-semibold text-[#1B365D]`}>
                    {f.currentRating}
                  </td>
                  <td className={`${tdPadding} text-center border-r border-slate-200 font-medium text-slate-700`}>
                    {f.breakerType}
                  </td>
                  <td className={`${tdPadding} text-center border-r border-slate-200 text-slate-700`}>
                    {f.faultRating}
                  </td>
                  <td className={`${tdPadding} text-center border-r border-slate-200 text-slate-700`}>
                    {f.makeModel}
                  </td>
                  <td
                    className={`${tdPadding} text-center border-r border-slate-200 font-semibold ${
                      f.condition?.toLowerCase().includes('good') || f.condition?.toLowerCase().includes('best')
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {f.condition}
                  </td>
                  <td
                    className={`${tdPadding} text-center border-r border-slate-200 ${
                      f.indicatingLamps?.toLowerCase().includes('not')
                        ? 'text-red-600 font-semibold'
                        : 'text-slate-700'
                    }`}
                  >
                    {f.indicatingLamps}
                  </td>
                  <td className={`${tdPadding} text-center border-r border-slate-200 text-slate-700`}>
                    {f.operatingHandle}
                  </td>
                  <td className={`${tdPadding} text-slate-700 whitespace-pre-line ${commentsFontSize}`}>
                    {f.specialComments || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </>
        )}
      </table>
    </div>
  );
};

/**
 * Slide 98: Main LT Panel (Schedule)
 */
export const SlideMEPLVMainLT: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const panel = lv.mainLT || createEmptyPanel('Main LT Panel');
  if (!panel.generalSpecs?.length && !panel.feeders?.length) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (Main LT Panel)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        {/* Top Narrative: Equipment Description */}
        <div className="mb-2.5">
          <h2 className="text-[19px] sm:text-[20px] font-bold text-[#1B365D] tracking-tight mb-1.5">
            Equipment Description:
          </h2>
          <h3 className="text-[14.5px] sm:text-[15px] font-bold text-slate-800 mb-1.5">
            LV Panel:
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-[12px] sm:text-[12.5px] text-slate-800">
            {(panel.equipmentDescription || [
              'Bus bar Material: Aluminum',
              'Feeder below 800A: Fixed type MCCB with rotary type operating handle',
              'All incoming and outgoing feeder breakers (ACB’s only) in the MLTP are of EDO & MDO type.',
              'All ACB’s and MCCB’s in the Main LT panels are with Microprocessor based releases.',
            ]).map((desc, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="font-bold text-[#1B365D] shrink-0 mt-0.5">•</span>
                <span>{desc}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Schedule Table */}
        <PanelScheduleTable
          panelName={panel.panelName}
          generalSpecs={panel.generalSpecs}
          feeders={panel.feeders}
          density="normal"
        />
      </div>
    </SlideShell>
  );
};

/**
 * Slide 99: Main LT Panel Photographic Evidence (3 Photos)
 */
export const SlideMEPLVMainLTPhotos: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const photos = lv.mainLT?.photos || [];
  if (photos.length === 0) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (Main LT Panel Photographic Evidence)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start space-y-4 pt-1">
        {/* Top: Large Wide Photo */}
        <div className="flex flex-col items-center">
          <div className="w-[740px] max-w-full h-[520px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
            <img
              src={photos[0]?.imageUrl || '/reference-assets/mep/slide_99_img_1.jpg'}
              alt={photos[0]?.caption || 'Main LT Panel'}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-[14px] sm:text-[15px] font-bold text-[#1B365D] mt-2.5 text-center tracking-wide">
            {photos[0]?.caption || 'Main LT Panel'}
          </span>
        </div>

        {/* Bottom: 2 Photos side-by-side (Portrait 3:4 ratio: 7.62cm x 10.16cm) */}
        <div className="flex justify-center items-center gap-10 pt-2">
          {photos.slice(1, 3).map((p, idx) => (
            <div key={idx} className="flex flex-col items-center w-[340px]">
              <div className="w-[340px] h-[450px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={p.imageUrl || `/reference-assets/mep/slide_99_img_${idx + 2}.jpg`}
                  alt={p.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[13.5px] sm:text-[14px] font-bold text-[#1B365D] mt-2 text-center tracking-wide">
                {p.caption}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slide 100: DG Synchronization Panel (Schedule & Photo)
 */
export const SlideMEPLVDGSync: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const panel = lv.dgSync || createEmptyPanel('DG Synchronization Panel');
  if (!panel.generalSpecs?.length && !panel.feeders?.length && !panel.photos?.length) return null;
  const photo = panel.photos?.[0];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (DG Synchronization Panel)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between">
        {/* Top: Schedule Table */}
        <div className="w-full">
          <PanelScheduleTable
            panelName={panel.panelName}
            generalSpecs={panel.generalSpecs}
            feeders={panel.feeders}
            density="normal"
          />
        </div>

        {/* Bottom: Centered Photo (Portrait 3:4 ratio: 5.69cm x 7.59cm) */}
        <div className="flex flex-col items-center mt-3 pb-1">
          <div className="w-[270px] h-[360px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
            <img
              src={photo?.imageUrl || '/reference-assets/mep/slide_100_img_1.jpg'}
              alt={photo?.caption || 'DG Synchronization Panel'}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-[13.5px] sm:text-[14px] font-bold text-[#1B365D] mt-2 text-center tracking-wide">
            {photo?.caption || 'DG Synchronization Panel'}
          </span>
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slide 101: HVAC Panel (Schedule & 3 Photos)
 */
export const SlideMEPLVHVAC: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const panel = lv.hvac || createEmptyPanel('HVAC Panel');
  if (!panel.generalSpecs?.length && !panel.feeders?.length && !panel.photos?.length) return null;
  const photos = panel.photos || [];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (HVAC Panel)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-between">
        {/* Top: Schedule Table */}
        <div className="w-full">
          <PanelScheduleTable
            panelName={panel.panelName}
            generalSpecs={panel.generalSpecs}
            feeders={panel.feeders}
            density="normal"
          />
        </div>

        {/* Bottom: 3 Photos in a Row (Portrait 3:4 ratio: 5.55cm x 7.41cm) */}
        <div className="flex justify-center items-center gap-6 mt-3 pb-1">
          {photos.slice(0, 3).map((p, idx) => (
            <div key={idx} className="flex flex-col items-center w-[240px]">
              <div className="w-[240px] h-[320px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={p.imageUrl || `/reference-assets/mep/slide_101_img_${idx + 1}.jpg`}
                  alt={p.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[13px] sm:text-[13.5px] font-bold text-[#1B365D] mt-2 text-center tracking-wide">
                {p.caption}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slide 102: Mall Panel - Part 1 (Schedule: Feeders 1 to 19)
 */
export const SlideMEPLVMallPart1: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const panel = lv.mall || createEmptyPanel('Mall Panel');
  if (!panel.generalSpecs?.length && !panel.feeders?.length) return null;
  // Feeders 1 to 19
  const feedersPart1 = (panel.feeders || []).slice(0, 19);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (Mall Panel - Part 1)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <PanelScheduleTable
          panelName={panel.panelName}
          generalSpecs={panel.generalSpecs}
          feeders={feedersPart1}
          density="mallPart1"
        />
      </div>
    </SlideShell>
  );
};

/**
 * Slide 103: Mall Panel - Part 2 (Schedule: Feeders 20 to 46)
 */
export const SlideMEPLVMallPart2: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const panel = lv.mall || createEmptyPanel('Mall Panel');
  if (!panel.feeders || panel.feeders.length <= 19) return null;
  // Feeders 20 onwards
  const feedersPart2 = (panel.feeders || []).slice(19);

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (Mall Panel - Part 2)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <PanelScheduleTable
          panelName={panel.panelName}
          feeders={feedersPart2}
          showSpecs={false}
          density="spacious"
        />
      </div>
    </SlideShell>
  );
};

/**
 * Slide 104: Mall Panel Photographic Evidence (4 Photos)
 */
export const SlideMEPLVMallPhotos: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const photos = lv.mall?.photos || [];
  if (photos.length === 0) return null;

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Low Voltage (LV) Distribution Panels (Mall Panel Photographic Evidence)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start space-y-4 pt-1">
        {/* Top: Large Wide Photo */}
        <div className="flex flex-col items-center">
          <div className="w-[750px] max-w-full h-[530px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
            <img
              src={photos[0]?.imageUrl || '/reference-assets/mep/slide_104_img_1.jpg'}
              alt={photos[0]?.caption || 'Mall Panel'}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-[14px] sm:text-[15px] font-bold text-[#1B365D] mt-2.5 text-center tracking-wide">
            {photos[0]?.caption || 'Mall Panel'}
          </span>
        </div>

        {/* Bottom: 3 Photos in a Row (Portrait 3:4 ratio: 5.72cm x 7.62cm) */}
        <div className="flex justify-center items-center gap-6 pt-2">
          {photos.slice(1, 4).map((p, idx) => (
            <div key={idx} className="flex flex-col items-center w-[245px]">
              <div className="w-[245px] h-[340px] rounded border border-slate-300 overflow-hidden bg-slate-100 shadow-2xs">
                <img
                  src={p.imageUrl || `/reference-assets/mep/slide_104_img_${idx + 2}.jpg`}
                  alt={p.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[13px] sm:text-[13.5px] font-bold text-[#1B365D] mt-2 text-center tracking-wide">
                {p.caption}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SlideShell>
  );
};

/**
 * Slide 105: Single Line Diagram of Electrical Distribution System (SLD)
 */
export const SlideMEPSLD: React.FC<SlideBaseProps> = ({
  sectionNumber = '04',
  data,
  pageNumber,
  totalPages,
}) => {
  const d = data || emptyMEPElectricalSection;
  const lv = d.lvPanels || {};
  const sldImageUrl = lv.sldImageUrl || '';
  if (!sldImageUrl) return null;
  const sldTitle = lv.sldTitle || 'Single Line Diagram of Electrical Distribution System:';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle="Electrical Audit: Single Line Diagram of Electrical Distribution System (SLD)"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full font-sans select-none overflow-hidden text-slate-800 justify-start">
        <h2 className="text-[18px] sm:text-[19px] font-bold text-[#1B365D] tracking-tight mb-3">
          {sldTitle}
        </h2>

        {/* SLD Drawing Container */}
        <div className="w-full flex-1 min-h-0 rounded-lg border border-slate-300 bg-white p-2 flex items-center justify-center overflow-hidden shadow-2xs">
          <img
            src={sldImageUrl}
            alt="Single Line Diagram (SLD)"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    </SlideShell>
  );
};

