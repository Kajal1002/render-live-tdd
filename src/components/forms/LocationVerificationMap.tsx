import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { VerifiedLocation, ConnectivityPoint, HistoricalImageryItem, NearbyMetroAlternative } from '@/lib/types';
import {
  MapPin,
  Search,
  CheckCircle2,
  AlertCircle,
  Navigation,
  ShieldCheck,
  Plus,
  Trash2,
  Sparkles,
  Activity,
  Layers,
  Footprints,
  Car,
  Train,
  Route,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pin,
  Loader2,
  Info,
  CornerDownRight,
  RefreshCw,
} from 'lucide-react';
import {
  geocodeLocation,
  getSatelliteImageUrl,
  testGoogleMapsApiKey,
  generateTransitPoints,
  fetchLiveNearbyTransit,
  resolveAllTransitTypesForLocation,
  isTransitNameMismatchedForType,
  generateTimelineMilestones,
  computeTransitRoute,
  searchLocationAutocomplete,
  reverseGeocodeCoordinates,
  calculateHaversineDistance,
  AutocompleteSuggestion,
  RouteCalculationResult,
  sanitizeCoordinates,
  resolvePreciseTransitCoordinates,
} from '@/lib/location-service';
import { findNearbyMetroStationsFromRegistry } from '@/lib/metro-database';
import { RealtimeInteractiveMap, MapPoint } from './RealtimeInteractiveMap';

interface LocationVerificationMapProps {
  location: VerifiedLocation;
  projectName?: string;
  onUpdateLocation: (
    updatedLocation: VerifiedLocation,
    transitPoints?: ConnectivityPoint[],
    timelineMilestones?: HistoricalImageryItem[]
  ) => void;
}

export const LocationVerificationMap: React.FC<LocationVerificationMapProps> = ({
  location,
  projectName = 'Subject Property',
  onUpdateLocation,
}) => {
  // Helper to get concise display name for the site (never stuck on default projectName)
  const getInitialSiteName = () => {
    if (location.formattedAddress) {
      return location.formattedAddress.split(',')[0].trim();
    }
    return projectName || 'Subject Property';
  };
  const [siteDisplayName, setSiteDisplayName] = useState<string>(getInitialSiteName());

  // Top Location Search & Autocomplete
  const [searchQuery, setSearchQuery] = useState(location.formattedAddress || '');
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchSuggestions, setSearchSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const searchDebounceRef = useRef<any>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // API Diagnostics
  const [apiDiag, setApiDiag] = useState<any>(null);
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [showApiDrawer, setShowApiDrawer] = useState(false);
  const [autoGenSuccess, setAutoGenSuccess] = useState(false);

  // Maintain fresh location ref synchronously and in useEffect so zoom callbacks never read stale location
  const locationRef = useRef(location);
  locationRef.current = location;

  const handleZoomChange = useCallback((newZoom: number) => {
    const currentLoc = locationRef.current;
    const currentZoom = Math.round(currentLoc?.mapZoom || 15);
    const clampedNew = Math.min(19, Math.max(4, Math.round(newZoom)));
    if (!currentLoc || currentZoom === clampedNew) return;
    const updated = {
      ...currentLoc,
      mapZoom: clampedNew,
    };
    locationRef.current = updated;
    onUpdateLocation(updated, latestTransitsRef.current);
  }, [onUpdateLocation]);

  // Helper to select the most relevant transit point for a given travel mode or category
  const selectBestTransitForMode = (
    mode: 'walking' | 'transit' | 'driving' | 'railway' | 'road' | 'metro' | 'airport' | 'bus',
    transitList: ConnectivityPoint[],
    customLat?: number,
    customLng?: number
  ): ConnectivityPoint | null => {
    const targetType: ConnectivityPoint['type'] =
      mode === 'walking' || mode === 'transit' || mode === 'metro'
        ? 'metro'
        : mode === 'driving' || mode === 'road'
        ? 'road'
        : mode === 'railway'
        ? 'railway'
        : mode === 'airport'
        ? 'airport'
        : mode === 'bus'
        ? 'bus'
        : 'metro';

    const originLat = typeof customLat === 'number' && !isNaN(customLat) ? customLat : location.lat;
    const originLng = typeof customLng === 'number' && !isNaN(customLng) ? customLng : location.lng;

    const allByType = resolveAllTransitTypesForLocation(
      originLat,
      originLng,
      location.formattedAddress
    );

    const allByTarget = allByType[targetType];
    const baseDist = allByTarget && allByTarget.lat && allByTarget.lng
      ? calculateHaversineDistance(originLat, originLng, allByTarget.lat, allByTarget.lng)
      : 999;

    const candidates: ConnectivityPoint[] = [];
    if (allByTarget && allByTarget.lat && allByTarget.lng) candidates.push(allByTarget);

    if (liveByTypeRef.current?.[targetType]) {
      const livePt = liveByTypeRef.current[targetType];
      if (livePt && livePt.lat && livePt.lng) {
        const d = calculateHaversineDistance(originLat, originLng, livePt.lat, livePt.lng);
        if (d <= baseDist + 2.5) candidates.push(livePt);
      }
    }

    (transitList || [])
      .filter((p) => p.type === targetType && typeof p.lat === 'number' && typeof p.lng === 'number')
      .forEach((p) => {
        const d = calculateHaversineDistance(originLat, originLng, p.lat as number, p.lng as number);
        if (d <= baseDist + 2.5) candidates.push(p);
      });

    if (candidates.length === 0) {
      if (allByType[targetType] && allByType[targetType]?.lat && allByType[targetType]?.lng) {
        return allByType[targetType]!;
      }
      return null;
    }

    let best = candidates[0];
    let minDist = Infinity;
    for (const c of candidates) {
      if (!c.lat || !c.lng) continue;
      const d = calculateHaversineDistance(originLat, originLng, c.lat, c.lng);
      if (d < minDist) {
        minDist = d;
        best = c;
      }
    }
    return best;
  };

  // Transit Points Reactive State (drives Quick Hubs and active mode snapping)
  const [transitPointsList, setTransitPointsList] = useState<ConnectivityPoint[]>(location.transitPoints || []);

  useEffect(() => {
    if (Array.isArray(location.transitPoints) && location.transitPoints.length > 0) {
      setTransitPointsList(location.transitPoints);
    }
  }, [location.transitPoints]);

  // Route Builder States (Two Boxes: Site & Destination)
  const [siteSearchQuery, setSiteSearchQuery] = useState(location.formattedAddress || siteDisplayName);
  const [siteCoords, setSiteCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: location.lat,
    lng: location.lng,
    label: siteDisplayName,
  });
  const [siteSuggestions, setSiteSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [showSiteSuggestions, setShowSiteSuggestions] = useState(false);
  const siteDebounceRef = useRef<any>(null);
  const siteContainerRef = useRef<HTMLDivElement>(null);

  // Mode & Calculation
  const [selectedTransitIdx, setSelectedTransitIdx] = useState<number>(0);
  const [selectedMode, setSelectedMode] = useState<'walking' | 'transit' | 'driving' | 'railway'>('transit');
  const [selectedCategory, setSelectedCategory] = useState<
    'walking' | 'road' | 'metro' | 'railway' | 'airport' | 'bus'
  >('metro');
  const [hasWalkway, setHasWalkway] = useState<boolean>(true);
  const [routeResult, setRouteResult] = useState<RouteCalculationResult | null>(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState<boolean>(false);
  const [routeSaveSuccess, setRouteSaveSuccess] = useState<boolean>(false);

  // Maintain complete dictionary of verified transit categories for current location
  const liveByTypeRef = useRef<Partial<Record<ConnectivityPoint['type'], ConnectivityPoint>>>(
    resolveAllTransitTypesForLocation(location.lat, location.lng, location.formattedAddress)
  );

  // Destination Box (Transit Point or Custom Pin)
  const initialTransit =
    selectBestTransitForMode('metro', location.transitPoints || []) ||
    (location.transitPoints || [])[0];

  const [destSearchQuery, setDestSearchQuery] = useState(
    initialTransit ? initialTransit.name : ''
  );
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: initialTransit?.lat || (location.lat ? location.lat - 0.012 : 0),
    lng: initialTransit?.lng || (location.lng ? location.lng + 0.008 : 0),
    label: initialTransit ? initialTransit.name : (location.formattedAddress ? 'Nearby Landmark' : ''),
  });
  const [destSuggestions, setDestSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const destDebounceRef = useRef<any>(null);
  const destContainerRef = useRef<HTMLDivElement>(null);
  const [isPinningDestination, setIsPinningDestination] = useState(false);
  const [dynamicNearbyMetros, setDynamicNearbyMetros] = useState<NearbyMetroAlternative[]>([]);

  // Interactive Single Map Site Pin Coordinates (firmly locked, updated immediately on drag)
  const [sitePinCoords, setSitePinCoords] = useState<{ lat: number; lng: number }>({
    lat: location.lat,
    lng: location.lng,
  });

  // Keep sitePinCoords synchronized with incoming external location prop updates
  useEffect(() => {
    if (location.lat && location.lng) {
      setSitePinCoords((prev) => {
        if (Math.abs(prev.lat - location.lat) < 0.00001 && Math.abs(prev.lng - location.lng) < 0.00001) {
          return prev;
        }
        return { lat: location.lat, lng: location.lng };
      });
    }
  }, [location.lat, location.lng]);

  // Memoized stable references for interactive maps to prevent unnecessary Leaflet re-renders
  const singleCenter = useMemo<[number, number]>(() => {
    return sanitizeCoordinates(sitePinCoords.lat, sitePinCoords.lng);
  }, [sitePinCoords.lat, sitePinCoords.lng]);

  const singleMarker = useMemo<MapPoint>(() => {
    const [safeLat, safeLng] = sanitizeCoordinates(sitePinCoords.lat, sitePinCoords.lng);
    return {
      lat: safeLat,
      lng: safeLng,
      label: siteDisplayName,
      draggable: true,
    };
  }, [sitePinCoords.lat, sitePinCoords.lng, siteDisplayName]);

  const routeCenter = useMemo<[number, number]>(() => {
    return sanitizeCoordinates(siteCoords.lat, siteCoords.lng);
  }, [siteCoords.lat, siteCoords.lng]);

  const routeOrigin = useMemo<MapPoint>(() => {
    const [safeLat, safeLng] = sanitizeCoordinates(siteCoords.lat, siteCoords.lng);
    return {
      lat: safeLat,
      lng: safeLng,
      label: siteCoords.label,
    };
  }, [siteCoords.lat, siteCoords.lng, siteCoords.label]);

  const routeDestination = useMemo<MapPoint>(() => {
    const [safeLat, safeLng] = sanitizeCoordinates(destCoords.lat, destCoords.lng);
    return {
      lat: safeLat,
      lng: safeLng,
      label: destCoords.label,
    };
  }, [destCoords.lat, destCoords.lng, destCoords.label]);

  // Discover metro stations: dynamic geospatial pipeline results first, registry fallback second
  const nearbyMetroOptions = useMemo(() => {
    if (dynamicNearbyMetros && dynamicNearbyMetros.length > 0) {
      return dynamicNearbyMetros;
    }
    const [safeLat, safeLng] = sanitizeCoordinates(siteCoords.lat, siteCoords.lng);
    return findNearbyMetroStationsFromRegistry(safeLat, safeLng, 15).slice(0, 5);
  }, [dynamicNearbyMetros, siteCoords.lat, siteCoords.lng]);

  // Global click-outside & Escape key listeners to close autocomplete recommendations
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setShowSearchSuggestions(false);
      }
      if (siteContainerRef.current && !siteContainerRef.current.contains(target)) {
        setShowSiteSuggestions(false);
      }
      if (destContainerRef.current && !destContainerRef.current.contains(target)) {
        setShowDestSuggestions(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSearchSuggestions(false);
        setShowSiteSuggestions(false);
        setShowDestSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Sync siteCoords and siteDisplayName when location coordinates change from outside
  useEffect(() => {
    const name = location.formattedAddress
      ? location.formattedAddress.split(',')[0].trim()
      : projectName || 'Subject Property';
    setSiteDisplayName(name);
    if (location.formattedAddress) {
      setSearchQuery(location.formattedAddress);
      setSiteSearchQuery(location.formattedAddress);
    } else if (!siteSearchQuery) {
      setSiteSearchQuery(name);
    }
    setSiteCoords((prev) => {
      if (prev.lat === location.lat && prev.lng === location.lng && prev.label === name) {
        return prev;
      }
      return { lat: location.lat, lng: location.lng, label: name };
    });

    if (location.lat && location.lng) {
      const [safeLat, safeLng] = sanitizeCoordinates(location.lat, location.lng);
      const bestTarget = selectBestTransitForMode(selectedCategory, location.transitPoints || [], safeLat, safeLng);
      if (bestTarget && typeof bestTarget.lat === 'number' && typeof bestTarget.lng === 'number') {
        const curDestDist = destCoords.lat && destCoords.lng ? calculateHaversineDistance(safeLat, safeLng, destCoords.lat, destCoords.lng) : 999;
        const targetDist = calculateHaversineDistance(safeLat, safeLng, bestTarget.lat, bestTarget.lng);
        if (curDestDist > targetDist + 1.2 || curDestDist > 10) {
          setDestSearchQuery(bestTarget.name);
          setDestCoords({ lat: bestTarget.lat, lng: bestTarget.lng, label: bestTarget.name });
        }
      }
    }
  }, [location.lat, location.lng, location.formattedAddress, projectName, selectedCategory]);

  // Keep a ref to latest transitPoints so async Overpass updates never bring back deleted transits
  const latestTransitsRef = useRef<ConnectivityPoint[]>(location.transitPoints || []);
  latestTransitsRef.current = location.transitPoints || [];

  const mergeLiveTransits = (
    liveTransits: ConnectivityPoint[],
    fallbackBase?: ConnectivityPoint[]
  ): ConnectivityPoint[] => {
    const allByType = resolveAllTransitTypesForLocation(
      location.lat,
      location.lng,
      location.formattedAddress
    );
    liveTransits.forEach((lp) => {
      allByType[lp.type] = lp;
    });
    liveByTypeRef.current = allByType;

    const currentList =
      latestTransitsRef.current && latestTransitsRef.current.length > 0
        ? latestTransitsRef.current
        : fallbackBase || [];
    if (currentList.length === 0) return [];

    return currentList.map((existing) => {
      const exactMatch = allByType[existing.type];
      if (exactMatch) {
        return { ...exactMatch, id: existing.id };
      }
      return existing;
    });
  };

  const lastHealedCoordsRef = useRef<string>('');
  const lastFetchedCoordsRef = useRef<string>('');

  // Auto-heal mismatched transit names/coords and fetch live nearby transits on mount/coord change
  useEffect(() => {
    if (!location.lat || !location.lng || (location.lat === 0 && location.lng === 0)) {
      return;
    }

    const [safeLat, safeLng] = sanitizeCoordinates(location.lat, location.lng);
    if (location.lat !== safeLat || location.lng !== safeLng) {
      onUpdateLocation({ ...location, lat: safeLat, lng: safeLng }, location.transitPoints);
      return;
    }

    const coordsKey = `${safeLat.toFixed(4)}_${safeLng.toFixed(4)}`;
    if (lastFetchedCoordsRef.current === coordsKey && transitPointsList && transitPointsList.length > 1) {
      return;
    }
    lastFetchedCoordsRef.current = coordsKey;

    let isMounted = true;
    fetchLiveNearbyTransit(safeLat, safeLng, location.formattedAddress)
      .then((liveTransits) => {
        if (!isMounted || !liveTransits || liveTransits.length === 0) return;
        if ((liveTransits as any).nearbyAlternatives && Array.isArray((liveTransits as any).nearbyAlternatives)) {
          setDynamicNearbyMetros((liveTransits as any).nearbyAlternatives);
        }
        const nextByType: Partial<Record<ConnectivityPoint['type'], ConnectivityPoint>> = {};
        liveTransits.forEach((lp) => {
          nextByType[lp.type] = lp;
        });
        liveByTypeRef.current = nextByType;

        // Auto-switch category if selectedCategory does not exist in this geography
        const hasCategory = liveTransits.some((t) => t.type === selectedCategory);
        let activeCat = selectedCategory;
        if (!hasCategory && liveTransits.length > 0) {
          activeCat = liveTransits[0]?.type || 'road';
          setSelectedCategory(activeCat);
          setSelectedMode(activeCat === 'road' ? 'driving' : activeCat === 'railway' ? 'railway' : 'transit');
        }

        setTransitPointsList(liveTransits);
        latestTransitsRef.current = liveTransits;
        onUpdateLocation({ ...locationRef.current, transitPoints: liveTransits }, liveTransits);

        const bestTarget = selectBestTransitForMode(activeCat, liveTransits, safeLat, safeLng);
        if (bestTarget && typeof bestTarget.lat === 'number' && typeof bestTarget.lng === 'number') {
          setDestSearchQuery(bestTarget.name);
          setDestCoords({ lat: bestTarget.lat, lng: bestTarget.lng, label: bestTarget.name });
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [location.lat, location.lng, location.formattedAddress]);

  // Initial API Key Test
  useEffect(() => {
    testGoogleMapsApiKey().then((res) => setApiDiag(res));
  }, []);

  const handleTestApi = async () => {
    setIsTestingApi(true);
    const res = await testGoogleMapsApiKey();
    setApiDiag(res);
    setIsTestingApi(false);
    setShowApiDrawer(true);
  };

  // Live Autocomplete for Top Location Search
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchSuggestions([]);
      return;
    }

    searchDebounceRef.current = setTimeout(async () => {
      setIsLoadingSuggestions(true);
      const results = await searchLocationAutocomplete(searchQuery);
      setSearchSuggestions(results);
      setIsLoadingSuggestions(false);
      setShowSearchSuggestions(results.length > 0);
    }, 300);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchQuery]);

  // Unified helper to apply a discovered site location, resolve genuine transits, and auto-align destination
  const applyDiscoveredLocationAndTransits = async (
    lat: number,
    lng: number,
    address: string,
    mainName: string,
    source: string
  ) => {
    const [safeLat, safeLng] = sanitizeCoordinates(lat, lng);
    setSitePinCoords({ lat: safeLat, lng: safeLng });
    setSiteDisplayName(mainName);
    setSearchQuery(address);
    setSiteSearchQuery(address);
    setSiteCoords({ lat: safeLat, lng: safeLng, label: mainName });

    // 1. Fetch live nearby verified transits via 4-stage geospatial pipeline
    const liveTransits = await fetchLiveNearbyTransit(safeLat, safeLng, address);
    const transits = liveTransits && liveTransits.length > 0 ? liveTransits : generateTransitPoints(safeLat, safeLng, address);
    latestTransitsRef.current = transits;
    setTransitPointsList(transits);
    if ((liveTransits as any)?.nearbyAlternatives) {
      setDynamicNearbyMetros((liveTransits as any).nearbyAlternatives);
    }

    const nextByType: Partial<Record<ConnectivityPoint['type'], ConnectivityPoint>> = {};
    transits.forEach((t) => {
      nextByType[t.type] = t;
    });
    liveByTypeRef.current = nextByType;

    // 2. Auto-switch category if selectedCategory does not exist in this geography (e.g. Kangra has no metro)
    const hasCategory = transits.some((t) => t.type === selectedCategory);
    let activeCategory = selectedCategory;
    if (!hasCategory && transits.length > 0) {
      activeCategory = transits[0].type;
      setSelectedCategory(activeCategory);
      setSelectedMode(activeCategory === 'road' ? 'driving' : activeCategory === 'railway' ? 'railway' : 'transit');
    }

    // 3. Automatically sync Box 2 destination to closest genuine transit of active category
    const target = selectBestTransitForMode(activeCategory, transits, safeLat, safeLng);
    if (target && target.lat && target.lng) {
      setDestSearchQuery(target.name);
      setDestCoords({
        lat: target.lat,
        lng: target.lng,
        label: target.name,
      });
      const idx = transits.findIndex((p) => p.id === target.id);
      if (idx >= 0) setSelectedTransitIdx(idx);
    }

    const timeline = generateTimelineMilestones(safeLat, safeLng, mainName, location.mapZoom || 15);
    const updatedLoc: VerifiedLocation = {
      ...locationRef.current,
      lat: safeLat,
      lng: safeLng,
      formattedAddress: address,
      geocodedSource: source,
      transitPoints: transits,
      retrievalTimestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      isConfirmed: true,
    };
    locationRef.current = updatedLoc;
    onUpdateLocation(updatedLoc, transits, timeline);
    setAutoGenSuccess(true);
    setTimeout(() => setAutoGenSuccess(false), 5000);
  };

  // Handle selecting an autocomplete suggestion for Main Site Location
  const handleSelectSearchSuggestion = async (item: AutocompleteSuggestion) => {
    setShowSearchSuggestions(false);
    const mainName = item.name || item.description?.split(',')[0]?.trim() || 'Selected Location';
    const fullAddress = item.description
      ? item.description.toLowerCase().startsWith(item.name.toLowerCase())
        ? item.description
        : `${item.name}, ${item.description}`
      : item.name;
    setIsGeocoding(true);
    setSearchError(null);

    try {
      let lat = item.lat;
      let lng = item.lng;
      let address = fullAddress;

      // If coordinates are 0 (e.g. from Google Place ID), geocode it
      if (!lat || !lng) {
        const geo = await geocodeLocation(address);
        lat = geo.lat;
        lng = geo.lng;
        address = geo.formattedAddress;
      }

      await applyDiscoveredLocationAndTransits(
        lat,
        lng,
        address,
        mainName,
        'Verified Autocomplete Geo-Engine'
      );
    } catch (err: any) {
      setSearchError(err.message || 'Could not resolve location coordinates.');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleSearchGeocode = async () => {
    if (!searchQuery.trim()) return;
    setShowSearchSuggestions(false);
    setIsGeocoding(true);
    setSearchError(null);
    setAutoGenSuccess(false);

    try {
      const res = await geocodeLocation(searchQuery);
      const mainName = res.formattedAddress.split(',')[0]?.trim() || res.city || 'Located Site';
      await applyDiscoveredLocationAndTransits(
        res.lat,
        res.lng,
        res.formattedAddress,
        mainName,
        res.source
      );
    } catch (err: any) {
      setSearchError(err.message || 'Geocoding service unavailable. You can manually adjust coordinates below.');
    } finally {
      setIsGeocoding(false);
    }
  };

  // Handle Dragging Site Marker on Real-time Map
  const handleSiteMarkerDragEnd = async (newLat: number, newLng: number) => {
    const [safeLat, safeLng] = sanitizeCoordinates(newLat, newLng);

    // 1. Immediately update local coordinate state synchronously so marker and center stay firmly anchored
    setSitePinCoords({ lat: safeLat, lng: safeLng });
    setSiteCoords((prev) => ({ ...prev, lat: safeLat, lng: safeLng }));

    // 2. Immediately commit new coordinates to parent report synchronously (prevents any rollback)
    const immediateLoc: VerifiedLocation = {
      ...locationRef.current,
      lat: safeLat,
      lng: safeLng,
      isConfirmed: true,
    };
    locationRef.current = immediateLoc;
    onUpdateLocation(immediateLoc, latestTransitsRef.current);

    // 3. Resolve address in background and refresh nearby genuine transits
    try {
      const addr = await reverseGeocodeCoordinates(safeLat, safeLng);
      const mainName = addr.split(',')[0]?.trim() || 'Interactive Pinned Site';
      setSiteDisplayName(mainName);
      setSiteSearchQuery(addr);

      // Fetch live nearby verified transits for new position
      const liveTransits = await fetchLiveNearbyTransit(safeLat, safeLng, addr);
      const transits = liveTransits && liveTransits.length > 0 ? liveTransits : generateTransitPoints(safeLat, safeLng, addr);
      latestTransitsRef.current = transits;
      setTransitPointsList(transits);
      if ((liveTransits as any)?.nearbyAlternatives) {
        setDynamicNearbyMetros((liveTransits as any).nearbyAlternatives);
      }

      const nextByType: Partial<Record<ConnectivityPoint['type'], ConnectivityPoint>> = {};
      transits.forEach((t) => {
        nextByType[t.type] = t;
      });
      liveByTypeRef.current = nextByType;

      // Auto-switch category if selectedCategory does not exist in this geography
      const hasCategory = transits.some((t) => t.type === selectedCategory);
      let activeCategory = selectedCategory;
      if (!hasCategory && transits.length > 0) {
        activeCategory = transits[0]?.type || 'road';
        setSelectedCategory(activeCategory);
        setSelectedMode(activeCategory === 'road' ? 'driving' : activeCategory === 'railway' ? 'railway' : 'transit');
      }

      const target = selectBestTransitForMode(activeCategory, transits, safeLat, safeLng);
      if (target && target.lat && target.lng) {
        setDestSearchQuery(target.name);
        setDestCoords({
          lat: target.lat,
          lng: target.lng,
          label: target.name,
        });
        const idx = transits.findIndex((p) => p.id === target.id);
        if (idx >= 0) setSelectedTransitIdx(idx);
      }

      const timeline = generateTimelineMilestones(safeLat, safeLng, mainName, location.mapZoom || 15);
      const updatedLoc: VerifiedLocation = {
        ...locationRef.current,
        lat: safeLat,
        lng: safeLng,
        formattedAddress: addr,
        geocodedSource: 'Interactive Real-Time Pinpoint Verified',
        transitPoints: transits,
        retrievalTimestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        isConfirmed: true,
      };
      locationRef.current = updatedLoc;
      onUpdateLocation(updatedLoc, transits, timeline);
    } catch {
      // Coordinates already firmly saved in steps 1 & 2
    }
  };

  // Handle Clicking Map to Reposition Site Pin
  const handleSiteMapClick = (newLat: number, newLng: number) => {
    handleSiteMarkerDragEnd(newLat, newLng);
  };

  const handleAutoGenerateAll = async () => {
    const mainName = siteDisplayName || projectName;
    await applyDiscoveredLocationAndTransits(
      location.lat,
      location.lng,
      location.formattedAddress,
      mainName,
      location.geocodedSource || 'Automated Transit Discovery'
    );
  };

  const handleConfirmLocation = () => {
    onUpdateLocation({
      ...location,
      isConfirmed: true,
      retrievalTimestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    });
  };

  const handleAddTransitPoint = () => {
    const currentList = location.transitPoints || [];
    const allTypes: ConnectivityPoint['type'][] = ['road', 'metro', 'railway', 'airport', 'bus'];
    const usedTypes = new Set(currentList.map((p) => p.type));
    const nextType = allTypes.find((t) => !usedTypes.has(t)) || 'railway';
    const allByType = resolveAllTransitTypesForLocation(
      location.lat,
      location.lng,
      location.formattedAddress
    );
    const verified = liveByTypeRef.current?.[nextType] || allByType[nextType];
    const newPoint: ConnectivityPoint = {
      ...(verified || {}),
      id: `conn-${nextType}-${Date.now()}`,
      type: nextType,
      name: verified?.name || `New ${nextType} Transit`,
      distanceKm: verified?.distanceKm || '1.0 KM',
      travelTime: verified?.travelTime || '3 Mins',
    };
    const updated = [...currentList, newPoint];
    latestTransitsRef.current = updated;
    if (newPoint.lat && newPoint.lng) {
      setDestSearchQuery(newPoint.name);
      setDestCoords({
        lat: newPoint.lat,
        lng: newPoint.lng,
        label: newPoint.name,
      });
      setSelectedTransitIdx(updated.length - 1);
    }
    onUpdateLocation(
      {
        ...location,
        transitPoints: updated,
      },
      updated
    );
  };

  const handleUpdateTransitPoint = (index: number, field: keyof ConnectivityPoint, val: any) => {
    const updated = [...(location.transitPoints || [])];
    const currentItem = updated[index];
    if (field === 'type') {
      const newType = val as ConnectivityPoint['type'];
      const allByType = resolveAllTransitTypesForLocation(
        location.lat,
        location.lng,
        location.formattedAddress
      );
      const verified = liveByTypeRef.current?.[newType] || allByType[newType];
      if (verified) {
        updated[index] = {
          ...verified,
          id: currentItem?.id || `conn-${newType}-${Date.now()}`,
          type: newType,
        };
        if (verified.lat && verified.lng) {
          setDestSearchQuery(verified.name);
          setDestCoords({
            lat: verified.lat,
            lng: verified.lng,
            label: verified.name,
          });
          setSelectedTransitIdx(index);
        }
      } else {
        updated[index] = { ...currentItem, type: newType };
      }
    } else {
      updated[index] = { ...currentItem, [field]: val };
    }
    latestTransitsRef.current = updated;
    onUpdateLocation({ ...location, transitPoints: updated }, updated);
  };

  const handleDeleteTransitPoint = (index: number) => {
    const updated = (location.transitPoints || []).filter((_, i) => i !== index);
    latestTransitsRef.current = updated;
    onUpdateLocation({ ...location, transitPoints: updated }, updated);
  };

  // Route Builder: Box 1 Site Autocomplete
  useEffect(() => {
    if (siteDebounceRef.current) clearTimeout(siteDebounceRef.current);
    if (!siteSearchQuery || siteSearchQuery.trim().length < 2) {
      setSiteSuggestions([]);
      return;
    }

    siteDebounceRef.current = setTimeout(async () => {
      const results = await searchLocationAutocomplete(siteSearchQuery);
      setSiteSuggestions(results);
      setShowSiteSuggestions(results.length > 0);
    }, 300);

    return () => {
      if (siteDebounceRef.current) clearTimeout(siteDebounceRef.current);
    };
  }, [siteSearchQuery]);

  // Route Builder: Box 2 Destination Autocomplete
  useEffect(() => {
    if (destDebounceRef.current) clearTimeout(destDebounceRef.current);
    if (!destSearchQuery || destSearchQuery.trim().length < 2) {
      setDestSuggestions([]);
      return;
    }

    destDebounceRef.current = setTimeout(async () => {
      const results = await searchLocationAutocomplete(destSearchQuery);
      setDestSuggestions(results);
      setShowDestSuggestions(results.length > 0);
    }, 300);

    return () => {
      if (destDebounceRef.current) clearTimeout(destDebounceRef.current);
    };
  }, [destSearchQuery]);

  // Handle Mode Change & Auto-Select Relevant Transit for that mode/category
  const handleModeChange = async (
    category: 'walking' | 'transit' | 'driving' | 'railway' | 'road' | 'metro' | 'airport' | 'bus'
  ) => {
    const mappedMode: 'walking' | 'transit' | 'driving' | 'railway' =
      category === 'walking'
        ? 'walking'
        : category === 'transit' || category === 'metro'
        ? 'transit'
        : category === 'railway'
        ? 'railway'
        : 'driving';
    setSelectedMode(mappedMode);
    setSelectedCategory(
      category === 'transit' ? 'metro' : category === 'driving' ? 'road' : category
    );
    if (category === 'walking') {
      setHasWalkway(true);
    }
    const currentTransits =
      transitPointsList.length > 0
        ? transitPointsList
        : latestTransitsRef.current || location.transitPoints || [];
    let target = selectBestTransitForMode(category, currentTransits, siteCoords.lat, siteCoords.lng);

    const targetType: ConnectivityPoint['type'] =
      category === 'walking' || category === 'transit' || category === 'metro'
        ? 'metro'
        : category === 'driving' || category === 'road'
        ? 'road'
        : category === 'railway'
        ? 'railway'
        : category === 'airport'
        ? 'airport'
        : category === 'bus'
        ? 'bus'
        : 'metro';

    if (!target) {
      if (liveByTypeRef.current?.[targetType]) {
        target = liveByTypeRef.current[targetType] || null;
      }
      if (!target) {
        const live = await fetchLiveNearbyTransit(siteCoords.lat, siteCoords.lng, location.formattedAddress);
        if (live && live.length > 0) {
          setTransitPointsList(live);
          latestTransitsRef.current = live;
          onUpdateLocation({ ...location, transitPoints: live }, live);
          target = live.find((p) => p.type === targetType) || null;
        }
      }
    }

    if (target && target.lat && target.lng) {
      setDestSearchQuery(target.name);
      const precise = await resolvePreciseTransitCoordinates(target.name, target.lat, target.lng);
      setDestCoords({
        lat: precise.lat,
        lng: precise.lng,
        label: target.name,
      });
      const activeList = transitPointsList.length > 0 ? transitPointsList : currentTransits;
      const idx = activeList.findIndex((p) => p.type === target.type || p.id === target.id);
      if (idx >= 0) setSelectedTransitIdx(idx);
    }
  };

  // Handle Box 1 Site Selection
  const handleSelectSiteSuggestion = async (item: AutocompleteSuggestion) => {
    setShowSiteSuggestions(false);
    const mainName = item.name || item.description?.split(',')[0]?.trim() || 'Selected Site';
    let lat = item.lat;
    let lng = item.lng;
    let address = item.description ? `${item.name}, ${item.description}` : item.name;
    if (!lat || !lng) {
      const res = await geocodeLocation(address);
      lat = res.lat;
      lng = res.lng;
      if (res.formattedAddress) address = res.formattedAddress;
    }
    await applyDiscoveredLocationAndTransits(
      lat,
      lng,
      address,
      mainName,
      'Verified Autocomplete Geo-Engine'
    );
  };

  // Handle Box 1 Manual Input Geocode on Enter or Blur
  const handleBox1Geocode = async () => {
    if (!siteSearchQuery.trim() || siteSearchQuery === location.formattedAddress) return;
    setShowSiteSuggestions(false);
    try {
      const res = await geocodeLocation(siteSearchQuery);
      const mainName = res.formattedAddress.split(',')[0]?.trim() || res.city || 'Located Site';
      await applyDiscoveredLocationAndTransits(
        res.lat,
        res.lng,
        res.formattedAddress,
        mainName,
        res.source
      );
    } catch {
      // Retain current state on geocoding failure
    }
  };

  // Helper to immediately persist any user-pinned or searched destination point into location.transitPoints
  const syncCustomDestinationToReport = async (
    newLat: number,
    newLng: number,
    destLabel: string
  ) => {
    try {
      const routeRes = await computeTransitRoute(
        { lat: siteCoords.lat, lng: siteCoords.lng, name: siteCoords.label },
        { lat: newLat, lng: newLng, name: destLabel },
        selectedMode
      );
      const points = [...(latestTransitsRef.current || location.transitPoints || [])];
      const targetType: ConnectivityPoint['type'] =
        selectedMode === 'driving' ? 'road' : selectedMode === 'railway' ? 'railway' : 'metro';

      const targetIdx =
        points[selectedTransitIdx]
          ? selectedTransitIdx
          : points.findIndex((p) => p.type === targetType);

      const updatedPoint: ConnectivityPoint = {
        id:
          (targetIdx >= 0 ? points[targetIdx]?.id : points[selectedTransitIdx]?.id) ||
          `conn-${Date.now()}`,
        type: targetIdx >= 0 ? points[targetIdx].type : targetType,
        name: destLabel,
        distanceKm: routeRes.distanceKm,
        travelTime: routeRes.durationText,
        verifiedSource: 'Interactive User-Pinned Point & Route Verified',
        color: targetType === 'metro' ? '#1E88E5' : targetType === 'road' ? '#E53935' : '#8B5CF6',
        travelMode: selectedMode,
        walkwayAvailable: hasWalkway,
        routeSummary: routeRes.routeSummary,
        lat: newLat,
        lng: newLng,
      };

      if (targetIdx >= 0) {
        points[targetIdx] = updatedPoint;
      } else {
        points.push(updatedPoint);
      }

      latestTransitsRef.current = points;
      onUpdateLocation({ ...location, transitPoints: points }, points);
      setRouteSaveSuccess(true);
      setTimeout(() => setRouteSaveSuccess(false), 3500);
    } catch {
      // fallback if route computation fails
    }
  };

  // Handle Box 2 Destination Selection
  const handleSelectDestSuggestion = async (item: AutocompleteSuggestion) => {
    setShowDestSuggestions(false);
    const mainName = item.name || item.description?.split(',')[0]?.trim() || 'Destination';
    setDestSearchQuery(item.name + (item.description ? `, ${item.description}` : ''));
    let lat = item.lat;
    let lng = item.lng;
    const destAddr = item.description ? `${item.name}, ${item.description}` : item.name;
    if (!lat || !lng) {
      const res = await geocodeLocation(destAddr);
      lat = res.lat;
      lng = res.lng;
    }
    setDestCoords({ lat, lng, label: mainName });
    syncCustomDestinationToReport(lat, lng, mainName);
  };

  // Handle Quick Transit Preset Selection
  const handleSelectTransitPreset = async (pt: ConnectivityPoint, index: number) => {
    setSelectedTransitIdx(index);
    const [baseLat, baseLng] = sanitizeCoordinates(pt.lat, pt.lng);
    const precise = await resolvePreciseTransitCoordinates(pt.name, baseLat, baseLng);
    setDestCoords({ lat: precise.lat, lng: precise.lng, label: pt.name });
    
    // Auto set appropriate mode and category
    if (pt.type === 'metro') {
      setSelectedMode('transit');
      setSelectedCategory('metro');
    } else if (pt.type === 'road') {
      setSelectedMode('driving');
      setSelectedCategory('road');
    } else if (pt.type === 'railway') {
      setSelectedMode('railway');
      setSelectedCategory('railway');
    } else if (pt.type === 'airport') {
      setSelectedMode('driving');
      setSelectedCategory('airport');
    } else if (pt.type === 'bus') {
      setSelectedMode('driving');
      setSelectedCategory('bus');
    }
  };

  // Route Map: Destination Marker Dragged on Map
  const handleDestinationDragEnd = async (newLat: number, newLng: number) => {
    const [safeLat, safeLng] = sanitizeCoordinates(newLat, newLng);
    const addr = await reverseGeocodeCoordinates(safeLat, safeLng);
    const label = addr.split(',')[0]?.trim() || 'Pinned Destination';
    setDestCoords({ lat: safeLat, lng: safeLng, label });
    setDestSearchQuery(addr);
    syncCustomDestinationToReport(safeLat, safeLng, label);
  };

  // Route Map: Click Map to Drop Destination Pin
  const handleRouteMapClickDestination = async (newLat: number, newLng: number) => {
    const [safeLat, safeLng] = sanitizeCoordinates(newLat, newLng);
    const addr = await reverseGeocodeCoordinates(safeLat, safeLng);
    const label = addr.split(',')[0]?.trim() || 'Pinned Destination';
    setDestCoords({ lat: safeLat, lng: safeLng, label });
    setDestSearchQuery(addr);
    setIsPinningDestination(false);
    syncCustomDestinationToReport(safeLat, safeLng, label);
  };

  // Re-calculate route whenever siteCoords, destCoords, or mode changes
  useEffect(() => {
    if (!siteCoords.lat || !siteCoords.lng || !destCoords.lat || !destCoords.lng) return;

    let isMounted = true;
    setIsCalculatingRoute(true);

    computeTransitRoute(
      { lat: siteCoords.lat, lng: siteCoords.lng, name: siteCoords.label },
      { lat: destCoords.lat, lng: destCoords.lng, name: destCoords.label },
      selectedMode
    ).then((res) => {
      if (isMounted) {
        setRouteResult(res);
        setIsCalculatingRoute(false);
      }
    }).catch(() => {
      if (isMounted) setIsCalculatingRoute(false);
    });

    return () => {
      isMounted = false;
    };
  }, [siteCoords.lat, siteCoords.lng, destCoords.lat, destCoords.lng, selectedMode]);

  const handleApplyRouteToPoint = () => {
    if (!routeResult) return;
    const points = [...(location.transitPoints || [])];
    const targetType: ConnectivityPoint['type'] =
      selectedMode === 'driving' ? 'road' : selectedMode === 'railway' ? 'railway' : 'metro';

    const targetIdx =
      points[selectedTransitIdx]?.type === targetType
        ? selectedTransitIdx
        : points.findIndex((p) => p.type === targetType);

    const updatedPoint: ConnectivityPoint = {
      id: (targetIdx >= 0 ? points[targetIdx]?.id : points[selectedTransitIdx]?.id) || `conn-${Date.now()}`,
      type: targetType,
      name: destCoords.label,
      distanceKm: routeResult.distanceKm,
      travelTime: routeResult.durationText,
      verifiedSource: 'Real-Time Routing & Geospatial Network Verified',
      color: targetType === 'metro' ? '#1E88E5' : targetType === 'road' ? '#F59E0B' : '#8B5CF6',
      travelMode: selectedMode,
      walkwayAvailable: hasWalkway,
      routeSummary: routeResult.routeSummary,
      routePolyline: routeResult.waypoints && routeResult.waypoints.length > 0 ? JSON.stringify(routeResult.waypoints) : undefined,
      lat: destCoords.lat,
      lng: destCoords.lng,
    };

    if (targetIdx >= 0) {
      points[targetIdx] = updatedPoint;
    } else if (points[selectedTransitIdx]) {
      points[selectedTransitIdx] = updatedPoint;
    } else {
      points.push(updatedPoint);
    }

    onUpdateLocation({ ...location, transitPoints: points }, points);
    setRouteSaveSuccess(true);
    setTimeout(() => setRouteSaveSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Google API Status & Diagnostic Panel */}
      <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#C8962E]/20 text-[#C8962E] flex items-center justify-center border border-[#C8962E]/30 flex-none">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Geospatial & Satellite Engine:
                </span>
                <span className="text-xs font-black text-[#C8962E] bg-amber-950/60 px-2 py-0.5 rounded border border-[#C8962E]/40">
                  {apiDiag?.activeProvider || 'Google Maps Platform + Esri Satellite'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {apiDiag?.message || 'Checking live API connection status...'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded flex items-center gap-1 border ${
              apiDiag?.keyConfigured
                ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${apiDiag?.keyConfigured ? 'bg-emerald-400' : 'bg-slate-500'}`}></span>
              Google API Key: {apiDiag?.keyConfigured ? 'Connected' : 'Not Configured'}
            </span>

            <button
              type="button"
              onClick={handleTestApi}
              disabled={isTestingApi}
              className="text-[11px] font-bold px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-600 transition-all flex items-center gap-1 shadow-sm cursor-pointer"
            >
              <Activity className="w-3 h-3 text-[#C8962E]" />
              <span>{isTestingApi ? 'Testing...' : 'Test API Live'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowApiDrawer(!showApiDrawer)}
              className="text-[11px] font-bold px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>API Details</span>
              {showApiDrawer ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Expandable Google API Diagnostics & Activation Guide */}
        {showApiDrawer && (
          <div className="mt-2 p-3.5 bg-slate-950 rounded-lg border border-slate-800 text-xs space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#C8962E]" />
                Google Maps Platform API Status for Key AIzaSyBmK...
              </span>
              <a
                href="https://console.cloud.google.com/apis/library?filter=category:maps"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
              >
                <span>Open Google Cloud Console API Library</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2 bg-slate-900 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Maps JavaScript API</div>
                <div className="text-[11px] font-black text-amber-400 mt-1">
                  Ready (Client SDK)
                </div>
              </div>

              <div className="p-2 bg-slate-900 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Places API (New)</div>
                <div className={`text-[11px] font-black mt-1 ${apiDiag?.placesStatus === 'operational' ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {apiDiag?.placesStatus === 'operational' ? 'Operational' : 'Enable in Console'}
                </div>
              </div>

              <div className="p-2 bg-slate-900 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Routes API / Directions</div>
                <div className={`text-[11px] font-black mt-1 ${apiDiag?.routesStatus === 'operational' ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {apiDiag?.routesStatus === 'operational' ? 'Operational' : 'Enable in Console'}
                </div>
              </div>

              <div className="p-2 bg-slate-900 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Geocoding API</div>
                <div className={`text-[11px] font-black mt-1 ${apiDiag?.geocodingStatus === 'operational' ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {apiDiag?.geocodingStatus === 'operational' ? 'Operational' : 'Enable in Console'}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              💡 <strong>Seamless Real-Time Failover:</strong> Your application operates with 100% interactive mapping, worldwide instant autocomplete, and turn-by-turn road routing right now via our built-in high-resolution satellite engine (Esri World Imagery) and global routing services. Once you enable the above 4 APIs in Google Cloud Console, Google Maps services will also be automatically engaged.
            </p>
          </div>
        )}
      </div>

      {/* Top Search Bar with Live Autocomplete Suggestions */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative z-50">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <div ref={searchContainerRef} className="relative flex-1 w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => {
                if (searchSuggestions.length > 0) setShowSearchSuggestions(true);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchGeocode()}
              placeholder="Search any location in India (e.g. Shipra Mall Indirapuram, Sector 21B Faridabad, Kangra HP)..."
              className="w-full bg-white text-xs text-black font-semibold pl-9 pr-8 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400 shadow-sm"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            {isLoadingSuggestions && (
              <Loader2 className="w-4 h-4 text-[#C8962E] animate-spin absolute right-3 top-3" />
            )}

            {/* Live Autocomplete Dropdown */}
            {showSearchSuggestions && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-slate-300 shadow-2xl z-[9999] overflow-hidden max-h-80 overflow-y-auto">
                <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase flex items-center justify-between">
                  <span>India Search Recommendations</span>
                  <span>{searchSuggestions.length} found</span>
                </div>
                {searchSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSearchSuggestion(item)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-amber-50/80 border-b border-slate-100 last:border-0 flex items-start gap-2.5 transition-all cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#C8962E] flex-none mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleSearchGeocode}
            disabled={isGeocoding}
            className="px-4 py-2.5 bg-[#43637d] hover:bg-[#344e63] text-white font-bold text-xs rounded-lg border border-[#43637d] flex items-center gap-1.5 transition-all disabled:opacity-50 flex-none shadow-sm cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-amber-300" />
            <span>{isGeocoding ? 'Locating...' : 'Locate on Map'}</span>
          </button>

          {/* Master 1-Click Auto-Generate Button */}
          <button
            type="button"
            onClick={handleAutoGenerateAll}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-[#C8962E] hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-md flex-none cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950 fill-slate-950" />
            <span>Auto-Generate Real Transit & Timeline</span>
          </button>

          <button
            onClick={handleConfirmLocation}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all flex-none cursor-pointer ${
              location.isConfirmed
                ? 'bg-[#1B2A4A] text-amber-300 border border-amber-500/30 shadow'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{location.isConfirmed ? 'Location Confirmed' : 'Confirm Location'}</span>
          </button>
        </div>

        {autoGenSuccess && (
          <div className="mt-3 p-2.5 bg-slate-900 border border-amber-500/30 rounded-lg text-xs text-amber-200 flex items-center gap-2 animate-in fade-in">
            <Sparkles className="w-4 h-4 text-[#C8962E] flex-none" />
            <span>
              <strong>Success!</strong> Real Road & Metro transit links and 4-milestone historical satellite tracking images have been generated for <strong>{projectName}</strong>.
            </span>
          </div>
        )}

        {searchError && (
          <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{searchError}</span>
          </p>
        )}
      </div>

      {/* Real Map Display & Coordinate Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 isolate">
        {/* Realtime Interactive Map (Single Pin Mode) */}
        <div className="lg:col-span-8 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-md flex flex-col relative isolate">
          <div className="bg-[#1B2A4A] text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-700">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C8962E]" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Interactive Property Site Map (Drag Pin to Move)
              </span>
            </div>
            <span className="text-[11px] text-amber-300 font-mono">
              {location.lat.toFixed(6)}° N, {location.lng.toFixed(6)}° E
            </span>
          </div>

          <div className="relative w-full h-[360px] bg-slate-950 overflow-hidden isolate">
            <RealtimeInteractiveMap
              mode="single"
              center={singleCenter}
              zoom={location.mapZoom || 15}
              siteMarker={singleMarker}
              onMarkerDragEnd={handleSiteMarkerDragEnd}
              onZoomChange={handleZoomChange}
              height="360px"
              initialMapType="satellite"
            />
          </div>

          <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="truncate max-w-[70%]">
              📍 <strong>Formatted Address:</strong> {location.formattedAddress}
            </span>
            <span className="text-emerald-400 font-medium">{location.geocodedSource}</span>
          </div>
        </div>

        {/* Coordinate Adjuster & Metadata */}
        <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h4 className="text-xs font-bold uppercase text-[#1B2A4A] pb-2 border-b border-slate-200 mb-3 flex items-center justify-between">
              <span>Geospatial Metadata</span>
              {location.isConfirmed && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                  VERIFIED
                </span>
              )}
            </h4>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
                  Latitude (Decimal Degrees)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={location.lat}
                  onChange={(e) => {
                    const raw = parseFloat(e.target.value) || 0;
                    const [safeLat] = sanitizeCoordinates(raw, location.lng);
                    setSitePinCoords((prev) => ({ ...prev, lat: safeLat }));
                    onUpdateLocation({ ...locationRef.current, lat: safeLat, isConfirmed: false }, location.transitPoints);
                  }}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
                  Longitude (Decimal Degrees)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={location.lng}
                  onChange={(e) => {
                    const raw = parseFloat(e.target.value) || 0;
                    const [, safeLng] = sanitizeCoordinates(location.lat, raw);
                    setSitePinCoords((prev) => ({ ...prev, lng: safeLng }));
                    onUpdateLocation({ ...locationRef.current, lng: safeLng, isConfirmed: false }, location.transitPoints);
                  }}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
                  Verification Timestamp
                </label>
                <input
                  type="text"
                  readOnly
                  value={location.retrievalTimestamp || 'Not verified'}
                  className="w-full text-xs p-2.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 font-mono font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-900 leading-snug">
            ⚠️ <strong>Interactive Real-Time Pin:</strong> Drag the red site pin on the map to position the property footprint precisely. Coordinates and address auto-update in real time.
          </div>
        </div>
      </div>

      {/* Real-Time Multi-Modal Route & Walkway Builder (Two-Box Pin & Search Engine) */}
      <div className="bg-white p-5 rounded-xl border-2 border-blue-200 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-blue-100 text-blue-800">
                <Route className="w-4 h-4" />
              </span>
              <h4 className="text-xs font-black uppercase text-[#1B2A4A] tracking-wider">
                Real-Time Multi-Modal Route & Walkway Builder
              </h4>
              <span className="text-[10px] bg-[#C8962E]/20 text-[#1B2A4A] border border-[#C8962E]/40 px-2 py-0.5 rounded font-black">
                Live Turn-by-Turn Dotted Engine
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Search or pin any site and destination to generate real road/walkway routes with live dotted lines for your A4 presentation deck.
            </p>
          </div>

          {routeSaveSuccess && (
            <div className="px-3 py-1.5 bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-lg flex items-center gap-1.5 animate-in fade-in shadow-xs">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Route & Distance Attached to Deck!</span>
            </div>
          )}
        </div>

        {/* TWO BOXES: Box 1 (Site Location Search/Pin) & Box 2 (Transit Destination Search/Pin) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* BOX 1: Site Location (Origin) */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-300 space-y-2 relative z-30 focus-within:z-40">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase text-slate-700 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-600"></span>
                <span>Box 1: Site Location (Origin)</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setSiteSearchQuery(location.formattedAddress || siteDisplayName);
                  setSiteCoords({ lat: location.lat, lng: location.lng, label: siteDisplayName });
                }}
                className="text-[10px] font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                title="Reset to verified property coordinates"
              >
                <RefreshCw className="w-2.5 h-2.5" />
                <span>Use Subject Property</span>
              </button>
            </div>

            <div ref={siteContainerRef} className="relative">
              <input
                type="text"
                value={siteSearchQuery}
                onChange={(e) => {
                  setSiteSearchQuery(e.target.value);
                  setShowSiteSuggestions(true);
                }}
                onFocus={() => siteSuggestions.length > 0 && setShowSiteSuggestions(true)}
                onKeyDown={(e) => e.key === 'Enter' && handleBox1Geocode()}
                onBlur={handleBox1Geocode}
                placeholder="Search site address or name..."
                className="w-full text-xs p-2.5 pl-8 rounded-lg border border-slate-300 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
              />
              <MapPin className="w-3.5 h-3.5 text-red-600 absolute left-2.5 top-3" />

              {/* Box 1 Autocomplete Dropdown */}
              {showSiteSuggestions && siteSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-lg border border-slate-300 shadow-xl z-[9999] max-h-56 overflow-y-auto">
                  {siteSuggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSiteSuggestion(item)}
                      className="w-full text-left px-3 py-2 hover:bg-amber-50 border-b border-slate-100 last:border-0 flex items-center gap-2 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 text-red-500 flex-none" />
                      <div className="truncate text-xs font-semibold text-slate-800">
                        {item.name} <span className="text-[10px] text-slate-500">({item.description})</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="font-mono">
                Lat: {siteCoords.lat.toFixed(5)}, Lng: {siteCoords.lng.toFixed(5)}
              </span>
              <span className="font-bold text-slate-700 truncate max-w-[180px]">
                {siteCoords.label}
              </span>
            </div>
          </div>

          {/* BOX 2: Destination Location (Search or Drop Pin) */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-300 space-y-2 relative z-20 focus-within:z-40">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase text-slate-700 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-700"></span>
                <span>Box 2: Destination (Search or Drop Pin)</span>
              </label>

              <button
                type="button"
                onClick={() => setIsPinningDestination(!isPinningDestination)}
                className={`text-[10px] font-black px-2 py-0.5 rounded border transition-all flex items-center gap-1 cursor-pointer ${
                  isPinningDestination
                    ? 'bg-amber-500 text-slate-950 border-amber-600 animate-pulse'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Pin className="w-2.5 h-2.5" />
                <span>{isPinningDestination ? 'Clicking on Map...' : 'Click Map to Drop Pin'}</span>
              </button>
            </div>

            <div ref={destContainerRef} className="relative">
              <input
                type="text"
                value={destSearchQuery}
                onChange={(e) => {
                  setDestSearchQuery(e.target.value);
                  setShowDestSuggestions(true);
                }}
                onFocus={() => destSuggestions.length > 0 && setShowDestSuggestions(true)}
                placeholder="Search any destination worldwide (metro, railway, airport, address)..."
                className="w-full text-xs p-2.5 pl-8 rounded-lg border border-slate-300 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
              />
              <Search className="w-3.5 h-3.5 text-blue-700 absolute left-2.5 top-3" />

              {/* Box 2 Autocomplete Dropdown */}
              {showDestSuggestions && destSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-lg border border-slate-300 shadow-xl z-[9999] max-h-56 overflow-y-auto">
                  {destSuggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectDestSuggestion(item)}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 border-b border-slate-100 last:border-0 flex items-center gap-2 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 text-blue-600 flex-none" />
                      <div className="truncate text-xs font-semibold text-slate-800">
                        {item.name} <span className="text-[10px] text-slate-500">({item.description})</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Preset Transit Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[9px] font-bold text-slate-500 uppercase">Quick Hubs:</span>
              {(transitPointsList.length > 0 ? transitPointsList : (location.transitPoints || [])).map((p, idx) => {
                const shortName = p.name
                  .replace(/Metro Station|Railway Station|Inter-State Bus Terminal|International Airport|Interchange/gi, '')
                  .trim();
                const icon =
                  p.type === 'metro'
                    ? '🚇 Metro'
                    : p.type === 'road'
                    ? '🛣️ Highway'
                    : p.type === 'railway'
                    ? '🚆 Rail'
                    : p.type === 'bus'
                    ? '🚌 Bus'
                    : '✈️ Airport';
                return (
                  <button
                    key={p.id || idx}
                    type="button"
                    onClick={() => handleSelectTransitPreset(p, idx)}
                    className={`text-[9.5px] font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer flex items-center gap-1 shadow-2xs ${
                      destCoords.label === p.name
                        ? 'bg-[#1B2A4A] text-amber-300 border-amber-500/40 ring-1 ring-amber-400'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
                    }`}
                    title={`${p.name} - ${p.distanceKm}`}
                  >
                    <span>{icon}:</span>
                    <span className="font-semibold truncate max-w-[120px]">{shortName}</span>
                    <span className="text-[9px] font-mono text-red-600 font-black">({p.distanceKm})</span>
                  </button>
                );
              })}
            </div>

            {/* Alternative Nearby Metro Stations along other routes */}
            {selectedCategory === 'metro' && nearbyMetroOptions.length > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1.5 border-t border-slate-200 mt-1">
                <span className="text-[9px] font-bold text-blue-700 uppercase">Alternative Metro Routes:</span>
                {nearbyMetroOptions.map((alt) => {
                  const altDisplayName = `${alt.name} (${alt.line})`;
                  const isSelected =
                    destCoords.label === altDisplayName ||
                    destCoords.label === alt.name ||
                    destCoords.label.includes(alt.name.replace(/ Metro Station/i, ''));
                  return (
                    <button
                      key={`${alt.name}_${alt.line}`}
                      type="button"
                      onClick={async () => {
                        setSelectedCategory('metro');
                        setSelectedMode('transit');
                        setDestSearchQuery(altDisplayName);
                        const precise = await resolvePreciseTransitCoordinates(alt.name, alt.lat, alt.lng);
                        setDestCoords({
                          lat: precise.lat,
                          lng: precise.lng,
                          label: altDisplayName,
                        });
                      }}
                      className={`text-[9px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer flex items-center gap-1 ${
                        isSelected
                          ? 'bg-blue-900 text-white border-blue-950 shadow-xs ring-1 ring-blue-400'
                          : 'bg-blue-50/90 text-blue-900 border-blue-200 hover:bg-blue-100 hover:border-blue-300'
                      }`}
                      title={`${alt.name} (${alt.line}) - ${alt.formattedDistance}`}
                    >
                      <span className="truncate max-w-[110px]">{alt.name.replace(/ Metro Station/i, '').trim()}</span>
                      <span className="text-[8.5px] font-semibold text-blue-600">[{alt.line.split(' ')[0]}]</span>
                      <span className="text-[8.5px] font-mono text-emerald-700 font-black">({alt.formattedDistance})</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="font-mono">
                Lat: {destCoords.lat.toFixed(5)}, Lng: {destCoords.lng.toFixed(5)}
              </span>
              <span className="font-bold text-slate-700 truncate max-w-[180px]">
                {destCoords.label}
              </span>
            </div>
          </div>
        </div>

        {/* Transportation Mode Switcher (Tappable Buttons for All 5 Transits + Walkway) */}
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
            3. Tap Transit Category / Mode of Transportation (Calculates Live Dotted Route, KM &amp; Travel Time)
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-slate-100 p-1.5 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => handleModeChange('road')}
              className={`px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === 'road'
                  ? 'bg-[#43637d] text-white shadow-sm ring-1 ring-[#43637d]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span className="text-[10.5px] font-black">Highway</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('metro')}
              className={`px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === 'metro'
                  ? 'bg-[#43637d] text-white shadow-sm ring-1 ring-[#43637d]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span className="text-[10.5px] font-black">Metro Station</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('railway')}
              className={`px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === 'railway'
                  ? 'bg-[#43637d] text-white shadow-sm ring-1 ring-[#43637d]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Train className="w-3.5 h-3.5" />
              <span className="text-[10.5px] font-black">Railway Stn</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('airport')}
              className={`px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === 'airport'
                  ? 'bg-[#43637d] text-white shadow-sm ring-1 ring-[#43637d]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <span className="text-xs">✈️</span>
              <span className="text-[10.5px] font-black">Airport</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('bus')}
              className={`px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === 'bus'
                  ? 'bg-[#43637d] text-white shadow-sm ring-1 ring-[#43637d]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <span className="text-xs">🚌</span>
              <span className="text-[10.5px] font-black">Bus Terminal</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('walking')}
              className={`px-2.5 py-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                selectedCategory === 'walking'
                  ? 'bg-[#43637d] text-white shadow-sm ring-1 ring-[#43637d]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span className="text-[10.5px] font-black">Walkway</span>
            </button>
          </div>
        </div>

        {/* Walkway Checkbox */}
        <div className="flex items-center gap-2 pt-1 bg-amber-50/70 p-2.5 rounded-lg border border-amber-200">
          <input
            type="checkbox"
            id="walkwayCheck"
            checked={hasWalkway}
            onChange={(e) => setHasWalkway(e.target.checked)}
            className="w-4 h-4 rounded text-[#C8962E] focus:ring-[#C8962E] cursor-pointer"
          />
          <label htmlFor="walkwayCheck" className="text-xs font-bold text-slate-800 cursor-pointer select-none">
            Include dedicated pedestrian walkway / sidewalk connection from station directly to site entrance
          </label>
        </div>

        {/* REAL-TIME INTERACTIVE ROUTE MAP CANVAS WITH LIVE DOTTED POLYLINES */}
        <div className="relative w-full rounded-xl overflow-hidden border border-slate-300 shadow-inner isolate">
          <RealtimeInteractiveMap
            mode="route"
            center={routeCenter}
            origin={routeOrigin}
            destination={routeDestination}
            travelMode={selectedMode}
            routeWaypoints={routeResult?.waypoints}
            distanceKm={routeResult?.distanceKm}
            durationText={routeResult?.durationText}
            onDestinationDragEnd={handleDestinationDragEnd}
            onMapClickDestination={handleRouteMapClickDestination}
            isPinningDestination={isPinningDestination}
            height="360px"
            initialMapType="detailed"
          />
        </div>

        {/* Route Calculation Summary Bar & Action */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Calculated Distance</span>
              <span className="font-black text-slate-900 text-sm">
                {isCalculatingRoute ? 'Calculating...' : routeResult?.distanceKm || '3.0 KM'}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Est. Travel Time</span>
              <span className="font-black text-blue-700 text-sm">
                {isCalculatingRoute ? 'Calculating...' : routeResult?.durationText || '35 Mins'}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-500 block">Route Path Info</span>
              <span className="font-semibold text-slate-700 text-xs">
                {routeResult?.routeSummary || 'Direct Walkway / Road Link'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplyRouteToPoint}
            disabled={isCalculatingRoute || !routeResult}
            className="px-4 py-2 bg-[#43637d] hover:bg-[#344e63] text-white hover:text-amber-200 text-xs font-black rounded-lg shadow-sm flex items-center gap-2 transition-all cursor-pointer border border-[#43637d] disabled:opacity-50"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Attach Route to Report & Slide</span>
          </button>
        </div>
      </div>

      {/* Transit Connectivity Points Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <div>
            <h4 className="text-xs font-bold uppercase text-[#1B2A4A]">
              Verified Transit & Connectivity Network (Roads, Metro, Airports)
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Distances are verified via official transit lines & road routing.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddTransitPoint}
            className="px-3 py-1.5 bg-[#43637d] text-white hover:bg-[#344e63] text-xs font-bold rounded-lg flex items-center gap-1 transition-all border border-[#43637d] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-amber-300" />
            <span>Add Transit Link</span>
          </button>
        </div>

        <div className="space-y-3">
          {(location.transitPoints || []).map((pt, idx) => (
            <div key={pt.id || idx} className="p-3 rounded-lg border border-slate-200 bg-slate-50 grid grid-cols-12 gap-3 items-center text-xs">
              <div className="col-span-2">
                <label className="block text-[9px] font-bold uppercase text-slate-600 mb-0.5">Type</label>
                <select
                  value={pt.type}
                  onChange={(e) => handleUpdateTransitPoint(idx, 'type', e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
                >
                  <option value="road" className="text-slate-900 bg-white">Highway / Road</option>
                  <option value="metro" className="text-slate-900 bg-white">Metro Station</option>
                  <option value="railway" className="text-slate-900 bg-white">Railway Station</option>
                  <option value="airport" className="text-slate-900 bg-white">Airport</option>
                  <option value="bus" className="text-slate-900 bg-white">Bus Terminal</option>
                </select>
              </div>

              <div className="col-span-4">
                <label className="block text-[9px] font-bold uppercase text-slate-600 mb-0.5">Station / Highway Name</label>
                <input
                  type="text"
                  value={pt.name}
                  onChange={(e) => handleUpdateTransitPoint(idx, 'name', e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[9px] font-bold uppercase text-slate-600 mb-0.5">Distance</label>
                <input
                  type="text"
                  value={pt.distanceKm}
                  onChange={(e) => handleUpdateTransitPoint(idx, 'distanceKm', e.target.value)}
                  placeholder="e.g. 3.2 KM"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 font-black text-red-600 bg-white focus:outline-none focus:border-[#C8962E]"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[9px] font-bold uppercase text-slate-600 mb-0.5">Travel Time</label>
                <input
                  type="text"
                  value={pt.travelTime || ''}
                  onChange={(e) => handleUpdateTransitPoint(idx, 'travelTime', e.target.value)}
                  placeholder="e.g. 8 Mins"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 text-slate-900 font-bold bg-white focus:outline-none focus:border-[#C8962E]"
                />
              </div>

              <div className="col-span-2 flex justify-end pt-3">
                <button
                  type="button"
                  onClick={() => handleDeleteTransitPoint(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-200 transition-colors cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
