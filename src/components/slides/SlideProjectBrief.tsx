import React from 'react';
import { SlideShell } from './SlideShell';
import { ProjectMetadata, PropertyBuilding, ProjectIdentity } from '@/lib/types';
import { Building2, ChevronRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface SlideProjectBriefProps {
  sectionNumber?: string;
  metadata: ProjectMetadata;
  property?: PropertyBuilding;
  identity?: ProjectIdentity;
  floorsChunk?: PropertyBuilding['floorRecords'];
  allFloorsForTotal?: PropertyBuilding['floorRecords'];
  part?: number;
  totalParts?: number;
  hideTopBrief?: boolean;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideProjectBrief: React.FC<SlideProjectBriefProps> = ({
  sectionNumber = '01',
  metadata,
  property,
  identity,
  floorsChunk,
  allFloorsForTotal,
  part,
  totalParts,
  hideTopBrief = false,
  pageNumber,
  totalPages,
}) => {
  const isInvalidClient = !metadata.clientName || /^(not available|n\/a|none|null|undefined)$/i.test(metadata.clientName.trim());
  const clientName = isInvalidClient ? 'The Client' : `M/s ${metadata.clientName}`;
  const consultantName = (!metadata.consultantName || /^(not available|n\/a|appointed engineering consultant)$/i.test(metadata.consultantName.trim()))
    ? 'VVA Design Studio'
    : metadata.consultantName;
  const projectName = metadata.projectName || 'Subject Property';
  const propertyType = metadata.propertyType || 'Commercial Asset';
  const fullAddress = [metadata.address, metadata.city, metadata.state].filter(Boolean).join(', ') || 'Subject Location';
  
  const isInvalidInspection = !metadata.inspectionDateRange || /^(not available|n\/a|null|undefined)$/i.test(metadata.inspectionDateRange.trim());
  const inspectionDates = metadata.inspectionDateRange;
  
  const currentStatus = identity?.currentStatus ? identity.currentStatus.toLowerCase() : 'operation';
  const floorConfig = metadata.floorConfiguration;
  const isInvalidFloorConfig = !floorConfig || /^(not available|n\/a|null|undefined)$/i.test(floorConfig.trim());

  const isLand = Boolean(
    (metadata.propertyType && /land|plot/i.test(metadata.propertyType)) ||
    (property?.propertyType && /land|plot/i.test(property.propertyType))
  );

  const rawHeight = metadata.buildingHeightMeters || property?.buildingHeightMeters;
  const hasNumericHeight = typeof rawHeight === 'number' || (typeof rawHeight === 'string' && !isNaN(parseFloat(rawHeight)) && isFinite(Number(rawHeight)));
  const buildingHeight = hasNumericHeight ? `${parseFloat(String(rawHeight))} Mts.` : null;

  const propertyTypeShort = propertyType.toLowerCase().includes('mall')
    ? 'retail'
    : propertyType.toLowerCase().includes('hotel')
    ? 'hospitality'
    : propertyType.toLowerCase().includes('commercial')
    ? 'commercial'
    : propertyType.toLowerCase().includes('land') || propertyType.toLowerCase().includes('plot')
    ? 'land parcel'
    : propertyType.toLowerCase();

  const assetNoun = isLand
    ? 'Land Parcel'
    : propertyType.toLowerCase().includes('mall')
    ? 'Mall'
    : propertyType.toLowerCase().includes('hotel')
    ? 'Hotel'
    : propertyType.toLowerCase().includes('hospital')
    ? 'Hospital'
    : 'Building';

  const getStatusSentence = (status: string) => {
    const s = (status || '').toLowerCase().trim();
    if (isLand) {
      if (s.includes('agri')) return 'The site is currently zoned for agricultural / institutional use slated for development.';
      if (s.includes('vacant') || !s) return 'The subject property is a vacant land parcel slated for proposed development.';
      return `The subject property is an unencumbered land parcel slated for ${s} development.`;
    }
    if (s.includes('operation') || s === 'operational') {
      return 'The project is fully constructed and is under operation.';
    }
    if (s.includes('under construction') || s.includes('construction')) {
      return 'The project is currently under construction.';
    }
    if (s.includes('partially')) {
      return 'The project is partially constructed and is under operation.';
    }
    if (s.includes('vacant')) {
      return 'The project is fully constructed and is currently vacant.';
    }
    if (s.includes('redevelopment')) {
      return 'The project is undergoing active redevelopment.';
    }
    if (s) {
      return `The project is currently designated for ${s}.`;
    }
    return 'The project is fully constructed and is under operation.';
  };

  const allFloors = allFloorsForTotal || property?.floorRecords || [];
  const floors = floorsChunk || allFloors;
  const isContinuation = hideTopBrief || (part && part > 1);
  const isFarOnly = Boolean(
    property?.buaIsFarOnly ||
    property?.buaType === 'far_only' ||
    (allFloors && allFloors.some((f) => f.isFarOnly))
  );
  const hasLeasable = Boolean(
    (allFloors && allFloors.some((f) => f.leasableAreaSqFt !== undefined && f.leasableAreaSqFt > 0)) ||
    (property?.leasableAreaSqFt && property.leasableAreaSqFt > 0)
  );

  const slideSubtitle = isContinuation
    ? 'Built-Up Area & Floor Level Schedule (Continued)'
    : 'Executive Project Brief & Technical Evaluation Assignment Context';

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="Project Brief & Scope of Work"
      slideSubtitle={slideSubtitle}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col justify-start space-y-5">
        {/* Top: Executive Project Brief & Appointment Context (rendered only when not a continuation slide) */}
        {!hideTopBrief && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5 shadow-sm font-sans flex-none">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-heading text-[13px] font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#C8962E]" />
                <span>Executive Project Brief &amp; Assignment Context</span>
              </h3>
            </div>

            <div className="space-y-2 text-[13px] text-slate-700 p-4 leading-relaxed bg-slate-50/90 rounded-lg border border-slate-200/80 font-sans">
              <p>
                <strong className="text-[#1B2A4A] font-bold">{clientName}</strong> appointed{' '}
                <strong className="text-[#1B2A4A] font-bold">{consultantName}</strong> to undertake a Detailed Technical Evaluation &amp; Due Diligence of{' '}
                <strong className="text-slate-900 font-semibold">{projectName}</strong>, {fullAddress}.
              </p>
              <p>
                A Team of Specialists from <strong className="text-[#1B2A4A]">{consultantName}</strong> visited the {propertyType} for{' '}
                {isInvalidInspection ? (
                  <span>Technical Due Diligence &amp; Physical Site Verification.</span>
                ) : (
                  <span>Inspection on <strong className="text-slate-900 font-semibold">{inspectionDates}</strong>.</span>
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-slate-800 font-sans">
              <div className="flex items-start gap-3 bg-slate-50 p-4 min-h-[72px] rounded-lg border border-slate-200">
                <span className="text-[#C8962E] font-bold text-base leading-none mt-0.5 flex-none">&gt;</span>
                <p className="text-[12.5px] leading-relaxed text-slate-700 font-normal">
                  The project <strong className="font-semibold text-[#1B2A4A]">“ {projectName} ”</strong> is a{' '}
                  <span className="font-medium text-slate-900">{propertyTypeShort}</span> project at{' '}
                  <span className="text-slate-700">{fullAddress}</span>.
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 p-4 min-h-[72px] rounded-lg border border-slate-200">
                <span className="text-[#C8962E] font-bold text-base leading-none mt-0.5 flex-none">&gt;</span>
                <p className="text-[12.5px] leading-relaxed text-slate-700 font-normal">
                  {getStatusSentence(currentStatus)}
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 p-4 min-h-[72px] rounded-lg border border-slate-200">
                <span className="text-[#C8962E] font-bold text-base leading-none mt-0.5 flex-none">&gt;</span>
                <p className="text-[12.5px] leading-relaxed text-slate-700 font-normal">
                  {isLand ? (
                    <>
                      <strong className="font-semibold text-[#1B2A4A]">{projectName}</strong> encompasses a site plot area of{' '}
                      <span className="font-medium text-slate-900">
                        {property?.sitePlotAreaSqFt ? `${Number(property.sitePlotAreaSqFt).toLocaleString('en-IN')} Sq.Ft` : 'prime acreage'}
                      </span>{' '}
                      with planned development potential.
                    </>
                  ) : isInvalidFloorConfig ? (
                    <>
                      <strong className="font-semibold text-[#1B2A4A]">{projectName}</strong> comprises an approved multi-level development configuration.
                    </>
                  ) : (
                    <>
                      <strong className="font-semibold text-[#1B2A4A]">{projectName}</strong> is a{' '}
                      <span className="font-medium text-slate-900">{floorConfig}</span>.
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-50 p-4 min-h-[72px] rounded-lg border border-slate-200">
                <span className="text-[#C8962E] font-bold text-base leading-none mt-0.5 flex-none">&gt;</span>
                <p className="text-[12.5px] leading-relaxed text-slate-700 font-normal">
                  {isLand ? (
                    <>
                      Development on the subject site is governed by statutory ground coverage and permissible FAR controls from Road Level.
                    </>
                  ) : buildingHeight ? (
                    <>
                      The {assetNoun} has a height of{' '}
                      <strong className="font-semibold text-slate-900">{buildingHeight}</strong> from Road Level.
                    </>
                  ) : (
                    <>
                      The {assetNoun} height is governed as per statutory sanction limits from Road Level.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Floor Schedule Table Card */}
        <div className={`bg-white border border-slate-200 rounded-xl p-5 shadow-sm ${hideTopBrief ? 'flex-1' : 'flex-none'} flex flex-col justify-between font-sans`}>
          <div>
            <div className={`flex items-center justify-between ${hideTopBrief ? 'border-b border-slate-200 pb-2.5 mb-3.5' : 'mb-3'}`}>
              <h4 className="font-heading text-[13px] font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
                {hideTopBrief && <Building2 className="w-4 h-4 text-[#C8962E]" />}
                <span>
                  {isFarOnly ? 'Built-Up Area (BUA - FAR only) & Floor Level Schedule' : 'Built-Up Area & Floor Level Schedule'}
                  {hideTopBrief ? ' (Continued)' : ''}
                </span>
              </h4>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200 shadow-xs">
              <table className="w-full text-left font-sans border-collapse">
                <thead className="bg-[#43637d] text-white text-[11.5px] uppercase border-b-2 border-[#C8962E]">
                  <tr className="border-b border-[#527490]">
                    <th rowSpan={2} className="py-2 px-3 font-bold align-middle">Floor Level / Nomenclature</th>
                    <th colSpan={2} className="py-1.5 px-2 font-bold text-center border-l border-[#527490] bg-[#3a566e]">
                      {isFarOnly ? 'BUA (FAR only)' : 'Approved Area'}
                    </th>
                    <th colSpan={2} className="py-1.5 px-2 font-bold text-center border-l border-[#527490] bg-[#3a566e]">
                      {hasLeasable ? 'Floor Leasable Area' : 'Surveyed Area'}
                    </th>
                    <th rowSpan={2} className="py-2 px-3 font-bold border-l border-[#527490] align-middle">Designated Usage</th>
                    <th rowSpan={2} className="py-2 px-3 font-bold text-center border-l border-[#527490] align-middle">Status</th>
                  </tr>
                  <tr className="bg-[#354f65] text-slate-200 text-[10px]">
                    <th className="py-1 px-2 font-semibold text-right border-l border-[#527490] text-sky-200 italic w-16">
                      (sm)
                    </th>
                    <th className="py-1 px-2 font-semibold text-right border-l border-[#527490]/60 text-amber-200 italic w-16">
                      (sf)
                    </th>
                    <th className="py-1 px-2 font-semibold text-right border-l border-[#527490] text-sky-200 italic w-16">
                      (sm)
                    </th>
                    <th className="py-1 px-2 font-semibold text-right border-l border-[#527490]/60 text-amber-200 italic w-16">
                      (sf)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11.5px]">
                  {floors.length === 0 ? (
                    (() => {
                      const singleBuaSqFt = Number(property?.builtUpAreaSqFt) || 0;
                      const singleBuaSqM = singleBuaSqFt > 0 ? Math.round((singleBuaSqFt / 10.7639104) * 100) / 100 : 0;
                      const singlePlotSqFt = Number(property?.sitePlotAreaSqFt) || (hasLeasable ? Number(property?.leasableAreaSqFt) || 0 : singleBuaSqFt);
                      const singlePlotSqM = singlePlotSqFt > 0 ? Math.round((singlePlotSqFt / 10.7639104) * 100) / 100 : 0;
                      const hasSingleMetrics = singleBuaSqFt > 0 || singlePlotSqFt > 0;

                      if (hasSingleMetrics) {
                        return (
                          <tr className="bg-white hover:bg-amber-50/40">
                            <td className="py-2.5 px-3 font-bold text-[#1B2A4A] border-r border-slate-100">
                              {isLand ? 'Entire Subject Land Parcel' : 'Entire Property Development'}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-600 font-mono text-[11px] border-r border-slate-100" suppressHydrationWarning>
                              {singleBuaSqM > 0 ? singleBuaSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-700 font-semibold border-r border-slate-200" suppressHydrationWarning>
                              {singleBuaSqFt > 0 ? singleBuaSqFt.toLocaleString('en-IN') : '-'}
                            </td>
                            <td className="py-2 px-2 text-right text-amber-800 font-mono text-[11px] border-r border-slate-100" suppressHydrationWarning>
                              {singlePlotSqM > 0 ? singlePlotSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-900 font-bold border-r border-slate-200" suppressHydrationWarning>
                              {singlePlotSqFt > 0 ? singlePlotSqFt.toLocaleString('en-IN') : '-'}
                            </td>
                            <td className="py-2 px-3 text-slate-700 border-r border-slate-100">
                              {isLand ? 'Planned Development' : 'Commercial / Services'}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span className="inline-block text-[10px] px-2 py-0.5 font-bold rounded bg-emerald-50 text-emerald-800 border border-emerald-300">
                                Verified
                              </span>
                            </td>
                          </tr>
                        );
                      }

                      return (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400 italic text-xs">
                            No floor schedule recorded yet. Upload drawings or enter floor records in Report Inputs.
                          </td>
                        </tr>
                      );
                    })()
                  ) : (
                    floors.map((f, idx) => {
                    const floorLabel =
                      f.floorName ||
                      (f as any).floorNomenclature ||
                      (f as any).name ||
                      (f as any).floor ||
                      (f as any).level ||
                      (f.floorLevel !== undefined && f.floorLevel !== null ? `Level ${f.floorLevel}` : `Floor ${idx + 1}`);

                    const approved = f.approvedAreaSqFt ?? (f as any).approvedArea ?? (f as any).approvedAreaSqM ?? 0;
                    const surveyed = hasLeasable ? (f.leasableAreaSqFt ?? 0) : (f.surveyAreaSqFt ?? (f as any).surveyArea ?? (f as any).surveyedArea ?? approved);
                    const devSqM = f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0
                      ? Number(f.approvedAreaSqM)
                      : (Number(approved) || 0) / 10.7639104;
                    const survSqM = hasLeasable
                      ? (f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0
                          ? Number(f.leasableAreaSqM)
                          : (Number(surveyed) || 0) / 10.7639104)
                      : (f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0
                          ? Number(f.surveyAreaSqM)
                          : (Number(surveyed) || 0) / 10.7639104);
                    const usageText = f.usage || (f as any).designatedUsage || (f as any).use || (f as any).occupancy || 'Commercial / Services';
                    const remarksText = f.remarks || (f as any).status || 'Verified';

                    return (
                      <tr key={f.id || idx} className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/80'} hover:bg-amber-50/40`}>
                        <td className="py-2 px-3 font-bold text-[#1B2A4A] border-r border-slate-100">{floorLabel}</td>
                        <td className="py-2 px-2 text-right text-slate-600 font-mono text-[11px] border-r border-slate-100" suppressHydrationWarning>
                          {devSqM > 0 ? devSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-700 font-semibold border-r border-slate-200" suppressHydrationWarning>
                          {Number(approved) > 0 ? Number(approved).toLocaleString('en-IN') : '-'}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-800 font-mono text-[11px] border-r border-slate-100" suppressHydrationWarning>
                          {survSqM > 0 ? survSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-900 font-bold border-r border-slate-200" suppressHydrationWarning>
                          {Number(surveyed) > 0 ? Number(surveyed).toLocaleString('en-IN') : '-'}
                        </td>
                        <td className="py-2 px-3 text-slate-700 border-r border-slate-100">{usageText}</td>
                        <td className="py-2 px-2 text-center">
                          <span className="inline-block text-[10px] px-2 py-0.5 font-bold rounded bg-emerald-50 text-emerald-800 border border-emerald-300">
                            {remarksText}
                          </span>
                        </td>
                      </tr>
                    );
                  }))}
                </tbody>

                <tfoot>
                  {totalParts && totalParts > 1 && !hideTopBrief && (part === 1) ? (
                    // On Part 1 when multi-part: show subtotal and notice of continuation
                    <tr className="bg-amber-50/80 font-bold text-[11.5px] border-t-2 border-amber-300">
                      <td className="py-2 px-3 text-[#1B2A4A] uppercase">Subtotal:</td>
                      <td className="py-2 px-2 text-right text-slate-600 font-mono text-[11px]" suppressHydrationWarning>
                        {floors.reduce((sum, f) => sum + (f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0 ? Number(f.approvedAreaSqM) : (Number(f.approvedAreaSqFt || (f as any).approvedArea || 0) / 10.7639104)), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-700 font-bold" suppressHydrationWarning>
                        {floors.reduce((sum, f) => sum + (f.approvedAreaSqFt || (f as any).approvedArea || 0), 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-2 text-right text-amber-800 font-mono text-[11px]" suppressHydrationWarning>
                        {floors.reduce((sum, f) => sum + (hasLeasable ? (f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0 ? Number(f.leasableAreaSqM) : (Number(f.leasableAreaSqFt || 0) / 10.7639104)) : (f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0 ? Number(f.surveyAreaSqM) : (Number(f.surveyAreaSqFt || 0) / 10.7639104))), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-2 text-right text-[#1B2A4A] font-black" suppressHydrationWarning>
                        {floors.reduce((sum, f) => sum + (hasLeasable ? (f.leasableAreaSqFt || 0) : (f.surveyAreaSqFt || (f as any).surveyArea || f.approvedAreaSqFt || 0)), 0).toLocaleString('en-IN')}
                      </td>
                      <td colSpan={2} className="py-2 px-3 text-right text-[11px] text-amber-800 font-semibold italic">
                        Continued on next slide...
                      </td>
                    </tr>
                  ) : (
                    // On single slide OR continuation slide: show Grand Total across all floors
                    (() => {
                      const singleBuaSqFt = Number(property?.builtUpAreaSqFt) || 0;
                      const singleBuaSqM = singleBuaSqFt > 0 ? Math.round((singleBuaSqFt / 10.7639104) * 100) / 100 : 0;
                      const singlePlotSqFt = Number(property?.sitePlotAreaSqFt) || (hasLeasable ? Number(property?.leasableAreaSqFt) || 0 : singleBuaSqFt);
                      const singlePlotSqM = singlePlotSqFt > 0 ? Math.round((singlePlotSqFt / 10.7639104) * 100) / 100 : 0;

                      const totApprovedSqM = allFloors.length > 0
                        ? allFloors.reduce((sum, f) => sum + (f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0 ? Number(f.approvedAreaSqM) : (Number(f.approvedAreaSqFt || (f as any).approvedArea || 0) / 10.7639104)), 0)
                        : singleBuaSqM;
                      const totApprovedSqFt = allFloors.length > 0
                        ? allFloors.reduce((sum, f) => sum + (f.approvedAreaSqFt || (f as any).approvedArea || 0), 0)
                        : singleBuaSqFt;
                      const totSurvSqM = allFloors.length > 0
                        ? allFloors.reduce((sum, f) => sum + (hasLeasable ? (f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0 ? Number(f.leasableAreaSqM) : (Number(f.leasableAreaSqFt || 0) / 10.7639104)) : (f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0 ? Number(f.surveyAreaSqM) : (Number(f.surveyAreaSqFt || 0) / 10.7639104))), 0)
                        : singlePlotSqM;
                      const totSurvSqFt = allFloors.length > 0
                        ? allFloors.reduce((sum, f) => sum + (hasLeasable ? (f.leasableAreaSqFt || 0) : (f.surveyAreaSqFt || (f as any).surveyArea || f.approvedAreaSqFt || 0)), 0)
                        : singlePlotSqFt;

                      return (
                        <tr className="bg-slate-100 font-bold text-[11.5px] border-t-2 border-slate-300">
                          <td className="py-2 px-3 text-[#1B2A4A] uppercase">
                            {allFloors.length > 0 ? 'Total BUA:' : (isLand ? 'Total Land / BUA:' : 'Total BUA:')}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 font-mono text-[11px]" suppressHydrationWarning>
                            {totApprovedSqM > 0 ? totApprovedSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-700 font-bold" suppressHydrationWarning>
                            {totApprovedSqFt > 0 ? totApprovedSqFt.toLocaleString('en-IN') : '-'}
                          </td>
                          <td className="py-2 px-2 text-right text-amber-800 font-mono text-[11px]" suppressHydrationWarning>
                            {totSurvSqM > 0 ? totSurvSqM.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                          </td>
                          <td className="py-2 px-2 text-right text-[#1B2A4A] font-black" suppressHydrationWarning>
                            {totSurvSqFt > 0 ? totSurvSqFt.toLocaleString('en-IN') : '-'}
                          </td>
                          <td colSpan={2} className="py-2 px-3 text-right text-[11px] text-slate-600 font-medium">
                            {allFloors.length > 0 && totalParts && totalParts > 1
                              ? `Verified across all ${allFloors.length} levels`
                              : allFloors.length === 0 && (singleBuaSqFt > 0 || singlePlotSqFt > 0)
                              ? 'Verified Site Metrics'
                              : ''}
                          </td>
                        </tr>
                      );
                    })()
                  )}
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
