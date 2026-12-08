import { NextRequest, NextResponse } from 'next/server';
import { getH3Cell, transitSpatialCache } from '@/lib/geo-spatial-grid';
import {
  sanitizeCoordinates,
  calculateHaversineDistance,
  formatTravelDuration,
  isWithinIndia,
} from '@/lib/location-service';
import { findNearbyBusTerminalsFromRegistry } from '@/lib/bus-database';
import { DynamicTransitResponse, NearbyMetroAlternative, ConnectivityPoint } from '@/lib/types';

const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY || process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || 'ad1e3c7e845e469cbb8a137e71c8d108';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLat = searchParams.get('lat');
  const rawLng = searchParams.get('lng');

  if (!rawLat || !rawLng) {
    return NextResponse.json({ error: 'Missing lat or lng parameter' }, { status: 400 });
  }

  const [safeLat, safeLng] = sanitizeCoordinates(parseFloat(rawLat), parseFloat(rawLng));
  if (safeLat === 0 && safeLng === 0) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 });
  }
  if (!isWithinIndia(safeLat, safeLng)) {
    return NextResponse.json(
      { error: 'Strict India-Only mode: coordinates must be within India.' },
      { status: 400 }
    );
  }

  // Stage 1: Uber H3 Spatial Grid Indexing (Resolution 7 ~1.2 km catchment)
  const h3Cell = getH3Cell(safeLat, safeLng, 7);

  // Check in-memory H3 spatial cache
  const refresh = searchParams.get('refresh') === 'true';
  const cached = !refresh ? transitSpatialCache.get(h3Cell) : null;
  if (cached) {
    return NextResponse.json({
      ...cached,
      source: 'cache',
    });
  }

  // Stage 2: Parallel Dynamic Multi-Tier POI Discovery (Esri POI + Nominatim + Overpass + Photon)
  const registryBuses = findNearbyBusTerminalsFromRegistry(safeLat, safeLng, 25);
  const delta = 0.22; // ~24 km bounding box for Nominatim
  const nomViewbox = `${safeLng - delta},${safeLat + delta},${safeLng + delta},${safeLat - delta}`;

  const [
    esriMetroResp,
    esriRailResp,
    esriAirResp,
    photonBusResp,
    esriBusResp,
    nomBusResp,
    overpassRoadResp,
    geoapifyResp,
  ] = await Promise.allSettled([
      // 1. Metro / Subway Stations (High-precision POI category search with spatial proximity)
      fetch(
        `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?category=Metro%20Station,Subway%20Station&sourceCountry=IND&location=${safeLng},${safeLat}&distance=15000&maxLocations=10&f=json`
      )
        .then((r) => r.json())
        .then((d) => d.candidates || [])
        .catch(() => []),

      // 2. Railway Stations (Passenger Railroad Junctions / Stations)
      fetch(
        `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=Railway%20Station&sourceCountry=IND&location=${safeLng},${safeLat}&distance=25000&maxLocations=5&f=json`
      )
        .then((r) => r.json())
        .then((d) => d.candidates || [])
        .catch(() => []),

      // 3. Commercial Passenger Airports
      fetch(
        `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?category=Airport&sourceCountry=IND&location=${safeLng},${safeLat}&distance=55000&maxLocations=5&f=json`
      )
        .then((r) => r.json())
        .then((d) => d.candidates || [])
        .catch(() => []),

      // 4. Intercity Bus Terminals / ISBTs via Photon (Multi-term)
      Promise.all([
        fetch(`https://photon.komoot.io/api/?q=bus+stand&lat=${safeLat}&lon=${safeLng}&limit=5`).then((r) => r.json()).catch(() => ({})),
        fetch(`https://photon.komoot.io/api/?q=bus+station&lat=${safeLat}&lon=${safeLng}&limit=5`).then((r) => r.json()).catch(() => ({})),
        fetch(`https://photon.komoot.io/api/?q=ISBT&lat=${safeLat}&lon=${safeLng}&limit=4`).then((r) => r.json()).catch(() => ({})),
      ])
        .then(([p1, p2, p3]) => [...(p1.features || []), ...(p2.features || []), ...(p3.features || [])])
        .catch(() => []),

      // 5. Intercity Bus Terminals / Bus Stands via Esri
      Promise.all([
        fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?category=Bus%20Station&sourceCountry=IND&location=${safeLng},${safeLat}&distance=25000&maxLocations=5&f=json`).then((r) => r.json()).catch(() => ({})),
        fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=Bus%20Stand&sourceCountry=IND&location=${safeLng},${safeLat}&distance=25000&maxLocations=5&f=json`).then((r) => r.json()).catch(() => ({})),
      ])
        .then(([e1, e2]) => [...(e1.candidates || []), ...(e2.candidates || [])])
        .catch(() => []),

      // 6. OpenStreetMap Verified Bus Stations via Nominatim Bounded Search
      fetch(
        `https://nominatim.openstreetmap.org/search?amenity=bus_station&format=json&viewbox=${nomViewbox}&bounded=1&countrycodes=in&limit=8`,
        { headers: { 'User-Agent': 'VVA-TDD-Studio/1.0 (contact@vvadesignstudio.in)' } }
      )
        .then((r) => r.json())
        .catch(() => []),

      // 7. Major Arterial Road / Expressway Corridor from OpenStreetMap
      (async () => {
        try {
          const roadQuery = `[out:json][timeout:3];way(around:5000,${safeLat},${safeLng})["highway"~"motorway|trunk|primary"]["name"];out center 15;`;
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3500);
          const resp = await fetch(
            `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(roadQuery)}`,
            {
              headers: {
                'User-Agent': 'VVA-TDD-Studio/1.0 (contact@vvadesignstudio.in)',
                Accept: 'application/json',
              },
              signal: controller.signal,
            }
          );
          clearTimeout(timer);
          if (resp.ok) {
            const d = await resp.json();
            return d.elements || [];
          }
        } catch {}
        return [];
      })(),

      // 8. Geoapify Verified Transit Places (Metro, Rail, Bus, Airport)
      (async () => {
        if (!GEOAPIFY_API_KEY) return [];
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 3500);
          const u = `https://api.geoapify.com/v2/places?categories=public_transport.bus,public_transport.train,public_transport.subway,airport&filter=circle:${safeLng},${safeLat},30000&limit=30&apiKey=${GEOAPIFY_API_KEY}`;
          const resp = await fetch(u, { signal: controller.signal });
          clearTimeout(timer);
          if (resp.ok) {
            const d = await resp.json();
            return d.features || [];
          }
        } catch {}
        return [];
      })(),
    ]);

  // Stage 3 & 4: Deduplication, Normalization & Calibrated Travel Time Formatting

  // Helper to format a connectivity point
  const buildPoint = (
    name: string,
    type: ConnectivityPoint['type'],
    lat: number,
    lng: number,
    speedKmH: number,
    color: string,
    line?: string
  ): ConnectivityPoint => {
    const [cLat, cLng] = sanitizeCoordinates(lat, lng);
    const crowKm = calculateHaversineDistance(safeLat, safeLng, cLat, cLng);
    const roadDist = Math.max(0.3, parseFloat((crowKm * 1.25).toFixed(1)));
    const durMins = Math.max(2, Math.round((roadDist / speedKmH) * 60));
    return {
      id: `dyn-${type}-${Date.now()}`,
      type,
      name,
      lat: cLat,
      lng: cLng,
      distanceKm: `${roadDist} KM`,
      travelTime: formatTravelDuration(durMins),
      color,
      verifiedSource: 'Live Global Geospatial Transit Network (H3 Grid Indexed)',
    };
  };

  const rawGeoapify: any[] =
    geoapifyResp.status === 'fulfilled' && Array.isArray(geoapifyResp.value) ? geoapifyResp.value : [];

  // --- 1. METRO STATIONS ---
  const rawMetros: any[] =
    esriMetroResp.status === 'fulfilled' ? esriMetroResp.value : [];
  const metroCandidates: Array<{ name: string; line: string; lat: number; lng: number; distKm: number }> = [];

  rawMetros.forEach((c: any) => {
    if (c.score >= 70 && c.location) {
      const [mLat, mLng] = sanitizeCoordinates(c.location.y, c.location.x);
      const dist = calculateHaversineDistance(safeLat, safeLng, mLat, mLng);
      const cleanName = (c.address || c.name || 'Metro Station').replace(/,\s*India.*$/i, '').trim();
      if (dist <= 25 && /metro|subway|underground|dlr|tube|rapid transit|tram|mrt/i.test(cleanName)) {
        metroCandidates.push({
          name: cleanName,
          line: cleanName.includes('Metro') ? 'Rapid Transit' : 'Metro Line',
          lat: mLat,
          lng: mLng,
          distKm: dist,
        });
      }
    }
  });

  rawGeoapify.forEach((f: any) => {
    const cats: string[] = f.properties?.categories || [];
    if (cats.some((c) => c.includes('subway') || c.includes('metro'))) {
      const [gLng, gLat] = f.geometry?.coordinates || [0, 0];
      const [mLat, mLng] = sanitizeCoordinates(gLat, gLng);
      const dist = calculateHaversineDistance(safeLat, safeLng, mLat, mLng);
      const cleanName = (f.properties?.name || f.properties?.address_line1 || '').replace(/,\s*India.*$/i, '').trim();
      if (dist <= 25 && cleanName && !/^(platform|bay)\s*\d+/i.test(cleanName)) {
        metroCandidates.push({
          name: cleanName.includes('Metro') ? cleanName : `${cleanName} Metro Station`,
          line: 'Rapid Transit Network',
          lat: mLat,
          lng: mLng,
          distKm: dist,
        });
      }
    }
  });

  metroCandidates.sort((a, b) => a.distKm - b.distKm);

  // Deduplicate metro candidates
  const seenMetroNames = new Set<string>();
  const uniqueMetros: typeof metroCandidates = [];
  for (const m of metroCandidates) {
    const norm = m.name.toLowerCase().replace(/metro|station|\(|\)/g, '').trim();
    if (!seenMetroNames.has(norm)) {
      seenMetroNames.add(norm);
      uniqueMetros.push(m);
    }
  }

  const primaryMetro = uniqueMetros[0]
    ? buildPoint(uniqueMetros[0].name, 'metro', uniqueMetros[0].lat, uniqueMetros[0].lng, 20, '#1E88E5', uniqueMetros[0].line)
    : null;

  const nearbyAlternatives = uniqueMetros.slice(0, 5).map((m) => {
    const roadDist = Math.max(0.3, parseFloat((m.distKm * 1.25).toFixed(1)));
    return {
      name: m.name,
      line: m.line,
      lat: m.lat,
      lng: m.lng,
      distanceKm: roadDist,
      formattedDistance: `${roadDist} KM`,
    };
  });

  // --- 2. RAILWAY STATIONS ---
  const rawRails: any[] =
    esriRailResp.status === 'fulfilled' ? esriRailResp.value : [];
  const railCandidates: Array<{ name: string; lat: number; lng: number; distKm: number }> = [];

  rawRails
    .filter((c: any) => c.score >= 70 && c.location)
    .forEach((c: any) => {
      const [rLat, rLng] = sanitizeCoordinates(c.location.y, c.location.x);
      const dist = calculateHaversineDistance(safeLat, safeLng, rLat, rLng);
      const name = (c.address || 'Railway Station').replace(/,\s*India.*$/i, '').trim();
      if (dist <= 45 && /railway|station|junction|terminus|stn|halt/i.test(name)) {
        railCandidates.push({ name, lat: rLat, lng: rLng, distKm: dist });
      }
    });

  rawGeoapify.forEach((f: any) => {
    const cats: string[] = f.properties?.categories || [];
    if (cats.some((c) => c.includes('train') || c.includes('railway'))) {
      const [gLng, gLat] = f.geometry?.coordinates || [0, 0];
      const [rLat, rLng] = sanitizeCoordinates(gLat, gLng);
      const dist = calculateHaversineDistance(safeLat, safeLng, rLat, rLng);
      const name = (f.properties?.name || f.properties?.address_line1 || '').replace(/,\s*India.*$/i, '').trim();
      if (dist <= 45 && name && !/^(platform|bay)\s*\d+/i.test(name)) {
        railCandidates.push({
          name: /railway|station|junction/i.test(name) ? name : `${name} Railway Station`,
          lat: rLat,
          lng: rLng,
          distKm: dist,
        });
      }
    }
  });

  railCandidates.sort((a, b) => a.distKm - b.distKm);

  const primaryRailway = railCandidates[0]
    ? buildPoint(railCandidates[0].name, 'railway', railCandidates[0].lat, railCandidates[0].lng, 22, '#8B5CF6')
    : null;

  // --- 3. AIRPORT ---
  const rawAirports: any[] =
    esriAirResp.status === 'fulfilled' ? esriAirResp.value : [];
  const airCandidates: Array<{ name: string; lat: number; lng: number; distKm: number }> = [];

  rawAirports
    .filter((c: any) => c.score >= 70 && c.location)
    .forEach((c: any) => {
      const [aLat, aLng] = sanitizeCoordinates(c.location.y, c.location.x);
      const dist = calculateHaversineDistance(safeLat, safeLng, aLat, aLng);
      const name = (c.address || 'Airport').replace(/,\s*India.*$/i, '').trim();
      if (dist <= 85 && /airport|aerodrome|airfield/i.test(name)) {
        airCandidates.push({ name, lat: aLat, lng: aLng, distKm: dist });
      }
    });

  rawGeoapify.forEach((f: any) => {
    const cats: string[] = f.properties?.categories || [];
    if (cats.some((c) => c.includes('airport'))) {
      const [gLng, gLat] = f.geometry?.coordinates || [0, 0];
      const [aLat, aLng] = sanitizeCoordinates(gLat, gLng);
      const dist = calculateHaversineDistance(safeLat, safeLng, aLat, aLng);
      const name = (f.properties?.name || f.properties?.address_line1 || '').replace(/,\s*India.*$/i, '').trim();
      if (dist <= 85 && /airport|aerodrome|airfield/i.test(name)) {
        airCandidates.push({ name, lat: aLat, lng: aLng, distKm: dist });
      }
    }
  });

  airCandidates.sort((a, b) => a.distKm - b.distKm);

  // Prioritize international/commercial airport over military airstrip
  const bestAirport =
    airCandidates.find(
      (a) =>
        /international|domestic/i.test(a.name) &&
        !/flying\s*club|safdarjung|air\s*force|station/i.test(a.name)
    ) || airCandidates[0];

  const primaryAirport = bestAirport
    ? buildPoint(bestAirport.name, 'airport', bestAirport.lat, bestAirport.lng, 29.2, '#0EA5E9')
    : null;

  // --- 4. BUS TERMINALS (Multi-Tier: Registry + Nominatim + Esri + Photon) ---
  const allBusCandidates: Array<{ name: string; lat: number; lng: number; distKm: number }> = [];

  // 4a. Verified Major Indian Bus Terminals Registry
  for (const reg of registryBuses) {
    allBusCandidates.push({
      name: reg.name,
      lat: reg.lat,
      lng: reg.lng,
      distKm: reg.distanceKm,
    });
  }

  // 4b. OpenStreetMap Verified Bus Stations from Nominatim
  const rawNomBuses: any[] = nomBusResp.status === 'fulfilled' && Array.isArray(nomBusResp.value) ? nomBusResp.value : [];
  for (const item of rawNomBuses) {
    const bLat = parseFloat(item.lat);
    const bLng = parseFloat(item.lon);
    if (!isNaN(bLat) && !isNaN(bLng) && isWithinIndia(bLat, bLng)) {
      const dist = calculateHaversineDistance(safeLat, safeLng, bLat, bLng);
      const rawName = (item.name || item.display_name?.split(',')[0] || '').trim();
      if (
        dist <= 28 &&
        rawName &&
        !/\bbus\s*(stop|shelter|halt)\b/i.test(rawName) &&
        !/^(platform|bay|gate)\s*\d+/i.test(rawName) &&
        !/travels|tour|courier|booking\s*office|cargo/i.test(rawName)
      ) {
        allBusCandidates.push({ name: rawName, lat: bLat, lng: bLng, distKm: dist });
      }
    }
  }

  // 4c. Esri World Geocoder Bus Candidates
  const rawEsriBuses: any[] = esriBusResp.status === 'fulfilled' && Array.isArray(esriBusResp.value) ? esriBusResp.value : [];
  for (const c of rawEsriBuses) {
    if (c.score >= 70 && c.location) {
      const [eLat, eLng] = sanitizeCoordinates(c.location.y, c.location.x);
      if (isWithinIndia(eLat, eLng)) {
        const dist = calculateHaversineDistance(safeLat, safeLng, eLat, eLng);
        const name = (c.address || 'Bus Stand').replace(/,\s*India.*$/i, '').trim();
        if (
          dist <= 28 &&
          /bus|stand|isbt|terminal|depot|ttmc/i.test(name) &&
          !/\bbus\s*(stop|shelter|halt)\b/i.test(name) &&
          !/travels|tour|courier|booking\s*office|cargo/i.test(name)
        ) {
          allBusCandidates.push({ name, lat: eLat, lng: eLng, distKm: dist });
        }
      }
    }
  }

  // 4d. Photon Komoot OSM Bus Features
  const rawPhotonBuses: any[] = photonBusResp.status === 'fulfilled' && Array.isArray(photonBusResp.value) ? photonBusResp.value : [];
  for (const f of rawPhotonBuses) {
    const [bLng, bLat] = f.geometry?.coordinates || [0, 0];
    if (isWithinIndia(bLat, bLng)) {
      const dist = calculateHaversineDistance(safeLat, safeLng, bLat, bLng);
      const name = f.properties?.name || '';
      if (
        dist <= 28 &&
        /bus|stand|isbt|terminal|depot|ttmc/i.test(name) &&
        !/\bbus\s*(stop|shelter|halt)\b/i.test(name) &&
        !/travels|tour|courier|booking\s*office|cargo/i.test(name) &&
        !/^(platform|bay|gate)\s*\d+/i.test(name)
      ) {
        allBusCandidates.push({ name, lat: bLat, lng: bLng, distKm: dist });
      }
    }
  }

  // 4e. Geoapify Verified Bus Terminals / Depots
  for (const f of rawGeoapify) {
    const cats: string[] = f.properties?.categories || [];
    if (cats.some((c) => c.includes('bus'))) {
      const [gLng, gLat] = f.geometry?.coordinates || [0, 0];
      const [bLat, bLng] = sanitizeCoordinates(gLat, gLng);
      if (isWithinIndia(bLat, bLng)) {
        const dist = calculateHaversineDistance(safeLat, safeLng, bLat, bLng);
        const name = (f.properties?.name || f.properties?.address_line1 || '').replace(/,\s*India.*$/i, '').trim();
        if (
          dist <= 28 &&
          name &&
          !/\bbus\s*(stop|shelter|halt)\b/i.test(name) &&
          !/^(platform|bay|gate)\s*\d+/i.test(name) &&
          !/travels|tour|courier|booking\s*office|cargo/i.test(name) &&
          /bus|stand|isbt|terminal|depot|ttmc/i.test(name)
        ) {
          allBusCandidates.push({ name, lat: bLat, lng: bLng, distKm: dist });
        }
      }
    }
  }

  // Deduplicate bus candidates within 400 meters
  const deduplicatedBuses: typeof allBusCandidates = [];
  for (const candidate of allBusCandidates) {
    const isNearby = deduplicatedBuses.some(
      (b) => calculateHaversineDistance(b.lat, b.lng, candidate.lat, candidate.lng) < 0.4
    );
    if (!isNearby) {
      deduplicatedBuses.push(candidate);
    }
  }

  // Sort strictly by distance ascending
  deduplicatedBuses.sort((a, b) => a.distKm - b.distKm);

  const primaryBus = deduplicatedBuses[0]
    ? buildPoint(deduplicatedBuses[0].name, 'bus', deduplicatedBuses[0].lat, deduplicatedBuses[0].lng, 20, '#10B981')
    : null;

  // --- 5. HIGHWAY / ARTERIAL ROAD ---
  const isGenuineHighway = (name: string): boolean => {
    if (!name || name.trim().length < 2) return false;
    // Exclude commercial establishments, shops, restaurants, cafes, hotels
    if (/cafe|restaurant|hotel|dhaba|resort|petrol|pump|cng|sweets|inn|lodge|guest\s*house|store|mart|bazaar|mall|plaza|hospital|clinic/i.test(name)) {
      return false;
    }
    // Must match authentic highway or arterial road patterns
    return (
      /(?:^|\b)(?:NH|National Highway|SH|State Highway|Expressway|Expwy|NE|Bypass|Bye Pass|Arterial|Flyover|Corridor|Ring Road)(?:\b|\s|\d|-)/i.test(name) ||
      /^(NH|SH|NE)[\s-]*\d+/i.test(name)
    );
  };

  const rawRoads: any[] =
    overpassRoadResp.status === 'fulfilled' ? overpassRoadResp.value : [];
  let primaryRoad: any = null;

  if (rawRoads.length > 0) {
    const roadItems = rawRoads
      .map((el: any) => {
        const rLat = el.lat ?? el.center?.lat;
        const rLng = el.lon ?? el.center?.lon;
        const name = el.tags?.name || el.tags?.ref || '';
        const dist = calculateHaversineDistance(safeLat, safeLng, rLat, rLng);
        return { name, lat: rLat, lng: rLng, distKm: dist };
      })
      .filter((r: any) => Boolean(r.name) && r.distKm <= 15 && isGenuineHighway(r.name))
      .sort((a: any, b: any) => a.distKm - b.distKm);

    if (roadItems[0]) {
      primaryRoad = buildPoint(roadItems[0].name, 'road', roadItems[0].lat, roadItems[0].lng, 20, '#E53935');
    }
  }

  // Fast fallback for highways via Photon if Overpass was throttled or returned empty
  if (!primaryRoad) {
    try {
      const [pRoads1, pRoads2] = await Promise.all([
        fetch(`https://photon.komoot.io/api/?q=highway&lat=${safeLat}&lon=${safeLng}&limit=5`).then((r) => r.json()).catch(() => ({})),
        fetch(`https://photon.komoot.io/api/?q=nh&lat=${safeLat}&lon=${safeLng}&limit=5`).then((r) => r.json()).catch(() => ({})),
      ]);
      const pCandidates = [...(pRoads1.features || []), ...(pRoads2.features || [])]
        .map((f: any) => {
          const [lon, rLat] = f.geometry?.coordinates || [0, 0];
          const name = f.properties?.name || f.properties?.street || '';
          const dist = calculateHaversineDistance(safeLat, safeLng, rLat, lon);
          return { name, lat: rLat, lng: lon, distKm: dist };
        })
        .filter((c) => Boolean(c.name) && c.distKm <= 15 && isGenuineHighway(c.name))
        .sort((a, b) => a.distKm - b.distKm);

      if (pCandidates[0]) {
        primaryRoad = buildPoint(pCandidates[0].name, 'road', pCandidates[0].lat, pCandidates[0].lng, 20, '#E53935');
      }
    } catch {}
  }

  const refineWithOsrm = async (pt: ConnectivityPoint | null): Promise<ConnectivityPoint | null> => {
    if (!pt || typeof pt.lat !== 'number' || typeof pt.lng !== 'number') return pt;
    try {
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${safeLng},${safeLat};${pt.lng},${pt.lat}?overview=false`,
        { signal: AbortSignal.timeout(2500) }
      );
      if (!res.ok) return pt;
      const data = await res.json();
      const route = data?.routes?.[0];
      if (!route || typeof route.distance !== 'number' || typeof route.duration !== 'number') return pt;
      const roadKm = Math.max(0.2, parseFloat((route.distance / 1000).toFixed(1)));
      const urbanMins = Math.max(2, Math.round((route.duration / 60) * 1.6));
      return {
        ...pt,
        distanceKm: `${roadKm} KM`,
        travelTime: formatTravelDuration(urbanMins),
      };
    } catch {
      return pt;
    }
  };

  const [rMetro, rRailway, rRoad, rAirport, rBus] = await Promise.all([
    refineWithOsrm(primaryMetro),
    refineWithOsrm(primaryRailway),
    refineWithOsrm(primaryRoad),
    refineWithOsrm(primaryAirport),
    refineWithOsrm(primaryBus),
  ]);

  const result: DynamicTransitResponse = {
    h3Cell,
    source: 'dynamic_geospatial_pipeline',
    metro: {
      primary: rMetro,
      nearbyAlternatives,
    },
    railway: rRailway,
    road: rRoad,
    airport: rAirport,
    bus: rBus,
  };

  // Cache in Uber H3 spatial cache (TTL 2 hours)
  transitSpatialCache.set(h3Cell, result);

  return NextResponse.json(result);
}
