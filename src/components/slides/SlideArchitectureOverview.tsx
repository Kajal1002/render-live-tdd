import React from 'react';
import { SlideShell } from './SlideShell';
import {
  ProjectMetadata,
  PropertyBuilding,
  ProjectIdentity,
  PropertyUsageType,
  FloorLevelItem,
} from '@/lib/types';

interface SlideArchitectureOverviewProps {
  sectionNumber?: string;
  metadata: ProjectMetadata;
  property?: PropertyBuilding;
  identity?: ProjectIdentity;
  usages?: PropertyUsageType[];
  pageNumber?: number;
  totalPages?: number;
}

const SQFT_PER_SQM = 10.7639104;

function formatNum(val: number, decimals = 2): string {
  return (Number(val) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export const SlideArchitectureOverview: React.FC<SlideArchitectureOverviewProps> = ({
  sectionNumber = '03',
  metadata,
  property,
  identity,
  usages = [],
  pageNumber,
  totalPages,
}) => {
  const projectName =
    identity?.propertyName?.trim() ||
    identity?.projectName?.trim() ||
    metadata.projectName?.trim() ||
    'Project Building';

  const rawType = identity?.propertyType?.trim() || metadata.propertyType?.trim() || 'Retail';
  const cleanedType = rawType.replace(/\bbuilding\b/gi, '').trim();
  const propertyTypeLabel = cleanedType.toLowerCase().includes('mall')
    ? 'Retail'
    : cleanedType || 'Retail';

  const isLand = Boolean(
    rawType.toLowerCase().includes('land') ||
    rawType.toLowerCase().includes('plot') ||
    projectName.toLowerCase().includes('land') ||
    projectName.toLowerCase().includes('plot') ||
    (metadata.propertyType && /land|plot/i.test(metadata.propertyType)) ||
    (property?.propertyType && /land|plot/i.test(property.propertyType))
  );

  const isMall =
    !isLand &&
    (projectName.toLowerCase().includes('mall') ||
      rawType.toLowerCase().includes('mall') ||
      usages.includes('Mall') ||
      usages.includes('Retail'));

  const assetNounCap = isLand ? 'Land Parcel' : isMall ? 'Mall' : 'Building';
  const assetNounLower = isLand ? 'land parcel' : isMall ? 'mall' : 'building';

  const floorRecords = property?.floorRecords || [];
  const isFarOnly = Boolean(
    property?.buaIsFarOnly ||
    property?.buaType === 'far_only' ||
    (floorRecords && floorRecords.some((f) => f.isFarOnly))
  );

  // Floor configuration text from client's inputs
  const floorConfigText =
    metadata.floorConfiguration?.trim() && !/^(not available|n\/a|null|undefined)$/i.test(metadata.floorConfiguration.trim())
      ? metadata.floorConfiguration.trim()
      : floorRecords.length > 0
      ? floorRecords.map((f) => f.floorName).join(' + ')
      : isLand
      ? 'Plot Parcel Slated for Proposed Development'
      : 'As per sanction / site verification';

  const foodCourtFloors = floorRecords
    .filter((f) => (f.usage || '').toLowerCase().includes('food court'))
    .map((f) => f.floorName);
  const multiplexFloors = floorRecords
    .filter((f) => (f.usage || '').toLowerCase().includes('multiplex'))
    .map((f) => f.floorName);

  const foodCourtLevel = foodCourtFloors.length > 0 ? foodCourtFloors.join(' & ') : '';
  const multiplexLevel = multiplexFloors.length > 0 ? multiplexFloors.join(' & ') : '';

  const developmentScheme =
    property?.developmentScheme?.trim() ||
    (isLand ? 'commercial / institutional development' : 'integrated development scheme');

  const constructedScope =
    property?.constructedScope?.trim() || (isLand ? 'land development / infrastructure works' : 'approved structure');

  const rawHeight = property?.buildingHeightMeters || metadata.buildingHeightMeters;
  const hasNumericHeight =
    typeof rawHeight === 'number' ||
    (typeof rawHeight === 'string' && !isNaN(parseFloat(rawHeight)) && isFinite(Number(rawHeight)) && !/not available|n\/a|as per sanction/i.test(rawHeight));
  const buildingHeight = hasNumericHeight ? `${parseFloat(String(rawHeight))} Mts.` : null;

  // Calculate BUA rows (Sqm & SqFt for Developer vs Physical Survey or Leasable)
  const hasLeasable =
    floorRecords.some((f) => f.leasableAreaSqFt !== undefined && f.leasableAreaSqFt > 0) ||
    (property?.leasableAreaSqFt ? property.leasableAreaSqFt > 0 : false);

  const singleBuaSqFt = Number(property?.builtUpAreaSqFt) || 0;
  const singleBuaSqM = singleBuaSqFt > 0 ? Math.round((singleBuaSqFt / SQFT_PER_SQM) * 100) / 100 : 0;
  const singlePlotSqFt = Number(property?.sitePlotAreaSqFt) || (hasLeasable ? Number(property?.leasableAreaSqFt) || 0 : singleBuaSqFt);
  const singlePlotSqM = singlePlotSqFt > 0 ? Math.round((singlePlotSqFt / SQFT_PER_SQM) * 100) / 100 : 0;

  const buaRows = floorRecords.length > 0
    ? floorRecords.map((f, idx) => {
        const devSqFt = Number(f.approvedAreaSqFt) || 0;
        const devSqM =
          f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0
            ? Number(f.approvedAreaSqM)
            : devSqFt / SQFT_PER_SQM;

        const survSqFt = hasLeasable
          ? (Number(f.leasableAreaSqFt) || 0)
          : (Number(f.surveyAreaSqFt) || 0);
        const survSqM = hasLeasable
          ? (f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0 ? Number(f.leasableAreaSqM) : survSqFt / SQFT_PER_SQM)
          : (f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0 ? Number(f.surveyAreaSqM) : survSqFt / SQFT_PER_SQM);

        return {
          srNo: idx + 1,
          particulars: f.floorName,
          devSqM,
          devSqFt,
          survSqM,
          survSqFt,
        };
      })
    : (singleBuaSqFt > 0 || singlePlotSqFt > 0)
    ? [
        {
          srNo: 1,
          particulars: isLand ? 'Permissible Built-Up Area (FAR)' : 'Total Permissible Built-Up Area',
          devSqM: singleBuaSqM,
          devSqFt: singleBuaSqFt,
          survSqM: singlePlotSqM,
          survSqFt: singlePlotSqFt,
        },
      ]
    : [];

  const devTotalSqM = buaRows.length > 0 ? buaRows.reduce((acc, r) => acc + r.devSqM, 0) : singleBuaSqM;
  const devTotalSqFt = buaRows.length > 0 ? buaRows.reduce((acc, r) => acc + r.devSqFt, 0) : singleBuaSqFt;
  const survTotalSqM = buaRows.length > 0 ? buaRows.reduce((acc, r) => acc + r.survSqM, 0) : singlePlotSqM;
  const survTotalSqFt = buaRows.length > 0 ? buaRows.reduce((acc, r) => acc + r.survSqFt, 0) : singlePlotSqFt;

  const diffSqM = Math.abs(devTotalSqM - survTotalSqM);
  const approxDiffSqM =
    diffSqM >= 100 ? Math.round(diffSqM / 100) * 100 : Math.round(diffSqM);

  const differenceNote =
    property?.buaDifferenceNote?.trim() ||
    (isLand
      ? `The subject land parcel comprises a recorded site plot area of ${formatNum(singlePlotSqFt, 0)} sq.ft. with a permissible Built-Up Area of ${formatNum(singleBuaSqFt, 0)} sq.ft.`
      : hasLeasable
      ? `The document records Built-Up Area (${isFarOnly ? 'FAR only' : 'Total'}) of ${devTotalSqFt.toLocaleString('en-IN')} sq.ft. alongside Floor Leasable Area of ${survTotalSqFt.toLocaleString('en-IN')} sq.ft.`
      : diffSqM > 1
      ? `There is a difference of approx. ${approxDiffSqM.toLocaleString('en-IN')} Sqmts of Area, Clarity is required over BUA statement shared by developer.`
      : 'The BUA statement shared by the developer is consistent with the physical site survey.');

  // Floor Level Schedule (from property.floorLevelSchedule or derived from floorRecords)
  const floorLevelList: FloorLevelItem[] =
    property?.floorLevelSchedule && property.floorLevelSchedule.length > 0
      ? property.floorLevelSchedule
      : floorRecords.length > 0
      ? floorRecords.map((f, i) => ({
          id: f.id || `fls-${i}`,
          slNo: i + 1,
          floorLevel:
            f.levelElevation ||
            `Lvl (${f.floorLevel >= 0 ? '+' : ''}${f.floorLevel * 4000 - 300} )`,
          floorNomenclature: f.floorNomenclature || `${f.floorName} Level`,
        }))
      : isLand
      ? [
          {
            id: 'fls-0',
            slNo: 1,
            floorLevel: '+/- 0.00 Mts',
            floorNomenclature: 'Ground / Natural Ground Level',
          },
        ]
      : [
          {
            id: 'fls-0',
            slNo: 1,
            floorLevel: '+/- 0.00 Mts',
            floorNomenclature: 'Ground Floor Level',
          },
        ];

  // Area Statement Observations (from client inputs or default)
  const areaObservations: string[] =
    property?.areaStatementObservations && property.areaStatementObservations.length > 0
      ? property.areaStatementObservations
      : isLand
      ? [
          `The land parcel has a recorded site plot area of ${formatNum(singlePlotSqFt, 0)} Sqft (${formatNum(singlePlotSqM, 2)} Sqm).`,
          `Permissible Built-Up Area under applicable zoning is recorded as ${formatNum(singleBuaSqFt, 0)} Sqft (${formatNum(singleBuaSqM, 2)} Sqm).`,
          'Area statement and development parameters are subject to statutory master plan verification and municipal layout approval.',
        ]
      : [
          diffSqM > 1
            ? 'As Observed from Area Statement from the Developer & Site Survey, BUA is different.'
            : 'Area Statement from the Developer & Site Survey has been cross-verified on site.',
          'Sanction and completion drawings reflect approved structural and architectural envelopes.',
        ];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="Architecture & Structure"
      slideSubtitle="Project Brief, Plot Area Statement & Floor Level Schedule"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full space-y-3.5 text-slate-800 font-sans">
        {/* 1. Project Brief Bullets */}
        <div className="space-y-1.5">
          <h3 className="font-heading text-[16px] font-bold text-[#43637D] tracking-tight">
            Project Brief:
          </h3>
          <ul className="space-y-1 text-[13.5px] text-slate-700 leading-[1.42] pl-1 font-sans">
            <li className="flex items-start gap-2">
              <span className="text-[#43637D] font-bold">•</span>
              <span>
                <strong className="font-semibold text-slate-900">{projectName}</strong> is a{' '}
                {isLand ? 'Land Parcel' : `${propertyTypeLabel} Building`}. {assetNounCap} configuration is {floorConfigText}.
              </span>
            </li>
            {isLand ? (
              <li className="flex items-start gap-2">
                <span className="text-[#43637D] font-bold">•</span>
                <span>The site is currently an unencumbered land parcel designated for planned development.</span>
              </li>
            ) : (foodCourtFloors.length > 0 || multiplexFloors.length > 0) ? (
              <li className="flex items-start gap-2">
                <span className="text-[#43637D] font-bold">•</span>
                <span>
                  {foodCourtFloors.length > 0 ? `Food Court is at ${foodCourtLevel} level.` : ''}
                  {foodCourtFloors.length > 0 && multiplexFloors.length > 0 ? ' & ' : ''}
                  {multiplexFloors.length > 0 ? `Multiplex is at ${multiplexLevel} level.` : ''}
                </span>
              </li>
            ) : null}
            <li className="flex items-start gap-2">
              <span className="text-[#43637D] font-bold">•</span>
              <span>
                The {projectName} is {isLand ? 'situated in an established master planned growth corridor' : `a Part of a Larger mixed-use development scheme which includes ${developmentScheme}`}.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#43637D] font-bold">•</span>
              <span>
                {isLand
                  ? 'Site verification confirms an open plot parcel ready for physical infrastructure planning.'
                  : `Presently as per Sanctioned scheme only ${constructedScope} is constructed at Site.`}
              </span>
            </li>
          </ul>
        </div>

        {/* 2. Plot Area Details Bullets */}
        <div className="space-y-1.5">
          <h3 className="font-heading text-[16px] font-bold text-[#43637D] tracking-tight">
            Plot area details:
          </h3>
          <ul className="space-y-1 text-[13.5px] text-slate-700 leading-[1.42] pl-1 font-sans">
            <li className="flex items-start gap-2">
              <span className="text-[#43637D] font-bold">•</span>
              <span>
                The {assetNounLower} has a {isLand ? 'permissible ' : ''}built-up area{isFarOnly ? ' (BUA - FAR only)' : ''} of{' '}
                <strong className="font-semibold text-slate-900">
                  {formatNum(devTotalSqM, 2)} Sqm
                </strong>{' '}
                i.e.{' '}
                <strong className="font-semibold text-slate-900">
                  {formatNum(devTotalSqFt, 0)} Sqft
                </strong>
                {isLand ? ', as per development controls / shared records' : ', As / Details shared by the Developer'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#43637D] font-bold">•</span>
              <span>
                {buildingHeight ? (
                  <>
                    The maximum building height from Road level. i.e. +/- 0.0 Lvl is{' '}
                    <strong className="font-semibold text-slate-900">{buildingHeight}</strong>
                  </>
                ) : isLand ? (
                  <>
                    Building height and ground coverage parameters are governed by statutory master plan zoning controls.
                  </>
                ) : (
                  <>
                    Building height is governed by statutory ground coverage and permissible FAR controls.
                  </>
                )}
              </span>
            </li>
          </ul>
        </div>

        {/* 3. Side-by-Side BUA Statement Tables (Developer vs Physical Survey) */}
        <div className="grid grid-cols-2 gap-4">
          {/* Left Table: BUA Statement by Developer */}
          <div className="border border-slate-300 bg-white overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-[11.5px]">
              <thead>
                <tr
                  className="text-white font-bold text-center text-[12px] uppercase"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th colSpan={4} className="py-1.5 px-2 border border-slate-300/80">
                    {isFarOnly ? 'BUA (FAR Only) Statement by Developer' : 'BUA Statement by Developer'}
                  </th>
                </tr>
                <tr
                  className="text-white font-bold text-[11px]"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th rowSpan={2} className="py-1 px-1.5 w-[36px] text-center border border-slate-300/80">
                    Sr.no
                  </th>
                  <th rowSpan={2} className="py-1 px-2 border border-slate-300/80">
                    Particulars
                  </th>
                  <th colSpan={2} className="py-1 px-2 text-center border border-slate-300/80">
                    {isFarOnly ? 'BUA (FAR only)' : 'BUA Statement'}
                  </th>
                </tr>
                <tr
                  className="text-white font-bold text-[10.5px]"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th className="py-1 px-2 text-right border border-slate-300/80">
                    {isFarOnly ? 'BUA (FAR only) in sq.m' : 'BUA in sq.m'}
                  </th>
                  <th className="py-1 px-2 text-right border border-slate-300/80">
                    {isFarOnly ? 'BUA (FAR only) in sq.ft' : 'BUA in sq.ft'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {buaRows.map((r) => (
                  <tr key={`dev-${r.srNo}`} className="bg-white text-slate-800">
                    <td className="py-1 px-1.5 text-center border border-slate-300">{r.srNo}</td>
                    <td className="py-1 px-2 border border-slate-300 font-medium">
                      {r.particulars}
                    </td>
                    <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                      {formatNum(r.devSqM, 2)}
                    </td>
                    <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                      {formatNum(r.devSqFt, 2)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-extrabold text-slate-900">
                  <td className="py-1 px-1.5 text-center border border-slate-300">
                    {buaRows.length + 1}
                  </td>
                  <td className="py-1 px-2 border border-slate-300">Total</td>
                  <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                    {formatNum(devTotalSqM, 2)}
                  </td>
                  <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                    {formatNum(devTotalSqFt, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Right Table: BUA Statement as per physical Survey */}
          <div className="border border-slate-300 bg-white overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-[11.5px]">
              <thead>
                <tr
                  className="text-white font-bold text-center text-[12px] uppercase"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th colSpan={4} className="py-1.5 px-2 border border-slate-300/80">
                    {isLand
                      ? 'Site Plot Area & Land Details'
                      : hasLeasable
                      ? 'Floor Leasable Area Statement'
                      : 'BUA Statement as per physical Survey'}
                  </th>
                </tr>
                <tr
                  className="text-white font-bold text-[11px]"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th rowSpan={2} className="py-1 px-1.5 w-[36px] text-center border border-slate-300/80">
                    Sr.no
                  </th>
                  <th rowSpan={2} className="py-1 px-2 border border-slate-300/80">
                    Particulars
                  </th>
                  <th colSpan={2} className="py-1 px-2 text-center border border-slate-300/80">
                    {isLand ? 'Plot Area' : hasLeasable ? 'Floor Leasable Area' : 'BUA Statement'}
                  </th>
                </tr>
                <tr
                  className="text-white font-bold text-[10.5px]"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th className="py-1 px-2 text-right border border-slate-300/80">
                    {isLand ? 'Plot Area in sq.m' : hasLeasable ? 'Leasable in sq.m' : 'BUA in sq.m'}
                  </th>
                  <th className="py-1 px-2 text-right border border-slate-300/80">
                    {isLand ? 'Plot Area in sq.ft' : hasLeasable ? 'Leasable in sq.ft' : 'BUA in sq.ft'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {buaRows.map((r) => (
                  <tr key={`surv-${r.srNo}`} className="bg-white text-slate-800">
                    <td className="py-1 px-1.5 text-center border border-slate-300">{r.srNo}</td>
                    <td className="py-1 px-2 border border-slate-300 font-medium">
                      {r.particulars}
                    </td>
                    <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                      {formatNum(r.survSqM, 2)}
                    </td>
                    <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                      {formatNum(r.survSqFt, 2)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-extrabold text-slate-900">
                  <td className="py-1 px-1.5 text-center border border-slate-300">
                    {buaRows.length + 1}
                  </td>
                  <td className="py-1 px-2 border border-slate-300">Total</td>
                  <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                    {formatNum(survTotalSqM, 2)}
                  </td>
                  <td className="py-1 px-2 text-right border border-slate-300 font-mono">
                    {formatNum(survTotalSqFt, 2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Difference Note Bullet */}
        <div className="flex items-start gap-2 text-[13.5px] text-slate-700 leading-[1.42] pl-1 font-medium">
          <span className="text-[#43637D] font-bold">•</span>
          <span>{differenceNote}</span>
        </div>

        {/* 5. Bottom Section: Floor Level & Nomenclature Table (Left) + Observations Bullets (Right) */}
        <div className="grid grid-cols-12 gap-4 items-start pt-0.5">
          {/* Left: Floor Level & Floor Nomenclature Table */}
          <div className="col-span-6 border border-slate-300 bg-white overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr
                  className="text-white font-bold text-[12.5px] uppercase"
                  style={{ backgroundColor: '#43637D' }}
                >
                  <th className="py-2 px-1.5 w-[36px] text-center border border-slate-300/80 leading-tight">
                    Sl.
                    <br />
                    No.
                  </th>
                  <th className="py-2 px-2 text-center border border-slate-300/80">Floor Level</th>
                  <th className="py-2 px-2 text-center border border-slate-300/80">
                    Floor Nomenclature
                  </th>
                </tr>
              </thead>
              <tbody>
                {floorLevelList.map((fl, idx) => (
                  <tr key={fl.id || idx} className="bg-white text-slate-800">
                    <td className="py-1 px-1.5 text-center border border-slate-300 font-bold">
                      {fl.slNo ?? idx + 1}
                    </td>
                    <td className="py-1 px-2 border border-slate-300 font-mono text-[11.5px]">
                      {fl.floorLevel}
                    </td>
                    <td className="py-1 px-2 border border-slate-300 font-medium">
                      {fl.floorNomenclature}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right: Area Statement & OC / Sanction Drawing Observations */}
          <div className="col-span-6 pt-0.5">
            <ul className="space-y-2.5 text-[13px] text-slate-700 leading-[1.45] font-medium">
              {areaObservations.map((obsText, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#43637D] font-bold">•</span>
                  <span>{obsText}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
