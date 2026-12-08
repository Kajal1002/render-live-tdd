import React, { useRef, useEffect, useState, useMemo } from 'react';
import { SlideItem, hasMEPContent, hasComplianceContent, hasCostAssessmentContent } from '@/components/slides/SlideRenderer';
import { FullTDDReport } from '@/lib/types';
import { getActiveSections, ActiveSectionInfo } from '@/components/slides/SlideTOC';
import {
  Plus,
  Layers,
  Image as ImageIcon,
  MapPin,
  FileSpreadsheet,
  ShieldAlert,
  FileText,
  Building2,
  ShieldCheck,
  Cpu,
  Calculator,
  BookOpen,
  Search,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  Compass,
  CheckCircle2,
} from 'lucide-react';

interface SlideSidebarProps {
  slides: SlideItem[];
  report?: FullTDDReport;
  currentIndex: number;
  initialSectionFilter?: string;
  onSelectSlide: (idx: number) => void;
  onOpenAddModal: () => void;
}

export const SlideSidebar: React.FC<SlideSidebarProps> = ({
  slides,
  report,
  currentIndex,
  initialSectionFilter,
  onSelectSlide,
  onOpenAddModal,
}) => {
  const activeItemRef = useRef<HTMLButtonElement>(null);
  const [selectedSectionFilter, setSelectedSectionFilter] = useState<string>(initialSectionFilter || 'all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isNavCollapsed, setIsNavCollapsed] = useState<boolean>(false);

  // Compute active sections dynamically based on report metadata selected sections (synced with Input Wizard)
  const activeSections = useMemo(() => {
    if (!report) return getActiveSections([]);
    const riskObs = report.riskObservations || [];
    const equipRows = report.equipmentSummaries || [];
    const hasExec = riskObs.length > 0 || equipRows.length > 0;
    const hasMep = hasMEPContent(report);
    const hasCompliance = hasComplianceContent(report);
    const hasCost = hasCostAssessmentContent(report);
    const isLand = Boolean(
      (report.metadata?.propertyType && /land|plot/i.test(report.metadata.propertyType)) ||
      (report.property?.propertyType && /land|plot/i.test(report.property.propertyType)) ||
      (report.metadata?.projectName && /land|plot/i.test(report.metadata.projectName))
    );
    const rawSections = report.metadata?.selectedSections || [];
    const effectiveSections = rawSections.filter((s) => {
      if (!hasExec && s === '02_exec_summary') return false;
      if (isLand && s === '03_accessibility') return false;
      if (!hasMep && (s.startsWith('04_mep_') || s === '04_amc_records')) return false;
      if (!hasCompliance && s === '04_building_compliance') return false;
      if (!hasCost && s === '05_cost_assessment') return false;
      return true;
    });
    return getActiveSections(effectiveSections);
  }, [report?.metadata?.selectedSections, report?.riskObservations, report?.equipmentSummaries, report?.mepElectricalSection, report?.verticalTransportation, report?.buildingCompliance, report?.standardCostAssessment, report?.costItems, report?.costs]);

  // Section number mapping: e.g. brief_scope -> "01", exec_summary -> "02", etc.
  const secMap = useMemo(() => {
    const map: Record<string, string> = {};
    activeSections.forEach((s) => {
      map[s.key] = s.sectionNum;
    });
    return map;
  }, [activeSections]);

  // Determine which section a slide belongs to
  const getSlideSectionKey = (slide: SlideItem): string => {
    if (slide.sectionKey) return slide.sectionKey;
    // Cover & Table of Contents belong to the first active section (e.g. 01 Project Brief & Scope)
    if (slide.type === 'cover' || slide.type === 'toc') {
      return activeSections[0]?.key || 'brief_scope';
    }
    // Building compliance belongs to MEP Services (Section 04)
    if (slide.type === 'building_compliance') {
      return 'mep';
    }
    // Permanent closing disclaimer belongs to the last active section (e.g. 06 Abbreviations)
    if (slide.type === 'disclaimer') {
      return activeSections[activeSections.length - 1]?.key || 'abbreviations';
    }
    // Match by sectionNum
    if (slide.sectionNum) {
      for (const [key, num] of Object.entries(secMap)) {
        if (slide.sectionNum === num) return key;
      }
    }
    return activeSections[0]?.key || 'brief_scope';
  };

  // If a section is removed from the input wizard, fallback safely to 'all'
  useEffect(() => {
    if (selectedSectionFilter !== 'all') {
      const exists = activeSections.some((s) => s.key === selectedSectionFilter);
      if (!exists) {
        setSelectedSectionFilter('all');
      }
    }
  }, [activeSections, selectedSectionFilter]);

  // When initialSectionFilter is provided from URL or props, sync current slide to that section
  useEffect(() => {
    if (initialSectionFilter && initialSectionFilter !== 'all' && activeSections.length > 0 && slides.length > 0) {
      setSelectedSectionFilter(initialSectionFilter);
      const sectionSlides = slides
        .map((s, idx) => ({ s, idx }))
        .filter(({ s }) => getSlideSectionKey(s) === initialSectionFilter);

      const isCurrentInSec = sectionSlides.some((it) => it.idx === currentIndex);
      if (!isCurrentInSec && sectionSlides.length > 0) {
        onSelectSlide(sectionSlides[0].idx);
      }
    }
  }, [initialSectionFilter, activeSections, slides]);

  // Count slides in each section for badges
  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = { all: slides.length };
    activeSections.forEach((sec) => {
      counts[sec.key] = 0;
    });

    slides.forEach((slide) => {
      const sKey = getSlideSectionKey(slide);
      if (counts[sKey] !== undefined) {
        counts[sKey] = (counts[sKey] || 0) + 1;
      }
    });

    return counts;
  }, [slides, activeSections, secMap]);

  // Handle switching section
  const handleSelectSection = (sectionKey: string) => {
    setSelectedSectionFilter(sectionKey);

    if (sectionKey !== 'all') {
      // Find slides belonging to this section
      const sectionSlides = slides
        .map((s, idx) => ({ s, idx }))
        .filter(({ s }) => getSlideSectionKey(s) === sectionKey);

      // If the currently viewed slide is not in this section, jump to the first slide of the section
      const isCurrentInSec = sectionSlides.some((it) => it.idx === currentIndex);
      if (!isCurrentInSec && sectionSlides.length > 0) {
        onSelectSlide(sectionSlides[0].idx);
      }
    }
  };

  // Filter slides for the mini thumbnail column
  const filteredSlidesWithOriginalIndex = useMemo(() => {
    return slides
      .map((slide, originalIndex) => ({ slide, originalIndex }))
      .filter(({ slide }) => {
        // Section filter
        if (selectedSectionFilter !== 'all') {
          const sKey = getSlideSectionKey(slide);
          if (sKey !== selectedSectionFilter) return false;
        }

        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = slide.title.toLowerCase().includes(q);
          const matchType = slide.type.toLowerCase().includes(q);
          const matchNum = String(slide.sectionNum || '').includes(q);
          const matchSub = (slide.data?.subtitle || '').toLowerCase().includes(q);
          return matchTitle || matchType || matchNum || matchSub;
        }

        return true;
      });
  }, [slides, selectedSectionFilter, searchQuery, activeSections, secMap]);

  // Auto-scroll active thumbnail into view
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [currentIndex, selectedSectionFilter]);

  // Icon mapping for slide types in the mini preview card
  const getSlideIcon = (type: string) => {
    switch (type) {
      case 'cover':
        return <ImageIcon className="w-3.5 h-3.5 text-amber-400" />;
      case 'toc':
        return <Layers className="w-3.5 h-3.5 text-blue-400" />;
      case 'divider':
        return <Layers className="w-3.5 h-3.5 text-amber-300" />;
      case 'connectivity':
      case 'site_connectivity':
      case 'site_layout':
      case 'timeline':
        return <MapPin className="w-3.5 h-3.5 text-emerald-400" />;
      case 'executive_summary':
      case 'exec_summary':
      case 'cost_assessment':
        return <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400" />;
      case 'observation':
      case 'before_after':
        return <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />;
      case 'mep_electrical':
      case 'mep_transformer_table':
      case 'mep_power_quality_audit':
        return <Cpu className="w-3.5 h-3.5 text-cyan-400" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  // Icon mapping for Section Selector items
  const getSectionIcon = (key: string, isActive: boolean) => {
    const iconClass = `w-4 h-4 flex-none transition-colors ${
      isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
    }`;
    switch (key) {
      case 'brief_scope':
        return <Building2 className={iconClass} />;
      case 'exec_summary':
        return <ShieldCheck className={iconClass} />;
      case 'architecture':
        return <Layers className={iconClass} />;
      case 'mep':
        return <Cpu className={iconClass} />;
      case 'cost_assessment':
        return <Calculator className={iconClass} />;
      case 'abbreviations':
        return <BookOpen className={iconClass} />;
      default:
        return <FileText className={iconClass} />;
    }
  };

  // Find active section details for the mini column header
  const currentActiveSectionInfo = useMemo(() => {
    if (selectedSectionFilter === 'all') {
      return {
        title: 'EXECUTIVE DECK',
        subtitle: 'ALL SLIDES',
        count: slides.length,
      };
    }
    const found = activeSections.find((s) => s.key === selectedSectionFilter);
    return {
      title: found ? `SECTION ${found.sectionNum} • ${found.title.toUpperCase()}` : 'FILTERED SLIDES',
      subtitle: found?.subtitle || '',
      count: sectionCounts[selectedSectionFilter] || 0,
    };
  }, [selectedSectionFilter, activeSections, sectionCounts, slides.length]);

  return (
    <aside className="flex h-full flex-none select-none z-20 font-sans border-r border-slate-800/80">
      {/* ==================================================================== */}
      {/* COLUMN 1: REPORT CONTENTS SELECTOR (THE 6 SECTIONS FILTER)           */}
      {/* ==================================================================== */}
      <div
        className={`bg-[#0B101D] border-r border-slate-800/90 flex flex-col transition-all duration-200 ${
          isNavCollapsed ? 'w-14' : 'w-64'
        }`}
      >
        {/* Navigation Header */}
        <div className="h-12 px-3.5 border-b border-slate-800/80 flex items-center justify-between bg-[#080C16] flex-none">
          {!isNavCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <Sliders className="w-3.5 h-3.5 text-amber-400/90 flex-none" />
              <span className="text-[11.5px] font-bold uppercase tracking-wider text-slate-200 truncate">
                Audits &amp; Structure
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsNavCollapsed(!isNavCollapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer mx-auto"
            title={isNavCollapsed ? 'Expand Content Selector' : 'Collapse Content Selector'}
          >
            {isNavCollapsed ? <ChevronRight className="w-4 h-4 text-amber-400" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Contents List */}
        <div
          className="flex-1 overflow-y-auto p-2.5 space-y-1"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#1e293b transparent' }}
        >
          {/* Option: All Deck Slides */}
          <button
            type="button"
            onClick={() => handleSelectSection('all')}
            className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer group relative border ${
              selectedSectionFilter === 'all'
                ? 'bg-[#151D2E] text-white font-semibold border-slate-700/80 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border-transparent'
            }`}
            title="Show all slides across all sections"
          >
            {selectedSectionFilter === 'all' && (
              <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-sm shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
            )}

            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-lg flex-none transition-colors ${
                  selectedSectionFilter === 'all'
                    ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                    : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200 group-hover:bg-slate-800'
                }`}
              >
                <Layers className="w-4 h-4" />
              </div>
              {!isNavCollapsed && (
                <div className="text-left min-w-0">
                  <span className="text-xs font-semibold block truncate leading-tight">
                    Executive Deck
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    Complete Presentation
                  </span>
                </div>
              )}
            </div>

            {!isNavCollapsed && (
              <span
                className={`text-xs font-mono px-2 py-0.5 rounded-md flex-none transition-colors ${
                  selectedSectionFilter === 'all'
                    ? 'bg-amber-400/10 text-amber-300 border border-amber-400/25 font-bold'
                    : 'bg-slate-800/60 text-slate-400 group-hover:text-slate-300 border border-slate-700/50 font-medium'
                }`}
              >
                {slides.length}
              </span>
            )}
          </button>

          {/* Section Divider */}
          {!isNavCollapsed && (
            <div className="pt-3 pb-1.5 px-2 flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-slate-400">
              <span>Report Contents ({activeSections.length})</span>
              <span className="text-[9px] text-slate-400 font-normal lowercase">click to filter</span>
            </div>
          )}

          {/* The Active 6 Contents (Filtered dynamically by wizard selections) */}
          {activeSections.map((sec) => {
            const isSelected = selectedSectionFilter === sec.key;
            const count = sectionCounts[sec.key] || 0;

            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => handleSelectSection(sec.key)}
                className={`w-full flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer group relative border ${
                  isSelected
                    ? 'bg-[#151D2E] text-white font-semibold border-slate-700/80 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border-transparent'
                }`}
                title={`Filter mini version to ${sec.title} (${count} slides)`}
              >
                {isSelected && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-sm shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
                )}

                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`p-2 rounded-lg flex-none transition-colors ${
                      isSelected
                        ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                        : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200 group-hover:bg-slate-800'
                    }`}
                  >
                    {getSectionIcon(sec.key, isSelected)}
                  </div>

                  {!isNavCollapsed && (
                    <div className="text-left min-w-0">
                      <span className="text-xs font-semibold block truncate leading-tight">
                        {sec.sectionNum}. {sec.title}
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal truncate block max-w-[130px]">
                        {sec.subtitle}
                      </span>
                    </div>
                  )}
                </div>

                {!isNavCollapsed && (
                  <span
                    className={`text-xs font-mono px-2 py-0.5 rounded-md flex-none transition-colors ${
                      isSelected
                        ? 'bg-amber-400/10 text-amber-300 border border-amber-400/25 font-bold'
                        : 'bg-slate-800/60 text-slate-400 group-hover:text-slate-300 border border-slate-700/50 font-medium'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* COLUMN 2: MINI VERSION SLIDES PREVIEW (FILTERED THUMBNAIL LIST)      */}
      {/* ==================================================================== */}
      <div className="w-[300px] bg-[#0F172A] flex flex-col h-full flex-none font-sans">
        {/* Top Search & Filter Bar */}
        <div className="p-3 border-b border-slate-800/80 bg-[#0A0F1D] flex flex-col gap-2 flex-none">
          {/* Slide Search Input */}
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${filteredSlidesWithOriginalIndex.length} slides...`}
              className="w-full pl-8 pr-11 py-1.5 bg-slate-900/90 text-slate-200 placeholder-slate-500 rounded-lg text-xs border border-slate-800 focus:outline-hidden focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all"
            />
            {!searchQuery ? (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded border border-slate-700/60 pointer-events-none">
                ⌘K
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Section Indicator Banner (matching attached mockup design) */}
          <div className="flex items-center justify-between pt-0.5 gap-2">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-none animate-pulse" />
              <span className="text-[11px] font-bold tracking-wider text-slate-300 uppercase truncate">
                {currentActiveSectionInfo.title}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-800/90 px-2 py-0.5 rounded border border-slate-700/80 flex-none">
              {filteredSlidesWithOriginalIndex.length} SLIDES
            </span>
          </div>
        </div>

        {/* Vertical Thumbnails List (PowerPoint Style) */}
        <div
          className="flex-1 overflow-y-auto p-3 space-y-2 font-sans"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#334155 transparent',
          }}
        >
          {filteredSlidesWithOriginalIndex.length === 0 ? (
            <div className="py-12 text-center text-slate-500 space-y-2">
              <Search className="w-6 h-6 mx-auto text-slate-600" />
              <p className="text-xs font-medium">No slides match search query</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[11px] text-amber-400 hover:underline"
              >
                Clear search filter
              </button>
            </div>
          ) : (
            filteredSlidesWithOriginalIndex.map(({ slide, originalIndex }) => {
              const isActive = originalIndex === currentIndex;

              return (
                <button
                  key={slide.id || originalIndex}
                  ref={isActive ? activeItemRef : null}
                  onClick={() => onSelectSlide(originalIndex)}
                  className={`w-full text-left rounded-xl p-2.5 transition-all flex items-center gap-3 cursor-pointer group relative border ${
                    isActive
                      ? 'bg-[#151E30] border-slate-700/90 shadow-sm text-white'
                      : 'bg-slate-900/40 hover:bg-slate-800/50 border-slate-800/80 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  {/* Absolute Slide Number Badge (matching authentic index in deck) */}
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[10.5px] font-mono font-bold flex-none transition-colors ${
                      isActive
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        : 'bg-slate-800/80 text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    {originalIndex + 1}
                  </div>

                  {/* Mini A4 Thumbnail Aspect Ratio Box (Authentic Sheet Preview) */}
                  <div
                    className={`w-10 h-14 rounded-xs border flex flex-col justify-between p-1 flex-none shadow-xs transition-colors ${
                      isActive
                        ? 'bg-white border-amber-400/80'
                        : 'bg-slate-100/90 border-slate-300 group-hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      {getSlideIcon(slide.type)}
                    </div>
                    <div className="space-y-0.5">
                      <div className={`h-1 w-full rounded-xs ${isActive ? 'bg-[#1B2A4A]' : 'bg-slate-400'}`} />
                      <div className={`h-0.5 w-3/4 rounded-xs ${isActive ? 'bg-amber-500' : 'bg-slate-300'}`} />
                    </div>
                  </div>

                  {/* Slide Details */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        className={`text-[12.5px] font-semibold truncate block ${
                          isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                        }`}
                      >
                        {slide.title}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-normal capitalize truncate max-w-[120px]">
                        {slide.type.replace(/_/g, ' ')}
                      </span>
                      {isActive && (
                        <span className="text-amber-400 font-bold text-[9.5px] uppercase tracking-wider flex-none flex items-center gap-1 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                          Active
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Left active marker indicator bar */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-full shadow-[0_0_8px_rgba(251,191,36,0.4)]" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Sidebar Footer with Quick Stats & Add Page */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0A0F1D] text-[11.5px] text-slate-400 flex items-center justify-between font-sans">
          <span className="font-normal text-slate-300">A4 Portrait Deck</span>
          <div className="flex items-center gap-2">
            <span className="text-[10.5px] bg-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded-full border border-slate-700/60 font-mono">
              {currentIndex + 1} / {slides.length}
            </span>
            <button
              onClick={onOpenAddModal}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
              title="Add Custom Slide Page"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
