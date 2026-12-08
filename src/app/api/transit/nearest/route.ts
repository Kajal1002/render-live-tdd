import { NextRequest, NextResponse } from 'next/server';
import { findNearestMetroFromRegistry, findNearbyMetroStationsFromRegistry } from '@/lib/metro-database';
import { sanitizeCoordinates, calculateHaversineDistance } from '@/lib/location-service';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLat = searchParams.get('lat');
  const rawLng = searchParams.get('lng');
  const radiusKm = parseFloat(searchParams.get('radius') || '35');

  if (!rawLat || !rawLng) {
    return NextResponse.json({ error: 'Missing lat or lng parameter' }, { status: 400 });
  }

  const [safeLat, safeLng] = sanitizeCoordinates(parseFloat(rawLat), parseFloat(rawLng));
  if (safeLat === 0 && safeLng === 0) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 });
  }

  // 1. Instant check against comprehensive metro database (0.01ms)
  const registryMetro = findNearestMetroFromRegistry(safeLat, safeLng, radiusKm);
  const nearbyRegistry = findNearbyMetroStationsFromRegistry(safeLat, safeLng, 15);

  // 2. Server-side live Overpass query for global locations, newly built extensions, or international cities
  let liveMetroCandidates: Array<{
    name: string;
    lat: number;
    lng: number;
    line?: string;
    system?: string;
    distKm: number;
  }> = [];

  // Query Overpass server-side (bypassing browser CORS) with 4s timeout
  try {
    const overpassQuery = `[out:json][timeout:4];(
      node(around:20000,${safeLat},${safeLng})["station"~"subway|light_rail|monorail"]["name"];
      node(around:20000,${safeLat},${safeLng})["railway"="subway_entrance"]["name"];
      node(around:20000,${safeLat},${safeLng})["railway"="station"]["subway"="yes"]["name"];
      way(around:20000,${safeLat},${safeLng})["station"~"subway|light_rail"]["name"];
    );out center 25;`;

    const endpoints = [
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`,
      `https://overpass.kumi.systems/api/interpreter?data=${encodeURIComponent(overpassQuery)}`,
    ];

    for (const url of endpoints) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3500);
        const resp = await fetch(url, {
          headers: {
            'User-Agent': 'VVA-TDD-Studio/1.0 (contact@vvadesignstudio.in)',
            'Accept': 'application/json',
          },
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data.elements) && data.elements.length > 0) {
            data.elements.forEach((el: any) => {
              const elLat = el.lat ?? el.center?.lat;
              const elLng = el.lon ?? el.center?.lon;
              const rawName = el.tags?.name || el.tags?.['name:en'] || '';
              if (elLat && elLng && rawName) {
                const dist = calculateHaversineDistance(safeLat, safeLng, elLat, elLng);
                liveMetroCandidates.push({
                  name: rawName.includes('Metro') ? rawName : `${rawName} Metro Station`,
                  lat: elLat,
                  lng: elLng,
                  line: el.tags?.line || el.tags?.network || 'Rapid Transit',
                  system: el.tags?.network || el.tags?.operator || 'Mass Rapid Transit',
                  distKm: dist,
                });
              }
            });
            break;
          }
        }
      } catch {}
    }
  } catch {}

  // 3. Fallback: If no stations found in registry or Overpass, query Photon for subway/metro POIs
  if (liveMetroCandidates.length === 0 && (!registryMetro || !registryMetro.isWithinUrbanRadius)) {
    try {
      const photonUrl = `https://photon.komoot.io/api/?q=metro+station&lat=${safeLat}&lon=${safeLng}&limit=5`;
      const pResp = await fetch(photonUrl);
      if (pResp.ok) {
        const pData = await pResp.json();
        for (const f of pData.features || []) {
          const [lon, lat] = f.geometry?.coordinates || [0, 0];
          const name = f.properties?.name || '';
          if (lat && lon && name) {
            const dist = calculateHaversineDistance(safeLat, safeLng, lat, lon);
            liveMetroCandidates.push({
              name: name.includes('Metro') ? name : `${name} Metro Station`,
              lat,
              lng: lon,
              line: f.properties?.city ? `${f.properties.city} Metro` : 'Metro Line',
              system: 'Regional Transit',
              distKm: dist,
            });
          }
        }
      }
    } catch {}
  }

  // 4. Merge candidates with registry results
  const allCandidates: Array<{
    name: string;
    line: string;
    system: string;
    lat: number;
    lng: number;
    haversineDist: number;
    roadDistKm: number;
    travelTime: string;
    source: string;
  }> = [];

  if (registryMetro && registryMetro.isWithinUrbanRadius) {
    const rawDist = calculateHaversineDistance(safeLat, safeLng, registryMetro.lat, registryMetro.lng);
    allCandidates.push({
      name: `${registryMetro.name} (${registryMetro.line})`,
      line: registryMetro.line,
      system: registryMetro.system,
      lat: registryMetro.lat,
      lng: registryMetro.lng,
      haversineDist: rawDist,
      roadDistKm: registryMetro.distanceKm,
      travelTime: registryMetro.estimatedTravelTime,
      source: 'Verified National Metro Registry',
    });
  }

  liveMetroCandidates.forEach((lm) => {
    const roadDist = Math.max(0.4, parseFloat((lm.distKm * 1.22).toFixed(1)));
    let mins = Math.round(roadDist * 2.5);
    if (roadDist < 1.0) mins = Math.max(2, Math.round(roadDist * 3));
    allCandidates.push({
      name: lm.line ? `${lm.name} (${lm.line})` : lm.name,
      line: lm.line || 'Metro Line',
      system: lm.system || 'Mass Rapid Transit',
      lat: lm.lat,
      lng: lm.lng,
      haversineDist: lm.distKm,
      roadDistKm: roadDist,
      travelTime: `${mins} Mins`,
      source: 'OpenStreetMap Live Rapid Transit Network',
    });
  });

  // Sort by true haversine distance ascending
  allCandidates.sort((a, b) => a.haversineDist - b.haversineDist);

  const best = allCandidates[0] || null;

  return NextResponse.json({
    success: true,
    origin: { lat: safeLat, lng: safeLng },
    nearestMetro: best,
    hasMetroWithinRadius: Boolean(best && best.haversineDist <= radiusKm),
    nearbyStations: nearbyRegistry,
  });
}
