'use client';

import React, { useEffect, useRef, useState, useId } from 'react';
import { SlideShell } from './SlideShell';
import { ProjectMetadata, ConnectivityPoint, VerifiedLocation } from '@/lib/types';
import {
  fetchLiveNearbyTransit,
  resolveAllTransitTypesForLocation,
  isTransitNameMismatchedForType,
  sanitizeCoordinates,
} from '@/lib/location-service';

interface SlideConnectivityProps {
  metadata: ProjectMetadata;
  location?: VerifiedLocation;
  points: ConnectivityPoint[];
  pageNumber?: number;
  totalPages?: number;
}

const escapeHtml = (str: string) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const LiveSatelliteConnectivityMap: React.FC<{
  siteLat: number;
  siteLng: number;
  siteName: string;
  targetLat: number;
  targetLng: number;
  targetName: string;
  distLabel: string;
  timeLabel?: string;
  transitType: ConnectivityPoint['type'];
  routePolyline?: string;
}> = ({
  siteLat,
  siteLng,
  siteName,
  targetLat,
  targetLng,
  targetName,
  distLabel,
  timeLabel,
  transitType,
  routePolyline,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const isRoad = transitType === 'road';

  useEffect(() => {
    let isCancelled = false;

    async function setupMap() {
      if (typeof window === 'undefined') return;
      const L = (await import('leaflet')).default;
      if (isCancelled) return;

      const el = containerRef.current;
      if (!el) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      (el as any)._leaflet_id = null;

      // Preserve exact geographic coordinates of the transit hub; only nudge slightly if <180m from site
      const dLatRaw = targetLat - siteLat;
      const dLngRaw = targetLng - siteLng;
      const rawDistDeg = Math.hypot(dLatRaw, dLngRaw);

      let effTargetLat = targetLat;
      let effTargetLng = targetLng;
      if (rawDistDeg < 0.0022) {
        const angle = rawDistDeg > 0.0002 ? Math.atan2(dLatRaw, dLngRaw) : -0.52;
        effTargetLat = siteLat + Math.sin(angle) * 0.0032;
        effTargetLng = siteLng + Math.cos(angle) * 0.0032;
      }

      const map = L.map(el, {
        center: [(siteLat + effTargetLat) / 2, (siteLng + effTargetLng) / 2],
        zoom: isRoad ? 15 : 13,
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
      });

      // High-res Google Hybrid Satellite via CORS-enabled local proxy with crossOrigin: true
      L.tileLayer('/api/google-tile?x={x}&y={y}&z={z}&lyrs=y', {
        maxZoom: 20,
        detectRetina: true,
        crossOrigin: true,
      }).addTo(map);

      mapInstanceRef.current = map;

      let activeBounds = L.latLngBounds([
        [siteLat, siteLng],
        [effTargetLat, effTargetLng],
      ]);
      map.fitBounds(activeBounds, {
        paddingTopLeft: [120, 78],
        paddingBottomRight: [120, 78],
        maxZoom: 15,
        animate: false,
      });

      // Build road-aligned route coordinates from Subject Site to Transit Hub
      const dLat = effTargetLat - siteLat;
      const dLng = effTargetLng - siteLng;
      const fallbackPath: [number, number][] = [
        [siteLat, siteLng],
        [siteLat + dLat * 0.45, siteLng + dLng * 0.15],
        [siteLat + dLat * 0.55, siteLng + dLng * 0.85],
        [effTargetLat, effTargetLng],
      ];

      let activeRoutePath: [number, number][] = fallbackPath;
      if (routePolyline) {
        try {
          const parsed = JSON.parse(routePolyline);
          if (Array.isArray(parsed) && parsed.length >= 2) {
            const rawPts = parsed.map((p: any) => {
              const [pLat, pLng] = sanitizeCoordinates(p.lat, p.lng);
              return [pLat, pLng] as [number, number];
            });
            const first = rawPts[0];
            const last = rawPts[rawPts.length - 1];
            const fullPts: [number, number][] = [];
            if (Math.abs(first[0] - siteLat) > 0.00008 || Math.abs(first[1] - siteLng) > 0.00008) {
              fullPts.push([siteLat, siteLng]);
            }
            fullPts.push(...rawPts);
            if (Math.abs(last[0] - effTargetLat) > 0.00008 || Math.abs(last[1] - effTargetLng) > 0.00008) {
              fullPts.push([effTargetLat, effTargetLng]);
            }
            activeRoutePath = fullPts;
          }
        } catch {}
      }

      // White outer casing + High-visibility dotted route line from Site Location to Nearby Transit
      const routeColor =
        transitType === 'road'
          ? '#DC2626'
          : transitType === 'railway'
          ? '#7C3AED'
          : transitType === 'airport'
          ? '#0284C7'
          : transitType === 'bus'
          ? '#059669'
          : '#1D4ED8';

      const outerLine = L.polyline(activeRoutePath, {
        color: '#FFFFFF',
        weight: 6.5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);

      const dottedLine = L.polyline(activeRoutePath, {
        color: routeColor,
        weight: 3.5,
        opacity: 1,
        dashArray: '8, 6',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);

      // Distance + Timing badge offset slightly from route midpoint so the dotted line never cuts through text
      const combinedBadgeText = timeLabel ? `${distLabel} • ${timeLabel}` : distLabel;
      const midLat = (siteLat + effTargetLat) / 2;
      const midLng = (siteLng + effTargetLng) / 2;
      const distIcon = L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: `<div style="width:max-content;transform:translate(14px,-50%);white-space:nowrap;background:#ffffff;border:2px solid #0f172a;color:#0f172a;font-weight:900;font-size:11.5px;padding:3px 10px;border-radius:6px;box-shadow:0 3px 8px rgba(0,0,0,0.5);display:flex;align-items:center;gap:6px;">
          <span style="width:7px;height:7px;border-radius:9999px;background:${routeColor};display:inline-block;flex:none;"></span>
          <span>${escapeHtml(combinedBadgeText)}</span>
        </div>`,
      });
      const distMarker = L.marker([midLat, midLng], {
        icon: distIcon,
        zIndexOffset: 900,
      }).addTo(map);

      // Opposite-side vertical anchoring so Site Badge and Destination Transit Badge NEVER overlap
      const targetIsNorthOfSite = effTargetLat > siteLat;

      // Subject Site Pin Marker at exact [siteLat, siteLng]
      const siteHtml = targetIsNorthOfSite
        ? `<div style="transform:translate(-50%,0%);display:flex;flex-direction:column;align-items:center;white-space:nowrap;">
            <div style="width:12px;height:12px;border-radius:9999px;background:#fbbf24;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.6);margin-bottom:3px;"></div>
            <div class="bg-[#1B2A4A] border-2 border-amber-400 text-white font-extrabold text-[12px] px-3 py-1.5 rounded-md shadow-lg flex items-center gap-2 max-w-[260px]">
              <span style="width:8px;height:8px;border-radius:9999px;background:#fbbf24;display:inline-block;flex:none;"></span>
              <span class="truncate">${escapeHtml(siteName)}</span>
            </div>
          </div>`
        : `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;white-space:nowrap;">
            <div class="bg-[#1B2A4A] border-2 border-amber-400 text-white font-extrabold text-[12px] px-3 py-1.5 rounded-md shadow-lg flex items-center gap-2 max-w-[260px]">
              <span style="width:8px;height:8px;border-radius:9999px;background:#fbbf24;display:inline-block;flex:none;"></span>
              <span class="truncate">${escapeHtml(siteName)}</span>
            </div>
            <div style="width:12px;height:12px;border-radius:9999px;background:#fbbf24;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.6);margin-top:3px;"></div>
          </div>`;

      const siteIcon = L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: siteHtml,
      });
      L.marker([siteLat, siteLng], { icon: siteIcon, zIndexOffset: 1000 }).addTo(map);

      // Destination / Highway / Transit Marker at exact [effTargetLat, effTargetLng]
      const destBadgeClasses = isRoad
        ? 'bg-white/95 border-2 border-red-700 text-slate-950'
        : 'bg-white/95 border-2 border-[#1B2A4A] text-[#DC2626]';
      const destHtml = targetIsNorthOfSite
        ? `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;">
            <div class="${destBadgeClasses} font-black text-[12px] px-3.5 py-1.5 rounded-md shadow-lg text-center leading-tight min-w-[155px] max-w-[260px] whitespace-normal">${escapeHtml(
            targetName
          )}</div>
            <div style="width:12px;height:12px;border-radius:9999px;background:${routeColor};border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.6);margin-top:3px;"></div>
          </div>`
        : `<div style="transform:translate(-50%,0%);display:flex;flex-direction:column;align-items:center;">
            <div style="width:12px;height:12px;border-radius:9999px;background:${routeColor};border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.6);margin-bottom:3px;"></div>
            <div class="${destBadgeClasses} font-black text-[12px] px-3.5 py-1.5 rounded-md shadow-lg text-center leading-tight min-w-[155px] max-w-[260px] whitespace-normal">${escapeHtml(
            targetName
          )}</div>
          </div>`;

      const destIcon = L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: destHtml,
      });
      L.marker([effTargetLat, effTargetLng], { icon: destIcon, zIndexOffset: 950 }).addTo(map);

      // Fetch real road geometry from OSRM so the dotted line follows the exact highway/road network
      fetch(
        `https://router.project-osrm.org/route/v1/driving/${siteLng},${siteLat};${effTargetLng},${effTargetLat}?overview=full&geometries=geojson`
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (isCancelled || !mapInstanceRef.current) return;
          const coords: [number, number][] | undefined =
            data?.routes?.[0]?.geometry?.coordinates?.map((c: [number, number]) => [c[1], c[0]]);
          if (coords && coords.length >= 2) {
            outerLine.setLatLngs(coords);
            dottedLine.setLatLngs(coords);
            const midPoint = coords[Math.floor(coords.length / 2)];
            if (midPoint) {
              distMarker.setLatLng(midPoint);
            }
            activeBounds = L.latLngBounds(coords)
              .extend([siteLat, siteLng])
              .extend([effTargetLat, effTargetLng]);
            mapInstanceRef.current.fitBounds(activeBounds, {
              paddingTopLeft: [120, 78],
              paddingBottomRight: [120, 78],
              maxZoom: 15,
              animate: false,
            });
          }
        })
        .catch(() => {});

      setTimeout(() => {
        if (!isCancelled && mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
          mapInstanceRef.current.fitBounds(activeBounds, {
            paddingTopLeft: [120, 78],
            paddingBottomRight: [120, 78],
            maxZoom: 15,
            animate: false,
          });
        }
      }, 180);
    }

    setupMap();

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (containerRef.current) {
        (containerRef.current as any)._leaflet_id = null;
      }
    };
  }, [siteLat, siteLng, siteName, targetLat, targetLng, targetName, distLabel, timeLabel, transitType, isRoad, routePolyline]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
};

export const SlideConnectivity: React.FC<SlideConnectivityProps> = ({
  metadata,
  location,
  points = [],
  pageNumber,
  totalPages,
}) => {
  const lat = location?.lat || metadata.lat || 28.6369;
  const lng = location?.lng || metadata.lng || 77.3712;
  const formattedAddress = location?.formattedAddress || metadata.address || '';

  const isDefaultShipraMall =
    Math.abs(lat - 28.6369) < 0.002 && Math.abs(lng - 77.3712) < 0.002;

  const [liveTransits, setLiveTransits] = useState<ConnectivityPoint[]>([]);

  useEffect(() => {
    let active = true;
    fetchLiveNearbyTransit(lat, lng, formattedAddress)
      .then((res) => {
        if (active && res && res.length > 0) {
          setLiveTransits(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lat, lng, formattedAddress]);

  // Dynamic region string for road description
  const addressParts = formattedAddress
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const addressFirstPart = addressParts[0] || '';

  // Resolve project / site display name
  const projectName =
    metadata.projectName || addressFirstPart || 'Subject Property';

  const regionLabel = addressParts.length >= 2
    ? addressParts.slice(1, 3).join(', ')
    : metadata.city ? `${metadata.city}, ${metadata.state || ''}` : 'surrounding business districts';

  // Complete verified dictionary for all 5 transit categories (road, metro, railway, airport, bus)
  const allByType = resolveAllTransitTypesForLocation(lat, lng, formattedAddress);
  liveTransits.forEach((lp) => {
    allByType[lp.type] = lp;
  });

  const rawPoints = points.filter((pt) => {
    if (!pt || !pt.name) return false;
    if (
      /Primary Train Transit|National \/ State Highway Corridor|Domestic \/ International Airport|Inter-State Bus Terminal \(ISBT\)|Main Arterial Expressway|Rapid Metro Station/i.test(
        pt.name
      )
    ) {
      return false;
    }
    return true;
  });

  const activeTransits: ConnectivityPoint[] = rawPoints
    .map((pt) => {
      const verifiedForType = allByType[pt.type];
      const isMismatched = isTransitNameMismatchedForType(pt.type, pt.name);
      const isStaleShipra =
        !isDefaultShipraMall &&
        Boolean(
          pt.name &&
            (pt.name.includes('Delhi – Meerut') ||
              pt.name.includes('NH-24') ||
              pt.name.includes('Noida Electronic City') ||
              pt.name.includes('Ghaziabad Junction') ||
              pt.name.includes('Kaushambi ISBT'))
        );

      // Allow up to ~85 km for airports, ~45 km for other transits
      const maxDistDeg = pt.type === 'airport' ? 0.85 : 0.45;
      const ptHasValidLocalCoords =
        typeof pt.lat === 'number' &&
        typeof pt.lng === 'number' &&
        !isNaN(pt.lat) &&
        !isNaN(pt.lng) &&
        Math.abs(pt.lat - lat) < maxDistDeg &&
        Math.abs(pt.lng - lng) < maxDistDeg &&
        !isMismatched;

      if (isMismatched || isStaleShipra || !ptHasValidLocalCoords) {
        if (!verifiedForType) return null;
        const res: ConnectivityPoint = {
          ...pt,
          type: pt.type,
          name: verifiedForType.name,
          distanceKm: verifiedForType.distanceKm,
          travelTime: verifiedForType.travelTime || '6 Mins',
          lat: verifiedForType.lat,
          lng: verifiedForType.lng,
        };
        return res;
      }

      const res: ConnectivityPoint = {
        ...pt,
        distanceKm: pt.distanceKm || verifiedForType?.distanceKm || '2.0 KM',
        travelTime: pt.travelTime || verifiedForType?.travelTime || '6 Mins',
      };
      return res;
    })
    .filter((pt): pt is ConnectivityPoint => pt !== null);

  // Dynamic map dimensions: 420px when single transit, 285px when dual transit to guarantee zero overlap or clipping
  const mapHeightClass = activeTransits.length === 1 ? 'h-[420px]' : 'h-[285px]';

  const getHeadingForType = (type: ConnectivityPoint['type']) => {
    switch (type) {
      case 'road':
        return 'SITE CONNECTIVITY: HIGHWAY / ROAD';
      case 'metro':
        return 'SITE CONNECTIVITY: METRO STATION';
      case 'railway':
        return 'SITE CONNECTIVITY: RAILWAY STATION';
      case 'airport':
        return 'SITE CONNECTIVITY: AIRPORT';
      case 'bus':
        return 'SITE CONNECTIVITY: BUS TERMINAL';
      default:
        return 'SITE CONNECTIVITY: TRANSIT';
    }
  };

  const getBulletForTransit = (pt: ConnectivityPoint) => {
    const dist = pt.distanceKm || '1.5 KM';
    const time = pt.travelTime ? ` (approx. ${pt.travelTime} travel time)` : '';
    if (pt.type === 'road') {
      return (
        <>
          • The <strong className="text-[#1B2A4A]">{projectName}</strong> is directly connected via <strong className="text-[#1B2A4A]">{pt.name}</strong> at a road distance of <strong className="text-slate-900">{dist}</strong>{time} &amp; is accessible from {regionLabel} via 2 Wheelers, 4 Wheelers &amp; Public Transport.
        </>
      );
    }
    if (pt.type === 'metro') {
      return (
        <>
          • The Nearest Metro Station to <strong className="text-[#1B2A4A]">{projectName}</strong> is – <strong className="text-[#1B2A4A]">{pt.name}</strong>, which is about <strong className="text-slate-900">{dist}</strong> away by road{time}.
        </>
      );
    }
    if (pt.type === 'railway') {
      return (
        <>
          • The Nearest Railway Station to <strong className="text-[#1B2A4A]">{projectName}</strong> is – <strong className="text-[#1B2A4A]">{pt.name}</strong>, which is about <strong className="text-slate-900">{dist}</strong> away by road{time}.
        </>
      );
    }
    if (pt.type === 'airport') {
      return (
        <>
          • The Nearest Airport to <strong className="text-[#1B2A4A]">{projectName}</strong> is – <strong className="text-[#1B2A4A]">{pt.name}</strong>, which is about <strong className="text-slate-900">{dist}</strong> away by road{time}.
        </>
      );
    }
    if (pt.type === 'bus') {
      return (
        <>
          • The Nearest Bus Terminal (ISBT) to <strong className="text-[#1B2A4A]">{projectName}</strong> is – <strong className="text-[#1B2A4A]">{pt.name}</strong>, which is about <strong className="text-slate-900">{dist}</strong> away by road{time}.
        </>
      );
    }
    return (
      <>
        • <strong className="text-[#1B2A4A]">{projectName}</strong> is connected via <strong className="text-[#1B2A4A]">{pt.name}</strong>, which is about <strong className="text-slate-900">{dist}</strong> away by road{time}.
      </>
    );
  };

  return (
    <SlideShell
      sectionNumber="01"
      sectionTitle="Project Brief & Scope of Work"
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full justify-start space-y-4 pt-1 font-sans">
        {activeTransits.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-lg bg-slate-50/60 p-8 text-center">
            <p className="text-xs font-bold text-slate-600">
              No Transit Links Selected in Step 4 (Location &amp; Connectivity)
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Use &ldquo;+ Add Transit Link&rdquo; in Step 4 of the Input Wizard to add Highway, Metro, Railway, Airport, or Bus Terminal connectivity panels.
            </p>
          </div>
        ) : (
          activeTransits.map((pt, index) => {
            const verifiedFallback = allByType[pt.type];
            const distLabel = pt.distanceKm || verifiedFallback?.distanceKm || '1.5 KM';
            const timeLabel = pt.travelTime || verifiedFallback?.travelTime || '5 Mins';
            const targetLat =
              typeof pt.lat === 'number' && !isNaN(pt.lat)
                ? pt.lat
                : verifiedFallback?.lat ?? lat - 0.0085;
            const targetLng =
              typeof pt.lng === 'number' && !isNaN(pt.lng)
                ? pt.lng
                : verifiedFallback?.lng ?? lng + 0.0095;

            return (
              <div key={pt.id || `${pt.type}-${index}`} className="w-[98%] mx-auto flex flex-col flex-none">
                {/* Section Subheading (Rigid Table Layout: Prevents Flex Collapsing in Export/Canvas) */}
                <div
                  className="w-full mb-2 flex-none clear-both"
                  style={{
                    display: 'table',
                    width: '100%',
                    height: '26px',
                    minHeight: '26px',
                    tableLayout: 'auto',
                  }}
                >
                  <div style={{ display: 'table-cell', verticalAlign: 'middle', textAlign: 'left' }}>
                    <h2 className="font-heading font-bold text-[13px] uppercase tracking-wider text-[#1B2A4A] m-0 p-0 leading-none">
                      {getHeadingForType(pt.type)}
                    </h2>
                  </div>
                  <div style={{ display: 'table-cell', verticalAlign: 'middle', textAlign: 'right' }}>
                    <span className="inline-block font-sans text-[11.5px] font-semibold text-slate-700 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded shadow-2xs">
                      {distLabel} • {timeLabel}
                    </span>
                  </div>
                </div>

                {/* Large Hybrid Satellite Map Canvas (Framing Real Site Coordinates & Real Nearby Transit Coordinates) */}
                <div
                  className={`relative w-full ${mapHeightClass} rounded-sm overflow-hidden border border-slate-300 shadow-sm bg-slate-900 flex-none`}
                  style={{
                    height: activeTransits.length === 1 ? '420px' : '285px',
                    minHeight: activeTransits.length === 1 ? '420px' : '285px',
                    maxHeight: activeTransits.length === 1 ? '420px' : '285px',
                  }}
                >
                  <LiveSatelliteConnectivityMap
                    siteLat={lat}
                    siteLng={lng}
                    siteName={projectName}
                    targetLat={targetLat}
                    targetLng={targetLng}
                    targetName={pt.name}
                    distLabel={distLabel}
                    timeLabel={timeLabel}
                    transitType={pt.type}
                    routePolyline={pt.routePolyline}
                  />
                </div>

                {/* Clean Write-up Bullet with Comfortable Spacing Below Map */}
                <div className="mt-2.5 px-1 flex-none">
                  <p className="text-[13.5px] text-slate-800 leading-relaxed font-normal">
                    {getBulletForTransit(pt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </SlideShell>
  );
};

