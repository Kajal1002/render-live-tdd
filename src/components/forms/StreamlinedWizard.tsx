import React, { useState, useMemo, useRef, useEffect } from 'react';
import { FullTDDReport, PropertyUsageType, FloorRecord, ScopePillar, HistoricalImageryItem, ArchEntranceObservationPage, FireCircleDiagramItem, ToiletFitmentCalculation, ToiletFitmentRow, ArchPhotoObservationPage, ArchPhotoGridItem, RPwDCheckPage, RPwDCheckSection, RPwDCheckItem, StandardCostAssessmentData } from '@/lib/types';
import { defaultScopePillars, defaultArchEntrancePages, defaultFireCircleDiagrams, defaultFireCircleInference, defaultToiletFitment, defaultArchPhotoObservationPages, defaultRPwDCheckPages, standardRPwDCheckPages, getStandardRPwDCheckPages } from '@/lib/sample-data';
import { computeCostAssessmentTables, defaultStandardCostAssessment, emptyStandardCostAssessment, formatLakhINR, STANDARD_COST_ASSESSMENT_NOTES } from '@/lib/cost-assessment-data';
import { LocationVerificationMap } from './LocationVerificationMap';
import { TimelineTrackingManager } from './TimelineTrackingManager';
import { DocumentManager } from './DocumentManager';
import { EquipmentManager } from './EquipmentManager';
import { ExecutiveSummaryManager } from './ExecutiveSummaryManager';
import { ObservationManager } from '../observations/ObservationManager';
import { getSatelliteImageUrl, generateLayoutMarkers } from '@/lib/location-service';
import {
  Building2,
  Layers,
  MapPin,
  History,
  FileText,
  Sliders,
  Cpu,
  Camera,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Home,
  Briefcase,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  RotateCcw,
  Upload,
  Image as ImageIcon,
  X,
  Check,
  Zap,
  ArrowUpDown,
  Play,
  FileCheck,
  ClipboardList,
} from 'lucide-react';
import { MEPElectricalManager } from './MEPElectricalManager';
import { defaultMEPElectricalSection, emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { MEPVerticalTransportationManager } from './MEPVerticalTransportationManager';
import { defaultMepVerticalTransportationData, emptyMepVerticalTransportationData } from '@/lib/mep-vt-data';
import { BuildingComplianceManager } from './BuildingComplianceManager';

interface StreamlinedWizardProps {
  report: FullTDDReport;
  onUpdateReport: (updated: FullTDDReport) => void;
  onOpenReportStudio: () => void;
  onOpenAutoFill?: () => void;
  onOpenChecklist?: () => void;
  initialStepId?: string;
}

export const StreamlinedWizard: React.FC<StreamlinedWizardProps> = ({
  report,
  onUpdateReport,
  onOpenReportStudio,
  onOpenAutoFill,
  onOpenChecklist,
  initialStepId,
}) => {
  const [activeStepId, setActiveStepId] = useState<string>(initialStepId || 'project');
  const [selectedArchObsPageIdx, setSelectedArchObsPageIdx] = useState<number | 'all'>(0);
  const [selectedRPwDPageIdx, setSelectedRPwDPageIdx] = useState<number | 'all'>('all');
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState<boolean>(false);

  React.useEffect(() => {
    if (initialStepId) {
      setActiveStepId(initialStepId);
    }
  }, [initialStepId]);

  const scopeGroups = [
    {
      num: '01',
      groupName: 'Section 01',
      title: 'Project Brief & Scope of Work',
      items: [
        { id: '01_brief_scope', name: '01 — Project Brief & Physical Specifications', desc: 'Project specs, appointment context & 4-pillar review framework' },
        { id: '01_connectivity', name: '01 — Transit & Road Connectivity Analysis', desc: 'Geocoded map, arterial road networks & metro station transit table' },
        { id: '01_timeline', name: '01 — Historical Satellite Imagery Timeline', desc: 'Multi-year Google/Esri satellite progression tracking construction' },
      ],
    },
    {
      num: '02',
      groupName: 'Section 02',
      title: 'Executive Summary',
      items: [
        { id: '02_exec_summary', name: '02 — Executive Summary Risk Matrix & Statutory Audit', desc: 'Civil & MEP critical findings, risk ratings (High/Med/Low) & statutory approvals' },
      ],
    },
    {
      num: '03',
      groupName: 'Section 03',
      title: 'Architecture & Structure',
      items: [
        { id: '03_architecture', name: '03 — Architectural & Civil Defect Register', desc: 'Civil defects, photographic snags, settlement & rectification plans' },
        { id: '03_accessibility', name: '03 — Universal Accessibility Checklist (NBC 2016)', desc: 'NBC 2016 disability compliance audit for ramps, lifts & accessible toilets' },
      ],
    },
    {
      num: '04',
      groupName: 'Section 04',
      title: 'MEP Services',
      items: [
        { id: '04_mep_electrical', name: '04 — MEP: Electrical Substation, Transformers & Power Quality', desc: 'HT/LT panels, transformers, DG backup, power outage & analyzer data' },
        { id: '04_mep_hvac', name: '04 — MEP: HVAC Chillers Plant & AHU Schedule', desc: 'Water-cooled chillers, cooling towers, AHU CFM capacities & IAQ' },
        { id: '04_mep_fire', name: '04 — MEP: Fire Fighting Pumps, Hydrants & Alarm Panels', desc: 'Hydrant pumps, sprinkler headers, fire NOC & alarm detectors' },
        { id: '04_mep_lifts', name: '04 — MEP: Elevators & Escalators Safety Audit', desc: 'Passenger/service lifts, ARD device tests, intercom & lift licensing' },
        { id: '04_amc_records', name: '04 — MEP: Annual Maintenance Contracts (AMC) Compliance', desc: 'Vendor contracts, OEM servicing agreements, validity dates & SLAs' },
        { id: '04_building_compliance', name: '04 — Building Compliance: Pre & Post-Construction Statutory Approvals & NOCs Matrix', desc: 'Pre-construction approvals, post-construction clearances, AAI, Fire NOC, OC, and statutory review notes' },
      ],
    },
    {
      num: '05',
      groupName: 'Section 05',
      title: 'Cost Assessment',
      items: [
        { id: '05_cost_assessment', name: '05 — Cost Assessment (Immediate & Long-Term CAPEX Breakdown)', desc: 'Detailed cost-to-cure estimates, contingency budgeting & timeframe totals' },
      ],
    },
    {
      num: '06',
      groupName: 'Section 06',
      title: 'Abbreviations',
      items: [
        { id: '06_abbreviations', name: '06 — Standard Technical Abbreviations', desc: 'Standard architectural, statutory, civil & MEP acronym definitions' },
      ],
    },
  ];

  const availableScopeItems = scopeGroups.flatMap((g) =>
    g.items.map((it) => ({ ...it, group: g.groupName }))
  );

  const selectedSections = report.metadata.selectedSections || [];

  // Dynamically compute wizard steps based on which modules are ticked
  const dynamicSteps = useMemo(() => {
    const sec = report.metadata.selectedSections || [];
    const list: Array<{ id: string; title: string; icon: any; desc: string }> = [
      { id: 'project', title: 'Project', icon: Building2, desc: 'Identity & Details' },
      { id: 'scope', title: 'Scope & Modules', icon: Layers, desc: 'Include / Exclude' },
    ];

    if (sec.includes('01_brief_scope')) {
      list.push({ id: 'property', title: 'Property', icon: Home, desc: 'Areas & Floor Schedule' });
    }

    if (sec.includes('01_connectivity')) {
      list.push({ id: 'location', title: 'Location', icon: MapPin, desc: 'Map & Transit Links' });
    }

    if (sec.includes('01_timeline')) {
      list.push({ id: 'timeline', title: 'Historical Imagery', icon: History, desc: 'Timeline Tracking' });
    }

    list.push({ id: 'documents', title: 'Drawings & Images', icon: ImageIcon, desc: 'Photos, Floor Plans & Fire Circle' });

    if (sec.includes('02_exec_summary')) {
      list.push({ id: 'exec_summary', title: 'Executive Summary', icon: ShieldCheck, desc: 'Key Observations & Risk Table' });
    }

    list.push({
      id: 'rpwd_check',
      title: 'RPwD Check',
      icon: CheckSquare,
      desc: 'Barrier-Free Accessibility Checklist',
    });

    list.push({
      id: 'mep_electrical',
      title: 'MEP Electrical',
      icon: Zap,
      desc: 'Section 04: Electrical, DG & ELV Systems',
    });

    if (sec.some((s: string) => s.startsWith('04'))) {
      list.push({
        id: 'mep_vt',
        title: 'Vertical Transportation',
        icon: ArrowUpDown,
        desc: 'Lifts & Escalators (Slides 146–176)',
      });
    }

    const isComplianceSelected =
      sec.length === 0 ||
      sec.includes('04_building_compliance') ||
      (!sec.some((s: string) => s === '04_building_compliance') && !report.metadata?.hasToggledCompliance && (report.buildingCompliance?.length || 0) > 0);

    if (isComplianceSelected) {
      list.push({
        id: 'building_compliance',
        title: 'Building Compliance',
        icon: FileCheck,
        desc: 'Statutory Approvals & NOCs Matrix',
      });
    }

    list.push({
      id: 'cost_assessment',
      title: 'Cost Assessment',
      icon: FileText,
      desc: 'Civil & MEP Cost Tables',
    });

    return list;
  }, [report.metadata.selectedSections]);

  const currentStepIndex = useMemo(() => {
    const idx = dynamicSteps.findIndex((s: { id: string }) => s.id === activeStepId);
    return idx >= 0 ? idx : 0;
  }, [dynamicSteps, activeStepId]);

  const activeStep = dynamicSteps[currentStepIndex] || dynamicSteps[0];
  const stepperContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = stepperContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    updateScrollState();
    const el = stepperContainerRef.current;
    if (!el) return;
    const onResize = () => updateScrollState();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [dynamicSteps, updateScrollState]);

  React.useEffect(() => {
    const el = stepperContainerRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>(`[data-step-id="${activeStepId}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    const timer = setTimeout(updateScrollState, 350);
    return () => clearTimeout(timer);
  }, [activeStepId, updateScrollState]);

  const handleScrollStepper = (direction: 'left' | 'right') => {
    const el = stepperContainerRef.current;
    if (!el) return;
    const scrollAmount = direction === 'left' ? -320 : 320;
    el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(updateScrollState, 350);
  };

  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const tocFileInputRef = useRef<HTMLInputElement>(null);

  const handleCoverPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      if (dataUrl) {
        handleMetadataChange('coverPhotoUrl', dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTocPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      if (dataUrl) {
        handleMetadataChange('tocPhotoUrl', dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSectionPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, secNum: string) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      if (dataUrl) {
        const updated = { ...(report.metadata.sectionPhotos || {}) };
        const paddedNum = secNum.padStart(2, '0');
        const rawNum = String(parseInt(secNum, 10));
        updated[paddedNum] = dataUrl;
        updated[rawNum] = dataUrl;
        updated[`Section ${paddedNum}`] = dataUrl;
        onUpdateReport({
          ...report,
          metadata: {
            ...report.metadata,
            sectionPhotos: updated,
          },
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSectionPhoto = (secNum: string) => {
    const updated = { ...(report.metadata.sectionPhotos || {}) };
    const paddedNum = secNum.padStart(2, '0');
    const rawNum = String(parseInt(secNum, 10));
    delete updated[paddedNum];
    delete updated[rawNum];
    delete updated[`Section ${paddedNum}`];
    Object.keys(updated).forEach((k) => {
      if (k.startsWith(paddedNum)) {
        delete updated[k];
      }
    });
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        sectionPhotos: updated,
      },
    });
  };

  const handleMetadataChange = (field: string, val: any) => {
    const currentProvenance = { ...(report.extractionMetadata?.fieldProvenance || {}) };
    currentProvenance[`metadata.${field}`] = 'user';
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        [field]: val,
      },
      identity: {
        ...(report.identity || {}),
        [field]: val,
      } as any,
      extractionMetadata: report.extractionMetadata
        ? {
            ...report.extractionMetadata,
            fieldProvenance: currentProvenance,
          }
        : undefined,
    });
  };

  const handleIdentityChange = (field: string, val: any) => {
    const currentProvenance = { ...(report.extractionMetadata?.fieldProvenance || {}) };
    currentProvenance[`identity.${field}`] = 'user';
    onUpdateReport({
      ...report,
      identity: {
        ...(report.identity || {}),
        [field]: val,
      } as any,
      extractionMetadata: report.extractionMetadata
        ? {
            ...report.extractionMetadata,
            fieldProvenance: currentProvenance,
          }
        : undefined,
    });
  };

  // Keep fresh ref to report so async wayback sync always updates latest state
  const latestReportRef = React.useRef(report);
  React.useEffect(() => {
    latestReportRef.current = report;
  }, [report]);



  const handlePropertyChange = (field: string, val: any) => {
    const currentProvenance = { ...(report.extractionMetadata?.fieldProvenance || {}) };
    currentProvenance[`property.${field}`] = 'user';
    onUpdateReport({
      ...report,
      property: {
        ...(report.property || {}),
        [field]: val,
      } as any,
      extractionMetadata: report.extractionMetadata
        ? {
            ...report.extractionMetadata,
            fieldProvenance: currentProvenance,
          }
        : undefined,
    });
  };

  const handleAddFloor = () => {
    const existing = report.property?.floorRecords || [];
    const newLevel = existing.length + 1;
    const newFloor: FloorRecord = {
      id: `fl-${Date.now()}`,
      floorName: `Floor Level ${newLevel}`,
      floorLevel: newLevel,
      approvedAreaSqFt: 50000,
      surveyAreaSqFt: 50000,
      usage: 'Commercial / Retail / Office',
      remarks: 'Matches physical inspection',
    };
    const updated = [...existing, newFloor];
    onUpdateReport({
      ...report,
      property: {
        ...(report.property || {}),
        floorRecords: updated,
      } as any,
    });
  };

  const handleUpdateFloor = (index: number, field: keyof FloorRecord, val: any) => {
    const existing = [...(report.property?.floorRecords || [])];
    if (existing[index]) {
      const updatedRow: FloorRecord = {
        ...existing[index],
        [field]: val,
      };
      if (field === 'approvedAreaSqFt') {
        updatedRow.approvedAreaSqM = Number(((Number(val) || 0) / 10.7639104).toFixed(2));
      } else if (field === 'approvedAreaSqM') {
        updatedRow.approvedAreaSqFt = Number(((Number(val) || 0) * 10.7639104).toFixed(2));
      } else if (field === 'surveyAreaSqFt') {
        updatedRow.surveyAreaSqM = Number(((Number(val) || 0) / 10.7639104).toFixed(2));
      } else if (field === 'surveyAreaSqM') {
        updatedRow.surveyAreaSqFt = Number(((Number(val) || 0) * 10.7639104).toFixed(2));
      } else if (field === 'leasableAreaSqFt') {
        updatedRow.leasableAreaSqM = Number(((Number(val) || 0) / 10.7639104).toFixed(2));
      } else if (field === 'leasableAreaSqM') {
        updatedRow.leasableAreaSqFt = Number(((Number(val) || 0) * 10.7639104).toFixed(2));
      }
      existing[index] = updatedRow;
      onUpdateReport({
        ...report,
        property: {
          ...(report.property || {}),
          floorRecords: existing,
        } as any,
      });
    }
  };

  const handleDeleteFloor = (index: number) => {
    const existing = (report.property?.floorRecords || []).filter((_, i) => i !== index);
    onUpdateReport({
      ...report,
      property: {
        ...(report.property || {}),
        floorRecords: existing,
      } as any,
    });
  };

  const toggleUsage = (usage: PropertyUsageType) => {
    const current = report.usages || [];
    const updated = current.includes(usage)
      ? current.filter((u) => u !== usage)
      : [...current, usage];
    onUpdateReport({ ...report, usages: updated });
  };

  // Auto-enable 04_building_compliance if report has compliance rows and user hasn't explicitly toggled it off
  useEffect(() => {
    const currentSec = report.metadata?.selectedSections;
    if (
      Array.isArray(currentSec) &&
      currentSec.length > 0 &&
      !currentSec.includes('04_building_compliance') &&
      !report.metadata?.hasToggledCompliance &&
      Array.isArray(report.buildingCompliance) &&
      report.buildingCompliance.length > 0
    ) {
      onUpdateReport({
        ...report,
        metadata: {
          ...report.metadata,
          selectedSections: [...currentSec, '04_building_compliance'],
        },
      });
    }
  }, [report.metadata?.selectedSections, report.buildingCompliance]);

  const toggleScope = (scopeId: string) => {
    const current = report.metadata.selectedSections || [];
    const updated = current.includes(scopeId)
      ? current.filter((s) => s !== scopeId)
      : [...current, scopeId];
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        hasToggledCompliance: scopeId === '04_building_compliance' ? true : report.metadata?.hasToggledCompliance,
        selectedSections: updated,
      },
    });
  };

  const handleSelectAllScope = () => {
    const allIds = availableScopeItems.map((s) => s.id);
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        selectedSections: allIds,
      },
    });
  };

  const handleDeselectAllScope = () => {
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        selectedSections: ['01_brief_scope'],
      },
    });
  };

  const handleSelectStandardScope = () => {
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        selectedSections: availableScopeItems.map((s) => s.id),
      },
    });
  };

  const currentPillars: ScopePillar[] = Array.isArray(report.metadata?.scopePillars) && report.metadata.scopePillars.length > 0
    ? report.metadata.scopePillars
    : Array.isArray(report.scopePillars)
    ? report.scopePillars
    : [];

  const currentScopePoints: string[] = Array.isArray(report.metadata?.scopePoints)
    ? report.metadata.scopePoints
    : [];

  const currentScopeFormat: 'pillars' | 'points' =
    report.metadata?.scopeFormat === 'points' ||
    (report.metadata?.scopeFormat !== 'pillars' && currentScopePoints.length > 0 && currentPillars.length <= 1)
      ? 'points'
      : 'pillars';

  const updatePillarsState = (updated: ScopePillar[]) => {
    onUpdateReport({
      ...report,
      scopePillars: updated,
      metadata: {
        ...report.metadata,
        scopePillars: updated,
        scopeFormat: 'pillars',
      },
    });
  };

  const updateScopePointsState = (updated: string[]) => {
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        scopePoints: updated,
        scopeFormat: 'points',
      },
    });
  };

  const handleSetScopeFormat = (fmt: 'pillars' | 'points') => {
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        scopeFormat: fmt,
      },
    });
  };

  const handleUpdatePillarTitle = (pIndex: number, newTitle: string) => {
    const next = [...currentPillars];
    if (next[pIndex]) {
      next[pIndex] = { ...next[pIndex], title: newTitle };
      updatePillarsState(next);
    }
  };

  const handleUpdatePillarCategory = (pIndex: number, newCat: string) => {
    const next = [...currentPillars];
    if (next[pIndex]) {
      next[pIndex] = { ...next[pIndex], category: newCat };
      updatePillarsState(next);
    }
  };

  const handleUpdatePillarFooter = (pIndex: number, footerNote: string) => {
    const next = [...currentPillars];
    if (next[pIndex]) {
      next[pIndex] = { ...next[pIndex], footerNote };
      updatePillarsState(next);
    }
  };

  const handleUpdateScopeItem = (pIndex: number, itemIndex: number, text: string) => {
    const next = [...currentPillars];
    if (next[pIndex]) {
      const items = [...next[pIndex].items];
      items[itemIndex] = text;
      next[pIndex] = { ...next[pIndex], items };
      updatePillarsState(next);
    }
  };

  const handleAddScopeItem = (pIndex: number) => {
    const next = [...currentPillars];
    if (next[pIndex]) {
      const items = [...next[pIndex].items, 'New specific engineering scope / audit item.'];
      next[pIndex] = { ...next[pIndex], items };
      updatePillarsState(next);
    }
  };

  const handleDeleteScopeItem = (pIndex: number, itemIndex: number) => {
    const next = [...currentPillars];
    if (next[pIndex]) {
      const items = next[pIndex].items.filter((_, i) => i !== itemIndex);
      next[pIndex] = { ...next[pIndex], items };
      updatePillarsState(next);
    }
  };

  const handleAddPillar = () => {
    const newNum = currentPillars.length + 1;
    const newPillar: ScopePillar = {
      id: `pillar-${Date.now()}`,
      title: `${newNum}. Specialized Review Pillar`,
      category: 'Custom Scope',
      items: [
        'Detailed client specific evaluation requirement.',
        'Compliance check against international / local standards.'
      ],
      footerNote: 'Audit Method: Custom Client Engineering Specification'
    };
    updatePillarsState([...currentPillars, newPillar]);
  };

  const handleDeletePillar = (pIndex: number) => {
    const next = currentPillars.filter((_, i) => i !== pIndex);
    updatePillarsState(next);
  };

  const handleResetScopeToDefault = () => {
    updatePillarsState(defaultScopePillars);
  };
  const usageOptions: PropertyUsageType[] = [
    'Retail', 'Mall', 'Office', 'Residential', 'Hotel', 'Hospital', 'Industrial', 'Warehouse', 'Mixed-use', 'Multiplex', 'Food Court', 'Restaurant', 'Institutional', 'Other'
  ];

  const renderProvenanceTag = (fieldKey: string) => {
    const meta = report.extractionMetadata;
    if (!meta) return null;

    const origin = meta.fieldProvenance?.[fieldKey];
    const ev = meta.evidenceList?.find((e: any) => e.fieldKey === fieldKey);

    if (origin === 'extracted' || (ev && !origin)) {
      return (
        <span
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-900 border border-amber-200/80 ml-1.5 shadow-2xs"
          title={ev?.exactQuote ? `Quote: ${ev.exactQuote}` : `Extracted from document`}
        >
          <span>📄</span>
          <span>Verified</span>
        </span>
      );
    }

    return null;
  };

  return (
    <div className="w-full max-w-[96vw] 2xl:max-w-[1720px] mx-auto space-y-5 pb-12 font-sans">
      {/* Wizard Header Bar with Auto-Fill Action (Collapsible) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm transition-all duration-300 overflow-hidden">
        {isHeaderCollapsed ? (
          <div className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#1B2A4A] text-[#C8962E] flex items-center justify-center font-bold flex-none shadow-2xs">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 truncate">
                Report Setup &amp; Inputs
              </span>
              <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">•</span>
              <span className="text-[11px] text-slate-600 font-medium truncate hidden sm:inline">
                {report.metadata.projectName || 'Project'}
              </span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 hidden md:inline">
                Step {currentStepIndex + 1} of {dynamicSteps.length}: {activeStep.title}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-none">
              {onOpenChecklist && (
                <button
                  type="button"
                  onClick={onOpenChecklist}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer border border-slate-200 transition-all"
                  title="Client Checklist"
                >
                  <ClipboardList className="w-3 h-3 text-blue-600" />
                  <span className="hidden sm:inline">Checklist</span>
                </button>
              )}
              {onOpenAutoFill && (
                <button
                  type="button"
                  onClick={onOpenAutoFill}
                  className="px-2.5 py-1 rounded-lg bg-[#1B2A4A] text-white text-[11px] font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer hover:bg-[#24375d] transition-all"
                  title="Import Document Data"
                >
                  <Upload className="w-3 h-3 text-[#C8962E]" />
                  <span>Import Data</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsHeaderCollapsed(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer border border-slate-200/80"
                title="Expand Header"
              >
                <span>Expand</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 bg-white">
            <div className="flex items-center space-x-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B2A4A] to-[#253961] text-[#C8962E] flex items-center justify-center font-bold shadow-xs flex-none">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    Report Setup &amp; Inputs
                  </h2>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {dynamicSteps.length} Steps
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure project parameters, site observations, MEP equipment schedules, and cost assessments.
                </p>
              </div>
            </div>

            {/* Top-Right Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {onOpenChecklist && (
                <button
                  type="button"
                  onClick={onOpenChecklist}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold shadow-xs flex items-center gap-2 transition-all cursor-pointer border border-slate-300/80"
                  title="Open Client Technical Due Diligence Document Requisition Checklist (Excel / PDF / Import)"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
                  <span>Client Checklist</span>
                </button>
              )}

              {onOpenAutoFill && (
                <button
                  type="button"
                  onClick={onOpenAutoFill}
                  className="px-4 py-2 rounded-xl bg-[#1B2A4A] hover:bg-[#24375d] text-white text-xs font-semibold shadow-xs flex items-center gap-2 transition-all cursor-pointer border border-[#1B2A4A]"
                  title="Upload any PDF or structured file to auto-populate form fields"
                >
                  <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                  <span>Import Document Data</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsHeaderCollapsed(true)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer border border-slate-200/80"
                title="Collapse Header to gain more screen space"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Stepper Header with Horizontal Slider Navigation (Sticky & Elevated) */}
      <div className="relative bg-white rounded-2xl border border-slate-200/90 shadow-sm p-1.5 flex items-center sticky top-2 z-30 backdrop-blur-md">
        {/* Left Slider Chevron Button */}
        <button
          type="button"
          onClick={() => handleScrollStepper('left')}
          disabled={!canScrollLeft}
          title="Slide wizard steps left"
          className={`flex-none w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer z-10 ${
            canScrollLeft
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 shadow-xs hover:scale-105 active:scale-95'
              : 'text-slate-300 bg-slate-50 cursor-not-allowed opacity-40'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Left Overflow Gradient Mask */}
        {canScrollLeft && (
          <div className="pointer-events-none absolute left-9 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10" />
        )}

        {/* Scrollable Steps Track */}
        <div
          ref={stepperContainerRef}
          onScroll={updateScrollState}
          className="flex-1 overflow-x-auto no-scrollbar scroll-smooth flex items-center gap-1.5 px-2 py-0.5"
        >
          {dynamicSteps.map((s: { id: string; title: string; icon: any; desc: string }, idx: number) => {
            const isActive = activeStep.id === s.id;
            const isDone = currentStepIndex > idx;

            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  data-step-id={s.id}
                  onClick={() => setActiveStepId(s.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-left transition-all cursor-pointer flex-none group ${
                    isActive
                      ? 'bg-[#0F172A] text-white shadow-xs font-bold ring-1 ring-[#C8962E]/40'
                      : isDone
                      ? 'bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold border border-slate-200/90'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[10.5px] font-bold ${
                      isActive
                        ? 'bg-[#C8962E] text-slate-950 font-black shadow-xs'
                        : isDone
                        ? 'bg-slate-200 text-slate-700 font-bold'
                        : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="leading-tight">
                    <span className="text-xs whitespace-nowrap block">{s.title}</span>
                  </div>
                </button>
                {idx < dynamicSteps.length - 1 && (
                  <div className="h-px w-2 bg-slate-200 flex-none" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Overflow Gradient Mask */}
        {canScrollRight && (
          <div className="pointer-events-none absolute right-9 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10" />
        )}

        {/* Right Slider Chevron Button */}
        <button
          type="button"
          onClick={() => handleScrollStepper('right')}
          disabled={!canScrollRight}
          title="Slide wizard steps right"
          className={`flex-none w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer z-10 ${
            canScrollRight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 shadow-xs hover:scale-105 active:scale-95'
              : 'text-slate-300 bg-slate-50 cursor-not-allowed opacity-40'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Document Extraction Status */}
      {report.extractionMetadata && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-[#C8962E] border border-amber-500/20 font-bold flex-none">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-xs">
                  Loaded: {report.extractionMetadata.filename}
                </span>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 border border-amber-500/30 font-semibold">
                  {report.extractionMetadata.evidenceList?.length || 0} Facts Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Grounded with original document citations. You can review and edit all fields below.
              </p>
            </div>
          </div>

          {onOpenAutoFill && (
            <button
              type="button"
              onClick={onOpenAutoFill}
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C8962E]" />
              <span>Review Citations</span>
            </button>
          )}
        </div>
      )}

      {/* Main Step Body Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8 min-h-[520px]">
        {/* STEP 1: Project Identity & Assignment */}
        {activeStep.id === 'project' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Quick Auto-Fill Helper Banner */}
            {onOpenAutoFill && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1B2A4A] text-[#C8962E] flex items-center justify-center flex-none shadow-xs">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Have an existing TDD report, floor schedule, or snag list?
                    </h4>
                    <p className="text-[11.5px] text-slate-500 mt-0.5">
                      Upload your PDF, Word document, or Excel sheet to automatically fill project details, floor records, and cost items.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAutoFill}
                  className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer flex-none"
                >
                  <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                  <span>Upload &amp; Auto-Fill</span>
                </button>
              </div>
            )}

            {/* Step Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-[#C8962E] flex items-center justify-center flex-none shadow-xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Project Identity &amp; Assignment Details
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Define asset identity, address, and client inspection credentials.
                  </p>
                </div>
              </div>
              <span className="self-start sm:self-center px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                Step 1 of {dynamicSteps.length}
              </span>
            </div>

            {/* Section Card 1: Property Identity & Geocoding */}
            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8962E]" />
                    Property &amp; Asset Identity
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Official building naming, asset classification, and physical site records
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Project Name</span>
                    {renderProvenanceTag('metadata.projectName')}
                  </label>
                  <input
                    type="text"
                    value={report.metadata.projectName}
                    onChange={(e) => handleMetadataChange('projectName', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-bold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Property Type</span>
                    {renderProvenanceTag('metadata.propertyType')}
                  </label>
                  <input
                    type="text"
                    value={report.metadata.propertyType}
                    onChange={(e) => handleMetadataChange('propertyType', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Current Operational Status
                  </label>
                  <select
                    value={report.identity?.currentStatus || 'Operational'}
                    onChange={(e) => handleIdentityChange('currentStatus', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 text-slate-900 font-semibold text-xs transition-all shadow-2xs outline-hidden"
                  >
                    <option value="Operational">Operational</option>
                    <option value="Under Construction">Under Construction</option>
                    <option value="Partially Operational">Partially Operational</option>
                    <option value="Vacant">Vacant</option>
                    <option value="Redevelopment">Redevelopment</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Full Site Address</span>
                    {renderProvenanceTag('identity.fullAddress')}
                  </label>
                  <input
                    type="text"
                    value={report.metadata.address || report.identity?.fullAddress || ''}
                    onChange={(e) => {
                      handleMetadataChange('address', e.target.value);
                      handleIdentityChange('fullAddress', e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-medium text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Survey / Khasra No.
                  </label>
                  <input
                    type="text"
                    value={report.identity?.surveyKhasraNumber || ''}
                    onChange={(e) => handleIdentityChange('surveyKhasraNumber', e.target.value)}
                    placeholder="e.g. Khasra 412/1 & 413"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-medium text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>City</span>
                    {renderProvenanceTag('metadata.city')}
                  </label>
                  <input
                    type="text"
                    value={report.metadata.city}
                    onChange={(e) => handleMetadataChange('city', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    State &amp; Country
                  </label>
                  <input
                    type="text"
                    value={
                      report.metadata.state
                        ? `${report.metadata.state}${report.identity?.country ? `, ${report.identity.country}` : ''}`
                        : (report.identity?.state || '')
                    }
                    onChange={(e) => {
                      const parts = e.target.value.split(',');
                      handleMetadataChange('state', parts[0]?.trim() || '');
                      if (parts[1]) {
                        handleIdentityChange('country', parts[1].trim());
                      }
                    }}
                    placeholder="e.g. Maharashtra, India"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    value={report.identity?.pinCode || ''}
                    onChange={(e) => handleIdentityChange('pinCode', e.target.value)}
                    placeholder="e.g. 400001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Section Card 2: Client Engagement & Inspection Team */}
            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                  Client Engagement &amp; Inspection Team
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Appointed entity, site inspection dates, and issuing technical consultancy
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="space-y-2">
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Client / Appointed By &amp; Logo</span>
                    {renderProvenanceTag('metadata.clientName')}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={report.metadata.clientName}
                      onChange={(e) => handleMetadataChange('clientName', e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                    />
                    <label className="cursor-pointer px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1.5 transition-all shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                      <span>{report.metadata.clientLogoUrl ? 'Change' : 'Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              handleMetadataChange('clientLogoUrl', reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  {report.metadata.clientLogoUrl && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-slate-200 bg-white">
                      <img
                        src={report.metadata.clientLogoUrl}
                        alt="Client Logo"
                        className="h-6 max-w-[140px] object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => handleMetadataChange('clientLogoUrl', '')}
                        className="text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Inspection Period
                  </label>
                  <input
                    type="text"
                    value={report.metadata.inspectionDateRange}
                    onChange={(e) => handleMetadataChange('inspectionDateRange', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Report Date / Month
                  </label>
                  <input
                    type="text"
                    value={report.metadata.reportDate || ''}
                    placeholder="e.g. October 2023"
                    onChange={(e) => handleMetadataChange('reportDate', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    Lead Consultant &amp; Logo
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={report.metadata.consultantName ?? 'VVA Design Studio'}
                      placeholder="e.g. VVA Design Studio"
                      onChange={(e) => handleMetadataChange('consultantName', e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-bold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                    />
                    <label className="cursor-pointer px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1.5 transition-all shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                      <span>{report.metadata.consultantLogoUrl ? 'Change Logo' : 'Upload Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              handleMetadataChange('consultantLogoUrl', reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  {report.metadata.consultantLogoUrl && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-lg border border-slate-200 bg-white">
                      <img
                        src={report.metadata.consultantLogoUrl}
                        alt="Custom Consultant Logo"
                        className="h-6 max-w-[140px] object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => handleMetadataChange('consultantLogoUrl', '')}
                        className="text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        Remove Logo
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    Company Name (Vertical Stripe &amp; Footer)
                  </label>
                  <input
                    type="text"
                    value={report.metadata.companyName ?? report.metadata.consultantName ?? 'VVA Design Studio'}
                    placeholder="e.g. VVA Design Studio or Build-Tech"
                    onChange={(e) => handleMetadataChange('companyName', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-bold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Scope Selection & Modular Output (Dedicated 2nd Page of Input) */}
        {activeStep.id === 'scope' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header & Quick Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-[#1B2A4A] flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#C8962E]" />
                  <span>Scope Selection & Modular Report Configuration</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Configure the exact modular scope of this TDD assignment. When you untick any option, its input forms in the wizard and its slides in the output report are removed.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSelectAllScope}
                  className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 border border-slate-800 cursor-pointer shadow-xs transition-all"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-amber-300" />
                  <span>Select All</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAllScope}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 cursor-pointer shadow-xs transition-all"
                >
                  <span>Deselect All</span>
                </button>
                <button
                  type="button"
                  onClick={handleSelectStandardScope}
                  className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100/80 text-amber-900 border border-amber-300/80 font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#C8962E]" />
                  <span>Standard VVA Scope</span>
                </button>
              </div>
            </div>

            {/* Cover Slide (Slide 1) Background Image Uploader */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
                <div>
                  <h4 className="text-xs font-bold uppercase text-[#1B2A4A] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#C8962E]" />
                    <span>Cover Slide (Slide 1) Background Image</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Optionally upload a full-bleed architectural or site photo for the Slide 1 Cover background.
                  </p>
                </div>
                {report.metadata.coverPhotoUrl ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200 flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                    Custom Cover Active
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    Minimalist White Canvas
                  </span>
                )}
              </div>

              {/* Hidden file input for Cover Slide */}
              <input
                type="file"
                ref={coverFileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleCoverPhotoUpload}
              />

              {report.metadata.coverPhotoUrl ? (
                <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-44 h-20 rounded overflow-hidden border border-slate-300 shadow-xs shrink-0 bg-slate-800 group">
                    <img
                      src={report.metadata.coverPhotoUrl}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => coverFileInputRef.current?.click()}
                        className="px-2 py-1 bg-white text-slate-900 text-[10px] font-bold rounded shadow cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#C8962E]" />
                      <span className="font-bold text-slate-800 text-sm">Custom Cover Background Active</span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      Slide 1 is displaying your custom photo as the full-bleed Cover Slide background.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => coverFileInputRef.current?.click()}
                        className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Change Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMetadataChange('coverPhotoUrl', '')}
                        className="px-3.5 py-1.5 rounded-lg bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-rose-600" />
                        <span>Remove (Use Clean White)</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white border border-dashed border-slate-300 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-800">
                        Upload Cover Slide Background Photo?
                      </h5>
                      <p className="text-[11px] text-slate-500">
                        Optionally upload a building or site photo to appear behind the orange title block on Slide 1.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => coverFileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer flex-none border border-slate-800"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                    <span>Upload Cover Image</span>
                  </button>
                </div>
              )}
            </div>

            {/* Table of Contents (Slide 2) Custom Image Uploader */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
                <div>
                  <h4 className="text-xs font-bold uppercase text-[#1B2A4A] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#C8962E]" />
                    <span>Table of Contents (Slide 2) Top Banner Image</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Optionally upload a custom image for the top banner of Slide 2 (Contents). The image is sized to fit the standard hero banner frame above your review modules.
                  </p>
                </div>
                {report.metadata.tocPhotoUrl ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200 flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                    Custom Banner Uploaded
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    Default Elevation Image
                  </span>
                )}
              </div>

              {/* Hidden file input for TOC */}
              <input
                type="file"
                ref={tocFileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleTocPhotoUpload}
              />

              {report.metadata.tocPhotoUrl ? (
                <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-44 h-20 rounded overflow-hidden border border-slate-300 shadow-xs shrink-0 bg-slate-800 group">
                    <img
                      src={report.metadata.tocPhotoUrl}
                      alt="TOC Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => tocFileInputRef.current?.click()}
                        className="px-2 py-1 bg-white text-slate-900 text-[10px] font-bold rounded shadow cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#C8962E]" />
                      <span className="font-bold text-slate-800 text-sm">Custom Banner Active</span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      Slide 2 is displaying your custom image inside the top hero banner above the active module cards.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => tocFileInputRef.current?.click()}
                        className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Change Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMetadataChange('tocPhotoUrl', '')}
                        className="px-3.5 py-1.5 rounded-lg bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-rose-600" />
                        <span>Remove (Use Default Banner)</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white border border-dashed border-slate-300 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-800">
                        Customize Contents Page Top Banner?
                      </h5>
                      <p className="text-[11px] text-slate-500">
                        Optionally upload a site or facility photo to display in the top banner of Slide 2.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => tocFileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer flex-none border border-slate-800"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                    <span>Upload Banner Image</span>
                  </button>
                </div>
              )}
            </div>

            {/* 13 Modular Checkbox Cards matching user reference */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center justify-between">
                <span>INCLUDE / EXCLUDE REPORT OUTPUT SECTIONS</span>
                <span className="text-[11px] font-semibold text-slate-500 lowercase">
                  ({availableScopeItems.filter((it) => selectedSections.includes(it.id)).length} of {availableScopeItems.length} active)
                </span>
              </h4>

              <div className="space-y-3.5">
                {scopeGroups.map((group) => {
                  const activeCount = group.items.filter((it) => selectedSections.includes(it.id)).length;
                  const isAnyActive = activeCount > 0;
                  const secPhotos = report.metadata.sectionPhotos || {};
                  const existingPhoto =
                    secPhotos[group.num] ||
                    secPhotos[String(parseInt(group.num, 10))] ||
                    secPhotos[group.groupName];

                  return (
                    <div
                      key={group.num}
                      className={`rounded-2xl border transition-all overflow-hidden ${
                        isAnyActive
                          ? 'bg-white border-slate-200/90 shadow-xs'
                          : 'bg-slate-50/70 border-slate-200 opacity-60 hover:opacity-90'
                      }`}
                    >
                      {/* Content Section Header (Single Cover Photo Uploader per Content) */}
                      <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[11px] font-black bg-[#0F172A] text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-lg shadow-xs flex-none">
                            {group.groupName}
                          </span>
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold text-slate-900 truncate">
                              {group.title}
                            </h5>
                            <p className="text-[10px] text-slate-500 font-medium">
                              {activeCount} of {group.items.length} {group.items.length === 1 ? 'point' : 'points'} active
                            </p>
                          </div>
                        </div>

                        {/* 1 Single Cover Photo Upload Control for this entire Content/Section */}
                        <div className="flex items-center gap-2 flex-none">
                          {existingPhoto ? (
                            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
                              <img
                                src={existingPhoto}
                                alt={`${group.groupName} Cover`}
                                className="w-7 h-7 rounded-lg object-cover border border-slate-200"
                              />
                              <label
                                className="px-2.5 py-1 bg-[#0F172A] hover:bg-slate-800 text-white text-[10px] font-semibold rounded-lg cursor-pointer transition-all shadow-xs flex items-center gap-1"
                                title={`Change ${group.groupName} Cover Image`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Camera className="w-3 h-3 text-[#C8962E]" />
                                <span>Change</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleSectionPhotoUpload(e, group.num)}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveSectionPhoto(group.num);
                                }}
                                className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                                title={`Remove ${group.groupName} cover photo`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <label
                              className="px-3 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white text-[11px] font-semibold rounded-xl cursor-pointer transition-all shadow-xs flex items-center gap-1.5 border border-slate-800"
                              title={`Upload background/cover image for ${group.groupName}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Upload className="w-3 h-3 text-[#C8962E]" />
                              <span>{group.groupName} Cover Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleSectionPhotoUpload(e, group.num)}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      {/* Individual Points belonging to this section/content */}
                      <div className="p-2 space-y-1.5 bg-white">
                        {group.items.map((sec) => {
                          const isSelected = selectedSections.includes(sec.id);
                          return (
                            <div
                              key={sec.id}
                              onClick={() => toggleScope(sec.id)}
                              className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer select-none gap-3 ${
                                isSelected
                                  ? 'bg-amber-50/60 border-[#C8962E]/70 shadow-2xs hover:bg-amber-50'
                                  : 'bg-slate-50/60 border-slate-200 opacity-60 hover:opacity-100 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center space-x-3 flex-1 min-w-0">
                                {isSelected ? (
                                  <CheckSquare className="w-4.5 h-4.5 text-[#C8962E] flex-none" />
                                ) : (
                                  <Square className="w-4.5 h-4.5 text-slate-400 flex-none" />
                                )}
                                <div className="min-w-0">
                                  <span className={`text-xs font-bold block truncate ${isSelected ? 'text-[#1B2A4A]' : 'text-slate-600'}`}>
                                    {sec.name}
                                  </span>
                                  <span className="text-[10px] text-slate-500 block truncate">
                                    {sec.desc}
                                  </span>
                                </div>
                              </div>

                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-md flex-none ${
                                  isSelected
                                    ? 'bg-amber-500/15 text-amber-900 border border-amber-500/30'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                {isSelected ? 'Included' : 'Excluded'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Scope Pillars Focus Editor (If 01_brief_scope is ticked) */}
            {selectedSections.includes('01_brief_scope') && (
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#C8962E]" />
                      <span>Scope of Technical Due Diligence ({currentScopeFormat === 'points' ? 'Numbered Points' : 'Interactive Review Pillars'})</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Switch between Review Pillars or Numbered Scope Points. Every line edited here updates the slide directly.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5">
                      <button
                        type="button"
                        onClick={() => handleSetScopeFormat('pillars')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
                          currentScopeFormat === 'pillars'
                            ? 'bg-white text-[#1B2A4A] shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Pillars
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetScopeFormat('points')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
                          currentScopeFormat === 'points'
                            ? 'bg-white text-[#1B2A4A] shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Numbered Points
                      </button>
                    </div>
                    {currentScopeFormat === 'pillars' ? (
                      <>
                        <button
                          type="button"
                          onClick={handleResetScopeToDefault}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1.5 border border-slate-300 cursor-pointer transition-colors shadow-xs"
                          title="Reset pillars to standard VVA 4-pillar scope"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                          <span>Reset Pillars</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleAddPillar}
                          className="px-3 py-1.5 bg-[#43637d] hover:bg-[#344e63] text-white font-bold text-xs rounded-lg flex items-center gap-1.5 border border-[#43637d] cursor-pointer transition-colors shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5 text-amber-300" />
                          <span>Add Pillar</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateScopePointsState([...currentScopePoints, ''])}
                        className="px-3 py-1.5 bg-[#43637d] hover:bg-[#344e63] text-white font-bold text-xs rounded-lg flex items-center gap-1.5 border border-[#43637d] cursor-pointer transition-colors shadow-xs"
                      >
                        <Plus className="w-3.5 h-3.5 text-amber-300" />
                        <span>Add Scope Point</span>
                      </button>
                    )}
                  </div>
                </div>

                {currentScopeFormat === 'points' ? (
                  <div className="space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {currentScopePoints.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-4 text-center">
                        No numbered scope points yet. Click &quot;+ Add Scope Point&quot; above or upload a scope image/document.
                      </p>
                    ) : (
                      currentScopePoints.map((pt, ptIdx) => (
                        <div key={ptIdx} className="flex items-start gap-2.5 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                          <span className="w-6 h-6 rounded-md bg-[#1B2A4A] text-white font-bold text-xs flex items-center justify-center flex-none mt-1">
                            {ptIdx + 1}
                          </span>
                          <textarea
                            rows={pt.includes('\n') ? 4 : 2}
                            value={pt}
                            onChange={(e) => {
                              const next = [...currentScopePoints];
                              next[ptIdx] = e.target.value;
                              updateScopePointsState(next);
                            }}
                            placeholder="Enter scope point (supports sub-bullets on new lines)..."
                            className="w-full text-xs font-medium text-slate-900 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none resize-y leading-relaxed"
                          />
                          <button
                            type="button"
                            onClick={() => updateScopePointsState(currentScopePoints.filter((_, i) => i !== ptIdx))}
                            className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors flex-none self-center cursor-pointer"
                            title="Delete this scope point"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentPillars.map((pillar, pIdx) => (
                    <div key={pillar.id || pIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 shadow-xs flex flex-col justify-between">
                      <div className="space-y-3">
                        {/* Pillar Header */}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={pillar.title}
                            onChange={(e) => handleUpdatePillarTitle(pIdx, e.target.value)}
                            placeholder="Pillar Title"
                            className="text-xs font-bold uppercase text-[#1B2A4A] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 flex-1 focus:border-[#C8962E] focus:outline-none shadow-xs"
                          />
                          <input
                            type="text"
                            value={pillar.category}
                            onChange={(e) => handleUpdatePillarCategory(pIdx, e.target.value)}
                            placeholder="Category"
                            className="text-[10px] font-bold text-slate-700 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 w-28 text-center focus:border-[#C8962E] focus:outline-none shadow-xs"
                          />
                          {currentPillars.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeletePillar(pIdx)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete entire pillar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Scope Items Editable List */}
                        <div className="space-y-2">
                          {pillar.items.length === 0 ? (
                            <p className="text-xs text-slate-400 italic py-2">No scope items. Click &quot;+ Add Scope Item&quot; below.</p>
                          ) : (
                            pillar.items.map((item, itemIdx) => (
                              <div key={itemIdx} className="flex items-start gap-2.5 bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                                <span className="w-2 h-2 rounded-full bg-[#C8962E] mt-2 flex-none" />
                                <textarea
                                  rows={2}
                                  value={item}
                                  onChange={(e) => handleUpdateScopeItem(pIdx, itemIdx, e.target.value)}
                                  placeholder="Enter scope observation / compliance requirement..."
                                  className="w-full text-xs font-medium text-slate-900 bg-transparent border-0 p-0 focus:ring-0 focus:outline-none resize-none leading-relaxed"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleDeleteScopeItem(pIdx, itemIdx)}
                                  className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors flex-none self-center cursor-pointer"
                                  title="Delete this scope item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Pillar Footer Note & Add Item Button */}
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleAddScopeItem(pIdx)}
                            className="px-2.5 py-1 bg-white hover:bg-slate-100 text-[#1B2A4A] border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#C8962E]" />
                            <span>Add Scope Item</span>
                          </button>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {pillar.items.length} item{pillar.items.length !== 1 ? 's' : ''}
                          </span>
                        </div>

                        <input
                          type="text"
                          value={pillar.footerNote || ''}
                          onChange={(e) => handleUpdatePillarFooter(pIdx, e.target.value)}
                          placeholder="Optional methodology / footer note..."
                          className="w-full text-[10px] text-slate-600 bg-white/80 border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-[#C8962E]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP: Property & Building Configuration (Conditional) */}
        {activeStep.id === 'property' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Step Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-[#C8962E] flex items-center justify-center flex-none shadow-xs">
                  <Home className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Property Dimensions &amp; Floor-Wise Area Schedule
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Approved sanction areas are preserved alongside physically surveyed as-built areas.
                  </p>
                </div>
              </div>
              <span className="self-start sm:self-center px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                Step 3 of {dynamicSteps.length}
              </span>
            </div>

            {/* Card: Property Usages */}
            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-5 space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8962E]" />
                  Property Usage Classifications
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Select all active operational and commercial categories that apply to this property
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {usageOptions.map((u) => {
                  const isChecked = (report.usages || []).includes(u);
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => toggleUsage(u)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                        isChecked
                          ? 'bg-[#0F172A] text-amber-300 border border-amber-400/50 shadow-xs ring-1 ring-amber-400/20'
                          : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
                      }`}
                    >
                      {isChecked ? '• ' : '+ '} {u}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Card: Building Dimensions & Sanction Specs */}
            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                  Building Dimensions &amp; Technical Specifications
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Structural heights, gross areas, parking allowances, and municipal sanction dates
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Floor Configuration</span>
                    {renderProvenanceTag('metadata.floorConfiguration')}
                  </label>
                  <input
                    type="text"
                    value={report.metadata.floorConfiguration || ''}
                    onChange={(e) => handleMetadataChange('floorConfiguration', e.target.value)}
                    placeholder="e.g. 2 Basements + Ground + 3 Upper Floors"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Building Height (Meters)</span>
                    {renderProvenanceTag('metadata.buildingHeightMeters')}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={report.metadata.buildingHeightMeters || ''}
                    onChange={(e) => handleMetadataChange('buildingHeightMeters', parseFloat(e.target.value))}
                    placeholder="e.g. 26.33"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span>Plot Area (Sq.Ft)</span>
                    {renderProvenanceTag('property.sitePlotAreaSqFt')}
                  </label>
                  <input
                    type="number"
                    value={report.property?.plotAreaSqFt || ''}
                    onChange={(e) => handlePropertyChange('plotAreaSqFt', parseFloat(e.target.value))}
                    placeholder="e.g. 382890"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <span>Built-Up Area (BUA)</span>
                      {report.extractionMetadata?.evidenceList?.find((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')?.matchedKeyword?.includes('FAR') && (
                        <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                          FAR only
                        </span>
                      )}
                    </span>
                    {renderProvenanceTag('property.builtUpAreaSqFt')}
                  </label>
                  <input
                    type="number"
                    value={report.property?.builtUpAreaSqFt || ''}
                    onChange={(e) => handlePropertyChange('builtUpAreaSqFt', parseFloat(e.target.value))}
                    placeholder="e.g. 650000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Parking Capacity (Cars)
                  </label>
                  <input
                    type="number"
                    value={report.property?.parkingCapacityCars || ''}
                    placeholder="e.g. 500"
                    onChange={(e) => handlePropertyChange('parkingCapacityCars', parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Leasable Area (Sq.Ft — 0 if Not Shared)
                  </label>
                  <input
                    type="number"
                    value={report.property?.leasableAreaSqFt ?? 0}
                    onChange={(e) => handlePropertyChange('leasableAreaSqFt', parseFloat(e.target.value) || 0)}
                    placeholder="0 = Not shared by developer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Floor to Floor Height (Mts)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={report.property?.typicalFloorHeightMeters || ''}
                    onChange={(e) => handlePropertyChange('typicalFloorHeightMeters', parseFloat(e.target.value) || 0)}
                    placeholder="e.g. 4.0"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Entrance Access Ramp Slope
                  </label>
                  <input
                    type="text"
                    value={report.property?.rampSlope || ''}
                    onChange={(e) => handlePropertyChange('rampSlope', e.target.value)}
                    placeholder="e.g. 1:12"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Completion Drawings Approved Year
                  </label>
                  <input
                    type="text"
                    value={report.property?.completionDrawingYear ?? ''}
                    onChange={(e) => handlePropertyChange('completionDrawingYear', e.target.value)}
                    placeholder="e.g. 2005"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-mono font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Larger Development Scheme Includes
                  </label>
                  <input
                    type="text"
                    value={report.property?.developmentScheme ?? ''}
                    onChange={(e) => handlePropertyChange('developmentScheme', e.target.value)}
                    placeholder="e.g. Multiplex & Recreational Complex, Hotel Block & Banquet Hall"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1.5">
                    Presently Constructed as per Sanction
                  </label>
                  <input
                    type="text"
                    value={report.property?.constructedScope ?? ''}
                    onChange={(e) => handlePropertyChange('constructedScope', e.target.value)}
                    placeholder="e.g. Multiplex & Recreational Complex"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 font-semibold text-slate-900 text-xs transition-all shadow-2xs outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Floor-wise Schedule Table */}
            <div className="bg-slate-50/60 border border-slate-200/80 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8962E]" />
                    <span>Approved Sanction vs Physical As-Built Floor Schedule</span>
                    {(report.property?.buaIsFarOnly || report.property?.buaType === 'far_only' || (report.property?.floorRecords && report.property.floorRecords.some((f) => f.isFarOnly)) || report.extractionMetadata?.evidenceList?.find((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')?.matchedKeyword?.includes('FAR')) && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-300">
                        BUA (FAR only)
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Add, edit, or remove floor levels and enter individual square footage measurements.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddFloor}
                  className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition-all flex-none border border-slate-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C8962E]" />
                  <span>Add Floor Level</span>
                </button>
              </div>

              {(() => {
                const isFarOnly = Boolean(
                  report.property?.buaIsFarOnly ||
                  report.property?.buaType === 'far_only' ||
                  (report.property?.floorRecords && report.property.floorRecords.some((f) => f.isFarOnly))
                );
                const hasLeasable = Boolean(
                  (report.property?.floorRecords && report.property.floorRecords.some((f) => f.leasableAreaSqFt !== undefined && f.leasableAreaSqFt > 0)) ||
                  (report.property?.leasableAreaSqFt && Number(report.property.leasableAreaSqFt) > 0)
                );

                return (
                  <div className="border border-slate-200/90 rounded-xl overflow-hidden shadow-xs bg-white">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#0F172A] text-white">
                        <tr className="border-b border-slate-700/60">
                          <th rowSpan={2} className="p-3 font-semibold text-slate-200 w-40 align-middle">
                            Particulars (Floor)
                          </th>
                          <th colSpan={2} className="py-2 px-3 font-semibold text-center border-l border-slate-700/60 bg-[#162238]">
                            <div className="flex flex-col items-center justify-center leading-tight">
                              <span>{isFarOnly ? 'BUA' : 'Dev. BUA'}</span>
                              {isFarOnly && (
                                <span className="text-[10px] text-amber-400 font-extrabold tracking-wide">
                                  ( FAR Only )
                                </span>
                              )}
                            </div>
                          </th>
                          <th colSpan={2} className="py-2 px-3 font-semibold text-center border-l border-slate-700/60 bg-[#162238]">
                            <span>{hasLeasable ? 'Floor Leasable Area' : 'Survey BUA'}</span>
                          </th>
                          <th rowSpan={2} className="p-3 font-semibold text-slate-200 border-l border-slate-700/60 align-middle">
                            Usage Description
                          </th>
                          <th rowSpan={2} className="p-3 font-semibold text-slate-200 text-center w-14 border-l border-slate-700/60 align-middle">
                            Action
                          </th>
                        </tr>
                        <tr className="bg-[#1E293B] text-slate-300 text-[11px]">
                          <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/60 text-sky-300 italic w-24">
                            (sm)
                          </th>
                          <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/40 text-amber-300 italic w-24">
                            (sf)
                          </th>
                          <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/60 text-sky-300 italic w-24">
                            (sm)
                          </th>
                          <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/40 text-amber-300 italic w-24">
                            (sf)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {(report.property?.floorRecords || []).length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-6 text-center text-slate-400 text-xs">
                              No floor records added yet. Click &quot;Add Floor Level&quot; above to create one.
                            </td>
                          </tr>
                        ) : (
                          (report.property?.floorRecords || []).map((fl, idx) => {
                            const devSqM =
                              fl.approvedAreaSqM !== undefined
                                ? fl.approvedAreaSqM
                                : Number(((Number(fl.approvedAreaSqFt) || 0) / 10.7639104).toFixed(2));
                            const survSqM = hasLeasable
                              ? (fl.leasableAreaSqM !== undefined
                                  ? fl.leasableAreaSqM
                                  : Number(((Number(fl.leasableAreaSqFt) || 0) / 10.7639104).toFixed(2)))
                              : (fl.surveyAreaSqM !== undefined
                                  ? fl.surveyAreaSqM
                                  : Number(((Number(fl.surveyAreaSqFt) || 0) / 10.7639104).toFixed(2)));
                            const survSqFt = hasLeasable ? (fl.leasableAreaSqFt || 0) : (fl.surveyAreaSqFt || 0);

                            return (
                              <tr key={fl.id || idx} className="hover:bg-slate-50/80 transition-colors">
                                <td className="p-2.5 border-r border-slate-100">
                                  <input
                                    type="text"
                                    value={fl.floorName}
                                    onChange={(e) => handleUpdateFloor(idx, 'floorName', e.target.value)}
                                    placeholder="e.g. Lower Basement"
                                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 font-semibold text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/5 transition-all"
                                  />
                                </td>
                                <td className="p-2.5 border-r border-slate-100">
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={devSqM}
                                    onChange={(e) =>
                                      handleUpdateFloor(idx, 'approvedAreaSqM', parseFloat(e.target.value) || 0)
                                    }
                                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 font-mono font-semibold text-right text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/5 transition-all"
                                  />
                                </td>
                                <td className="p-2.5 border-r border-slate-200">
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={fl.approvedAreaSqFt || 0}
                                    onChange={(e) =>
                                      handleUpdateFloor(idx, 'approvedAreaSqFt', parseFloat(e.target.value) || 0)
                                    }
                                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 font-mono font-semibold text-right text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/5 transition-all"
                                  />
                                </td>
                                <td className="p-2.5 border-r border-slate-100">
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={survSqM}
                                    onChange={(e) =>
                                      handleUpdateFloor(
                                        idx,
                                        hasLeasable ? 'leasableAreaSqM' : 'surveyAreaSqM',
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 font-mono font-semibold text-right text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/5 transition-all"
                                  />
                                </td>
                                <td className="p-2.5 border-r border-slate-200">
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={survSqFt}
                                    onChange={(e) =>
                                      handleUpdateFloor(
                                        idx,
                                        hasLeasable ? 'leasableAreaSqFt' : 'surveyAreaSqFt',
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 font-mono font-semibold text-right text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/5 transition-all"
                                  />
                                </td>
                                <td className="p-2.5 border-r border-slate-100">
                                  <input
                                    type="text"
                                    value={fl.usage || ''}
                                    onChange={(e) => handleUpdateFloor(idx, 'usage', e.target.value)}
                                    placeholder="e.g. Retail / Anchor Stores"
                                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-slate-800 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/5 transition-all"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFloor(idx)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                    title="Delete this floor"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                      {/* Totals Summary Row */}
                      {(report.property?.floorRecords || []).length > 0 && (
                        <tfoot className="bg-slate-100/90 font-bold border-t-2 border-slate-200 text-xs">
                          <tr>
                            <td className="p-2.5 text-slate-800">
                              Total ({(report.property?.floorRecords || []).length} Floors)
                            </td>
                            <td className="p-2.5 font-mono text-right text-slate-800">
                              {(report.property?.floorRecords || [])
                                .reduce(
                                  (sum, f) =>
                                    sum +
                                    (f.approvedAreaSqM !== undefined
                                      ? Number(f.approvedAreaSqM)
                                      : (Number(f.approvedAreaSqFt) || 0) / 10.7639104),
                                  0
                                )
                                .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                              Sq.m
                            </td>
                            <td className="p-2.5 font-mono text-right text-slate-800">
                              {(report.property?.floorRecords || [])
                                .reduce((sum, f) => sum + (Number(f.approvedAreaSqFt) || 0), 0)
                                .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                              Sq.ft
                              {isFarOnly && (
                                <span className="text-[10px] text-amber-700 ml-1 font-bold">(FAR only)</span>
                              )}
                            </td>
                            <td className="p-2.5 font-mono text-right text-[#43637d] font-black">
                              {(report.property?.floorRecords || [])
                                .reduce(
                                  (sum, f) =>
                                    sum +
                                    (hasLeasable
                                      ? (f.leasableAreaSqM !== undefined
                                          ? Number(f.leasableAreaSqM)
                                          : (Number(f.leasableAreaSqFt) || 0) / 10.7639104)
                                      : (f.surveyAreaSqM !== undefined
                                          ? Number(f.surveyAreaSqM)
                                          : (Number(f.surveyAreaSqFt) || 0) / 10.7639104)),
                                  0
                                )
                                .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                              Sq.m
                            </td>
                            <td className="p-2.5 font-mono text-right text-[#43637d] font-black">
                              {(report.property?.floorRecords || [])
                                .reduce(
                                  (sum, f) =>
                                    sum + (hasLeasable ? Number(f.leasableAreaSqFt) || 0 : Number(f.surveyAreaSqFt) || 0),
                                  0
                                )
                                .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                              Sq.ft
                            </td>
                            <td colSpan={2} className="p-2.5 text-right text-[11px] text-slate-600">
                              {hasLeasable ? 'Developer BUA vs Leasable Area Synced' : 'Developer vs Survey BUA Table Synced'}
                            </td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                );
              })()}

              {/* Floor Level & Floor Nomenclature Schedule + Area Statement Observations */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3">
                {/* Left: Floor Level & Floor Nomenclature Schedule */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
                  <div
                    className="px-3.5 py-2.5 text-white flex items-center justify-between"
                    style={{ backgroundColor: '#43637d' }}
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wide">
                      Floor Level &amp; Floor Nomenclature Schedule
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const existing = report.property?.floorLevelSchedule || [];
                        const nextNo = existing.length + 1;
                        handlePropertyChange('floorLevelSchedule', [
                          ...existing,
                          {
                            id: `fls-${Date.now()}`,
                            slNo: nextNo,
                            floorLevel: `Lvl (+${nextNo * 3500} )`,
                            floorNomenclature: `Level ${nextNo}`,
                          },
                        ]);
                      }}
                      className="px-2.5 py-1 bg-[#C8962E] hover:bg-amber-500 text-slate-950 font-bold text-[11px] rounded flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Level
                    </button>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <tr>
                        <th className="p-2 w-14 text-center font-bold">Sl. No.</th>
                        <th className="p-2 font-bold">Floor Level (Elevation)</th>
                        <th className="p-2 font-bold">Floor Nomenclature</th>
                        <th className="p-2 w-12 text-center font-bold">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(report.property?.floorLevelSchedule || []).map((lvl, lIdx) => (
                        <tr key={lvl.id || lIdx}>
                          <td className="p-1.5 text-center font-bold text-slate-700">
                            {lvl.slNo ?? lIdx + 1}
                          </td>
                          <td className="p-1.5">
                            <input
                              type="text"
                              value={lvl.floorLevel}
                              onChange={(e) => {
                                const updated = [...(report.property?.floorLevelSchedule || [])];
                                updated[lIdx] = { ...updated[lIdx], floorLevel: e.target.value };
                                handlePropertyChange('floorLevelSchedule', updated);
                              }}
                              className="w-full text-xs p-1.5 rounded border border-slate-300 font-mono text-slate-900"
                            />
                          </td>
                          <td className="p-1.5">
                            <input
                              type="text"
                              value={lvl.floorNomenclature}
                              onChange={(e) => {
                                const updated = [...(report.property?.floorLevelSchedule || [])];
                                updated[lIdx] = {
                                  ...updated[lIdx],
                                  floorNomenclature: e.target.value,
                                };
                                handlePropertyChange('floorLevelSchedule', updated);
                              }}
                              className="w-full text-xs p-1.5 rounded border border-slate-300 font-medium text-slate-900"
                            />
                          </td>
                          <td className="p-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (
                                  report.property?.floorLevelSchedule || []
                                ).filter((_, i) => i !== lIdx);
                                handlePropertyChange('floorLevelSchedule', updated);
                              }}
                              className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Right: Area Statement Observations Bullets */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs flex flex-col">
                  <div
                    className="px-3.5 py-2.5 text-white flex items-center justify-between"
                    style={{ backgroundColor: '#43637d' }}
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wide">
                      Area Statement &amp; Sanction Observations
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const existing = report.property?.areaStatementObservations || [];
                        handlePropertyChange('areaStatementObservations', [
                          ...existing,
                          'New area statement or sanction observation...',
                        ]);
                      }}
                      className="px-2.5 py-1 bg-[#C8962E] hover:bg-amber-500 text-slate-950 font-bold text-[11px] rounded flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Bullet
                    </button>
                  </div>
                  <div className="p-3 space-y-2.5 flex-1">
                    {(report.property?.areaStatementObservations || []).map((bullet, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2">
                        <span className="text-[#43637d] font-black mt-1.5">•</span>
                        <textarea
                          rows={2}
                          value={bullet}
                          onChange={(e) => {
                            const updated = [
                              ...(report.property?.areaStatementObservations || []),
                            ];
                            updated[bIdx] = e.target.value;
                            handlePropertyChange('areaStatementObservations', updated);
                          }}
                          className="flex-1 text-xs p-2 rounded border border-slate-300 text-slate-800 leading-snug focus:outline-none focus:border-[#43637d]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = (
                              report.property?.areaStatementObservations || []
                            ).filter((_, i) => i !== bIdx);
                            handlePropertyChange('areaStatementObservations', updated);
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer mt-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 03-TOILET — Toilet Fitment Calculation Table (Standard Header + Manual Floor Row Editor) */}
              {(() => {
                const tfData: ToiletFitmentCalculation =
                  report.toiletFitment && Array.isArray(report.toiletFitment.rows)
                    ? report.toiletFitment
                    : {
                        buildingCategoryLine: '',
                        occupanciesHeaderLine: '',
                        mixedOccupanciesLine: '',
                        occupancyItems: [],
                        tableHeaderLine1: '',
                        tableHeaderLine2: '',
                        rows: [],
                        inferenceText: '',
                      };
                const tfRows: ToiletFitmentRow[] = tfData.rows || [];

                const updateToiletFitment = (updates: Partial<ToiletFitmentCalculation>) => {
                  onUpdateReport({
                    ...report,
                    toiletFitment: {
                      ...tfData,
                      ...updates,
                    },
                  });
                };

                const updateTfRow = (rowIndex: number, field: keyof ToiletFitmentRow, val: string) => {
                  const nextRows = [...tfRows];
                  const updatedRow = { ...nextRows[rowIndex], [field]: val };

                  // If M, F, or H.Cap is updated, auto-fill Toilet Total (user can still manually override Toilet Total)
                  if (field === 'toiletM' || field === 'toiletF' || field === 'toiletHCap') {
                    const m = parseFloat(updatedRow.toiletM) || 0;
                    const f = parseFloat(updatedRow.toiletF) || 0;
                    const hc = parseFloat(updatedRow.toiletHCap) || 0;
                    updatedRow.toiletTotal = String(m + f + hc);
                    const totReq = parseFloat(updatedRow.totalToiletsReq);
                    if (!isNaN(totReq)) {
                      updatedRow.shortfall = String(Math.max(0, Math.round(totReq - (m + f + hc))));
                    }
                  } else if (field === 'totalToiletsReq') {
                    const totReq = parseFloat(val);
                    const totProv = parseFloat(updatedRow.toiletTotal) || 0;
                    if (!isNaN(totReq)) {
                      updatedRow.shortfall = String(Math.max(0, Math.round(totReq - totProv)));
                    }
                  }

                  nextRows[rowIndex] = updatedRow;
                  updateToiletFitment({ rows: nextRows });
                };

                const sumCol = (getter: (r: ToiletFitmentRow) => string): number =>
                  tfRows.reduce((acc, r) => {
                    const n = parseFloat((getter(r) || '').replace(/,/g, ''));
                    return acc + (isNaN(n) ? 0 : n);
                  }, 0);

                const sumM = Math.round(sumCol((r) => r.toiletM));
                const sumF = Math.round(sumCol((r) => r.toiletF));
                const sumToiletTotal = Math.round(sumCol((r) => r.toiletTotal));
                const sumArea = Math.round(sumCol((r) => r.area));
                const sumOcc = sumCol((r) => r.occupancy);
                const sumPersons = Math.round(sumCol((r) => r.noOfPersons));
                const sumReq = Math.round(sumCol((r) => r.totalToiletsReq));
                const sumShortfall = Math.round(sumCol((r) => r.shortfall));

                return (
                  <div className="pt-4 space-y-3">
                    <div
                      className="px-4 py-3 rounded-xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-4 border-[#C8962E]"
                      style={{ backgroundColor: '#1d4ed8' }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="bg-[#C8962E] text-slate-950 font-black text-xs px-2 py-0.5 rounded">
                            03-TOILET
                          </span>
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                            Toilet Fitment Calculation Table (Section 03 — After Fire Circle Check Pages)
                          </h4>
                        </div>
                        <p className="text-[11px] text-blue-100 mt-0.5">
                          Standard Group D6 NBC Toilet Requirements header. Manually fill values for each floor or click &ldquo;Add Floor Row&rdquo; to add more floors/occupancies.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const newRow: ToiletFitmentRow = {
                              id: `tf-row-${Date.now()}`,
                              floor: `Level ${tfRows.length + 1}`,
                              groupOfOccupancy: 'Mercantile',
                              toiletM: '0',
                              toiletF: '0',
                              toiletHCap: '0',
                              toiletTotal: '0',
                              area: '0',
                              fixedSeating: '',
                              occFactor: '6',
                              occupancy: '0.00',
                              noOfPersons: '0',
                              malePopulation: '0',
                              maleToiletsReq: '0',
                              femalePopulation: '0',
                              femaleToiletsReq: '0',
                              totalToiletsReq: '0',
                              shortfall: '0',
                            };
                            updateToiletFitment({ rows: [...tfRows, newRow] });
                          }}
                          className="px-3 py-1.5 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Floor Row</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateToiletFitment(defaultToiletFitment)}
                          className="px-2.5 py-1.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-lg border border-white/25 cursor-pointer"
                        >
                          Reset Defaults
                        </button>
                      </div>
                    </div>

                    {/* Building Category & Occupancy Intro Lines */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                          Building Category Line
                        </label>
                        <input
                          type="text"
                          value={tfData.buildingCategoryLine || ''}
                          onChange={(e) =>
                            updateToiletFitment({ buildingCategoryLine: e.target.value })
                          }
                          className="w-full p-1.5 rounded border border-slate-300 bg-white font-semibold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                          Mixed Occupancies Line
                        </label>
                        <input
                          type="text"
                          value={tfData.mixedOccupanciesLine || ''}
                          onChange={(e) =>
                            updateToiletFitment({ mixedOccupanciesLine: e.target.value })
                          }
                          className="w-full p-1.5 rounded border border-slate-300 bg-white font-semibold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                          Table Title Subtitle (Line 2)
                        </label>
                        <input
                          type="text"
                          value={tfData.tableHeaderLine2 || ''}
                          onChange={(e) =>
                            updateToiletFitment({ tableHeaderLine2: e.target.value })
                          }
                          className="w-full p-1.5 rounded border border-slate-300 bg-white font-bold text-slate-900"
                        />
                      </div>
                    </div>

                    {/* Standard 17-Column Group D6 Toilet Fitment Table (Manual Cell Inputs) */}
                    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-xs">
                      {/* Standard Top Grey Banner matching 2nd attached image */}
                      <div className="bg-[#d9d9d9] py-2 px-3 text-center border-b border-slate-500">
                        <div className="text-xs font-extrabold text-slate-950">
                          {tfData.tableHeaderLine1 || 'Toilet Requirements'}
                        </div>
                        <div className="text-xs font-extrabold text-slate-950">
                          {tfData.tableHeaderLine2 || 'Group D6 - Assembly Building'}
                        </div>
                      </div>
                      <div className="h-[3px] bg-white border-b border-slate-600" />

                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-[11px] text-slate-950 min-w-[1180px]">
                          <thead>
                            <tr className="bg-[#d9d9d9] font-extrabold text-slate-950">
                              <th rowSpan={2} className="p-1.5 text-left align-middle border-b border-slate-600 w-[105px]">
                                Floor
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[130px]">
                                Group of<br />Occupancy
                              </th>
                              <th colSpan={4} className="p-1 text-center border-b border-slate-600">
                                Toilet
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[72px]">
                                Area
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[68px]">
                                Fixed<br />Seating
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[72px]">
                                Occ. Factor<br />As/NBC
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[82px]">
                                Occupancy
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[72px]">
                                No. of<br />Persons
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[78px]">
                                Male<br />Population<br />2/3
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[68px]">
                                Male<br />Toilets<br />Req.
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[78px]">
                                Female<br />Population<br />1/3
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[68px]">
                                Female<br />Toilets<br />Req.
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[68px]">
                                Total<br />Toilets<br />Req.
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[68px]">
                                Shortfall
                              </th>
                              <th rowSpan={2} className="p-1.5 text-center align-middle border-b border-slate-600 w-[42px]">
                                Del
                              </th>
                            </tr>
                            <tr className="bg-[#d9d9d9] font-extrabold text-slate-950 border-b border-slate-600">
                              <th className="py-1 px-1 text-center w-[46px]">M</th>
                              <th className="py-1 px-1 text-center w-[46px]">F</th>
                              <th className="py-1 px-1 text-center w-[50px]">H.Cap</th>
                              <th className="py-1 px-1 text-center w-[52px]">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {tfRows.map((row, rIdx) => (
                              <tr
                                key={row.id || rIdx}
                                className={rIdx % 2 === 1 ? 'bg-slate-100/90' : 'bg-white'}
                              >
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.floor}
                                    onChange={(e) => updateTfRow(rIdx, 'floor', e.target.value)}
                                    placeholder="e.g. First Level"
                                    className="w-full p-1 rounded border border-slate-300 bg-white font-semibold text-slate-900 text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.groupOfOccupancy}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'groupOfOccupancy', e.target.value)
                                    }
                                    placeholder="e.g. Mercantile"
                                    className="w-full p-1 rounded border border-slate-300 bg-white font-medium text-slate-900 text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.toiletM}
                                    onChange={(e) => updateTfRow(rIdx, 'toiletM', e.target.value)}
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.toiletF}
                                    onChange={(e) => updateTfRow(rIdx, 'toiletF', e.target.value)}
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.toiletHCap}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'toiletHCap', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.toiletTotal}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'toiletTotal', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-slate-50 text-right font-mono font-bold text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.area}
                                    onChange={(e) => updateTfRow(rIdx, 'area', e.target.value)}
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.fixedSeating}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'fixedSeating', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.occFactor}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'occFactor', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.occupancy}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'occupancy', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.noOfPersons}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'noOfPersons', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.malePopulation}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'malePopulation', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.maleToiletsReq}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'maleToiletsReq', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.femalePopulation}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'femalePopulation', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.femaleToiletsReq}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'femaleToiletsReq', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.totalToiletsReq}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'totalToiletsReq', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-slate-300 bg-white text-right font-mono font-bold text-[11px]"
                                  />
                                </td>
                                <td className="p-1">
                                  <input
                                    type="text"
                                    value={row.shortfall}
                                    onChange={(e) =>
                                      updateTfRow(rIdx, 'shortfall', e.target.value)
                                    }
                                    className="w-full p-1 rounded border border-red-300 bg-red-50/40 text-center font-mono font-bold text-[#e11d48] text-[11px]"
                                  />
                                </td>
                                <td className="p-1 text-center">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = tfRows.filter((_, i) => i !== rIdx);
                                      updateToiletFitment({ rows: next });
                                    }}
                                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                    title="Delete Floor Row"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="bg-[#d9d9d9] font-extrabold text-slate-950 border-t-2 border-slate-600 text-xs">
                              <td className="p-2 text-left">Total</td>
                              <td className="p-2"></td>
                              <td className="p-2 text-right font-mono">{sumM}</td>
                              <td className="p-2 text-right font-mono">{sumF}</td>
                              <td className="p-2"></td>
                              <td className="p-2 text-right font-mono">{sumToiletTotal}</td>
                              <td className="p-2 text-right font-mono">{sumArea}</td>
                              <td className="p-2"></td>
                              <td className="p-2"></td>
                              <td className="p-2 text-right font-mono">{sumOcc.toFixed(2)}</td>
                              <td className="p-2 text-right font-mono">{sumPersons}</td>
                              <td className="p-2"></td>
                              <td className="p-2"></td>
                              <td className="p-2"></td>
                              <td className="p-2"></td>
                              <td className="p-2 text-right font-mono">{sumReq}</td>
                              <td className="p-2 text-center font-mono text-[#e11d48]">
                                {sumShortfall}
                              </td>
                              <td className="p-2"></td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>

                    {/* Bottom INFERENCE Text Input */}
                    <div className="border border-blue-200 rounded-xl bg-blue-50/40 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                      <label className="text-xs font-extrabold text-[#1d4ed8] uppercase shrink-0">
                        Toilet Fitment INFERENCE:
                      </label>
                      <input
                        type="text"
                        value={
                          tfData.inferenceText !== undefined
                            ? tfData.inferenceText
                            : `There is a shortfall of ${sumShortfall} Toilets as per NBC Requirements.`
                        }
                        onChange={(e) =>
                          updateToiletFitment({ inferenceText: e.target.value })
                        }
                        className="flex-1 p-2 rounded-lg border border-blue-300 bg-white text-xs font-bold text-slate-900"
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Shortcut Banner to Centralized Drawings & Images Hub (Step 6) */}
              <div className="pt-3">
                <div className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#C8962E]/20 border border-[#C8962E]/40 flex items-center justify-center shrink-0 mt-0.5">
                      <ImageIcon className="w-5 h-5 text-[#C8962E]" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wide">
                        All Drawings &amp; Site Images Centralized in Step 6 (&ldquo;Drawings &amp; Images&rdquo;)
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Upload, replace, or delete Mall Building Entrance Photos &amp; Key Floor Plans, Fire Circle Check Diagrams (Levels 1–5), and Boundary Wall Photos in one place.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStepId('documents')}
                    className="px-4 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Open Drawings &amp; Images Hub</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Location & Transit (Conditional) */}
        {activeStep.id === 'location' && (
          <LocationVerificationMap
            location={report.location}
            projectName={report.metadata?.projectName || 'Subject Property'}
            onUpdateLocation={(updatedLocation, transitPoints, timelineMilestones) => {
              const current = latestReportRef.current;
              const effectiveTransit = Array.isArray(transitPoints)
                ? transitPoints
                : Array.isArray(updatedLocation.transitPoints)
                ? updatedLocation.transitPoints
                : current.connectivityPoints || [];

              const addressParts = (updatedLocation.formattedAddress || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              const searchedCity =
                addressParts.length >= 3
                  ? addressParts[addressParts.length - 2] || addressParts[addressParts.length - 3] || ''
                  : addressParts[1] || '';

              onUpdateReport({
                ...current,
                location: {
                  ...updatedLocation,
                  transitPoints: effectiveTransit,
                },
                metadata: {
                  ...current.metadata,
                  city: current.metadata?.city || searchedCity || '',
                  lat: updatedLocation.lat,
                  lng: updatedLocation.lng,
                  address: updatedLocation.formattedAddress,
                },
                connectivityPoints: effectiveTransit,
                timelineMilestones: timelineMilestones || current.timelineMilestones,
              });
            }}
          />
        )}

        {/* STEP 5: Historical Imagery Timeline Tracking (Google Imagery) */}
        {activeStep.id === 'timeline' && (
          <TimelineTrackingManager
            report={report}
            location={report.location}
            onUpdateTimelineAndLocation={(updatedMilestones, updatedLocation) => {
              onUpdateReport({
                ...latestReportRef.current,
                location: updatedLocation,
                metadata: {
                  ...latestReportRef.current.metadata,
                  lat: updatedLocation.lat,
                  lng: updatedLocation.lng,
                  address: updatedLocation.formattedAddress,
                },
                timelineMilestones: updatedMilestones,
              });
            }}
            onUpdateLocation={(updatedLocation) => {
              onUpdateReport({
                ...latestReportRef.current,
                location: updatedLocation,
                metadata: {
                  ...latestReportRef.current.metadata,
                  lat: updatedLocation.lat,
                  lng: updatedLocation.lng,
                  address: updatedLocation.formattedAddress,
                },
              });
            }}
            onUpdateTimeline={(updatedMilestones) => {
              onUpdateReport({
                ...latestReportRef.current,
                timelineMilestones: updatedMilestones,
              });
            }}
            onUpdateBoundaryDevelopment={(updatedBoundaryDev) => {
              onUpdateReport({
                ...latestReportRef.current,
                boundaryDevelopment: updatedBoundaryDev,
              });
            }}
          />
        )}

        {/* STEP 6: Centralized Drawings & Images Hub (Top Placement Uploader -> Uploaded Section Images & Editable Texts) */}
        {activeStep.id === 'documents' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* 1. FIRST THING AT TOP: Project Drawings, Site Layouts & Document Placement Manager */}
            <DocumentManager
              documents={report.documents || []}
              onUpdateDocuments={(updated) => onUpdateReport({ ...report, documents: updated })}
              onSpecialSectionUpload={(target, dataUrl) => {
                if (target.startsWith('arch_ent_')) {
                  const current = Array.isArray(report.archEntrancePages)
                    ? [...report.archEntrancePages]
                    : [...defaultArchEntrancePages];
                  if (target === 'arch_ent_all_drawing') {
                    onUpdateReport({
                      ...report,
                      archEntrancePages: current.map((p) => ({ ...p, drawingUrl: dataUrl })),
                    });
                    return true;
                  }
                  const idx = parseInt(target.replace('arch_ent_', '').replace('_photo', ''), 10);
                  if (!isNaN(idx) && current[idx]) {
                    current[idx] = { ...current[idx], photoUrl: dataUrl };
                    onUpdateReport({ ...report, archEntrancePages: current });
                    return true;
                  }
                }
                if (target.startsWith('fire_circle_')) {
                  const current = Array.isArray(report.fireCircleDiagrams)
                    ? [...report.fireCircleDiagrams]
                    : [];
                  const idx = parseInt(target.replace('fire_circle_', ''), 10);
                  if (!isNaN(idx) && current[idx]) {
                    current[idx] = { ...current[idx], imageUrl: dataUrl };
                    onUpdateReport({ ...report, fireCircleDiagrams: current });
                    return true;
                  }
                }
                if (target.startsWith('arch_obs_photo_')) {
                  const current = Array.isArray(report.archPhotoObservationPages)
                    ? [...report.archPhotoObservationPages]
                    : [];
                  const targetPageIdx =
                    typeof selectedArchObsPageIdx === 'number' && current[selectedArchObsPageIdx]
                      ? selectedArchObsPageIdx
                      : target === 'arch_obs_photo_energy'
                      ? Math.max(0, current.findIndex((p) => p.heading.includes('Energy Centre')))
                      : target === 'arch_obs_photo_land_parcel'
                      ? Math.max(0, current.findIndex((p) => p.heading.includes('Land Parcel')))
                      : target === 'arch_obs_photo_mall_levels'
                      ? Math.max(0, current.findIndex((p) => p.heading.includes('Mall Building')))
                      : 0;
                  const page = current[targetPageIdx] || current[0];
                  if (page) {
                    const updatedPage: ArchPhotoObservationPage = {
                      ...page,
                      items: [
                        ...page.items,
                        {
                          id: `obs-item-${Date.now()}`,
                          imageUrl: dataUrl,
                          caption: 'New Observation Photograph — Edit caption below.',
                          spanTwoColumnsCaption: false,
                        },
                      ],
                    };
                    current[targetPageIdx] = updatedPage;
                    onUpdateReport({ ...report, archPhotoObservationPages: current });
                    setSelectedArchObsPageIdx(targetPageIdx);
                    return true;
                  }
                }
                return false;
              }}
            />

            {/* 2. Section 03 — General Observations: Mall Building Entrances (Uploaded Photos, Floor Plans & Editable Texts) */}
            <div id="hub-sec-03-gen" className="space-y-3">
              <div
                className="px-4 py-3 rounded-xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-4 border-[#C8962E]"
                style={{ backgroundColor: '#43637d' }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-[#C8962E] text-slate-950 font-black text-xs px-2 py-0.5 rounded">
                      03-GEN
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                      General Observations: Mall Building Entrances (Site Photos &amp; Floor Plan Drawings)
                    </h4>
                  </div>
                  <p className="text-[11px] text-amber-200/90 mt-0.5">
                    Upload, replace, or delete entrance photographs and key floor plan drawings for Front Entrance, Side Entrance, and Service Entrance.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const current = Array.isArray(report.archEntrancePages)
                        ? report.archEntrancePages
                        : defaultArchEntrancePages;
                      const nextIdx = current.length + 1;
                      const newPage: ArchEntranceObservationPage = {
                        id: `arch-ent-${Date.now()}`,
                        heading: `GENERAL OBSERVATIONS: Mall Building – Entrance ${nextIdx}`,
                        photoUrl: '/ref-arch/slide29_rId2_image28.jpeg',
                        captionBoldPrefix: `Mall Entrance ${nextIdx}`,
                        captionText: '– Controlled Entry with steps and access ramp.',
                        drawingUrl: current[0]?.drawingUrl || '/ref-arch/slide29_rId3_image29.png',
                        calloutLabel: `Entrance ${nextIdx}`,
                        calloutPosition: 'top',
                        showCompass: true,
                      };
                      onUpdateReport({
                        ...report,
                        archEntrancePages: [...current, newPage],
                      });
                    }}
                    className="px-3 py-1.5 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Entrance Page</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReport({
                        ...report,
                        archEntrancePages: defaultArchEntrancePages,
                      })
                    }
                    className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-lg border border-white/20 cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {(Array.isArray(report.archEntrancePages)
                  ? report.archEntrancePages
                  : defaultArchEntrancePages
                ).map((entPage, eIdx, allPages) => {
                  const updateEntPage = (updates: Partial<ArchEntranceObservationPage>) => {
                    const next = [...allPages];
                    next[eIdx] = { ...next[eIdx], ...updates };
                    onUpdateReport({ ...report, archEntrancePages: next });
                  };

                  return (
                    <div
                      key={entPage.id || eIdx}
                      className="border border-slate-200 rounded-xl bg-white shadow-xs overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Card Header */}
                        <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-200 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#1B2A4A]">
                            Page {eIdx + 1}: {entPage.captionBoldPrefix || `Entrance ${eIdx + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = allPages.filter((_, idx) => idx !== eIdx);
                              onUpdateReport({ ...report, archEntrancePages: next });
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold text-red-600 hover:bg-red-50 rounded border border-red-200 flex items-center gap-1 cursor-pointer"
                            title="Delete this Entrance Observation Page"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete Page</span>
                          </button>
                        </div>

                        <div className="p-3.5 space-y-3 text-xs">
                          {/* Heading */}
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                              Slide Heading
                            </label>
                            <input
                              type="text"
                              value={entPage.heading}
                              onChange={(e) => updateEntPage({ heading: e.target.value })}
                              className="w-full p-1.5 rounded border border-slate-300 font-bold text-slate-900 text-xs"
                            />
                          </div>

                          {/* 1. Upload / Delete Entrance Site Photograph */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold uppercase text-slate-600">
                                1. Entrance Site Photograph
                              </label>
                              <div className="flex items-center gap-1">
                                <label className="px-2.5 py-1 bg-[#43637d] hover:bg-[#334e63] text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1">
                                  <Camera className="w-3 h-3" />
                                  <span>Upload Photo</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        if (typeof reader.result === 'string') {
                                          updateEntPage({ photoUrl: reader.result });
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                                {entPage.photoUrl && (
                                  <button
                                    type="button"
                                    onClick={() => updateEntPage({ photoUrl: '' })}
                                    className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[10px] rounded border border-red-200 cursor-pointer flex items-center gap-0.5"
                                    title="Delete / Clear Photo"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="w-full h-32 rounded-lg border border-slate-300 overflow-hidden bg-slate-100">
                              {entPage.photoUrl ? (
                                <img
                                  src={entPage.photoUrl}
                                  alt={entPage.captionBoldPrefix}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 italic">
                                  No photo uploaded
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Caption Bold Prefix + Caption Description */}
                          <div className="grid grid-cols-1 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                                Caption Bold Title
                              </label>
                              <input
                                type="text"
                                value={entPage.captionBoldPrefix}
                                onChange={(e) =>
                                  updateEntPage({ captionBoldPrefix: e.target.value })
                                }
                                placeholder="e.g. Mall Front Entrance"
                                className="w-full p-1.5 rounded border border-slate-300 font-extrabold text-slate-900 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                                Caption Description Text
                              </label>
                              <textarea
                                rows={2}
                                value={entPage.captionText}
                                onChange={(e) => updateEntPage({ captionText: e.target.value })}
                                className="w-full p-1.5 rounded border border-slate-300 text-slate-800 text-xs leading-snug"
                              />
                            </div>
                          </div>

                          {/* 2. Upload / Delete Key Floor Plan Drawing + Callout Arrow */}
                          <div className="space-y-1.5 pt-1 border-t border-slate-200">
                            <div className="flex items-center justify-between gap-1">
                              <label className="text-[10px] font-bold uppercase text-slate-600">
                                2. Key Floor Plan Drawing
                              </label>
                              <div className="flex items-center gap-1">
                                <label className="px-2 py-1 bg-[#43637d] hover:bg-[#334e63] text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1">
                                  <FileText className="w-3 h-3" />
                                  <span>Upload Drawing</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        if (typeof reader.result === 'string') {
                                          updateEntPage({ drawingUrl: reader.result });
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                                {entPage.drawingUrl && (
                                  <button
                                    type="button"
                                    onClick={() => updateEntPage({ drawingUrl: '' })}
                                    className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[10px] rounded border border-red-200 cursor-pointer flex items-center gap-0.5"
                                    title="Delete / Clear Floor Plan Drawing"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = allPages.map((p) => ({
                                      ...p,
                                      drawingUrl: entPage.drawingUrl,
                                    }));
                                    onUpdateReport({ ...report, archEntrancePages: next });
                                  }}
                                  title="Use this Floor Plan Drawing across all Entrance Pages"
                                  className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[10px] rounded cursor-pointer"
                                >
                                  Apply to All
                                </button>
                              </div>
                            </div>

                            <div className="w-full h-32 rounded-lg border border-slate-300 bg-white flex items-center justify-center p-1 overflow-hidden">
                              {entPage.drawingUrl ? (
                                <img
                                  src={entPage.drawingUrl}
                                  alt="Key Floor Plan Drawing"
                                  className="max-h-full max-w-full object-contain"
                                />
                              ) : (
                                <span className="text-slate-400 italic">No drawing uploaded</span>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                                  Red Arrow Position
                                </label>
                                <select
                                  value={entPage.calloutPosition || 'top'}
                                  onChange={(e) =>
                                    updateEntPage({
                                      calloutPosition: e.target.value as any,
                                    })
                                  }
                                  className="w-full p-1.5 rounded border border-slate-300 font-bold text-slate-900 text-xs bg-white"
                                >
                                  <option value="top">Top (Front Entrance)</option>
                                  <option value="bottom-right">Bottom-Right (Side Entrance)</option>
                                  <option value="right">Right (Service Entrance)</option>
                                  <option value="left">Left</option>
                                  <option value="bottom">Bottom</option>
                                  <option value="none">None (Drawing Has Arrow)</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                                  Arrow Callout Label
                                </label>
                                <input
                                  type="text"
                                  value={entPage.calloutLabel || ''}
                                  onChange={(e) =>
                                    updateEntPage({ calloutLabel: e.target.value })
                                  }
                                  placeholder="e.g. Front Entrance"
                                  className="w-full p-1.5 rounded border border-slate-300 font-bold text-slate-900 text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. 03-FIRE — Fire Circle Check Diagrams (First Level to Fifth Level + NBC Inference) */}
            <div id="hub-sec-03-fire" className="space-y-3 pt-2">
              <div
                className="px-4 py-3 rounded-xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-4 border-[#C8962E]"
                style={{ backgroundColor: '#1d4ed8' }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-[#C8962E] text-slate-950 font-black text-xs px-2 py-0.5 rounded">
                      03-FIRE
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                      Fire Circle Check Diagrams (Staircase 45m Fire Distance Diagrams — Levels 1 to 5)
                    </h4>
                  </div>
                  <p className="text-[11px] text-blue-100 mt-0.5">
                    Rendered immediately after the General Observations: Mall Building pages in Section 03 (2 diagrams per slide + NBC Inference on the final slide). Upload, delete, or customize any level diagram.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const current = Array.isArray(report.fireCircleDiagrams)
                        ? report.fireCircleDiagrams
                        : defaultFireCircleDiagrams;
                      const nextIdx = current.length + 1;
                      const newDiag: FireCircleDiagramItem = {
                        id: `fire-circle-${Date.now()}`,
                        title: `Staircase Fire Distance Diagram- Level ${nextIdx}`,
                        imageUrl: '/ref-arch/slide32_rId2_image32.png',
                        topCalloutText: '',
                        bottomCalloutText:
                          'Staircase not Constructed as per OC Drawings & Physical Site Survey.',
                        showBlueCircleOverlay: true,
                        hasTopLeftViolationBox: false,
                      };
                      onUpdateReport({
                        ...report,
                        fireCircleDiagrams: [...current, newDiag],
                      });
                    }}
                    className="px-3 py-1.5 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Level Diagram</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReport({
                        ...report,
                        fireCircleDiagrams: defaultFireCircleDiagrams,
                        fireCircleInference: defaultFireCircleInference,
                      })
                    }
                    className="px-2.5 py-1.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-lg border border-white/25 cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                </div>
              </div>

              {/* Fire Circle Diagrams Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(Array.isArray(report.fireCircleDiagrams)
                  ? report.fireCircleDiagrams
                  : []
                ).map((diag, dIdx, allDiags) => {
                  const updateDiag = (updates: Partial<FireCircleDiagramItem>) => {
                    const next = [...allDiags];
                    next[dIdx] = { ...next[dIdx], ...updates };
                    onUpdateReport({ ...report, fireCircleDiagrams: next });
                  };

                  return (
                    <div
                      key={diag.id || dIdx}
                      className="border border-slate-200 rounded-xl bg-white shadow-xs overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="bg-blue-50/80 px-3.5 py-2 border-b border-blue-100 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#1d4ed8]">
                            Level {dIdx + 1} (Slide {Math.floor(dIdx / 2) + 1} — {dIdx % 2 === 0 ? 'Top' : 'Bottom'})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = allDiags.filter((_, idx) => idx !== dIdx);
                              onUpdateReport({ ...report, fireCircleDiagrams: next });
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold text-red-600 hover:bg-red-50 rounded border border-red-200 flex items-center gap-1 cursor-pointer"
                            title="Delete this Fire Circle Diagram"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete Diagram</span>
                          </button>
                        </div>

                        <div className="p-3.5 space-y-3 text-xs">
                          {/* Diagram Title */}
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                              Diagram Title (Bottom-Right Label)
                            </label>
                            <input
                              type="text"
                              value={diag.title}
                              onChange={(e) => updateDiag({ title: e.target.value })}
                              className="w-full p-1.5 rounded border border-slate-300 font-bold text-slate-900 text-xs"
                            />
                          </div>

                          {/* Upload / Delete Fire Circle Image */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-bold uppercase text-slate-600">
                                Fire Circle Drawing Image
                              </label>
                              <div className="flex items-center gap-1">
                                <label className="px-2.5 py-1 bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1">
                                  <Upload className="w-3 h-3" />
                                  <span>Upload Image</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        if (typeof reader.result === 'string') {
                                          updateDiag({ imageUrl: reader.result });
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                                {diag.imageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => updateDiag({ imageUrl: '' })}
                                    className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[10px] rounded border border-red-200 cursor-pointer flex items-center gap-0.5"
                                    title="Delete / Clear Image"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Clear</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="w-full h-36 rounded-lg border border-slate-300 bg-white flex items-center justify-center p-1.5 overflow-hidden">
                              {diag.imageUrl ? (
                                <img
                                  src={diag.imageUrl}
                                  alt={diag.title}
                                  className="max-h-full max-w-full object-contain"
                                />
                              ) : (
                                <span className="text-slate-400 italic">
                                  No diagram image uploaded
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Callout Texts */}
                          <div className="grid grid-cols-1 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                                Top-Left Callout Text (Optional)
                              </label>
                              <input
                                type="text"
                                value={diag.topCalloutText || ''}
                                onChange={(e) =>
                                  updateDiag({ topCalloutText: e.target.value })
                                }
                                placeholder="e.g. This Area is away from 45 Mts Fire Circle"
                                className="w-full p-1.5 rounded border border-slate-300 text-slate-900 text-xs font-medium"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                                Bottom-Left Callout Text
                              </label>
                              <input
                                type="text"
                                value={diag.bottomCalloutText || ''}
                                onChange={(e) =>
                                  updateDiag({ bottomCalloutText: e.target.value })
                                }
                                placeholder="e.g. Staircase not Constructed as per OC Drawings & Physical Site Survey."
                                className="w-full p-1.5 rounded border border-slate-300 text-slate-900 text-xs font-medium"
                              />
                            </div>
                          </div>

                          {/* Blue Circle & Top Violation Box Toggles */}
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                            <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={diag.showBlueCircleOverlay !== false}
                                onChange={(e) =>
                                  updateDiag({ showBlueCircleOverlay: e.target.checked })
                                }
                                className="rounded border-slate-300 text-blue-600"
                              />
                              <span>Show 45m Blue Circle Overlay</span>
                            </label>
                            <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(diag.hasTopLeftViolationBox)}
                                onChange={(e) =>
                                  updateDiag({ hasTopLeftViolationBox: e.target.checked })
                                }
                                className="rounded border-slate-300 text-blue-600"
                              />
                              <span>Top-Left Violation Box</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Fire Circle Check Bottom INFERENCE Editor */}
              <div className="border border-blue-200 rounded-xl bg-blue-50/40 p-3.5 space-y-1.5">
                <label className="block text-xs font-extrabold text-[#1d4ed8] uppercase">
                  Fire Circle Check — Final Slide INFERENCE Statement:
                </label>
                <textarea
                  rows={2}
                  value={
                    report.fireCircleInference !== undefined
                      ? report.fireCircleInference
                      : defaultFireCircleInference
                  }
                  onChange={(e) =>
                    onUpdateReport({
                      ...report,
                      fireCircleInference: e.target.value,
                    })
                  }
                  className="w-full p-2 rounded-lg border border-blue-300 bg-white text-xs font-bold text-slate-900"
                />
              </div>
            </div>

            {/* 3. 03-OBS — Architectural General Observations Photo Grid Pages (Slides 36–57, Placed After Toilet Fitment Calculation) */}
            <div id="hub-sec-03-obs-photos" className="space-y-4 pt-3">
              {(() => {
                const allObsPages: ArchPhotoObservationPage[] = Array.isArray(
                  report.archPhotoObservationPages
                )
                  ? report.archPhotoObservationPages
                  : [];

                const updateObsPages = (nextPages: ArchPhotoObservationPage[]) => {
                  onUpdateReport({
                    ...report,
                    archPhotoObservationPages: nextPages,
                  });
                };

                const pagesToRender =
                  selectedArchObsPageIdx === 'all'
                    ? allObsPages.map((p, i) => ({ page: p, pageIdx: i }))
                    : allObsPages[selectedArchObsPageIdx]
                    ? [{ page: allObsPages[selectedArchObsPageIdx], pageIdx: selectedArchObsPageIdx }]
                    : allObsPages[0]
                    ? [{ page: allObsPages[0], pageIdx: 0 }]
                    : [];

                return (
                  <>
                    <div
                      className="px-4 py-3.5 rounded-xl text-white flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b-4 border-[#C8962E]"
                      style={{ backgroundColor: '#1B2A4A' }}
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="bg-[#C8962E] text-slate-950 font-black text-xs px-2 py-0.5 rounded">
                            03-OBS (SLIDES 36–57)
                          </span>
                          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                            General Observations Photo Pages — External Development, Energy Centre, Land Parcel &amp; Mall Levels 01–Terrace
                          </h4>
                        </div>
                        <p className="text-[11px] text-amber-200/95 mt-0.5">
                          Rendered in Section 03 immediately after the Toilet Fitment Calculation slide ({allObsPages.length} pages, {allObsPages.reduce((acc, p) => acc + (p.items?.length || 0), 0)} site photographs). Manually upload, replace, or delete any image and edit its observation caption text below.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            const nextNum =
                              allObsPages.length > 0
                                ? Math.max(...allObsPages.map((p) => p.slideNumber || 57)) + 1
                                : 36;
                            const newPage: ArchPhotoObservationPage = {
                              id: `arch-obs-custom-${Date.now()}`,
                              slideNumber: nextNum,
                              footerPageNumber: nextNum - 1,
                              heading: 'GENERAL OBSERVATIONS : External Development',
                              category: 'External Development',
                              gridRows: 3,
                              gridCols: 2,
                              items: [
                                {
                                  id: `obs-p-${Date.now()}-1`,
                                  imageUrl: '/ref-arch-obs/slide36_img1.jpeg',
                                  caption: 'Enter observation description for Photo 1.',
                                  spanTwoColumnsCaption: false,
                                },
                                {
                                  id: `obs-p-${Date.now()}-2`,
                                  imageUrl: '/ref-arch-obs/slide36_img2.jpeg',
                                  caption: 'Enter observation description for Photo 2.',
                                  spanTwoColumnsCaption: false,
                                },
                              ],
                            };
                            const next = [...allObsPages, newPage];
                            updateObsPages(next);
                            setSelectedArchObsPageIdx(next.length - 1);
                          }}
                          className="px-3 py-1.5 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Photo Slide Page</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedArchObsPageIdx(
                              selectedArchObsPageIdx === 'all' ? 0 : 'all'
                            )
                          }
                          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg border border-blue-400 cursor-pointer"
                        >
                          {selectedArchObsPageIdx === 'all'
                            ? 'Single Page View'
                            : `Show All ${allObsPages.length} Pages`}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            updateObsPages(defaultArchPhotoObservationPages);
                            setSelectedArchObsPageIdx(0);
                          }}
                          className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-lg border border-white/20 cursor-pointer"
                        >
                          Reset All 22 Slides (36–57)
                        </button>
                      </div>
                    </div>

                    {/* Quick Slide Selector Bar (Slides 36 to 57) */}
                    <div className="bg-slate-100 border border-slate-200 rounded-xl p-2.5">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-extrabold uppercase text-slate-700">
                          Select Slide Page to Edit / Upload Photos (Reference Slides 36–57):
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          Click any slide pill below to inspect, upload/delete images, or edit captions
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-0.5">
                        {allObsPages.map((p, idx) => {
                          const isSelected =
                            selectedArchObsPageIdx === 'all' || selectedArchObsPageIdx === idx;
                          const shortCat = (p.category || p.heading)
                            .replace(/^GENERAL OBSERVATIONS\s*:\s*/i, '')
                            .trim();
                          return (
                            <button
                              key={p.id || idx}
                              type="button"
                              onClick={() => setSelectedArchObsPageIdx(idx)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                                selectedArchObsPageIdx === idx
                                  ? 'bg-[#1d4ed8] text-white border-[#1d4ed8] shadow-xs'
                                  : isSelected
                                  ? 'bg-blue-50 text-blue-900 border-blue-200'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              Page {idx + 1}: {shortCat} ({p.items?.length || 0} photos)
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active Page(s) Photo Grid Editor */}
                    <div className="space-y-6">
                      {pagesToRender.map(({ page: obsPage, pageIdx }) => {
                        const updateThisPage = (
                          updates: Partial<ArchPhotoObservationPage>
                        ) => {
                          const next = [...allObsPages];
                          next[pageIdx] = { ...next[pageIdx], ...updates };
                          updateObsPages(next);
                        };

                        return (
                          <div
                            key={obsPage.id || pageIdx}
                            className="border-2 border-slate-200 rounded-xl bg-white shadow-xs overflow-hidden"
                          >
                            {/* Page Top Toolbar */}
                            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2">
                                <span className="px-2.5 py-1 bg-[#1d4ed8] text-white font-black text-xs rounded shrink-0">
                                  Observation Page {pageIdx + 1} of {allObsPages.length}
                                </span>
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    value={obsPage.heading}
                                    onChange={(e) =>
                                      updateThisPage({
                                        heading: e.target.value,
                                        category: e.target.value
                                          .replace(/^GENERAL OBSERVATIONS\s*:\s*/i, '')
                                          .trim(),
                                      })
                                    }
                                    placeholder="e.g. GENERAL OBSERVATIONS : External Development"
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-extrabold text-[#1d4ed8] text-xs bg-white"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                {/* Multi-Photo Upload to This Page */}
                                <label className="px-3 py-1.5 bg-[#43637d] hover:bg-[#334e63] text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs">
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>+ Upload / Add Photo(s)</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => {
                                      const files = Array.from(e.target.files || []);
                                      if (files.length === 0) return;
                                      Promise.all(
                                        files.map(
                                          (file) =>
                                            new Promise<string>((resolve) => {
                                              const reader = new FileReader();
                                              reader.onload = () =>
                                                resolve(
                                                  typeof reader.result === 'string'
                                                    ? reader.result
                                                    : ''
                                                );
                                              reader.readAsDataURL(file);
                                            })
                                        )
                                      ).then((dataUrls) => {
                                        const validUrls = dataUrls.filter(Boolean);
                                        const newItems: ArchPhotoGridItem[] = validUrls.map(
                                          (url, i) => ({
                                            id: `obs-item-${Date.now()}-${i}`,
                                            imageUrl: url,
                                            caption:
                                              'Enter observation description for this site photograph.',
                                            spanTwoColumnsCaption: false,
                                          })
                                        );
                                        updateThisPage({
                                          items: [...(obsPage.items || []), ...newItems],
                                        });
                                      });
                                    }}
                                  />
                                </label>

                                {/* Delete Entire Slide Page */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = allObsPages.filter((_, i) => i !== pageIdx);
                                    updateObsPages(next);
                                    if (
                                      typeof selectedArchObsPageIdx === 'number' &&
                                      selectedArchObsPageIdx >= next.length
                                    ) {
                                      setSelectedArchObsPageIdx(Math.max(0, next.length - 1));
                                    }
                                  }}
                                  className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-lg border border-red-200 flex items-center gap-1 cursor-pointer"
                                  title="Delete this Photo Observation Slide"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete Slide</span>
                                </button>
                              </div>
                            </div>

                            {/* Photo Grid Cards (2 Columns matching Slide Layout) */}
                            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                              {(obsPage.items || []).map((photoItem, pIdx) => {
                                const updatePhotoItem = (
                                  itemUpdates: Partial<ArchPhotoGridItem>
                                ) => {
                                  const nextItems = [...(obsPage.items || [])];
                                  nextItems[pIdx] = {
                                    ...nextItems[pIdx],
                                    ...itemUpdates,
                                  };
                                  updateThisPage({ items: nextItems });
                                };

                                return (
                                  <div
                                    key={photoItem.id || pIdx}
                                    className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50/50 flex flex-col shadow-2xs"
                                  >
                                    {/* Photo Card Top Action Strip */}
                                    <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-extrabold text-slate-700">
                                        Photo #{pIdx + 1} (Row {Math.floor(pIdx / 2) + 1}, Col {(pIdx % 2) + 1})
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        {/* Upload / Replace Single Image */}
                                        <label className="px-2 py-1 bg-[#1d4ed8] hover:bg-blue-800 text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1">
                                          <Camera className="w-3 h-3" />
                                          <span>Upload / Replace</span>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (!file) return;
                                              const reader = new FileReader();
                                              reader.onload = () => {
                                                if (typeof reader.result === 'string') {
                                                  updatePhotoItem({
                                                    imageUrl: reader.result,
                                                  });
                                                }
                                              };
                                              reader.readAsDataURL(file);
                                            }}
                                          />
                                        </label>

                                        {/* Clear Image URL */}
                                        {photoItem.imageUrl && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updatePhotoItem({ imageUrl: '' })
                                            }
                                            className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[10px] rounded border border-amber-200 cursor-pointer"
                                            title="Clear Image Only"
                                          >
                                            Clear Image
                                          </button>
                                        )}

                                        {/* Delete Photo Slot from Slide */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const nextItems = (
                                              obsPage.items || []
                                            ).filter((_, idx) => idx !== pIdx);
                                            updateThisPage({ items: nextItems });
                                          }}
                                          className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[10px] rounded border border-red-200 cursor-pointer flex items-center gap-0.5"
                                          title="Delete Photo Slot & Caption from Slide"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                          <span>Delete</span>
                                        </button>
                                      </div>
                                    </div>

                                    {/* Image Preview */}
                                    <div className="w-full h-44 bg-slate-200/70 relative overflow-hidden flex items-center justify-center">
                                      {photoItem.imageUrl ? (
                                        <img
                                          src={photoItem.imageUrl}
                                          alt={photoItem.caption || `Photo ${pIdx + 1}`}
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <div className="text-xs text-slate-400 italic flex flex-col items-center gap-1">
                                          <ImageIcon className="w-6 h-6 text-slate-300" />
                                          <span>No image uploaded — click Upload / Replace above</span>
                                        </div>
                                      )}
                                    </div>

                                    {/* Editable Grey Caption Strip (Matches Reference PPTX #d9d9d9 Caption Box) */}
                                    <div className="p-2.5 bg-[#d9d9d9] border-t border-slate-300 space-y-1.5">
                                      <div className="flex items-center justify-between">
                                        <label className="text-[10px] font-extrabold uppercase text-slate-700">
                                          Observation Info / Caption Text (Below Image):
                                        </label>
                                        <label className="flex items-center gap-1 text-[10px] font-bold text-slate-700 cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={Boolean(
                                              photoItem.spanTwoColumnsCaption
                                            )}
                                            onChange={(e) =>
                                              updatePhotoItem({
                                                spanTwoColumnsCaption:
                                                  e.target.checked,
                                              })
                                            }
                                            className="rounded border-slate-400 text-blue-700"
                                          />
                                          <span>Span Caption Across Row</span>
                                        </label>
                                      </div>
                                      <textarea
                                        rows={2}
                                        value={photoItem.caption}
                                        onChange={(e) =>
                                          updatePhotoItem({
                                            caption: e.target.value,
                                          })
                                        }
                                        placeholder="Enter site observation text displayed below this photograph..."
                                        className="w-full p-1.5 rounded bg-white/95 border border-slate-400/80 text-xs font-semibold text-slate-900 leading-snug"
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* STEP 7: Systems Presence Selector (Conditional) */}
        {activeStep.id === 'systems' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h3 className="text-base font-bold text-[#1B2A4A] flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#C8962E]" />
                <span>Systems Presence & Utility Check</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Toggle systems present on site. Only checked utilities will open corresponding inspection questionnaires and equipment assets.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              {[
                { key: 'electrical', label: 'Electrical Substation & Panels' },
                { key: 'transformers', label: 'Step-Down Transformers' },
                { key: 'dg', label: 'Diesel Generator Backup (DG)' },
                { key: 'hvac', label: 'HVAC Air Conditioning Plant' },
                { key: 'chillers', label: 'Water-Cooled / Air-Cooled Chillers' },
                { key: 'ahus', label: 'Air Handling Units (AHUs)' },
                { key: 'plumbing', label: 'PHE, WTP & Water Storage Tanks' },
                { key: 'stp', label: 'Sewage Treatment Plant (STP)' },
                { key: 'fireFighting', label: 'Fire Hydrants & Sprinkler Pumps' },
                { key: 'fireAlarm', label: 'Addressable Fire Alarm System' },
                { key: 'elevators', label: 'Passenger & Service Elevators' },
                { key: 'escalators', label: 'Commercial Escalators' },
                { key: 'bms', label: 'Building Management System (BMS)' },
                { key: 'cctv', label: 'CCTV Surveillance & Security' },
                { key: 'solar', label: 'Rooftop Solar PV Panels' },
                { key: 'lightningProtection', label: 'Lightning Arrester Protection' },
              ].map((sys) => {
                const isChecked = (report.systems as any)?.[sys.key] ?? true;
                return (
                  <button
                    key={sys.key}
                    type="button"
                    onClick={() => {
                      onUpdateReport({
                        ...report,
                        systems: {
                          ...report.systems,
                          [sys.key]: !isChecked,
                        },
                      });
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center space-x-3 transition-all cursor-pointer ${
                      isChecked
                        ? 'bg-amber-50/70 border-[#C8962E] text-[#1B2A4A] font-bold shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-500 opacity-60'
                    }`}
                  >
                    {isChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-[#C8962E] flex-none" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-400 flex-none" />
                    )}
                    <span className="text-xs">{sys.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP: Equipment Asset Inventory & AMC (Conditional) */}
        {activeStep.id === 'equipment' && (
          <EquipmentManager
            equipment={report.equipment || []}
            onUpdateEquipment={(updated) => onUpdateReport({ ...report, equipment: updated })}
          />
        )}

        {/* STEP: Executive Summary Key Observations & Risk Table */}
        {activeStep.id === 'exec_summary' && (
          <ExecutiveSummaryManager
            riskObservations={report.riskObservations || []}
            onUpdateRiskObservations={(updated) =>
              onUpdateReport({ ...report, riskObservations: updated })
            }
            equipmentSummaries={report.equipmentSummaries || []}
            onUpdateEquipmentSummaries={(updated) =>
              onUpdateReport({ ...report, equipmentSummaries: updated })
            }
          />
        )}

        {/* STEP: Building Compliance & Statutory Approvals Matrix */}
        {activeStep.id === 'building_compliance' && (
          <BuildingComplianceManager
            compliance={report.buildingCompliance || []}
            onUpdateCompliance={(updated) =>
              onUpdateReport({ ...report, buildingCompliance: updated })
            }
            complianceNotes={report.buildingComplianceNotes}
            onUpdateComplianceNotes={(updatedNotes) =>
              onUpdateReport({ ...report, buildingComplianceNotes: updatedNotes })
            }
            onOpenChecklist={onOpenChecklist}
          />
        )}

        {/* STEP: RPwD Check (Barrier-Free Accessibility Standard Questionnaire & Manual Tick / Cross Editor) */}
        {activeStep.id === 'rpwd_check' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {(() => {
              const allRPwDPages: RPwDCheckPage[] =
                Array.isArray(report.rpwdCheckPages) && report.rpwdCheckPages.length > 0
                  ? report.rpwdCheckPages
                  : standardRPwDCheckPages;

              const updateRPwDPages = (nextPages: RPwDCheckPage[]) => {
                onUpdateReport({ ...report, rpwdCheckPages: nextPages });
              };

              const markAllQuestions = (status: 'YES' | 'NO' | 'NA' | 'NONE') => {
                const next = allRPwDPages.map((p) => ({
                  ...p,
                  sections: (p.sections || []).map((s) => ({
                    ...s,
                    items: (s.items || []).map((it) => ({
                      ...it,
                      status,
                    })),
                  })),
                }));
                updateRPwDPages(next);
              };

              const resetToStandardNBC2016 = () => {
                if (
                  confirm(
                    'Load standard NBC 2016 accessibility checklist (8 slides, 74 questions)? Any custom questions will be reset.'
                  )
                ) {
                  updateRPwDPages(getStandardRPwDCheckPages());
                  setSelectedRPwDPageIdx(0);
                }
              };

              const addNewRPwDPage = () => {
                const newPageNumber = 58 + allRPwDPages.length;
                const newPage: RPwDCheckPage = {
                  id: `rpwd-page-${Date.now()}`,
                  slideNumber: newPageNumber,
                  bannerTitle: allRPwDPages.length === 0 ? 'RPwD check' : `RPwD Check — Page ${allRPwDPages.length + 1}`,
                  bannerSubtitle: 'Guidelines & Space Standards for Barrier Free Environment',
                  bannerDescription: 'Redesigning and retrofitting to ensure a barrier free environment for persons with disability and the elderly.',
                  enabled: true,
                  sections: [
                    {
                      id: `rpwd-sec-${Date.now()}`,
                      title: 'GENERAL ACCESSIBILITY',
                      columnsMode: '6col',
                      items: [
                        {
                          id: `rpwd-item-${Date.now()}-1`,
                          slNo: 1,
                          question: 'Level access provided at main entrance with minimum clear opening?',
                          status: 'YES',
                          remarks: '',
                        },
                      ],
                    },
                  ],
                };
                const next = [...allRPwDPages, newPage];
                updateRPwDPages(next);
                setSelectedRPwDPageIdx(next.length - 1);
              };

              const deleteRPwDPage = (pageIdx: number) => {
                const next = allRPwDPages.filter((_, idx) => idx !== pageIdx);
                updateRPwDPages(next);
                if (selectedRPwDPageIdx !== 'all') {
                  setSelectedRPwDPageIdx(Math.max(0, next.length - 1));
                }
              };

              const addSectionToPage = (pageIdx: number) => {
                const page = allRPwDPages[pageIdx];
                if (!page) return;
                const newSec: RPwDCheckSection = {
                  id: `rpwd-sec-${Date.now()}`,
                  title: 'NEW ACCESSIBILITY SECTION',
                  columnsMode: '6col',
                  items: [
                    {
                      id: `rpwd-item-${Date.now()}-1`,
                      slNo: 1,
                      question: 'Enter accessibility requirement / question...',
                      status: 'YES',
                      remarks: '',
                    },
                  ],
                };
                const nextSections = [...(page.sections || []), newSec];
                const nextPages = [...allRPwDPages];
                nextPages[pageIdx] = { ...page, sections: nextSections };
                updateRPwDPages(nextPages);
              };

              const deleteSectionFromPage = (pageIdx: number, secIdx: number) => {
                const page = allRPwDPages[pageIdx];
                if (!page) return;
                const nextSections = (page.sections || []).filter((_, i) => i !== secIdx);
                const nextPages = [...allRPwDPages];
                nextPages[pageIdx] = { ...page, sections: nextSections };
                updateRPwDPages(nextPages);
              };

              const addRowToSection = (pageIdx: number, secIdx: number) => {
                const page = allRPwDPages[pageIdx];
                if (!page) return;
                const sec = page.sections?.[secIdx];
                if (!sec) return;
                const nextSlNo = (sec.items || []).length + 1;
                const newItem: RPwDCheckItem = {
                  id: `rpwd-item-${Date.now()}`,
                  slNo: nextSlNo,
                  question: 'Enter accessibility check question...',
                  status: 'YES',
                  remarks: '',
                };
                const nextItems = [...(sec.items || []), newItem];
                const nextSections = [...(page.sections || [])];
                nextSections[secIdx] = { ...sec, items: nextItems };
                const nextPages = [...allRPwDPages];
                nextPages[pageIdx] = { ...page, sections: nextSections };
                updateRPwDPages(nextPages);
              };

              let yesCount = 0;
              let noCount = 0;
              let naCount = 0;
              let totalQuestions = 0;
              allRPwDPages.forEach((p) => {
                if (p.enabled === false) return;
                (p.sections || []).forEach((s) => {
                  (s.items || []).forEach((it) => {
                    totalQuestions++;
                    if (it.status === 'YES') yesCount++;
                    else if (it.status === 'NO') noCount++;
                    else if (it.status === 'NA') naCount++;
                  });
                });
              });

              const firstPage = allRPwDPages[0];

              const visiblePages =
                selectedRPwDPageIdx === 'all'
                  ? allRPwDPages.map((p, idx) => ({ page: p, pageIdx: idx }))
                  : allRPwDPages[selectedRPwDPageIdx]
                  ? [{ page: allRPwDPages[selectedRPwDPageIdx], pageIdx: selectedRPwDPageIdx }]
                  : allRPwDPages[0]
                  ? [{ page: allRPwDPages[0], pageIdx: 0 }]
                  : [];

              return (
                <>
                  {/* Hero Banner Header matching Reference Slide 58 ("RPwD check") */}
                  <div className="rounded-xl overflow-hidden border-2 border-[#43637d] bg-white shadow-sm">
                    <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                      <img
                        src={firstPage?.bannerImageUrl || '/ref-arch-obs/rpwd_banner.jpeg'}
                        alt="RPwD check banner"
                        className="w-full h-full object-cover object-center opacity-95"
                      />
                      <div
                        className="absolute left-0 bottom-0 w-full sm:w-[58%] h-32 flex flex-col justify-center pl-8 pr-6 shadow-lg border-t-2 border-r-2 border-[#C8962E]/75"
                        style={{ backgroundColor: 'rgba(67, 99, 125, 0.95)' }}
                      >
                        <span className="text-[11px] uppercase tracking-widest font-extrabold text-amber-300 mb-0.5">
                          Section 03 • Barrier-Free Environment Audit
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-normal tracking-wide text-white">
                          {firstPage?.bannerTitle || 'RPwD check'}
                        </h3>
                      </div>

                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <label className="px-3 py-1.5 bg-white/95 hover:bg-white text-[#43637d] font-extrabold text-xs rounded-lg shadow cursor-pointer flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Change Banner Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                if (typeof reader.result === 'string') {
                                  if (firstPage) {
                                    const next = [...allRPwDPages];
                                    next[0] = { ...next[0], bannerImageUrl: reader.result };
                                    updateRPwDPages(next);
                                  } else {
                                    const newPage: RPwDCheckPage = {
                                      id: `rpwd-page-${Date.now()}`,
                                      slideNumber: 58,
                                      bannerTitle: 'RPwD check',
                                      bannerSubtitle: 'Guidelines & Space Standards for Barrier Free Environment',
                                      bannerDescription: 'Redesigning and retrofitting to ensure a barrier free environment for persons with disability and the elderly.',
                                      bannerImageUrl: reader.result,
                                      enabled: true,
                                      sections: [],
                                    };
                                    updateRPwDPages([newPage]);
                                  }
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => markAllQuestions('YES')}
                          className="px-3 py-1.5 bg-emerald-700/95 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-lg shadow border border-white/25 cursor-pointer flex items-center gap-1"
                          title="Mark all questions across all 8 slides as YES (Compliant)"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                          <span>Mark All YES</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Clear all answers (set all to blank/unanswered)?')) {
                              markAllQuestions('NONE');
                            }
                          }}
                          className="px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-white font-bold text-xs rounded-lg shadow border border-white/20 cursor-pointer flex items-center gap-1"
                          title="Clear all responses to blank"
                        >
                          <X className="w-3.5 h-3.5 text-rose-300" />
                          <span>Clear Answers</span>
                        </button>
                        <button
                          type="button"
                          onClick={resetToStandardNBC2016}
                          className="px-3 py-1.5 bg-[#43637d]/95 hover:bg-[#334e63] text-white font-bold text-xs rounded-lg shadow border border-white/25 cursor-pointer flex items-center gap-1"
                          title="Reset to full standard NBC 2016 Barrier-Free accessibility checklist"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Standard NBC 2016</span>
                        </button>
                      </div>
                    </div>

                    {/* Guidelines Heading + Live Tick / Cross Counters */}
                    <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5 flex-1 max-w-4xl">
                        <input
                          type="text"
                          value={
                            firstPage?.bannerSubtitle ||
                            'Guidelines & Space Standards for Barrier Free Environment for Persons with Disabilities'
                          }
                          onChange={(e) => {
                            if (firstPage) {
                              const next = [...allRPwDPages];
                              next[0] = { ...next[0], bannerSubtitle: e.target.value };
                              updateRPwDPages(next);
                            }
                          }}
                          className="w-full font-extrabold text-sm text-[#43637d] bg-white px-3 py-1.5 rounded border border-slate-300"
                        />
                        <textarea
                          rows={2}
                          value={
                            firstPage?.bannerDescription ||
                            'Redesigning and retrofitting to ensure a barrier free environment for persons with disability and the elderly. A comprehensive audit checklist has been formulated to review the accessibility of spaces for ready reference.'
                          }
                          onChange={(e) => {
                            if (firstPage) {
                              const next = [...allRPwDPages];
                              next[0] = { ...next[0], bannerDescription: e.target.value };
                              updateRPwDPages(next);
                            }
                          }}
                          className="w-full text-xs text-slate-700 bg-white px-3 py-1.5 rounded border border-slate-300 leading-snug font-medium"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                        <div className="px-3.5 py-2 rounded-lg bg-[#0F172A] border border-slate-800 text-center min-w-[96px] text-white">
                          <div className="text-base font-black text-amber-400">{yesCount}</div>
                          <div className="text-[10px] font-bold uppercase text-slate-300">
                            YES (Compliant)
                          </div>
                        </div>
                        <div className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-center min-w-[96px]">
                          <div className="text-base font-black text-red-600">✕ {noCount}</div>
                          <div className="text-[10px] font-bold uppercase text-red-800">
                            NO (Deficient)
                          </div>
                        </div>
                        <div className="px-3.5 py-2 rounded-lg bg-slate-100 border border-slate-300 text-center min-w-[96px]">
                          <div className="text-base font-black text-slate-800">N.A. {naCount}</div>
                          <div className="text-[10px] font-bold uppercase text-slate-600">
                            Not Applicable
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Empty State Card if no pages exist */}
                  {allRPwDPages.length === 0 && (
                    <div className="bg-white border-2 border-dashed border-[#43637d]/40 rounded-xl p-8 text-center space-y-4 shadow-xs">
                      <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                        <ClipboardList className="w-7 h-7" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-extrabold text-[#43637d]">
                          No RPwD Accessibility Check Pages Yet
                        </h4>
                        <p className="text-xs text-slate-600 max-w-lg mx-auto">
                          This project currently has no barrier-free accessibility audit pages. You can add a new blank page to create custom sections and questions, or load the standard NBC 2016 8-slide template.
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={addNewRPwDPage}
                          className="px-4 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Add Blank RPwD Page
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateRPwDPages(getStandardRPwDCheckPages());
                            setSelectedRPwDPageIdx(0);
                          }}
                          className="px-4 py-2 bg-[#43637d] hover:bg-[#334e63] text-white font-extrabold text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Load Standard NBC 2016 Template (8 Slides)
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Page Filter Pills + Add Page button */}
                  <div className="bg-slate-100 border border-slate-200 rounded-xl p-3.5">
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <span className="text-xs font-extrabold uppercase text-[#43637d]">
                        RPwD Check Slides ({allRPwDPages.length} Pages • {totalQuestions} Questions):
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={addNewRPwDPage}
                          className="px-3 py-1 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add RPwD Page</span>
                        </button>
                        {allRPwDPages.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedRPwDPageIdx(selectedRPwDPageIdx === 'all' ? 0 : 'all')
                            }
                            className="px-3 py-1 bg-[#43637d] hover:bg-[#334e63] text-white font-bold text-xs rounded-lg cursor-pointer"
                          >
                            {selectedRPwDPageIdx === 'all'
                              ? 'Single Page View'
                              : `Show All ${allRPwDPages.length} RPwD Pages`}
                          </button>
                        )}
                      </div>
                    </div>
                    {allRPwDPages.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedRPwDPageIdx('all')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer border transition-all ${
                            selectedRPwDPageIdx === 'all'
                              ? 'bg-[#43637d] text-white border-[#43637d] shadow-xs'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          All {allRPwDPages.length} Pages ({totalQuestions} Questions)
                        </button>
                        {allRPwDPages.map((p, idx) => {
                          const secTitles = (p.sections || []).map((s) => s.title).join(' + ') || 'Untitled';
                          const qCount = (p.sections || []).reduce((acc, s) => acc + (s.items || []).length, 0);
                          return (
                            <button
                              key={p.id || idx}
                              type="button"
                              onClick={() => setSelectedRPwDPageIdx(idx)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-all ${
                                selectedRPwDPageIdx === idx
                                  ? 'bg-[#43637d] text-white border-[#43637d] shadow-xs'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              Page {idx + 1}: {secTitles} ({qCount} Qs)
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Questionnaire Tables for Selected Page(s) */}
                  <div className="space-y-6">
                    {visiblePages.map(({ page: rpwdPage, pageIdx }) => {
                      const updateThisPage = (updates: Partial<RPwDCheckPage>) => {
                        const next = [...allRPwDPages];
                        next[pageIdx] = { ...next[pageIdx], ...updates };
                        updateRPwDPages(next);
                      };

                      return (
                        <div
                          key={rpwdPage.id || pageIdx}
                          className="border-2 border-slate-200 rounded-xl bg-white shadow-xs overflow-hidden"
                        >
                          {/* Slide Page Header Bar */}
                          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-1 bg-[#43637d] text-white font-black text-xs rounded">
                                RPwD Page {pageIdx + 1}
                              </span>
                              <div className="flex items-center gap-1 text-xs font-bold text-slate-600">
                                <span>Ref Slide:</span>
                                <input
                                  type="number"
                                  value={rpwdPage.slideNumber || 58 + pageIdx}
                                  onChange={(e) =>
                                    updateThisPage({ slideNumber: Number(e.target.value) || 58 + pageIdx })
                                  }
                                  className="w-14 px-1.5 py-0.5 border border-slate-300 rounded text-center text-xs font-extrabold text-[#43637d] bg-white"
                                />
                              </div>
                              <span className="text-xs font-extrabold text-[#43637d] uppercase truncate max-w-md">
                                {(rpwdPage.sections || []).map((s) => s.title).join(' • ') || 'Untitled Page'}
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => addSectionToPage(pageIdx)}
                                className="px-2.5 py-1 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" /> Add Section
                              </button>
                              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={rpwdPage.enabled !== false}
                                  onChange={(e) =>
                                    updateThisPage({ enabled: e.target.checked })
                                  }
                                  className="rounded border-slate-300 text-[#43637d]"
                                />
                                <span>Include Page</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete RPwD Page ${pageIdx + 1}?`)) {
                                    deleteRPwDPage(pageIdx);
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                                title="Delete Entire RPwD Page"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Sections inside this Page */}
                          <div className="p-4 space-y-6">
                            {(rpwdPage.sections || []).length === 0 && (
                              <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-lg space-y-3">
                                <p className="text-xs text-slate-600 font-medium">
                                  This page currently has no accessibility sections or tables.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => addSectionToPage(pageIdx)}
                                  className="px-3.5 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" /> Add First Section / Table
                                </button>
                              </div>
                            )}

                            {(rpwdPage.sections || []).map((sec, secIdx) => {
                              const isFourCol = sec.columnsMode === '4col';

                              const updateSection = (
                                secUpdates: Partial<RPwDCheckSection>
                              ) => {
                                const nextSections = [...(rpwdPage.sections || [])];
                                nextSections[secIdx] = {
                                  ...nextSections[secIdx],
                                  ...secUpdates,
                                };
                                updateThisPage({ sections: nextSections });
                              };

                              const updateItem = (
                                itemIdx: number,
                                itemUpdates: Partial<RPwDCheckItem>
                              ) => {
                                const nextItems = [...(sec.items || [])];
                                nextItems[itemIdx] = {
                                  ...nextItems[itemIdx],
                                  ...itemUpdates,
                                };
                                updateSection({ items: nextItems });
                              };

                              return (
                                <div
                                  key={sec.id || secIdx}
                                  className="border border-slate-300 rounded-lg overflow-hidden"
                                >
                                  {/* Section Header & Bulk Actions */}
                                  <div className="bg-[#43637d] text-white px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[#C8962E]">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <input
                                        type="text"
                                        value={sec.title}
                                        onChange={(e) =>
                                          updateSection({ title: e.target.value })
                                        }
                                        placeholder="SECTION TITLE..."
                                        className="bg-white/15 hover:bg-white/20 focus:bg-white focus:text-[#43637d] text-white font-extrabold uppercase text-xs sm:text-sm px-2.5 py-1 rounded border border-white/30 outline-none"
                                      />
                                      <span className="text-xs text-amber-200 font-semibold">
                                        ({(sec.items || []).length} Questions)
                                      </span>
                                      <select
                                        value={sec.columnsMode || '6col'}
                                        onChange={(e) =>
                                          updateSection({ columnsMode: e.target.value as '4col' | '6col' })
                                        }
                                        className="bg-white/15 text-white font-bold text-[11px] px-2 py-0.5 rounded border border-white/30 outline-none cursor-pointer"
                                      >
                                        <option value="6col" className="text-slate-900">6-Column (YES / NO / N.A. / Remarks)</option>
                                        <option value="4col" className="text-slate-900">4-Column (YES / NO only)</option>
                                      </select>
                                    </div>

                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSection({
                                            items: (sec.items || []).map((it) => ({
                                              ...it,
                                              status: 'YES',
                                            })),
                                          })
                                        }
                                        className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1"
                                        title="Mark all questions in this section as YES"
                                      >
                                        <span>✓ All YES</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSection({
                                            items: (sec.items || []).map((it) => ({
                                              ...it,
                                              status: 'NO',
                                            })),
                                          })
                                        }
                                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1"
                                        title="Mark all questions in this section as NO"
                                      >
                                        <span>✕ All NO</span>
                                      </button>
                                      {!isFourCol && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateSection({
                                              items: (sec.items || []).map((it) => ({
                                                ...it,
                                                status: 'NA',
                                              })),
                                            })
                                          }
                                          className="px-2 py-1 bg-slate-600 hover:bg-slate-500 text-white font-bold text-[10px] rounded cursor-pointer"
                                          title="Mark all questions in this section as Not Applicable"
                                        >
                                          All N.A.
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateSection({
                                            items: (sec.items || []).map((it) => ({
                                              ...it,
                                              status: 'NONE',
                                            })),
                                          })
                                        }
                                        className="px-2 py-1 bg-slate-700/80 hover:bg-slate-700 text-slate-200 font-bold text-[10px] rounded cursor-pointer"
                                        title="Clear all responses in this section"
                                      >
                                        Clear
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => addRowToSection(pageIdx, secIdx)}
                                        className="px-2.5 py-1 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-[10px] rounded flex items-center gap-1 cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" /> Add Question Row
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (confirm(`Delete section "${sec.title}"?`)) {
                                            deleteSectionFromPage(pageIdx, secIdx);
                                          }
                                        }}
                                        className="p-1 bg-red-600/70 hover:bg-red-600 text-white rounded cursor-pointer"
                                        title="Delete Section"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Questionnaire Table */}
                                  <div className="overflow-x-auto">
                                    <table className="w-full border-collapse text-sm">
                                      <thead>
                                        <tr className="bg-[#43637d]/15 text-[#43637d] border-b border-[#43637d]/30 font-extrabold text-[12px]">
                                          <th className="w-12 py-2.5 px-2 text-center border-r border-slate-300">
                                            S. No.
                                          </th>
                                          <th className="py-2.5 px-3 text-left border-r border-slate-300">
                                            Questionnaire (Standard RPwD Check)
                                          </th>
                                          <th className="w-24 py-2.5 px-2 text-center border-r border-slate-300">
                                            YES
                                          </th>
                                          <th className="w-24 py-2.5 px-2 text-center border-r border-slate-300">
                                            NO (✕)
                                          </th>
                                          {!isFourCol && (
                                            <>
                                              <th className="w-28 py-2.5 px-2 text-center border-r border-slate-300">
                                                Not Applicable
                                              </th>
                                              <th className="w-56 py-2.5 px-2.5 text-left border-r border-slate-300">
                                                Remarks
                                              </th>
                                            </>
                                          )}
                                          <th className="w-10 py-2.5 px-1 text-center">Del</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-200">
                                        {(sec.items || []).length === 0 && (
                                          <tr>
                                            <td colSpan={isFourCol ? 5 : 7} className="py-6 px-4 text-center text-xs text-slate-500 bg-slate-50">
                                              No questions in this section yet. Click <strong className="text-[#43637d]">"+ Add Question Row"</strong> to add your first question.
                                            </td>
                                          </tr>
                                        )}
                                        {(sec.items || []).map((item, itemIdx) => {
                                          const isOdd = itemIdx % 2 === 0;
                                          return (
                                            <tr
                                              key={item.id || itemIdx}
                                              className={
                                                isOdd ? 'bg-[#cad5df]/55' : 'bg-[#e4eaf0]/70'
                                              }
                                            >
                                              <td className="py-2.5 px-2 text-center font-bold text-[#43637d] border-r border-slate-300 text-[13px]">
                                                {item.slNo ?? itemIdx + 1}
                                              </td>
                                              <td className="py-2 px-3 border-r border-slate-300">
                                                <input
                                                  type="text"
                                                  value={item.question}
                                                  onChange={(e) =>
                                                    updateItem(itemIdx, {
                                                      question: e.target.value,
                                                    })
                                                  }
                                                  className="w-full bg-transparent hover:bg-white focus:bg-white px-2 py-1.5 rounded border border-transparent focus:border-slate-300 font-semibold text-slate-900 text-[13px]"
                                                />
                                              </td>

                                              {/* Manual YES Button */}
                                              <td className="py-2 px-2 text-center border-r border-slate-300">
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    updateItem(itemIdx, {
                                                      status:
                                                        item.status === 'YES'
                                                          ? 'NONE'
                                                          : 'YES',
                                                    })
                                                  }
                                                  className={`w-full py-1.5 px-2 rounded-md font-bold text-[12px] sm:text-[13px] transition-all cursor-pointer border flex items-center justify-center gap-1 ${
                                                    item.status === 'YES'
                                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-xs'
                                                      : 'bg-white hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border-slate-300'
                                                  }`}
                                                  title="Toggle YES (Compliant)"
                                                >
                                                  <span className={item.status === 'YES' ? 'text-white' : 'text-emerald-600 font-black'}>✓</span>
                                                  <span>YES</span>
                                                </button>
                                              </td>

                                              {/* Manual NO Cross Button */}
                                              <td className="py-2 px-2 text-center border-r border-slate-300">
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    updateItem(itemIdx, {
                                                      status:
                                                        item.status === 'NO'
                                                          ? 'NONE'
                                                          : 'NO',
                                                    })
                                                  }
                                                  className={`w-full py-1.5 px-2 rounded-md font-bold text-[12px] sm:text-[13px] transition-all cursor-pointer border flex items-center justify-center gap-1 ${
                                                    item.status === 'NO'
                                                      ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-700 shadow-xs'
                                                      : 'bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border-slate-300'
                                                  }`}
                                                  title="Toggle NO (Deficient)"
                                                >
                                                  <span className={item.status === 'NO' ? 'text-white' : 'text-rose-600 font-black'}>✕</span>
                                                  <span>NO</span>
                                                </button>
                                              </td>

                                              {!isFourCol && (
                                                <>
                                                  {/* Manual Not Applicable Button */}
                                                  <td className="py-2 px-2 text-center border-r border-slate-300">
                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        updateItem(itemIdx, {
                                                          status:
                                                            item.status === 'NA'
                                                              ? 'NONE'
                                                              : 'NA',
                                                        })
                                                      }
                                                      className={`w-full py-1.5 px-2 rounded-md font-bold text-[12px] transition-all cursor-pointer border flex items-center justify-center ${
                                                        item.status === 'NA'
                                                          ? 'bg-[#43637d] hover:bg-[#334e63] text-white border-[#334e63] shadow-xs'
                                                          : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-300'
                                                      }`}
                                                      title="Toggle Not Applicable (N.A.)"
                                                    >
                                                      <span>N.A.</span>
                                                    </button>
                                                  </td>

                                                  {/* Optional Remarks Input */}
                                                  <td className="py-2 px-2 border-r border-slate-300">
                                                    <input
                                                      type="text"
                                                      value={item.remarks || ''}
                                                      onChange={(e) =>
                                                        updateItem(itemIdx, {
                                                          remarks: e.target.value,
                                                        })
                                                      }
                                                      placeholder="Add site remarks / notes..."
                                                      className="w-full bg-white px-2 py-1.5 rounded border border-slate-300 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#43637d] focus:ring-1 focus:ring-[#43637d] outline-none"
                                                    />
                                                  </td>
                                                </>
                                              )}

                                              {/* Delete Row */}
                                              <td className="py-2 px-1 text-center">
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    const nextItems = (
                                                      sec.items || []
                                                    )
                                                      .filter((_, idx) => idx !== itemIdx)
                                                      .map((it, idx) => ({
                                                        ...it,
                                                        slNo: idx + 1,
                                                      }));
                                                    updateSection({ items: nextItems });
                                                  }}
                                                  className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                                                  title="Delete Question Row"
                                                >
                                                  <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                              </td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>

                                  {/* Inline Add Row Button at bottom of table */}
                                  <div className="bg-slate-50 p-2 border-t border-slate-200 flex justify-center">
                                    <button
                                      type="button"
                                      onClick={() => addRowToSection(pageIdx, secIdx)}
                                      className="px-4 py-1.5 bg-white hover:bg-amber-50 text-[#43637d] hover:text-amber-800 border border-slate-300 hover:border-amber-400 font-extrabold text-xs rounded-md shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all"
                                    >
                                      <Plus className="w-3.5 h-3.5 text-[#C8962E]" />
                                      <span>Add Question Row to {sec.title || 'Section'}</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* STEP: Section 04 MEP Electrical, DG & ELV Systems */}
        {activeStep.id === 'mep_electrical' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <MEPElectricalManager
              data={report.mepElectricalSection || emptyMEPElectricalSection}
              onChange={(updated) =>
                onUpdateReport({ ...report, mepElectricalSection: updated })
              }
            />
          </div>
        )}

        {/* STEP: Section 04 Vertical Transportation (Lifts & Escalators — Slides 146 to 176) */}
        {activeStep.id === 'mep_vt' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <MEPVerticalTransportationManager
              data={report.verticalTransportation || emptyMepVerticalTransportationData}
              onChange={(updated) =>
                onUpdateReport({ ...report, verticalTransportation: updated })
              }
            />
          </div>
        )}

        {/* STEP: Standard Cost Assessment (Section 05) */}
        {activeStep.id === 'cost_assessment' && (
          <div className="space-y-6">
            {(() => {
              const rawCost: StandardCostAssessmentData =
                report.standardCostAssessment || emptyStandardCostAssessment;
              const computed = computeCostAssessmentTables(rawCost);

              const updateCostData = (patch: Partial<StandardCostAssessmentData>) => {
                onUpdateReport({
                  ...report,
                  standardCostAssessment: {
                    ...rawCost,
                    ...patch,
                  },
                });
              };

              const updateCivilRow = (
                idx: number,
                field: 'slNo' | 'particulars' | 'immediately' | 'goodToHave' | 'directTotal',
                rawVal: string
              ) => {
                const nextRows = (rawCost.civilRows || []).map((r, i) => {
                  if (i !== idx) return r;
                  if (field === 'slNo' || field === 'particulars') {
                    return { ...r, [field]: rawVal };
                  }
                  const cleaned = rawVal.trim().replace(/,/g, '');
                  const parsed = cleaned === '' ? null : Number(cleaned);
                  return {
                    ...r,
                    [field]: Number.isFinite(parsed as number) ? parsed : null,
                  };
                });
                updateCostData({ civilRows: nextRows });
              };

              const addCivilRow = () => {
                const current = rawCost.civilRows || [];
                const nextSl = String(current.length + 1);
                updateCostData({
                  civilRows: [
                    ...current,
                    {
                      id: `civil-${Date.now()}`,
                      slNo: nextSl,
                      particulars: 'New Particular',
                      immediately: 0,
                      goodToHave: 0,
                      directTotal: null,
                    },
                  ],
                });
              };

              const deleteCivilRow = (idx: number) => {
                const current = rawCost.civilRows || [];
                updateCostData({
                  civilRows: current.filter((_, i) => i !== idx),
                });
              };

              const updateMepRow = (
                idx: number,
                field: 'slNo' | 'particulars' | 'capex' | 'opex',
                rawVal: string
              ) => {
                const nextRows = (rawCost.mepRows || []).map((r, i) => {
                  if (i !== idx) return r;
                  if (field === 'slNo' || field === 'particulars') {
                    return { ...r, [field]: rawVal };
                  }
                  const cleaned = rawVal.trim().replace(/,/g, '');
                  const parsed = cleaned === '' ? 0 : Number(cleaned);
                  return {
                    ...r,
                    [field]: Number.isFinite(parsed) ? parsed : 0,
                  };
                });
                updateCostData({ mepRows: nextRows });
              };

              const addMepRow = () => {
                const current = rawCost.mepRows || [];
                const dataCount = current.filter((r) => !r.isHeaderRow).length;
                updateCostData({
                  mepRows: [
                    ...current,
                    {
                      id: `mep-${Date.now()}`,
                      slNo: `5.${dataCount + 1}`,
                      particulars: '-New MEP System',
                      capex: 0,
                      opex: 0,
                      isHeaderRow: false,
                    },
                  ],
                });
              };

              const deleteMepRow = (idx: number) => {
                const current = rawCost.mepRows || [];
                updateCostData({
                  mepRows: current.filter((_, i) => i !== idx),
                });
              };

              return (
                <>
                  {/* Top Header Card */}
                  <div className="bg-white rounded-2xl border-2 border-[#43637d] overflow-hidden shadow-sm">
                    <div className="bg-[#43637d] px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#C8962E]">
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-widest text-[#C8962E] block">
                          Section 05 • Cost Assessment
                        </span>
                        <h3 className="text-xl font-extrabold text-white tracking-tight">
                          Cost Assessment — Civil & MEP CAPEX / OPEX Tables (In Lakh INR)
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateReport({
                              ...report,
                              standardCostAssessment: {
                                ...defaultStandardCostAssessment,
                                civilRows: defaultStandardCostAssessment.civilRows.map((r) => ({
                                  ...r,
                                  immediately: 0,
                                  goodToHave: 0,
                                  directTotal: 0,
                                })),
                                mepRows: defaultStandardCostAssessment.mepRows.map((r) =>
                                  r.isHeaderRow ? r : { ...r, capex: 0, opex: 0 }
                                ),
                              },
                            })
                          }
                          className="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white border border-white/30 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Clear All Values to 0.00
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateReport({
                              ...report,
                              standardCostAssessment: JSON.parse(
                                JSON.stringify(defaultStandardCostAssessment)
                              ),
                            })
                          }
                          className="px-3 py-1.5 bg-[#C8962E] hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Reset Reference Defaults
                        </button>
                      </div>
                    </div>

                    <div className="p-6 space-y-8">
                      {/* TABLE 1: Civil / Approval / Architecture / Structure Table */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-[#43637d] uppercase tracking-wider">
                            Table 1 — Approval, Architecture & Structure (In Lakh INR)
                          </h4>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#43637d]">
                              <span>Contingency %:</span>
                              <input
                                type="number"
                                step="0.5"
                                value={rawCost.civilContingencyPercent ?? 5}
                                onChange={(e) =>
                                  updateCostData({
                                    civilContingencyPercent: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-16 px-2 py-1 border border-slate-300 rounded text-right font-extrabold text-[#43637d]"
                              />
                              <span>%</span>
                            </div>
                            <button
                              type="button"
                              onClick={addCivilRow}
                              className="px-3 py-1.5 bg-[#43637d] hover:bg-[#345066] text-white rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add Row
                            </button>
                          </div>
                        </div>

                        <div className="overflow-x-auto border border-slate-400 rounded-lg">
                          <table className="w-full border-collapse text-sm">
                            <thead>
                              <tr className="bg-[#43637d] text-white font-bold text-[13px]">
                                <th className="border border-slate-400 py-2.5 px-3 w-24 text-center">
                                  Sl. No.
                                </th>
                                <th className="border border-slate-400 py-2.5 px-4 text-left">
                                  Particulars
                                </th>
                                <th className="border border-slate-400 py-2.5 px-3 w-44 text-right">
                                  Immediately
                                </th>
                                <th className="border border-slate-400 py-2.5 px-3 w-48 text-right">
                                  Good to have/ upgradation
                                </th>
                                <th className="border border-slate-400 py-2.5 px-3 w-44 text-right">
                                  Total (In Lakh INR)
                                </th>
                                <th className="border border-slate-400 py-2.5 px-2 w-12 text-center">
                                  Del
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {computed.civilRows.length === 0 && (
                                <tr className="bg-slate-50">
                                  <td colSpan={6} className="py-6 px-4 text-center text-xs text-slate-500">
                                    No civil cost items entered. Click <strong className="text-[#43637d]">"+ Add Row"</strong> above to add cost items or click "Reset Reference Defaults" to load template.
                                  </td>
                                </tr>
                              )}
                              {computed.civilRows.map((row, idx) => (
                                <tr key={row.id} className="bg-white border-b border-slate-300">
                                  <td className="border-r border-slate-300 py-2 px-2 text-center">
                                    <input
                                      type="text"
                                      value={row.slNo}
                                      onChange={(e) =>
                                        updateCivilRow(idx, 'slNo', e.target.value)
                                      }
                                      className="w-full px-2 py-1 border border-transparent hover:border-slate-300 focus:border-[#43637d] rounded text-center font-bold text-[#43637d]"
                                    />
                                  </td>
                                  <td className="border-r border-slate-300 py-2 px-3">
                                    <input
                                      type="text"
                                      value={row.particulars}
                                      onChange={(e) =>
                                        updateCivilRow(idx, 'particulars', e.target.value)
                                      }
                                      className="w-full px-2 py-1 border border-transparent hover:border-slate-300 focus:border-[#43637d] rounded font-bold text-slate-900"
                                    />
                                  </td>
                                  {/* Immediately */}
                                  <td className="border-r border-slate-300 py-2 px-3">
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={
                                        row.immediately === null ||
                                        row.immediately === undefined
                                          ? ''
                                          : row.immediately
                                      }
                                      placeholder=""
                                      onChange={(e) =>
                                        updateCivilRow(idx, 'immediately', e.target.value)
                                      }
                                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-right font-semibold text-slate-900 focus:border-[#43637d]"
                                    />
                                  </td>
                                  {/* Good to have/ upgradation */}
                                  <td className="border-r border-slate-300 py-2 px-3">
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={
                                        row.goodToHave === null ||
                                        row.goodToHave === undefined
                                          ? ''
                                          : row.goodToHave
                                      }
                                      placeholder=""
                                      onChange={(e) =>
                                        updateCivilRow(idx, 'goodToHave', e.target.value)
                                      }
                                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-right font-semibold text-slate-900 focus:border-[#43637d]"
                                    />
                                  </td>
                                  {/* Total (In Lakh INR) */}
                                  <td className="border-r border-slate-300 py-2 px-3 text-right font-extrabold text-[#43637d] bg-slate-50">
                                    {(!row.immediately || row.immediately === 0) &&
                                    (!row.goodToHave || row.goodToHave === 0) ? (
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={
                                          row.directTotal === null ||
                                          row.directTotal === undefined
                                            ? ''
                                            : row.directTotal
                                        }
                                        placeholder=""
                                        onChange={(e) =>
                                          updateCivilRow(idx, 'directTotal', e.target.value)
                                        }
                                        className="w-full px-2.5 py-1.5 border border-[#43637d]/40 bg-white rounded text-right font-extrabold text-[#43637d]"
                                      />
                                    ) : (
                                      <span className="px-2">
                                        {formatLakhINR(row.rowTotal)}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2 px-2 text-center">
                                    <button
                                      type="button"
                                      onClick={() => deleteCivilRow(idx)}
                                      className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                                      title="Delete Row"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}

                              {/* Row 4: Contingency @ 5% */}
                              <tr className="bg-slate-50/80 border-b border-slate-300">
                                <td className="border-r border-slate-300 py-2.5 px-3 text-center font-bold text-[#43637d]">
                                  {computed.civilContingency.slNo}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 font-bold text-slate-800">
                                  {computed.civilContingency.particulars}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 text-right font-semibold text-slate-800">
                                  {formatLakhINR(computed.civilContingency.immediately)}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 text-right font-semibold text-slate-800">
                                  {formatLakhINR(computed.civilContingency.goodToHave)}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 text-right font-extrabold text-[#43637d]">
                                  {formatLakhINR(computed.civilContingency.rowTotal)}
                                </td>
                                <td></td>
                              </tr>

                              {/* Total Cost Footer */}
                              <tr className="bg-[#b7d9ef] font-black text-slate-950 text-[14px]">
                                <td
                                  colSpan={2}
                                  className="border-r border-slate-400 py-3 px-4 text-center"
                                >
                                  Total Cost
                                </td>
                                <td className="border-r border-slate-400 py-3 px-4 text-right">
                                  {formatLakhINR(computed.civilTotals.immediately)}
                                </td>
                                <td className="border-r border-slate-400 py-3 px-4 text-right">
                                  {formatLakhINR(computed.civilTotals.goodToHave)}
                                </td>
                                <td className="border-r border-slate-400 py-3 px-4 text-right text-[#1e3a8a]">
                                  {formatLakhINR(computed.civilTotals.grandTotal)}
                                </td>
                                <td></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* TABLE 2: MEP Services (Building & External Area) CAPEX / OPEX Table */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-[#43637d] uppercase tracking-wider">
                            Table 2 — MEP Services (Building & External Area) CAPEX & OPEX (In Lakh INR)
                          </h4>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#43637d]">
                              <span>MEP Contingency %:</span>
                              <input
                                type="number"
                                step="0.5"
                                value={rawCost.mepContingencyPercent ?? 5}
                                onChange={(e) =>
                                  updateCostData({
                                    mepContingencyPercent: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-16 px-2 py-1 border border-slate-300 rounded text-right font-extrabold text-[#43637d]"
                              />
                              <span>%</span>
                            </div>
                            <button
                              type="button"
                              onClick={addMepRow}
                              className="px-3 py-1.5 bg-[#43637d] hover:bg-[#345066] text-white rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add Row
                            </button>
                          </div>
                        </div>

                        <div className="overflow-x-auto border border-slate-400 rounded-lg">
                          <table className="w-full border-collapse text-sm">
                            <thead>
                              <tr className="bg-[#43637d] text-white font-bold text-[13px]">
                                <th className="border border-slate-400 py-2.5 px-3 w-24 text-center">
                                  Sl. No.
                                </th>
                                <th className="border border-slate-400 py-2.5 px-4 text-left">
                                  Particulars
                                </th>
                                <th className="border border-slate-400 py-2.5 px-3 w-44 text-right">
                                  Budget Provisioning CAPEX
                                </th>
                                <th className="border border-slate-400 py-2.5 px-3 w-48 text-right">
                                  Budget Provisioning OPEX
                                </th>
                                <th className="border border-slate-400 py-2.5 px-3 w-44 text-right">
                                  Total (In Lakh INR)
                                </th>
                                <th className="border border-slate-400 py-2.5 px-2 w-12 text-center">
                                  Del
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {computed.mepRows.length === 0 && (
                                <tr className="bg-slate-50">
                                  <td colSpan={6} className="py-6 px-4 text-center text-xs text-slate-500">
                                    No MEP cost items entered. Click <strong className="text-[#43637d]">"+ Add Row"</strong> above to add cost items or click "Reset Reference Defaults" to load template.
                                  </td>
                                </tr>
                              )}
                              {computed.mepRows.map((row, idx) => {
                                if (row.isHeaderRow) {
                                  return (
                                    <tr
                                      key={row.id}
                                      className="bg-slate-100 border-b border-slate-300"
                                    >
                                      <td className="border-r border-slate-300 py-2 px-2 text-center">
                                        <input
                                          type="text"
                                          value={row.slNo}
                                          onChange={(e) =>
                                            updateMepRow(idx, 'slNo', e.target.value)
                                          }
                                          className="w-full px-2 py-1 border border-transparent hover:border-slate-300 focus:border-[#43637d] rounded text-center font-bold text-[#43637d]"
                                        />
                                      </td>
                                      <td
                                        colSpan={5}
                                        className="py-2 px-3 font-extrabold text-[#43637d]"
                                      >
                                        <input
                                          type="text"
                                          value={row.particulars}
                                          onChange={(e) =>
                                            updateMepRow(idx, 'particulars', e.target.value)
                                          }
                                          className="w-full px-2 py-1 border border-transparent hover:border-slate-300 focus:border-[#43637d] rounded font-extrabold text-[#43637d]"
                                        />
                                      </td>
                                    </tr>
                                  );
                                }

                                return (
                                  <tr
                                    key={row.id}
                                    className="bg-white border-b border-slate-300"
                                  >
                                    <td className="border-r border-slate-300 py-2 px-2 text-center">
                                      <input
                                        type="text"
                                        value={row.slNo}
                                        onChange={(e) =>
                                          updateMepRow(idx, 'slNo', e.target.value)
                                        }
                                        className="w-full px-2 py-1 border border-transparent hover:border-slate-300 focus:border-[#43637d] rounded text-center font-bold text-[#43637d]"
                                      />
                                    </td>
                                    <td className="border-r border-slate-300 py-2 px-3">
                                      <input
                                        type="text"
                                        value={row.particulars}
                                        onChange={(e) =>
                                          updateMepRow(idx, 'particulars', e.target.value)
                                        }
                                        className="w-full px-2 py-1 border border-transparent hover:border-slate-300 focus:border-[#43637d] rounded font-bold text-slate-900"
                                      />
                                    </td>
                                    {/* Budget Provisioning CAPEX */}
                                    <td className="border-r border-slate-300 py-2 px-3">
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={row.capex ?? ''}
                                        onChange={(e) =>
                                          updateMepRow(idx, 'capex', e.target.value)
                                        }
                                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-right font-semibold text-slate-900 focus:border-[#43637d]"
                                      />
                                    </td>
                                    {/* Budget Provisioning OPEX */}
                                    <td className="border-r border-slate-300 py-2 px-3">
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={row.opex ?? ''}
                                        onChange={(e) =>
                                          updateMepRow(idx, 'opex', e.target.value)
                                        }
                                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-right font-semibold text-slate-900 focus:border-[#43637d]"
                                      />
                                    </td>
                                    {/* Auto-Calculated Row Total */}
                                    <td className="border-r border-slate-300 py-2.5 px-4 text-right font-extrabold text-[#43637d] bg-slate-50">
                                      {formatLakhINR(row.rowTotal)}
                                    </td>
                                    <td className="py-2 px-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => deleteMepRow(idx)}
                                        className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                                        title="Delete Row"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}

                              {/* Row 6: Contingency @ 5% */}
                              <tr className="bg-slate-50/80 border-b border-slate-300">
                                <td className="border-r border-slate-300 py-2.5 px-3 text-center font-bold text-[#43637d]">
                                  {computed.mepContingency.slNo}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 font-bold text-slate-800">
                                  {computed.mepContingency.particulars}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 text-right font-semibold text-slate-800">
                                  {formatLakhINR(computed.mepContingency.capex)}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 text-right font-semibold text-slate-800">
                                  {formatLakhINR(computed.mepContingency.opex)}
                                </td>
                                <td className="border-r border-slate-300 py-2.5 px-4 text-right font-extrabold text-[#43637d]">
                                  {formatLakhINR(computed.mepContingency.rowTotal)}
                                </td>
                                <td></td>
                              </tr>

                              {/* Total Cost Footer */}
                              <tr className="bg-[#b7d9ef] font-black text-slate-950 text-[14px]">
                                <td
                                  colSpan={2}
                                  className="border-r border-slate-400 py-3 px-4 text-center"
                                >
                                  Total Cost
                                </td>
                                <td className="border-r border-slate-400 py-3 px-4 text-right">
                                  {formatLakhINR(computed.mepTotals.capex)}
                                </td>
                                <td className="border-r border-slate-400 py-3 px-4 text-right">
                                  {formatLakhINR(computed.mepTotals.opex)}
                                </td>
                                <td className="border-r border-slate-400 py-3 px-4 text-right text-[#1e3a8a]">
                                  {formatLakhINR(computed.mepTotals.grandTotal)}
                                </td>
                                <td></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Note Preview */}
                      <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs text-slate-800">
                        <div className="font-extrabold text-[#43637d] mb-1">
                          Note:
                        </div>
                        <ul className="list-disc pl-5 space-y-1">
                          {STANDARD_COST_ASSESSMENT_NOTES.map((n, i) => (
                            <li key={i}>{n}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      {/* Bottom Nav Bar */}
      <div className="flex items-center justify-between bg-white text-slate-800 p-4 rounded-2xl border border-slate-200/90 shadow-xs">
        <button
          onClick={() => {
            if (currentStepIndex > 0) {
              setActiveStepId(dynamicSteps[currentStepIndex - 1].id);
            }
          }}
          disabled={currentStepIndex === 0}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-30 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Step</span>
        </button>

        <span className="text-xs font-semibold text-slate-500">
          Step {currentStepIndex + 1} of {dynamicSteps.length} — <strong className="text-slate-800">{activeStep.title}</strong>
        </span>

        {currentStepIndex < dynamicSteps.length - 1 ? (
          <button
            onClick={() => {
              if (currentStepIndex < dynamicSteps.length - 1) {
                setActiveStepId(dynamicSteps[currentStepIndex + 1].id);
              }
            }}
            className="px-5 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <span>Next: {dynamicSteps[currentStepIndex + 1]?.title}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onOpenReportStudio}
            className="px-5 py-2 bg-[#1B2A4A] hover:bg-[#24375d] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 text-[#C8962E]" />
            <span>Open Slide Studio</span>
          </button>
        )}
      </div>
    </div>
  );
};
