'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { sampleShipraMallReport } from '@/lib/sample-data';
import { FullTDDReport } from '@/lib/types';
import { compileSlideDeck, SlideRenderer, SlideItem } from '@/components/slides/SlideRenderer';

function ExportRenderContent() {
  const searchParams = useSearchParams();
  const exportId = searchParams.get('exportId');
  const initialSlideParam = searchParams.get('slide');

  const [report, setReport] = useState<FullTDDReport | null>(null);
  const [slideIndex, setSlideIndex] = useState<number>(
    initialSlideParam ? parseInt(initialSlideParam, 10) || 0 : 0
  );
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__setExportReport = (rep: FullTDDReport) => {
        if (rep) {
          setReport(rep);
          setIsLoaded(true);
        }
      };

      if ((window as any).__INITIAL_REPORT__) {
        setReport((window as any).__INITIAL_REPORT__);
        setIsLoaded(true);
        return;
      }
    }

    // If an exportId is provided, fetch report from cache as fallback
    if (exportId) {
      fetch(`/api/export-deck/cache?id=${encodeURIComponent(exportId)}`)
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error('Not found');
        })
        .then((data) => {
          if (data && data.report) {
            setReport(data.report);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoaded(true));
    } else {
      setIsLoaded(true);
    }
  }, [exportId]);

  const slides: SlideItem[] = report ? compileSlideDeck(report) : [];
  const currentSlide = slides[slideIndex] || slides[0];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__setSlide = (idx: number) => {
        setSlideIndex(idx);
      };
      (window as any).__getTotalSlides = () => slides.length;
      (window as any).__getSlideTitle = (idx: number) => slides[idx]?.title || `Slide ${idx + 1}`;
      (window as any).__isSlideReady = async () => {
        // Wait for next animation frame for React rendering
        await new Promise((r) => requestAnimationFrame(r));
        await new Promise((r) => setTimeout(r, 40));

        const node = document.getElementById('export-slide-node');
        if (!node) return true;

        // 1. Wait for standard images (including 6-8s historical satellite stitching)
        const imgs = Array.from(node.querySelectorAll('img')).filter(
          (img) => !img.classList.contains('leaflet-tile')
        );
        if (imgs.length > 0) {
          await Promise.all(
            imgs.map(async (img) => {
              if (!img.complete || img.naturalWidth === 0) {
                await new Promise<void>((resolve) => {
                  const timer = setTimeout(resolve, 15000);
                  img.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
                  img.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
                });
              }
              if (img.complete && img.naturalWidth > 0 && typeof img.decode === 'function') {
                await img.decode().catch(() => {});
              }
            })
          );
          await new Promise((r) => setTimeout(r, 100));
        }

        // 2. Wait for map containers, fitBounds (180ms), OSRM route, and sharp tiles
        const mapContainers = node.querySelectorAll('.leaflet-container, [id^="sat-conn-map-"]');
        if (mapContainers.length > 0) {
          await new Promise((r) => setTimeout(r, 380));
          let waited = 0;
          while (waited < 50) {
            const tiles = Array.from(node.querySelectorAll('.leaflet-tile')) as HTMLImageElement[];
            if (tiles.length >= 4 && tiles.every((t) => t.complete && t.naturalWidth > 0)) {
              break;
            }
            await new Promise((r) => setTimeout(r, 80));
            waited++;
          }
          await new Promise((r) => setTimeout(r, 250));
        }

        return true;
      };
    }
  }, [slides]);

  if (!isLoaded || !report || !currentSlide) {
    return (
      <div style={{ width: '905px', height: '1280px', backgroundColor: '#ffffff' }} />
    );
  }

  return (
    <div
      style={{
        width: '905px',
        height: '1280px',
        margin: 0,
        padding: 0,
        backgroundColor: '#ffffff',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <style>{`
        nextjs-portal,
        #__next-build-watcher,
        [data-nextjs-dialog-overlay],
        [data-nextjs-toast],
        div[class*="next-dev-overlay"] {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `}</style>
      <div
        id="export-slide-node"
        style={{
          width: '905px',
          height: '1280px',
          backgroundColor: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <SlideRenderer
          slide={currentSlide}
          report={report}
          pageIndex={slideIndex}
          totalPages={slides.length}
        />
      </div>
    </div>
  );
}

export default function ExportRenderPage() {
  return (
    <Suspense fallback={null}>
      <ExportRenderContent />
    </Suspense>
  );
}
