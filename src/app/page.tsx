'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { sampleShipraMallReport } from '@/lib/sample-data';
import { createEmptyReport } from '@/lib/empty-report';
import { FullTDDReport, CustomSlide } from '@/lib/types';
import { sanitizeCoordinates, generateTransitPoints, calculateHaversineDistance } from '@/lib/location-service';
import { compileSlideDeck, SlideRenderer, SlideItem, hasMEPContent } from '@/components/slides/SlideRenderer';
import { SlideSidebar } from '@/components/editor/SlideSidebar';
import { AddPageModal } from '@/components/editor/AddPageModal';
import { StreamlinedWizard } from '@/components/forms/StreamlinedWizard';
import { DocumentAutoFillModal } from '@/components/forms/DocumentAutoFillModal';
import { DocumentAutoFillScreen } from '@/components/autofill/DocumentAutoFillScreen';
import { ClientChecklistStudio } from '@/components/checklist/ClientChecklistStudio';
import { ExportModal } from '@/components/studio/ExportModal';
import { NewProjectModal } from '@/components/modals/NewProjectModal';
import { ExportFormat } from '@/lib/export-engine';
import {
  Download,
  FileText,
  Play,
  Plus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Edit3,
  ZoomIn,
  ZoomOut,
  ArrowRight,
  Layers,
  Maximize2,
  Sparkles,
  Upload,
  ClipboardList,
  Building2,
  ChevronDown,
  FolderPlus,
  LogOut,
} from 'lucide-react';

export default function TDDReportApp() {
  const [report, setReport] = useState<FullTDDReport>(sampleShipraMallReport);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAutoFillModalOpen, setIsAutoFillModalOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  // View state: supports wizard, presentation studio, all_slides, autofill, and client document checklist
  const [activeView, setActiveView] = useState<'wizard' | 'presentation' | 'all_slides' | 'autofill' | 'checklist'>('wizard');
  const [zoomScale, setZoomScale] = useState<number>(0.65);
  const [zoomMode, setZoomMode] = useState<'fit' | 'manual'>('fit');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportModalFormat, setExportModalFormat] = useState<ExportFormat>('pptx');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [wizardInitialStepId, setWizardInitialStepId] = useState<string>('project');
  const [presentationSection, setPresentationSection] = useState<string>('all');
  const [isMounted, setIsMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ fullName: string; email: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' }).catch(() => {});
    window.location.href = '/login';
  };

  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      const healLoadedReport = (rep: FullTDDReport): FullTDDReport => {
        if (!rep) return rep;
        const next = { ...rep };
        if (next.location) {
          const [safeLat, safeLng] = sanitizeCoordinates(next.location.lat, next.location.lng);
          next.location = { ...next.location, lat: safeLat, lng: safeLng };
          if (next.metadata) {
            next.metadata = { ...next.metadata, lat: safeLat, lng: safeLng };
          }

          // Heal transit points if missing, empty, or if existing transits are mismatched/stale for current coordinates
          const hasTransits = Array.isArray(next.location.transitPoints) && next.location.transitPoints.length > 0;
          let shouldRegenTransits = !hasTransits;
          if (hasTransits && safeLat && safeLng && !(safeLat === 0 && safeLng === 0)) {
            const hasFakeTransits = next.location.transitPoints.some((p) =>
              /Primary Train Transit|National \/ State Highway Corridor|Domestic \/ International Airport|Inter-State Bus Terminal \(ISBT\)|Main Arterial Expressway|Rapid Metro Station/i.test(
                p.name || ''
              )
            );
            const metroPt = next.location.transitPoints.find((p) => p.type === 'metro');
            if (metroPt && metroPt.lat && metroPt.lng) {
              const d = calculateHaversineDistance(safeLat, safeLng, metroPt.lat, metroPt.lng);
              if (d > 25) shouldRegenTransits = true;
            }
            const hasBogusRoad = next.location.transitPoints.some((p) =>
              p.type === 'road' && (
                /himachal|uttar pradesh|madhya pradesh|andhra|arunachal|haryana|punjab|delhi|india/i.test(p.name || '') ||
                (typeof p.lat === 'number' && typeof p.lng === 'number' && Math.abs(p.lat - safeLat) < 0.0001 && Math.abs(p.lng - safeLng) < 0.0001)
              )
            );
            if (hasFakeTransits || hasBogusRoad) shouldRegenTransits = true;
          }
          if (shouldRegenTransits && safeLat && safeLng && !(safeLat === 0 && safeLng === 0)) {
            next.location.transitPoints = [];
          }
        }
        // Purge fake drawing notes / floor plan callouts falsely stored as riskObservations
        if (Array.isArray(next.riskObservations) && next.riskObservations.length > 0) {
          next.riskObservations = next.riskObservations.filter((r: any) => {
            const desc = (r.description || r.observationText || '').toLowerCase();
            const isDrawingNote = /(?:floor\s+level\s+th|diagram\s+shows\s+the\s+area|cutouts\s+are\s+excluded|balconies,?\s+stairs,?\s+lobbies|carpet\s+area\s+as\s+per)/i.test(desc);
            return !isDrawingNote;
          });
        }
        const hasRealExec = (Array.isArray(next.riskObservations) && next.riskObservations.length > 0) ||
                            (Array.isArray(next.equipmentSummaries) && next.equipmentSummaries.length > 0);
        if (!hasRealExec && next.metadata?.selectedSections) {
          next.metadata.selectedSections = next.metadata.selectedSections.filter((s: string) => s !== '02_exec_summary');
        }

        // Purge hardcoded Shipra Mall / Pashchimanchal MEP writeups from non-Shipra reports or old defaults
        const isShipraReport = /shipra/i.test(next.metadata?.projectName || '') || /shipra/i.test(next.identity?.propertyName || '');
        if (!isShipraReport && next.mepElectricalSection) {
          if (/pashchimanchal|shipra/i.test(next.mepElectricalSection.designBasisText || '')) {
            next.mepElectricalSection = {
              ...next.mepElectricalSection,
              designBasisText: undefined,
              introText: undefined,
              distributionBlocks: [],
              consumptionRows: [],
              detailedTransformers: [],
              consumptionCharts: [],
            };
          }
        }

        if (!hasMEPContent(next) && next.metadata?.selectedSections) {
          next.metadata.selectedSections = next.metadata.selectedSections.filter((s: string) => !s.startsWith('04_mep_') && s !== '04_amc_records');
        }
        return next;
      };

      try {
        const cached = localStorage.getItem('tdd_active_report');
        if (cached) {
          const parsed = healLoadedReport(JSON.parse(cached));
          setReport(parsed);
          localStorage.setItem('tdd_active_report', JSON.stringify(parsed));
        }
      } catch (e) {
        console.warn('Failed to load report from localStorage', e);
      }

      try {
        const handoff = sessionStorage.getItem('tdd_handoff_report');
        if (handoff) {
          const parsed = healLoadedReport(JSON.parse(handoff));
          setReport(parsed);
          localStorage.setItem('tdd_active_report', JSON.stringify(parsed));
          sessionStorage.removeItem('tdd_handoff_report');
        }
      } catch (e) {
        console.warn('Failed to load handoff report from sessionStorage', e);
      }

      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');
      const slideParam = params.get('slide');
      const stepParam = params.get('step');
      const sectionParam = params.get('section');
      if (viewParam && ['wizard', 'presentation', 'all_slides', 'autofill', 'checklist'].includes(viewParam)) {
        setActiveView(viewParam as any);
      }
      if (stepParam) {
        setWizardInitialStepId(stepParam);
      }
      if (sectionParam) {
        setPresentationSection(sectionParam);
      }
      if (slideParam) {
        const sIdx = parseInt(slideParam, 10);
        if (!isNaN(sIdx) && sIdx >= 0) {
          setCurrentSlideIndex(sIdx);
        }
      }
    }
  }, []);

  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const slides: SlideItem[] = useMemo(() => compileSlideDeck(report), [report]);

  // Auto-fit height dynamic calculator
  useEffect(() => {
    if (activeView !== 'presentation' || zoomMode !== 'fit') return;

    const updateFitScale = () => {
      if (canvasContainerRef.current) {
        const { clientWidth, clientHeight } = canvasContainerRef.current;
        if (clientHeight > 0 && clientWidth > 0) {
          const padY = 36;
          const padX = 36;
          const scaleY = (clientHeight - padY) / 1280;
          const scaleX = (clientWidth - padX) / 905;
          const calculated = Math.min(scaleY, scaleX);
          setZoomScale(Math.max(0.4, Number(calculated.toFixed(3))));
        }
      }
    };

    updateFitScale();
    const timer = setTimeout(updateFitScale, 50);
    window.addEventListener('resize', updateFitScale);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateFitScale);
    };
  }, [activeView, zoomMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeView !== 'presentation') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        if (currentSlideIndex < slides.length - 1) {
          setCurrentSlideIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex((prev) => prev - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView, currentSlideIndex, slides.length]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const updateReportAndPersist = (updated: FullTDDReport) => {
    setReport(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('tdd_active_report', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save report to localStorage', e);
      }
    }
  };

  const handleCreateNewProject = (newReport: FullTDDReport, targetView: 'wizard' | 'autofill') => {
    updateReportAndPersist(newReport);
    setActiveView(targetView);
    setCurrentSlideIndex(0);
    showToast(`Created new project "${newReport.metadata.projectName || 'Untitled'}". Everything is empty.`);
  };

  const handleLoadDemoProject = () => {
    updateReportAndPersist(sampleShipraMallReport);
    setCurrentSlideIndex(0);
    showToast('Loaded Shipra Mall demo reference project.');
  };

  const handleAddSlide = (newSlide: CustomSlide) => {
    const nextReport = {
      ...report,
      customSlides: [...(report.customSlides || []), newSlide],
    };
    updateReportAndPersist(nextReport);
    showToast('New slide added to report successfully!');
    setCurrentSlideIndex(slides.length);
  };

  const handleOpenExportPPTX = () => {
    setExportModalFormat('pptx');
    setIsExportModalOpen(true);
  };

  const handleOpenExportPDF = () => {
    setExportModalFormat('pdf');
    setIsExportModalOpen(true);
  };

  const currentSlide = slides[currentSlideIndex] || slides[0];

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-hidden select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1B2A4A] text-white px-4 py-3 rounded-xl shadow-2xl font-semibold text-xs flex items-center gap-2.5 border border-slate-700/80 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-none" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Top Header Bar */}
      <header className="bg-[#0F172A] border-b border-slate-800/80 px-5 py-2.5 flex items-center justify-between shadow-md flex-none z-30 font-sans">
        {/* Left Branding & Project Selector */}
        <div className="flex items-center space-x-3.5">
          <div className="bg-white px-2.5 py-1 rounded-lg shadow-xs flex items-center">
            <img src="/vva-logo.png" alt="VVA Design Studio" className="h-6 object-contain" />
          </div>
          <div className="h-6 w-px bg-slate-800 hidden sm:block" />
          <div className="relative">
            <button
              onClick={() => setIsProjectMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 text-left hover:bg-slate-800/80 px-2 py-1 -my-1 rounded-lg transition-colors cursor-pointer group border border-transparent hover:border-slate-700/80"
              title="Click to switch or create projects"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-semibold text-sm text-white tracking-tight leading-tight group-hover:text-amber-300 transition-colors">
                    {report.metadata.projectName || 'Untitled TDD Project'}
                  </h1>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/60">
                    {slides.length} Slides
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform" />
                </div>
                <p className="text-xs text-slate-400 font-normal">
                  {report.metadata.city ? `${report.metadata.city}${report.metadata.state ? `, ${report.metadata.state}` : ''}` : (report.metadata.propertyType || 'New Project')} • Technical Due Diligence
                </p>
              </div>
            </button>

            {/* Project Switcher Dropdown Menu */}
            {isProjectMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsProjectMenuOpen(false)}
                />
                <div
                  className="absolute top-full left-0 mt-2 w-72 bg-[#0F172A] border border-slate-700/90 rounded-xl shadow-2xl p-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-2"
                >
                  <div className="px-3 py-1.5 border-b border-slate-800 font-bold uppercase tracking-wider text-[10px] text-slate-400">
                    Project Management
                  </div>
                  <button
                    onClick={() => {
                      setIsProjectMenuOpen(false);
                      setIsNewProjectModalOpen(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-emerald-500/10 text-emerald-300 font-bold flex items-center gap-2 transition-colors cursor-pointer mt-1"
                  >
                    <Plus className="w-4 h-4 text-emerald-400" />
                    <span>+ Create New Blank Project</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProjectMenuOpen(false);
                      handleLoadDemoProject();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white font-medium flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span>Load Shipra Mall Demo</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProjectMenuOpen(false);
                      setActiveView('autofill');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white font-medium flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-slate-400" />
                    <span>Document Intake (Upload Dossier)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Center View Switcher Tabs (Segmented Controller) */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800/80 shadow-inner">
          {/* 1. Report Inputs */}
          <button
            onClick={() => setActiveView('wizard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'wizard'
                ? 'bg-[#C8962E] text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Report Inputs</span>
          </button>

          {/* 2. Document Intake */}
          <button
            onClick={() => setActiveView('autofill')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'autofill'
                ? 'bg-[#C8962E] text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Document Intake</span>
          </button>

          {/* 3. Slide Studio */}
          <button
            onClick={() => setActiveView('presentation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'presentation'
                ? 'bg-[#C8962E] text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Slide Studio</span>
          </button>

          {/* 4. Client Checklist */}
          <button
            onClick={() => setActiveView('checklist')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'checklist'
                ? 'bg-[#C8962E] text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
            title="Client Document Requisition Checklist (Excel / PDF / Import)"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Client Checklist</span>
          </button>

          {/* 5. All Slides */}
          <button
            onClick={() => setActiveView('all_slides')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'all_slides'
                ? 'bg-[#C8962E] text-slate-950 shadow-sm font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Slides</span>
          </button>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center space-x-2">
          {/* New Project Button */}
          <button
            onClick={() => setIsNewProjectModalOpen(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Create a fresh empty TDD project without pre-filled data"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>

          {/* Document Intake / Auto-Fill Button */}
          <button
            onClick={() => setActiveView('autofill')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-750 text-amber-300 border border-slate-700/80 shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Upload PDF, Word or Excel document to auto-populate report inputs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Import Data</span>
          </button>

          {activeView === 'wizard' ? (
            <button
              onClick={() => setActiveView('presentation')}
              className="px-3.5 py-1.5 rounded-lg bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setActiveView('wizard')}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="Edit report inputs, sections, observations, or floor schedules"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-300" />
              <span>Edit Inputs</span>
            </button>
          )}

          <div className="h-5 w-px bg-slate-800 mx-0.5" />

          {/* Export Buttons */}
          <button
            onClick={handleOpenExportPPTX}
            className="px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Export high-fidelity A4 PowerPoint (.pptx)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PPTX</span>
          </button>

          <button
            onClick={handleOpenExportPDF}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
            title="Export high-resolution A4 Portrait PDF (.pdf)"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            onClick={handleSignOut}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-950/70 text-slate-300 hover:text-rose-200 border border-slate-700 hover:border-rose-700/60 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title={currentUser ? `Signed in as ${currentUser.email} — Click to Sign Out` : 'Sign Out'}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative min-h-0">
        {/* VIEW 1: Presentation Mode (A4 Studio with Left PowerPoint-style Sidebar) */}
        {activeView === 'presentation' && (
          <div className="flex-1 flex overflow-hidden w-full h-full min-h-0">
            {/* Left Vertical PowerPoint-Style Slide Thumbnail Sidebar */}
            <SlideSidebar
              slides={slides}
              report={report}
              currentIndex={currentSlideIndex}
              initialSectionFilter={presentationSection}
              onSelectSlide={(idx) => setCurrentSlideIndex(idx)}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />

            {/* Center Canvas Area with Sub-Header & Centered Auto-Fit A4 Slide */}
            <main className="flex-1 flex flex-col h-full bg-[#0B0F19] overflow-hidden min-h-0">
              {/* Studio Canvas Sub-Header: Slide Title, Nav & Zoom Controls */}
              <div className="px-6 py-2 bg-[#111A2E] border-b border-slate-800/80 flex items-center justify-between text-xs text-slate-300 flex-none z-10 font-sans shadow-xs">
                {/* Left: Slide Number & Title */}
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span className="font-semibold text-white bg-slate-800 px-2 py-0.5 rounded text-[11px] flex-none border border-slate-700/60 font-sans">
                    Slide {currentSlideIndex + 1} of {slides.length}
                  </span>
                  <span className="font-semibold text-white truncate max-w-sm text-[13px]">
                    {currentSlide.title}
                  </span>
                </div>

                {/* Center: Slide Step Arrows */}
                <div className="flex items-center space-x-1 bg-slate-800/90 px-2 py-0.5 rounded-lg border border-slate-700/60 shadow-xs text-white">
                  <button
                    onClick={() => currentSlideIndex > 0 && setCurrentSlideIndex((prev) => prev - 1)}
                    disabled={currentSlideIndex === 0}
                    className="p-1 hover:bg-slate-700 rounded text-white disabled:opacity-30 cursor-pointer transition-colors"
                    title="Previous Slide (←)"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11.5px] font-medium text-slate-200 px-2">
                    {currentSlideIndex + 1} / {slides.length}
                  </span>
                  <button
                    onClick={() => currentSlideIndex < slides.length - 1 && setCurrentSlideIndex((prev) => prev + 1)}
                    disabled={currentSlideIndex === slides.length - 1}
                    className="p-1 hover:bg-slate-700 rounded text-white disabled:opacity-30 cursor-pointer transition-colors"
                    title="Next Slide (→)"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Right: Zoom / Scaling Controls */}
                <div className="flex items-center space-x-1 bg-slate-800/90 px-2 py-0.5 rounded-lg border border-slate-700/60 shadow-xs text-white">
                  <span className="text-[11px] font-medium text-slate-400 mr-1">Zoom:</span>
                  <button
                    onClick={() => {
                      setZoomMode('manual');
                      setZoomScale((prev) => Math.max(0.35, Number((prev - 0.05).toFixed(2))));
                    }}
                    className="p-1 hover:bg-slate-700 rounded text-white cursor-pointer transition-colors"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setZoomMode('fit')}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                      zoomMode === 'fit' ? 'bg-[#C8962E] text-slate-950 shadow-xs' : 'hover:bg-slate-700 text-slate-200'
                    }`}
                    title="Auto-Fit Height to Screen"
                  >
                    Fit
                  </button>
                  <button
                    onClick={() => {
                      setZoomMode('manual');
                      setZoomScale(0.75);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                      zoomMode === 'manual' && zoomScale === 0.75 ? 'bg-[#C8962E] text-slate-950 shadow-xs' : 'hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    75%
                  </button>
                  <button
                    onClick={() => {
                      setZoomMode('manual');
                      setZoomScale(1.0);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                      zoomMode === 'manual' && zoomScale === 1.0 ? 'bg-[#C8962E] text-slate-950 shadow-xs' : 'hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    100%
                  </button>
                  <button
                    onClick={() => {
                      setZoomMode('manual');
                      setZoomScale((prev) => Math.min(1.75, Number((prev + 0.05).toFixed(2))));
                    }}
                    className="p-1 hover:bg-slate-700 rounded text-white cursor-pointer transition-colors"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Centered Canvas Container with Dynamic Fit Height & Zero Dead Space */}
              <div
                ref={canvasContainerRef}
                className="flex-1 overflow-auto p-4 flex items-center justify-center bg-[#0B0F19] relative min-h-0"
              >
                {/* Scaled A4 Sheet Container */}
                <div
                  className="relative transition-all duration-150 shadow-2xl rounded-xs ring-1 ring-slate-800/80 flex-none"
                  style={{
                    width: `${905 * zoomScale}px`,
                    height: `${1280 * zoomScale}px`,
                    minWidth: `${905 * zoomScale}px`,
                    minHeight: `${1280 * zoomScale}px`,
                  }}
                >
                  <div
                    style={{
                      width: '905px',
                      height: '1280px',
                      transform: `scale(${zoomScale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    <SlideRenderer
                      slide={currentSlide}
                      report={report}
                      pageIndex={currentSlideIndex}
                      totalPages={slides.length}
                      onUpdateReport={updateReportAndPersist}
                    />
                  </div>
                </div>
              </div>
            </main>
          </div>
        )}

        {/* VIEW 0: Dedicated Full Page AI Document Auto-Fill & Client Verification */}
        {activeView === 'autofill' && (
          <main className="flex-1 overflow-auto bg-[#E0E7EF]">
            <DocumentAutoFillScreen
              currentReport={report}
              onApplyReport={(updated, targetView) => {
                updateReportAndPersist(updated);
                setActiveView(targetView || 'wizard');
                showToast('Document verified & report successfully updated!');
              }}
              onBackToWizard={() => setActiveView('wizard')}
            />
          </main>
        )}

        {/* VIEW 2: Streamlined Evidence Intake Wizard (Desktop Full Screen Form) */}
        {activeView === 'wizard' && (
          <main className="flex-1 overflow-auto p-4 sm:p-6 md:p-8 flex flex-col items-center justify-start bg-[#E0E7EF]">
            <div className="w-full max-w-[96vw] 2xl:max-w-[1720px] px-1 sm:px-2 py-1">
              <StreamlinedWizard
                key={wizardInitialStepId}
                report={report}
                initialStepId={wizardInitialStepId}
                onUpdateReport={(updated) => {
                  updateReportAndPersist(updated);
                  showToast('Progress auto-saved.');
                }}
                onOpenReportStudio={() => setActiveView('presentation')}
                onOpenAutoFill={() => setActiveView('autofill')}
                onOpenChecklist={() => setActiveView('checklist')}
              />
            </div>
          </main>
        )}

        {/* VIEW 3: Client Document Requisition Checklist Studio */}
        {activeView === 'checklist' && (
          <main className="flex-1 overflow-auto bg-[#F8FAFC]">
            <ClientChecklistStudio
              report={report}
              onUpdateReport={(updated) => {
                updateReportAndPersist(updated);
                showToast('Checklist updated.');
              }}
              onNavigateToWizardStep={(stepId) => {
                setWizardInitialStepId(stepId);
                setActiveView('wizard');
                showToast(`Navigated to ${stepId} step in Report Inputs.`);
              }}
            />
          </main>
        )}


        {/* VIEW 4: All Slides Grid Overview */}
        {activeView === 'all_slides' && (
          <main className="flex-1 overflow-auto p-6 md:p-8 flex flex-col items-center justify-start bg-[#F8FAFC]">
            <div className="w-full max-w-7xl py-4">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">All Slides Overview</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Viewing all {slides.length} slides in this technical due diligence report deck.
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('presentation')}
                  className="px-4 py-2 bg-[#1B2A4A] hover:bg-[#24375d] text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-[#C8962E]" />
                  <span>Open Slide Studio</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {slides.map((s, idx) => (
                  <div
                    key={s.id || idx}
                    onClick={() => {
                      setCurrentSlideIndex(idx);
                      setActiveView('presentation');
                    }}
                    className="group cursor-pointer bg-white rounded-2xl p-4 border border-slate-200/90 hover:border-[#C8962E] transition-all flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold text-slate-800">Slide {idx + 1}</span>
                      <span className="text-[10.5px] text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full font-medium capitalize">
                        {s.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="h-44 bg-slate-50 rounded-xl border border-slate-200/80 overflow-hidden flex items-center justify-center p-4 text-center text-xs text-slate-700 group-hover:text-slate-900 group-hover:bg-slate-100/70 transition-colors">
                      <span className="font-semibold line-clamp-3">{s.title}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}
      </div>

      {/* High-Fidelity Exact-Visual Export Modal (PPTX & PDF in Seconds) */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        report={report}
        slides={slides}
        currentIndex={currentSlideIndex}
        initialFormat={exportModalFormat}
      />

      {/* Add Custom Page Modal */}
      <AddPageModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddSlide={handleAddSlide}
        currentSlideCount={slides.length}
      />

      {/* Document Auto-Fill / Upload Modal */}
      <DocumentAutoFillModal
        isOpen={isAutoFillModalOpen}
        onClose={() => setIsAutoFillModalOpen(false)}
        currentReport={report}
        onApplyExtractedReport={(extracted) => {
          setReport(extracted);
          showToast('Document parsed! All report inputs & A4 slides updated.');
        }}
        onProceedToStudio={() => {
          setActiveView('presentation');
          showToast('Switched to A4 Presentation Studio.');
        }}
        onNavigateToWizardStep={(stepId) => {
          setActiveView('wizard');
          setWizardInitialStepId(stepId);
          showToast(`Jumped to ${stepId} step to complete field.`);
        }}
      />

      {/* New Clean Project Creation Modal */}
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onCreateProject={handleCreateNewProject}
        onLoadDemoProject={handleLoadDemoProject}
      />
    </div>
  );
}
