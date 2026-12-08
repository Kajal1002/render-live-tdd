'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Layers, ZoomIn, ZoomOut, Navigation, MapPin } from 'lucide-react';
import { sanitizeCoordinates, INDIA_BOUNDS, isWithinIndia } from '@/lib/location-service';

export interface MapPoint {
  lat: number;
  lng: number;
  label: string;
  draggable?: boolean;
}

export interface RealtimeInteractiveMapProps {
  center: [number, number];
  zoom?: number;
  height?: string;
  mode?: 'single' | 'route';
  
  // Single mode props
  siteMarker?: MapPoint;
  onMarkerDragEnd?: (lat: number, lng: number) => void;
  onMapClick?: (lat: number, lng: number) => void;

  // Route mode props
  origin?: MapPoint;
  destination?: MapPoint;
  travelMode?: 'walking' | 'transit' | 'driving' | 'railway';
  routeWaypoints?: Array<{ lat: number; lng: number }>;
  distanceKm?: string;
  durationText?: string;
  onDestinationDragEnd?: (lat: number, lng: number) => void;
  onMapClickDestination?: (lat: number, lng: number) => void;
  isPinningDestination?: boolean;

  initialMapType?: 'satellite' | 'street' | 'detailed';
  onZoomChange?: (zoom: number) => void;
}

export const RealtimeInteractiveMap: React.FC<RealtimeInteractiveMapProps> = ({
  center,
  zoom = 15,
  height = '320px',
  mode = 'single',
  siteMarker,
  onMarkerDragEnd,
  onMapClick,
  origin,
  destination,
  travelMode = 'walking',
  routeWaypoints = [],
  distanceKm,
  durationText,
  onDestinationDragEnd,
  onMapClickDestination,
  isPinningDestination = false,
  initialMapType = 'satellite',
  onZoomChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerGroupRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const [mapType, setMapType] = useState<'satellite' | 'street' | 'detailed'>(initialMapType);
  const [isLoaded, setIsLoaded] = useState(false);

  // Maintain fresh refs to prevent stale closure bugs
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const isProgrammaticMoveRef = useRef(false);

  const onZoomChangeRef = useRef(onZoomChange);
  useEffect(() => {
    onZoomChangeRef.current = onZoomChange;
  }, [onZoomChange]);

  const onMapClickRef = useRef(onMapClick);
  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  const onMapClickDestinationRef = useRef(onMapClickDestination);
  useEffect(() => {
    onMapClickDestinationRef.current = onMapClickDestination;
  }, [onMapClickDestination]);

  const isPinningDestinationRef = useRef(isPinningDestination);
  useEffect(() => {
    isPinningDestinationRef.current = isPinningDestination;
  }, [isPinningDestination]);

  const onMarkerDragEndRef = useRef(onMarkerDragEnd);
  useEffect(() => {
    onMarkerDragEndRef.current = onMarkerDragEnd;
  }, [onMarkerDragEnd]);

  // Track latest coordinates to initialize map centered on current site
  const centerRef = useRef(center);
  centerRef.current = center;

  // Track coordinates the map has already centered on to prevent jerking/snapping during zoom/pan
  const lastCenteredCoordsRef = useRef<[number, number] | null>(null);
  const lastFittedBoundsKeyRef = useRef<string>('');
  const isUserDraggingRef = useRef(false);
  const singleMarkerInstanceRef = useRef<any>(null);
  const singleMarkerLabelRef = useRef<string>('');

  // Initialize Map
  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (typeof window === 'undefined') return;
      const L = (await import('leaflet')).default;

      if (isCancelled) return;
      const container = containerRef.current;
      if (!container) return;

      // Clean up previous instance if any
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {}
        mapRef.current = null;
      }
      (container as any)._leaflet_id = null;

      const [safeLat, safeLng] = sanitizeCoordinates(centerRef.current[0], centerRef.current[1]);
      const hasInitialCoords = !(safeLat === 0 && safeLng === 0) && isWithinIndia(safeLat, safeLng);
      const initialCenterLat = hasInitialCoords ? safeLat : 20.5937;
      const initialCenterLng = hasInitialCoords ? safeLng : 78.9629;
      const initialZoom = hasInitialCoords ? zoom : 5;

      const indiaBounds = L.latLngBounds(
        [INDIA_BOUNDS.minLat, INDIA_BOUNDS.minLng],
        [INDIA_BOUNDS.maxLat, INDIA_BOUNDS.maxLng]
      );

      const map = L.map(container, {
        center: [initialCenterLat, initialCenterLng],
        zoom: Math.min(19, Math.max(4, initialZoom)),
        minZoom: 4,
        maxZoom: 19,
        maxBounds: indiaBounds,
        maxBoundsViscosity: 0.9,
        zoomControl: false,
        attributionControl: false,
      });

      // Add Tile Layer with Google Hybrid Satellite and Google Detailed Roadmap
      const tileUrl =
        mapType === 'satellite'
          ? 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}'
          : mapType === 'detailed'
          ? 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
          : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const tileLayer = L.tileLayer(tileUrl, {
        subdomains: mapType === 'satellite' || mapType === 'detailed' ? ['0', '1', '2', '3'] : ['a', 'b', 'c'],
        minZoom: 4,
        maxZoom: 19,
        maxNativeZoom: mapType === 'satellite' || mapType === 'detailed' ? 19 : 18,
      }).addTo(map);

      tileLayerRef.current = tileLayer;

      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;
      mapRef.current = map;

      // Click listener: Only trigger destination pin drop when user explicitly toggled Pin Destination in Route mode
      map.on('click', (e: any) => {
        if (mode === 'route' && isPinningDestinationRef.current && onMapClickDestinationRef.current) {
          onMapClickDestinationRef.current(e.latlng.lat, e.latlng.lng);
        }
      });

      // Listen to zoom changes to persist user's preferred zoom (only when user manually zooms)
      map.on('zoomend', () => {
        if (isProgrammaticMoveRef.current) {
          isProgrammaticMoveRef.current = false;
          return;
        }
        const rawZoom = map.getZoom();
        const currentZoom = Math.min(19, Math.max(4, Math.round(rawZoom)));
        if (typeof currentZoom === 'number' && currentZoom !== Math.round(zoomRef.current)) {
          zoomRef.current = currentZoom;
          onZoomChangeRef.current?.(currentZoom);
        }
      });

      setIsLoaded(true);
    }

    initMap();

    return () => {
      isCancelled = true;
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {}
        mapRef.current = null;
      }
      if (containerRef.current) {
        (containerRef.current as any)._leaflet_id = null;
      }
      singleMarkerInstanceRef.current = null;
    };
  }, []);

  // Synchronize map zoom if prop changes externally (e.g. from parent state)
  useEffect(() => {
    if (!mapRef.current || !isLoaded) return;
    if (typeof zoom === 'number' && Math.round(mapRef.current.getZoom()) !== Math.round(zoom)) {
      isProgrammaticMoveRef.current = true;
      mapRef.current.setZoom(zoom);
    }
  }, [zoom, isLoaded]);

  // Switch Tile Layer when mapType changes
  useEffect(() => {
    if (!mapRef.current || !tileLayerRef.current) return;
    import('leaflet').then((L) => {
      if (!mapRef.current) return;
      try {
        mapRef.current.removeLayer(tileLayerRef.current);
      } catch {}
      const tileUrl =
        mapType === 'satellite'
          ? 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}'
          : mapType === 'detailed'
          ? 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
          : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      tileLayerRef.current = L.tileLayer(tileUrl, {
        subdomains: mapType === 'satellite' || mapType === 'detailed' ? ['0', '1', '2', '3'] : ['a', 'b', 'c'],
        minZoom: 4,
        maxZoom: 19,
        maxNativeZoom: mapType === 'satellite' || mapType === 'detailed' ? 19 : 18,
      }).addTo(mapRef.current);
    });
  }, [mapType]);

  // Update Markers, Route & Bounds when data changes
  useEffect(() => {
    if (!isLoaded || !mapRef.current || !layerGroupRef.current) return;

    import('leaflet').then((L) => {
      const map = mapRef.current;
      const group = layerGroupRef.current;
      if (!map || !group) return;

      if (mode === 'single') {
        const rawPt = siteMarker || { lat: center[0], lng: center[1], label: 'Property Site' };
        const [safeLat, safeLng] = sanitizeCoordinates(rawPt.lat, rawPt.lng);
        const hasValidCoords = !(safeLat === 0 && safeLng === 0);

        if (!hasValidCoords) {
          if (!lastCenteredCoordsRef.current) {
            isProgrammaticMoveRef.current = true;
            map.setView([20.5937, 78.9629], 5);
            lastCenteredCoordsRef.current = [20.5937, 78.9629];
          }
          return;
        }

        const pt = {
          lat: safeLat,
          lng: safeLng,
          label: rawPt.label || 'Property Site',
          draggable: rawPt.draggable,
        };

        const createSiteIcon = (label: string) =>
          L.divIcon({
            className: 'custom-site-marker',
            html: `
              <div style="width: max-content; position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
                <div style="background: rgba(254, 226, 226, 0.95); border: 2px solid #EF4444; border-radius: 9999px 9999px 4px 4px; padding: 4px 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); font-size: 11px; font-weight: 900; color: #DC2626; white-space: nowrap; margin-bottom: 3px; backdrop-filter: blur(4px);">
                  🏢 ${label}
                </div>
                <div style="width: 22px; height: 22px; background: #EF4444; border: 3px solid #FFFFFF; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.5); cursor: grab;"></div>
                <div style="width: 8px; height: 8px; background: rgba(0,0,0,0.25); border-radius: 50%; margin-top: -2px; filter: blur(1px);"></div>
              </div>
            `,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          });

        if (singleMarkerInstanceRef.current && group.hasLayer(singleMarkerInstanceRef.current)) {
          // Marker already exists on map: update position in-place if changed externally
          const curLatLng = singleMarkerInstanceRef.current.getLatLng();
          const distDiff = Math.abs(curLatLng.lat - pt.lat) + Math.abs(curLatLng.lng - pt.lng);
          if (distDiff > 0.00002) {
            singleMarkerInstanceRef.current.setLatLng([pt.lat, pt.lng]);
          }
          if (singleMarkerLabelRef.current !== pt.label) {
            singleMarkerLabelRef.current = pt.label;
            singleMarkerInstanceRef.current.setIcon(createSiteIcon(pt.label));
          }
        } else {
          group.clearLayers();
          const siteIcon = createSiteIcon(pt.label);
          singleMarkerLabelRef.current = pt.label;

          const marker = L.marker([pt.lat, pt.lng], {
            icon: siteIcon,
            draggable: pt.draggable !== false,
          }).addTo(group);

          singleMarkerInstanceRef.current = marker;

          marker.on('dragend', (e: any) => {
            const latlng = e.target.getLatLng();
            const [dragSafeLat, dragSafeLng] = sanitizeCoordinates(latlng.lat, latlng.lng);
            lastCenteredCoordsRef.current = [dragSafeLat, dragSafeLng];
            isUserDraggingRef.current = true;
            setTimeout(() => {
              isUserDraggingRef.current = false;
            }, 1200);
            if (onMarkerDragEndRef.current) {
              onMarkerDragEndRef.current(dragSafeLat, dragSafeLng);
            }
          });
        }

        // Center map ONLY if coordinates changed from external source (not during or after user drag)
        if (!isUserDraggingRef.current) {
          const prev = lastCenteredCoordsRef.current;
          const coordsChanged =
            !prev ||
            Math.abs(prev[0] - pt.lat) > 0.00005 ||
            Math.abs(prev[1] - pt.lng) > 0.00005;

          if (coordsChanged) {
            lastCenteredCoordsRef.current = [pt.lat, pt.lng];
            isProgrammaticMoveRef.current = true;
            map.setView([pt.lat, pt.lng], map.getZoom() || zoom);
          }
        }
      } else if (mode === 'route') {
        singleMarkerInstanceRef.current = null;
        group.clearLayers();
        const rawOrig = origin || { lat: center[0], lng: center[1], label: 'Property Site' };
        const [safeOrigLat, safeOrigLng] = sanitizeCoordinates(rawOrig.lat, rawOrigLngSafe(rawOrig.lng));
        function rawOrigLngSafe(lng: any) {
          return lng;
        }

        if (safeOrigLat === 0 && safeOrigLng === 0) return;

        const orig = { lat: safeOrigLat, lng: safeOrigLng, label: rawOrig.label || 'Property Site' };

        // Origin Site Dome Marker
        const originIcon = L.divIcon({
          className: 'custom-origin-dome',
          html: `
            <div style="width: max-content; position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
              <div style="background: rgba(254, 226, 226, 0.95); border: 2px solid #EF4444; border-radius: 14px 14px 4px 4px; padding: 4px 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.35); font-size: 10px; font-weight: 900; color: #DC2626; white-space: nowrap; margin-bottom: 2px;">
                🔴 ${orig.label}
              </div>
              <div style="width: 18px; height: 18px; background: #DC2626; border: 2.5px solid #FFFFFF; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        L.marker([orig.lat, orig.lng], { icon: originIcon }).addTo(group);

        const bounds = L.latLngBounds([[orig.lat, orig.lng]]);

        // Destination Marker
        if (destination && typeof destination.lat === 'number' && typeof destination.lng === 'number') {
          const [destSafeLat, destSafeLng] = sanitizeCoordinates(destination.lat, destination.lng);
          if (!(destSafeLat === 0 && destSafeLng === 0)) {
            const dest = { lat: destSafeLat, lng: destSafeLng, label: destination.label || 'Destination' };

            const destIcon = L.divIcon({
              className: 'custom-dest-badge',
              html: `
                <div style="width: max-content; position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -100%);">
                  <div style="background: #E2E8F0; border: 1.5px solid #475569; border-radius: 6px; padding: 3px 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); font-size: 10px; font-weight: 900; color: #0F172A; white-space: nowrap; margin-bottom: 2px; text-transform: uppercase; letter-spacing: 0.5px;">
                    📍 ${dest.label}
                  </div>
                  <div style="width: 18px; height: 18px; background: #1E3A8A; border: 2.5px solid #FFFFFF; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.4); cursor: grab;"></div>
                </div>
              `,
              iconSize: [0, 0],
              iconAnchor: [0, 0],
            });

            const destMarker = L.marker([dest.lat, dest.lng], {
              icon: destIcon,
              draggable: true,
            }).addTo(group);

            destMarker.on('dragend', (e: any) => {
              const latlng = e.target.getLatLng();
              const [dragDestLat, dragDestLng] = sanitizeCoordinates(latlng.lat, latlng.lng);
              if (onDestinationDragEnd) {
                onDestinationDragEnd(dragDestLat, dragDestLng);
              }
            });

            bounds.extend([dest.lat, dest.lng]);

            // Draw Dotted Route Polyline - sealed directly from Origin Pin to Destination Pin
            const rawPts: [number, number][] = (routeWaypoints && routeWaypoints.length > 0)
              ? routeWaypoints.slice(0, 500).map((p) => {
                  const [wLat, wLng] = sanitizeCoordinates(p.lat, p.lng);
                  return [wLat, wLng] as [number, number];
                })
              : [];

            const sanitizedWaypoints: [number, number][] = [];
            if (rawPts.length > 0) {
              const firstPt = rawPts[0];
              const lastPt = rawPts[rawPts.length - 1];
              if (Math.abs(firstPt[0] - orig.lat) > 0.00008 || Math.abs(firstPt[1] - orig.lng) > 0.00008) {
                sanitizedWaypoints.push([orig.lat, orig.lng]);
              }
              sanitizedWaypoints.push(...rawPts);
              if (Math.abs(lastPt[0] - dest.lat) > 0.00008 || Math.abs(lastPt[1] - dest.lng) > 0.00008) {
                sanitizedWaypoints.push([dest.lat, dest.lng]);
              }
            } else {
              sanitizedWaypoints.push([orig.lat, orig.lng], [dest.lat, dest.lng]);
            }

            // Polyline with Dotted / Dashed Styling
            L.polyline(sanitizedWaypoints, {
              color: '#1E3A8A',
              weight: 4.5,
              dashArray: '8, 8',
              lineCap: 'round',
              lineJoin: 'round',
            }).addTo(group);

            sanitizedWaypoints.forEach((p) => bounds.extend(p));

            // Draw Distance Callout Box at Route Midpoint
            if (sanitizedWaypoints.length >= 2 && distanceKm) {
              const midIndex = Math.floor(sanitizedWaypoints.length / 2);
              const midPoint = sanitizedWaypoints[midIndex];

              const pillHtml = `
                <div style="width: max-content; background: #0F172A; border: 1.5px solid #F59E0B; border-radius: 6px; padding: 2px 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.5); font-size: 10px; font-weight: 900; color: #FDE68A; white-space: nowrap; transform: translate(14px, -50%); display: flex; align-items: center; gap: 4px; pointer-events: none;">
                  <span>${distanceKm}</span>
                  ${durationText ? `<span style="color: #93C5FD;">• ${durationText}</span>` : ''}
                </div>
              `;

              const pillIcon = L.divIcon({
                className: 'custom-distance-pill',
                html: pillHtml,
                iconSize: [0, 0],
                iconAnchor: [0, 0],
              });

              L.marker(midPoint, { icon: pillIcon, interactive: false }).addTo(group);
            }

            const boundsKey = `${orig.lat.toFixed(5)}_${orig.lng.toFixed(5)}_${dest.lat.toFixed(5)}_${dest.lng.toFixed(5)}`;
            if (lastFittedBoundsKeyRef.current !== boundsKey && bounds.isValid()) {
              lastFittedBoundsKeyRef.current = boundsKey;
              isProgrammaticMoveRef.current = true;
              map.fitBounds(bounds, { padding: [45, 45], maxZoom: 16 });
            }
          }
        }
      }
    });
  }, [
    isLoaded,
    mode,
    siteMarker?.lat,
    siteMarker?.lng,
    siteMarker?.label,
    center[0],
    center[1],
    zoom,
    origin?.lat,
    origin?.lng,
    origin?.label,
    destination?.lat,
    destination?.lng,
    destination?.label,
    travelMode,
    routeWaypoints?.length,
    distanceKm,
    durationText,
  ]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-300 shadow-inner isolate z-0" style={{ height }}>
      {/* Map Container using React Ref */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Floating Controls: Layer Toggle */}
      <div
        className="absolute top-2.5 right-2.5 z-[1000] flex items-center gap-1.5 bg-slate-950/85 backdrop-blur-md p-1 rounded-lg border border-slate-700 shadow-md"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMapType('satellite');
          }}
          className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
            mapType === 'satellite'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          🛰️ Satellite
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMapType('detailed');
          }}
          className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
            mapType === 'detailed'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          🏙️ Detailed
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMapType('street');
          }}
          className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer transition-all ${
            mapType === 'street'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          🗺️ Street
        </button>
      </div>

      {/* Zoom Controls */}
      <div
        className="absolute bottom-3 right-3 z-[1000] flex flex-col gap-1 bg-slate-950/85 backdrop-blur-md p-1 rounded-lg border border-slate-700 shadow-md"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            mapRef.current?.zoomIn();
          }}
          className="p-1 text-slate-200 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            mapRef.current?.zoomOut();
          }}
          className="p-1 text-slate-200 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mode / Pinning Status Banner */}
      {isPinningDestination && (
        <div className="absolute top-2.5 left-2.5 z-[1000] bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-1 rounded-md shadow-md animate-pulse flex items-center gap-1 border border-amber-600">
          <MapPin className="w-3 h-3" />
          <span>Click anywhere on map to drop destination pin!</span>
        </div>
      )}

      {/* Interactive Helper Badge */}
      <div className="absolute bottom-2.5 left-2.5 z-[1000] bg-slate-950/80 backdrop-blur-xs text-slate-300 text-[9px] font-medium px-2 py-0.5 rounded border border-slate-800 pointer-events-none select-none">
        {mode === 'route'
          ? 'Movable Map • Drag markers to adjust route • Real-time dotted polyline'
          : 'Movable Map • Drag marker to adjust site location'}
      </div>
    </div>
  );
};
