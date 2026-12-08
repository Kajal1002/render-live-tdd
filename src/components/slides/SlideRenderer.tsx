import React from 'react';
import { FullTDDReport, CustomSlide, UnifiedObservation, RiskObservation, EquipmentSummaryRow, ArchEntranceObservationPage, FireCircleDiagramItem, ArchPhotoObservationPage, RPwDCheckPage } from '@/lib/types';
import { defaultRiskObservations, defaultEquipmentSummaries, defaultArchEntrancePages, defaultFireCircleDiagrams, defaultFireCircleInference, defaultArchPhotoObservationPages, defaultRPwDCheckPages, standardRPwDCheckPages, defaultBuildingCompliance } from '@/lib/sample-data';
import { SlideCover } from './SlideCover';
import { SlideBuildingCompliance } from './SlideBuildingCompliance';
import { SlideTOC, getActiveSections } from './SlideTOC';
import { SlideProjectBrief } from './SlideProjectBrief';
import { SlideScopeOfWork } from './SlideScopeOfWork';
import { SlideConnectivity } from './SlideConnectivity';
import { SlideSiteLayout } from './SlideSiteLayout';
import { SlideTimeline } from './SlideTimeline';
import { SlideBoundaryDevelopment } from './SlideBoundaryDevelopment';
import { SlideExecutiveSummary } from './SlideExecutiveSummary';
import { SlideEquipmentSummary } from './SlideEquipmentSummary';
import { SlideArchitectureOverview } from './SlideArchitectureOverview';
import { SlideArchEntranceObservation } from './SlideArchEntranceObservation';
import { SlideFireCircleCheck } from './SlideFireCircleCheck';
import { SlideToiletFitment } from './SlideToiletFitment';
import { SlideArchPhotoObservation } from './SlideArchPhotoObservation';
import { SlideRPwDCheck } from './SlideRPwDCheck';
import { SlideAccessibility } from './SlideAccessibility';
import { SlideObservation } from './SlideObservation';
import { SlideBeforeAfter } from './SlideBeforeAfter';
import { SlideMEPElectrical } from './SlideMEPElectrical';
import { SlideMEPHVAC } from './SlideMEPHVAC';
import { SlideMEPElevatorFire } from './SlideMEPElevatorFire';
import { SlideAMC } from './SlideAMC';
import { SlideCostAssessment } from './SlideCostAssessment';
import { SlideAbbreviations } from './SlideAbbreviations';
import { SlideDisclaimer } from './SlideDisclaimer';
import { SlideCustom } from './SlideCustom';
import { SlideSectionDivider } from './SlideSectionDivider';
import { SlideShell, ReportBrandingProvider } from './SlideShell';
import { SlideMEPElectricalIntro } from './SlideMEPElectricalIntro';
import { SlideMEPPowerDistribution } from './SlideMEPPowerDistribution';
import { SlideMEPPowerConsumption } from './SlideMEPPowerConsumption';
import { SlideMEPTransformersAndAnalysis } from './SlideMEPTransformersAndAnalysis';
import { SlideMEPConclusion } from './SlideMEPConclusion';
import { SlideMEPTransformersAndPQ } from './SlideMEPTransformersAndPQ';
import { SlideMEPDGAuxiliaries } from './SlideMEPDGAuxiliaries';
import { SlideMEPLVPanels } from './SlideMEPLVPanels';
import {
  SlideMEPLVMainLT,
  SlideMEPLVMainLTPhotos,
  SlideMEPLVDGSync,
  SlideMEPLVHVAC,
  SlideMEPLVMallPart1,
  SlideMEPLVMallPart2,
  SlideMEPLVMallPhotos,
  SlideMEPSLD,
} from './SlideMEPLVPanelsSuite';
import { SlideMEPThermalIntro, SlideMEPThermalContinuation } from './SlideMEPThermalSuite';
import {
  SlideMEPEarthResistanceIntro,
  SlideMEPEarthResistanceContinuation,
} from './SlideMEPEarthResistanceSuite';
import {
  SlideMEPLuxTestingIntro,
  SlideMEPLuxTestingContinuation,
  SlideMEPLuxTestingPart5Photos,
  SlideMEPLuxTestingPhotoEvidence1,
  SlideMEPLuxTestingPhotoEvidence2,
} from './SlideMEPLuxTestingSuite';
import { defaultMepEarthResistanceData } from '@/lib/mep-earth-data';
import { defaultMepThermalInspectionData } from '@/lib/mep-thermal-data';
import { defaultMepLuxLevelTestingData } from '@/lib/mep-lux-data';
import { SlideMEPTestingAudits } from './SlideMEPTestingAudits';
import { SlideMEPElectricalObservations } from './SlideMEPElectricalObservations';
import { SlideMEPCustomPage } from './SlideMEPCustomPage';
import { SlideMEPTransformerTable } from './SlideMEPTransformerTable';
import { SlideMEPTransformerPhotos } from './SlideMEPTransformerPhotos';
import { SlideMEPPowerQualityAudit } from './SlideMEPPowerQualityAudit';
import { SlideMEPPowerQualityWaveforms } from './SlideMEPPowerQualityWaveforms';
import { SlideMEPDGSets } from './SlideMEPDGSets';
import { SlideMEPCondenserPumps } from './SlideMEPCondenserPumps';
import { SlideMEPCoolingTowers } from './SlideMEPCoolingTowers';
import { SlideMEPDGVentilation } from './SlideMEPDGVentilation';
import { SlideMEPFuelStorage } from './SlideMEPFuelStorage';
import { defaultMEPElectricalSection } from '@/lib/mep-electrical-data';
import { defaultMepElectricalObservations } from '@/lib/mep-observations-data';
import {
  SlideMEPVTIntro,
  SlideMEPEscalatorChecklist,
  SlideMEPEscalatorPhotos,
  SlideMEPLiftChecklist,
  SlideMEPLiftPhotos,
  SlideMEPLiftBreakdown,
} from './SlideMEPVerticalTransportation';
import { defaultMepVerticalTransportationData } from '@/lib/mep-vt-data';

export interface SlideItem {
  id: string;
  type: string;
  title: string;
  sectionNum?: string;
  sectionKey?: string;
  data?: any;
  chartPageIndex?: number;
  transformerItem?: any;
  photoPageIndex?: number;
  waveformPageIndex?: number;
  obsPageIndex?: number;
  totalObsPages?: number;
  escalator?: any;
  part?: 1 | 2;
  escalatorIndex?: number;
  photos?: any[];
  lift?: any;
  liftIndex?: number;
  breakdownLift?: any;
  auditorNote?: string;
  isSectionStart?: boolean;
  sectionHeaderTitle?: string;
  sectionHeaderPhotoUrl?: string;
}

export function resolveExecutiveRiskObservations(raw?: RiskObservation[]): RiskObservation[] {
  if (Array.isArray(raw)) return raw;
  return [];
}

export function resolveExecutiveEquipmentRows(raw?: EquipmentSummaryRow[]): EquipmentSummaryRow[] {
  if (Array.isArray(raw)) return raw;
  return [];
}

export function hasMEPContent(report?: FullTDDReport | null): boolean {
  if (!report) return false;
  const mep = report.mepElectricalSection;
  const vt = report.verticalTransportation;
  if (!mep && !vt) return false;

  const hasElectrical = Boolean(
    (mep?.designBasisText && mep.designBasisText.trim().length > 0) ||
    (mep?.introText && mep.introText.trim().length > 0) ||
    (mep?.sanctionedLoadKva && Number(mep.sanctionedLoadKva) > 0) ||
    (Array.isArray(mep?.transformers) && mep.transformers.length > 0) ||
    (Array.isArray(mep?.dgSets) && mep.dgSets.length > 0) ||
    (Array.isArray(mep?.distributionBlocks) && mep.distributionBlocks.length > 0) ||
    (Array.isArray(mep?.electricalObservations) && mep.electricalObservations.length > 0) ||
    (Array.isArray(mep?.consumptionRows) && mep.consumptionRows.length > 0) ||
    (Array.isArray(mep?.detailedTransformers) && mep.detailedTransformers.length > 0) ||
    (Array.isArray(mep?.standardCodes) && mep.standardCodes.length > 0) ||
    (Array.isArray(mep?.customPages) && mep.customPages.length > 0) ||
    (mep?.thermalInspection?.scanItems && mep.thermalInspection.scanItems.length > 0) ||
    (mep?.earthResistance?.items && mep.earthResistance.items.length > 0) ||
    (mep?.luxLevelTesting?.items && mep.luxLevelTesting.items.length > 0) ||
    (mep?.stpCapacityKld && mep.stpCapacityKld.trim().length > 0) ||
    (mep?.fireSetup && mep.fireSetup.trim().length > 0) ||
    (mep?.hvacSetup && mep.hvacSetup.trim().length > 0)
  );

  const hasVT = Boolean(
    (vt?.elevatorsCount && Number(vt.elevatorsCount) > 0) ||
    (vt?.escalatorsCount && Number(vt.escalatorsCount) > 0) ||
    (vt?.vendor && vt.vendor.trim().length > 0) ||
    (vt?.details && vt.details.trim().length > 0) ||
    (Array.isArray(vt?.lifts) && vt.lifts.length > 0) ||
    (Array.isArray(vt?.escalators) && vt.escalators.length > 0) ||
    (Array.isArray(vt?.introParagraphs) && vt.introParagraphs.length > 0)
  );

  return hasElectrical || hasVT;
}

export function hasComplianceContent(report?: FullTDDReport | null): boolean {
  if (!report) return false;
  return Array.isArray(report.buildingCompliance) && report.buildingCompliance.length > 0;
}

export function hasCostAssessmentContent(report?: FullTDDReport | null): boolean {
  if (!report) return false;
  const std = report.standardCostAssessment;
  const hasCostRows = Boolean(
    (Array.isArray(report.costItems) && report.costItems.length > 0) ||
    (Array.isArray(report.costs) && report.costs.length > 0) ||
    (std && (
      (Array.isArray(std.civilRows) && std.civilRows.some((r: any) => (r.immediately || 0) > 0 || (r.goodToHave || 0) > 0 || (r.directTotal || 0) > 0)) ||
      (Array.isArray(std.mepRows) && std.mepRows.some((r: any) => (r.capex || 0) > 0 || (r.opex || 0) > 0))
    ))
  );
  return hasCostRows;
}

export function getEquipmentRowVisualWeight(row: EquipmentSummaryRow): number {
  const remarkLines = (row.remarks || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const remarkWeight = remarkLines.reduce((acc, line) => {
    return acc + Math.max(1, Math.ceil(line.length / 45));
  }, 0);

  const detailLines = (row.details || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const detailWeight = detailLines.reduce((acc, line) => {
    return acc + Math.max(1, Math.ceil(line.length / 25));
  }, 0);

  return Math.max(1, remarkWeight, detailWeight);
}

export function chunkEquipmentRows(
  rows: EquipmentSummaryRow[],
  maxRowsPerSlide = 10
): EquipmentSummaryRow[][] {
  if (rows.length === 0) return [];
  if (rows.length <= maxRowsPerSlide) return [rows];

  const totalChunks = Math.ceil(rows.length / maxRowsPerSlide);
  const rowsPerChunk = Math.ceil(rows.length / totalChunks);
  const chunks: EquipmentSummaryRow[][] = [];
  for (let i = 0; i < rows.length; i += rowsPerChunk) {
    chunks.push(rows.slice(i, i + rowsPerChunk));
  }
  return chunks;
}

export function compileSlideDeck(report: FullTDDReport): SlideItem[] {
  const slides: SlideItem[] = [];
  const rawSec = report.metadata.selectedSections || [];

  const isLand = Boolean(
    (report.metadata?.propertyType && /land|plot/i.test(report.metadata.propertyType)) ||
    (report.property?.propertyType && /land|plot/i.test(report.property.propertyType)) ||
    (report.metadata?.projectName && /land|plot/i.test(report.metadata.projectName))
  );

  const riskObs = resolveExecutiveRiskObservations(report.riskObservations);
  const equipRows = resolveExecutiveEquipmentRows(report.equipmentSummaries);
  const hasExecutiveSummary = (riskObs.length > 0 || equipRows.length > 0);
  const hasMep = hasMEPContent(report);
  const hasCompliance = hasComplianceContent(report);
  const hasCost = hasCostAssessmentContent(report);

  // Exclude sections if report has no corresponding extracted/verified data
  const sec = rawSec.filter((s) => {
    if (!hasExecutiveSummary && s === '02_exec_summary') return false;
    if (isLand && s === '03_accessibility') return false;
    if (!hasMep && (s.startsWith('04_mep_') || s === '04_amc_records')) return false;
    if (!hasCompliance && s === '04_building_compliance') return false;
    if (!hasCost && s === '05_cost_assessment') return false;
    return true;
  });

  // Compute dynamic active sequential sections
  const activeSections = getActiveSections(sec);
  const secMap: Record<string, string> = {};
  activeSections.forEach((s) => {
    secMap[s.key] = s.sectionNum;
  });

  // Cover Slide
  slides.push({
    id: 'cover',
    type: 'cover',
    title: 'Cover Slide',
  });

  // Table of Contents
  slides.push({
    id: 'toc',
    type: 'toc',
    title: 'Table of Contents',
  });

  // Section 01: Project Brief & Scope (Dynamically Numbered)
  const sec1Num = secMap['brief_scope'];
  if (sec1Num) {
    slides.push({ id: 'sec-01', type: 'divider', title: 'Project Brief & Scope of Work', sectionNum: sec1Num });

    if (sec.includes('01_brief_scope')) {
      const floorRecords = Array.isArray(report.property?.floorRecords) && report.property.floorRecords.length > 0
        ? report.property.floorRecords
        : undefined;

      const floorsCount = floorRecords ? floorRecords.length : 6;

      if (floorsCount <= 6) {
        slides.push({
          id: 'proj-brief',
          type: 'project_brief',
          title: 'Project Brief & Salient Features',
          sectionNum: sec1Num,
          data: {
            floorsChunk: floorRecords,
            allFloorsForTotal: floorRecords,
            part: 1,
            totalParts: 1,
            hideTopBrief: false,
          },
        });
      } else {
        const allFloors = floorRecords!;
        const firstChunkSize = 6;
        const contChunkSize = 14;
        const chunks: Array<typeof floorRecords> = [];
        chunks.push(allFloors.slice(0, firstChunkSize));
        for (let i = firstChunkSize; i < allFloors.length; i += contChunkSize) {
          chunks.push(allFloors.slice(i, i + contChunkSize));
        }
        const totalParts = chunks.length;

        chunks.forEach((chunk, cIdx) => {
          const partNum = cIdx + 1;
          slides.push({
            id: partNum === 1 ? 'proj-brief' : `proj-brief-p${partNum}`,
            type: 'project_brief',
            title: partNum === 1 ? 'Project Brief & Salient Features' : 'Built-Up Area & Floor Level Schedule (Continued)',
            sectionNum: sec1Num,
            data: {
              floorsChunk: chunk,
              allFloorsForTotal: allFloors,
              part: partNum,
              totalParts,
              hideTopBrief: partNum > 1,
            },
          });
        });
      }
      slides.push({ id: 'scope-of-work', type: 'scope_of_work', title: 'Scope of Technical Due Diligence (4 Pillars)', sectionNum: sec1Num });
    }
    if (sec.includes('01_connectivity')) {
      const connectivityList = Array.isArray(report.location?.transitPoints)
        ? report.location.transitPoints
        : Array.isArray(report.connectivityPoints)
        ? report.connectivityPoints
        : [];

      if (connectivityList.length <= 2) {
        slides.push({
          id: 'site-connectivity',
          type: 'site_connectivity',
          title: 'Site Connectivity: Road Network & Metro Transit',
          sectionNum: sec1Num,
          data: { points: connectivityList },
        });
      } else {
        for (let i = 0; i < connectivityList.length; i += 2) {
          const chunk = connectivityList.slice(i, i + 2);
          const partNum = Math.floor(i / 2) + 1;
          slides.push({
            id: partNum === 1 ? 'site-connectivity' : `site-connectivity-${partNum}`,
            type: 'site_connectivity',
            title: partNum === 1 ? 'Site Connectivity: Road Network & Metro Transit' : 'Site Connectivity (Continued)',
            sectionNum: sec1Num,
            data: { points: chunk },
          });
        }
      }
      slides.push({ id: 'site-layout', type: 'site_layout', title: 'Site Layout & General Observations', sectionNum: sec1Num });
    }
    if (sec.includes('01_timeline') && report.timelineMilestones && report.timelineMilestones.length >= 1) {
      const seen = new Set<string>();
      const ms = report.timelineMilestones.filter((m) => {
        const key = `${m.year}-${m.dateLabel}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      for (let i = 0; i < ms.length; i += 2) {
        const m1 = ms[i];
        const m2 = ms[i + 1];
        const slideIdx = Math.floor(i / 2) + 1;
        slides.push({
          id: `timeline-${slideIdx}`,
          type: 'timeline',
          title: m2
            ? `Timeline Tracking: Google Imagery (${m1.dateLabel} – ${m2.dateLabel})`
            : `Timeline Tracking: Google Imagery (${m1.dateLabel})`,
          sectionNum: sec1Num,
          data: { m1, m2, idx1: i, idx2: m2 ? i + 1 : undefined },
        });
      }
      slides.push({
        id: 'boundary-development',
        type: 'boundary_development',
        title: 'Timeline Tracking: Boundary Wall Imagery & Site Photographs',
        sectionNum: sec1Num,
      });
    }
  }

  // Section 02: Executive Summary (Dynamically Numbered — matching Reference PPTX Slides 14–26)
  const sec2Num = secMap['exec_summary'];

  if (sec2Num && hasExecutiveSummary) {
    slides.push({ id: 'sec-02', type: 'divider', title: 'Executive Summary', sectionNum: sec2Num });

    // Group observations by sectionCode / category
    const categoryGroups: Array<{
      category: string;
      sectionCode: string;
      rows: RiskObservation[];
    }> = [];

    riskObs.forEach((r) => {
      const rawSec = (r.section || r.discipline || 'ARCHITECTURE').trim();
      const upperSec = rawSec.toUpperCase();
      const normalizedCategory =
        upperSec === 'ARCH' || upperSec === 'ARCHITECTURE' || upperSec.includes('CIVIL')
          ? 'ARCHITECTURE'
          : upperSec === 'MEP'
          ? 'MEP SERVICES'
          : rawSec;
      const defaultCode = normalizedCategory.toUpperCase().includes('ARCH') ? 'B' : 'C';
      const code = (r.sectionCode || defaultCode).trim().toUpperCase();

      let existing = categoryGroups.find(
        (g) =>
          g.sectionCode === code &&
          g.category.toUpperCase() === normalizedCategory.toUpperCase()
      );
      if (!existing) {
        existing = { category: normalizedCategory, sectionCode: code, rows: [] };
        categoryGroups.push(existing);
      }
      existing.rows.push({
        ...r,
        description: r.description || r.observation || (r as any).observationText || '',
        wayForward: r.wayForward || r.recommendation || '',
        risk: r.risk || r.riskRating || 'Low',
      });
    });

    const getEquipByGroup = (grp: string) =>
      equipRows.filter((e) => (e.group || 'ELEC_1').toUpperCase() === grp.toUpperCase());

    const pushObsGroupSlides = (
      code: string,
      maxRowsPerSlide: number,
      combinedEquipGroup?: string | EquipmentSummaryRow[],
      combinedEquipHeader?: 'Equipment' | 'System'
    ) => {
      const matchingGroups = categoryGroups.filter((g) => g.sectionCode === code);
      matchingGroups.forEach((group, gIdx) => {
        const equipList = combinedEquipGroup
          ? Array.isArray(combinedEquipGroup)
            ? combinedEquipGroup
            : getEquipByGroup(combinedEquipGroup)
          : undefined;
        const hasEquip = equipList && equipList.length > 0;
        const effMaxRows = hasEquip ? Math.min(maxRowsPerSlide, 7) : maxRowsPerSlide;

        const totalChunks = Math.ceil(group.rows.length / effMaxRows) || 1;
        const rowsPerChunk = Math.ceil(group.rows.length / totalChunks);

        for (let c = 0; c < totalChunks; c++) {
          const chunk = group.rows.slice(c * rowsPerChunk, (c + 1) * rowsPerChunk);
          const slug = group.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const isLastChunk = c === totalChunks - 1;
          const inlineEquip = isLastChunk ? equipList : undefined;
          const isContinuation = c > 0;

          slides.push({
            id:
              c === 0
                ? `exec-risk-${code.toLowerCase()}-${slug}-${gIdx}`
                : `exec-risk-${code.toLowerCase()}-${slug}-${gIdx}-p${c + 1}`,
            type: 'exec_summary',
            title:
              isContinuation
                ? `Key Observations — ${group.category} (Continued)`
                : inlineEquip && inlineEquip.length > 0
                ? `Key Observations & System Summary — ${group.category}`
                : `Key Observations — ${group.category}`,
            sectionNum: sec2Num,
            data: {
              obs: chunk,
              category: group.category,
              sectionCode: group.sectionCode,
              equipmentRows: inlineEquip,
              equipmentHeaderLabel: combinedEquipHeader,
            },
          });
        }
      });
    };

    const pushStandaloneEquipSlide = (
      grp: string,
      title: string,
      subtitle: string,
      headerColLabel: 'Equipment' | 'System'
    ) => {
      const rows = getEquipByGroup(grp);
      if (rows.length === 0) return;

      const chunks = chunkEquipmentRows(rows, 10);
      const totalParts = chunks.length;

      chunks.forEach((chunkRows, cIdx) => {
        const partNum = cIdx + 1;
        const isContinuation = partNum > 1;
        const slideTitle = isContinuation ? `${title} (Continued)` : title;
        const slideSubtitle = isContinuation ? `${subtitle} (Continued)` : subtitle;
        slides.push({
          id: isContinuation ? `equip-summary-${grp.toLowerCase()}-p${partNum}` : `equip-summary-${grp.toLowerCase()}`,
          type: 'equip_summary',
          title: slideTitle,
          sectionNum: sec2Num,
          data: {
            rows: chunkRows,
            subtitle: slideSubtitle,
            headerColLabel,
            part: partNum,
            totalParts,
          },
        });
      });
    };

    // 1. Ref Slides 14 & 15: B | ARCHITECTURE (21 rows -> 11 on Slide 1, 10 on Slide 2)
    pushObsGroupSlides('B', 11);

    // 2. Ref Slide 16: C | MEP – Electrical (17 rows -> 9 on Slide 1, 8 on Slide 2)
    pushObsGroupSlides('C', 10);

    // 3. Ref Slide 17: H | MEP – Elevator & Escalators (16 rows -> 8 on Slide 1, 8 on Slide 2)
    pushObsGroupSlides('H', 10);

    // 4. Ref Slide 18: Equipment Summary — Electrical (Page 1) (ELEC_1, 9 rows)
    pushStandaloneEquipSlide(
      'ELEC_1',
      'Equipment Summary — Electrical (Page 1)',
      'Key Observations Summary — MEP Electrical Equipment',
      'Equipment'
    );

    // 5. Ref Slide 19: Equipment Summary — Electrical & Elevators (Page 2) (ELEC_2, 10 rows)
    pushStandaloneEquipSlide(
      'ELEC_2',
      'Equipment Summary — Electrical & Elevators (Page 2)',
      'Key Observations Summary — MEP Electrical & Elevators Equipment',
      'Equipment'
    );

    // 6. Ref Slide 20: D | MEP – Fire Fighting System (17 rows -> 9 on Slide 1, 8 on Slide 2)
    pushObsGroupSlides('D', 10);

    // 7. Ref Slide 21: System Summary — Fire Fighting System (FIRE, 5 rows)
    pushStandaloneEquipSlide(
      'FIRE',
      'System Summary — Fire Fighting System',
      'Key Observations Summary — MEP Fire Fighting System',
      'System'
    );

    // 8. F | MEP – Plumbing System (observations: 6 rows -> fits comfortably on 1 slide)
    pushObsGroupSlides('F', 10);

    // 9. System Summary — Plumbing System (PLUMB_1, 4 rows -> 1 slide)
    pushStandaloneEquipSlide(
      'PLUMB_1',
      'System Summary — Plumbing System',
      'Key Observations Summary — MEP Plumbing System',
      'System'
    );

    // 10. System Summary — Plumbing System (Continued) (PLUMB_2, 3 rows -> 1 slide)
    pushStandaloneEquipSlide(
      'PLUMB_2',
      'System Summary — Plumbing System (Continued)',
      'Key Observations Summary — MEP Plumbing System (Continued)',
      'System'
    );

    // 11. G | MEP – HVAC System (14 rows -> 7 on Slide 1, 7 on Slide 2)
    pushObsGroupSlides('G', 10);

    // 12. System Summary — HVAC System (all 8 rows fit comfortably on 1 slide)
    pushStandaloneEquipSlide(
      'HVAC',
      'System Summary — HVAC System',
      'Key Observations Summary — MEP HVAC System',
      'System'
    );

    // 13. Combined Slide: E | MEP – Building Management System (BMS) (row 1) + BMS System Summary (6 rows)
    const bmsRows = getEquipByGroup('BMS');
    pushObsGroupSlides('E', 7, bmsRows, 'System');

    // 14. Any custom section codes added by the user outside B, C, H, D, F, G, E
    const handledCodes = new Set(['B', 'C', 'H', 'D', 'F', 'G', 'E']);
    categoryGroups
      .filter((g) => !handledCodes.has(g.sectionCode))
      .forEach((g) => pushObsGroupSlides(g.sectionCode, 10));

    if (categoryGroups.length === 0 && equipRows.length === 0) {
      slides.push({
        id: 'exec-summary-empty',
        type: 'exec_summary',
        title: 'Executive Summary — Key Observations',
        sectionNum: sec2Num,
        data: {
          obs: [],
          category: 'EXECUTIVE OVERVIEW',
          sectionCode: 'A',
          equipmentRows: [],
        },
      });
    }
  }

  // Section 03: Architecture & Structure (Dynamically Numbered)
  const sec3Num = secMap['architecture'];
  const archDefects = (report.architecturalDefects && report.architecturalDefects.length > 0)
    ? report.architecturalDefects
    : (report.observations || []).filter((o: UnifiedObservation) => o.discipline === 'Architecture' || o.discipline === 'Civil & Waterproofing' || o.discipline === 'Facade & Glazing' || o.discipline === 'Structure');

  if (sec3Num) {
    slides.push({ id: 'sec-03', type: 'divider', title: 'Architecture / Structure', sectionNum: sec3Num });

    slides.push({
      id: 'arch-overview',
      type: 'arch_overview',
      title: 'Project Brief, BUA Statement & Floor Level Schedule',
      sectionNum: sec3Num,
    });

    const archEntranceList: ArchEntranceObservationPage[] =
      Array.isArray(report.archEntrancePages)
        ? report.archEntrancePages
        : [];

    archEntranceList.forEach((entryPage, idx) => {
      slides.push({
        id: entryPage.id || `arch-entrance-${idx + 1}`,
        type: 'arch_entrance_observation',
        title: entryPage.captionBoldPrefix
          ? `General Observations — ${entryPage.captionBoldPrefix}`
          : entryPage.heading || `General Observations — Entrance ${idx + 1}`,
        sectionNum: sec3Num,
        data: { entryPage },
      });
    });

    const fireCircleList: FireCircleDiagramItem[] =
      Array.isArray(report.fireCircleDiagrams)
        ? report.fireCircleDiagrams
        : [];
    const fireCircleInferenceText =
      report.fireCircleInference !== undefined
        ? report.fireCircleInference
        : '';

    if (fireCircleList.length > 0) {
      const totalFirePages = Math.ceil(fireCircleList.length / 2);
      for (let p = 0; p < totalFirePages; p++) {
        const chunk = fireCircleList.slice(p * 2, (p + 1) * 2);
        const isLastPage = p === totalFirePages - 1;
        slides.push({
          id: `arch-fire-circle-${p + 1}`,
          type: 'fire_circle_check',
          title: `Fire Circle Check (${p + 1}/${totalFirePages})`,
          sectionNum: sec3Num,
          data: {
            diagrams: chunk,
            showInference: isLastPage,
            inferenceText: fireCircleInferenceText,
          },
        });
      }
    }

    // Toilet Fitment Calculation Slide (Shown only if data exists)
    if (report.toiletFitment && (report.toiletFitment.rows?.length || 0) > 0) {
      slides.push({
        id: 'arch-toilet-fitment',
        type: 'toilet_fitment',
        title: 'Toilet Fitment Calculation',
        sectionNum: sec3Num,
      });
    }

    // Architectural General Observations Photo Pages (Slides 36–57, immediately after Toilet Fitment Calculation)
    const archPhotoPages: ArchPhotoObservationPage[] = Array.isArray(report.archPhotoObservationPages)
      ? report.archPhotoObservationPages
      : [];

    archPhotoPages.forEach((photoPage, idx) => {
      slides.push({
        id: photoPage.id || `arch-obs-photo-${idx + 1}`,
        type: 'arch_photo_observation',
        title: `${photoPage.heading} (${idx + 1}/${archPhotoPages.length})`,
        sectionNum: sec3Num,
        data: { page: photoPage, pageIndex: idx, totalPages: archPhotoPages.length },
      });
    });

    // RPwD Check Slides (Only for constructed buildings with accessibility data or explicit selection)
    const hasCustomRPwD = Array.isArray(report.rpwdCheckPages) && report.rpwdCheckPages.length > 0;
    const isAccessibilityRequested = sec.includes('03_accessibility');
    const includeRPwD = !isLand && (hasCustomRPwD || isAccessibilityRequested);

    if (includeRPwD) {
      const rawRPwDPages = hasCustomRPwD ? report.rpwdCheckPages! : standardRPwDCheckPages;
      const rpwdPages: RPwDCheckPage[] = rawRPwDPages.filter((p) => p.enabled !== false);

      rpwdPages.forEach((rpwdPage, rIdx) => {
        const secNames = (rpwdPage.sections || []).map((s) => s.title).join(' & ');
        slides.push({
          id: rpwdPage.id || `rpwd-check-${rIdx + 1}`,
          type: 'rpwd_check',
          title: `RPwD Check — ${secNames} (${rIdx + 1}/${rpwdPages.length})`,
          sectionNum: sec3Num,
          data: { page: rpwdPage, pageIndex: rIdx },
        });
      });
    }

    // Legacy Architecture Defect snag cards removed per user request
  }

  // Section 04: MEP Services (Dynamically Numbered)
  const sec4Num = secMap['mep'];
  if (sec4Num && hasMep) {
    const mepData = report.mepElectricalSection;
    if (mepData && mepData.enabled !== false) {
      slides.push({ id: 'sec-04', type: 'divider', title: 'MEP Services', sectionNum: sec4Num });

      const hasIntroContent = Boolean(
        mepData.introText?.trim() ||
        mepData.designBasisText?.trim() ||
        (mepData.standardCodes && mepData.standardCodes.length > 0) ||
        (mepData.inspectionAreas && mepData.inspectionAreas.length > 0)
      );

      if (hasIntroContent) {
        slides.push({
          id: 'mep-electrical-intro',
          type: 'mep_electrical_intro',
          title: 'Electrical, DG & ELV — Design Basis & Standards',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      if (mepData.distributionBlocks && mepData.distributionBlocks.length > 0) {
        slides.push({
          id: 'mep-power-distribution',
          type: 'mep_power_distribution',
          title: 'Power Distribution, DG Power & LT Panels',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      if (
        (mepData.consumptionRows && mepData.consumptionRows.length > 0) ||
        (mepData.designLoadRows && mepData.designLoadRows.length > 0)
      ) {
        slides.push({
          id: 'mep-power-consumption',
          type: 'mep_power_consumption',
          title: 'Power Consumption Pattern & Design Load',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slide 70: Conclusion & Charts (2 charts with conclusions per page)
      const charts = mepData.consumptionCharts || [];
      if (charts.length > 0) {
        const chartPageCount = Math.ceil(charts.length / 2);
        for (let cIdx = 0; cIdx < chartPageCount; cIdx++) {
          slides.push({
            id: `mep-consumption-conclusion-${cIdx + 1}`,
            type: 'mep_consumption_conclusion',
            title: chartPageCount > 1
              ? `Conclusion: Power Demand & Monetary Savings (Part ${cIdx + 1})`
              : 'Conclusion: Power Demand & Monetary Savings',
            sectionNum: sec4Num,
            data: mepData,
            chartPageIndex: cIdx,
          });
        }
      }

      // Slides 71-72: Detailed Step-Down Transformers Specifications & Checklist Tables
      const detailedTransformers = mepData.detailedTransformers || [];
      detailedTransformers.forEach((trItem, trIdx) => {
        slides.push({
          id: `mep-transformer-table-${trIdx + 1}`,
          type: 'mep_transformer_table',
          title: `Equipment Description: ${trItem.tag}`,
          sectionNum: sec4Num,
          data: mepData,
          transformerItem: trItem,
        });
      });

      // Slide 73: Transformer Photographic Evidence (6-Photo Grid)
      const trPhotos = mepData.transformerPhotos || [];
      if (trPhotos.length > 0) {
        const photoPageCount = Math.ceil(trPhotos.length / 6);
        for (let pIdx = 0; pIdx < photoPageCount; pIdx++) {
          slides.push({
            id: `mep-transformer-photos-${pIdx + 1}`,
            type: 'mep_transformer_photos',
            title: photoPageCount > 1
              ? `Transformer Photographic Evidence (Part ${pIdx + 1})`
              : 'Transformer Photographic Evidence',
            sectionNum: sec4Num,
            data: mepData,
            photoPageIndex: pIdx,
          });
        }
      }

      // Slide 74: Power Quality Analysis Table & Findings
      const pq = mepData.powerQuality;
      const hasPQData = Boolean(
        pq &&
        ((pq.summaryRows && pq.summaryRows.length > 0) ||
          (pq.observations && pq.observations.length > 0) ||
          pq.introText)
      );
      if (hasPQData) {
        slides.push({
          id: 'mep-power-quality-audit',
          type: 'mep_power_quality_audit',
          title: 'Power Quality Analysis: Harmonics & Load Parameters',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slides 75-85: Power Quality Waveforms & Load Profile Graphs (2 graphs per slide)
      const waveforms = mepData.powerQuality?.waveformImages || [];
      if (waveforms.length > 0) {
        const waveformPageCount = Math.ceil(waveforms.length / 2);
        for (let wIdx = 0; wIdx < waveformPageCount; wIdx++) {
          slides.push({
            id: `mep-power-quality-waveforms-${wIdx + 1}`,
            type: 'mep_power_quality_waveforms',
            title: waveformPageCount > 1
              ? `Power Quality Waveforms & Load Profiles (Part ${wIdx + 1})`
              : 'Power Quality Waveforms & Load Profiles',
            sectionNum: sec4Num,
            data: mepData,
            waveformPageIndex: wIdx,
          });
        }
      }

      // Slides 86-88: Diesel Generators (DG Sets)
      const dgSets = mepData.dgAuxiliaries?.dgSets || [];
      if (dgSets.length >= 1) {
        slides.push({
          id: 'mep-dg-set-1',
          type: 'mep_dg_set_1',
          title: 'Diesel Generators (DG No. 1 Specs & Directives)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (dgSets.length >= 2) {
        slides.push({
          id: 'mep-dg-set-2-3',
          type: 'mep_dg_set_2_3',
          title: 'Diesel Generators (DG No. 2 & DG No. 3 Specs)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (dgSets.length >= 4) {
        slides.push({
          id: 'mep-dg-set-4-5',
          type: 'mep_dg_set_4_5',
          title: 'Diesel Generators (DG No. 4 & DG No. 5 Specs)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slides 89-91: Condenser Pumps & Pipelines for DG Sets
      const pumps = mepData.dgAuxiliaries?.condenserPumps || [];
      if (pumps.length >= 1) {
        slides.push({
          id: 'mep-condenser-pumps-1-2',
          type: 'mep_condenser_pumps_1_2',
          title: 'Condenser Pumps for DG Sets (Pumps 1 & 2)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (pumps.length >= 3) {
        slides.push({
          id: 'mep-condenser-pumps-3-7',
          type: 'mep_condenser_pumps_3_7',
          title: 'Condenser Pumps for DG Sets',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (pumps.length >= 8) {
        slides.push({
          id: 'mep-condenser-pumps-8-10',
          type: 'mep_condenser_pumps_8_10',
          title: 'Condenser Pumps (8 to 10) & Header Pipelines',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slides 92-94: Cooling Towers for DG Sets
      const dgAux = mepData.dgAuxiliaries;
      if (dgAux?.coolingTower1Status || (dgAux?.coolingTowers && dgAux.coolingTowers.length > 0) || dgAux?.coolingTowersIntro) {
        slides.push({
          id: 'mep-cooling-towers-01',
          type: 'mep_cooling_towers_01',
          title: 'Cooling Towers for DG Sets (Cooling Tower / DG - 01)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (dgAux?.coolingTowersChecklist && dgAux.coolingTowersChecklist.length > 0) {
        slides.push({
          id: 'mep-cooling-towers-checklist',
          type: 'mep_cooling_towers_checklist',
          title: 'Cooling Towers for DG Sets (Checklist CT/DG-02 to 05)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (dgAux?.coolingTowersPhotos && dgAux.coolingTowersPhotos.length > 0) {
        slides.push({
          id: 'mep-cooling-towers-photos',
          type: 'mep_cooling_towers_photos',
          title: 'Cooling Towers for DG Sets (Photographic Evidence)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slides 95-96: DG Room Ventilation System
      if ((dgAux?.ventilationChecklist && dgAux.ventilationChecklist.length > 0) || dgAux?.ventilationText) {
        slides.push({
          id: 'mep-dg-ventilation-checklist',
          type: 'mep_dg_ventilation_checklist',
          title: 'DG Room Exhaust & Ventilation (Air Washers Checklist)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (dgAux?.ventilationPhotos && dgAux.ventilationPhotos.length > 0) {
        slides.push({
          id: 'mep-dg-ventilation-photos',
          type: 'mep_dg_ventilation_photos',
          title: 'DG Room Exhaust & Ventilation (Photographic Evidence)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slide 97: Bulk Fuel Storage for DG Sets
      if (dgAux?.fuelStorageText || (dgAux?.fuelStorageObservations && dgAux.fuelStorageObservations.length > 0) || (dgAux?.fuelStoragePhotos && dgAux.fuelStoragePhotos.length > 0)) {
        slides.push({
          id: 'mep-fuel-storage',
          type: 'mep_fuel_storage',
          title: 'Bulk Fuel Storage & Day Tanks for DG Sets',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Slides 98-105: Low Voltage (LV) Distribution Panels & SLD
      const lvData = mepData.lvPanels;
      const hasMainLT = Boolean(lvData?.mainLT && ((lvData.mainLT.generalSpecs?.length ?? 0) > 0 || (lvData.mainLT.feeders?.length ?? 0) > 0 || (lvData.mainLT.photos?.length ?? 0) > 0));
      if (hasMainLT) {
        slides.push({
          id: 'mep-lv-main-lt',
          type: 'mep_lv_main_lt',
          title: 'Low Voltage (LV) Distribution Panels: Main LT Panel',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (lvData?.mainLT?.photos && lvData.mainLT.photos.length > 0) {
        slides.push({
          id: 'mep-lv-main-lt-photos',
          type: 'mep_lv_main_lt_photos',
          title: 'Main LT Panel (Photographic Evidence)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      const hasDgSync = Boolean(lvData?.dgSync && ((lvData.dgSync.generalSpecs?.length ?? 0) > 0 || (lvData.dgSync.feeders?.length ?? 0) > 0 || (lvData.dgSync.photos?.length ?? 0) > 0));
      if (hasDgSync) {
        slides.push({
          id: 'mep-lv-dg-sync',
          type: 'mep_lv_dg_sync',
          title: 'Low Voltage (LV) Distribution Panels: DG Synchronization Panel',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      const hasHvac = Boolean(lvData?.hvac && ((lvData.hvac.generalSpecs?.length ?? 0) > 0 || (lvData.hvac.feeders?.length ?? 0) > 0 || (lvData.hvac.photos?.length ?? 0) > 0));
      if (hasHvac) {
        slides.push({
          id: 'mep-lv-hvac',
          type: 'mep_lv_hvac',
          title: 'Low Voltage (LV) Distribution Panels: HVAC Panel',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      const hasMall = Boolean(lvData?.mall && ((lvData.mall.generalSpecs?.length ?? 0) > 0 || (lvData.mall.feeders?.length ?? 0) > 0 || (lvData.mall.photos?.length ?? 0) > 0));
      if (hasMall) {
        slides.push({
          id: 'mep-lv-mall-part1',
          type: 'mep_lv_mall_part1',
          title: 'Low Voltage (LV) Distribution Panels: Mall Panel',
          sectionNum: sec4Num,
          data: mepData,
        });
        if (lvData?.mall?.feeders && lvData.mall.feeders.length > 7) {
          slides.push({
            id: 'mep-lv-mall-part2',
            type: 'mep_lv_mall_part2',
            title: 'Low Voltage (LV) Distribution Panels: Mall Panel (Continued)',
            sectionNum: sec4Num,
            data: mepData,
          });
        }
      }
      if (lvData?.mall?.photos && lvData.mall.photos.length > 0) {
        slides.push({
          id: 'mep-lv-mall-photos',
          type: 'mep_lv_mall_photos',
          title: 'Mall Panel (Photographic Evidence)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }
      if (lvData?.sldImageUrl) {
        slides.push({
          id: 'mep-sld',
          type: 'mep_sld',
          title: 'Single Line Diagram of Electrical Distribution System (SLD)',
          sectionNum: sec4Num,
          data: mepData,
        });
      }

      // Thermal Inspection
      const thData = mepData.thermalInspection;
      const allScans = thData?.scanItems || [];
      if (allScans.length > 0) {
        const pageSize = 6;
        const remainingItems = allScans.slice(3);
        const totalContinuationPages = Math.ceil(remainingItems.length / pageSize);
        const totalThermalSubPages = totalContinuationPages + 1;

        slides.push({
          id: 'mep-thermal-intro',
          type: 'mep_thermal_intro',
          title: 'Thermal Inspection of Electrical Panels: Overview & Schedule (Part 1)',
          sectionNum: sec4Num,
          data: mepData,
        });

        for (let i = 0; i < totalContinuationPages; i++) {
          const pageItems = remainingItems.slice(i * pageSize, (i + 1) * pageSize);
          const pageIdx = i + 2;
          slides.push({
            id: `mep-thermal-cont-${i + 1}`,
            type: 'mep_thermal_continuation',
            title: `Thermal Inspection of Electrical Panels (Schedule Part ${pageIdx})`,
            sectionNum: sec4Num,
            data: {
              ...mepData,
              thermalContinuation: {
                items: pageItems,
                pageIndex: pageIdx,
                totalSubPages: totalThermalSubPages,
              },
            },
          });
        }
      }

      // Earth Resistance Testing Suite
      const earthData = mepData.earthResistance;
      const allEarthItems = earthData?.items || [];
      if (allEarthItems.length > 0) {
        slides.push({
          id: 'mep-earth-intro',
          type: 'mep_earth_intro',
          title: 'Earth Resistance Test (Fall of Potential Method): Overview & Part 1',
          sectionNum: sec4Num,
          data: mepData,
        });

        const remainingEarthItems = allEarthItems.slice(4);
        const earthPageSize = 7;
        const totalEarthContPages = Math.ceil(remainingEarthItems.length / earthPageSize);
        const totalEarthSubPages = totalEarthContPages + 1;

        for (let i = 0; i < totalEarthContPages; i++) {
          const pageItems = remainingEarthItems.slice(i * earthPageSize, (i + 1) * earthPageSize);
          const pageIdx = i + 2;
          slides.push({
            id: `mep-earth-cont-${i + 1}`,
            type: 'mep_earth_continuation',
            title: `Earth Resistance Testing (Schedule Part ${pageIdx})`,
            sectionNum: sec4Num,
            data: {
              ...mepData,
              earthContinuation: {
                items: pageItems,
                pageIndex: pageIdx,
                totalSubPages: totalEarthSubPages,
              },
            },
          });
        }
      }

      // Lux Level Testing Suite
      const luxData = mepData.luxLevelTesting;
      const allLuxItems = luxData?.items || [];
      if (allLuxItems.length > 0) {
        slides.push({
          id: 'mep-lux-intro',
          type: 'mep_lux_intro',
          title: 'Lux Level Testing: Overview & Schedule Part 1',
          sectionNum: sec4Num,
          data: mepData,
        });

        if (allLuxItems.length > 3) {
          slides.push({
            id: 'mep-lux-cont-1',
            type: 'mep_lux_continuation',
            title: 'Lux Level Testing (Schedule Continued)',
            sectionNum: sec4Num,
            data: {
              ...mepData,
              luxContinuation: {
                items: allLuxItems.slice(3, 8),
                pageIndex: 2,
                totalSubPages: Math.min(5, Math.ceil(allLuxItems.length / 5) + 1),
              },
            },
          });
        }
        if (allLuxItems.length > 8) {
          slides.push({
            id: 'mep-lux-cont-2',
            type: 'mep_lux_continuation',
            title: 'Lux Level Testing (Schedule Continued)',
            sectionNum: sec4Num,
            data: {
              ...mepData,
              luxContinuation: {
                items: allLuxItems.slice(8, 13),
                pageIndex: 3,
                totalSubPages: Math.min(5, Math.ceil(allLuxItems.length / 5) + 1),
              },
            },
          });
        }
        if (allLuxItems.length > 13) {
          slides.push({
            id: 'mep-lux-cont-3',
            type: 'mep_lux_continuation',
            title: 'Lux Level Testing (Schedule Continued)',
            sectionNum: sec4Num,
            data: {
              ...mepData,
              luxContinuation: {
                items: allLuxItems.slice(13, 18),
                pageIndex: 4,
                totalSubPages: Math.min(5, Math.ceil(allLuxItems.length / 5) + 1),
              },
            },
          });
        }
        if (allLuxItems.length > 18 || luxData?.eastAtriumPhotoUrl) {
          slides.push({
            id: 'mep-lux-part5-photos',
            type: 'mep_lux_part5_photos',
            title: 'Lux Level Testing (Schedule & Photographic Evidence)',
            sectionNum: sec4Num,
            data: mepData,
          });
        }
        if (luxData?.slide137TopPhotoUrl || luxData?.slide137BottomPhotoUrl) {
          slides.push({
            id: 'mep-lux-photos-1',
            type: 'mep_lux_photos_1',
            title: 'Lux Level Testing: Photographic Evidence (West Atrium & Mall Front)',
            sectionNum: sec4Num,
            data: mepData,
          });
        }
        if (luxData?.slide138TopPhotoUrl || luxData?.slide138BottomLeftPhotoUrl || luxData?.slide138BottomRightPhotoUrl) {
          slides.push({
            id: 'mep-lux-photos-2',
            type: 'mep_lux_photos_2',
            title: 'Lux Level Testing: Photographic Evidence (Entrance Staircases & Pole Lights)',
            sectionNum: sec4Num,
            data: mepData,
          });
        }
      }

      // Site Walk Through Observations (Electrical Defect Register - 6 items per slide)
      const observationsList = mepData.electricalObservations || [];
      if (observationsList.length > 0) {
        const obsPages = Math.ceil(observationsList.length / 6);
        for (let p = 0; p < obsPages; p++) {
          const pageItems = observationsList.slice(p * 6, (p + 1) * 6);
          const catLabel = (pageItems[0]?.areaLocation || observationsList[0]?.areaLocation || 'MEP Services').trim();
          slides.push({
            id: `mep-electrical-observations-part-${p + 1}`,
            type: 'mep_electrical_observations',
            title: `Site Walk Through Observations: (${catLabel} - Part ${p + 1})`,
            sectionNum: sec4Num,
            data: mepData,
            obsPageIndex: p,
            totalObsPages: obsPages,
          });
        }
      }

      // Additional MEP Pages (Plumbing, Fire Protection, HVAC, Water Treatment / STP, etc.)
      if (mepData.customPages && mepData.customPages.length > 0) {
        mepData.customPages.forEach((cp, cpIdx) => {
          slides.push({
            id: cp.id || `mep-custom-${cpIdx + 1}`,
            type: 'mep_custom_page',
            title: cp.title || `MEP Services — Page ${cpIdx + 5}`,
            sectionNum: sec4Num,
            data: cp,
          });
        });
      }

      // Slides 146 to 176: Vertical Transportation Suite (Lifts & Escalators)
      const vtData = report.verticalTransportation;
      if (
        vtData &&
        vtData.enabled !== false &&
        ((vtData.escalators && vtData.escalators.length > 0) ||
          (vtData.lifts && vtData.lifts.length > 0) ||
          (vtData.introParagraphs && vtData.introParagraphs.length > 0))
      ) {
        // Slide 146: Overview & Compliance Baseline
        slides.push({
          id: 'mep-vt-intro',
          type: 'mep_vt_intro',
          title: 'Vertical Transportation: Lifts and Escalators Overview & Compliance',
          sectionNum: sec4Num,
          data: vtData,
        });

        // Slides: Escalators
        const escalators = vtData.escalators || [];
        escalators.forEach((esc, eIdx) => {
          slides.push({
            id: `mep-escalator-${eIdx + 1}-part-1`,
            type: 'mep_escalator_checklist',
            title: `${esc.unitName} Technical Checklist`,
            sectionNum: sec4Num,
            escalator: esc,
            part: 1,
            escalatorIndex: eIdx,
          });
          slides.push({
            id: `mep-escalator-${eIdx + 1}-part-2`,
            type: 'mep_escalator_checklist',
            title: `${esc.unitName} Safeties & Observations`,
            sectionNum: sec4Num,
            escalator: esc,
            part: 2,
            escalatorIndex: eIdx,
          });
        });

        // Escalator Photos (only if present)
        const escPhotos1 = vtData.escalatorPhotos1 || [];
        const escPhotos2 = vtData.escalatorPhotos2 || [];
        if (escPhotos1.length > 0) {
          slides.push({
            id: 'mep-escalator-photos-1',
            type: 'mep_escalator_photos',
            title: 'Escalators: Photographic Evidence',
            sectionNum: sec4Num,
            photos: escPhotos1,
            part: 1,
          });
        }
        if (escPhotos2.length > 0) {
          slides.push({
            id: 'mep-escalator-photos-2',
            type: 'mep_escalator_photos',
            title: 'Escalators: Photographic Evidence',
            sectionNum: sec4Num,
            photos: escPhotos2,
            part: 2,
          });
        }

        // Lifts
        const allLifts = vtData.lifts || [];
        allLifts.forEach((lift, lIdx) => {
          slides.push({
            id: `mep-lift-${lIdx + 1}-part-1`,
            type: 'mep_lift_checklist',
            title: `${lift.equipmentId} Specifications & Checklist`,
            sectionNum: sec4Num,
            lift,
            part: 1,
            liftIndex: lIdx,
          });
          slides.push({
            id: `mep-lift-${lIdx + 1}-part-2`,
            type: 'mep_lift_checklist',
            title: `${lift.equipmentId} Functional Checklist`,
            sectionNum: sec4Num,
            lift,
            part: 2,
            liftIndex: lIdx,
          });
          if (lift.photos && lift.photos.length > 0) {
            slides.push({
              id: `mep-lift-${lIdx + 1}-photos`,
              type: 'mep_lift_photos',
              title: `${lift.equipmentId} Machine Room Observations & Evidence`,
              sectionNum: sec4Num,
              lift,
              liftIndex: lIdx,
            });
          }
        });

        // Slide for Breakdown Lift (only if a lift has isBreakdown or inspector note exists)
        const breakdownLift = allLifts.find((l) => l.isBreakdown);
        const auditorNote = vtData.auditorNote || vtData.liftInspectorNote;
        if (breakdownLift || auditorNote) {
          slides.push({
            id: 'mep-lift-6-breakdown',
            type: 'mep_lift_breakdown',
            title: `${breakdownLift?.equipmentId || 'Lift'} (Breakdown Status & Audit Note)`,
            sectionNum: sec4Num,
            breakdownLift: breakdownLift || allLifts[0],
            auditorNote: auditorNote || '',
          });
        }
      }
    }
  }

  // Building Compliance — Statutory Approvals & NOCs Matrix (Positioned below MEP Services, before Cost Assessment)
  const isComplianceSelected =
    sec.length === 0 ||
    sec.includes('04_building_compliance') ||
    (!sec.some((s) => s === '04_building_compliance') && !report.metadata?.hasToggledCompliance && (report.buildingCompliance?.length || 0) > 0);

  const complianceList = isComplianceSelected && Array.isArray(report.buildingCompliance)
    ? report.buildingCompliance
    : [];

  const hasPreConstruction = complianceList.some((item) => item.stage === 'Pre-Construction');
  const hasPostConstruction = complianceList.some((item) => item.stage === 'Post-Construction' || item.stage === 'Operational');

  if (isComplianceSelected && (hasPreConstruction || hasPostConstruction)) {
    if (!hasMep && sec4Num) {
      slides.push({ id: 'sec-04-compliance-divider', type: 'divider', title: 'Building Compliance', sectionNum: sec4Num });
    }
    const preList = complianceList.filter((item) => item.stage === 'Pre-Construction');
    const postList = complianceList.filter((item) => item.stage !== 'Pre-Construction');

    if (preList.length > 0) {
      const preNotes = report.buildingComplianceNotes?.preConstruction;
      const chunkSize = preNotes && preNotes.length > 0 ? 10 : 14;
      const preChunks: Array<typeof preList> = [];
      for (let i = 0; i < preList.length; i += chunkSize) {
        preChunks.push(preList.slice(i, i + chunkSize));
      }
      preChunks.forEach((chunk, cIdx) => {
        const partNum = cIdx + 1;
        const isCont = partNum > 1;
        slides.push({
          id: isCont ? `building-compliance-pre-p${partNum}` : 'building-compliance-pre',
          type: 'building_compliance',
          title: isCont ? 'Pre-Construction Approvals (Continued)' : 'Pre-Construction Statutory Approvals',
          sectionNum: sec4Num,
          sectionKey: 'mep',
          data: {
            items: chunk,
            part: partNum,
            totalParts: preChunks.length,
            stage: 'Pre-Construction',
            sectionTitle: 'BUILDING COMPLIANCE',
            sectionNumber: sec4Num,
            reviewNotes: partNum === preChunks.length ? preNotes : undefined,
          },
        });
      });
    }

    if (postList.length > 0) {
      const postNotes = report.buildingComplianceNotes?.postConstruction;
      const chunkSize = postNotes && postNotes.length > 0 ? 10 : 14;
      const postChunks: Array<typeof postList> = [];
      for (let i = 0; i < postList.length; i += chunkSize) {
        postChunks.push(postList.slice(i, i + chunkSize));
      }
      postChunks.forEach((chunk, cIdx) => {
        const partNum = cIdx + 1;
        const isCont = partNum > 1;
        slides.push({
          id: isCont ? `building-compliance-post-p${partNum}` : 'building-compliance-post',
          type: 'building_compliance',
          title: isCont ? 'Post-Construction Clearances (Continued)' : 'Post-Construction & Operational Clearances',
          sectionNum: sec4Num,
          sectionKey: 'mep',
          data: {
            items: chunk,
            part: partNum,
            totalParts: postChunks.length,
            stage: 'Post-Construction',
            sectionTitle: 'BUILDING COMPLIANCE',
            sectionNumber: sec4Num,
            reviewNotes: partNum === postChunks.length ? postNotes : undefined,
          },
        });
      });
    }
  } else if (isComplianceSelected && complianceList.length > 0) {
    if (!hasMep && sec4Num) {
      slides.push({ id: 'sec-04-compliance-divider', type: 'divider', title: 'Building Compliance', sectionNum: sec4Num });
    }
    const complianceChunks: Array<typeof complianceList> = [];
    const complianceChunkSize = 14;
    for (let i = 0; i < complianceList.length; i += complianceChunkSize) {
      complianceChunks.push(complianceList.slice(i, i + complianceChunkSize));
    }

    complianceChunks.forEach((chunk, cIdx) => {
      const partNum = cIdx + 1;
      const isCont = partNum > 1;
      slides.push({
        id: isCont ? `building-compliance-p${partNum}` : 'building-compliance',
        type: 'building_compliance',
        title: isCont ? 'Building Compliance (Continued)' : 'Building Compliance',
        sectionNum: sec4Num,
        sectionKey: 'mep',
        data: {
          items: chunk,
          part: partNum,
          totalParts: complianceChunks.length,
          stage: 'All',
          sectionTitle: 'BUILDING COMPLIANCE',
          sectionNumber: sec4Num,
        },
      });
    });
  }

  // Section 05: Cost Assessment (Dynamically Numbered)
  const sec5Num = secMap['cost_assessment'];
  if (sec5Num && hasCost) {
    slides.push({ id: 'sec-05', type: 'divider', title: 'Cost Assessment', sectionNum: sec5Num });
    slides.push({ id: 'cost-summary', type: 'cost_assessment', title: 'Cost Assessment & CAPEX Summary', sectionNum: sec5Num });
  }

  // Section 06: Abbreviations (Dynamically Numbered)
  const sec6Num = secMap['abbreviations'];
  if (sec6Num) {
    slides.push({ id: 'sec-06', type: 'divider', title: 'Abbreviations', sectionNum: sec6Num });
    for (let pIdx = 0; pIdx < 2; pIdx++) {
      slides.push({
        id: pIdx === 0 ? 'abbreviations-glossary' : `abbreviations-page-${pIdx + 1}`,
        type: 'abbreviations',
        title: `Abbreviations (${pIdx + 1}/2)`,
        sectionNum: sec6Num,
        data: { partIndex: pIdx, totalParts: 2 },
      });
    }
  }

  // Helper to inject client-uploaded drawings assigned to a specific section
  const getSectionDrawings = (rawSecKey: string) =>
    (report.documents || []).filter((d) => {
      if (!d.fileUrl || !d.fileUrl.startsWith('data:image/')) return false;
      const target = d.placementTarget || 'site_layout';
      const labelLower = (d.placementLabel || '').toLowerCase();
      if (target === 'site_layout' || target === 'vault_only' || labelLower.includes('site layout')) {
        return false;
      }
      const docSec = (d.targetSection || '01').padStart(2, '0');
      return docSec === rawSecKey;
    });

  const appendSectionDrawings = (rawSecKey: string, sectionNumber: string | undefined, sectionTitle: string) => {
    if (!sectionNumber) return;
    const docs = getSectionDrawings(rawSecKey);
    docs.forEach((doc) => {
      slides.push({
        id: `drawing-${doc.id}`,
        type: 'uploaded_drawing',
        title: doc.placementLabel || doc.fileName || `${sectionTitle} Drawing`,
        sectionNum: sectionNumber,
        data: {
          doc,
          sectionTitle,
        },
      });
    });
  };

  // Insert uploaded drawings into Section 01, 02, 03, 04, 05 right at the end of their respective sections
  // (We splice them in after the last slide of each section)
  const insertDrawingsForSection = (rawSecKey: string, sectionNumber: string | undefined, sectionTitle: string) => {
    if (!sectionNumber) return;
    const docs = getSectionDrawings(rawSecKey);
    if (docs.length === 0) return;
    let lastIndexForSec = -1;
    for (let i = slides.length - 1; i >= 0; i--) {
      if (slides[i].sectionNum === sectionNumber) {
        lastIndexForSec = i;
        break;
      }
    }
    const drawingSlides: SlideItem[] = docs.map((doc) => ({
      id: `drawing-${doc.id}`,
      type: 'uploaded_drawing',
      title: doc.placementLabel || doc.fileName || `${sectionTitle} Drawing`,
      sectionNum: sectionNumber,
      data: {
        doc,
        sectionTitle,
      },
    }));
    if (lastIndexForSec >= 0) {
      slides.splice(lastIndexForSec + 1, 0, ...drawingSlides);
    } else {
      slides.push(...drawingSlides);
    }
  };

  insertDrawingsForSection('01', sec1Num, 'Project Brief & Scope of Work');
  insertDrawingsForSection('02', sec2Num, 'Executive Summary');
  insertDrawingsForSection('03', sec3Num, 'Architecture / Structure');
  insertDrawingsForSection('04', sec4Num, 'MEP Services');
  insertDrawingsForSection('05', sec5Num, 'Cost Assessment');

  if (report.customSlides && report.customSlides.length > 0) {
    report.customSlides.forEach((cs: CustomSlide) => {
      slides.push({
        id: cs.id,
        type: 'custom',
        title: cs.title,
        sectionNum: cs.sectionNumber,
        data: cs,
      });
    });
  }

  // Permanent Final Disclaimer Slide
  slides.push({
    id: 'closing-disclaimer',
    type: 'disclaimer',
    title: 'Disclaimer & Terms',
  });

  const secPhotos = report.metadata.sectionPhotos || {};
  for (let i = 1; i < slides.length; i++) {
    if (slides[i - 1].type === 'divider' && slides[i].type !== 'divider') {
      const div = slides[i - 1];
      const secNum = (div.sectionNum || '01').padStart(2, '0');
      const photoUrl =
        secPhotos[secNum] ||
        secPhotos[div.sectionNum || ''] ||
        secPhotos[div.id] ||
        secPhotos[div.id.replace('sec-', '')] ||
        Object.entries(secPhotos).find(([k]) => k.startsWith(secNum))?.[1] ||
        report.metadata.coverPhotoUrl ||
        '/images/auth-arch-bg.jpg';
      slides[i].isSectionStart = true;
      slides[i].sectionHeaderTitle = div.title;
      slides[i].sectionHeaderPhotoUrl = photoUrl;
    }
  }

  return slides;
}

export const SlideRenderer: React.FC<{
  slide: SlideItem;
  report: FullTDDReport;
  pageIndex: number;
  totalPages: number;
  onUpdateReport?: (updated: FullTDDReport) => void;
  disableOverride?: boolean;
}> = ({ slide, report, pageIndex, totalPages, onUpdateReport, disableOverride = false }) => {
  const pageNumber = pageIndex + 1;
  const companyName = report.metadata?.companyName || report.metadata?.consultantName;

  const renderSlideContent = () => {
    switch (slide.type) {
    case 'cover':
      return <SlideCover metadata={report.metadata} />;
    case 'toc': {
      const riskObs = report.riskObservations || [];
      const equipRows = report.equipmentSummaries || [];
      const hasExec = riskObs.length > 0 || equipRows.length > 0;
      const hasMep = hasMEPContent(report);
      const hasCompliance = hasComplianceContent(report);
      const rawSec = report.metadata.selectedSections || [];
      const effectiveSec = rawSec.filter((s) => {
        if (!hasExec && s === '02_exec_summary') return false;
        if (!hasMep && (s.startsWith('04_mep_') || s === '04_amc_records')) return false;
        if (!hasCompliance && s === '04_building_compliance') return false;
        return true;
      });
      return <SlideTOC selectedSections={effectiveSec} metadata={report.metadata} pageNumber={pageNumber} totalPages={totalPages} />;
    }
    case 'divider': {
      const secNum = slide.sectionNum || '01';
      const paddedNum = secNum.padStart(2, '0');
      const secPhotos = report.metadata.sectionPhotos || {};
      const photoUrl =
        secPhotos[paddedNum] ||
        secPhotos[secNum] ||
        secPhotos[slide.id] ||
        secPhotos[slide.id.replace('sec-', '')] ||
        Object.entries(secPhotos).find(([k]) => k.startsWith(paddedNum))?.[1];
      return (
        <SlideSectionDivider
          sectionNumber={secNum}
          sectionTitle={slide.title}
          photoUrl={photoUrl}
          pageNumber={pageNumber}
          totalPages={totalPages}
          consultantLogoUrl={report.metadata?.consultantLogoUrl}
          consultantName={report.metadata?.consultantName}
        />
      );
    }
    case 'project_brief':
      return (
        <SlideProjectBrief
          sectionNumber={slide.sectionNum || '01'}
          metadata={report.metadata}
          property={report.property}
          identity={report.identity}
          floorsChunk={slide.data?.floorsChunk}
          allFloorsForTotal={slide.data?.allFloorsForTotal}
          part={slide.data?.part}
          totalParts={slide.data?.totalParts}
          hideTopBrief={slide.data?.hideTopBrief}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'scope_of_work':
      return <SlideScopeOfWork metadata={report.metadata} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'site_connectivity': {
      const fallbackList = Array.isArray(report.location?.transitPoints)
        ? report.location.transitPoints
        : Array.isArray(report.connectivityPoints)
        ? report.connectivityPoints
        : [];
      const slidePoints = Array.isArray(slide.data?.points)
        ? slide.data.points
        : fallbackList.slice(0, 2);
      return <SlideConnectivity metadata={report.metadata} location={report.location} points={slidePoints} pageNumber={pageNumber} totalPages={totalPages} />;
    }
    case 'site_layout':
      return (
        <SlideSiteLayout
          sectionNumber={slide.sectionNum || '01'}
          metadata={report.metadata}
          property={report.property}
          identity={report.identity}
          usages={report.usages}
          documents={report.documents || []}
          location={report.location}
          satelliteUrl={report.satelliteLayoutUrl || ''}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'uploaded_drawing': {
      const doc = slide.data?.doc;
      const secTitle = slide.data?.sectionTitle || 'Project Technical Drawings';
      const manualTitle = (doc?.placementLabel || '').trim();
      return (
        <SlideCustom
          slide={{
            id: slide.id,
            title: secTitle,
            subtitle: manualTitle || 'Technical Drawing',
            sectionNumber: slide.sectionNum || '01',
            layout: 'full_image',
            content: {
              imageUrl: doc?.fileUrl || '',
              caption: manualTitle,
            },
          }}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    }
    case 'timeline':
      return (
        <SlideTimeline
          milestone1={slide.data?.m1}
          milestone2={slide.data?.m2}
          milestoneIndex1={slide.data?.idx1 ?? 0}
          milestoneIndex2={slide.data?.idx2 ?? 1}
          lat={report.location?.lat || report.metadata.lat || 28.6369}
          lng={report.location?.lng || report.metadata.lng || 77.3712}
          mapZoom={report.location?.mapZoom || 15}
          zoomScale={report.location?.zoomScale || 1}
          panX={report.location?.panX || 0}
          panY={report.location?.panY || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'boundary_development':
      return (
        <SlideBoundaryDevelopment
          report={report}
          slide={slide}
          pageNumber={pageNumber}
          totalPages={totalPages}
          onUpdateReport={onUpdateReport}
        />
      );
    case 'exec_summary':
      return (
        <SlideExecutiveSummary
          observations={slide.data?.obs || []}
          sectionCategory={slide.data?.category || 'ARCHITECTURE'}
          sectionCode={slide.data?.sectionCode}
          equipmentRows={slide.data?.equipmentRows}
          equipmentHeaderLabel={slide.data?.equipmentHeaderLabel}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'equip_summary':
      return (
        <SlideEquipmentSummary
          rows={slide.data?.rows || resolveExecutiveEquipmentRows(report.equipmentSummaries)}
          subtitle={slide.data?.subtitle}
          headerColLabel={slide.data?.headerColLabel}
          part={slide.data?.part}
          totalParts={slide.data?.totalParts}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'building_compliance':
      return (
        <SlideBuildingCompliance
          items={slide.data?.items}
          sectionNumber={slide.sectionNum}
          sectionTitle={slide.data?.sectionTitle || 'BUILDING COMPLIANCE'}
          pageNumber={pageNumber}
          totalPages={totalPages}
          part={slide.data?.part}
          totalParts={slide.data?.totalParts}
          stage={slide.data?.stage}
          reviewNotes={slide.data?.reviewNotes}
        />
      );
    case 'arch_overview':
      return (
        <SlideArchitectureOverview
          sectionNumber={slide.sectionNum || '03'}
          metadata={report.metadata}
          property={report.property}
          identity={report.identity}
          usages={report.usages}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'arch_entrance_observation':
      return (
        <SlideArchEntranceObservation
          sectionNumber={slide.sectionNum || '03'}
          entryPage={slide.data?.entryPage || defaultArchEntrancePages[0]}
          property={report.property}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'fire_circle_check':
      return (
        <SlideFireCircleCheck
          sectionNumber={slide.sectionNum || '03'}
          diagrams={slide.data?.diagrams || []}
          showInference={slide.data?.showInference}
          inferenceText={slide.data?.inferenceText}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'toilet_fitment':
      return (
        <SlideToiletFitment
          sectionNumber={slide.sectionNum || '03'}
          toiletFitment={report.toiletFitment}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'arch_photo_observation':
      return (
        <SlideArchPhotoObservation
          page={slide.data?.page || defaultArchPhotoObservationPages[0]}
          pageNumber={pageNumber}
          pageIndex={slide.data?.pageIndex}
          totalPages={totalPages}
        />
      );
    case 'rpwd_check': {
      const targetPage: RPwDCheckPage = slide.data?.page || standardRPwDCheckPages[0];
      return (
        <SlideRPwDCheck
          page={targetPage}
          sectionNumber={slide.sectionNum || '03'}
          pageNumber={pageNumber}
          totalPages={totalPages}
          onUpdatePage={
            onUpdateReport
              ? (updatedPage) => {
                  const currentList: RPwDCheckPage[] =
                    Array.isArray(report.rpwdCheckPages) && report.rpwdCheckPages.length > 0
                      ? [...report.rpwdCheckPages]
                      : standardRPwDCheckPages;
                  const nextList = currentList.map((p) =>
                    p.id === updatedPage.id ? updatedPage : p
                  );
                  onUpdateReport({ ...report, rpwdCheckPages: nextList });
                }
              : undefined
          }
        />
      );
    }
    case 'accessibility':
      return <SlideAccessibility items={slide.data?.items || []} categoryTitle={slide.data?.category || 'ACCESSIBILITY'} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'observation':
      return <SlideObservation sectionNumber={slide.sectionNum || '03'} sectionTitle={slide.data?.sectionTitle || 'Observations'} observation={slide.data?.observation} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'before_after':
      return <SlideBeforeAfter {...slide.data} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'mep_electrical_intro':
      return (
        <SlideMEPElectricalIntro
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_power_distribution':
      return (
        <SlideMEPPowerDistribution
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_power_consumption':
      return (
        <SlideMEPPowerConsumption
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_transformers_analysis':
      return (
        <SlideMEPTransformersAndAnalysis
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_consumption_conclusion':
      return (
        <SlideMEPConclusion
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageIndex={slide.chartPageIndex || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_transformer_table':
      return (
        <SlideMEPTransformerTable
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          transformerItem={slide.transformerItem}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_transformer_photos':
      return (
        <SlideMEPTransformerPhotos
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageIndex={slide.photoPageIndex || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_power_quality_audit':
      return (
        <SlideMEPPowerQualityAudit
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_power_quality_waveforms':
      return (
        <SlideMEPPowerQualityWaveforms
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageIndex={slide.waveformPageIndex || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_transformers_pq':
      return (
        <SlideMEPTransformersAndPQ
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_dg_set_1':
      return (
        <SlideMEPDGSets
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="dg_1"
        />
      );
    case 'mep_dg_set_2_3':
      return (
        <SlideMEPDGSets
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="dg_2_3"
        />
      );
    case 'mep_dg_set_4_5':
      return (
        <SlideMEPDGSets
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="dg_4_5"
        />
      );
    case 'mep_condenser_pumps_1_2':
      return (
        <SlideMEPCondenserPumps
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="pumps_1_2"
        />
      );
    case 'mep_condenser_pumps_3_7':
      return (
        <SlideMEPCondenserPumps
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="pumps_3_7"
        />
      );
    case 'mep_condenser_pumps_8_10':
      return (
        <SlideMEPCondenserPumps
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="pumps_8_10_pipelines"
        />
      );
    case 'mep_cooling_towers_01':
      return (
        <SlideMEPCoolingTowers
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="ct_01"
        />
      );
    case 'mep_cooling_towers_checklist':
      return (
        <SlideMEPCoolingTowers
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="checklist"
        />
      );
    case 'mep_cooling_towers_photos':
      return (
        <SlideMEPCoolingTowers
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="photos"
        />
      );
    case 'mep_dg_ventilation_checklist':
      return (
        <SlideMEPDGVentilation
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="checklist"
        />
      );
    case 'mep_dg_ventilation_photos':
      return (
        <SlideMEPDGVentilation
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          mode="photos"
        />
      );
    case 'mep_fuel_storage':
      return (
        <SlideMEPFuelStorage
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_dg_auxiliaries':
      return (
        <SlideMEPDGAuxiliaries
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_main_lt':
      return (
        <SlideMEPLVMainLT
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_main_lt_photos':
      return (
        <SlideMEPLVMainLTPhotos
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_dg_sync':
      return (
        <SlideMEPLVDGSync
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_hvac':
      return (
        <SlideMEPLVHVAC
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_mall_part1':
      return (
        <SlideMEPLVMallPart1
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_mall_part2':
      return (
        <SlideMEPLVMallPart2
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_mall_photos':
      return (
        <SlideMEPLVMallPhotos
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_sld':
      return (
        <SlideMEPSLD
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lv_panels':
      return (
        <SlideMEPLVPanels
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_thermal_intro':
      return (
        <SlideMEPThermalIntro
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_thermal_continuation': {
      const contData = slide.data?.thermalContinuation || {
        items: [],
        pageIndex: 2,
        totalSubPages: 19,
      };
      return (
        <SlideMEPThermalContinuation
          sectionNumber={slide.sectionNum || '04'}
          items={contData.items}
          pageIndex={contData.pageIndex}
          totalSubPages={contData.totalSubPages}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    }
    case 'mep_thermal_inspection':
      return (
        <SlideMEPThermalIntro
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_earth_intro':
      return (
        <SlideMEPEarthResistanceIntro
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_earth_continuation': {
      const contData = slide.data?.earthContinuation || {
        items: [],
        pageIndex: 2,
        totalSubPages: 7,
      };
      return (
        <SlideMEPEarthResistanceContinuation
          sectionNumber={slide.sectionNum || '04'}
          items={contData.items}
          pageIndex={contData.pageIndex}
          totalSubPages={contData.totalSubPages}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    }
    case 'mep_lux_intro':
      return (
        <SlideMEPLuxTestingIntro
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lux_continuation': {
      const contData = slide.data?.luxContinuation || {
        items: [],
        pageIndex: 2,
        totalSubPages: 5,
      };
      return (
        <SlideMEPLuxTestingContinuation
          sectionNumber={slide.sectionNum || '04'}
          items={contData.items}
          pageIndex={contData.pageIndex}
          totalSubPages={contData.totalSubPages}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    }
    case 'mep_lux_part5_photos':
      return (
        <SlideMEPLuxTestingPart5Photos
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lux_photos_1':
      return (
        <SlideMEPLuxTestingPhotoEvidence1
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lux_photos_2':
      return (
        <SlideMEPLuxTestingPhotoEvidence2
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_testing_audits':
      return (
        <SlideMEPTestingAudits
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_electrical_observations':
      return (
        <SlideMEPElectricalObservations
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
          pageIndex={slide.obsPageIndex ?? 0}
          totalSubPages={slide.totalObsPages ?? 1}
        />
      );
    case 'mep_custom_page':
      return (
        <SlideMEPCustomPage
          page={slide.data}
          sectionNumber={slide.sectionNum || '04'}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_vt_intro':
      return (
        <SlideMEPVTIntro
          sectionNumber={slide.sectionNum || '04'}
          data={slide.data}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_escalator_checklist':
      return (
        <SlideMEPEscalatorChecklist
          sectionNumber={slide.sectionNum || '04'}
          escalator={slide.escalator}
          part={slide.part || 1}
          escalatorIndex={slide.escalatorIndex || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_escalator_photos':
      return (
        <SlideMEPEscalatorPhotos
          sectionNumber={slide.sectionNum || '04'}
          photos={slide.photos || []}
          part={slide.part || 1}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lift_checklist':
      return (
        <SlideMEPLiftChecklist
          sectionNumber={slide.sectionNum || '04'}
          lift={slide.lift}
          part={slide.part || 1}
          liftIndex={slide.liftIndex || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lift_photos':
      return (
        <SlideMEPLiftPhotos
          sectionNumber={slide.sectionNum || '04'}
          lift={slide.lift}
          liftIndex={slide.liftIndex || 0}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_lift_breakdown':
      return (
        <SlideMEPLiftBreakdown
          sectionNumber={slide.sectionNum || '04'}
          breakdownLift={slide.breakdownLift}
          auditorNote={slide.auditorNote}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'mep_electrical':
      return <SlideMEPElectrical sanctionedLoadKva={report.sanctionedLoadKva || 0} maxDemandKva={report.maxDemandKva || 0} transformers={report.transformers || []} powerQuality={report.powerQuality || []} monthlyData={report.monthlyPowerData || []} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'mep_hvac':
      return <SlideMEPHVAC chillers={report.chillers || []} ahus={report.ahus || []} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'mep_elevator_fire':
      return <SlideMEPElevatorFire elevators={report.elevatorsEscalators || []} fireSystems={report.fireSystems || []} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'amc':
      return <SlideAMC records={report.amcRecords || []} pageNumber={pageNumber} totalPages={totalPages} />;
    case 'cost_assessment':
      return (
        <SlideCostAssessment
          costs={report.costAssessments as any}
          standardData={report.standardCostAssessment}
          sectionNumber={slide.sectionNum || '05'}
          onUpdateStandardData={
            onUpdateReport
              ? (updated) => onUpdateReport({ ...report, standardCostAssessment: updated })
              : undefined
          }
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'abbreviations':
      return (
        <SlideAbbreviations
          sectionNumber={slide.sectionNum || '06'}
          partIndex={slide.data?.partIndex ?? 0}
          totalParts={slide.data?.totalParts ?? 2}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      );
    case 'disclaimer':
      return (
        <SlideDisclaimer
          pageNumber={pageNumber}
          totalPages={totalPages}
          consultantLogoUrl={report.metadata?.consultantLogoUrl}
          consultantName={companyName}
        />
      );
    case 'custom':
      return <SlideCustom slide={slide.data} pageNumber={pageNumber} totalPages={totalPages} />;
    default:
      return <div>Slide type not recognized</div>;
    }
  };

  return (
    <ReportBrandingProvider
      value={{
        companyName,
        isSectionStart: slide.isSectionStart,
        sectionHeaderTitle: slide.sectionHeaderTitle,
        sectionHeaderPhotoUrl: slide.sectionHeaderPhotoUrl,
      }}
    >
      {renderSlideContent()}
    </ReportBrandingProvider>
  );
};
