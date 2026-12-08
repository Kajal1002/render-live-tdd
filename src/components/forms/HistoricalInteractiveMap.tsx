'use client';

import React, { useEffect, useRef, useState, useId } from 'react';
import { BoundaryPoint, CalloutPin } from '@/lib/types';
import {
  ZoomIn,
  ZoomOut,
  Navigation,
  Layers,
  MapPin,
  PenTool,
  Check,
  Undo2,
  Trash2,
  Maximize2,
  Minimize2,
  Sparkles,
  ExternalLink,
  Camera,
  Globe2,
  Loader2,
} from 'lucide-react';

export interface HistoricalInteractiveMapProps {
  lat: number;
  lng: number;
  year: number;
  dateLabel?: string;
  sensor?: string;
  imageUrl?: string;
  boundaryPoints: BoundaryPoint[];
  pins: CalloutPin[];
  drawMode: 'idle' | 'boundary' | 'pin';
  onUpdateBoundary: (pts: BoundaryPoint[]) => void;
  onUpdatePins: (pins: CalloutPin[]) => void;
  onClearBoundary?: () => void;
  onFinishDrawing?: () => void;
  height?: string;
  zoomScale?: number;
  onZoomScaleChange?: (scale: number) => void;
  panX?: number;
  panY?: number;
  onPanChange?: (panX: number, panY: number) => void;
  mapZoom?: number;
  onMapZoomChange?: (zoom: number) => void;
}

const SENTINEL_YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

export const HistoricalInteractiveMap: React.FC<HistoricalInteractiveMapProps> = ({
  lat,
  lng,
  year,
  dateLabel,
  sensor,
  imageUrl,
  boundaryPoints,
  pins,
  drawMode,
  onUpdateBoundary,
  onUpdatePins,
  onClearBoundary,
  onFinishDrawing,
  height = '360px',
  zoomScale: externalZoomScale,
  onZoomScaleChange,
  panX: externalPanX,
  panY: externalPanY,
  onPanChange,
  mapZoom = 15,
  onMapZoomChange,
}) => {
  const containerId = useId().replace(/:/g, '-');
  const [viewMode, setViewMode] = useState<'capture' | 'google_satellite' | 'sentinel'>('capture');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Zoom & Pan states for the High-Resolution Historical Capture Canvas (persisted across years)
  const [zoomScale, setZoomScale] = useState<number>(externalZoomScale || 1);
  const zoomScaleRef = useRef<number>(zoomScale);
  zoomScaleRef.current = zoomScale;

  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const panOffsetRef = useRef<{ x: number; y: number }>(panOffset);
  panOffsetRef.current = panOffset;
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Maintain fresh callback refs to avoid stale closure overrides
  const onZoomScaleChangeRef = useRef(onZoomScaleChange);
  useEffect(() => {
    onZoomScaleChangeRef.current = onZoomScaleChange;
  }, [onZoomScaleChange]);

  const onPanChangeRef = useRef(onPanChange);
  useEffect(() => {
    onPanChangeRef.current = onPanChange;
  }, [onPanChange]);

  const onMapZoomChangeRef = useRef(onMapZoomChange);
  useEffect(() => {
    onMapZoomChangeRef.current = onMapZoomChange;
  }, [onMapZoomChange]);

  // Sync zoomScale if updated externally
  useEffect(() => {
    if (typeof externalZoomScale === 'number' && externalZoomScale !== zoomScaleRef.current) {
      zoomScaleRef.current = externalZoomScale;
      setZoomScale(externalZoomScale);
    }
  }, [externalZoomScale]);

  // Restore normalized panX/panY when container is mounted
  useEffect(() => {
    const el = canvasContainerRef.current;
    if (!el || isDragging) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && typeof externalPanX === 'number' && typeof externalPanY === 'number') {
      const targetX = externalPanX * rect.width;
      const targetY = externalPanY * rect.height;
      if (Math.abs(targetX - panOffsetRef.current.x) > 1 || Math.abs(targetY - panOffsetRef.current.y) > 1) {
        setPanOffset({ x: targetX, y: targetY });
      }
    }
  }, [externalPanX, externalPanY, isDragging]);

  // Leaflet references for live map modes
  const leafletMapRef = useRef<any>(null);
  const leafletTileRef = useRef<any>(null);

  // Derive the active image URL to display for the chosen year
  const resolvedImageUrl = React.useMemo(() => {
    const currentZoom = mapZoom || 15;
    if (imageUrl && imageUrl.trim() && !imageUrl.includes('/sample-media/')) {
      if (imageUrl.includes('/api/historical-satellite')) {
        try {
          const urlObj = new URL(imageUrl, 'http://localhost');
          urlObj.searchParams.set('zoom', currentZoom.toString());
          urlObj.searchParams.set('lat', lat.toFixed(5));
          urlObj.searchParams.set('lng', lng.toFixed(5));
          urlObj.searchParams.set('v', '4');
          return `${urlObj.pathname}?${urlObj.searchParams.toString()}`;
        } catch {
          return imageUrl;
        }
      }
      return imageUrl;
    }

    // Default global fallback: Server-side high-resolution stitched satellite mosaic at matching zoom & coordinates
    return `/api/historical-satellite?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&year=${year}&zoom=${currentZoom}&v=4`;
  }, [imageUrl, year, lat, lng, mapZoom]);

  const nearestSentinelYear = SENTINEL_YEARS.includes(year)
    ? year
    : SENTINEL_YEARS.reduce((prev, curr) => (Math.abs(curr - year) < Math.abs(prev - year) ? curr : prev));

  // Native non-passive wheel listener to strictly prevent parent page scroll down during zoom out
  useEffect(() => {
    const el = canvasContainerRef.current;
    if (!el) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      const current = zoomScaleRef.current;
      const next = Math.min(4, Math.max(1, Math.round((current + delta) * 100) / 100));
      if (next !== current) {
        zoomScaleRef.current = next;
        setZoomScale(next);
        if (next === 1) {
          setPanOffset({ x: 0, y: 0 });
        }
        onZoomScaleChangeRef.current?.(next);
      }
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheelNative);
    };
  }, []);

  // Window-level mousemove & mouseup for smooth, bounded panning
  useEffect(() => {
    if (!isDragging) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      const container = canvasContainerRef.current;
      const rect = container ? container.getBoundingClientRect() : { width: 800, height: 500 };
      const maxPanX = Math.max(0, (rect.width * (zoomScale - 1)) / 2);
      const maxPanY = Math.max(0, (rect.height * (zoomScale - 1)) / 2);

      const rawX = e.clientX - dragStartRef.current.x;
      const rawY = e.clientY - dragStartRef.current.y;

      const nextPan = {
        x: Math.max(-maxPanX, Math.min(maxPanX, rawX)),
        y: Math.max(-maxPanY, Math.min(maxPanY, rawY)),
      };
      panOffsetRef.current = nextPan;
      setPanOffset(nextPan);
    };

    const handleWindowMouseUp = () => {
      setIsDragging(false);
      const container = canvasContainerRef.current;
      const rect = container ? container.getBoundingClientRect() : null;
      if (rect && rect.width > 0 && rect.height > 0) {
        onPanChangeRef.current?.(
          Math.round((panOffsetRef.current.x / rect.width) * 10000) / 10000,
          Math.round((panOffsetRef.current.y / rect.height) * 10000) / 10000
        );
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [isDragging, zoomScale]);

  // Handle Pan Dragging start on the Canvas
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (drawMode !== 'idle') return;
    if (zoomScale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Click on Canvas to Draw Boundary Vertices or Drop Pins
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (drawMode === 'idle' || !canvasContainerRef.current) return;

    const rect = canvasContainerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Normalize coordinates to 0 - 100% percentage
    const xPct = Math.round(Math.max(2, Math.min(98, (clickX / rect.width) * 100)) * 10) / 10;
    const yPct = Math.round(Math.max(2, Math.min(98, (clickY / rect.height) * 100)) * 10) / 10;

    if (drawMode === 'boundary') {
      const pts = [...(boundaryPoints || [])];
      pts.push({ x: xPct, y: yPct });
      onUpdateBoundary(pts);
    } else if (drawMode === 'pin') {
      const currentPins = [...(pins || [])];
      const nextId = currentPins.length + 1;
      currentPins.push({
        id: nextId,
        label: String(nextId),
        x: xPct,
        y: yPct,
      });
      onUpdatePins(currentPins);
    }
  };

  const handleDeletePin = (pinIdx: number) => {
    const updated = (pins || []).filter((_, i) => i !== pinIdx).map((p, i) => ({ ...p, id: i + 1, label: String(i + 1) }));
    onUpdatePins(updated);
  };

  // Leaflet initialization for live map mode
  useEffect(() => {
    if (viewMode === 'capture') {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
      return;
    }

    let isCancelled = false;

    async function initLeaflet() {
      if (typeof window === 'undefined') return;
      const L = (await import('leaflet')).default;
      if (isCancelled) return;

      const container = document.getElementById(`live-map-${containerId}`);
      if (!container) return;

      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }

      const map = L.map(`live-map-${containerId}`, {
        center: [lat, lng],
        zoom: mapZoom || 15,
        zoomControl: false,
        attributionControl: false,
      });

      const tileUrl =
        viewMode === 'sentinel'
          ? `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-${nearestSentinelYear}_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.jpg`
          : 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';

      const tileLayer = L.tileLayer(tileUrl, {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 20,
        maxNativeZoom: viewMode === 'sentinel' ? 15 : 19,
      }).addTo(map);

      map.on('zoomend', () => {
        onMapZoomChangeRef.current?.(map.getZoom());
      });

      leafletTileRef.current = tileLayer;
      leafletMapRef.current = map;
    }

    initLeaflet();

    return () => {
      isCancelled = true;
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [viewMode, year, lat, lng, containerId, nearestSentinelYear, mapZoom, onMapZoomChange]);

  // Sync leaflet map zoom if mapZoom prop updates externally
  useEffect(() => {
    if (leafletMapRef.current && typeof mapZoom === 'number') {
      if (leafletMapRef.current.getZoom() !== mapZoom) {
        leafletMapRef.current.setZoom(mapZoom);
      }
    }
  }, [mapZoom]);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-2xl select-none transition-all ${
        isFullscreen ? 'fixed inset-4 z-50 h-[calc(100vh-32px)]' : ''
      }`}
      style={{ height: isFullscreen ? 'calc(100vh - 32px)' : height }}
    >
      {/* 1. VIEW MODE A: High-Resolution Authentic Historical Capture Canvas */}
      {viewMode === 'capture' && (
        <div
          ref={canvasContainerRef}
          onClick={handleCanvasClick}
          onMouseDown={handleMouseDown}
          className={`relative w-full h-full overflow-hidden select-none ${
            drawMode !== 'idle'
              ? 'cursor-crosshair'
              : zoomScale > 1
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-default'
          }`}
        >
          {/* Zoomable & Pannable High-Resolution Satellite Image */}
          <div
            className="w-full h-full transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
              transformOrigin: 'center center',
            }}
          >
            <img
              key={`${resolvedImageUrl}-${year}`}
              id="historical-satellite-image"
              data-year={year}
              data-date-label={dateLabel || `Year ${year}`}
              data-resolved-url={resolvedImageUrl}
              src={resolvedImageUrl}
              alt={dateLabel || `Satellite Capture ${year}`}
              className="w-full h-full object-cover filter contrast-105 pointer-events-none select-none transition-opacity duration-150"
              onLoad={() => setIsImageLoading(false)}
              onError={(e: any) => {
                setIsImageLoading(false);
                const apiFallback = `/api/historical-satellite?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&year=${year}&zoom=15`;
                if (!e.target.src.includes('/api/historical-satellite')) {
                  e.target.src = apiFallback;
                }
              }}
            />

            {/* Red Dashed Site Boundary SVG Overlay */}
            {boundaryPoints && boundaryPoints.length > 1 && (
              <svg
                id="site-boundary-svg"
                data-boundary-points={boundaryPoints.length}
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <polygon
                  id="site-boundary-polygon"
                  points={boundaryPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(239, 68, 68, 0.18)"
                  stroke="#EF4444"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray="6 4"
                />
                {/* Vertex Dots while in drawing mode */}
                {drawMode === 'boundary' &&
                  boundaryPoints.map((p, idx) => (
                    <circle
                      key={idx}
                      cx={p.x}
                      cy={p.y}
                      r="1.4"
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth="0.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
              </svg>
            )}

            {/* Numbered Callout Pin Badges */}
            {pins &&
              pins.map((pin, i) => (
                <div
                  key={pin.id || i}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white text-red-600 border-2 border-red-600 font-black text-xs flex items-center justify-center shadow-lg select-none z-20 group"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                >
                  <span>{pin.label || pin.id}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePin(i);
                    }}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] hidden group-hover:flex items-center justify-center cursor-pointer shadow-md"
                    title="Remove pin"
                  >
                    ×
                  </button>
                </div>
              ))}
          </div>

          {/* High-Resolution Satellite Image Loading Spinner Overlay */}
          {isImageLoading && (
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-30 pointer-events-none transition-opacity duration-200">
              <div className="px-4 py-2 rounded-xl bg-slate-900/95 border border-slate-700/80 shadow-2xl flex items-center gap-2.5 text-xs text-slate-200">
                <Loader2 className="w-4 h-4 animate-spin text-[#1A73E8]" />
                <span>Loading High-Resolution Satellite Capture ({year})...</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. VIEW MODE B: Live Leaflet Geospatial Map (Google Satellite or Sentinel-2) */}
      {viewMode !== 'capture' && (
        <div id={`live-map-${containerId}`} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* TOP LEFT: Active Mode Badge & Multi-Provider View Switcher */}
      <div className="absolute top-3.5 left-3.5 z-[1000] flex items-center gap-2 flex-wrap">
        {/* Drawing Mode Helper Badge (Hidden when idle) */}
        {drawMode !== 'idle' && (
          <div className="bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-xs flex items-center gap-2 shadow-lg">
            {drawMode === 'boundary' ? (
              <span className="text-red-400 font-bold flex items-center gap-1.5">
                <PenTool className="w-4 h-4 animate-pulse" />
                <span>Drawing Boundary... Click points on image</span>
              </span>
            ) : (
              <span className="text-amber-400 font-bold flex items-center gap-1.5">
                <MapPin className="w-4 h-4 animate-pulse" />
                <span>Drop Pin Mode... Click image to place Pin #{pins.length + 1}</span>
              </span>
            )}
          </div>
        )}

        {/* View Mode Switcher Pill */}
        <div className="bg-slate-950/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/80 text-[11px] flex items-center gap-1 shadow-lg">
          <button
            type="button"
            onClick={() => setViewMode('capture')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'capture'
                ? 'bg-[#1A73E8] text-white shadow-xs ring-1 ring-white/30'
                : 'text-slate-400 hover:text-white'
            }`}
            title="View authentic historical satellite capture for the selected year"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Archive Capture ({year})</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('google_satellite')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'google_satellite'
                ? 'bg-[#1A73E8] text-white shadow-xs ring-1 ring-white/30'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Switch to live interactive Google Earth satellite tiles"
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>Google Live</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('sentinel')}
            className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'sentinel'
                ? 'bg-[#1A73E8] text-white shadow-xs ring-1 ring-white/30'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Copernicus Sentinel-2 cloudless mosaic"
          >
            <span>Sentinel-2 ({nearestSentinelYear})</span>
          </button>
        </div>
      </div>

      {/* TOP RIGHT: Coordinates Badge, External Google Earth Links & Fullscreen Toggle */}
      <div className="absolute top-3.5 right-3.5 z-[1000] flex items-center gap-2">
        <div className="bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-xs font-mono text-amber-300 shadow-lg">
          {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
        </div>

        <a
          href={`https://earth.google.com/web/@${lat},${lng},1000a,35y,0t,0r`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1.5 bg-blue-950/90 hover:bg-blue-900 backdrop-blur-md text-blue-300 rounded-xl border border-blue-700/80 shadow-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
          title="Open exact coordinates in Google Earth Web"
        >
          <span>Google Earth 3D</span>
          <ExternalLink className="w-3 h-3" />
        </a>

        <a
          href={`https://earthengine.google.com/timelapse/#v=${lat},${lng},15,latLng&t=3.5`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1.5 bg-emerald-950/90 hover:bg-emerald-900 backdrop-blur-md text-emerald-300 rounded-xl border border-emerald-700/80 shadow-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
          title="Open Google Earth Timelapse (1984–Present)"
        >
          <span>Timelapse (1984–Present)</span>
          <ExternalLink className="w-3 h-3" />
        </a>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-1.5 bg-slate-950/90 backdrop-blur-md hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-700/80 shadow-lg cursor-pointer transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* BOTTOM LEFT: Date & Authentic Imagery Source Banner (Matches VVA Format) */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200 shadow-2xl flex items-center gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#1A73E8] animate-pulse" />
        <span className="text-xs font-black text-[#1B2A4A]">
          {dateLabel || `Year ${year}`}
        </span>
        <span className="text-[11px] text-slate-500 font-semibold border-l border-slate-300 pl-2.5">
          {viewMode === 'capture'
            ? sensor
              ? `🛰️ ${sensor}`
              : `Historical Satellite Capture (${year})`
            : viewMode === 'sentinel'
            ? `Copernicus Sentinel-2 (${nearestSentinelYear})`
            : 'Google Earth Live Satellite'}
        </span>
      </div>

      {/* BOTTOM RIGHT: Zoom & Re-center Controls */}
      <div className="absolute bottom-4 right-4 z-[1000] flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            zoomScaleRef.current = 1;
            setZoomScale(1);
            setPanOffset({ x: 0, y: 0 });
            onZoomScaleChangeRef.current?.(1);
            if (leafletMapRef.current) leafletMapRef.current.setView([lat, lng], mapZoom || 15);
          }}
          className="w-9 h-9 rounded-xl bg-slate-950/90 backdrop-blur-md hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700/80 flex items-center justify-center shadow-xl transition-all cursor-pointer"
          title="Reset Zoom & Re-center"
        >
          <Navigation className="w-4 h-4 text-[#C8962E]" />
        </button>
        <button
          type="button"
          onClick={() => {
            if (viewMode === 'capture') {
              const current = zoomScaleRef.current;
              const next = Math.min(4, Math.round((current + 0.25) * 100) / 100);
              if (next !== current) {
                zoomScaleRef.current = next;
                setZoomScale(next);
                onZoomScaleChangeRef.current?.(next);
              }
            } else if (leafletMapRef.current) {
              leafletMapRef.current.zoomIn();
            }
          }}
          className="w-9 h-9 rounded-xl bg-slate-950/90 backdrop-blur-md hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700/80 flex items-center justify-center shadow-xl text-xl font-black transition-all cursor-pointer"
          title="Zoom In (+)"
        >
          +
        </button>
        {viewMode === 'capture' && (
          <div
            className="px-1.5 py-0.5 rounded-lg bg-slate-950/90 backdrop-blur-md border border-slate-700/80 text-[10px] font-black text-slate-300 select-none shadow-xl text-center"
            title="Current Zoom Level"
          >
            {Math.round(zoomScale * 100)}%
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            if (viewMode === 'capture') {
              const current = zoomScaleRef.current;
              const next = Math.max(1, Math.round((current - 0.25) * 100) / 100);
              if (next !== current) {
                zoomScaleRef.current = next;
                setZoomScale(next);
                if (next === 1) setPanOffset({ x: 0, y: 0 });
                onZoomScaleChangeRef.current?.(next);
              }
            } else if (leafletMapRef.current) {
              leafletMapRef.current.zoomOut();
            }
          }}
          className="w-9 h-9 rounded-xl bg-slate-950/90 backdrop-blur-md hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700/80 flex items-center justify-center shadow-xl text-xl font-black transition-all cursor-pointer"
          title="Zoom Out (−)"
        >
          −
        </button>
      </div>

      {/* DRAWING MODE HELPER BANNER */}
      {drawMode !== 'idle' && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-[1000] bg-slate-950/95 backdrop-blur-md border border-amber-500/60 px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-3 text-xs text-amber-200 flex-wrap justify-center">
          <span>
            {drawMode === 'boundary'
              ? `📍 ${boundaryPoints.length} vertices placed. Click points to outline site boundary.`
              : `📌 Click anywhere on satellite capture to drop Pin #${pins.length + 1}`}
          </span>
          {drawMode === 'boundary' && boundaryPoints.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateBoundary(boundaryPoints.slice(0, -1))}
              className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer transition-all shadow"
              title="Undo last placed vertex"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
          )}
          {drawMode === 'boundary' && boundaryPoints.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (onClearBoundary) onClearBoundary();
                else onUpdateBoundary([]);
              }}
              className="px-2.5 py-1 rounded-full bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-700/60 font-bold text-xs flex items-center gap-1 cursor-pointer transition-all shadow"
              title="Remove boundary lines"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Lines</span>
            </button>
          )}
          {onFinishDrawing && (
            <button
              type="button"
              onClick={onFinishDrawing}
              className="px-3.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Done</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
