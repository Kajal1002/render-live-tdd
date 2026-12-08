import React from 'react';
import { SlideShell } from './SlideShell';
import {
  ProjectMetadata,
  PropertyBuilding,
  ProjectIdentity,
  PropertyUsageType,
  CategorizedDocument,
  VerifiedLocation,
} from '@/lib/types';

interface SlideSiteLayoutProps {
  sectionNumber?: string;
  metadata: ProjectMetadata;
  property?: PropertyBuilding;
  identity?: ProjectIdentity;
  usages?: PropertyUsageType[];
  documents?: CategorizedDocument[];
  location?: VerifiedLocation;
  satelliteUrl?: string;
  pageNumber?: number;
  totalPages?: number;
}

function formatFloorLevelLabel(floorName: string): string {
  const lower = (floorName || '').toLowerCase();
  if (lower.includes('third') && lower.includes('fourth')) return '3rd & 4th Floor';
  if (lower.includes('ground') && lower.includes('upper')) return 'Upper Ground Floor';
  if (lower.includes('ground')) return 'Ground Floor';
  if (lower.includes('first') || lower.includes('1f') || lower.includes('1st')) return '1st Floor';
  if (lower.includes('second') || lower.includes('2f') || lower.includes('2nd')) return '2nd Floor';
  if (lower.includes('third') || lower.includes('3f') || lower.includes('3rd')) return '3rd Floor';
  if (lower.includes('fourth') || lower.includes('4f') || lower.includes('4th')) return '4th Floor';
  return floorName;
}

const DEFAULT_DROPDOWN_LABELS = new Set([
  '01 — site layout & general observations (section 01)',
  '01 — master sanctioned plan / site plan drawing (section 01)',
  '01 — built-up area & floor plan drawing (section 01)',
  '02 — executive summary key plan / drawing (section 02)',
  '03 — architecture & structure layout drawing (section 03)',
  '04 — mep: electrical sld & substation drawing (section 04)',
  '04 — mep: hvac chiller plant & ahu drawing (section 04)',
  '04 — mep: fire fighting & escape route drawing (section 04)',
  '04 — mep: plumbing / wtp / stp schematic drawing (section 04)',
  '05 — cost assessment supporting drawing (section 05)',
  'site layout & general observations',
]);

export const SlideSiteLayout: React.FC<SlideSiteLayoutProps> = ({
  sectionNumber = '01',
  metadata,
  property,
  identity,
  usages,
  documents = [],
  location,
  satelliteUrl,
  pageNumber,
  totalPages,
}) => {
  // 1. Resolve manually uploaded drawing for Site Layout (NEVER use fake/sample or auto-fetched satellite images)
  const uploadedSiteLayoutDoc = [...documents]
    .reverse()
    .find(
      (d) =>
        d.fileUrl &&
        d.fileUrl.startsWith('data:image/') &&
        (d.placementTarget === 'site_layout' ||
          (d.placementLabel || '').toLowerCase().includes('site layout'))
    );

  const manualUploadedImageUrl =
    uploadedSiteLayoutDoc?.fileUrl ||
    (satelliteUrl && satelliteUrl.startsWith('data:image/') ? satelliteUrl : '');

  const hasUploadedDrawing = Boolean(manualUploadedImageUrl);

  // Only display a label on the uploaded image if the client manually wrote it (not filename, not default dropdown label)
  const rawPlacementLabel = (uploadedSiteLayoutDoc?.placementLabel || '').trim();
  const manualImageCaption =
    rawPlacementLabel &&
    !DEFAULT_DROPDOWN_LABELS.has(rawPlacementLabel.toLowerCase()) &&
    rawPlacementLabel.toLowerCase() !== (uploadedSiteLayoutDoc?.fileName || '').toLowerCase()
      ? rawPlacementLabel
      : '';

  // 2. Resolve Project Name from client inputs (never fallback to "Shipra Mall")
  const rawProjectName = (metadata.projectName || identity?.projectName || '').trim();
  const locationFirstPart = (location?.formattedAddress || metadata.address || '')
    .split(',')[0]
    ?.trim();
  const projectName =
    rawProjectName
      ? rawProjectName
      : locationFirstPart &&
        !locationFirstPart.toLowerCase().includes('plot no')
      ? locationFirstPart
      : 'Subject Property';

  // 3. Resolve Building Type & Noun
  const rawPropType = (metadata.propertyType || identity?.propertyType || 'Retail Building').trim();
  const buildingTypeLabel = rawPropType.toLowerCase().includes('building')
    ? rawPropType
    : rawPropType.toLowerCase().includes('retail')
    ? 'Retail Building'
    : `${rawPropType} Building`;

  const isMall =
    projectName.toLowerCase().includes('mall') ||
    rawPropType.toLowerCase().includes('mall') ||
    (usages || []).includes('Mall') ||
    (usages || []).includes('Retail');
  const assetNounCap = isMall ? 'Mall' : 'Building';
  const assetNounLower = isMall ? 'mall' : 'building';

  // 4. Resolve Floor Configuration & Key Amenities Floors from client inputs
  const floorRecords = property?.floorRecords || [];
  const floorConfigText =
    metadata.floorConfiguration ||
    (floorRecords.length > 0
      ? floorRecords.map((f) => f.floorName).join(' + ')
      : 'Ground Floor + Upper Ground Floor + First Floor + Second Floor + Third Floor');

  const foodCourtFloors = floorRecords
    .filter((f) => (f.usage || '').toLowerCase().includes('food court'))
    .map((f) => formatFloorLevelLabel(f.floorName));
  const multiplexFloors = floorRecords
    .filter((f) => (f.usage || '').toLowerCase().includes('multiplex'))
    .map((f) => formatFloorLevelLabel(f.floorName));

  const foodCourtLevel = foodCourtFloors.length > 0 ? foodCourtFloors.join(' & ') : '2nd Floor';
  const multiplexLevel = multiplexFloors.length > 0 ? multiplexFloors.join(' & ') : '3rd & 4th Floor';

  const hasFoodCourtOrMultiplex =
    foodCourtFloors.length > 0 ||
    multiplexFloors.length > 0 ||
    (usages || []).includes('Food Court') ||
    (usages || []).includes('Multiplex');

  const amenityLocationClause = hasFoodCourtOrMultiplex
    ? ` Food Court is at ${foodCourtLevel} level. & Multiplex is at ${multiplexLevel} level.`
    : '';

  // 5. Resolve Development Scheme, Status, Constructed Scope
  const developmentScheme =
    property?.developmentScheme?.trim() ||
    (usages && usages.length > 0
      ? usages.join(', ')
      : 'Multiplex & Recreational Complex, Hotel Block & Banquet Hall');

  const buildingStatus = identity?.currentStatus || 'Operational';

  const constructedScope =
    property?.constructedScope?.trim() ||
    identity?.propertySubtype?.trim() ||
    'Multiplex & Recreational Complex';

  // 6. Resolve Built-Up Area (Sqm + SqFt) & Leasable Area
  const buaSqFt =
    property?.builtUpAreaSqFt && property.builtUpAreaSqFt > 0
      ? property.builtUpAreaSqFt
      : floorRecords.reduce(
          (sum, f) => sum + (Number(f.surveyAreaSqFt) || Number(f.approvedAreaSqFt) || 0),
          0
        ) || 525321;

  const buaSqm = (buaSqFt / 10.763995).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const buaSqFtFormatted = buaSqFt.toLocaleString('en-IN');

  const leasableSqFt = Number(property?.leasableAreaSqFt) || 0;
  const leasableText =
    leasableSqFt > 0
      ? `The Leasable area for shops is ${(leasableSqFt / 10.763995).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} Sqm i.e. ${leasableSqFt.toLocaleString('en-IN')} SqFt as shared by the developer.`
      : 'The Leasable area for shops is not Shared by the developer.';

  // 7. Resolve Building Height, Approval Year, Floor-to-Floor Height, Ramp Slope
  const buildingHeight =
    metadata.buildingHeightMeters || property?.buildingHeightMeters || 26.328;
  const approvalYear = (property?.completionDrawingYear ?? '2005').trim();
  const approvalYearClause = approvalYear ? ` approved in year ${approvalYear}` : '';

  const floorToFloorHeight = property?.typicalFloorHeightMeters || 4;
  const rampSlope = (property?.rampSlope || '1:12').trim();

  const observationBullets: string[] = [
    `${projectName} is a ${buildingTypeLabel}. ${assetNounCap} configuration is ${floorConfigText}.${amenityLocationClause}`,
    `The ${projectName} is a Part of a Larger mixed-use development scheme which includes ${developmentScheme}.`,
    `Building status: ${buildingStatus}.`,
    `Presently as per Sanctioned scheme only ${constructedScope} is constructed at Site.`,
    `The ${assetNounLower} has a built-up area of ${buaSqm} Sqm i.e. ${buaSqFtFormatted} SqFt as shared by the Developer.`,
    leasableText,
    `The maximum building height from Road lvl. i.e. +/- 0.0 Lvl is ${buildingHeight} Mts as per Completion Drawings${approvalYearClause}.`,
    `Floor to floor height: ${floorToFloorHeight} Mts for All Floor Levels.`,
    `Access ramps to the Entrance are designed in ${rampSlope} slope.`,
  ];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle="Site Layout & General Observations"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-between space-y-5">
        {/* Top: General Observations (Always at the top) */}
        <div
          className={`bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col ${
            hasUploadedDrawing ? 'p-5 flex-none' : 'p-8 flex-none'
          }`}
        >
          <h3
            className={`font-heading font-bold uppercase tracking-wide text-[#1B2A4A] ${
              hasUploadedDrawing ? 'text-[12.5px] mb-3 pb-2' : 'text-[13.5px] mb-5 pb-2.5'
            } border-b border-slate-200`}
          >
            GENERAL OBSERVATIONS
          </h3>

          <ul
            className={`font-sans text-slate-700 ${
              hasUploadedDrawing
                ? 'space-y-2 text-[12px] leading-relaxed'
                : 'space-y-3.5 text-[13.5px] leading-relaxed'
            }`}
          >
            {observationBullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="text-[#1B2A4A] font-black text-sm leading-snug select-none">
                  •
                </span>
                <span className="flex-1 text-slate-700 font-medium">{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom: Uploaded Drawing / Image (Below General Observations, with NO text overlay unless manually written) */}
        {hasUploadedDrawing && (
          <div className="flex-1 min-h-[340px] bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm relative flex flex-col items-center justify-center p-3">
            {manualImageCaption && (
              <div className="w-full text-left mb-2 pb-1.5 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1B2A4A]">
                  {manualImageCaption}
                </span>
              </div>
            )}
            <div className="flex-1 w-full h-full flex items-center justify-center overflow-hidden">
              <img
                src={manualUploadedImageUrl}
                alt={manualImageCaption || 'Uploaded Site Drawing'}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </SlideShell>
  );
};
