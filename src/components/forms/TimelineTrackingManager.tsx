'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FullTDDReport,
  HistoricalImageryItem,
  VerifiedLocation,
  BoundaryPoint,
  CalloutPin,
  BoundaryDevelopmentImagery,
} from '@/lib/types';
import {
  DEFAULT_TOP_BANNER,
  DEFAULT_BOTTOM_BANNER,
  getBoundarySlotImageUrl,
  getBoundarySlotStreetViewUrl,
  resolveReportCoords,
} from '@/components/slides/SlideBoundaryDevelopment';
import {
  getHistoricalSatelliteUrl,
  generateTimelineMilestones,
  searchLocationAutocomplete,
  geocodeLocation,
  AutocompleteSuggestion,
} from '@/lib/location-service';
import { HistoricalInteractiveMap } from './HistoricalInteractiveMap';
import {
  History,
  MapPin,
  Search,
  Plus,
  Trash2,
  Upload,
  RefreshCw,
  Eye,
  ChevronUp,
  ChevronDown,
  PenTool,
  Check,
  Undo2,
  ExternalLink,
  Layers,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Globe,
  X,
  Loader2,
  Camera,
  RotateCcw,
} from 'lucide-react';

interface TimelineTrackingManagerProps {
  report: FullTDDReport;
  onUpdateTimeline: (updatedMilestones: HistoricalImageryItem[]) => void;
  location?: VerifiedLocation;
  onUpdateLocation?: (updatedLocation: VerifiedLocation) => void;
  onUpdateTimelineAndLocation?: (
    updatedMilestones: HistoricalImageryItem[],
    updatedLocation: VerifiedLocation
  ) => void;
  onUpdateBoundaryDevelopment?: (updated: BoundaryDevelopmentImagery) => void;
}

export const TimelineTrackingManager: React.FC<TimelineTrackingManagerProps> = ({
  report,
  onUpdateTimeline,
  location,
  onUpdateLocation,
  onUpdateTimelineAndLocation,
  onUpdateBoundaryDevelopment,
}) => {
  const currentMapZoom = location?.mapZoom || report.location?.mapZoom || 15;
  const [persistedZoomScale, setPersistedZoomScale] = useState<number>(
    location?.zoomScale || 1
  );

  // Sync persistedZoomScale if location.zoomScale updates externally
  useEffect(() => {
    if (typeof location?.zoomScale === 'number' && location.zoomScale !== persistedZoomScale) {
      setPersistedZoomScale(location.zoomScale);
    }
  }, [location?.zoomScale, persistedZoomScale]);

  const step4Lat = location?.lat || report.location?.lat || (report.metadata?.lat || 0);
  const step4Lng = location?.lng || report.location?.lng || (report.metadata?.lng || 0);
  const step4Address = location?.formattedAddress || report.location?.formattedAddress || report.metadata?.address || '';
  const projectName = report.metadata?.projectName || 'Subject Property';

  // Active Map Location (defaults to Step 4, but user can search any other site worldwide)
  const [activeLat, setActiveLat] = useState<number>(step4Lat);
  const [activeLng, setActiveLng] = useState<number>(step4Lng);
  const [activeAddress, setActiveAddress] = useState<string>(step4Address);

  // Maintain fresh refs to prevent stale closure bugs during map zoom
  const locationRef = useRef(location);
  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  const activeLatRef = useRef(activeLat);
  useEffect(() => {
    activeLatRef.current = activeLat;
  }, [activeLat]);

  const activeLngRef = useRef(activeLng);
  useEffect(() => {
    activeLngRef.current = activeLng;
  }, [activeLng]);

  const activeAddressRef = useRef(activeAddress);
  useEffect(() => {
    activeAddressRef.current = activeAddress;
  }, [activeAddress]);

  const milestonesRef = useRef<HistoricalImageryItem[]>([]);

  const [persistedPanX, setPersistedPanX] = useState<number>(location?.panX || 0);
  const [persistedPanY, setPersistedPanY] = useState<number>(location?.panY || 0);

  const handleZoomScaleChange = (scale: number) => {
    setPersistedZoomScale(scale);
    if (scale <= 1) {
      setPersistedPanX(0);
      setPersistedPanY(0);
    }
    const currentLoc = locationRef.current || report.location;
    const nextLoc: VerifiedLocation = {
      ...currentLoc,
      lat: activeLatRef.current,
      lng: activeLngRef.current,
      formattedAddress: activeAddressRef.current,
      zoomScale: scale,
      panX: scale <= 1 ? 0 : persistedPanX,
      panY: scale <= 1 ? 0 : persistedPanY,
    };
    if (onUpdateTimelineAndLocation && milestonesRef.current.length > 0) {
      onUpdateTimelineAndLocation(milestonesRef.current, nextLoc);
    } else if (onUpdateLocation) {
      onUpdateLocation(nextLoc);
    }
  };

  const handlePanChange = (panX: number, panY: number) => {
    setPersistedPanX(panX);
    setPersistedPanY(panY);
    const currentLoc = locationRef.current || report.location;
    const nextLoc: VerifiedLocation = {
      ...currentLoc,
      lat: activeLatRef.current,
      lng: activeLngRef.current,
      formattedAddress: activeAddressRef.current,
      zoomScale: persistedZoomScale,
      panX,
      panY,
    };
    if (onUpdateTimelineAndLocation && milestonesRef.current.length > 0) {
      onUpdateTimelineAndLocation(milestonesRef.current, nextLoc);
    } else if (onUpdateLocation) {
      onUpdateLocation(nextLoc);
    }
  };

  const handleMapZoomChange = (zoom: number) => {
    const currentLoc = locationRef.current || report.location;
    const nextLoc: VerifiedLocation = {
      ...currentLoc,
      lat: activeLatRef.current,
      lng: activeLngRef.current,
      formattedAddress: activeAddressRef.current,
      mapZoom: zoom,
    };
    if (onUpdateTimelineAndLocation && milestonesRef.current.length > 0) {
      onUpdateTimelineAndLocation(milestonesRef.current, nextLoc);
    } else if (onUpdateLocation) {
      onUpdateLocation(nextLoc);
    }
  };

  // Top Search Location Autocomplete States
  const [searchQuery, setSearchQuery] = useState<string>(step4Address);
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);
  const [isLoadingReleases, setIsLoadingReleases] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const searchDebounceRef = useRef<any>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Timeline Milestones (populated with real capture dates)
  const [milestones, setMilestones] = useState<HistoricalImageryItem[]>(() => {
    const raw =
      report.timelineMilestones && report.timelineMilestones.length > 0
        ? report.timelineMilestones
        : generateTimelineMilestones(step4Lat, step4Lng, projectName, currentMapZoom);
    return raw.map((m) =>
      m.imageUrl && m.imageUrl.includes('image18')
        ? { ...m, imageUrl: getHistoricalSatelliteUrl(step4Lat, step4Lng, m.year || 2023, currentMapZoom) }
        : m
    );
  });

  const [activeTab, setActiveTab] = useState<number>(0);
  const [drawMode, setDrawMode] = useState<'idle' | 'boundary' | 'pin'>('idle');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [syncBoundaryAcrossYears, setSyncBoundaryAcrossYears] = useState<boolean>(true);
  const [isBoundaryCleared, setIsBoundaryCleared] = useState<boolean>(false);
  const [customBoundaryPoints, setCustomBoundaryPoints] = useState<BoundaryPoint[] | null>(null);
  const playTimerRef = useRef<any>(null);

  // Dynamically compute available years strictly from verified captures with actual satellite imagery
  const availableYears: number[] = useMemo(() => {
    const yrs: number[] = Array.from(
      new Set(
        milestones
          .map((m) => m.year)
          .filter((y): y is number => typeof y === 'number' && !isNaN(y))
      )
    ).sort((a, b) => a - b);
    return yrs.length > 0 ? yrs : [2014, 2016, 2018, 2020, 2022, 2024, 2026];
  }, [milestones]);

  const minYear: number = availableYears[0] ?? 2014;
  const maxYear: number = availableYears[availableYears.length - 1] ?? 2026;

  const currentMilestone = milestones[activeTab] || milestones[0];
  const activeYear: number =
    typeof currentMilestone?.year === 'number' ? currentMilestone.year : minYear;
  const activePercent: number =
    maxYear > minYear ? ((activeYear - minYear) / (maxYear - minYear)) * 100 : 50;

  // Sync with prop updates if Step 4 updates
  useEffect(() => {
    if (location?.lat && location?.lng) {
      setActiveLat(location.lat);
      setActiveLng(location.lng);
      if (location.formattedAddress) {
        setActiveAddress(location.formattedAddress);
        setSearchQuery(location.formattedAddress);
      }
      loadVerifiedReleasesForLocation(location.lat, location.lng, location.formattedAddress || 'Selected Site');
    }
  }, [location?.lat, location?.lng, location?.formattedAddress]);

  // Initial load of verified releases on mount
  useEffect(() => {
    loadVerifiedReleasesForLocation(step4Lat, step4Lng, step4Address);
  }, []);

  // Global click outside listener to close search autocomplete dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateMilestonesList = (updated: HistoricalImageryItem[], customLoc?: VerifiedLocation) => {
    milestonesRef.current = updated;
    setMilestones(updated);
    if (onUpdateTimelineAndLocation) {
      const currentLoc = customLoc || {
        ...(locationRef.current || report.location),
        lat: activeLatRef.current,
        lng: activeLngRef.current,
        formattedAddress: activeAddressRef.current,
        zoomScale: persistedZoomScale,
      };
      onUpdateTimelineAndLocation(updated, currentLoc);
    } else {
      onUpdateTimeline(updated);
    }
  };

  const handleUpdateMilestone = (index: number, field: keyof HistoricalImageryItem, val: any) => {
    const updated = [...milestones];
    if (updated[index]) {
      updated[index] = {
        ...updated[index],
        [field]: val,
      };
      updateMilestonesList(updated);
    }
  };

  // Load verified releases from /api/wayback-releases for ANY coordinates
  const loadVerifiedReleasesForLocation = async (lat: number, lng: number, addr: string) => {
    setIsLoadingReleases(true);
    try {
      const activeZoom = locationRef.current?.mapZoom || report.location?.mapZoom || 15;
      const res = await fetch(`/api/wayback-releases?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&zoom=${activeZoom}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.releases) && data.releases.length > 0) {
        const seenLabels = new Set<string>();
        const uniqueReleases = data.releases.filter((rel: any) => {
          const key = `${rel.year}-${rel.dateLabel}`;
          if (seenLabels.has(key)) return false;
          seenLabels.add(key);
          return true;
        });

        const newMilestones: HistoricalImageryItem[] = uniqueReleases.map((rel: any, idx: number) => {
          const existing = milestones.find((m) => m.year === rel.year);
          return {
            id: rel.id || `tm-${rel.year}-${idx}`,
            year: rel.year,
            dateLabel: rel.dateLabel,
            imageUrl: rel.imageUrl,
            source: rel.source || `Esri Wayback Archive (${rel.dateLabel})`,
            areaReviewed: existing?.areaReviewed || 'Site Footprint & Boundary Demarcation',
            observedChange: existing?.observedChange || rel.observation || `Satellite capture recorded for ${rel.dateLabel}.`,
            confidence: 'High',
            isAvailable: true,
            boundaryPoints: isBoundaryCleared
              ? []
              : customBoundaryPoints && customBoundaryPoints.length > 0
              ? customBoundaryPoints
              : existing?.boundaryPoints || [],
            pins: isBoundaryCleared ? [] : existing?.pins || [],
            notes: existing?.notes || [
              rel.observation || `High-resolution satellite observation for ${rel.dateLabel}.`,
              'Corridor access and perimeter structures audited.',
            ],
            sensor: rel.sensor,
            acquisitionDate: rel.acquisitionDate,
            resolution: rel.resolution,
            releaseNum: rel.releaseNum,
          };
        });

        const nextLoc: VerifiedLocation = {
          ...(locationRef.current || report.location),
          lat,
          lng,
          formattedAddress: addr,
          isConfirmed: true,
        };
        updateMilestonesList(newMilestones, nextLoc);
        setActiveTab(newMilestones.length - 1);
        showNotice(`Discovered ${newMilestones.length} verified satellite capture epochs for ${addr.split(',')[0]}`);
      }
    } catch (err) {
      console.warn('Could not load verified releases:', err);
    } finally {
      setIsLoadingReleases(false);
    }
  };

  // Top Location Search Handler (Autocomplete)
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoadingSuggestions(true);
    setShowSuggestions(true);

    searchDebounceRef.current = setTimeout(async () => {
      try {
        const results = await searchLocationAutocomplete(query);
        setSuggestions(results);
      } catch (err) {
        console.error('Location autocomplete error:', err);
        setSuggestions([]);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 300);
  };

  // Select Autocomplete Suggestion or Execute Search
  const handleSelectSuggestion = async (s: AutocompleteSuggestion) => {
    const label = s.description || s.name;
    setSearchQuery(label);
    setShowSuggestions(false);
    setIsGeocoding(true);

    try {
      if (s.lat && s.lng) {
        applyNewLocation(s.lat, s.lng, label);
      } else {
        const res = await geocodeLocation(label);
        if (res) {
          applyNewLocation(res.lat, res.lng, res.formattedAddress || label);
        } else {
          alert('Could not resolve coordinates for this location. Please try another query.');
        }
      }
    } catch (err) {
      console.error('Search geocoding error:', err);
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleExecuteSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsGeocoding(true);
    setShowSuggestions(false);

    try {
      const res = await geocodeLocation(searchQuery.trim());
      if (res) {
        applyNewLocation(res.lat, res.lng, res.formattedAddress || searchQuery);
      } else {
        alert('Could not find location. Please try a different query.');
      }
    } catch (err) {
      console.error('Search geocoding error:', err);
    } finally {
      setIsGeocoding(false);
    }
  };

  const applyNewLocation = (newLat: number, newLng: number, newAddr: string) => {
    setActiveLat(newLat);
    setActiveLng(newLng);
    setActiveAddress(newAddr);
    setSearchQuery(newAddr);
    if (onUpdateLocation) {
      const currentLoc = locationRef.current || report.location;
      onUpdateLocation({
        ...currentLoc,
        lat: newLat,
        lng: newLng,
        formattedAddress: newAddr,
        isConfirmed: true,
      });
    }
    loadVerifiedReleasesForLocation(newLat, newLng, newAddr);
  };

  // Re-sync with Step 4 Location
  const handleSyncWithStep4 = () => {
    const lat = location?.lat || report.location?.lat || step4Lat;
    const lng = location?.lng || report.location?.lng || step4Lng;
    const addr = location?.formattedAddress || report.location?.formattedAddress || step4Address;
    setActiveLat(lat);
    setActiveLng(lng);
    setActiveAddress(addr);
    setSearchQuery(addr);
    loadVerifiedReleasesForLocation(lat, lng, addr);
  };

  const showNotice = (msg: string) => {
    setSyncNotice(msg);
    setTimeout(() => setSyncNotice(null), 3500);
  };

  // Year Change from Timeline Slider or Stepper
  const handleYearChange = (selectedYear: number) => {
    const existingIdx = milestones.findIndex((m) => m.year === selectedYear);
    if (existingIdx >= 0) {
      setActiveTab(existingIdx);
      if (isBoundaryCleared) {
        if (milestones[existingIdx].boundaryPoints?.length) {
          handleUpdateMilestone(existingIdx, 'boundaryPoints', []);
        }
      } else if (syncBoundaryAcrossYears && customBoundaryPoints && customBoundaryPoints.length > 0) {
        if (milestones[existingIdx].boundaryPoints !== customBoundaryPoints) {
          handleUpdateMilestone(existingIdx, 'boundaryPoints', customBoundaryPoints);
        }
      }
      return;
    }

    // Snap to closest available year
    const closestYr = availableYears.reduce((prev, curr) =>
      Math.abs((curr ?? minYear) - selectedYear) < Math.abs((prev ?? minYear) - selectedYear)
        ? curr
        : prev,
      minYear
    );
    const closestIdx = milestones.findIndex((m) => m.year === closestYr);
    if (closestIdx >= 0) {
      setActiveTab(closestIdx);
    }
  };

  // Stepper Previous / Next (Strictly stepping between real capture years)
  const handleStepYear = (direction: 'prev' | 'next') => {
    const currentIdx = availableYears.indexOf(activeYear);
    if (currentIdx === -1) {
      if (availableYears.length > 0) handleYearChange(availableYears[0] ?? minYear);
      return;
    }
    if (direction === 'prev') {
      const nextIdx = Math.max(0, currentIdx - 1);
      handleYearChange(availableYears[nextIdx] ?? minYear);
    } else {
      const nextIdx = Math.min(availableYears.length - 1, currentIdx + 1);
      handleYearChange(availableYears[nextIdx] ?? maxYear);
    }
  };

  // Time-lapse auto play strictly across verified historical capture epochs
  useEffect(() => {
    if (isPlaying && availableYears.length > 0) {
      playTimerRef.current = setInterval(() => {
        const currentIdx = availableYears.indexOf(activeYear);
        const nextIdx = (currentIdx + 1) % availableYears.length;
        handleYearChange(availableYears[nextIdx]);
      }, 1600);
    } else {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    }
    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying, activeYear, availableYears]);

  // Drawing Handlers
  const handleUpdateBoundaryPoints = (pts: BoundaryPoint[]) => {
    setCustomBoundaryPoints(pts);
    setIsBoundaryCleared(pts.length === 0);
    if (syncBoundaryAcrossYears) {
      const updated = milestones.map((m) => ({
        ...m,
        boundaryPoints: pts,
      }));
      updateMilestonesList(updated);
    } else {
      handleUpdateMilestone(activeTab, 'boundaryPoints', pts);
    }
  };

  const handleUpdateCalloutPins = (pins: CalloutPin[]) => {
    setIsBoundaryCleared(false);
    if (syncBoundaryAcrossYears) {
      const updated = milestones.map((m) => ({
        ...m,
        pins,
      }));
      updateMilestonesList(updated);
    } else {
      handleUpdateMilestone(activeTab, 'pins', pins);
    }
  };

  const handleUndoPoint = () => {
    if (!currentMilestone?.boundaryPoints || currentMilestone.boundaryPoints.length === 0) return;
    const pts = currentMilestone.boundaryPoints.slice(0, -1);
    handleUpdateBoundaryPoints(pts);
  };

  const handleClearBoundary = () => {
    setIsBoundaryCleared(true);
    setCustomBoundaryPoints([]);
    setDrawMode('idle');
    const updated = milestones.map((m) => ({
      ...m,
      boundaryPoints: [],
      pins: [],
    }));
    updateMilestonesList(updated);
    showNotice('Red boundary lines and points cleared from all timeline years and output.');
  };

  const handleResetDefaultBoundary = () => {
    setIsBoundaryCleared(true);
    setCustomBoundaryPoints([]);
    setDrawMode('idle');
    const updated = milestones.map((m) => ({
      ...m,
      boundaryPoints: [],
      pins: [],
    }));
    updateMilestonesList(updated);
    showNotice('Reset canvas — all boundary lines and points cleared.');
  };

  // Milestone Notes Handlers
  const handleUpdateNote = (milestoneIndex: number, noteIndex: number, text: string) => {
    const updated = [...milestones];
    const m = updated[milestoneIndex];
    if (m) {
      const notes = [...(m.notes || [])];
      notes[noteIndex] = text;
      updated[milestoneIndex] = { ...m, notes };
      updateMilestonesList(updated);
    }
  };

  const handleAddNote = (milestoneIndex: number) => {
    const updated = [...milestones];
    const m = updated[milestoneIndex];
    if (m) {
      const notes = [...(m.notes || [])];
      const nextNum = notes.length + 1;
      notes.push(`Observation #${nextNum}: Site development and structural progress.`);
      updated[milestoneIndex] = { ...m, notes };
      updateMilestonesList(updated);
    }
  };

  const handleDeleteNote = (milestoneIndex: number, noteIndex: number) => {
    const updated = [...milestones];
    const m = updated[milestoneIndex];
    if (m && m.notes) {
      const notes = m.notes.filter((_, i) => i !== noteIndex);
      updated[milestoneIndex] = { ...m, notes };
      updateMilestonesList(updated);
    }
  };

  const handleAddMilestone = () => {
    const nextIdx = milestones.length + 1;
    const yr = 2014 + ((nextIdx * 2) % 12);
    const newM: HistoricalImageryItem = {
      id: `tm-${Date.now()}`,
      year: yr,
      dateLabel: `June ${yr}`,
      imageUrl: getHistoricalSatelliteUrl(activeLat, activeLng, yr, currentMapZoom),
      source: 'Google Earth Historical Imagery Archives',
      areaReviewed: 'Site Demarcation & Perimeter Activity',
      observedChange: `Progressive development and perimeter boundary stabilization observed for ${projectName}.`,
      confidence: 'High',
      isAvailable: true,
      boundaryPoints: isBoundaryCleared
        ? []
        : customBoundaryPoints && customBoundaryPoints.length > 0
        ? customBoundaryPoints
        : [
            { x: 26, y: 16 },
            { x: 74, y: 16 },
            { x: 74, y: 84 },
            { x: 26, y: 84 },
          ],
      pins: [
        { id: 1, label: '1', x: 50, y: 16 },
      ],
      notes: [
        `The Image shows active development and boundary stabilization for ${projectName}.`,
        'Direct vehicular access corridor maintained.',
      ],
    };
    updateMilestonesList([...milestones, newM]);
    setActiveTab(milestones.length);
  };

  const handleDeleteMilestone = (index: number) => {
    if (milestones.length <= 2) {
      alert('At least 2 historical timeline milestones are required for the slide report pair.');
      return;
    }
    const updated = milestones.filter((_, i) => i !== index);
    updateMilestonesList(updated);
    if (activeTab >= updated.length) {
      setActiveTab(Math.max(0, updated.length - 1));
    }
  };

  const handleMoveMilestone = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === milestones.length - 1)
    ) {
      return;
    }
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...milestones];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    updateMilestonesList(updated);
    setActiveTab(targetIdx);
  };

  const handleImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        handleUpdateMilestone(index, 'imageUrl', dataUrl);
        handleUpdateMilestone(index, 'source', 'Custom High-Res Imagery Upload');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-200">
      {/* 1. TOP HEADER: Step Title & Interactive Location Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        {/* Title */}
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#1B2A4A] text-[#C8962E] flex items-center justify-center font-bold text-sm shadow-xs">
            5
          </span>
          <div>
            <h3 className="text-base font-black text-[#1B2A4A] flex items-center gap-2">
              <History className="w-5 h-5 text-[#C8962E]" />
              <span>Historical Imagery Timeline Tracking</span>
            </h3>
          </div>
        </div>

        {/* Interactive Location Search Input & Sync Button */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {/* Search Box with Autocomplete Dropdown */}
          <div ref={searchContainerRef} className="relative w-full sm:w-[400px]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchInputChange}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleExecuteSearch();
                }}
                placeholder="Search any location or site worldwide..."
                className="w-full pl-9 pr-8 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-[#1A73E8] rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all shadow-xs"
              />
              {isLoadingSuggestions || isGeocoding || isLoadingReleases ? (
                <Loader2 className="w-4 h-4 text-[#1A73E8] animate-spin absolute right-2.5" />
              ) : searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSuggestions([]);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 absolute right-2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden z-50 max-h-60 overflow-y-auto">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestion(s)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 border-b border-slate-100 last:border-none flex items-start gap-2 text-xs transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-red-500 flex-none mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block leading-tight">{s.name || s.description.split(',')[0]}</span>
                      <span className="text-[11px] text-slate-500 block truncate">{s.description || s.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sync with Step 4 Button */}
          <button
            type="button"
            onClick={handleSyncWithStep4}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs flex-none"
            title="Reset coordinates and imagery back to Step 4's location"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#C8962E]" />
            <span className="hidden sm:inline">Sync Step 4</span>
            <span className="sm:hidden">Sync</span>
          </button>
        </div>
      </div>

      {/* Sync / Update Toast Notice */}
      {syncNotice && (
        <div className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-800 flex items-center gap-2 animate-in fade-in">
          <Check className="w-3.5 h-3.5 text-emerald-600 flex-none" />
          <span>{syncNotice}</span>
        </div>
      )}

      {/* 2. REAL-CAPTURE SATELLITE TIMELINE SLIDER (Only Real Historical Capture Keypoints) */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        {/* Timeline Controls Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Historical Imagery Badge */}
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-800">
              <History className="w-4 h-4 text-[#1A73E8]" />
              <span>Verified Satellite Captures</span>
            </div>

            {/* Stepper Buttons (< and >) with Selected Date Pill */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => handleStepYear('prev')}
                disabled={activeYear <= minYear}
                className="p-1 rounded hover:bg-white text-slate-700 disabled:opacity-30 cursor-pointer transition-all"
                title="Previous Verified Capture"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="px-3 py-0.5 bg-white text-[#1B2A4A] font-black text-xs rounded shadow-2xs">
                {currentMilestone?.dateLabel || activeYear}
              </div>

              <button
                type="button"
                onClick={() => handleStepYear('next')}
                disabled={activeYear >= maxYear}
                className="p-1 rounded hover:bg-white text-slate-700 disabled:opacity-30 cursor-pointer transition-all"
                title="Next Verified Capture"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Time-lapse Play / Pause Button */}
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                isPlaying
                  ? 'bg-amber-500 text-slate-950 shadow-xs ring-2 ring-amber-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title={isPlaying ? 'Pause timeline playback' : 'Play automated time-lapse progression'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'Playing...' : 'Time-Lapse'}</span>
            </button>
          </div>

          {/* Interactive Google Earth Web & Timelapse Launchers */}
          <div className="flex items-center gap-2">
            <a
              href={`https://earth.google.com/web/@${activeLat.toFixed(5)},${activeLng.toFixed(5)},400a,800d,35y,0t,0r`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-[#1A73E8] border border-blue-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              title="Open this location in interactive Google Earth 3D Web viewer"
            >
              <Globe className="w-3.5 h-3.5 text-[#1A73E8]" />
              <span>Google Earth 3D</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>

            <a
              href={`https://earthengine.google.com/timelapse#v=${activeLat.toFixed(5)},${activeLng.toFixed(5)},14.5,latLng&t=3.5`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              title="View Google Earth Engine Timelapse (1984–Present) for this coordinate"
            >
              <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
              <span>Earth Engine Timelapse</span>
            </a>
          </div>
        </div>

        {/* The Track Bar with Ticks & Scrubber strictly snapped to verified captures */}
        <div className="relative pt-2 pb-6 px-3 select-none">
          {/* Light Blue Rounded Pill Track with Click & Drag Scrubbing */}
          <div
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              const targetYr = Math.round(minYear + clickPct * (maxYear - minYear));
              const nearest = availableYears.reduce((prev, curr) =>
                Math.abs((curr ?? minYear) - targetYr) < Math.abs((prev ?? minYear) - targetYr) ? curr : prev,
                minYear
              );
              handleYearChange(nearest);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickPct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                const targetYr = Math.round(minYear + clickPct * (maxYear - minYear));
                const nearest = availableYears.reduce((prev, curr) =>
                  Math.abs((curr ?? minYear) - targetYr) < Math.abs((prev ?? minYear) - targetYr) ? curr : prev,
                  minYear
                );
                if (nearest !== activeYear) {
                  handleYearChange(nearest);
                }
              }
            }}
            className="relative w-full h-7 bg-[#DDE9F8] rounded-full flex items-center cursor-pointer shadow-inner touch-none"
          >
            {/* Discrete Dot Markers along the Track ONLY for Available Capture Years */}
            {availableYears.map((yr) => {
              const pct = maxYear > minYear ? ((yr - minYear) / (maxYear - minYear)) * 100 : 50;
              const hasMilestone = milestones.some((m) => m.year === yr);
              const isSelected = activeYear === yr;
              return (
                <div
                  key={yr}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleYearChange(yr);
                  }}
                  className="absolute -translate-x-1/2 flex items-center justify-center cursor-pointer group"
                  style={{ left: `${pct}%` }}
                  title={`${yr} Verified Capture`}
                >
                  <div
                    className={`rounded-full transition-all ${
                      isSelected
                        ? 'w-3 h-3 bg-[#1A73E8] ring-4 ring-blue-300'
                        : hasMilestone
                        ? 'w-2.5 h-2.5 bg-[#1B2A4A] ring-2 ring-white group-hover:scale-125'
                        : 'w-1.5 h-1.5 bg-[#4A7BB0] group-hover:scale-150 group-hover:bg-[#1A73E8]'
                    }`}
                  />
                </div>
              );
            })}

            {/* Circular Blue Scrubber Thumb on Selected Year */}
            <div
              className="absolute -translate-x-1/2 w-6 h-6 rounded-full bg-[#1A73E8] border-2 border-white shadow-lg ring-2 ring-blue-300/60 flex items-center justify-center cursor-grab active:cursor-grabbing transition-all z-20 pointer-events-none"
              style={{ left: `${activePercent}%` }}
            >
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
          </div>

          {/* Capture Year Labels Beneath the Track (Only verified capture keypoints) */}
          <div className="relative w-full h-4 mt-1.5">
            {availableYears.map((yr) => {
              const pct = maxYear > minYear ? ((yr - minYear) / (maxYear - minYear)) * 100 : 50;
              const isCurrent = activeYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => handleYearChange(yr)}
                  className={`absolute -translate-x-1/2 text-[10px] font-bold cursor-pointer transition-colors ${
                    isCurrent ? 'text-[#1A73E8] font-black scale-110' : 'text-slate-500 hover:text-slate-800'
                  }`}
                  style={{ left: `${pct}%` }}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. FULL-WIDTH INTERACTIVE SATELLITE MAP (Broad Visibility - Covering Full Width) */}
      <div className="w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col">
        {/* Map Top Bar: Title & Drawing Controls */}
        <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-400 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Interactive Satellite Canvas (Full Width Google Earth View)</span>
            </span>
          </div>

          {/* Drawing Mode Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setDrawMode(drawMode === 'boundary' ? 'idle' : 'boundary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                drawMode === 'boundary'
                  ? 'bg-red-600 text-white shadow-xs ring-2 ring-red-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title="Click points on the satellite map to draw site boundary lines"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>{drawMode === 'boundary' ? 'Drawing Boundary...' : 'Draw Boundary'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawMode(drawMode === 'pin' ? 'idle' : 'pin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                drawMode === 'pin'
                  ? 'bg-amber-500 text-slate-950 shadow-xs ring-2 ring-amber-300'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
              title="Click anywhere on the satellite map to drop a numbered pin badge"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{drawMode === 'pin' ? 'Dropping Pin...' : '+ Add Pin'}</span>
            </button>

            {drawMode === 'boundary' && (
              <>
                <button
                  type="button"
                  onClick={handleUndoPoint}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                  title="Undo last point"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDrawMode('idle')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                  title="Finish drawing"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Done</span>
                </button>
              </>
            )}

            {/* Sync Across All Years Toggle */}
            <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700 select-none hover:bg-slate-800 transition-colors" title="When enabled, your drawn red lines or cleared status apply to all timeline years">
              <input
                type="checkbox"
                checked={syncBoundaryAcrossYears}
                onChange={(e) => setSyncBoundaryAcrossYears(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-red-600 focus:ring-red-500 cursor-pointer"
              />
              <span>Sync All Years</span>
            </label>

            {/* Clear Red Lines Button */}
            <button
              type="button"
              onClick={handleClearBoundary}
              className="px-2.5 py-1 rounded-lg bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-800/60 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
              title="Permanently remove red boundary lines across all timeline years"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Lines</span>
            </button>

            <button
              type="button"
              onClick={handleResetDefaultBoundary}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-300 text-xs cursor-pointer transition-colors"
              title="Reset to default boundary layout"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Full-Width Interactive Satellite Map Component (Height 360px matching Step 4 framing) */}
        <HistoricalInteractiveMap
          lat={activeLat}
          lng={activeLng}
          year={activeYear}
          imageUrl={currentMilestone?.imageUrl}
          dateLabel={currentMilestone?.dateLabel}
          sensor={currentMilestone?.sensor}
          boundaryPoints={
            isBoundaryCleared
              ? []
              : customBoundaryPoints && customBoundaryPoints.length > 0
              ? customBoundaryPoints
              : currentMilestone?.boundaryPoints || []
          }
          pins={currentMilestone?.pins || []}
          drawMode={drawMode}
          onUpdateBoundary={handleUpdateBoundaryPoints}
          onUpdatePins={handleUpdateCalloutPins}
          onClearBoundary={handleClearBoundary}
          onFinishDrawing={() => setDrawMode('idle')}
          height="360px"
          zoomScale={persistedZoomScale}
          onZoomScaleChange={handleZoomScaleChange}
          panX={persistedPanX}
          panY={persistedPanY}
          onPanChange={handlePanChange}
          mapZoom={currentMapZoom}
          onMapZoomChange={handleMapZoomChange}
        />
      </div>

      {/* 4. BELOW THE MAP: Milestone Tabs & Detailed Observations Editor */}
      <div className="w-full space-y-4 pt-1">
        {/* Milestones Header & Add Epoch Action */}
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-2">
            <span>Historical Captures ({milestones.length} Epochs • {Math.ceil(milestones.length / 2)} Slides)</span>
          </h4>
          <button
            type="button"
            onClick={handleAddMilestone}
            className="px-3.5 py-1.5 rounded-lg bg-[#43637d] hover:bg-[#344e63] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs border border-[#43637d]"
          >
            <Plus className="w-3.5 h-3.5 text-amber-300" />
            <span>Add Historical Epoch</span>
          </button>
        </div>

        {/* Horizontal Milestone Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
          {milestones.map((m, idx) => {
            const isSelected = activeTab === idx;
            return (
              <button
                key={m.id || idx}
                type="button"
                onClick={() => {
                  setActiveTab(idx);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex-none flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#43637d] text-white shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                    isSelected ? 'bg-[#C8962E] text-slate-950 font-black' : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {idx + 1}
                </span>
                <span>{m.dateLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Active Milestone Detailed Editor Card (Below Map) */}
        {currentMilestone && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            {/* Header: Display Label, Year Badge, Move & Delete */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-4 flex-wrap">
                {/* Active Year Badge linked to Timeline Slider */}
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Epoch Year:</span>
                  <span className="text-xs font-black text-[#1A73E8]">
                    {currentMilestone.year || activeYear}
                  </span>
                </div>

                {/* Display Label (e.g. December 2025) */}
                <div className="flex items-center gap-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Display Label:</label>
                  <input
                    type="text"
                    value={currentMilestone.dateLabel}
                    onChange={(e) => handleUpdateMilestone(activeTab, 'dateLabel', e.target.value)}
                    placeholder="e.g. December 2025"
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#1B2A4A] focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1A73E8]"
                  />
                </div>

                {/* Verified Satellite Sensor & Acquisition Date Badge */}
                {currentMilestone.sensor && (
                  <div className="flex items-center gap-2 bg-blue-50/80 border border-blue-200 px-3 py-1.5 rounded-xl shadow-2xs text-xs">
                    <span className="text-xs">🛰️</span>
                    <span className="text-[11px] font-bold text-blue-900">
                      {currentMilestone.sensor}
                    </span>
                    {currentMilestone.acquisitionDate && (
                      <span className="text-[10px] text-blue-700 font-semibold border-l border-blue-200 pl-2">
                        Shot Date: <strong>{currentMilestone.acquisitionDate}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Move & Delete Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMoveMilestone(activeTab, 'up')}
                  disabled={activeTab === 0}
                  className="p-1.5 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-700 cursor-pointer"
                  title="Move earlier"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveMilestone(activeTab, 'down')}
                  disabled={activeTab === milestones.length - 1}
                  className="p-1.5 rounded-lg hover:bg-slate-200 disabled:opacity-30 text-slate-700 cursor-pointer"
                  title="Move later"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteMilestone(activeTab)}
                  className="p-1.5 rounded-lg hover:bg-red-100 text-red-600 cursor-pointer ml-1"
                  title="Delete milestone"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Satellite Image URL & Custom Upload */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-slate-500 flex items-center justify-between">
                <span>Satellite Image URL (Real Capture for Year {currentMilestone.year || activeYear})</span>
                <span className="text-emerald-700 font-semibold text-[11px] flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  <span>Verified Sub-Meter Satellite Capture</span>
                </span>
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={currentMilestone.imageUrl}
                  onChange={(e) => handleUpdateMilestone(activeTab, 'imageUrl', e.target.value)}
                  placeholder="https://... or /api/historical-satellite?..."
                  className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-700"
                />
                <label className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs flex-none">
                  <Upload className="w-3.5 h-3.5 text-[#C8962E]" />
                  <span>Upload Custom Capture</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(activeTab, e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Numbered Engineering Observations (Printed on Slide) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-bold text-slate-500">
                  Numbered Engineering Observations (Printed on Slide)
                </label>
                <button
                  type="button"
                  onClick={() => handleAddNote(activeTab)}
                  className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Note</span>
                </button>
              </div>

              <div className="space-y-2">
                {(currentMilestone.notes || []).map((note, noteIdx) => (
                  <div key={noteIdx} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#1B2A4A] text-amber-300 flex items-center justify-center font-bold text-xs flex-none shadow-xs">
                      {noteIdx + 1}
                    </span>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => handleUpdateNote(activeTab, noteIdx, e.target.value)}
                      placeholder="Observation text..."
                      className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1A73E8]"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(activeTab, noteIdx)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer transition-colors"
                      title="Delete observation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOUNDARY WALL IMAGERY & SITE PHOTOGRAPHS (FOLLOWING SLIDE) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-[#1B2A4A] to-[#243B67] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-white">
                Boundary Wall Google Imagery &amp; Site Photographs Page
              </h4>
              <p className="text-xs text-slate-300">
                Ground-level Google Street View perspective along property boundary walls for{' '}
                <span className="font-mono text-amber-300 font-semibold">
                  {Number(location?.lat ?? report.location?.lat ?? 28.63832).toFixed(4)}°N,{' '}
                  {Number(location?.lng ?? report.location?.lng ?? 77.37025).toFixed(4)}°E
                </span>.
                Clean static photos render on slides and PPT exports. Preview live 360° panoramas or upload custom site photos below.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onUpdateBoundaryDevelopment?.({
                topTitle: report.boundaryDevelopment?.topTitle || DEFAULT_TOP_BANNER,
                bottomTitle: report.boundaryDevelopment?.bottomTitle || DEFAULT_BOTTOM_BANNER,
                topImages: [null, null, null, null],
                bottomImages: [null, null],
                googleApiKey: report.boundaryDevelopment?.googleApiKey,
              });
            }}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
            <span>Reset All 6 Slots to Auto Street View</span>
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Street View API Integration Callout */}
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-blue-900 block flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                Google Street View Static API (Optional for Official Street View Vehicle Captures)
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Live 360° panoramas can be previewed below without a key. To auto-download official Google Street View car photos directly into slides and PPT exports, enter your Google Maps API Key with Street View Static API enabled ($200 free monthly credit, ~28,000 photos/mo).
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="password"
                placeholder="Google Maps API Key (Optional)"
                value={report.boundaryDevelopment?.googleApiKey || ''}
                onChange={(e) =>
                  onUpdateBoundaryDevelopment?.({
                    ...(report.boundaryDevelopment || {}),
                    googleApiKey: e.target.value.trim(),
                  })
                }
                className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300 w-56"
              />
            </div>
          </div>

          {/* TOP SECTION: 4 BOUNDARY WALL GOOGLE IMAGERY SLOTS */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-black uppercase tracking-wider text-[#1E3A8A]">
                Top Banner Title &amp; 4 Boundary Wall Imagery Slots (2×2 Grid)
              </label>
              <span className="text-[11px] text-slate-500">
                Ground-level street perspective views or client uploaded photos
              </span>
            </div>

            <input
              type="text"
              value={report.boundaryDevelopment?.topTitle ?? DEFAULT_TOP_BANNER}
              onChange={(e) =>
                onUpdateBoundaryDevelopment?.({
                  ...(report.boundaryDevelopment || {}),
                  topTitle: e.target.value,
                })
              }
              className="w-full px-3.5 py-2 bg-[#D9DDE2]/60 border border-slate-300 rounded-xl text-xs font-bold text-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-blue-200"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((slotIdx) => {
                const effectiveReport = {
                  ...report,
                  location: location || report.location,
                };
                const { url, isCustomUpload } = getBoundarySlotImageUrl(
                  effectiveReport,
                  'top',
                  slotIdx
                );
                const { lat: safeLat, lng: safeLng } = resolveReportCoords(effectiveReport);
                const svInfo = getBoundarySlotStreetViewUrl(safeLat, safeLng, slotIdx);

                return (
                  <div
                    key={`wiz-top-${slotIdx}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col shadow-2xs group"
                  >
                    <div className="relative h-48 bg-slate-900 overflow-hidden">
                      {isCustomUpload ? (
                        <>
                          <img
                            src={url}
                            alt={`Boundary Wall Slot ${slotIdx + 1}`}
                            className="w-full h-full object-cover block"
                          />
                          <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md shadow bg-amber-600 text-white z-10">
                            Slot {slotIdx + 1}: Client Photo
                          </span>
                        </>
                      ) : (
                        <>
                          <iframe
                            src={svInfo.embedUrl}
                            className="w-full h-full border-0 block"
                            allowFullScreen
                            loading="lazy"
                            title={svInfo.label}
                          />
                          <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md shadow bg-blue-700/90 text-white pointer-events-none z-10">
                            {svInfo.label} • {svInfo.yaw}°
                          </span>
                          <a
                            href={svInfo.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/80 hover:bg-black text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow opacity-90 hover:opacity-100 transition-opacity z-10"
                            title="Open in Google Maps"
                          >
                            <ExternalLink className="w-3 h-3 text-amber-300" />
                            <span>Full Maps</span>
                          </a>
                        </>
                      )}
                    </div>

                    <div className="p-2.5 flex items-center justify-between gap-2 bg-white border-t border-slate-100">
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1B2A4A] hover:bg-[#253861] text-white text-xs font-semibold cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5 text-amber-300" />
                        <span>{isCustomUpload ? 'Replace Photo' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              const currentBd = report.boundaryDevelopment || {};
                              const topImages = [
                                ...(currentBd.topImages || [null, null, null, null]),
                              ];
                              topImages[slotIdx] = reader.result as string;
                              onUpdateBoundaryDevelopment?.({
                                ...currentBd,
                                topImages,
                              });
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {isCustomUpload && (
                        <button
                          type="button"
                          onClick={() => {
                            const currentBd = report.boundaryDevelopment || {};
                            const topImages = [
                              ...(currentBd.topImages || [null, null, null, null]),
                            ];
                            topImages[slotIdx] = null;
                            onUpdateBoundaryDevelopment?.({
                              ...currentBd,
                              topImages,
                            });
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          title="Revert to auto location imagery"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Auto</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* BOTTOM SECTION: 2 SITE PHOTOGRAPHS SLOTS */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-black uppercase tracking-wider text-[#1E3A8A]">
                Bottom Banner Title &amp; 2 Site Photographs Slots (1×2 Grid)
              </label>
              <span className="text-[11px] text-slate-500">
                Upload on-ground site photos or leave on Auto Location Fetch
              </span>
            </div>

            <input
              type="text"
              value={report.boundaryDevelopment?.bottomTitle ?? DEFAULT_BOTTOM_BANNER}
              onChange={(e) =>
                onUpdateBoundaryDevelopment?.({
                  ...(report.boundaryDevelopment || {}),
                  bottomTitle: e.target.value,
                })
              }
              className="w-full px-3.5 py-2 bg-[#D9DDE2]/60 border border-slate-300 rounded-xl text-xs font-bold text-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-blue-200"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1].map((slotIdx) => {
                const effectiveReport = {
                  ...report,
                  location: location || report.location,
                };
                const { url, isCustomUpload } = getBoundarySlotImageUrl(
                  effectiveReport,
                  'bottom',
                  slotIdx
                );
                const { lat: safeLat, lng: safeLng } = resolveReportCoords(effectiveReport);
                const svInfo = getBoundarySlotStreetViewUrl(safeLat, safeLng, slotIdx + 4);

                return (
                  <div
                    key={`wiz-bottom-${slotIdx}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col shadow-2xs group"
                  >
                    <div className="relative h-48 bg-slate-900 overflow-hidden">
                      {isCustomUpload ? (
                        <>
                          <img
                            src={url}
                            alt={`Site Photograph Slot ${slotIdx + 1}`}
                            className="w-full h-full object-cover block"
                          />
                          <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md shadow bg-amber-600 text-white z-10">
                            Site Photo {slotIdx + 1}: Client Uploaded
                          </span>
                        </>
                      ) : (
                        <>
                          <iframe
                            src={svInfo.embedUrl}
                            className="w-full h-full border-0 block"
                            allowFullScreen
                            loading="lazy"
                            title={svInfo.label}
                          />
                          <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md shadow bg-blue-700/90 text-white pointer-events-none z-10">
                            {svInfo.label} • {svInfo.yaw}°
                          </span>
                          <a
                            href={svInfo.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/80 hover:bg-black text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow opacity-90 hover:opacity-100 transition-opacity z-10"
                            title="Open in Google Maps"
                          >
                            <ExternalLink className="w-3 h-3 text-amber-300" />
                            <span>Full Maps</span>
                          </a>
                        </>
                      )}
                    </div>

                    <div className="p-2.5 flex items-center justify-between gap-2 bg-white border-t border-slate-100">
                      <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B2A4A] hover:bg-[#253861] text-white text-xs font-semibold cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5 text-amber-300" />
                        <span>
                          {isCustomUpload
                            ? 'Replace Site Photograph'
                            : 'Upload Client Site Photograph'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              const currentBd = report.boundaryDevelopment || {};
                              const bottomImages = [
                                ...(currentBd.bottomImages || [null, null]),
                              ];
                              bottomImages[slotIdx] = reader.result as string;
                              onUpdateBoundaryDevelopment?.({
                                ...currentBd,
                                bottomImages,
                              });
                            };
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                        />
                      </label>

                      {isCustomUpload && (
                        <button
                          type="button"
                          onClick={() => {
                            const currentBd = report.boundaryDevelopment || {};
                            const bottomImages = [
                              ...(currentBd.bottomImages || [null, null]),
                            ];
                            bottomImages[slotIdx] = null;
                            onUpdateBoundaryDevelopment?.({
                              ...currentBd,
                              bottomImages,
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          title="Revert to auto location imagery"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Auto</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
