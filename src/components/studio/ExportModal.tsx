import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  FileText,
  Presentation,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  X,
  Loader2,
  FileSpreadsheet,
  AlertCircle,
} from 'lucide-react';
import { SlideItem, SlideRenderer } from '@/components/slides/SlideRenderer';
import { FullTDDReport } from '@/lib/types';
import {
  ExportFormat,
  ExportScope,
  ExportProgress,
  CapturedSlide,
  captureSlideElement,
  generatePPTXFromCapturedSlides,
  generatePDFFromCapturedSlides,
  getTargetSlideIndices,
} from '@/lib/export-engine';
import { exportToPowerPoint } from '@/lib/export-pptx';

async function waitForStageReady(node: HTMLElement): Promise<void> {
  // 1. Wait for standard <img> tags to complete loading
  const imgs = Array.from(node.querySelectorAll('img')).filter(
    (img) => !img.classList.contains('leaflet-tile')
  );
  if (imgs.length > 0) {
    await Promise.all(
      imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          setTimeout(resolve, 1500);
        });
      })
    );
  }

  // 2. Check for Leaflet maps (either initialized .leaflet-container or pending [id^="sat-conn-map-"])
  const mapTargets = node.querySelectorAll('[id^="sat-conn-map-"], .leaflet-container');
  if (mapTargets.length > 0) {
    // Wait for Leaflet to mount on all targets
    let initWaited = 0;
    while (initWaited < 35) {
      const containers = node.querySelectorAll('.leaflet-container');
      if (containers.length >= mapTargets.length) {
        break;
      }
      await new Promise((r) => setTimeout(r, 50));
      initWaited++;
    }

    // Wait for map tiles to load
    let tileWaited = 0;
    while (tileWaited < 40) {
      const tiles = Array.from(node.querySelectorAll('.leaflet-tile')) as HTMLImageElement[];
      if (tiles.length >= 4 && tiles.every((t) => t.complete && t.naturalWidth > 0)) {
        break;
      }
      await new Promise((r) => setTimeout(r, 60));
      tileWaited++;
    }
    // Small settling buffer for vector paths & labels
    await new Promise((r) => setTimeout(r, 120));
  }
}

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: FullTDDReport;
  slides: SlideItem[];
  currentIndex: number;
  initialFormat?: ExportFormat;
}

export function ExportModal({
  isOpen,
  onClose,
  report,
  slides,
  currentIndex,
  initialFormat = 'pptx',
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [pptxMode, setPptxMode] = useState<'visual' | 'editable'>('visual');
  const [scope, setScope] = useState<ExportScope>('current');
  const [customStart, setCustomStart] = useState<number>(1);
  const [customEnd, setCustomEnd] = useState<number>(Math.min(28, slides.length));

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Dynamic staging state for rendering 1 slide at a time
  const [stageIndex, setStageIndex] = useState<number | null>(null);
  const stageSlideNodeRef = useRef<HTMLDivElement | null>(null);
  const isCancelledRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setFormat(initialFormat);
      setIsExporting(false);
      setProgress(null);
      setExportError(null);
      setStageIndex(null);
      isCancelledRef.current = false;
      // Preload Leaflet into memory so any map slide mounts instantly
      import('leaflet').catch(() => {});
    }
  }, [isOpen, initialFormat]);

  if (!isOpen) return null;

  const currentSlideTitle = slides[currentIndex]?.title || `Slide ${currentIndex + 1}`;
  const totalSlides = slides.length;

  const getTargetIndices = (): number[] => {
    return getTargetSlideIndices(
      scope,
      currentIndex,
      totalSlides,
      scope === 'custom' ? { start: customStart, end: customEnd } : undefined
    );
  };

  const targetIndices = getTargetIndices();
  const targetCount = targetIndices.length;

  const handleStartExport = async () => {
    try {
      setIsExporting(true);
      setExportError(null);
      isCancelledRef.current = false;

      const indices = getTargetIndices();
      const targetCount = indices.length;

      setProgress({
        current: 1,
        total: targetCount,
        percent: 25,
        stage:
          format === 'pptx' && pptxMode === 'editable'
            ? 'Generating Editable Native PowerPoint (.pptx)...'
            : `Preparing 1:1 ultra-HD ${format === 'pptx' ? 'PowerPoint' : 'PDF'} export...`,
        slideTitle: currentSlideTitle,
      });

      const isEditablePptx = format === 'pptx' && pptxMode === 'editable';

      // 1. Attempt ultra-high-fidelity server-side Chrome engine for visual PPTX & PDF
      if (!isEditablePptx) {
        try {
          const response = await fetch('/api/export-deck', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              format,
              scope,
              currentIndex,
              customStart,
              customEnd,
              targetIndices: indices,
              report,
            }),
          });

          if (response.ok) {
            setProgress({
              current: targetCount,
              total: targetCount,
              percent: 92,
              stage: `Downloading presentation...`,
            });

            const blob = await response.blob();
            const contentDisposition = response.headers.get('content-disposition');
            const projectNameSafe = (report.metadata?.projectName || 'TDD_Report').replace(/[^a-zA-Z0-9]/g, '_');
            const scopeSuffix =
              scope === 'current'
                ? `_Slide_${currentIndex + 1}`
                : scope === 'summary'
                ? '_Executive_Summary'
                : scope === 'custom'
                ? `_Slides_${customStart}_to_${customEnd}`
                : '_Full_Deck';
            let filename = `${projectNameSafe}${scopeSuffix}_A4.${format}`;
            if (contentDisposition) {
              const match = contentDisposition.match(/filename="?([^"]+)"?/);
              if (match && match[1]) filename = match[1];
            }

            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(blobUrl);

            setProgress({
              current: targetCount,
              total: targetCount,
              percent: 100,
              stage: 'Download completed successfully!',
            });

            setTimeout(() => {
              setIsExporting(false);
              onClose();
            }, 800);
            return;
          } else {
            console.warn('Server export route returned non-200, trying client-side fallback...');
          }
        } catch (srvErr) {
          console.warn('Server export route threw error, attempting client-side fallback...', srvErr);
        }
      }

      if (isCancelledRef.current) {
        setIsExporting(false);
        setProgress(null);
        return;
      }

      if (isEditablePptx) {
        await exportToPowerPoint(
          report,
          'export-isolated-slide-node',
          (msg) => {
            setProgress({
              current: targetCount,
              total: targetCount,
              percent: 75,
              stage: msg,
            });
          },
          indices
        );

        setProgress({
          current: targetCount,
          total: targetCount,
          percent: 100,
          stage: 'Download completed successfully!',
        });

        setTimeout(() => {
          setIsExporting(false);
          onClose();
        }, 800);
        return;
      }

      // 2. Client-side DOM staging engine (visual fallback when server export is unavailable)
      const captured: CapturedSlide[] = [];

      // Loop through target slides one at a time using the isolated staging node
      for (let i = 0; i < indices.length; i++) {
        if (isCancelledRef.current) {
          setIsExporting(false);
          setProgress(null);
          setStageIndex(null);
          return;
        }

        const slideIdx = indices[i];
        const slideItem = slides[slideIdx];
        const pageNum = slideIdx + 1;

        setProgress({
          current: i + 1,
          total: indices.length,
          percent: Math.round(((i + 1) / indices.length) * 90),
          stage: `Rendering slide ${pageNum} of ${totalSlides}...`,
          slideTitle: slideItem?.title || `Slide ${pageNum}`,
        });

        // Mount current slide into staging container
        setStageIndex(slideIdx);

        // Allow microtask + animationFrame for React layout and image settling
        await new Promise((r) => requestAnimationFrame(r));
        await new Promise((r) => setTimeout(r, 30));

        // Locate staging DOM node
        const stageNode = document.getElementById('export-isolated-slide-node');
        if (!stageNode) {
          console.warn(`Export stage node not found for slide ${pageNum}`);
          continue;
        }

        // Wait for all assets (photos, map tiles, SVGs) to settle and render
        await waitForStageReady(stageNode as HTMLElement);

        const imgData = await captureSlideElement(stageNode as HTMLElement, 1.25);
        captured.push({
          imgData,
          pageNum,
          title: slideItem?.title || `Slide ${pageNum}`,
        });
      }

      // Cleanup staging mount
      setStageIndex(null);

      if (isCancelledRef.current) {
        setIsExporting(false);
        setProgress(null);
        return;
      }

      // Final packaging phase
      setProgress({
        current: indices.length,
        total: indices.length,
        percent: 95,
        stage: format === 'pptx' ? 'Building PowerPoint file...' : 'Compiling PDF document...',
      });

      const projectNameSafe = (report.metadata?.projectName || 'TDD_Report').replace(/[^a-zA-Z0-9]/g, '_');
      const scopeSuffix =
        scope === 'current'
          ? `_Slide_${currentIndex + 1}`
          : scope === 'summary'
          ? '_Executive_Summary'
          : scope === 'custom'
          ? `_Slides_${customStart}_to_${customEnd}`
          : '_Full_Deck';

      if (format === 'pptx') {
        const filename = `${projectNameSafe}${scopeSuffix}_A4.pptx`;
        await generatePPTXFromCapturedSlides(captured, filename, (msg) => {
          setProgress((prev) => (prev ? { ...prev, stage: msg, percent: 98 } : null));
        });
      } else {
        const filename = `${projectNameSafe}${scopeSuffix}_A4.pdf`;
        await generatePDFFromCapturedSlides(captured, filename, (msg) => {
          setProgress((prev) => (prev ? { ...prev, stage: msg, percent: 98 } : null));
        });
      }

      // Completed
      setProgress({
        current: indices.length,
        total: indices.length,
        percent: 100,
        stage: 'Download initiated successfully!',
      });

      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 900);
    } catch (err: any) {
      console.error('Export Error:', err);
      setExportError(err?.message || 'An error occurred during PowerPoint export. Please try again.');
      setIsExporting(false);
      setProgress(null);
      setStageIndex(null);
    }
  };

  const handleCancel = () => {
    isCancelledRef.current = true;
    setIsExporting(false);
    setProgress(null);
    setStageIndex(null);
  };

  return (
    <>
      {/* Hidden isolated single-slide staging container */}
      <div
        id="export-staging-portal"
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '905px',
          height: '1280px',
          zIndex: -9999,
          opacity: 0.01,
          pointerEvents: 'none',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
        }}
      >
        {stageIndex !== null && slides[stageIndex] && (
          <div
            id="export-isolated-slide-node"
            ref={stageSlideNodeRef}
            style={{
              width: '905px',
              height: '1280px',
              backgroundColor: '#ffffff',
              position: 'relative',
            }}
          >
            <SlideRenderer
              slide={slides[stageIndex]}
              report={report}
              pageIndex={stageIndex}
              totalPages={slides.length}
            />
          </div>
        )}
      </div>

      {/* Main Modal Dialog Backdrop */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
        <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col font-sans">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  format === 'pptx' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'
                }`}
              >
                {format === 'pptx' ? (
                  <Presentation className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Export Report Presentation</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    A4 Portrait Standard
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  100% exact visual parity with website • High-speed download
                </p>
              </div>
            </div>

            {!isExporting && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-5">
            {/* 1. Format Switcher */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                1. Select Export Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  data-format="pptx"
                  disabled={isExporting}
                  onClick={() => setFormat('pptx')}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    format === 'pptx'
                      ? 'bg-amber-500/10 border-amber-500/60 ring-2 ring-amber-500/30 text-white'
                      : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#C8962E] text-slate-950 font-black flex items-center justify-center text-xs shadow-md">
                      PPT
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white flex items-center gap-1.5">
                        <span>PowerPoint Presentation</span>
                        {format === 'pptx' && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                      <div className="text-[11px] text-slate-400">Microsoft PowerPoint (.pptx)</div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-format="pdf"
                  disabled={isExporting}
                  onClick={() => setFormat('pdf')}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    format === 'pdf'
                      ? 'bg-blue-500/10 border-blue-500/60 ring-2 ring-blue-500/30 text-white'
                      : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#43637D] text-white font-black flex items-center justify-center text-xs shadow-md">
                      PDF
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white flex items-center gap-1.5">
                        <span>A4 PDF Document</span>
                        {format === 'pdf' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                      </div>
                      <div className="text-[11px] text-slate-400">Standard A4 Portrait (210 × 297 mm)</div>
                    </div>
                  </div>
                </button>
              </div>

              {format === 'pptx' && (
                <div className="mt-3 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold text-slate-300">PowerPoint Mode:</span>
                  <div className="inline-flex rounded-lg bg-slate-900 p-0.5 border border-slate-700">
                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => setPptxMode('visual')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                        pptxMode === 'visual'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Exact Visual (Image Slides)
                    </button>
                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => setPptxMode('editable')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                        pptxMode === 'editable'
                          ? 'bg-[#C8962E] text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Editable Native PPTX
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Scope Selection Cards */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                2. Select Slide Range
              </label>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {/* Scope 1: Current Slide */}
                <button
                  type="button"
                  data-scope="current"
                  disabled={isExporting}
                  onClick={() => setScope('current')}
                  className={`p-3 rounded-xl border text-left transition-all relative cursor-pointer ${
                    scope === 'current'
                      ? 'bg-slate-800 border-[#C8962E] ring-1 ring-[#C8962E] text-white shadow-md'
                      : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-white flex items-center gap-1">
                      <span>⚡ Current Slide</span>
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      &lt; 1s Instant
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Slide {currentIndex + 1}: {currentSlideTitle}
                  </div>
                </button>

                {/* Scope 2: Executive Summary */}
                <button
                  type="button"
                  data-scope="summary"
                  disabled={isExporting}
                  onClick={() => setScope('summary')}
                  className={`p-3 rounded-xl border text-left transition-all relative cursor-pointer ${
                    scope === 'summary'
                      ? 'bg-slate-800 border-[#C8962E] ring-1 ring-[#C8962E] text-white shadow-md'
                      : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-white flex items-center gap-1">
                      <span>📑 Executive Summary</span>
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      ~2s Fast
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Slides 1 – {Math.min(28, totalSlides)} (Brief, Risk &amp; Equipment)
                  </div>
                </button>

                {/* Scope 3: Full Deck */}
                <button
                  type="button"
                  data-scope="all"
                  disabled={isExporting}
                  onClick={() => setScope('all')}
                  className={`p-3 rounded-xl border text-left transition-all relative cursor-pointer ${
                    scope === 'all'
                      ? 'bg-slate-800 border-[#C8962E] ring-1 ring-[#C8962E] text-white shadow-md'
                      : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-white flex items-center gap-1">
                      <span>📚 Full Report</span>
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      All {totalSlides}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Complete 184-slide technical deck
                  </div>
                </button>
              </div>

              {/* Custom Range Option */}
              <div className="mt-2.5 pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-xs text-slate-400">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 font-medium">
                  <input
                    type="radio"
                    name="scope"
                    checked={scope === 'custom'}
                    onChange={() => setScope('custom')}
                    disabled={isExporting}
                    className="accent-[#C8962E]"
                  />
                  <span>Custom Slide Range:</span>
                </label>

                {scope === 'custom' && (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-xs">From</span>
                    <input
                      type="number"
                      min={1}
                      max={totalSlides}
                      value={customStart}
                      disabled={isExporting}
                      onChange={(e) => setCustomStart(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 px-2 py-1 bg-slate-950 border border-slate-700 rounded text-center text-white font-bold text-xs"
                    />
                    <span className="text-slate-400 text-xs">to</span>
                    <input
                      type="number"
                      min={customStart}
                      max={totalSlides}
                      value={customEnd}
                      disabled={isExporting}
                      onChange={(e) => setCustomEnd(Math.min(totalSlides, parseInt(e.target.value) || totalSlides))}
                      className="w-16 px-2 py-1 bg-slate-950 border border-slate-700 rounded text-center text-white font-bold text-xs"
                    />
                    <span className="text-[11px] text-amber-400 font-semibold">
                      ({Math.max(0, customEnd - customStart + 1)} slides)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Guarantees Callout */}
            <div className="p-3.5 bg-slate-800/40 border border-slate-800 rounded-xl space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-[12px]">
                <CheckCircle2 className="w-4 h-4 flex-none" />
                <span>100% Visual &amp; Content Parity Guaranteed</span>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-relaxed pl-6">
                Every slide is captured directly from the live React engine. Font scaling, observation tables,
                white cover dividers, equipment statuses, and edited remarks will appear <strong>exactly</strong> as
                shown on screen.
              </p>
            </div>

            {/* 4. Live Progress Bar (Active During Export) */}
            {isExporting && progress && (
              <div className="p-4 bg-slate-950 border border-amber-500/40 rounded-xl space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-white font-bold">
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                    <span>{progress.stage}</span>
                  </div>
                  <span className="text-amber-400 font-black text-sm">{progress.percent}%</span>
                </div>

                {/* Progress bar line */}
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#43637D] via-[#C8962E] to-emerald-400 rounded-full transition-all duration-150"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    Slide {progress.current} of {progress.total}
                  </span>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="text-red-400 hover:text-red-300 font-semibold underline cursor-pointer"
                  >
                    Cancel Export
                  </button>
                </div>
              </div>
            )}

            {/* Error Message Alert */}
            {exportError && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/40 rounded-xl flex items-center justify-between text-xs text-red-300 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-none" />
                  <span>{exportError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setExportError(null)}
                  className="text-red-400 hover:text-white text-xs font-semibold underline ml-3 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              <span>Ready to export: </span>
              <strong className="text-white font-bold">
                {targetCount} {targetCount === 1 ? 'Slide' : 'Slides'}
              </strong>{' '}
              as <strong className="text-amber-400 font-bold uppercase">{format}</strong>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isExporting}
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                data-action="download-export"
                disabled={isExporting}
                onClick={handleStartExport}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 transition-all cursor-pointer ${
                  format === 'pptx'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/40'
                    : 'bg-gradient-to-r from-[#43637D] to-slate-700 hover:from-[#344e63] hover:to-slate-600 text-white shadow-slate-950/40'
                } disabled:opacity-50`}
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>
                      Download {format === 'pptx' ? 'PowerPoint (.pptx)' : 'A4 PDF (.pdf)'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
