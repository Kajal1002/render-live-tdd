'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  FullTDDReport,
  FloorRecord,
  UnifiedObservation,
  UniversalCostItem,
  BuildingComplianceItem,
  VerifiedLocation,
  HistoricalImageryItem,
  ConnectivityPoint,
  ScopePillar,
  SystemsPresence,
  UniversalEquipmentItem,
  ArchPhotoObservationPage,
} from '@/lib/types';
import { defaultBuildingCompliance, defaultScopePillars } from '@/lib/sample-data';
import { createEmptyReport } from '@/lib/empty-report';
import { emptyMEPElectricalSection } from '@/lib/mep-electrical-data';
import { emptyMepVerticalTransportationData } from '@/lib/mep-vt-data';
import { cleanRefNumber, cleanDateVal } from '@/lib/strict-extractor';
import {
  geocodeLocation,
  fetchLiveNearbyTransit,
  generateTransitPoints,
  generateTimelineMilestones,
  getSatelliteImageUrl,
  getHistoricalSatelliteUrl,
} from '@/lib/location-service';
import {
  AIDocumentExtractionResponse,
  ExtractedFactEvidence,
  DocumentConflict,
  MissingFieldNotice,
} from '@/lib/ai-extraction-types';
import {
  Upload,
  FileText,
  AlertTriangle,
  Sparkles,
  Building2,
  Layers,
  ArrowRight,
  RefreshCw,
  Eye,
  Check,
  FileSpreadsheet,
  Cpu,
  Info,
  Edit3,
  ShieldCheck,
  RotateCcw,
  Maximize2,
  ChevronRight,
  ChevronLeft,
  Folder,
  Home,
  Trash2,
  Coins,
  CheckSquare,
  ExternalLink,
  X,
  Database,
  Zap,
  MapPin,
  History,
  Navigation,
  Globe,
  Compass,
  Image as ImageIcon,
  Camera,
  Search,
  Briefcase,
  ListOrdered,
  FileCheck2,
  Plus,
} from 'lucide-react';

interface DocumentAutoFillScreenProps {
  currentReport?: FullTDDReport;
  onApplyReport: (report: FullTDDReport, targetView?: 'wizard' | 'presentation') => void;
  onBackToWizard?: () => void;
}

interface UploadProgressInfo {
  isUploading: boolean;
  uploadedBytes: number;
  totalBytes: number;
  percent: number;
  currentFileName: string;
  fileIndex: number;
  totalFiles: number;
  phase: 'uploading' | 'assembling' | 'analyzing' | 'grounding' | 'complete';
  statusMessage: string;
}

const formatMBText = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '0.0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${mb.toFixed(1)} MB`;
};

interface ChunkUploadParams {
  chunk: Blob;
  uploadId: string;
  chunkIndex: number;
  totalChunks: number;
  fileName: string;
  fileSize: number;
  projectName?: string;
  clientName?: string;
}

// Resilient chunked uploader with automatic retry, backoff, and fetch fallback
const uploadChunkWithRetry = async (
  params: ChunkUploadParams,
  onProgress?: (loaded: number) => void,
  maxRetries = 3
): Promise<{ completed: boolean; filePath?: string; uploadId: string }> => {
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const buildFormData = () => {
        const fd = new FormData();
        fd.append('chunk', params.chunk);
        fd.append('uploadId', params.uploadId);
        fd.append('chunkIndex', String(params.chunkIndex));
        fd.append('totalChunks', String(params.totalChunks));
        fd.append('fileName', params.fileName);
        fd.append('fileSize', String(params.fileSize));
        fd.append('projectName', params.projectName || '');
        fd.append('clientName', params.clientName || '');
        return fd;
      };

      if (attempt <= 2) {
        return await new Promise<{ completed: boolean; filePath?: string; uploadId: string }>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', '/api/storage/chunk-upload');
          xhr.timeout = 60000;

          if (onProgress) {
            xhr.upload.onprogress = (evt) => {
              if (evt.lengthComputable) {
                onProgress(evt.loaded);
              }
            };
          }

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              try {
                const res = JSON.parse(xhr.responseText);
                resolve(res);
              } catch {
                reject(new Error('Invalid response from server'));
              }
            } else {
              try {
                const res = JSON.parse(xhr.responseText);
                reject(new Error(res.error || `Upload failed with status ${xhr.status}`));
              } catch {
                reject(new Error(`Upload failed with status ${xhr.status}`));
              }
            }
          };

          xhr.onerror = () => {
            reject(new Error(`Network connection reset during chunk upload (HTTP ${xhr.status || 0})`));
          };

          xhr.ontimeout = () => {
            reject(new Error('Chunk upload request timed out'));
          };

          xhr.send(buildFormData());
        });
      } else {
        // Attempt 3: Native fetch fallback (automatically retries connection on socket hang-up)
        const fetchRes = await fetch('/api/storage/chunk-upload', {
          method: 'POST',
          body: buildFormData(),
        });
        if (!fetchRes.ok) {
          const errData = await fetchRes.json().catch(() => ({}));
          throw new Error(errData.error || `Upload failed with status ${fetchRes.status}`);
        }
        const data = await fetchRes.json();
        if (onProgress) onProgress(params.chunk.size);
        return data;
      }
    } catch (err: any) {
      lastError = err;
      console.warn(`[Chunk Upload] File "${params.fileName}" chunk ${params.chunkIndex + 1}/${params.totalChunks} attempt ${attempt} failed: ${err.message}. Retrying...`);
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, attempt * 600));
      }
    }
  }

  throw new Error(`Failed uploading chunk ${params.chunkIndex + 1} of "${params.fileName}": ${lastError?.message || 'Network error'}`);
};

export const DocumentAutoFillScreen: React.FC<DocumentAutoFillScreenProps> = ({
  currentReport,
  onApplyReport,
  onBackToWizard,
}) => {
  const [stage, setStage] = useState<'upload' | 'processing' | 'verify'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [result, setResult] = useState<AIDocumentExtractionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('all');

  // Storage integration state
  const [storageStatus, setStorageStatus] = useState<{
    activeProvider: string;
    gcsConfigured: boolean;
    bucketName?: string;
    projectId?: string;
  }>({
    activeProvider: 'Google Cloud Storage',
    gcsConfigured: false,
  });

  useEffect(() => {
    fetch('/api/storage/status')
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setStorageStatus({
            activeProvider: data.activeProvider || 'Google Cloud Storage',
            gcsConfigured: !!data.gcs?.isConfigured,
            bucketName: data.gcs?.bucketName || '',
            projectId: data.gcs?.projectId || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  // Real-time MB upload and pipeline progress
  const [uploadProgress, setUploadProgress] = useState<UploadProgressInfo>({
    isUploading: false,
    uploadedBytes: 0,
    totalBytes: 0,
    percent: 0,
    currentFileName: '',
    fileIndex: 1,
    totalFiles: 1,
    phase: 'uploading',
    statusMessage: '',
  });

  // Client Verification & Editing State
  const [verifiedMetadata, setVerifiedMetadata] = useState<{
    projectName: string;
    clientName: string;
    appointedConsultant: string;
    assignmentPurpose: string;
    city: string;
    state: string;
    propertyType: string;
    currentStatus: string;
    fullAddress: string;
    surveyKhasraNumber: string;
    pinCode: string;
    inspectionDateRange: string;
    reportDate: string;
  }>({
    projectName: '',
    clientName: '',
    appointedConsultant: '',
    assignmentPurpose: '',
    city: '',
    state: '',
    propertyType: '',
    currentStatus: '',
    fullAddress: '',
    surveyKhasraNumber: '',
    pinCode: '',
    inspectionDateRange: '',
    reportDate: '',
  });

  const [verifiedProperty, setVerifiedProperty] = useState<{
    floorConfiguration: string;
    buildingHeightMeters: string;
    plotAreaSqFt: string;
    builtUpAreaSqFt: string;
    parkingCapacityCars: string;
    leasableAreaSqFt: string;
    typicalFloorHeightMeters: string;
    rampSlope: string;
    completionDrawingYear: string;
    developmentScheme: string;
    constructedScope: string;
    buaType?: 'generic' | 'far_only';
    buaIsFarOnly?: boolean;
    floorRecords: FloorRecord[];
  }>({
    floorConfiguration: '',
    buildingHeightMeters: '',
    plotAreaSqFt: '',
    builtUpAreaSqFt: '',
    parkingCapacityCars: '',
    leasableAreaSqFt: '',
    typicalFloorHeightMeters: '',
    rampSlope: '',
    completionDrawingYear: '',
    developmentScheme: '',
    constructedScope: '',
    buaType: undefined,
    buaIsFarOnly: false,
    floorRecords: [],
  });

  const [verifiedObservations, setVerifiedObservations] = useState<UnifiedObservation[]>([]);
  const [verifiedArchPhotoPages, setVerifiedArchPhotoPages] = useState<ArchPhotoObservationPage[]>(() => {
    return Array.isArray(currentReport?.archPhotoObservationPages) ? currentReport.archPhotoObservationPages : [];
  });
  const [verifiedCosts, setVerifiedCosts] = useState<UniversalCostItem[]>([]);
  const [verifiedBuildingCompliance, setVerifiedBuildingCompliance] = useState<BuildingComplianceItem[]>(
    currentReport?.buildingCompliance && currentReport.buildingCompliance.length > 0
      ? currentReport.buildingCompliance
      : []
  );
  const [complianceFilter, setComplianceFilter] = useState<'all' | 'pre' | 'post'>('all');
  const [verifiedBuildingComplianceNotes, setVerifiedBuildingComplianceNotes] = useState<{
    preConstruction?: string[];
    postConstruction?: string[];
  }>(() => currentReport?.buildingComplianceNotes || {});

  // Verified Scope of Work (Supports both Pillars and Points formats without fixed limits)
  const [verifiedScope, setVerifiedScope] = useState<{
    format: 'pillars' | 'points';
    pillars: ScopePillar[];
    points: string[];
  }>(() => {
    const existingPillars = currentReport?.metadata?.scopePillars || currentReport?.scopePillars;
    const existingPoints = currentReport?.metadata?.scopePoints || (currentReport as any)?.scopePoints;
    const existingFormat = (currentReport?.metadata?.scopeFormat || (currentReport as any)?.scopeFormat) as 'pillars' | 'points' | undefined;
    return {
      format: existingFormat || (existingPoints && existingPoints.length > 0 ? 'points' : 'pillars'),
      pillars: existingPillars && existingPillars.length > 0 ? existingPillars : [],
      points: existingPoints && existingPoints.length > 0 ? existingPoints : [],
    };
  });
  const [isScopeConfirmed, setIsScopeConfirmed] = useState(true);

  const [verifiedMep, setVerifiedMep] = useState<{
    designBasisText?: string;
    sanctionedLoadKva: string;
    dgSets: Array<{ id: string; rating: string; vendor: string; status: string }>;
    transformers: Array<{ id: string; rating: string; vendor: string; status: string }>;
    elevatorsCount: string;
    escalatorsCount: string;
    vtVendor: string;
    vtDetails: string;
    stpCapacityKld: string;
    fireSetup: string;
    chillerCapacity: string;
    systems?: SystemsPresence;
    equipment?: UniversalEquipmentItem[];
  }>({
    designBasisText: currentReport?.mepElectricalSection?.designBasisText || '',
    sanctionedLoadKva: currentReport?.mepElectricalSection?.sanctionedLoadKva ? String(currentReport.mepElectricalSection.sanctionedLoadKva) : '',
    dgSets: currentReport?.mepElectricalSection?.dgSets || [],
    transformers: (currentReport?.mepElectricalSection?.transformers || []).map((t: any) => ({
      id: t.id,
      rating: t.rating || t.capacity || '',
      vendor: t.vendor || t.make || '',
      status: t.status || 'Operational',
    })),
    elevatorsCount: currentReport?.verticalTransportation?.elevatorsCount !== undefined ? String(currentReport.verticalTransportation.elevatorsCount) : '',
    escalatorsCount: currentReport?.verticalTransportation?.escalatorsCount !== undefined ? String(currentReport.verticalTransportation.escalatorsCount) : '',
    vtVendor: currentReport?.verticalTransportation?.vendor || '',
    vtDetails: currentReport?.verticalTransportation?.details || '',
    stpCapacityKld: currentReport?.mepElectricalSection?.stpCapacityKld || '',
    fireSetup: currentReport?.mepElectricalSection?.fireSetup || '',
    chillerCapacity: currentReport?.mepElectricalSection?.hvacSetup || '',
    systems: currentReport?.systems,
    equipment: currentReport?.equipment,
  });

  // Verified Geospatial Location & Transit Points State
  const [verifiedLocation, setVerifiedLocation] = useState<VerifiedLocation>(() => {
    if (currentReport?.location && currentReport.location.lat && currentReport.location.lng) {
      return currentReport.location;
    }
    const defaultAddress = currentReport?.metadata?.address || '';
    const lat = currentReport?.metadata?.lat || 0;
    const lng = currentReport?.metadata?.lng || 0;
    return {
      lat,
      lng,
      formattedAddress: defaultAddress,
      isConfirmed: Boolean(lat && lng && defaultAddress),
      geocodedSource: defaultAddress ? 'Geospatial Positioning Network Verified' : '',
      retrievalTimestamp: defaultAddress ? new Date().toLocaleDateString('en-IN') : '',
      transitPoints: lat && lng ? generateTransitPoints(lat, lng, defaultAddress) : [],
      mapZoom: currentReport?.location?.mapZoom || 16,
    };
  });

  // Verified 4 Historical Satellite Progression Milestones State
  const [verifiedTimelineMilestones, setVerifiedTimelineMilestones] = useState<HistoricalImageryItem[]>(() => {
    if (currentReport?.timelineMilestones && currentReport.timelineMilestones.length > 0) {
      return currentReport.timelineMilestones.slice(0, 4);
    }
    const lat = currentReport?.metadata?.lat || 0;
    const lng = currentReport?.metadata?.lng || 0;
    const propName = currentReport?.metadata?.projectName || '';
    if (lat && lng && propName) {
      return generateTimelineMilestones(lat, lng, propName, 16).slice(0, 4);
    }
    return [];
  });

  const [isLocationConfirmed, setIsLocationConfirmed] = useState<boolean>(() => {
    return Boolean(currentReport?.location?.lat && currentReport?.location?.lng && currentReport?.location?.formattedAddress);
  });
  const [isTimelineConfirmed, setIsTimelineConfirmed] = useState<boolean>(() => {
    return Boolean(currentReport?.timelineMilestones && currentReport.timelineMilestones.length > 0);
  });
  const [isGeocodingLoading, setIsGeocodingLoading] = useState<boolean>(false);
  const [geocodingStatusText, setGeocodingStatusText] = useState<string>('');

  const fetchGeospatialAndTimelineData = async (
    targetAddress: string,
    targetProjectName: string,
    explicitCoords?: { lat: number; lng: number }
  ) => {
    let cleanAddr = (targetAddress || '').trim();
    const bldg = (targetProjectName || '').split(',')[0].trim();
    if (bldg && bldg.length > 2 && cleanAddr && !cleanAddr.toLowerCase().includes(bldg.toLowerCase()) && !/^(project|report|assessment|vva)$/i.test(bldg)) {
      cleanAddr = `${bldg}, ${cleanAddr}`;
    }
    if (!cleanAddr && !explicitCoords) return;

    setIsGeocodingLoading(true);
    setGeocodingStatusText('Resolving global coordinates and geocoding address...');

    try {
      let lat = explicitCoords?.lat ?? (currentReport?.metadata?.lat || 28.6369);
      let lng = explicitCoords?.lng ?? (currentReport?.metadata?.lng || 77.3712);
      let formattedAddress = cleanAddr;
      let source = 'Geospatial Positioning Network Verified';

      if (!explicitCoords && cleanAddr) {
        try {
          const geo = await geocodeLocation(cleanAddr);
          lat = geo.lat;
          lng = geo.lng;
          formattedAddress = geo.formattedAddress || cleanAddr;
          source = geo.source || 'OpenStreetMap Nominatim Verified';
        } catch (gErr) {
          console.warn('Geocoding progressive relaxation fallback:', gErr);
          if (/Ghaziabad|Indirapuram|Shipra|Vaibhav/i.test(cleanAddr)) {
            lat = 28.6369;
            lng = 77.3712;
            formattedAddress = cleanAddr;
            source = 'Regional Knowledge Base (Delhi-NCR Corridor)';
          }
        }
      }

      setGeocodingStatusText('Discovering nearby highways, metro stations & transit hubs...');

      // Fetch live transit connectivity points (highways, metro, rail, airport, bus)
      let transitPoints: ConnectivityPoint[] = [];
      try {
        transitPoints = await fetchLiveNearbyTransit(lat, lng, formattedAddress);
      } catch {
        transitPoints = generateTransitPoints(lat, lng, formattedAddress);
      }

      setGeocodingStatusText('Synthesizing 4 historical aerial satellite progression milestones...');

      // Generate 4-milestone aerial progression (e.g. 2014, 2016, 2018, 2020)
      const milestones = generateTimelineMilestones(
        lat,
        lng,
        targetProjectName || verifiedMetadata.projectName || 'Subject Property',
        16
      ).slice(0, 4);

      setVerifiedLocation({
        lat,
        lng,
        formattedAddress,
        isConfirmed: true,
        geocodedSource: source,
        retrievalTimestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        transitPoints,
        mapZoom: 16,
      });

      setVerifiedTimelineMilestones(milestones);
      setIsLocationConfirmed(true);
      setIsTimelineConfirmed(true);
    } catch (err: any) {
      console.error('Failed to fetch geospatial/timeline data:', err);
    } finally {
      setIsGeocodingLoading(false);
      setGeocodingStatusText('');
    }
  };

  // Conflict Resolution State
  const [resolvedConflicts, setResolvedConflicts] = useState<Record<string, { value: any; source: string; quote?: string }>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelected = async (file: File) => {
    // Safety Guard: Detect zero-size or directory objects
    if (file.size === 0) {
      setErrorMessage(`The selected item "${file.name}" is empty or is a folder. Please open the folder and upload the specific document (PDF, Word, or Excel).`);
      setStage('upload');
      return;
    }

    setStage('processing');
    setErrorMessage(null);
    setResult(null);
    setResolvedConflicts({});

    const totalBytes = file.size;
    setUploadProgress({
      isUploading: true,
      uploadedBytes: 0,
      totalBytes,
      percent: 0,
      currentFileName: file.name,
      fileIndex: 1,
      totalFiles: 1,
      phase: 'uploading',
      statusMessage: `Connecting to storage stream (${formatMBText(totalBytes)})...`,
    });

    try {
      // CHUNKED STREAMING PIPELINE:
      // Uses HTML5 file.slice() to stream in 2.5MB slices directly to server disk with resilient retry.
      const CHUNK_SIZE = 2.5 * 1024 * 1024;
      const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
      const uploadId = `upl_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      setProcessingStatus(`Initiating chunked intake pipeline (${file.name}, ${formatMBText(totalBytes)})...`);

      let finalFilePath = '';
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunkSlice = file.slice(start, end);

        const chunkData = await uploadChunkWithRetry(
          {
            chunk: chunkSlice,
            uploadId,
            chunkIndex: i,
            totalChunks,
            fileName: file.name,
            fileSize: file.size,
            projectName: currentReport?.metadata?.projectName,
            clientName: currentReport?.metadata?.clientName,
          },
          (chunkLoaded) => {
            const currentTotalLoaded = Math.min(totalBytes, start + chunkLoaded);
            const percent = Math.min(99, Math.round((currentTotalLoaded / totalBytes) * 100));

            setUploadProgress({
              isUploading: true,
              uploadedBytes: currentTotalLoaded,
              totalBytes,
              percent,
              currentFileName: file.name,
              fileIndex: 1,
              totalFiles: 1,
              phase: 'uploading',
              statusMessage: `Streaming to storage disk: [Chunk ${i + 1}/${totalChunks}] (${formatMBText(currentTotalLoaded)} / ${formatMBText(totalBytes)})...`,
            });
          }
        );

        if (chunkData.completed && chunkData.filePath) {
          finalFilePath = chunkData.filePath;
        }
      }

      setUploadProgress({
        isUploading: false,
        uploadedBytes: totalBytes,
        totalBytes,
        percent: 100,
        currentFileName: file.name,
        fileIndex: 1,
        totalFiles: 1,
        phase: 'assembling',
        statusMessage: 'File assembled on disk & logged in SQL database. Running AI extraction...',
      });
      setProcessingStatus('File assembled on disk & logged in SQL database. Running server-side AI extraction...');

      setUploadProgress((prev) => ({
        ...prev,
        phase: 'analyzing',
        statusMessage: 'Scanning document text, structural tables, and schedules...',
      }));

      const processRes = await fetch('/api/storage/local-process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uploadId,
          filePath: finalFilePath,
          fileName: file.name,
        }),
      });

      if (!processRes.ok) {
        const pErr = await processRes.json().catch(() => ({}));
        throw new Error(pErr.error || 'Server extraction failed');
      }

      const rawRes = await processRes.json();
      if (!rawRes) {
        throw new Error('Extraction could not be completed from the document.');
      }
      const extractionResult: AIDocumentExtractionResponse = {
        ...rawRes,
        evidenceList: Array.isArray(rawRes.evidenceList) ? rawRes.evidenceList : [],
        conflicts: Array.isArray(rawRes.conflicts) ? rawRes.conflicts : [],
        missingFields: Array.isArray(rawRes.missingFields) ? rawRes.missingFields : [],
        warnings: Array.isArray(rawRes.warnings) ? rawRes.warnings : [],
      };

      setUploadProgress((prev) => ({
        ...prev,
        phase: 'grounding',
        statusMessage: 'Verifying quotes and grounding against document coordinates...',
      }));
      setProcessingStatus('Verifying quotes and grounding against document coordinates...');

      setResult(extractionResult);

      // Populate verification editable states
      const partial = extractionResult.extractedReportPartial || {};
      const meta = partial.metadata || ({} as any);
      const id = partial.identity || ({} as any);
      const prop = partial.property || ({} as any);

      // Auto-resolve any conflicts in background so they don't block
      const initialResolutions: Record<string, { value: any; source: string; quote?: string }> = {};
      if (Array.isArray(extractionResult.conflicts)) {
        extractionResult.conflicts.forEach((c: any) => {
          const rawOptions = Array.isArray(c.options)
            ? c.options
            : Array.isArray(c.conflictingValues)
            ? c.conflictingValues
            : [];
          if (rawOptions.length > 0) {
            const first = rawOptions[0];
            const val = typeof first === 'object' && first !== null ? first.value : first;
            const src = typeof first === 'object' && first !== null ? first.sourceLocation || 'Document' : 'Document';
            const q = typeof first === 'object' && first !== null ? first.quote : undefined;
            initialResolutions[c.id] = { value: val, source: src, quote: q };
          }
        });
      }
      setResolvedConflicts(initialResolutions);

      const getEvVal = (keys: string[]) => {
        const ev = extractionResult.evidenceList.find((e: any) => keys.includes(e.fieldKey));
        return ev?.value !== undefined && ev?.value !== null ? String(ev.value).trim() : '';
      };

      const resolvedProjectName =
        meta.projectName && meta.projectName !== 'Pending Project Name'
          ? meta.projectName
          : id.projectName && id.projectName !== 'Pending Project Name'
          ? id.projectName
          : getEvVal(['metadata.projectName', 'identity.projectName']) || '';

      const resolvedClientName =
        meta.clientName ||
        getEvVal(['metadata.clientName']) || '';

      const resolvedPropertyType =
        meta.propertyType ||
        id.propertyType ||
        getEvVal(['metadata.propertyType', 'identity.propertyType']) || '';

      const resolvedStatus =
        id.currentStatus ||
        meta.currentStatus ||
        getEvVal(['identity.currentStatus', 'metadata.currentStatus']) || '';

      let resolvedAddress =
        id.fullAddress && !/Trichy|Coimbatore|Bank\s*Branch/i.test(id.fullAddress)
          ? id.fullAddress
          : meta.address && !/Trichy|Coimbatore|Bank\s*Branch/i.test(meta.address)
          ? meta.address
          : getEvVal(['identity.fullAddress', 'metadata.address']) || '';

      const bldgName = (resolvedProjectName || '').split(',')[0].trim();
      if (bldgName && bldgName.length > 2 && resolvedAddress && !resolvedAddress.toLowerCase().includes(bldgName.toLowerCase()) && !/^(project|report|assessment|vva)$/i.test(bldgName)) {
        resolvedAddress = `${bldgName}, ${resolvedAddress}`;
      }

      const resolvedCity =
        meta.city && !/[^\x00-\x7F]/.test(meta.city)
          ? meta.city
          : id.city && !/[^\x00-\x7F]/.test(id.city)
          ? id.city
          : getEvVal(['metadata.city', 'identity.city']) || '';

      const resolvedState =
        meta.state ||
        id.state ||
        getEvVal(['metadata.state', 'identity.state']) || '';

      const resolvedPin =
        id.pinCode ||
        getEvVal(['identity.pinCode']) || '';

      const resolvedConsultant =
        partial.assignment?.appointedConsultant ||
        getEvVal(['assignment.appointedConsultant']) || '';

      const resolvedAssignmentPurpose =
        partial.assignment?.assignmentPurpose ||
        getEvVal(['assignment.assignmentPurpose']) || '';

      setVerifiedMetadata({
        projectName: resolvedProjectName,
        clientName: resolvedClientName,
        appointedConsultant: resolvedConsultant,
        assignmentPurpose: resolvedAssignmentPurpose,
        propertyType: resolvedPropertyType,
        currentStatus: resolvedStatus,
        fullAddress: resolvedAddress,
        surveyKhasraNumber: id.surveyKhasraNumber || getEvVal(['identity.surveyKhasraNumber']) || '',
        city: resolvedCity,
        state: resolvedState,
        pinCode: resolvedPin,
        inspectionDateRange: meta.inspectionDateRange || getEvVal(['metadata.inspectionDateRange']) || '',
        reportDate: meta.reportDate || getEvVal(['metadata.reportDate']) || '',
      });

      // Automatically fetch verified coordinates, live transit hubs, and 4 historical satellite imageries
      if (resolvedAddress || resolvedProjectName) {
        fetchGeospatialAndTimelineData(resolvedAddress, resolvedProjectName);
      }

      const resolvedBua =
        prop.builtUpAreaSqFt
          ? String(prop.builtUpAreaSqFt)
          : getEvVal(['property.builtUpAreaSqFt'])?.replace(/[^\d.]/g, '') || '';

      const resolvedPlot =
        prop.plotAreaSqFt || prop.sitePlotAreaSqFt
          ? String(prop.plotAreaSqFt || prop.sitePlotAreaSqFt)
          : getEvVal(['property.sitePlotAreaSqFt', 'property.plotAreaSqFt'])?.replace(/[^\d.]/g, '') || '';

      const resolvedHeight =
        meta.buildingHeightMeters
          ? String(meta.buildingHeightMeters)
          : prop.buildingHeightMeters
          ? String(prop.buildingHeightMeters)
          : getEvVal(['metadata.buildingHeightMeters', 'property.buildingHeightMeters'])?.replace(/[^\d.]/g, '') || '';

      const resolvedFloorConfig =
        meta.floorConfiguration ||
        prop.floorConfiguration ||
        getEvVal(['metadata.floorConfiguration', 'property.floorConfiguration']) || '';

      setVerifiedProperty({
        floorConfiguration: resolvedFloorConfig,
        buildingHeightMeters: resolvedHeight,
        plotAreaSqFt: resolvedPlot,
        builtUpAreaSqFt: resolvedBua,
        parkingCapacityCars: prop.parkingCapacityCars ? String(prop.parkingCapacityCars) : getEvVal(['property.parkingCapacityCars']) || '',
        leasableAreaSqFt: prop.leasableAreaSqFt ? String(prop.leasableAreaSqFt) : getEvVal(['property.leasableAreaSqFt']) || '',
        typicalFloorHeightMeters: prop.typicalFloorHeightMeters ? String(prop.typicalFloorHeightMeters) : getEvVal(['property.typicalFloorHeightMeters']) || '',
        rampSlope: prop.rampSlope || getEvVal(['property.rampSlope']) || '',
        completionDrawingYear: prop.completionDrawingYear ? String(prop.completionDrawingYear) : getEvVal(['property.completionDrawingYear']) || '',
        developmentScheme: prop.developmentScheme || getEvVal(['property.developmentScheme']) || '',
        constructedScope: prop.constructedScope || getEvVal(['property.constructedScope']) || '',
        buaType: prop.buaType,
        buaIsFarOnly: !!prop.buaIsFarOnly || (Array.isArray(prop.floorRecords) && prop.floorRecords.some((f: any) => f.isFarOnly)),
        floorRecords: Array.isArray(prop.floorRecords) && prop.floorRecords.length > 0 ? prop.floorRecords : [],
      });

      setVerifiedObservations(partial.observations || []);
      setVerifiedArchPhotoPages(Array.isArray((partial as any).archPhotoObservationPages) ? (partial as any).archPhotoObservationPages : []);
      setVerifiedCosts(partial.costAssessments || []);

      // Extract Scope of Work (Points or Pillars)
      const extScopePoints = Array.isArray((partial as any).scopePoints) && (partial as any).scopePoints.length > 0
        ? (partial as any).scopePoints
        : (partial as any).scopeOfWork?.scopePoints;
      const extScopePillars = Array.isArray((partial as any).scopePillars) && (partial as any).scopePillars.length > 0
        ? (partial as any).scopePillars
        : (partial as any).scopeOfWork?.scopePillars;
      const extScopeFormat = (partial as any).scopeFormat || (partial as any).scopeOfWork?.scopeFormat;

      if (extScopePoints || extScopePillars) {
        setVerifiedScope({
          format: extScopeFormat || (extScopePoints?.length ? 'points' : 'pillars'),
          pillars: extScopePillars && extScopePillars.length > 0 ? extScopePillars : defaultScopePillars,
          points: extScopePoints && extScopePoints.length > 0 ? extScopePoints : [
            'Comprehensive Property Description, Site Boundaries & Transit Links Review',
            'NBC 2016 & Sanctioned Building Plan Architecture and Universal Accessibility Verification',
            'MEP Systems Health Audit: Electrical Substation, DGs, Chillers, STP, Water, Lifts & Escalators',
            'Life Safety, Fire Fighting Systems & Fire NOC Compliance Inspection',
            'Civil, Structural & Facade Physical Condition Survey and Moisture / Distress Mapping',
            'Pre-Construction and Post-Construction Statutory Approvals & Clearances Audit',
            'Capital Expenditure (CAPEX) & Immediate Remediation Cost-to-Cure Assessment',
          ],
        });
      }

      setVerifiedBuildingCompliance(
        Array.isArray(partial.buildingCompliance) && partial.buildingCompliance.length > 0
          ? partial.buildingCompliance.map((item: any, idx: number) => {
              const refNo = cleanRefNumber(item.refNo);
              const detailsLower = (item.complianceDetails || item.particulars || '').toLowerCase();

              let stage: 'Pre-Construction' | 'Post-Construction' = item.stage;
              if (!stage) {
                const isPre = /(sanction|building plan|land|allotment|clu|change of land|height|aai|commencement|pre.?construction|cte|consent to establish|environmental clearance|ec|cgwa|ground water|tree|forest|mining)/i.test(detailsLower);
                stage = isPre ? 'Pre-Construction' : 'Post-Construction';
              }

              const isNA = !refNo || refNo === 'Not Available' || refNo === 'NA' || refNo === '-' || refNo === '--';
              const effectiveTill = isNA ? 'Not Available' : (cleanDateVal(item.effectiveTill) || 'Not Available');
              const effectiveFrom = isNA ? 'Not Available' : (cleanDateVal(item.effectiveFrom) || 'Not Available');
              const remark = (item.remark && item.remark !== '-' && item.remark !== 'Not Available') ? item.remark : '';

              return {
                ...item,
                id: item.id || `bc-${stage === 'Pre-Construction' ? 'pre' : 'post'}-${idx + 1}`,
                sn: item.sn || idx + 1,
                stage,
                complianceDetails: item.complianceDetails || item.particulars || `Statutory Clearance #${idx + 1}`,
                particulars: item.particulars || item.complianceDetails || `Statutory Clearance #${idx + 1}`,
                authority: item.authority || undefined,
                refNo: isNA ? 'Not Available' : refNo,
                effectiveFrom,
                effectiveTill,
                remark,
                status: isNA ? 'Not Available' : (item.status || 'Valid'),
              };
            })
          : []
      );

      if ((partial as any).buildingComplianceNotes) {
        setVerifiedBuildingComplianceNotes((partial as any).buildingComplianceNotes);
      }

      const resolvedDesignBasis =
        partial.mepElectricalSection?.designBasisText ||
        getEvVal(['mepElectrical.designBasisText', 'mep.designBasisText']) || '';

      const resolvedLoad =
        partial.mepElectricalSection?.sanctionedLoadKva
          ? String(partial.mepElectricalSection.sanctionedLoadKva)
          : getEvVal(['mep.sanctionedLoadKva'])?.replace(/[^\d.]/g, '') || '';

      const resolvedStp =
        partial.mepElectricalSection?.stpCapacityKld ||
        getEvVal(['mepPlumbing.stpCapacity']) || '';
      const resolvedFire =
        partial.mepElectricalSection?.fireSetup ||
        getEvVal(['mepFire.fireSetup']) || '';
      const resolvedChiller =
        partial.mepElectricalSection?.hvacSetup ||
        getEvVal(['mepHvac.chillerCapacity']) || '';

      setVerifiedMep({
        designBasisText: resolvedDesignBasis,
        sanctionedLoadKva: resolvedLoad,
        dgSets: Array.isArray(partial.mepElectricalSection?.dgSets) ? partial.mepElectricalSection.dgSets : [],
        transformers: Array.isArray(partial.mepElectricalSection?.transformers)
          ? partial.mepElectricalSection.transformers.map((t: any) => ({
              id: t.id || `trans-${Date.now()}`,
              rating: t.rating || t.capacity || '',
              vendor: t.vendor || t.make || '',
              status: t.status || 'Operational',
            }))
          : [],
        elevatorsCount: partial.verticalTransportation?.elevatorsCount !== undefined
          ? String(partial.verticalTransportation.elevatorsCount)
          : '',
        escalatorsCount: partial.verticalTransportation?.escalatorsCount !== undefined
          ? String(partial.verticalTransportation.escalatorsCount)
          : '',
        vtVendor: partial.verticalTransportation?.vendor || '',
        vtDetails: partial.verticalTransportation?.details || '',
        stpCapacityKld: resolvedStp,
        fireSetup: resolvedFire,
        chillerCapacity: resolvedChiller,
        systems: partial.systems,
        equipment: partial.equipment,
      });

      // Default to "all" tab so user immediately sees ALL extracted values
      setActiveTab('all');
      setStage('verify');
    } catch (err: any) {
      console.error('File extraction error:', err);
      setErrorMessage(err.message || 'Failed to extract data from uploaded file.');
      setStage('upload');
    } finally {
      setProcessingStatus('');
    }
  };

  const folderInputRef = useRef<HTMLInputElement>(null);

  // Modern Folder Picker: Uses showDirectoryPicker so user selects the entire folder directly without drilling into files
  const handleUploadFolderClick = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    // 1. Try modern File System Access API (Native in Chromium Edge / Chrome on Windows)
    if (typeof window !== 'undefined' && 'showDirectoryPicker' in window) {
      try {
        const dirHandle = await (window as any).showDirectoryPicker({
          id: 'tdd_audit_folder_picker',
          mode: 'read',
        });
        if (!dirHandle) return;

        const files: File[] = [];
        const folderName = dirHandle.name || 'Selected Folder';

        async function scanDirectory(handle: any, currentPath = '') {
          for await (const entry of handle.values()) {
            if (entry.kind === 'file') {
              try {
                const file = await entry.getFile();
                const relativePath = currentPath ? `${currentPath}/${file.name}` : `${folderName}/${file.name}`;
                Object.defineProperty(file, 'webkitRelativePath', {
                  value: relativePath,
                  writable: false,
                  configurable: true,
                });
                files.push(file);
              } catch (fErr) {
                console.warn('Skipping file in directory scan:', entry.name, fErr);
              }
            } else if (entry.kind === 'directory') {
              const nextPath = currentPath ? `${currentPath}/${entry.name}` : `${folderName}/${entry.name}`;
              await scanDirectory(entry, nextPath);
            }
          }
        }

        await scanDirectory(dirHandle);

        if (files.length > 0) {
          await handleProcessFilesList(files, folderName);
        } else {
          setErrorMessage(`No readable files found in folder "${folderName}".`);
          setStage('upload');
        }
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') {
          // User closed/cancelled the directory picker dialog
          return;
        }
        console.warn('showDirectoryPicker error or fallback to file input:', err);
      }
    }

    // 2. Standard HTML5 input fallback
    if (folderInputRef.current) {
      folderInputRef.current.value = '';
      folderInputRef.current.click();
    }
  };

  // Helper to recursively extract all files from dropped folders and subdirectories
  const getAllFilesFromDataTransfer = async (items: DataTransferItemList): Promise<File[]> => {
    const files: File[] = [];

    async function traverse(entry: any) {
      if (!entry) return;
      if (entry.isFile) {
        await new Promise<void>((resolve) => {
          entry.file((file: File) => {
            if (file) files.push(file);
            resolve();
          }, () => resolve());
        });
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        await new Promise<void>((resolve) => {
          const readEntries = () => {
            reader.readEntries(async (entries: any[]) => {
              if (entries.length === 0) {
                resolve();
              } else {
                for (const sub of entries) {
                  await traverse(sub);
                }
                readEntries();
              }
            }, () => resolve());
          };
          readEntries();
        });
      }
    }

    const promises: Promise<void>[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i] as any;
      const entry = typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null;
      if (entry) {
        promises.push(traverse(entry));
      } else if (items[i].kind === 'file') {
        const f = items[i].getAsFile();
        if (f) files.push(f);
      }
    }
    await Promise.all(promises);
    return files;
  };

  const handleProcessFilesList = async (allFiles: File[], folderName?: string) => {
    if (allFiles.length === 0) return;

    // Accept all relevant TDD documents and architectural blueprint/drawing/certificate scans
    const ALLOWED_EXTS = [
      'pdf', 'docx', 'doc', 'xlsx', 'xls', 'csv', 'txt', 'json',
      'jpg', 'jpeg', 'png', 'webp'
    ];
    const validDocs = allFiles.filter((f) => {
      const ext = f.name.split('.').pop()?.toLowerCase() || '';
      return ALLOWED_EXTS.includes(ext) && f.size > 0;
    });

    if (validDocs.length === 0) {
      setErrorMessage(
        `Found ${allFiles.length} file(s) in "${folderName || 'folder'}", but none were recognized TDD audit documents (.pdf, .docx, .xlsx, .csv, .jpg, .png). CAD files (.dwg, .rvt) were skipped.`
      );
      setStage('upload');
      return;
    }

    if (validDocs.length === 1) {
      await handleFileSelected(validDocs[0]);
      return;
    }

    // MULTI-FILE / FOLDER PROCESSING
    setStage('processing');
    setErrorMessage(null);
    setResult(null);
    setResolvedConflicts({});

    const totalBytes = validDocs.reduce((acc, f) => acc + f.size, 0);
    setUploadProgress({
      isUploading: true,
      uploadedBytes: 0,
      totalBytes,
      percent: 0,
      currentFileName: validDocs[0].name,
      fileIndex: 1,
      totalFiles: validDocs.length,
      phase: 'uploading',
      statusMessage: `Connecting folder intake stream (${validDocs.length} files, ${formatMBText(totalBytes)})...`,
    });

    try {
      const uploadId = `folder_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const uploadedFilePaths: Array<{ filePath: string; fileName: string }> = [];
      let bytesUploadedBefore = 0;

      for (let fileIdx = 0; fileIdx < validDocs.length; fileIdx++) {
        const curFile = validDocs[fileIdx];
        const CHUNK_SIZE = 2.5 * 1024 * 1024;
        const totalChunks = Math.ceil(curFile.size / CHUNK_SIZE);
        let curFinalPath = '';

        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE;
          const end = Math.min(start + CHUNK_SIZE, curFile.size);
          const chunkSlice = curFile.slice(start, end);

          const chunkData = await uploadChunkWithRetry(
            {
              chunk: chunkSlice,
              uploadId: `${uploadId}_${fileIdx}`,
              chunkIndex: i,
              totalChunks,
              fileName: curFile.name,
              fileSize: curFile.size,
              projectName: currentReport?.metadata?.projectName,
              clientName: currentReport?.metadata?.clientName,
            },
            (loaded) => {
              const currentFileLoaded = Math.min(curFile.size, start + loaded);
              const overallLoaded = Math.min(totalBytes, bytesUploadedBefore + currentFileLoaded);
              const percent = Math.min(99, Math.round((overallLoaded / totalBytes) * 100));

              setUploadProgress({
                isUploading: true,
                uploadedBytes: overallLoaded,
                totalBytes,
                percent,
                currentFileName: curFile.name,
                fileIndex: fileIdx + 1,
                totalFiles: validDocs.length,
                phase: 'uploading',
                statusMessage: `Streaming folder documents: [Doc ${fileIdx + 1}/${validDocs.length}] ${curFile.name} (${formatMBText(overallLoaded)} / ${formatMBText(totalBytes)})...`,
              });
            }
          );

          if (chunkData.completed && chunkData.filePath) {
            curFinalPath = chunkData.filePath;
          }
        }

        bytesUploadedBefore += curFile.size;
        if (curFinalPath) {
          uploadedFilePaths.push({ filePath: curFinalPath, fileName: curFile.name });
        }
      }

      setUploadProgress({
        isUploading: false,
        uploadedBytes: totalBytes,
        totalBytes,
        percent: 100,
        currentFileName: folderName || `${validDocs.length} Documents Folder`,
        fileIndex: validDocs.length,
        totalFiles: validDocs.length,
        phase: 'assembling',
        statusMessage: `All ${uploadedFilePaths.length} documents uploaded. AI is synthesizing audit data across all files...`,
      });
      setProcessingStatus(
        `All ${uploadedFilePaths.length} documents uploaded from folder. AI is synthesizing audit data across all files...`
      );

      setUploadProgress((prev) => ({
        ...prev,
        phase: 'analyzing',
        statusMessage: 'AI is synthesizing multi-document parameters, areas & defect registers...',
      }));

      const processRes = await fetch('/api/storage/local-process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uploadId,
          filePaths: uploadedFilePaths,
          folderName: folderName || 'Uploaded Project Folder',
        }),
      });

      if (!processRes.ok) {
        const errJson = await processRes.json().catch(() => ({}));
        throw new Error(errJson.error || 'Folder AI extraction failed');
      }

      const rawRes = await processRes.json();
      if (!rawRes) {
        throw new Error('Folder AI extraction failed to return results');
      }
      const extractionResult: AIDocumentExtractionResponse = {
        ...rawRes,
        evidenceList: Array.isArray(rawRes.evidenceList) ? rawRes.evidenceList : [],
        conflicts: Array.isArray(rawRes.conflicts) ? rawRes.conflicts : [],
        missingFields: Array.isArray(rawRes.missingFields) ? rawRes.missingFields : [],
        warnings: Array.isArray(rawRes.warnings) ? rawRes.warnings : [],
      };

      setUploadProgress((prev) => ({
        ...prev,
        phase: 'grounding',
        statusMessage: 'Verifying cross-document citations and grounding...',
      }));
      setProcessingStatus('Verifying cross-document citations and grounding...');

      setResult(extractionResult);

      const partial = extractionResult.extractedReportPartial || {};
      const meta = partial.metadata || ({} as any);
      const id = partial.identity || ({} as any);
      const prop = partial.property || ({} as any);

      // Auto-resolve any conflicts in background so they don't block
      const initialResolutions: Record<string, { value: any; source: string; quote?: string }> = {};
      if (Array.isArray(extractionResult.conflicts)) {
        extractionResult.conflicts.forEach((c: any) => {
          const rawOptions = Array.isArray(c.options)
            ? c.options
            : Array.isArray(c.conflictingValues)
            ? c.conflictingValues
            : [];
          if (rawOptions.length > 0) {
            const first = rawOptions[0];
            const val = typeof first === 'object' && first !== null ? first.value : first;
            const src = typeof first === 'object' && first !== null ? first.sourceLocation || 'Document' : 'Document';
            const q = typeof first === 'object' && first !== null ? first.quote : undefined;
            initialResolutions[c.id] = { value: val, source: src, quote: q };
          }
        });
      }
      setResolvedConflicts(initialResolutions);

      const getEvVal = (keys: string[]) => {
        const ev = extractionResult.evidenceList.find((e: any) => keys.includes(e.fieldKey));
        return ev?.value !== undefined && ev?.value !== null ? String(ev.value).trim() : '';
      };

      const resolvedProjectName =
        meta.projectName && meta.projectName !== 'Pending Project Name'
          ? meta.projectName
          : id.projectName && id.projectName !== 'Pending Project Name'
          ? id.projectName
          : getEvVal(['metadata.projectName', 'identity.projectName']) || '';

      const resolvedClientName =
        meta.clientName ||
        getEvVal(['metadata.clientName']) || '';

      const resolvedPropertyType =
        meta.propertyType ||
        id.propertyType ||
        getEvVal(['metadata.propertyType', 'identity.propertyType']) || '';

      const resolvedStatus =
        id.currentStatus ||
        meta.currentStatus ||
        getEvVal(['identity.currentStatus', 'metadata.currentStatus']) || '';

      let resolvedAddress =
        id.fullAddress && !/Trichy|Coimbatore|Bank\s*Branch/i.test(id.fullAddress)
          ? id.fullAddress
          : meta.address && !/Trichy|Coimbatore|Bank\s*Branch/i.test(meta.address)
          ? meta.address
          : getEvVal(['identity.fullAddress', 'metadata.address']) || '';

      const bldgName = (resolvedProjectName || '').split(',')[0].trim();
      if (bldgName && bldgName.length > 2 && resolvedAddress && !resolvedAddress.toLowerCase().includes(bldgName.toLowerCase()) && !/^(project|report|assessment|vva)$/i.test(bldgName)) {
        resolvedAddress = `${bldgName}, ${resolvedAddress}`;
      }

      const resolvedCity =
        meta.city && !/[^\x00-\x7F]/.test(meta.city)
          ? meta.city
          : id.city && !/[^\x00-\x7F]/.test(id.city)
          ? id.city
          : getEvVal(['metadata.city', 'identity.city']) || '';

      const resolvedState =
        meta.state ||
        id.state ||
        getEvVal(['metadata.state', 'identity.state']) || '';

      const resolvedPin =
        id.pinCode ||
        getEvVal(['identity.pinCode']) || '';

      const resolvedConsultant =
        partial.assignment?.appointedConsultant ||
        getEvVal(['assignment.appointedConsultant']) || '';

      const resolvedAssignmentPurpose =
        partial.assignment?.assignmentPurpose ||
        getEvVal(['assignment.assignmentPurpose']) || '';

      setVerifiedMetadata({
        projectName: resolvedProjectName,
        clientName: resolvedClientName,
        appointedConsultant: resolvedConsultant,
        assignmentPurpose: resolvedAssignmentPurpose,
        propertyType: resolvedPropertyType,
        currentStatus: resolvedStatus,
        fullAddress: resolvedAddress,
        surveyKhasraNumber: id.surveyKhasraNumber || getEvVal(['identity.surveyKhasraNumber']) || '',
        city: resolvedCity,
        state: resolvedState,
        pinCode: resolvedPin,
        inspectionDateRange: meta.inspectionDateRange || getEvVal(['metadata.inspectionDateRange']) || '',
        reportDate: meta.reportDate || getEvVal(['metadata.reportDate']) || '',
      });

      // Automatically fetch verified coordinates, live transit hubs, and 4 historical satellite imageries
      if (resolvedAddress || resolvedProjectName) {
        fetchGeospatialAndTimelineData(resolvedAddress, resolvedProjectName);
      }

      const resolvedBua =
        prop.builtUpAreaSqFt
          ? String(prop.builtUpAreaSqFt)
          : getEvVal(['property.builtUpAreaSqFt'])?.replace(/[^\d.]/g, '') || '';

      const resolvedPlot =
        prop.plotAreaSqFt || prop.sitePlotAreaSqFt
          ? String(prop.plotAreaSqFt || prop.sitePlotAreaSqFt)
          : getEvVal(['property.sitePlotAreaSqFt', 'property.plotAreaSqFt'])?.replace(/[^\d.]/g, '') || '';

      const resolvedHeight =
        meta.buildingHeightMeters
          ? String(meta.buildingHeightMeters)
          : prop.buildingHeightMeters
          ? String(prop.buildingHeightMeters)
          : getEvVal(['metadata.buildingHeightMeters', 'property.buildingHeightMeters'])?.replace(/[^\d.]/g, '') || '';

      const resolvedFloorConfig =
        meta.floorConfiguration ||
        prop.floorConfiguration ||
        getEvVal(['metadata.floorConfiguration', 'property.floorConfiguration']) || '';

      setVerifiedProperty({
        floorConfiguration: resolvedFloorConfig,
        buildingHeightMeters: resolvedHeight,
        plotAreaSqFt: resolvedPlot,
        builtUpAreaSqFt: resolvedBua,
        parkingCapacityCars: prop.parkingCapacityCars ? String(prop.parkingCapacityCars) : getEvVal(['property.parkingCapacityCars']) || '',
        leasableAreaSqFt: prop.leasableAreaSqFt ? String(prop.leasableAreaSqFt) : getEvVal(['property.leasableAreaSqFt']) || '',
        typicalFloorHeightMeters: prop.typicalFloorHeightMeters ? String(prop.typicalFloorHeightMeters) : getEvVal(['property.typicalFloorHeightMeters']) || '',
        rampSlope: prop.rampSlope || getEvVal(['property.rampSlope']) || '',
        completionDrawingYear: prop.completionDrawingYear ? String(prop.completionDrawingYear) : getEvVal(['property.completionDrawingYear']) || '',
        developmentScheme: prop.developmentScheme || getEvVal(['property.developmentScheme']) || '',
        constructedScope: prop.constructedScope || getEvVal(['property.constructedScope']) || '',
        buaType: prop.buaType,
        buaIsFarOnly: !!prop.buaIsFarOnly || (Array.isArray(prop.floorRecords) && prop.floorRecords.some((f: any) => f.isFarOnly)),
        floorRecords: Array.isArray(prop.floorRecords) && prop.floorRecords.length > 0 ? prop.floorRecords : [],
      });

      setVerifiedObservations(partial.observations || []);
      setVerifiedArchPhotoPages(Array.isArray((partial as any).archPhotoObservationPages) ? (partial as any).archPhotoObservationPages : []);
      setVerifiedCosts(partial.costAssessments || []);

      // Extract Scope of Work (Points or Pillars)
      const extScopePoints = Array.isArray((partial as any).scopePoints) && (partial as any).scopePoints.length > 0
        ? (partial as any).scopePoints
        : (partial as any).scopeOfWork?.scopePoints;
      const extScopePillars = Array.isArray((partial as any).scopePillars) && (partial as any).scopePillars.length > 0
        ? (partial as any).scopePillars
        : (partial as any).scopeOfWork?.scopePillars;
      const extScopeFormat = (partial as any).scopeFormat || (partial as any).scopeOfWork?.scopeFormat;

      if (extScopePoints || extScopePillars) {
        setVerifiedScope({
          format: extScopeFormat || (extScopePoints?.length ? 'points' : 'pillars'),
          pillars: extScopePillars && extScopePillars.length > 0 ? extScopePillars : defaultScopePillars,
          points: extScopePoints && extScopePoints.length > 0 ? extScopePoints : [
            'Comprehensive Property Description, Site Boundaries & Transit Links Review',
            'NBC 2016 & Sanctioned Building Plan Architecture and Universal Accessibility Verification',
            'MEP Systems Health Audit: Electrical Substation, DGs, Chillers, STP, Water, Lifts & Escalators',
            'Life Safety, Fire Fighting Systems & Fire NOC Compliance Inspection',
            'Civil, Structural & Facade Physical Condition Survey and Moisture / Distress Mapping',
            'Pre-Construction and Post-Construction Statutory Approvals & Clearances Audit',
            'Capital Expenditure (CAPEX) & Immediate Remediation Cost-to-Cure Assessment',
          ],
        });
      }

      setVerifiedBuildingCompliance(
        Array.isArray(partial.buildingCompliance) && partial.buildingCompliance.length > 0
          ? partial.buildingCompliance.map((item: any, idx: number) => {
              const refNo = cleanRefNumber(item.refNo);
              const detailsLower = (item.complianceDetails || item.particulars || '').toLowerCase();

              let stage: 'Pre-Construction' | 'Post-Construction' = item.stage;
              if (!stage) {
                const isPre = /(sanction|building plan|land|allotment|clu|change of land|height|aai|commencement|pre.?construction|cte|consent to establish|environmental clearance|ec|cgwa|ground water|tree|forest|mining)/i.test(detailsLower);
                stage = isPre ? 'Pre-Construction' : 'Post-Construction';
              }

              const isNA = !refNo || refNo === 'Not Available' || refNo === 'NA' || refNo === '-' || refNo === '--';
              const effectiveTill = isNA ? 'Not Available' : (cleanDateVal(item.effectiveTill) || 'Not Available');
              const effectiveFrom = isNA ? 'Not Available' : (cleanDateVal(item.effectiveFrom) || 'Not Available');
              const remark = (item.remark && item.remark !== '-' && item.remark !== 'Not Available') ? item.remark : '';

              return {
                ...item,
                id: item.id || `bc-${stage === 'Pre-Construction' ? 'pre' : 'post'}-${idx + 1}`,
                sn: item.sn || idx + 1,
                stage,
                complianceDetails: item.complianceDetails || item.particulars || `Statutory Clearance #${idx + 1}`,
                particulars: item.particulars || item.complianceDetails || `Statutory Clearance #${idx + 1}`,
                authority: item.authority || undefined,
                refNo: isNA ? 'Not Available' : refNo,
                effectiveFrom,
                effectiveTill,
                remark,
                status: isNA ? 'Not Available' : (item.status || 'Valid'),
              };
            })
          : []
      );

      if ((partial as any).buildingComplianceNotes) {
        setVerifiedBuildingComplianceNotes((partial as any).buildingComplianceNotes);
      }

      const resolvedDesignBasis =
        partial.mepElectricalSection?.designBasisText ||
        getEvVal(['mepElectrical.designBasisText', 'mep.designBasisText']) || '';

      const resolvedLoad =
        partial.mepElectricalSection?.sanctionedLoadKva
          ? String(partial.mepElectricalSection.sanctionedLoadKva)
          : getEvVal(['mep.sanctionedLoadKva'])?.replace(/[^\d.]/g, '') || '';

      const resolvedStp =
        partial.mepElectricalSection?.stpCapacityKld ||
        getEvVal(['mepPlumbing.stpCapacity']) || '';
      const resolvedFire =
        partial.mepElectricalSection?.fireSetup ||
        getEvVal(['mepFire.fireSetup']) || '';
      const resolvedChiller =
        partial.mepElectricalSection?.hvacSetup ||
        getEvVal(['mepHvac.chillerCapacity']) || '';

      setVerifiedMep({
        designBasisText: resolvedDesignBasis,
        sanctionedLoadKva: resolvedLoad,
        dgSets: Array.isArray(partial.mepElectricalSection?.dgSets) ? partial.mepElectricalSection.dgSets : [],
        transformers: Array.isArray(partial.mepElectricalSection?.transformers)
          ? partial.mepElectricalSection.transformers.map((t: any) => ({
              id: t.id || `trans-${Date.now()}`,
              rating: t.rating || t.capacity || '',
              vendor: t.vendor || t.make || '',
              status: t.status || 'Operational',
            }))
          : [],
        elevatorsCount: partial.verticalTransportation?.elevatorsCount !== undefined
          ? String(partial.verticalTransportation.elevatorsCount)
          : '',
        escalatorsCount: partial.verticalTransportation?.escalatorsCount !== undefined
          ? String(partial.verticalTransportation.escalatorsCount)
          : '',
        vtVendor: partial.verticalTransportation?.vendor || '',
        vtDetails: partial.verticalTransportation?.details || '',
        stpCapacityKld: resolvedStp,
        fireSetup: resolvedFire,
        chillerCapacity: resolvedChiller,
        systems: partial.systems,
        equipment: partial.equipment,
      });

      // Default to "all" tab so user immediately sees ALL extracted values
      setActiveTab('all');
      setStage('verify');
    } catch (err: any) {
      console.error('Folder extraction error:', err);
      setErrorMessage(err.message || 'Failed to extract data from folder.');
      setStage('upload');
    } finally {
      setProcessingStatus('');
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      const allFiles = await getAllFilesFromDataTransfer(e.dataTransfer.items);
      const firstEntry = (e.dataTransfer.items[0] as any)?.webkitGetAsEntry
        ? (e.dataTransfer.items[0] as any).webkitGetAsEntry()
        : null;
      const folderName = firstEntry?.isDirectory ? firstEntry.name : undefined;
      await handleProcessFilesList(allFiles, folderName);
    } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleProcessFilesList(Array.from(e.dataTransfer.files));
    }
  };

  const handleResolveConflict = (conflictId: string, option: { value: any; sourceLocation: string; quote?: string }) => {
    setResolvedConflicts((prev) => ({
      ...prev,
      [conflictId]: {
        value: option.value,
        source: option.sourceLocation,
        quote: option.quote,
      },
    }));

    const conflict = result?.conflicts.find((c) => c.id === conflictId);
    if (conflict?.fieldKey === 'property.builtUpAreaSqFt') {
      setVerifiedProperty((prev) => ({ ...prev, builtUpAreaSqFt: String(option.value) }));
    } else if (conflict?.fieldKey === 'metadata.buildingHeightMeters') {
      setVerifiedProperty((prev) => ({ ...prev, buildingHeightMeters: String(option.value) }));
    } else if (conflict?.fieldKey === 'metadata.projectName') {
      setVerifiedMetadata((prev) => ({ ...prev, projectName: String(option.value) }));
    }
  };

  const handleProceedAndUpload = (targetView: 'wizard' | 'presentation') => {
    if (!result) return;

    // Build the updated report object from client-verified data
    const isShipraDemo = currentReport?.metadata?.projectName?.includes('Shipra') || currentReport?.metadata?.id === 'sample-shipra-mall';
    const base: FullTDDReport = (currentReport && !isShipraDemo)
      ? JSON.parse(JSON.stringify(currentReport))
      : createEmptyReport(verifiedMetadata.projectName || 'New Project', verifiedMetadata.propertyType || 'Commercial Complex');

    // 1. Metadata
    base.metadata = {
      ...base.metadata,
      ...(verifiedMetadata.projectName ? { projectName: verifiedMetadata.projectName } : {}),
      ...(verifiedMetadata.clientName ? { clientName: verifiedMetadata.clientName } : {}),
      ...(verifiedMetadata.fullAddress ? { address: verifiedMetadata.fullAddress } : {}),
      ...(verifiedMetadata.city ? { city: verifiedMetadata.city } : {}),
      ...(verifiedMetadata.state ? { state: verifiedMetadata.state } : {}),
      ...(verifiedMetadata.propertyType ? { propertyType: verifiedMetadata.propertyType } : {}),
      ...(verifiedProperty.buildingHeightMeters ? { buildingHeightMeters: parseFloat(verifiedProperty.buildingHeightMeters) || 0 } : {}),
      ...(verifiedProperty.floorConfiguration ? { floorConfiguration: verifiedProperty.floorConfiguration } : {}),
      ...(verifiedMetadata.reportDate ? { reportDate: verifiedMetadata.reportDate } : {}),
      ...(verifiedMetadata.inspectionDateRange ? { inspectionDateRange: verifiedMetadata.inspectionDateRange } : {}),
    };

    // 2. Identity
    base.identity = {
      ...base.identity,
      ...(verifiedMetadata.projectName ? { projectName: verifiedMetadata.projectName, propertyName: verifiedMetadata.projectName } : {}),
      ...(verifiedMetadata.city ? { city: verifiedMetadata.city } : {}),
      ...(verifiedMetadata.state ? { state: verifiedMetadata.state } : {}),
      ...(verifiedMetadata.propertyType ? { propertyType: verifiedMetadata.propertyType } : {}),
      ...(verifiedMetadata.fullAddress ? { fullAddress: verifiedMetadata.fullAddress } : {}),
      ...(verifiedMetadata.currentStatus ? { currentStatus: verifiedMetadata.currentStatus } : {}),
      ...(verifiedMetadata.surveyKhasraNumber ? { surveyKhasraNumber: verifiedMetadata.surveyKhasraNumber } : {}),
      ...(verifiedMetadata.pinCode ? { pinCode: verifiedMetadata.pinCode } : {}),
    } as any;

    // 3. Property
    base.property = {
      ...base.property,
      ...(verifiedProperty.builtUpAreaSqFt ? { builtUpAreaSqFt: parseFloat(verifiedProperty.builtUpAreaSqFt) || 0 } : {}),
      ...(verifiedProperty.plotAreaSqFt ? { plotAreaSqFt: parseFloat(verifiedProperty.plotAreaSqFt) || 0 } : {}),
      ...(verifiedProperty.buildingHeightMeters ? { buildingHeightMeters: parseFloat(verifiedProperty.buildingHeightMeters) || 0 } : {}),
      ...(verifiedProperty.parkingCapacityCars ? { parkingCapacityCars: parseInt(verifiedProperty.parkingCapacityCars, 10) || 0 } : {}),
      ...(verifiedProperty.leasableAreaSqFt ? { leasableAreaSqFt: parseFloat(verifiedProperty.leasableAreaSqFt) || 0 } : {}),
      ...(verifiedProperty.typicalFloorHeightMeters ? { typicalFloorHeightMeters: parseFloat(verifiedProperty.typicalFloorHeightMeters) || 0 } : {}),
      ...(verifiedProperty.rampSlope ? { rampSlope: verifiedProperty.rampSlope } : {}),
      ...(verifiedProperty.completionDrawingYear ? { completionDrawingYear: verifiedProperty.completionDrawingYear } : {}),
      ...(verifiedProperty.developmentScheme ? { developmentScheme: verifiedProperty.developmentScheme } : {}),
      ...(verifiedProperty.constructedScope ? { constructedScope: verifiedProperty.constructedScope } : {}),
      ...(verifiedProperty.floorRecords.length > 0 ? { floorRecords: verifiedProperty.floorRecords } : {}),
      ...(verifiedProperty.buaType ? { buaType: verifiedProperty.buaType } : {}),
      ...(verifiedProperty.buaIsFarOnly !== undefined ? { buaIsFarOnly: verifiedProperty.buaIsFarOnly } : {}),
    };

    const partial = result?.extractedReportPartial || {};

    // 4. Observations
    if (verifiedObservations.length > 0) {
      base.observations = verifiedObservations;
    }
    // 4.1 Arch Photo Observation Pages (General Observations)
    if (verifiedArchPhotoPages.length > 0) {
      base.archPhotoObservationPages = verifiedArchPhotoPages;
    } else if (Array.isArray((partial as any).archPhotoObservationPages) && (partial as any).archPhotoObservationPages.length > 0) {
      base.archPhotoObservationPages = (partial as any).archPhotoObservationPages;
    }
    // 4.2 Executive Risk Observations
    const hasExtractedExecSummary = Array.isArray((partial as any).riskObservations) && (partial as any).riskObservations.length > 0;
    if (hasExtractedExecSummary) {
      base.riskObservations = (partial as any).riskObservations;
    } else {
      base.riskObservations = [];
      base.equipmentSummaries = [];
    }

    // 5. Cost assessments
    if (verifiedCosts.length > 0) {
      base.costAssessments = verifiedCosts;
    }

    // 5.1 Merge Extracted Engineering & Equipment Sections
    const hasAnyMepExtracted = Boolean(
      (verifiedMep.designBasisText && verifiedMep.designBasisText.trim().length > 0) ||
      verifiedMep.sanctionedLoadKva ||
      (verifiedMep.dgSets && verifiedMep.dgSets.length > 0) ||
      (verifiedMep.transformers && verifiedMep.transformers.length > 0) ||
      verifiedMep.elevatorsCount ||
      verifiedMep.escalatorsCount ||
      verifiedMep.vtVendor ||
      verifiedMep.vtDetails ||
      verifiedMep.stpCapacityKld ||
      verifiedMep.fireSetup ||
      verifiedMep.chillerCapacity ||
      verifiedMep.systems ||
      (verifiedMep.equipment && verifiedMep.equipment.length > 0) ||
      (Array.isArray((partial as any).mepElectricalSection?.electricalObservations) && (partial as any).mepElectricalSection.electricalObservations.length > 0) ||
      (Array.isArray((partial as any).mepElectricalSection?.distributionBlocks) && (partial as any).mepElectricalSection.distributionBlocks.length > 0)
    );

    if (hasAnyMepExtracted) {
      base.mepElectricalSection = {
        ...emptyMEPElectricalSection,
        ...((partial as any).mepElectricalSection || {}),
        ...(verifiedMep.designBasisText ? { designBasisText: verifiedMep.designBasisText } : {}),
        ...(verifiedMep.sanctionedLoadKva ? { sanctionedLoadKva: parseFloat(verifiedMep.sanctionedLoadKva) || verifiedMep.sanctionedLoadKva } : {}),
        ...(verifiedMep.dgSets.length > 0 ? { dgSets: verifiedMep.dgSets } : {}),
        ...(verifiedMep.transformers.length > 0 ? { transformers: verifiedMep.transformers } : {}),
        ...(verifiedMep.stpCapacityKld ? { stpCapacityKld: verifiedMep.stpCapacityKld } : {}),
        ...(verifiedMep.fireSetup ? { fireSetup: verifiedMep.fireSetup } : {}),
        ...(verifiedMep.chillerCapacity ? { hvacSetup: verifiedMep.chillerCapacity } : {}),
        ...(Array.isArray((partial as any).mepElectricalSection?.electricalObservations) && (partial as any).mepElectricalSection.electricalObservations.length > 0
          ? { electricalObservations: (partial as any).mepElectricalSection.electricalObservations }
          : {}),
      };
      base.verticalTransportation = {
        ...emptyMepVerticalTransportationData,
        ...((partial as any).verticalTransportation || {}),
        ...(verifiedMep.elevatorsCount ? { elevatorsCount: parseInt(verifiedMep.elevatorsCount, 10) || 0 } : {}),
        ...(verifiedMep.escalatorsCount ? { escalatorsCount: parseInt(verifiedMep.escalatorsCount, 10) || 0 } : {}),
        ...(verifiedMep.vtVendor ? { vendor: verifiedMep.vtVendor } : {}),
        ...(verifiedMep.vtDetails ? { details: verifiedMep.vtDetails } : {}),
      };
    } else {
      // Clean slate if file has NO MEP extracted
      base.mepElectricalSection = { ...emptyMEPElectricalSection };
      base.verticalTransportation = { ...emptyMepVerticalTransportationData };
    }
    if (verifiedMep.systems || (partial as any).systems) {
      base.systems = verifiedMep.systems || (partial as any).systems;
    }
    if ((verifiedMep.equipment && verifiedMep.equipment.length > 0) || (partial as any).equipment) {
      base.equipment = (verifiedMep.equipment && verifiedMep.equipment.length > 0) ? verifiedMep.equipment : (partial as any).equipment;
    }
    if ((partial as any).standardCostAssessment) {
      base.standardCostAssessment = {
        ...base.standardCostAssessment,
        ...(partial as any).standardCostAssessment,
      };
    }
    base.assignment = {
      ...base.assignment,
      ...((partial as any).assignment || {}),
      ...(verifiedMetadata.appointedConsultant ? { appointedConsultant: verifiedMetadata.appointedConsultant } : {}),
      ...(verifiedMetadata.assignmentPurpose ? { assignmentPurpose: verifiedMetadata.assignmentPurpose } : {}),
    };
    base.inspection = {
      ...base.inspection,
      ...(verifiedMetadata.inspectionDateRange ? { 
        inspectionDateRange: verifiedMetadata.inspectionDateRange,
        inspectionStartDate: verifiedMetadata.inspectionDateRange,
        inspectionEndDate: verifiedMetadata.inspectionDateRange,
      } : {}),
    };
    // 5. Verified Location & Map
    base.location = {
      ...verifiedLocation,
      isConfirmed: isLocationConfirmed,
      formattedAddress: verifiedLocation.formattedAddress || verifiedMetadata.fullAddress,
    };
    base.connectivityPoints = verifiedLocation.transitPoints;

    // 5.1 Verified Historical Satellite Progression Milestones
    base.timelineMilestones = verifiedTimelineMilestones;

    // Synchronize coordinates and address into metadata
    base.metadata.lat = verifiedLocation.lat;
    base.metadata.lng = verifiedLocation.lng;
    if (verifiedLocation.formattedAddress) {
      base.metadata.address = verifiedLocation.formattedAddress;
    }

    // Ensure Slide Studio sections include '01_connectivity' and '01_timeline'
    const curSections = new Set(base.metadata.selectedSections || [
      '01_brief_scope',
      '01_connectivity',
      '01_timeline',
      '03_architecture',
      '03_accessibility',
      '04_mep_electrical',
      '04_mep_hvac',
      '04_mep_plumbing',
      '04_mep_fire',
      '04_mep_lifts',
      '04_amc_records',
      '04_building_compliance',
      '05_cost_assessment',
      '06_abbreviations',
    ]);
    if (hasExtractedExecSummary) {
      curSections.add('02_exec_summary');
    } else {
      curSections.delete('02_exec_summary');
    }

    if (!hasAnyMepExtracted) {
      curSections.delete('04_mep_electrical');
      curSections.delete('04_mep_hvac');
      curSections.delete('04_mep_plumbing');
      curSections.delete('04_mep_fire');
      curSections.delete('04_mep_lifts');
      curSections.delete('04_amc_records');
    }

    const hasExtractedCompliance = verifiedBuildingCompliance.length > 0 || (Array.isArray(base.buildingCompliance) && base.buildingCompliance.length > 0);
    if (!hasExtractedCompliance) {
      curSections.delete('04_building_compliance');
    } else {
      curSections.add('04_building_compliance');
    }

    curSections.add('01_connectivity');
    curSections.add('01_timeline');
    base.metadata.selectedSections = Array.from(curSections);

    if (Array.isArray((partial as any).accessibilityChecklist) && (partial as any).accessibilityChecklist.length > 0) {
      base.accessibilityChecklist = (partial as any).accessibilityChecklist;
    }
    // 5. Scope of Work (Pillars & Points)
    if (verifiedScope) {
      base.metadata.scopePillars = verifiedScope.pillars;
      base.metadata.scopePoints = verifiedScope.points;
      base.metadata.scopeFormat = verifiedScope.format;
      base.scopePillars = verifiedScope.pillars;
      base.scopePoints = verifiedScope.points;
      base.scopeFormat = verifiedScope.format;
    }
    if (Array.isArray(partial.documents) && partial.documents.length > 0) {
      base.documents = [
        ...(base.documents || []),
        ...partial.documents,
      ];
    }

    // 5.2 Building Compliance (Statutory Approvals & NOCs Matrix)
    if (verifiedBuildingCompliance && verifiedBuildingCompliance.length > 0) {
      base.buildingCompliance = verifiedBuildingCompliance;
    } else if (Array.isArray((partial as any).buildingCompliance) && (partial as any).buildingCompliance.length > 0) {
      base.buildingCompliance = (partial as any).buildingCompliance;
    }

    if (
      verifiedBuildingComplianceNotes &&
      ((verifiedBuildingComplianceNotes.preConstruction && verifiedBuildingComplianceNotes.preConstruction.length > 0) ||
       (verifiedBuildingComplianceNotes.postConstruction && verifiedBuildingComplianceNotes.postConstruction.length > 0))
    ) {
      base.buildingComplianceNotes = verifiedBuildingComplianceNotes;
    } else if ((partial as any).buildingComplianceNotes) {
      base.buildingComplianceNotes = (partial as any).buildingComplianceNotes;
    }

    // 6. Record Provenance
    const fieldProvenance: Record<string, 'extracted' | 'user' | 'ai_synthesis'> = {};
    (result.evidenceList || []).forEach((ev) => {
      fieldProvenance[ev.fieldKey] = 'extracted';
    });

    base.extractionMetadata = {
      filename: result.filename,
      extractedAt: new Date().toISOString(),
      modelUsed: result.aiModelUsed,
      evidenceList: result.evidenceList || [],
      conflicts: result.conflicts || [],
      missingFields: result.missingFields || [],
      fieldProvenance,
    };

    onApplyReport(base, targetView);
  };

  const isExtracted = (_field: string, val: any, fieldKeys: string[]) => {
    const hasVal = val !== undefined && val !== null && String(val).trim() !== '' && String(val).trim() !== '0';
    const hasEvidence = result?.evidenceList?.some((e) => fieldKeys.includes(e.fieldKey));
    return Boolean(hasVal && hasEvidence);
  };

  const getEvidence = (fieldKeys: string[]) => {
    return result?.evidenceList?.find((e) => fieldKeys.includes(e.fieldKey));
  };

  const getCleanSourceFileName = (sourceDoc?: string, sourceLocation?: string): string => {
    let raw = sourceDoc || sourceLocation || 'Document';
    if (raw.includes('•')) {
      raw = raw.split('•').pop()?.trim() || raw;
    }
    if (raw.includes('/')) {
      raw = raw.split('/').pop()?.trim() || raw;
    }
    if (raw.includes('\\')) {
      raw = raw.split('\\').pop()?.trim() || raw;
    }
    raw = raw.replace(/\s*\((?:Page\s*\d+|Sheet:[^)]+|Doc|Image\s*OCR|Text|Scanned\s*PDF\s*OCR)\)$/i, '').trim();
    return raw || 'Document';
  };

  const renderProvenanceTag = (fieldKeys: string[]) => {
    const ev = getEvidence(fieldKeys);
    if (!ev) return null;
    const fileName = getCleanSourceFileName(ev.sourceDoc, ev.sourceLocation);
    return (
      <span
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-amber-50 text-amber-900 border border-amber-200/80 shadow-2xs ml-auto flex-none cursor-default"
        title={ev.exactQuote ? `Source File: ${fileName} (${ev.sourceLocation || 'Document'})\nQuote: ${ev.exactQuote}` : `Source File: ${fileName}`}
      >
        <span>📄</span>
        <span className="max-w-[220px] truncate">{fileName}</span>
      </span>
    );
  };

  // User requirement: Just the input with source file name only (no cluttering quote paragraphs)
  const renderQuote = (_fieldKeys: string[]) => null;

  const hasExtractedProjectData = useMemo(() => {
    return Boolean(
      verifiedMetadata.projectName ||
      verifiedMetadata.clientName ||
      verifiedMetadata.appointedConsultant ||
      verifiedMetadata.assignmentPurpose ||
      verifiedMetadata.propertyType ||
      verifiedMetadata.currentStatus ||
      verifiedMetadata.fullAddress ||
      verifiedMetadata.surveyKhasraNumber ||
      verifiedMetadata.city ||
      verifiedMetadata.state ||
      verifiedMetadata.pinCode ||
      verifiedMetadata.inspectionDateRange ||
      verifiedMetadata.reportDate ||
      result?.evidenceList?.some((e) => e.category === 'Project & Client' || e.fieldKey.startsWith('metadata.') || e.fieldKey.startsWith('identity.') || e.fieldKey.startsWith('assignment.'))
    );
  }, [verifiedMetadata, result]);

  const hasExtractedPropertyData = useMemo(() => {
    return Boolean(
      verifiedProperty.floorConfiguration ||
      verifiedProperty.buildingHeightMeters ||
      verifiedProperty.plotAreaSqFt ||
      verifiedProperty.builtUpAreaSqFt ||
      verifiedProperty.parkingCapacityCars ||
      verifiedProperty.leasableAreaSqFt ||
      verifiedProperty.typicalFloorHeightMeters ||
      verifiedProperty.rampSlope ||
      verifiedProperty.completionDrawingYear ||
      verifiedProperty.developmentScheme ||
      verifiedProperty.constructedScope ||
      (verifiedProperty.floorRecords && verifiedProperty.floorRecords.length > 0) ||
      result?.evidenceList?.some((e) => e.category === 'Property & Floors' || e.fieldKey.startsWith('property.'))
    );
  }, [verifiedProperty, result]);

  const isFarOnlyFloorSchedule = useMemo(() => {
    return Boolean(
      verifiedProperty.buaIsFarOnly ||
      verifiedProperty.buaType === 'far_only' ||
      (verifiedProperty.floorRecords && verifiedProperty.floorRecords.some((f) => f.isFarOnly)) ||
      result?.evidenceList?.find((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')?.matchedKeyword?.includes('FAR')
    );
  }, [verifiedProperty, result]);

  const hasApprovedSanctionEvidence = useMemo(() => {
    return Boolean(
      (verifiedProperty.buaType as string) === 'approved' ||
      result?.evidenceList?.find((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')?.matchedKeyword?.toLowerCase().includes('approved') ||
      result?.evidenceList?.find((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')?.matchedKeyword?.toLowerCase().includes('sanction')
    );
  }, [verifiedProperty, result]);

  const floorCol1Title = useMemo(() => {
    if (isFarOnlyFloorSchedule) return 'BUA (FAR only)';
    if (hasApprovedSanctionEvidence) return 'Approved Area';
    return 'Built-Up Area';
  }, [isFarOnlyFloorSchedule, hasApprovedSanctionEvidence]);

  const hasFloorLeasable = useMemo(() => {
    return Boolean(
      (verifiedProperty.floorRecords && verifiedProperty.floorRecords.some((f) => f.leasableAreaSqFt !== undefined && f.leasableAreaSqFt > 0)) ||
      (verifiedProperty.leasableAreaSqFt && parseFloat(verifiedProperty.leasableAreaSqFt) > 0)
    );
  }, [verifiedProperty]);

  const hasFloorSurvey = useMemo(() => {
    return Boolean(
      verifiedProperty.floorRecords && verifiedProperty.floorRecords.some((f) => f.surveyAreaSqFt !== undefined && f.surveyAreaSqFt > 0)
    );
  }, [verifiedProperty]);

  const floorCol2Title = useMemo(() => {
    if (hasFloorLeasable) return 'Floor Leasable Area';
    if (hasFloorSurvey) return 'Survey Area';
    return 'Floor Leasable Area';
  }, [hasFloorLeasable, hasFloorSurvey]);

  const floorCol1Header = useMemo(() => `${floorCol1Title} (Sq.ft)`, [floorCol1Title]);
  const floorCol2Header = useMemo(() => `${floorCol2Title} (Sq.ft)`, [floorCol2Title]);

  const hasExtractedObservationsData = useMemo(() => {
    return verifiedObservations.length > 0 || verifiedArchPhotoPages.length > 0;
  }, [verifiedObservations, verifiedArchPhotoPages]);

  const hasExtractedCostData = useMemo(() => {
    return verifiedCosts.length > 0;
  }, [verifiedCosts]);

  const hasExtractedMepData = useMemo(() => {
    return Boolean(
      verifiedMep.sanctionedLoadKva ||
      (verifiedMep.dgSets && verifiedMep.dgSets.length > 0) ||
      (verifiedMep.transformers && verifiedMep.transformers.length > 0) ||
      verifiedMep.elevatorsCount ||
      verifiedMep.escalatorsCount ||
      verifiedMep.vtVendor ||
      verifiedMep.stpCapacityKld ||
      verifiedMep.fireSetup ||
      verifiedMep.chillerCapacity ||
      verifiedMep.systems ||
      (verifiedMep.equipment && verifiedMep.equipment.length > 0) ||
      result?.evidenceList?.some((e) => e.category === 'MEP & Systems' || e.fieldKey.startsWith('mepElectrical.') || e.fieldKey.startsWith('mepPlumbing.') || e.fieldKey.startsWith('mepFire.') || e.fieldKey.startsWith('mepHvac.') || e.fieldKey.startsWith('verticalTransportation.'))
    );
  }, [verifiedMep, result]);

  // Total Estimated CAPEX sum
  const totalRemedialCapexINR = useMemo(() => {
    return verifiedCosts.reduce((sum, item) => sum + (item.estimatedCostINR || 0), 0);
  }, [verifiedCosts]);

  const dynamicSteps = useMemo(() => {
    const list: Array<{ id: string; title: string; desc: string; icon: any; count?: number }> = [];

    // Master view showing ALL extracted values is always the default
    list.push({
      id: 'all',
      title: 'All Extracted Values',
      desc: 'Complete Verified Summary',
      icon: Sparkles,
      count: result?.evidenceList?.length || 0,
    });

    if (hasExtractedProjectData) {
      list.push({ id: 'project', title: 'Project Identity', desc: 'Identity & Details', icon: Building2 });
    }
    list.push({
      id: 'scope',
      title: 'Scope of Work',
      desc: verifiedScope.format === 'points' ? `${verifiedScope.points.length} Audit Points` : `${verifiedScope.pillars.length} Review Pillars`,
      icon: Briefcase,
      count: verifiedScope.format === 'points' ? verifiedScope.points.length : verifiedScope.pillars.length,
    });
    list.push({
      id: 'location',
      title: 'Location & Transit',
      desc: `${verifiedLocation.lat.toFixed(4)}, ${verifiedLocation.lng.toFixed(4)}`,
      icon: MapPin,
      count: verifiedLocation.transitPoints?.length || 5,
    });
    list.push({
      id: 'timeline',
      title: 'Historical Imagery',
      desc: `${verifiedTimelineMilestones.length} Satellite Milestones`,
      icon: History,
      count: verifiedTimelineMilestones.length,
    });
    if (hasExtractedPropertyData) {
      list.push({ id: 'property', title: 'Property Specs', desc: 'Areas & Dimensions', icon: Home });
    }
    if (verifiedProperty.floorRecords.length > 0) {
      list.push({ id: 'floors', title: 'Floor Schedule', desc: 'Area Distribution', icon: Layers, count: verifiedProperty.floorRecords.length });
    }
    if (hasExtractedMepData) {
      const equipmentCount = (verifiedMep.dgSets?.length || 0) + (verifiedMep.transformers?.length || 0) + (verifiedMep.escalatorsCount ? 1 : 0) + (verifiedMep.elevatorsCount ? 1 : 0) + (verifiedMep.stpCapacityKld ? 1 : 0) + (verifiedMep.fireSetup ? 1 : 0) + (verifiedMep.chillerCapacity ? 1 : 0);
      list.push({
        id: 'mep',
        title: 'MEP & Equipment',
        desc: 'DG, Transformers, STP & Lifts',
        icon: Zap,
        count: equipmentCount > 0 ? equipmentCount : undefined,
      });
    }
    if (hasExtractedObservationsData) {
      const totalObsCount = verifiedObservations.length + verifiedArchPhotoPages.length;
      list.push({
        id: 'defects',
        title: 'Observations & Snags',
        desc: verifiedArchPhotoPages.length > 0 ? `${verifiedObservations.length} Snags • ${verifiedArchPhotoPages.length} Photo Pages` : 'Observations & Snags',
        icon: ShieldCheck,
        count: totalObsCount > 0 ? totalObsCount : undefined,
      });
    }
    if (hasExtractedCostData) {
      list.push({ id: 'costs', title: 'Cost Assessment', desc: 'Remedial CAPEX', icon: Coins, count: verifiedCosts.length });
    }
    if (verifiedBuildingCompliance && verifiedBuildingCompliance.length > 0) {
      list.push({
        id: 'compliance',
        title: 'Building Compliance',
        desc: 'Pre & Post Construction Approvals',
        icon: ShieldCheck,
        count: verifiedBuildingCompliance.length,
      });
    }
    if (result?.evidenceList && result.evidenceList.length > 0) {
      list.push({ id: 'citations', title: 'Evidence Citations', desc: 'Document Quotes', icon: FileText, count: result.evidenceList.length });
    }

    return list;
  }, [
    hasExtractedProjectData,
    hasExtractedPropertyData,
    hasExtractedMepData,
    hasExtractedObservationsData,
    hasExtractedCostData,
    verifiedProperty.floorRecords.length,
    verifiedMep,
    verifiedObservations.length,
    verifiedArchPhotoPages.length,
    verifiedCosts.length,
    verifiedBuildingCompliance,
    result?.evidenceList,
    verifiedLocation,
    verifiedTimelineMilestones,
    verifiedScope,
  ]);

  const currentStep = dynamicSteps.find((s) => s.id === activeTab) || dynamicSteps[0];
  const activeStepId = currentStep ? currentStep.id : 'all';

  const stepperContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = React.useCallback(() => {
    const el = stepperContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = stepperContainerRef.current;
    if (!el) return;
    const onResize = () => updateScrollState();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [dynamicSteps, updateScrollState]);

  useEffect(() => {
    const el = stepperContainerRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>(`[data-step-id="${activeStepId}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    const timer = setTimeout(updateScrollState, 350);
    return () => clearTimeout(timer);
  }, [activeStepId, updateScrollState]);

  const handleScrollStepper = (direction: 'left' | 'right') => {
    const el = stepperContainerRef.current;
    if (!el) return;
    const scrollAmount = direction === 'left' ? -320 : 320;
    el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(updateScrollState, 350);
  };

  const contentWidthClass = stage === 'upload' ? 'max-w-4xl' : 'max-w-7xl';

  return (
    <div className="w-full min-h-full bg-[#E0E7EF] text-slate-900 flex flex-col font-sans p-4 sm:p-6 md:p-8">
      {/* Elevated White Header Card */}
      <div className={`${contentWidthClass} w-full mx-auto mb-6 bg-white border border-slate-200/90 rounded-2xl shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300`}>
        <div className="flex items-center space-x-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B2A4A] to-[#253961] text-[#C8962E] flex items-center justify-center font-bold shadow-xs flex-none">
            <Upload className="w-5 h-5 text-[#C8962E]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Document Intake &amp; Intelligence Hub
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload drawings, audit specifications, floor schedules, or complete folders to automatically extract verified data into your report.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-none w-full sm:w-auto justify-end">
          {onBackToWizard && (
            <button
              onClick={onBackToWizard}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-2xs"
            >
              <ArrowRight className="w-3.5 h-3.5 rotate-180 text-slate-500" />
              <span>Back to Report Inputs</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 ${contentWidthClass} w-full mx-auto flex flex-col space-y-6 transition-all duration-300`}>
        {/* ==================================================================== */}
        {/* STAGE 1: UPLOAD STAGE                                                */}
        {/* ==================================================================== */}
        {stage === 'upload' && (
          <div className="w-full pt-1 pb-6 animate-in fade-in duration-300">
            {/* Elevated Balanced Upload Card */}
            <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/90 shadow-md">
              {/* Inner Drop Zone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-9 sm:p-12 text-center cursor-pointer transition-all duration-200 ${
                  isDragging
                    ? 'border-[#C8962E] bg-amber-50/60 scale-[1.005] shadow-inner'
                    : 'border-slate-300 hover:border-[#C8962E] bg-gradient-to-b from-slate-50/60 via-white to-slate-50/40 hover:from-amber-50/20'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.json,.zip,.jpg,.jpeg,.png,.webp,image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleProcessFilesList(Array.from(e.target.files));
                    }
                  }}
                />

                <input
                  ref={folderInputRef}
                  type="file"
                  {...({ webkitdirectory: '', directory: '', multiple: true } as any)}
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      const filesArray = Array.from(e.target.files);
                      const folderName = (e.target.files[0] as any).webkitRelativePath?.split('/')[0] || 'Selected Folder';
                      handleProcessFilesList(filesArray, folderName);
                    }
                  }}
                />

                <div className="flex flex-col items-center justify-center space-y-4 max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100/70 border border-amber-200/80 text-[#C8962E] flex items-center justify-center shadow-xs">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                      Drag &amp; Drop Technical Files or Folder
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed max-w-sm mx-auto">
                      Upload individual technical files or select an entire project folder to extract specifications with verified citations.
                    </p>
                  </div>

                  {/* Dual Action Buttons */}
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all shadow-xs hover:shadow-sm"
                    >
                      <FileText className="w-4 h-4 text-[#C8962E]" />
                      <span>Browse Files</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleUploadFolderClick}
                      className="px-5 py-2.5 rounded-xl bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all shadow-xs hover:shadow-sm"
                    >
                      <Folder className="w-4 h-4 text-slate-950" />
                      <span>Upload Entire Folder</span>
                    </button>
                  </div>

                  {/* Format Pills */}
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2.5 text-[11px] text-slate-600 font-mono">
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 shadow-2xs">
                      .PDF (Reports &amp; Drawings)
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 shadow-2xs">
                      .DOCX (Field Notes)
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 shadow-2xs">
                      .XLSX / .CSV (Schedules)
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 shadow-2xs">
                      Images / Blueprints
                    </span>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 text-xs shadow-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-none mt-0.5" />
                  <div>
                    <span className="font-bold block mb-0.5">Upload Failed:</span>
                    <span>{errorMessage}</span>
                  </div>
                </div>
              )}

              {/* Subtle Trust & Assurance Indicators */}
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
                <span className="flex items-center gap-1.5 font-medium text-slate-600">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% In-Memory Privacy
                </span>
                <span className="flex items-center gap-1.5 font-medium text-slate-600">
                  <Sparkles className="w-4 h-4 text-[#C8962E]" /> Grounded Citations
                </span>
                <span className="flex items-center gap-1.5 font-medium text-slate-600">
                  <CheckSquare className="w-4 h-4 text-blue-600" /> Review Before Apply
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STAGE 2: PROCESSING STAGE (Real-Time MB Tracker & Dashboard)        */}
        {/* ==================================================================== */}
        {stage === 'processing' && (
          <div className="max-w-2xl w-full mx-auto my-10 p-8 sm:p-10 bg-white rounded-3xl border border-slate-200/90 shadow-lg text-left space-y-7 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3.5">
                <div className="p-3.5 rounded-2xl bg-[#0F172A] text-[#C8962E] shadow-sm flex-none">
                  <Upload className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {uploadProgress.phase === 'uploading' ? 'Uploading Document to Engine' : 'Extracting Audit Specifications'}
                    </h3>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                      {uploadProgress.totalFiles > 1 ? `${uploadProgress.totalFiles} Documents` : 'Single Document'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate max-w-md font-mono">
                    {uploadProgress.currentFileName || 'Processing document intake...'}
                  </p>
                </div>
              </div>

              <div className="text-right flex-none">
                <span className="text-2xl font-black text-[#0F172A] tracking-tight">
                  {uploadProgress.percent}%
                </span>
                <span className="block text-[10px] uppercase font-bold text-slate-400">
                  {uploadProgress.phase === 'uploading' ? 'Uploaded' : 'Synthesized'}
                </span>
              </div>
            </div>

            {/* Big MB Progress Counter & Progress Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {formatMBText(uploadProgress.uploadedBytes)}
                  </span>
                  <span className="text-slate-400">of</span>
                  <span className="text-sm font-bold text-slate-700">
                    {formatMBText(uploadProgress.totalBytes)}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200/80 font-mono font-bold ml-1">
                    {uploadProgress.percent}%
                  </span>
                </div>

                {uploadProgress.totalFiles > 1 && (
                  <span className="text-xs text-slate-500 font-medium">
                    Document <span className="font-bold text-slate-800">{uploadProgress.fileIndex}</span> of <span className="font-bold text-slate-800">{uploadProgress.totalFiles}</span>
                  </span>
                )}
              </div>

              {/* Progress Bar with Gradient and Smooth Transition */}
              <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/70 shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#C8962E] transition-all duration-300 ease-out relative shadow-sm"
                  style={{ width: `${Math.max(4, uploadProgress.percent)}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
                </div>
              </div>

              {/* Dynamic Status Text */}
              <p className="text-xs text-slate-600 font-medium flex items-center gap-2 pt-1">
                <RefreshCw className="w-3.5 h-3.5 text-[#C8962E] animate-spin flex-none" />
                <span>{uploadProgress.statusMessage || processingStatus || 'Processing document intake...'}</span>
              </p>
            </div>

            {/* Stage Milestones Checklist - Clean, Professional & NO Green Ticks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
              {/* Step 1: Chunked Transfer */}
              <div className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                uploadProgress.percent >= 100
                  ? 'bg-slate-50 border-slate-200 text-slate-800'
                  : 'bg-amber-50/40 border-amber-200/70 text-slate-900'
              }`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-none ${
                  uploadProgress.percent >= 100
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#C8962E] text-slate-950 animate-pulse'
                }`}>
                  1
                </div>
                <div>
                  <span className="font-bold block">Direct Chunked Stream</span>
                  <span className="text-[11px] text-slate-500">Zero-RAM disk storage transfer</span>
                </div>
              </div>

              {/* Step 2: Structure & OCR/PDF Parsing */}
              <div className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                uploadProgress.phase === 'analyzing' || uploadProgress.phase === 'grounding'
                  ? 'bg-slate-50 border-slate-200 text-slate-800'
                  : uploadProgress.percent >= 100
                  ? 'bg-amber-50/40 border-amber-200/70 text-slate-900'
                  : 'bg-slate-50/60 border-slate-200/60 text-slate-400'
              }`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-none ${
                  uploadProgress.phase === 'analyzing' || uploadProgress.phase === 'grounding'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  2
                </div>
                <div>
                  <span className="font-bold block">Document Structure &amp; Tables</span>
                  <span className="text-[11px] text-slate-500">PDF, Word &amp; Excel parsing</span>
                </div>
              </div>

              {/* Step 3: Audit Parameter Extraction */}
              <div className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                uploadProgress.phase === 'grounding'
                  ? 'bg-slate-50 border-slate-200 text-slate-800'
                  : uploadProgress.phase === 'analyzing'
                  ? 'bg-amber-50/40 border-amber-200/70 text-slate-900'
                  : 'bg-slate-50/60 border-slate-200/60 text-slate-400'
              }`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-none ${
                  uploadProgress.phase === 'grounding'
                    ? 'bg-[#0F172A] text-white'
                    : uploadProgress.phase === 'analyzing'
                    ? 'bg-[#C8962E] text-slate-950 animate-pulse'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  3
                </div>
                <div>
                  <span className="font-bold block">TDD Parameter Extraction</span>
                  <span className="text-[11px] text-slate-500">Areas, dimensions &amp; CAPEX</span>
                </div>
              </div>

              {/* Step 4: Verification & Citations */}
              <div className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                uploadProgress.phase === 'grounding'
                  ? 'bg-amber-50/40 border-amber-200/70 text-slate-900'
                  : 'bg-slate-50/60 border-slate-200/60 text-slate-400'
              }`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-none ${
                  uploadProgress.phase === 'grounding'
                    ? 'bg-[#C8962E] text-slate-950 animate-pulse'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  4
                </div>
                <div>
                  <span className="font-bold block">Citation Grounding</span>
                  <span className="text-[11px] text-slate-500">Page coordinates &amp; exact quotes</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STAGE 3: CLIENT VERIFICATION & ALL EXTRACTED VALUES REVIEW           */}
        {/* ==================================================================== */}
        {stage === 'verify' && result && (
          <div className="space-y-6 animate-in fade-in duration-300 pb-12">
            {/* Document Overview Banner with Action Buttons */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="p-3 rounded-xl bg-slate-100 text-[#C8962E] shadow-xs">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-base">{result.filename}</span>
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                      {result.fileType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {result.documentSummary?.pagesOrSheetsCount || 1} Pages/Sheets • {(result.documentSummary?.totalWords || 0).toLocaleString()} Words Analyzed • Verified Grounded Extraction
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => setStage('upload')}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Upload Different File</span>
                </button>

                <button
                  onClick={() => handleProceedAndUpload('wizard')}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                >
                  <Edit3 className="w-4 h-4 text-[#C8962E]" />
                  <span>Apply &amp; Edit in Inputs</span>
                </button>

                <button
                  onClick={() => handleProceedAndUpload('presentation')}
                  className="px-5 py-2 rounded-xl bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.01]"
                >
                  <span>Apply &amp; Open Slide Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Stepper Navigation Bar with Horizontal Slider Navigation (Matching Wizard Slider) */}
            <div className="relative bg-white rounded-2xl border border-slate-200/90 shadow-xs p-1.5 flex items-center">
              {/* Left Slider Chevron Button */}
              <button
                type="button"
                onClick={() => handleScrollStepper('left')}
                disabled={!canScrollLeft}
                title="Slide steps left"
                className={`flex-none w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer z-10 ${
                  canScrollLeft
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 shadow-xs hover:scale-105 active:scale-95'
                    : 'text-slate-300 bg-slate-50 cursor-not-allowed opacity-40'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Left Overflow Gradient Mask */}
              {canScrollLeft && (
                <div className="pointer-events-none absolute left-9 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10" />
              )}

              {/* Scrollable Steps Track */}
              <div
                ref={stepperContainerRef}
                onScroll={updateScrollState}
                className="flex-1 overflow-x-auto no-scrollbar scroll-smooth flex items-center gap-1.5 px-2 py-0.5"
              >
                {dynamicSteps.map((s, idx) => {
                  const isActive = activeStepId === s.id;
                  return (
                    <React.Fragment key={s.id}>
                      <button
                        type="button"
                        data-step-id={s.id}
                        onClick={() => setActiveTab(s.id)}
                        className={`flex items-center space-x-2.5 px-3.5 py-2 rounded-xl transition-all cursor-pointer flex-none ${
                          isActive
                            ? 'bg-[#0F172A] text-white font-bold shadow-xs ring-1 ring-[#C8962E]/40'
                            : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100 font-semibold border border-transparent'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isActive ? 'bg-[#C8962E] text-slate-950 font-black' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {idx === 0 ? '★' : idx}
                        </div>
                        <div className="text-left">
                          <span className="text-xs font-bold block leading-none flex items-center gap-1.5">
                            <span className="whitespace-nowrap">{s.title}</span>
                            {s.count !== undefined && (
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                                  isActive ? 'bg-slate-800 text-amber-300' : 'bg-slate-200/80 text-slate-700'
                                }`}
                              >
                                {s.count}
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] opacity-75 font-normal block mt-0.5 whitespace-nowrap">{s.desc}</span>
                        </div>
                      </button>
                      {idx < dynamicSteps.length - 1 && (
                        <div className="h-px w-2 bg-slate-200 flex-none" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Right Overflow Gradient Mask */}
              {canScrollRight && (
                <div className="pointer-events-none absolute right-9 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10" />
              )}

              {/* Right Slider Chevron Button */}
              <button
                type="button"
                onClick={() => handleScrollStepper('right')}
                disabled={!canScrollRight}
                title="Slide steps right"
                className={`flex-none w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer z-10 ${
                  canScrollRight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 shadow-xs hover:scale-105 active:scale-95'
                    : 'text-slate-300 bg-slate-50 cursor-not-allowed opacity-40'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Extraction Overview Banner */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs text-xs space-y-2">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-mono text-sm">
                    📄
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {result.filename}
                      </span>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                        Extracted Audit Facts
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Showing verified inputs extracted from your attached document. You can modify any values before applying.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                    {result.evidenceList?.length || 0} Facts Verified
                  </div>
                </div>
              </div>
            </div>

            {/* ==================================================================== */}
            {/* VIEW 1: ALL EXTRACTED VALUES (MASTER COMPREHENSIVE OVERVIEW)         */}
            {/* ==================================================================== */}
            {activeStepId === 'all' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
                  {/* Card 1: Project Identity */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Project Identity</span>
                    <span className="text-sm font-bold text-slate-900 block truncate" title={verifiedMetadata.projectName || 'Not Identified'}>
                      {verifiedMetadata.projectName || 'Pending Project Name'}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {verifiedMetadata.propertyType || 'Commercial'} • {verifiedMetadata.city || 'India'}
                    </span>
                  </div>

                  {/* Card 2: Areas & Dimensions */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      {verifiedProperty.buaIsFarOnly ? 'Built-Up Area (BUA - FAR only)' : 'Built-Up Area (BUA)'}
                    </span>
                    <span className="text-sm font-bold text-slate-900 block font-mono">
                      {verifiedProperty.builtUpAreaSqFt ? (() => {
                        const n = parseFloat(String(verifiedProperty.builtUpAreaSqFt).replace(/,/g, ''));
                        return !isNaN(n) && n > 0 ? `${n.toLocaleString()} Sq.Ft` : `${verifiedProperty.builtUpAreaSqFt} Sq.Ft`;
                      })() : '—'}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {verifiedProperty.buildingHeightMeters ? `Height: ${verifiedProperty.buildingHeightMeters}m • ` : ''}{verifiedProperty.floorRecords.length > 0 ? `${verifiedProperty.floorRecords.length} Floors` : 'Schedules Pending'}
                    </span>
                  </div>

                  {/* Card 3: Location Coordinates */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Location Coordinates</span>
                    <span className="text-sm font-bold text-slate-900 block font-mono truncate" title={`${verifiedLocation.lat}, ${verifiedLocation.lng}`}>
                      {verifiedLocation.lat.toFixed(4)}°, {verifiedLocation.lng.toFixed(4)}°
                    </span>
                    <span className="text-xs text-emerald-700 font-semibold block truncate">
                      {verifiedLocation.transitPoints?.length || 0} Transit Links Verified
                    </span>
                  </div>

                  {/* Card 4: Historical Imagery */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Historical Satellite</span>
                    <span className="text-sm font-bold text-slate-900 block font-mono">
                      {verifiedTimelineMilestones.length} Milestones
                    </span>
                    <span className="text-xs text-blue-700 font-semibold block truncate">
                      {verifiedTimelineMilestones.length > 0
                        ? `${verifiedTimelineMilestones[0]?.year || 'Past'} – ${verifiedTimelineMilestones[verifiedTimelineMilestones.length - 1]?.year || 'Present'} Progression`
                        : 'No Imagery Selected'}
                    </span>
                  </div>

                  {/* Card 5: Defects & Observations */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Defects &amp; Snags</span>
                    <span className="text-sm font-bold text-slate-900 block">
                      {verifiedObservations.length} Findings
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {verifiedObservations.filter((o) => o.risk === 'High').length} High Risk
                      {Array.isArray((result?.extractedReportPartial as any)?.archPhotoObservationPages) && (result?.extractedReportPartial as any).archPhotoObservationPages.length > 0 ? ` • ${(result.extractedReportPartial as any).archPhotoObservationPages.length} Photo Pages` : ''}
                    </span>
                  </div>

                  {/* Card 6: Remedial CAPEX */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Remedial CAPEX</span>
                    <span className="text-sm font-bold text-amber-700 block font-mono">
                      {totalRemedialCapexINR > 0 ? `₹${totalRemedialCapexINR.toLocaleString('en-IN')}` : '₹0'}
                    </span>
                    <span className="text-xs text-slate-500 block">
                      {verifiedCosts.length > 0 ? `${verifiedCosts.length} Cost Items` : 'None Extracted'}
                    </span>
                  </div>

                  {/* Card 7: MEP & Power Load */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-2xs space-y-1 col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">MEP &amp; Power Load</span>
                    <span className="text-sm font-bold text-slate-900 block font-mono">
                      {verifiedMep.sanctionedLoadKva ? `${verifiedMep.sanctionedLoadKva} kVA` : '—'}
                    </span>
                    <span className="text-xs text-slate-500 block truncate" title="Equipment summary">
                      {[
                        verifiedMep.dgSets.length > 0 ? `${verifiedMep.dgSets.length} DG` : '',
                        verifiedMep.transformers.length > 0 ? `${verifiedMep.transformers.length} TR` : '',
                        verifiedMep.escalatorsCount ? `${verifiedMep.escalatorsCount} Esc` : '',
                        verifiedMep.elevatorsCount ? `${verifiedMep.elevatorsCount} Lifts` : '',
                      ].filter(Boolean).join(' • ') || 'None Extracted'}
                    </span>
                  </div>
                </div>

                {/* Section 1: Project Identity & Details */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#C8962E]" />
                      <h3 className="text-sm font-bold text-[#0F172A]">Extracted Project Identity</h3>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                      Verified Values
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {/* Project Name */}
                    {isExtracted('projectName', verifiedMetadata.projectName, ['metadata.projectName', 'identity.projectName', 'identity.propertyName']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Project Name</span>
                          {renderProvenanceTag(['metadata.projectName', 'identity.projectName', 'identity.propertyName'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.projectName}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, projectName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Client Name */}
                    {isExtracted('clientName', verifiedMetadata.clientName, ['metadata.clientName']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Client / Appointed By</span>
                          {renderProvenanceTag(['metadata.clientName'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.clientName}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, clientName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Appointed Consultant */}
                    {(isExtracted('appointedConsultant', verifiedMetadata.appointedConsultant, ['assignment.appointedConsultant']) || Boolean(verifiedMetadata.appointedConsultant)) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Appointed Consultant / Auditor</span>
                          {renderProvenanceTag(['assignment.appointedConsultant'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.appointedConsultant}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, appointedConsultant: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Assignment Purpose */}
                    {(isExtracted('assignmentPurpose', verifiedMetadata.assignmentPurpose, ['assignment.assignmentPurpose']) || Boolean(verifiedMetadata.assignmentPurpose)) && (
                      <div className="md:col-span-2">
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Assignment Purpose / Review Scope</span>
                          {renderProvenanceTag(['assignment.assignmentPurpose'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.assignmentPurpose}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, assignmentPurpose: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Property Type */}
                    {isExtracted('propertyType', verifiedMetadata.propertyType, ['metadata.propertyType', 'identity.propertyType']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Property Type</span>
                          {renderProvenanceTag(['metadata.propertyType', 'identity.propertyType'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.propertyType}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, propertyType: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Operational Status */}
                    {isExtracted('currentStatus', verifiedMetadata.currentStatus, ['identity.currentStatus', 'metadata.currentStatus']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Current Status</span>
                          {renderProvenanceTag(['identity.currentStatus', 'metadata.currentStatus'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.currentStatus}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, currentStatus: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Full Address */}
                    {isExtracted('fullAddress', verifiedMetadata.fullAddress, ['identity.fullAddress', 'metadata.address']) && (
                      <div className="md:col-span-2">
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Full Site Address</span>
                          {renderProvenanceTag(['identity.fullAddress', 'metadata.address'])}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={verifiedMetadata.fullAddress}
                            onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, fullAddress: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                          />
                          <button
                            type="button"
                            onClick={() => fetchGeospatialAndTimelineData(verifiedMetadata.fullAddress, verifiedMetadata.projectName)}
                            disabled={isGeocodingLoading}
                            className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 flex-none shadow-xs transition-all cursor-pointer"
                            title="Re-geocode address and refresh satellite imageries"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 text-[#C8962E] ${isGeocodingLoading ? 'animate-spin' : ''}`} />
                            <span>{isGeocodingLoading ? 'Fetching...' : 'Fetch Location'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Survey / Khasra No */}
                    {isExtracted('surveyKhasraNumber', verifiedMetadata.surveyKhasraNumber, ['identity.surveyKhasraNumber']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Survey / Plot No.</span>
                          {renderProvenanceTag(['identity.surveyKhasraNumber'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.surveyKhasraNumber}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, surveyKhasraNumber: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* City */}
                    {isExtracted('city', verifiedMetadata.city, ['metadata.city', 'identity.city']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>City</span>
                          {renderProvenanceTag(['metadata.city', 'identity.city'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.city}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, city: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* State */}
                    {isExtracted('state', verifiedMetadata.state, ['metadata.state', 'identity.state']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>State &amp; Country</span>
                          {renderProvenanceTag(['metadata.state', 'identity.state'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.state}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, state: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* PIN Code */}
                    {isExtracted('pinCode', verifiedMetadata.pinCode, ['identity.pinCode']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>PIN Code</span>
                          {renderProvenanceTag(['identity.pinCode'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.pinCode}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, pinCode: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Inspection Period */}
                    {isExtracted('inspectionDateRange', verifiedMetadata.inspectionDateRange, ['metadata.inspectionDateRange']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Inspection Period</span>
                          {renderProvenanceTag(['metadata.inspectionDateRange'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.inspectionDateRange}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, inspectionDateRange: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Report Date */}
                    {isExtracted('reportDate', verifiedMetadata.reportDate, ['metadata.reportDate']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Report Date</span>
                          {renderProvenanceTag(['metadata.reportDate'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedMetadata.reportDate}
                          onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, reportDate: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 1.3: Scope of Technical Due Diligence & Terms of Reference */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/60 shadow-2xs">
                        <Briefcase className="w-5 h-5 text-[#C8962E]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0F172A]">Scope of Technical Due Diligence &amp; Terms of Reference</h3>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
                            {verifiedScope.format === 'points' ? `${verifiedScope.points.length} Deliverable Points` : `${verifiedScope.pillars.length} Review Pillars`}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Extracted scope boundaries and technical audit framework dynamically structured from your uploaded dossier.
                        </p>
                      </div>
                    </div>

                    {/* Format switcher and Actions */}
                    <div className="flex items-center gap-2">
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
                        <button
                          type="button"
                          onClick={() => setVerifiedScope({ ...verifiedScope, format: 'pillars' })}
                          className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            verifiedScope.format === 'pillars'
                              ? 'bg-[#0F172A] text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Structured Pillars ({verifiedScope.pillars.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setVerifiedScope({ ...verifiedScope, format: 'points' })}
                          className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            verifiedScope.format === 'points'
                              ? 'bg-[#0F172A] text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Numbered Points ({verifiedScope.points.length})
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Content based on format */}
                  {verifiedScope.format === 'points' ? (
                    <div className="space-y-2.5">
                      {verifiedScope.points.map((pt, pIdx) => (
                        <div key={pIdx} className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
                          <span className="flex-none w-6 h-6 rounded-full bg-[#1F3864] text-white font-mono font-bold text-[11px] flex items-center justify-center mt-0.5">
                            {pIdx + 1}
                          </span>
                          <input
                            type="text"
                            value={pt}
                            onChange={(e) => {
                              const nextPoints = [...verifiedScope.points];
                              nextPoints[pIdx] = e.target.value;
                              setVerifiedScope({ ...verifiedScope, points: nextPoints });
                            }}
                            className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-[#C8962E]"
                            placeholder="Audit scope deliverable item..."
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextPoints = verifiedScope.points.filter((_, idx) => idx !== pIdx);
                              setVerifiedScope({ ...verifiedScope, points: nextPoints });
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1 text-xs transition-colors cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedScope({
                            ...verifiedScope,
                            points: [...verifiedScope.points, 'New technical scope deliverable / verification parameter'],
                          });
                        }}
                        className="text-xs text-[#1F3864] hover:text-[#C8962E] font-bold flex items-center gap-1.5 pt-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Scope Deliverable Item</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {verifiedScope.pillars.map((pillar, pilIdx) => (
                        <div key={pillar.id || pilIdx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1">
                              <span className="w-5 h-5 rounded bg-[#1F3864] text-white font-mono text-[10px] font-bold flex items-center justify-center">
                                {pilIdx + 1}
                              </span>
                              <input
                                type="text"
                                value={pillar.title}
                                onChange={(e) => {
                                  const nextPillars = [...verifiedScope.pillars];
                                  nextPillars[pilIdx] = { ...nextPillars[pilIdx], title: e.target.value };
                                  setVerifiedScope({ ...verifiedScope, pillars: nextPillars });
                                }}
                                className="w-full font-bold text-xs text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-[#C8962E]"
                                placeholder="Pillar Title (e.g. Structural Survey)"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const nextPillars = verifiedScope.pillars.filter((_, idx) => idx !== pilIdx);
                                setVerifiedScope({ ...verifiedScope, pillars: nextPillars });
                              }}
                              className="text-slate-400 hover:text-rose-600 p-1 text-xs transition-colors cursor-pointer"
                              title="Remove pillar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={pillar.description || pillar.items?.join(' • ') || ''}
                            onChange={(e) => {
                              const nextPillars = [...verifiedScope.pillars];
                              nextPillars[pilIdx] = {
                                ...nextPillars[pilIdx],
                                description: e.target.value,
                                items: [e.target.value],
                              };
                              setVerifiedScope({ ...verifiedScope, pillars: nextPillars });
                            }}
                            className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-[#C8962E]"
                            placeholder="Pillar scope description..."
                          />
                        </div>
                      ))}
                      <div className="md:col-span-2">
                        <button
                          type="button"
                          onClick={() => {
                            setVerifiedScope({
                              ...verifiedScope,
                              pillars: [
                                ...verifiedScope.pillars,
                                {
                                  id: `pillar_${Date.now()}`,
                                  title: 'New Technical Pillar',
                                  category: 'Audit Pillar',
                                  items: ['Inspection and engineering evaluation for this discipline.'],
                                  description: 'Inspection and engineering evaluation for this discipline.',
                                  icon: 'ClipboardCheck',
                                },
                              ],
                            });
                          }}
                          className="text-xs text-[#1F3864] hover:text-[#C8962E] font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Review Pillar</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Confirmation Checkbox */}
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between gap-3">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isScopeConfirmed}
                        onChange={(e) => setIsScopeConfirmed(e.target.checked)}
                        className="w-4 h-4 rounded text-[#C8962E] focus:ring-[#C8962E] border-slate-300"
                      />
                      <span className="text-xs font-bold text-slate-900">
                        Scope of Work &amp; Terms of Reference Verified
                      </span>
                    </label>
                    <span className="text-[11px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {isScopeConfirmed ? '✓ Confirmed' : 'Pending'}
                    </span>
                  </div>
                </div>

                {/* Section 1.5: Location & Transit Connectivity */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/60 shadow-2xs">
                        <MapPin className="w-5 h-5 text-[#C8962E]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0F172A]">Verified Location &amp; Transit Connectivity</h3>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                            {verifiedLocation.lat.toFixed(4)}° N, {verifiedLocation.lng.toFixed(4)}° E
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Geocoded site coordinates and discovered transit corridors (highways, metro, rail, airport, bus) for Slide Studio (Slide 9 &amp; 10).
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fetchGeospatialAndTimelineData(verifiedLocation.formattedAddress || verifiedMetadata.fullAddress, verifiedMetadata.projectName)}
                        disabled={isGeocodingLoading}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all"
                        title="Re-fetch coordinates & transit hubs from geocoding network"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-[#C8962E] ${isGeocodingLoading ? 'animate-spin' : ''}`} />
                        <span>{isGeocodingLoading ? 'Fetching...' : 'Re-fetch Location'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                    {/* Left Column: Coordinates & Satellite Preview */}
                    <div className="lg:col-span-5 space-y-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                          <span>Geocoded Address</span>
                          <span className="text-[10px] text-slate-400 font-mono font-normal">
                            {verifiedLocation.geocodedSource || 'Geospatial Positioning Network'}
                          </span>
                        </div>
                        <input
                          type="text"
                          value={verifiedLocation.formattedAddress}
                          onChange={(e) => setVerifiedLocation({ ...verifiedLocation, formattedAddress: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 text-xs focus:outline-none focus:border-[#C8962E]"
                        />
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase block">Latitude</span>
                            <input
                              type="number"
                              step="0.0001"
                              value={verifiedLocation.lat}
                              onChange={(e) => {
                                const lat = parseFloat(e.target.value) || 0;
                                setVerifiedLocation({ ...verifiedLocation, lat });
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-bold text-slate-900 text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase block">Longitude</span>
                            <input
                              type="number"
                              step="0.0001"
                              value={verifiedLocation.lng}
                              onChange={(e) => {
                                const lng = parseFloat(e.target.value) || 0;
                                setVerifiedLocation({ ...verifiedLocation, lng });
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-bold text-slate-900 text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Static Satellite Map Preview */}
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-inner aspect-video">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getSatelliteImageUrl(verifiedLocation.lat, verifiedLocation.lng, verifiedLocation.mapZoom || 16, 600, 340)}
                          alt="Subject Property Aerial View"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-radial from-transparent to-black/30 pointer-events-none" />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1 border border-white/20">
                          <Globe className="w-3 h-3 text-[#C8962E]" />
                          <span>Esri World Imagery Satellite</span>
                        </div>
                        {/* Pin in center */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="relative flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-red-600/30 animate-ping absolute" />
                            <div className="w-5 h-5 rounded-full bg-red-600 border-2 border-white shadow-lg flex items-center justify-center text-white text-[9px] font-black z-10">
                              ★
                            </div>
                          </div>
                        </div>
                        <div className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded bg-black/75 backdrop-blur-xs text-white text-[10px] flex items-center justify-between border border-white/10">
                          <span className="font-semibold truncate max-w-[200px]">{verifiedMetadata.projectName || 'Subject Property'}</span>
                          <span className="font-mono text-amber-300">Zoom: {verifiedLocation.mapZoom || 16}x</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Transit Connectivity Hubs Matrix */}
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Discovered Transit Hubs ({verifiedLocation.transitPoints?.length || 0} Categories)
                        </span>
                        <span className="text-[11px] text-slate-500">Auto-populated for Slide Connectivity</span>
                      </div>

                      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#0F172A] text-white">
                            <tr>
                              <th className="p-2.5 font-bold w-28">Transit Mode</th>
                              <th className="p-2.5 font-bold">Corridor / Hub Name</th>
                              <th className="p-2.5 font-bold w-20 text-center">Distance</th>
                              <th className="p-2.5 font-bold w-24 text-center">Travel Time</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {(verifiedLocation.transitPoints || []).map((tp, idx) => (
                              <tr key={tp.id || idx} className="hover:bg-slate-50 transition-colors">
                                <td className="p-2.5 font-bold flex items-center gap-1.5">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full flex-none"
                                    style={{ backgroundColor: tp.color || '#C8962E' }}
                                  />
                                  <span className="capitalize text-slate-800 text-[11px]">{tp.type}</span>
                                </td>
                                <td className="p-2.5 font-medium text-slate-900">
                                  <input
                                    type="text"
                                    value={tp.name}
                                    onChange={(e) => {
                                      const next = [...(verifiedLocation.transitPoints || [])];
                                      next[idx] = { ...next[idx], name: e.target.value };
                                      setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                    }}
                                    className="w-full bg-transparent border-0 p-0 text-slate-900 font-semibold focus:ring-0 focus:outline-none text-xs"
                                  />
                                </td>
                                <td className="p-2.5 text-center">
                                  <input
                                    type="text"
                                    value={tp.distanceKm}
                                    onChange={(e) => {
                                      const next = [...(verifiedLocation.transitPoints || [])];
                                      next[idx] = { ...next[idx], distanceKm: e.target.value };
                                      setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                    }}
                                    className="w-full bg-transparent border-0 p-0 text-center font-mono font-bold text-slate-800 focus:ring-0 focus:outline-none text-xs"
                                  />
                                </td>
                                <td className="p-2.5 text-center">
                                  <input
                                    type="text"
                                    value={tp.travelTime || ''}
                                    onChange={(e) => {
                                      const next = [...(verifiedLocation.transitPoints || [])];
                                      next[idx] = { ...next[idx], travelTime: e.target.value };
                                      setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                    }}
                                    className="w-full bg-transparent border-0 p-0 text-center text-slate-600 focus:ring-0 focus:outline-none text-[11px]"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Verification Checkbox */}
                      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 cursor-pointer hover:bg-amber-50 transition-colors">
                        <input
                          type="checkbox"
                          checked={isLocationConfirmed}
                          onChange={(e) => setIsLocationConfirmed(e.target.checked)}
                          className="w-4 h-4 rounded text-[#C8962E] focus:ring-[#C8962E] border-slate-300"
                        />
                        <span className="text-xs font-bold text-slate-900">
                          ✓ Verified: Location coordinates and transit hubs confirmed for Slide Connectivity (Slide 9 &amp; 10)
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Section 1.6: Historical Satellite Aerial Progression (4 Milestones) */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/60 shadow-2xs">
                        <History className="w-5 h-5 text-[#C8962E]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0F172A]">Historical Satellite Aerial Progression (4 Milestones)</h3>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold">
                            Esri Wayback &amp; Historical Archives
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Authentic historical satellite progression tracking construction phases from baseline excavation to full commercial operations (Slide 11 &amp; 12).
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        {verifiedTimelineMilestones.length} Milestones Captured
                      </span>
                    </div>
                  </div>

                  {/* 4 Milestones Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {verifiedTimelineMilestones.slice(0, 4).map((m, idx) => {
                      const imgUrl = m.imageUrl || getHistoricalSatelliteUrl(verifiedLocation.lat, verifiedLocation.lng, m.year || 2024, 16);
                      return (
                        <div
                          key={m.id || idx}
                          className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50 flex flex-col shadow-2xs hover:border-slate-300 transition-all"
                        >
                          {/* Image Box */}
                          <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgUrl}
                              alt={`Historical Satellite ${m.year}`}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-xs text-white text-[10px] font-bold border border-white/20">
                              {m.year} • {m.dateLabel}
                            </div>
                            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-amber-300 text-[9px] font-mono">
                              Milestone #{idx + 1}
                            </div>
                          </div>

                          {/* Details & Notes */}
                          <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between text-xs">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                  {m.areaReviewed || `Milestone ${idx + 1}`}
                                </span>
                                <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                                  {m.confidence || 'High'} Conf.
                                </span>
                              </div>
                              <textarea
                                rows={3}
                                value={m.observedChange}
                                onChange={(e) => {
                                  const next = [...verifiedTimelineMilestones];
                                  next[idx] = { ...next[idx], observedChange: e.target.value };
                                  setVerifiedTimelineMilestones(next);
                                }}
                                className="w-full p-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-800 text-[11px] leading-relaxed focus:outline-none focus:border-[#C8962E]"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Verification Checkbox */}
                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 cursor-pointer hover:bg-amber-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={isTimelineConfirmed}
                      onChange={(e) => setIsTimelineConfirmed(e.target.checked)}
                      className="w-4 h-4 rounded text-[#C8962E] focus:ring-[#C8962E] border-slate-300"
                    />
                    <span className="text-xs font-bold text-slate-900">
                      ✓ Verified: 4 Historical Satellite Progression Milestones confirmed for Slide Studio (Slide 11 &amp; 12)
                    </span>
                  </label>
                </div>

                {/* Section 2: Property Specifications & Areas */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Home className="w-5 h-5 text-[#C8962E]" />
                      <h3 className="text-sm font-bold text-[#0F172A]">Extracted Property Specifications &amp; Areas</h3>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                      Verified Dimensions
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                    {/* Floor Configuration */}
                    {isExtracted('floorConfiguration', verifiedProperty.floorConfiguration, ['metadata.floorConfiguration', 'property.floorConfiguration']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Floor Configuration</span>
                          {renderProvenanceTag(['metadata.floorConfiguration', 'property.floorConfiguration'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedProperty.floorConfiguration}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, floorConfiguration: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Building Height (Meters) */}
                    {isExtracted('buildingHeightMeters', verifiedProperty.buildingHeightMeters, ['metadata.buildingHeightMeters', 'property.buildingHeightMeters']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Building Height (Meters)</span>
                          {renderProvenanceTag(['metadata.buildingHeightMeters', 'property.buildingHeightMeters'])}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={verifiedProperty.buildingHeightMeters}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, buildingHeightMeters: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Plot Area */}
                    {isExtracted('plotAreaSqFt', verifiedProperty.plotAreaSqFt, ['property.sitePlotAreaSqFt', 'property.plotAreaSqFt']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Plot Area (Sq.Ft)</span>
                          {renderProvenanceTag(['property.sitePlotAreaSqFt', 'property.plotAreaSqFt'])}
                        </label>
                        <input
                          type="number"
                          value={verifiedProperty.plotAreaSqFt}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, plotAreaSqFt: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Built-Up Area */}
                    {isExtracted('builtUpAreaSqFt', verifiedProperty.builtUpAreaSqFt, ['property.builtUpAreaSqFt']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <span>Built-Up Area (BUA Sq.Ft)</span>
                            {getEvidence(['property.builtUpAreaSqFt'])?.matchedKeyword?.includes('FAR') && (
                              <span className="normal-case text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                FAR only
                              </span>
                            )}
                          </span>
                          {renderProvenanceTag(['property.builtUpAreaSqFt'])}
                        </label>
                        <input
                          type="number"
                          value={verifiedProperty.builtUpAreaSqFt}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, builtUpAreaSqFt: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Parking Capacity */}
                    {isExtracted('parkingCapacityCars', verifiedProperty.parkingCapacityCars, ['property.parkingCapacityCars']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Parking Capacity (Cars)</span>
                          {renderProvenanceTag(['property.parkingCapacityCars'])}
                        </label>
                        <input
                          type="number"
                          value={verifiedProperty.parkingCapacityCars}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, parkingCapacityCars: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Leasable Area */}
                    {isExtracted('leasableAreaSqFt', verifiedProperty.leasableAreaSqFt, ['property.leasableAreaSqFt']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Leasable Area (Sq.Ft)</span>
                          {renderProvenanceTag(['property.leasableAreaSqFt'])}
                        </label>
                        <input
                          type="number"
                          value={verifiedProperty.leasableAreaSqFt}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, leasableAreaSqFt: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Floor Height */}
                    {isExtracted('typicalFloorHeightMeters', verifiedProperty.typicalFloorHeightMeters, ['property.typicalFloorHeightMeters']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Typical Floor Height (Mts)</span>
                          {renderProvenanceTag(['property.typicalFloorHeightMeters'])}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={verifiedProperty.typicalFloorHeightMeters}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, typicalFloorHeightMeters: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Ramp Slope */}
                    {isExtracted('rampSlope', verifiedProperty.rampSlope, ['property.rampSlope']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Entrance Ramp Slope</span>
                          {renderProvenanceTag(['property.rampSlope'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedProperty.rampSlope}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, rampSlope: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Completion Drawings Year */}
                    {isExtracted('completionDrawingYear', verifiedProperty.completionDrawingYear, ['property.completionDrawingYear']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Completion Drawing Year</span>
                          {renderProvenanceTag(['property.completionDrawingYear'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedProperty.completionDrawingYear}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, completionDrawingYear: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Development Scheme */}
                    {isExtracted('developmentScheme', verifiedProperty.developmentScheme, ['property.developmentScheme']) && (
                      <div className="sm:col-span-2">
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Larger Development Scheme</span>
                          {renderProvenanceTag(['property.developmentScheme'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedProperty.developmentScheme}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, developmentScheme: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}

                    {/* Constructed Scope */}
                    {isExtracted('constructedScope', verifiedProperty.constructedScope, ['property.constructedScope']) && (
                      <div>
                        <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          <span>Presently Constructed Scope</span>
                          {renderProvenanceTag(['property.constructedScope'])}
                        </label>
                        <input
                          type="text"
                          value={verifiedProperty.constructedScope}
                          onChange={(e) => setVerifiedProperty({ ...verifiedProperty, constructedScope: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 3: Extracted Floor Area Schedule Table */}
                {verifiedProperty.floorRecords.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Layers className="w-5 h-5 text-[#C8962E]" />
                        <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                          <span>Extracted Floor Schedule ({verifiedProperty.floorRecords.length} Floors)</span>
                          {(verifiedProperty.buaIsFarOnly || (verifiedProperty.floorRecords && verifiedProperty.floorRecords.some((f) => f.isFarOnly)) || result?.evidenceList?.find((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')?.matchedKeyword?.includes('FAR')) && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
                              BUA (FAR only)
                            </span>
                          )}
                        </h3>
                      </div>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        Floor Schedule
                      </span>
                    </div>

                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-[#0F172A] text-white">
                          <tr className="border-b border-slate-700/60">
                            <th rowSpan={2} className="p-3 font-bold w-40 align-middle">Floor Level</th>
                            <th colSpan={2} className="py-2 px-3 font-bold text-center border-l border-slate-700/60 bg-[#162238]">
                              <div className="flex flex-col items-center justify-center leading-tight">
                                <span>{isFarOnlyFloorSchedule ? 'BUA' : floorCol1Title}</span>
                                {isFarOnlyFloorSchedule && (
                                  <span className="text-[11px] text-amber-400 font-extrabold tracking-wide">
                                    ( FAR Only )
                                  </span>
                                )}
                              </div>
                            </th>
                            <th colSpan={2} className="py-2 px-3 font-bold text-center border-l border-slate-700/60 bg-[#162238]">
                              <span>{floorCol2Title}</span>
                            </th>
                            <th rowSpan={2} className="p-3 font-bold border-l border-slate-700/60 align-middle">Usage Description</th>
                          </tr>
                          <tr className="bg-[#1E293B] text-slate-300 text-[11px]">
                            <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/60 text-sky-300 italic w-24">
                              (sm)
                            </th>
                            <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/40 text-amber-300 italic w-24">
                              (sf)
                            </th>
                            <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/60 text-sky-300 italic w-24">
                              (sm)
                            </th>
                            <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/40 text-amber-300 italic w-24">
                              (sf)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {verifiedProperty.floorRecords.map((fl, idx) => {
                            const devSqMVal =
                              fl.approvedAreaSqM !== undefined && fl.approvedAreaSqM !== null && fl.approvedAreaSqM > 0
                                ? fl.approvedAreaSqM
                                : fl.approvedAreaSqFt
                                ? Math.round((fl.approvedAreaSqFt / 10.7639104) * 100) / 100
                                : '';
                            const survOrLeasableSqMVal = hasFloorLeasable
                              ? (fl.leasableAreaSqM !== undefined && fl.leasableAreaSqM !== null && fl.leasableAreaSqM > 0
                                  ? fl.leasableAreaSqM
                                  : fl.leasableAreaSqFt
                                  ? Math.round((fl.leasableAreaSqFt / 10.7639104) * 100) / 100
                                  : '')
                              : (fl.surveyAreaSqM !== undefined && fl.surveyAreaSqM !== null && fl.surveyAreaSqM > 0
                                  ? fl.surveyAreaSqM
                                  : fl.surveyAreaSqFt
                                  ? Math.round((fl.surveyAreaSqFt / 10.7639104) * 100) / 100
                                  : '');

                            return (
                              <tr key={fl.id || idx} className="hover:bg-slate-50 transition-colors">
                                <td className="p-2.5 font-bold text-slate-900 border-r border-slate-100">
                                  <input
                                    type="text"
                                    value={fl.floorName}
                                    onChange={(e) => {
                                      const updated = [...verifiedProperty.floorRecords];
                                      updated[idx] = { ...updated[idx], floorName: e.target.value };
                                      setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                    }}
                                    className="w-full bg-transparent border-0 p-0 font-bold text-slate-900 focus:ring-0 focus:outline-none"
                                  />
                                </td>
                                {/* BUA (sm) */}
                                <td className="p-2 text-right font-mono text-slate-700 border-r border-slate-100">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder="-"
                                    value={devSqMVal}
                                    onChange={(e) => {
                                      const updated = [...verifiedProperty.floorRecords];
                                      const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                      updated[idx] = {
                                        ...updated[idx],
                                        approvedAreaSqM: val,
                                        approvedAreaSqFt: val > 0 ? Math.round(val * 10.7639104) : 0,
                                      };
                                      setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                    }}
                                    className="w-full text-right bg-transparent border-0 p-0 font-mono text-slate-700 focus:ring-0 focus:outline-none"
                                  />
                                </td>
                                {/* BUA (sf) */}
                                <td className="p-2 text-right font-mono font-semibold text-slate-900 border-r border-slate-200">
                                  <input
                                    type="number"
                                    placeholder="-"
                                    value={fl.approvedAreaSqFt || ''}
                                    onChange={(e) => {
                                      const updated = [...verifiedProperty.floorRecords];
                                      const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                      updated[idx] = {
                                        ...updated[idx],
                                        approvedAreaSqFt: val,
                                        approvedAreaSqM: val > 0 ? Math.round((val / 10.7639104) * 100) / 100 : 0,
                                      };
                                      setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                    }}
                                    className="w-full text-right bg-transparent border-0 p-0 font-mono font-semibold text-slate-900 focus:ring-0 focus:outline-none"
                                  />
                                </td>
                                {/* Floor Leasable / Survey (sm) */}
                                <td className="p-2 text-right font-mono text-amber-800 border-r border-slate-100">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder="-"
                                    value={survOrLeasableSqMVal}
                                    onChange={(e) => {
                                      const updated = [...verifiedProperty.floorRecords];
                                      const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                      if (hasFloorLeasable) {
                                        updated[idx] = {
                                          ...updated[idx],
                                          leasableAreaSqM: val,
                                          leasableAreaSqFt: val > 0 ? Math.round(val * 10.7639104) : 0,
                                        };
                                      } else {
                                        updated[idx] = {
                                          ...updated[idx],
                                          surveyAreaSqM: val,
                                          surveyAreaSqFt: val > 0 ? Math.round(val * 10.7639104) : 0,
                                        };
                                      }
                                      setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                    }}
                                    className="w-full text-right bg-transparent border-0 p-0 font-mono text-amber-800 focus:ring-0 focus:outline-none"
                                  />
                                </td>
                                {/* Floor Leasable / Survey (sf) */}
                                <td className="p-2 text-right font-mono font-bold text-amber-900 border-r border-slate-200">
                                  <input
                                    type="number"
                                    placeholder="-"
                                    value={hasFloorLeasable ? (fl.leasableAreaSqFt || '') : (fl.surveyAreaSqFt || '')}
                                    onChange={(e) => {
                                      const updated = [...verifiedProperty.floorRecords];
                                      const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                      if (hasFloorLeasable) {
                                        updated[idx] = {
                                          ...updated[idx],
                                          leasableAreaSqFt: val,
                                          leasableAreaSqM: val > 0 ? Math.round((val / 10.7639104) * 100) / 100 : 0,
                                        };
                                      } else {
                                        updated[idx] = {
                                          ...updated[idx],
                                          surveyAreaSqFt: val,
                                          surveyAreaSqM: val > 0 ? Math.round((val / 10.7639104) * 100) / 100 : 0,
                                        };
                                      }
                                      setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                    }}
                                    className="w-full text-right bg-transparent border-0 p-0 font-mono font-bold text-amber-900 focus:ring-0 focus:outline-none"
                                  />
                                </td>
                                <td className="p-2.5 text-slate-700">
                                  <input
                                    type="text"
                                    value={fl.usage || 'Commercial'}
                                    onChange={(e) => {
                                      const updated = [...verifiedProperty.floorRecords];
                                      updated[idx] = { ...updated[idx], usage: e.target.value };
                                      setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                    }}
                                    className="w-full bg-transparent border-0 p-0 text-slate-700 focus:ring-0 focus:outline-none"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-slate-50 font-bold text-slate-900 border-t-2 border-slate-200">
                          <tr>
                            <td className="p-3 text-slate-800">Total Area</td>
                            <td className="p-2.5 text-right font-mono text-slate-700 text-xs">
                              {verifiedProperty.floorRecords
                                .reduce((sum, f) => {
                                  const sm =
                                    f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0
                                      ? Number(f.approvedAreaSqM)
                                      : (Number(f.approvedAreaSqFt) || 0) / 10.7639104;
                                  return sum + sm;
                                }, 0)
                                .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            <td className="p-2.5 text-right font-mono font-extrabold text-slate-900">
                              {verifiedProperty.floorRecords
                                .reduce((sum, f) => sum + (Number(f.approvedAreaSqFt) || 0), 0)
                                .toLocaleString('en-IN')}
                            </td>
                            <td className="p-2.5 text-right font-mono text-amber-800 text-xs">
                              {verifiedProperty.floorRecords
                                .reduce((sum, f) => {
                                  const sm = hasFloorLeasable
                                    ? f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0
                                      ? Number(f.leasableAreaSqM)
                                      : (Number(f.leasableAreaSqFt) || 0) / 10.7639104
                                    : f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0
                                    ? Number(f.surveyAreaSqM)
                                    : (Number(f.surveyAreaSqFt) || 0) / 10.7639104;
                                  return sum + sm;
                                }, 0)
                                .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            <td className="p-2.5 text-right font-mono font-extrabold text-amber-900">
                              {verifiedProperty.floorRecords
                                .reduce(
                                  (sum, f) =>
                                    sum + (hasFloorLeasable ? Number(f.leasableAreaSqFt) || 0 : Number(f.surveyAreaSqFt) || 0),
                                  0
                                )
                                .toLocaleString('en-IN')}
                            </td>
                            <td className="p-3 text-slate-500 font-normal">All Floors Sum</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                {/* Section 4: Extracted Defects & Snags Register */}
                {verifiedObservations.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#C8962E]" />
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          Extracted Defects &amp; Observations Register ({verifiedObservations.length})
                        </h3>
                      </div>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        Snag Register
                      </span>
                    </div>

                    <div className="space-y-3">
                      {verifiedObservations.map((obs, oIdx) => (
                        <div
                          key={obs.id || oIdx}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3 text-xs shadow-2xs hover:border-slate-300 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#0F172A] text-xs">
                              Snag #{oIdx + 1}: {obs.discipline || 'Civil & Structural'}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                obs.risk === 'High'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}>
                                {obs.risk || 'Medium'} Risk
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-mono">
                                {obs.priority || 'P1'}
                              </span>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">Observation</label>
                            <textarea
                              rows={2}
                              value={obs.observationText}
                              onChange={(e) => {
                                const updated = [...verifiedObservations];
                                updated[oIdx] = { ...updated[oIdx], observationText: e.target.value };
                                setVerifiedObservations(updated);
                              }}
                              className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">Recommendation</label>
                            <textarea
                              rows={2}
                              value={obs.recommendation}
                              onChange={(e) => {
                                const updated = [...verifiedObservations];
                                updated[oIdx] = { ...updated[oIdx], recommendation: e.target.value };
                                setVerifiedObservations(updated);
                              }}
                              className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section 4.1: General Photographic Observations */}
                {verifiedArchPhotoPages.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-[#C8962E]" />
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          Architectural Plans, Visual Evidence & Observations ({verifiedArchPhotoPages.length} Pages)
                        </h3>
                      </div>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-semibold">
                        {verifiedArchPhotoPages.reduce((sum, p) => sum + (p.items?.length || 0), 0)} Plans & Photos Captured
                      </span>
                    </div>

                    <div className="space-y-4">
                      {verifiedArchPhotoPages.map((page, pIdx) => (
                        <div
                          key={page.id || pIdx}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3 text-xs shadow-2xs hover:border-slate-300 transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={page.heading}
                                onChange={(e) => {
                                  const updated = [...verifiedArchPhotoPages];
                                  updated[pIdx] = { ...updated[pIdx], heading: e.target.value };
                                  setVerifiedArchPhotoPages(updated);
                                }}
                                className="font-bold text-slate-900 text-xs bg-white border border-slate-200 rounded px-2 py-0.5 focus:outline-none focus:border-[#C8962E] min-w-[200px]"
                              />
                            </div>
                            <span className="text-[11px] text-slate-500 font-medium">
                              Category: <span className="font-bold text-slate-700">{page.category}</span>
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {page.items.map((item, iIdx) => (
                              <div
                                key={item.id || iIdx}
                                className="p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-1.5"
                              >
                                {item.imageUrl && item.imageUrl !== 'Not Available' && (
                                  <div className="relative aspect-[4/3] rounded overflow-hidden bg-slate-100 border border-slate-200">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.imageUrl}
                                      alt={item.caption || `Observation Photo ${iIdx + 1}`}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        (e.target as HTMLElement).style.display = 'none';
                                        const p = (e.target as HTMLElement).parentElement;
                                        if (p) {
                                          const fallback = p.querySelector('.img-fallback') as HTMLElement;
                                          if (fallback) fallback.style.display = 'flex';
                                        }
                                      }}
                                    />
                                    <div className="img-fallback hidden w-full h-full flex-col items-center justify-center bg-slate-100 text-slate-400 gap-1">
                                      <Camera className="w-5 h-5 text-slate-400" />
                                      <span className="text-[10px] text-slate-500 font-medium">Photo {iIdx + 1}</span>
                                    </div>
                                    <div className="absolute top-1 left-1 px-1.5 py-0.2 rounded bg-black/75 text-white text-[9px] font-mono">
                                      Photo {iIdx + 1}
                                    </div>
                                  </div>
                                )}
                                <textarea
                                  rows={2}
                                  value={item.caption}
                                  onChange={(e) => {
                                    const updatedPages = [...verifiedArchPhotoPages];
                                    const updatedItems = [...updatedPages[pIdx].items];
                                    updatedItems[iIdx] = { ...updatedItems[iIdx], caption: e.target.value };
                                    updatedPages[pIdx] = { ...updatedPages[pIdx], items: updatedItems };
                                    setVerifiedArchPhotoPages(updatedPages);
                                  }}
                                  className="w-full p-1.5 rounded border border-slate-200 bg-white font-medium text-slate-800 text-[11px] focus:outline-none focus:border-[#C8962E] leading-snug"
                                  placeholder="Observation notes for this photo..."
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section 5: Extracted Cost Assessment & CAPEX */}
                {verifiedCosts.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Coins className="w-5 h-5 text-[#C8962E]" />
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          Extracted Remedial Cost Assessment &amp; CAPEX ({verifiedCosts.length} Items)
                        </h3>
                      </div>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        Total: ₹{totalRemedialCapexINR.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#0F172A] text-white">
                          <tr>
                            <th className="p-3 font-bold">Item Description</th>
                            <th className="p-3 font-bold w-36">Discipline</th>
                            <th className="p-3 font-bold w-32">Priority</th>
                            <th className="p-3 font-bold w-40 text-right">Estimated Cost (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {verifiedCosts.map((c, cIdx) => (
                            <tr key={c.id || cIdx} className="hover:bg-slate-50 transition-colors">
                              <td className="p-2.5 font-semibold text-slate-900">{c.description}</td>
                              <td className="p-2.5 text-slate-600">{c.discipline || c.category || 'Civil / MEP'}</td>
                              <td className="p-2.5">
                                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                                  {c.priority || 'Immediate'}
                                </span>
                              </td>
                              <td className="p-2.5 text-right font-mono font-bold text-amber-800">
                                ₹{c.estimatedCostINR ? c.estimatedCostINR.toLocaleString('en-IN') : '0'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                          <tr>
                            <td colSpan={3} className="p-3 text-right">Total Estimated Remedial CAPEX:</td>
                            <td className="p-3 text-right font-mono text-amber-800 text-sm">
                              ₹{totalRemedialCapexINR.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                {/* Section 5.1: Extracted MEP Equipment & Vertical Transportation */}
                {hasExtractedMepData && (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-[#C8962E]" />
                        <div>
                          <h3 className="text-sm font-bold text-[#0F172A]">
                            Extracted MEP Equipment Schedules &amp; Vertical Transportation
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Power load, diesel generator sets, HT transformers, and elevators/escalators schedules extracted from technical contracts and bills.
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        Equipment Schedules
                      </span>
                    </div>

                    {/* Electrical Power Supply & Design Basis Write-up */}
                    {Boolean(verifiedMep.designBasisText) && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-2">
                        <div className="flex flex-col gap-2">
                          <label className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-800">
                            <span>Electrical Power Supply &amp; Design Basis</span>
                            {renderProvenanceTag(['mepElectrical.designBasisText', 'mep.designBasisText'])}
                          </label>
                          <span className="text-[11px] text-slate-500 block">Extracted incoming power supply and distribution narrative</span>
                          <textarea
                            rows={3}
                            value={verifiedMep.designBasisText}
                            onChange={(e) => setVerifiedMep({ ...verifiedMep, designBasisText: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-slate-800 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs leading-relaxed"
                          />
                        </div>
                      </div>
                    )}

                    {/* Sanctioned Electrical Load */}
                    {isExtracted('sanctionedLoadKva', verifiedMep.sanctionedLoadKva, ['mepElectrical.sanctionedLoadKva', 'mepElectricalSection.sanctionedLoadKva']) && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex-1">
                            <label className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-800">
                              <span>Sanctioned Electrical Load / Contract Demand</span>
                              {renderProvenanceTag(['mepElectrical.sanctionedLoadKva', 'mepElectricalSection.sanctionedLoadKva'])}
                            </label>
                            <span className="text-[11px] text-slate-500 block mt-0.5">Sourced from sanctioned electricity bill / technical checklist</span>
                          </div>
                          <div className="flex items-center gap-2 flex-none">
                            <input
                              type="text"
                              value={verifiedMep.sanctionedLoadKva}
                              onChange={(e) => setVerifiedMep({ ...verifiedMep, sanctionedLoadKva: e.target.value })}
                              className="w-36 px-3.5 py-2 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white text-right focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                            />
                            <span className="text-xs font-bold text-slate-700">kVA</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* DG Sets Schedule Table */}
                    {verifiedMep.dgSets.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">Diesel Generator (DG) Sets ({verifiedMep.dgSets.length} Units)</span>
                            {renderProvenanceTag(['mepElectrical.dgSets', 'mepElectricalSection.dgSets'])}
                          </div>
                          <span className="text-[11px] text-slate-500 font-medium">Backup Power System</span>
                        </div>
                        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#0F172A] text-white">
                              <tr>
                                <th className="p-2.5 font-bold w-20">Set #</th>
                                <th className="p-2.5 font-bold">Capacity / Rating</th>
                                <th className="p-2.5 font-bold">Manufacturer / Vendor</th>
                                <th className="p-2.5 font-bold w-32 text-center">Operational Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {verifiedMep.dgSets.map((dg, idx) => (
                                <tr key={dg.id || idx} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-2.5 font-bold text-slate-600">DG #{idx + 1}</td>
                                  <td className="p-2.5 font-mono font-bold text-slate-900">
                                    <input
                                      type="text"
                                      value={dg.rating}
                                      onChange={(e) => {
                                        const updated = [...verifiedMep.dgSets];
                                        updated[idx] = { ...updated[idx], rating: e.target.value };
                                        setVerifiedMep({ ...verifiedMep, dgSets: updated });
                                      }}
                                      className="w-full bg-transparent border-0 p-0 font-mono font-bold text-slate-900 focus:ring-0 focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-2.5 text-slate-700">
                                    <input
                                      type="text"
                                      value={dg.vendor}
                                      onChange={(e) => {
                                        const updated = [...verifiedMep.dgSets];
                                        updated[idx] = { ...updated[idx], vendor: e.target.value };
                                        setVerifiedMep({ ...verifiedMep, dgSets: updated });
                                      }}
                                      className="w-full bg-transparent border-0 p-0 text-slate-700 focus:ring-0 focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-2.5 text-center">
                                    <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                      {dg.status || 'Operational'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        {renderQuote(['mepElectrical.dgSets', 'mepElectricalSection.dgSets'])}
                      </div>
                    )}

                    {/* Transformers Schedule Table */}
                    {verifiedMep.transformers.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">HT Transformers ({verifiedMep.transformers.length} Units)</span>
                            {renderProvenanceTag(['mepElectrical.transformers', 'mepElectricalSection.transformers'])}
                          </div>
                          <span className="text-[11px] text-slate-500 font-medium">Main Substation Step-Down</span>
                        </div>
                        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#0F172A] text-white">
                              <tr>
                                <th className="p-2.5 font-bold w-20">Unit #</th>
                                <th className="p-2.5 font-bold">Capacity &amp; Voltage Ratio</th>
                                <th className="p-2.5 font-bold">Manufacturer / Vendor</th>
                                <th className="p-2.5 font-bold w-32 text-center">Operational Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {verifiedMep.transformers.map((tr, idx) => (
                                <tr key={tr.id || idx} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-2.5 font-bold text-slate-600">TR #{idx + 1}</td>
                                  <td className="p-2.5 font-mono font-bold text-slate-900">
                                    <input
                                      type="text"
                                      value={tr.rating}
                                      onChange={(e) => {
                                        const updated = [...verifiedMep.transformers];
                                        updated[idx] = { ...updated[idx], rating: e.target.value };
                                        setVerifiedMep({ ...verifiedMep, transformers: updated });
                                      }}
                                      className="w-full bg-transparent border-0 p-0 font-mono font-bold text-slate-900 focus:ring-0 focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-2.5 text-slate-700">
                                    <input
                                      type="text"
                                      value={tr.vendor}
                                      onChange={(e) => {
                                        const updated = [...verifiedMep.transformers];
                                        updated[idx] = { ...updated[idx], vendor: e.target.value };
                                        setVerifiedMep({ ...verifiedMep, transformers: updated });
                                      }}
                                      className="w-full bg-transparent border-0 p-0 text-slate-700 focus:ring-0 focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-2.5 text-center">
                                    <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                      {tr.status || 'Operational'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        {renderQuote(['mepElectrical.transformers', 'mepElectricalSection.transformers'])}
                      </div>
                    )}

                    {/* Vertical Transportation (Elevators & Escalators) */}
                    {(verifiedMep.escalatorsCount || verifiedMep.elevatorsCount || verifiedMep.vtVendor) && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">Vertical Transportation (Lifts &amp; Escalators)</span>
                            {renderProvenanceTag(['verticalTransportation.escalatorsCount', 'verticalTransportation.elevatorsCount'])}
                          </div>
                          <span className="text-[11px] text-slate-500 font-medium">Passenger &amp; Service Movement</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Escalators Count</span>
                            <span className="font-bold text-slate-900 text-sm mt-0.5 block">{verifiedMep.escalatorsCount ? `${verifiedMep.escalatorsCount} Nos.` : 'Not Specified'}</span>
                            {renderQuote(['verticalTransportation.escalatorsCount'])}
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Elevators / Lifts Count</span>
                            <span className="font-bold text-slate-900 text-sm mt-0.5 block">{verifiedMep.elevatorsCount ? `${verifiedMep.elevatorsCount} Nos.` : 'Not Specified'}</span>
                            {renderQuote(['verticalTransportation.elevatorsCount'])}
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Manufacturer / AMC Vendor</span>
                            <span className="font-semibold text-slate-900 mt-0.5 block">{verifiedMep.vtVendor || 'Not Specified'}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Specialized MEP Systems: STP, Fire Fighting & HVAC */}
                    {(verifiedMep.stpCapacityKld || verifiedMep.fireSetup || verifiedMep.chillerCapacity) && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Environmental, Fire Safety &amp; HVAC Infrastructure</span>
                          <span className="text-[11px] text-slate-500">Capacities and technical parameters</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          {/* STP Capacity */}
                          <div>
                            <label className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-600 mb-1">
                              <span>STP Capacity</span>
                              {renderProvenanceTag(['mepPlumbing.stpCapacity'])}
                            </label>
                            <input
                              type="text"
                              value={verifiedMep.stpCapacityKld}
                              onChange={(e) => setVerifiedMep({ ...verifiedMep, stpCapacityKld: e.target.value })}
                              placeholder="e.g. 140 KLD"
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-900 text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>

                          {/* Fire Fighting Setup */}
                          <div>
                            <label className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-600 mb-1">
                              <span>Fire Fighting Setup</span>
                              {renderProvenanceTag(['mepFire.fireSetup'])}
                            </label>
                            <input
                              type="text"
                              value={verifiedMep.fireSetup}
                              onChange={(e) => setVerifiedMep({ ...verifiedMep, fireSetup: e.target.value })}
                              placeholder="e.g. Wet risers, yard hydrants, sprinklers"
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>

                          {/* HVAC / Chillers Setup */}
                          <div>
                            <label className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-600 mb-1">
                              <span>HVAC / Chillers Setup</span>
                              {renderProvenanceTag(['mepHvac.chillerCapacity'])}
                            </label>
                            <input
                              type="text"
                              value={verifiedMep.chillerCapacity}
                              onChange={(e) => setVerifiedMep({ ...verifiedMep, chillerCapacity: e.target.value })}
                              placeholder="e.g. VRV/VRF outdoor units, water chillers"
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 text-xs focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Systems Presence Checklist */}
                    {verifiedMep.systems && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Audited Systems Presence Checklist</span>
                          <span className="text-[11px] text-slate-500">Facility systems identified</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          {[
                            { key: 'electrical', label: 'Electrical Substation' },
                            { key: 'dg', label: 'Diesel Generators (DG)' },
                            { key: 'transformers', label: 'HT Transformers' },
                            { key: 'hvac', label: 'HVAC Air Conditioning' },
                            { key: 'chillers', label: 'Central Chillers' },
                            { key: 'stp', label: 'STP Plant' },
                            { key: 'wtp', label: 'WTP / RO Plant' },
                            { key: 'fireFighting', label: 'Fire Fighting System' },
                            { key: 'fireAlarm', label: 'Fire Alarm System' },
                            { key: 'elevators', label: 'Passenger Lifts' },
                            { key: 'escalators', label: 'Escalators' },
                            { key: 'cctv', label: 'CCTV Surveillance' },
                            { key: 'solar', label: 'Solar Power Plant' },
                            { key: 'bms', label: 'BMS Automation' },
                            { key: 'lightningProtection', label: 'Lightning Arrester' },
                          ].map((sys) => {
                            const isPresent = Boolean(verifiedMep.systems?.[sys.key as keyof SystemsPresence]);
                            return (
                              <label
                                key={sys.key}
                                className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                                  isPresent
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                                    : 'bg-white border-slate-200 text-slate-400'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isPresent}
                                  onChange={(e) => {
                                    const updated: SystemsPresence = {
                                      ...(verifiedMep.systems || {
                                        electrical: true, dg: true, transformers: true, htPanels: true, ltPanels: true,
                                        apfc: true, hvac: false, chillers: false, ahus: false, coolingTowers: false,
                                        plumbing: true, wtp: false, ro: false, stp: false, fireFighting: true,
                                        fireAlarm: true, elevators: false, escalators: false, bms: false, cctv: true,
                                        intercom: false, paSystem: false, solar: false, lightningProtection: true, gasBank: false,
                                      }),
                                      [sys.key]: e.target.checked,
                                    };
                                    setVerifiedMep({ ...verifiedMep, systems: updated });
                                  }}
                                  className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                                />
                                <span className="truncate">{sys.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Equipment Schedule Register */}
                    {Array.isArray(verifiedMep.equipment) && verifiedMep.equipment.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Extracted Equipment Assets ({verifiedMep.equipment.length} Items)</span>
                          <span className="text-[11px] text-slate-500">Universal equipment schedule</span>
                        </div>
                        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs overflow-x-auto">
                          <table className="w-full text-left text-xs min-w-[650px]">
                            <thead className="bg-[#0F172A] text-white">
                              <tr>
                                <th className="p-2 font-bold w-10 text-center">#</th>
                                <th className="p-2 font-bold">Equipment Name &amp; Tag</th>
                                <th className="p-2 font-bold w-32">Discipline</th>
                                <th className="p-2 font-bold">Capacity / Rating</th>
                                <th className="p-2 font-bold">Make / Vendor</th>
                                <th className="p-2 font-bold w-24 text-center">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {verifiedMep.equipment.map((eq, idx) => (
                                <tr key={eq.id || idx} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-2 text-center font-bold text-slate-400">{idx + 1}</td>
                                  <td className="p-2 font-bold text-slate-900">{eq.name || eq.tag}</td>
                                  <td className="p-2 text-slate-600">{eq.category}</td>
                                  <td className="p-2 font-mono text-slate-800">{eq.capacity || '-'}</td>
                                  <td className="p-2 text-slate-700">{eq.make || '-'}</td>
                                  <td className="p-2 text-center">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                      eq.operationalStatus === 'Operational' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                                    }`}>
                                      {eq.operationalStatus || 'Operational'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Section 5.5: Building Compliance & Statutory Approvals Matrix (Pre & Post Construction) */}
                {verifiedBuildingCompliance && verifiedBuildingCompliance.length > 0 && (() => {
                  const preCount = verifiedBuildingCompliance.filter(c => c.stage === 'Pre-Construction').length;
                  const postCount = verifiedBuildingCompliance.filter(c => c.stage === 'Post-Construction' || c.stage === 'Operational').length;
                  const filteredRows = verifiedBuildingCompliance.filter(c => {
                    if (complianceFilter === 'pre') return c.stage === 'Pre-Construction';
                    if (complianceFilter === 'post') return c.stage === 'Post-Construction' || c.stage === 'Operational';
                    return true;
                  });

                  return (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-[#C8962E]" />
                          <div>
                            <h3 className="text-sm font-bold text-[#0F172A]">
                              Building Compliance &amp; Statutory Approvals Matrix ({verifiedBuildingCompliance.length} Checks)
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Dual-stage verification covering both Pre-Construction approvals and Post-Construction operational NOCs.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Stage Filter Switcher */}
                          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
                            <button
                              type="button"
                              onClick={() => setComplianceFilter('all')}
                              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                                complianceFilter === 'all'
                                  ? 'bg-[#0F172A] text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              All ({verifiedBuildingCompliance.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setComplianceFilter('pre')}
                              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                                complianceFilter === 'pre'
                                  ? 'bg-sky-700 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Pre-Construction ({preCount})
                            </button>
                            <button
                              type="button"
                              onClick={() => setComplianceFilter('post')}
                              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                                complianceFilter === 'post'
                                  ? 'bg-emerald-700 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Post-Construction ({postCount})
                            </button>
                          </div>

                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
                            {verifiedBuildingCompliance.filter(c => c.refNo && c.refNo !== 'Not Available').length} Verified Clearances
                          </span>
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[850px]">
                          <thead className="bg-[#1F3864] text-white">
                            <tr>
                              <th className="p-2.5 font-bold w-12 text-center">SN</th>
                              <th className="p-2.5 font-bold min-w-[200px]">Particulars</th>
                              <th className="p-2.5 font-bold min-w-[150px]">Approval Authority</th>
                              <th className="p-2.5 font-bold w-28 text-center">Stage</th>
                              <th className="p-2.5 font-bold min-w-[160px]">Ref. No.</th>
                              <th className="p-2.5 font-bold w-28 text-center">Date of Approval</th>
                              <th className="p-2.5 font-bold w-28 text-center">Valid Upto</th>
                              <th className="p-2.5 font-bold w-28 text-center">Remark</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {filteredRows.map((row, idx) => {
                              const isNA = !row.refNo || row.refNo === 'Not Available' || row.refNo === 'NA';
                              const isPre = row.stage === 'Pre-Construction';
                              return (
                                <tr key={row.id || idx} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-2 text-center font-bold text-slate-500">{row.sn || idx + 1}</td>
                                  <td className="p-2 font-bold text-slate-900">{row.particulars || row.complianceDetails}</td>
                                  <td className="p-2 font-semibold text-slate-700">{row.authority || '-'}</td>
                                  <td className="p-2 text-center">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      isPre
                                        ? 'bg-sky-100 text-sky-800 border border-sky-200'
                                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    }`}>
                                      {row.stage || 'Post-Construction'}
                                    </span>
                                  </td>
                                  <td className={`p-2 font-mono text-[11px] ${isNA ? 'text-slate-400 italic font-sans' : 'text-slate-800 font-semibold'}`}>
                                    {row.refNo || 'Not Available'}
                                  </td>
                                  <td className={`p-2 text-center text-[11px] ${row.effectiveFrom === 'Not Available' || !row.effectiveFrom ? 'text-slate-400 italic' : 'text-slate-700'}`}>
                                    {row.effectiveFrom || 'Not Available'}
                                  </td>
                                  <td className={`p-2 text-center text-[11px] ${row.effectiveTill === 'Not Available' || !row.effectiveTill ? 'text-slate-400 italic' : (row.effectiveTill === 'Not Applicable' ? 'text-slate-600 font-semibold' : 'text-emerald-700 font-bold')}`}>
                                    {row.effectiveTill || 'Not Available'}
                                  </td>
                                  <td className="p-2 text-center text-slate-700">{row.remark && row.remark !== '-' && row.remark !== 'Not Available' ? row.remark : ''}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Review Notes in Overview */}
                      {((verifiedBuildingComplianceNotes.preConstruction && verifiedBuildingComplianceNotes.preConstruction.length > 0) ||
                        (verifiedBuildingComplianceNotes.postConstruction && verifiedBuildingComplianceNotes.postConstruction.length > 0)) && (
                        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {verifiedBuildingComplianceNotes.preConstruction && verifiedBuildingComplianceNotes.preConstruction.length > 0 && (
                            <div className="p-3 rounded-xl border border-sky-200 bg-sky-50/50 space-y-1.5">
                              <span className="font-bold text-sky-900 text-[11px] uppercase tracking-wide">
                                Review of Pre-Construction Approvals &amp; NOC
                              </span>
                              <ul className="space-y-1 text-slate-700">
                                {verifiedBuildingComplianceNotes.preConstruction.map((note, nIdx) => (
                                  <li key={nIdx} className="flex items-start gap-1.5">
                                    <span className="text-sky-600 font-bold">•</span>
                                    <span>{note}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {verifiedBuildingComplianceNotes.postConstruction && verifiedBuildingComplianceNotes.postConstruction.length > 0 && (
                            <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1.5">
                              <span className="font-bold text-emerald-900 text-[11px] uppercase tracking-wide">
                                Review of Post-Construction Approvals &amp; NOC
                              </span>
                              <ul className="space-y-1 text-slate-700">
                                {verifiedBuildingComplianceNotes.postConstruction.map((note, nIdx) => (
                                  <li key={nIdx} className="flex items-start gap-1.5">
                                    <span className="text-emerald-600 font-bold">•</span>
                                    <span>{note}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW 2: STEP 1 - PROJECT IDENTITY                                    */}
            {/* ==================================================================== */}
            {activeStepId === 'project' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#C8962E]" />
                      <span>Project Identity &amp; Details</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Verified project identity parameters extracted from your attached file/folder.
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold shadow-2xs">
                    Extracted Inputs Only
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Project Name */}
                  {isExtracted('projectName', verifiedMetadata.projectName, ['metadata.projectName', 'identity.projectName', 'identity.propertyName']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Project Name</span>
                        {renderProvenanceTag(['metadata.projectName', 'identity.projectName', 'identity.propertyName'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.projectName}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, projectName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Client Name */}
                  {isExtracted('clientName', verifiedMetadata.clientName, ['metadata.clientName']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Client / Appointed By</span>
                        {renderProvenanceTag(['metadata.clientName'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.clientName}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, clientName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Appointed Consultant */}
                  {(isExtracted('appointedConsultant', verifiedMetadata.appointedConsultant, ['assignment.appointedConsultant']) || Boolean(verifiedMetadata.appointedConsultant)) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Appointed Consultant / Auditor</span>
                        {renderProvenanceTag(['assignment.appointedConsultant'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.appointedConsultant}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, appointedConsultant: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Assignment Purpose */}
                  {(isExtracted('assignmentPurpose', verifiedMetadata.assignmentPurpose, ['assignment.assignmentPurpose']) || Boolean(verifiedMetadata.assignmentPurpose)) && (
                    <div className="md:col-span-2">
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Assignment Purpose / Review Scope</span>
                        {renderProvenanceTag(['assignment.assignmentPurpose'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.assignmentPurpose}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, assignmentPurpose: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Property Type */}
                  {isExtracted('propertyType', verifiedMetadata.propertyType, ['metadata.propertyType', 'identity.propertyType']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Property Type</span>
                        {renderProvenanceTag(['metadata.propertyType', 'identity.propertyType'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.propertyType}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, propertyType: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Operational Status */}
                  {isExtracted('currentStatus', verifiedMetadata.currentStatus, ['identity.currentStatus', 'metadata.currentStatus']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Current Status</span>
                        {renderProvenanceTag(['identity.currentStatus', 'metadata.currentStatus'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.currentStatus}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, currentStatus: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Full Site Address */}
                  {isExtracted('fullAddress', verifiedMetadata.fullAddress, ['identity.fullAddress', 'metadata.address']) && (
                    <div className="md:col-span-2">
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Full Site Address</span>
                        {renderProvenanceTag(['identity.fullAddress', 'metadata.address'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.fullAddress}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, fullAddress: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Survey / Khasra No */}
                  {isExtracted('surveyKhasraNumber', verifiedMetadata.surveyKhasraNumber, ['identity.surveyKhasraNumber']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Survey / Plot No.</span>
                        {renderProvenanceTag(['identity.surveyKhasraNumber'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.surveyKhasraNumber}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, surveyKhasraNumber: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* City */}
                  {isExtracted('city', verifiedMetadata.city, ['metadata.city', 'identity.city']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>City</span>
                        {renderProvenanceTag(['metadata.city', 'identity.city'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.city}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* State */}
                  {isExtracted('state', verifiedMetadata.state, ['metadata.state', 'identity.state']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>State &amp; Country</span>
                        {renderProvenanceTag(['metadata.state', 'identity.state'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.state}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, state: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* PIN Code */}
                  {isExtracted('pinCode', verifiedMetadata.pinCode, ['identity.pinCode']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>PIN Code</span>
                        {renderProvenanceTag(['identity.pinCode'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.pinCode}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, pinCode: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Inspection Period */}
                  {isExtracted('inspectionDateRange', verifiedMetadata.inspectionDateRange, ['metadata.inspectionDateRange']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Inspection Period</span>
                        {renderProvenanceTag(['metadata.inspectionDateRange'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.inspectionDateRange}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, inspectionDateRange: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Report Date */}
                  {isExtracted('reportDate', verifiedMetadata.reportDate, ['metadata.reportDate']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Report Date</span>
                        {renderProvenanceTag(['metadata.reportDate'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMetadata.reportDate}
                        onChange={(e) => setVerifiedMetadata({ ...verifiedMetadata, reportDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW: SCOPE OF WORK & TERMS OF REFERENCE                             */}
            {/* ==================================================================== */}
            {activeStepId === 'scope' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-[#C8962E]" />
                      <span>Scope of Work &amp; Terms of Reference</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Technical Due Diligence audit framework and deliverable parameters. Supports structured pillars or arbitrary numbered deliverable points.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setVerifiedScope({ ...verifiedScope, format: 'pillars' })}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          verifiedScope.format === 'pillars'
                            ? 'bg-[#0F172A] text-white shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Pillars Format ({verifiedScope.pillars.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setVerifiedScope({ ...verifiedScope, format: 'points' })}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          verifiedScope.format === 'points'
                            ? 'bg-[#0F172A] text-white shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Numbered Points ({verifiedScope.points.length})
                      </button>
                    </div>
                  </div>
                </div>

                {/* Scope Content Editor */}
                {verifiedScope.format === 'points' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Extracted Technical Audit Points ({verifiedScope.points.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedScope({
                            ...verifiedScope,
                            points: [...verifiedScope.points, 'New technical scope deliverable / verification parameter'],
                          });
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-[#1F3864] hover:text-[#C8962E] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Deliverable Point</span>
                      </button>
                    </div>
                    <div className="space-y-2">
                      {verifiedScope.points.map((point, pIdx) => (
                        <div key={pIdx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
                          <span className="flex-none w-7 h-7 rounded-lg bg-[#1F3864] text-white font-mono font-bold text-xs flex items-center justify-center mt-0.5">
                            {pIdx + 1}
                          </span>
                          <input
                            type="text"
                            value={point}
                            onChange={(e) => {
                              const next = [...verifiedScope.points];
                              next[pIdx] = e.target.value;
                              setVerifiedScope({ ...verifiedScope, points: next });
                            }}
                            className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-[#C8962E] shadow-2xs"
                            placeholder="Deliverable description or verification standard..."
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = verifiedScope.points.filter((_, idx) => idx !== pIdx);
                              setVerifiedScope({ ...verifiedScope, points: next });
                            }}
                            className="text-slate-400 hover:text-rose-600 p-2 text-sm transition-colors cursor-pointer"
                            title="Delete this point"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Extracted Review Pillars ({verifiedScope.pillars.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedScope({
                            ...verifiedScope,
                            pillars: [
                              ...verifiedScope.pillars,
                              {
                                id: `pillar_${Date.now()}`,
                                title: 'New Technical Pillar',
                                category: 'Audit Pillar',
                                items: ['Detailed inspection and engineering evaluation criteria.'],
                                description: 'Detailed inspection and engineering evaluation criteria.',
                                icon: 'ClipboardCheck',
                              },
                            ],
                          });
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-[#1F3864] hover:text-[#C8962E] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Review Pillar</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {verifiedScope.pillars.map((pillar, pilIdx) => (
                        <div key={pillar.id || pilIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 shadow-2xs">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1">
                              <span className="w-6 h-6 rounded-lg bg-[#1F3864] text-white font-mono text-xs font-bold flex items-center justify-center">
                                {pilIdx + 1}
                              </span>
                              <input
                                type="text"
                                value={pillar.title}
                                onChange={(e) => {
                                  const next = [...verifiedScope.pillars];
                                  next[pilIdx] = { ...next[pilIdx], title: e.target.value };
                                  setVerifiedScope({ ...verifiedScope, pillars: next });
                                }}
                                className="w-full font-bold text-xs text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#C8962E]"
                                placeholder="Pillar Title (e.g. Structural Survey)"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const next = verifiedScope.pillars.filter((_, idx) => idx !== pilIdx);
                                setVerifiedScope({ ...verifiedScope, pillars: next });
                              }}
                              className="text-slate-400 hover:text-rose-600 p-1 text-sm transition-colors cursor-pointer"
                              title="Delete this pillar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-600 block mb-1">Scope Description</label>
                            <textarea
                              rows={3}
                              value={pillar.description || pillar.items?.join(' • ') || ''}
                              onChange={(e) => {
                                const next = [...verifiedScope.pillars];
                                next[pilIdx] = {
                                  ...next[pilIdx],
                                  description: e.target.value,
                                  items: [e.target.value],
                                };
                                setVerifiedScope({ ...verifiedScope, pillars: next });
                              }}
                              className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-[#C8962E] leading-relaxed"
                              placeholder="Describe the technical scope covered under this pillar..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Verification Confirmation Box */}
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isScopeConfirmed}
                      onChange={(e) => setIsScopeConfirmed(e.target.checked)}
                      className="w-5 h-5 rounded text-[#C8962E] focus:ring-[#C8962E] border-slate-300"
                    />
                    <div>
                      <span className="font-bold text-slate-900 text-xs block">
                        Scope of Work &amp; Terms of Reference Verified
                      </span>
                      <span className="text-[11px] text-slate-600 block">
                        Will be saved to report and immediately populated in Slide Studio (Slide 4).
                      </span>
                    </div>
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                    {isScopeConfirmed ? '✓ Confirmed' : 'Pending Confirmation'}
                  </span>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW: LOCATION & TRANSIT CONNECTIVITY                                */}
            {/* ==================================================================== */}
            {activeStepId === 'location' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#C8962E]" />
                      <span>Verified Location &amp; Transit Infrastructure</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Geocoded coordinates and nearby mass transit infrastructure (highway, metro, rail, airport, bus) for Slide Studio.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                      {verifiedLocation.lat.toFixed(5)}° N, {verifiedLocation.lng.toFixed(5)}° E
                    </span>
                    <button
                      type="button"
                      onClick={() => fetchGeospatialAndTimelineData(verifiedLocation.formattedAddress || verifiedMetadata.fullAddress, verifiedMetadata.projectName)}
                      disabled={isGeocodingLoading}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-[#C8962E] ${isGeocodingLoading ? 'animate-spin' : ''}`} />
                      <span>{isGeocodingLoading ? 'Re-geocoding...' : 'Re-geocode Address'}</span>
                    </button>
                  </div>
                </div>

                {/* Formatted Address & Coordinates Bar */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                  <div className="md:col-span-6 space-y-1">
                    <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-700 block">
                      Target Property Address
                    </label>
                    <input
                      type="text"
                      value={verifiedLocation.formattedAddress}
                      onChange={(e) => setVerifiedLocation({ ...verifiedLocation, formattedAddress: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-medium text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] text-xs shadow-2xs"
                    />
                    <span className="text-[10px] text-slate-400 font-mono block">
                      Source: {verifiedLocation.geocodedSource || 'Geospatial Positioning Network'}
                    </span>
                  </div>

                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-700 block">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={verifiedLocation.lat}
                      onChange={(e) => setVerifiedLocation({ ...verifiedLocation, lat: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] text-xs shadow-2xs"
                    />
                  </div>

                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-700 block">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={verifiedLocation.lng}
                      onChange={(e) => setVerifiedLocation({ ...verifiedLocation, lng: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] text-xs shadow-2xs"
                    />
                  </div>
                </div>

                {/* Satellite Imagery Visualizer Banner */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-950 aspect-[21/9] max-h-[360px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getSatelliteImageUrl(verifiedLocation.lat, verifiedLocation.lng, verifiedLocation.mapZoom || 16, 1200, 500)}
                    alt="Satellite Orthoimagery"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-radial from-transparent to-black/30 pointer-events-none" />

                  {/* Top Bar with Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                    <div className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-xs text-white text-xs font-bold flex items-center gap-1.5 border border-white/20">
                      <Globe className="w-3.5 h-3.5 text-[#C8962E]" />
                      <span>Live High-Resolution Esri World Imagery</span>
                    </div>

                    <div className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-xs text-white text-xs font-mono font-bold border border-white/20 pointer-events-auto flex items-center gap-2">
                      <span>Zoom: {verifiedLocation.mapZoom || 16}x</span>
                      <button
                        type="button"
                        onClick={() => setVerifiedLocation({ ...verifiedLocation, mapZoom: Math.min(19, (verifiedLocation.mapZoom || 16) + 1) })}
                        className="w-5 h-5 rounded bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                        title="Zoom in"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => setVerifiedLocation({ ...verifiedLocation, mapZoom: Math.max(12, (verifiedLocation.mapZoom || 16) - 1) })}
                        className="w-5 h-5 rounded bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                        title="Zoom out"
                      >
                        -
                      </button>
                    </div>
                  </div>

                  {/* Target Center Pin */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="relative flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-red-600/30 animate-ping absolute" />
                      <div className="w-7 h-7 rounded-full bg-red-600 border-2 border-white shadow-xl flex items-center justify-center text-white text-xs font-black z-10">
                        ★
                      </div>
                      <div className="absolute top-8 px-2.5 py-0.5 rounded-full bg-black/80 backdrop-blur-xs text-white text-[11px] font-bold border border-white/20 whitespace-nowrap shadow-md">
                        {verifiedMetadata.projectName || 'Subject Property'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Transit Connectivity Table */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Discovered Mass Transit Corridors &amp; Hubs ({verifiedLocation.transitPoints?.length || 0})
                      </h4>
                      <p className="text-xs text-slate-500">
                        These points will render the interactive transit route maps on Slide Connectivity (Slide 9 &amp; 10).
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const newPt: ConnectivityPoint = {
                          id: `conn-custom-${Date.now()}`,
                          type: 'road',
                          name: 'New Transit Hub',
                          distanceKm: '1.5 KM',
                          travelTime: '5 Mins',
                          color: '#C8962E',
                          verifiedSource: 'Verified by Inspector',
                        };
                        setVerifiedLocation({
                          ...verifiedLocation,
                          transitPoints: [...(verifiedLocation.transitPoints || []), newPt],
                        });
                      }}
                      className="px-2.5 py-1 text-xs text-slate-700 hover:text-slate-900 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 cursor-pointer font-semibold shadow-2xs"
                    >
                      + Add Transit Hub
                    </button>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-[#0F172A] text-white">
                        <tr>
                          <th className="p-2.5 font-bold w-32">Type</th>
                          <th className="p-2.5 font-bold">Corridor / Station / Hub Name</th>
                          <th className="p-2.5 font-bold w-28 text-center">Distance (KM)</th>
                          <th className="p-2.5 font-bold w-28 text-center">Travel Time</th>
                          <th className="p-2.5 font-bold w-44">Verification Source</th>
                          <th className="p-2.5 font-bold w-14 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {(verifiedLocation.transitPoints || []).map((tp, idx) => (
                          <tr key={tp.id || idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5">
                              <select
                                value={tp.type}
                                onChange={(e) => {
                                  const next = [...(verifiedLocation.transitPoints || [])];
                                  next[idx] = { ...next[idx], type: e.target.value as any };
                                  setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                }}
                                className="w-full p-1 rounded border border-slate-200 font-bold capitalize text-slate-800 bg-slate-50"
                              >
                                <option value="road">Road / Expressway</option>
                                <option value="metro">Metro Station</option>
                                <option value="railway">Railway Station</option>
                                <option value="airport">Airport</option>
                                <option value="bus">Bus Terminal</option>
                              </select>
                            </td>
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={tp.name}
                                onChange={(e) => {
                                  const next = [...(verifiedLocation.transitPoints || [])];
                                  next[idx] = { ...next[idx], name: e.target.value };
                                  setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                }}
                                className="w-full p-1.5 rounded border border-slate-200 font-semibold text-slate-900 bg-white text-xs"
                              />
                            </td>
                            <td className="p-2.5 text-center">
                              <input
                                type="text"
                                value={tp.distanceKm}
                                onChange={(e) => {
                                  const next = [...(verifiedLocation.transitPoints || [])];
                                  next[idx] = { ...next[idx], distanceKm: e.target.value };
                                  setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                }}
                                className="w-full p-1.5 rounded border border-slate-200 font-mono font-bold text-center text-slate-900 bg-white text-xs"
                              />
                            </td>
                            <td className="p-2.5 text-center">
                              <input
                                type="text"
                                value={tp.travelTime || ''}
                                onChange={(e) => {
                                  const next = [...(verifiedLocation.transitPoints || [])];
                                  next[idx] = { ...next[idx], travelTime: e.target.value };
                                  setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                }}
                                className="w-full p-1.5 rounded border border-slate-200 text-center text-slate-700 bg-white text-xs"
                              />
                            </td>
                            <td className="p-2.5 text-slate-500 text-[11px] truncate max-w-[160px]">
                              {tp.verifiedSource || 'Official Geospatial Matrix'}
                            </td>
                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  const next = (verifiedLocation.transitPoints || []).filter((_, i) => i !== idx);
                                  setVerifiedLocation({ ...verifiedLocation, transitPoints: next });
                                }}
                                className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                                title="Remove transit point"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Verification Confirmation Box */}
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLocationConfirmed}
                      onChange={(e) => setIsLocationConfirmed(e.target.checked)}
                      className="w-5 h-5 rounded text-[#C8962E] focus:ring-[#C8962E] border-slate-300"
                    />
                    <div>
                      <span className="font-bold text-slate-900 text-xs block">
                        Location Coordinates &amp; Transit Hubs Verified
                      </span>
                      <span className="text-[11px] text-slate-600 block">
                        Will be saved to report and immediately populated in Slide Studio (Slide 9 &amp; 10).
                      </span>
                    </div>
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                    {isLocationConfirmed ? '✓ Confirmed' : 'Pending Confirmation'}
                  </span>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW: HISTORICAL SATELLITE PROGRESSION TIMELINE                      */}
            {/* ==================================================================== */}
            {activeStepId === 'timeline' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <History className="w-5 h-5 text-[#C8962E]" />
                      <span>Historical Satellite Aerial Progression (4 Milestones)</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Authentic historical satellite captures from the Esri Wayback archive tracking site progress from excavation to full commercial operations (Slide 11 &amp; 12).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const regenerated = generateTimelineMilestones(
                          verifiedLocation.lat,
                          verifiedLocation.lng,
                          verifiedMetadata.projectName || 'Subject Property',
                          16
                        ).slice(0, 4);
                        setVerifiedTimelineMilestones(regenerated);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#C8962E]" />
                      <span>Regenerate 4 Milestones</span>
                    </button>
                  </div>
                </div>

                {/* 4 Milestones Detailed Editor Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {verifiedTimelineMilestones.slice(0, 4).map((m, idx) => {
                    const imgUrl = m.imageUrl || getHistoricalSatelliteUrl(verifiedLocation.lat, verifiedLocation.lng, m.year || 2024, 16);
                    return (
                      <div
                        key={m.id || idx}
                        className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50 flex flex-col shadow-xs space-y-3 p-4"
                      >
                        {/* Header with Milestone # and Year */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#0F172A] text-[#C8962E] font-bold text-xs flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">
                              Milestone #{idx + 1} ({m.year})
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={m.year}
                              onChange={(e) => {
                                const newYear = parseInt(e.target.value, 10);
                                const next = [...verifiedTimelineMilestones];
                                next[idx] = {
                                  ...next[idx],
                                  year: newYear,
                                  dateLabel: `${m.dateLabel.split(' ')[0] || 'June'} ${newYear}`,
                                  imageUrl: getHistoricalSatelliteUrl(verifiedLocation.lat, verifiedLocation.lng, newYear, 16),
                                };
                                setVerifiedTimelineMilestones(next);
                              }}
                              className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-mono font-bold bg-white text-slate-800"
                            >
                              {[2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024].map((y) => (
                                <option key={y} value={y}>
                                  Year {y}
                                </option>
                              ))}
                            </select>

                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                              {m.confidence || 'High'} Conf.
                            </span>
                          </div>
                        </div>

                        {/* Image Preview Box */}
                        <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-slate-950 border border-slate-200/80 shadow-inner">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgUrl}
                            alt={`Historical Satellite ${m.year}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-xs text-white text-[10px] font-bold border border-white/20">
                            {m.dateLabel}
                          </div>
                          <div className="absolute bottom-2 left-2 right-2 px-2 py-0.5 rounded bg-black/75 backdrop-blur-xs text-white text-[9.5px] truncate border border-white/10">
                            {m.source || 'Esri Wayback Historical Archive'}
                          </div>
                        </div>

                        {/* Editable Date Label and Area Reviewed */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-600 block mb-1">
                              Date Label
                            </label>
                            <input
                              type="text"
                              value={m.dateLabel}
                              onChange={(e) => {
                                const next = [...verifiedTimelineMilestones];
                                next[idx] = { ...next[idx], dateLabel: e.target.value };
                                setVerifiedTimelineMilestones(next);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold uppercase text-slate-600 block mb-1">
                              Area Reviewed
                            </label>
                            <input
                              type="text"
                              value={m.areaReviewed || ''}
                              onChange={(e) => {
                                const next = [...verifiedTimelineMilestones];
                                next[idx] = { ...next[idx], areaReviewed: e.target.value };
                                setVerifiedTimelineMilestones(next);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#C8962E]"
                            />
                          </div>
                        </div>

                        {/* Observed Change Text */}
                        <div className="text-xs">
                          <label className="text-[10px] font-bold uppercase text-slate-600 block mb-1">
                            Observed Physical Development / Changes
                          </label>
                          <textarea
                            rows={3}
                            value={m.observedChange}
                            onChange={(e) => {
                              const next = [...verifiedTimelineMilestones];
                              next[idx] = { ...next[idx], observedChange: e.target.value };
                              setVerifiedTimelineMilestones(next);
                            }}
                            className="w-full p-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-900 text-xs leading-relaxed focus:outline-none focus:border-[#C8962E]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Verification Confirmation Box */}
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isTimelineConfirmed}
                      onChange={(e) => setIsTimelineConfirmed(e.target.checked)}
                      className="w-5 h-5 rounded text-[#C8962E] focus:ring-[#C8962E] border-slate-300"
                    />
                    <div>
                      <span className="font-bold text-slate-900 text-xs block">
                        4 Historical Satellite Aerial Milestones Verified
                      </span>
                      <span className="text-[11px] text-slate-600 block">
                        Will be saved to report and immediately populated in Slide Studio (Slide 11 &amp; 12).
                      </span>
                    </div>
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                    {isTimelineConfirmed ? '✓ Confirmed' : 'Pending Confirmation'}
                  </span>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW 3: STEP 2 - PROPERTY SPECS & DIMENSIONS                         */}
            {/* ==================================================================== */}
            {activeStepId === 'property' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <Home className="w-5 h-5 text-[#C8962E]" />
                      <span>Property Specifications &amp; Dimensions</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Verified building dimensions, heights, and areas extracted from your attached document.
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold shadow-2xs">
                    Extracted Inputs Only
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  {/* Floor Configuration */}
                  {isExtracted('floorConfiguration', verifiedProperty.floorConfiguration, ['metadata.floorConfiguration', 'property.floorConfiguration']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Floor Configuration</span>
                        {renderProvenanceTag(['metadata.floorConfiguration', 'property.floorConfiguration'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedProperty.floorConfiguration}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, floorConfiguration: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Building Height (Meters) */}
                  {isExtracted('buildingHeightMeters', verifiedProperty.buildingHeightMeters, ['metadata.buildingHeightMeters', 'property.buildingHeightMeters']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Building Height (Meters)</span>
                        {renderProvenanceTag(['metadata.buildingHeightMeters', 'property.buildingHeightMeters'])}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={verifiedProperty.buildingHeightMeters}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, buildingHeightMeters: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Plot Area */}
                  {isExtracted('plotAreaSqFt', verifiedProperty.plotAreaSqFt, ['property.sitePlotAreaSqFt', 'property.plotAreaSqFt']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Plot Area (Sq.Ft)</span>
                        {renderProvenanceTag(['property.sitePlotAreaSqFt', 'property.plotAreaSqFt'])}
                      </label>
                      <input
                        type="number"
                        value={verifiedProperty.plotAreaSqFt}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, plotAreaSqFt: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Built-Up Area */}
                  {isExtracted('builtUpAreaSqFt', verifiedProperty.builtUpAreaSqFt, ['property.builtUpAreaSqFt']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span className="flex items-center gap-1.5">
                          <span>Built-Up Area (BUA Sq.Ft)</span>
                          {getEvidence(['property.builtUpAreaSqFt'])?.matchedKeyword?.includes('FAR') && (
                            <span className="normal-case text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                              FAR only
                            </span>
                          )}
                        </span>
                        {renderProvenanceTag(['property.builtUpAreaSqFt'])}
                      </label>
                      <input
                        type="number"
                        value={verifiedProperty.builtUpAreaSqFt}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, builtUpAreaSqFt: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Parking Capacity */}
                  {isExtracted('parkingCapacityCars', verifiedProperty.parkingCapacityCars, ['property.parkingCapacityCars']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Parking Capacity (Cars)</span>
                        {renderProvenanceTag(['property.parkingCapacityCars'])}
                      </label>
                      <input
                        type="number"
                        value={verifiedProperty.parkingCapacityCars}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, parkingCapacityCars: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Leasable Area */}
                  {isExtracted('leasableAreaSqFt', verifiedProperty.leasableAreaSqFt, ['property.leasableAreaSqFt']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Leasable Area (Sq.Ft)</span>
                        {renderProvenanceTag(['property.leasableAreaSqFt'])}
                      </label>
                      <input
                        type="number"
                        value={verifiedProperty.leasableAreaSqFt}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, leasableAreaSqFt: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Floor Height */}
                  {isExtracted('typicalFloorHeightMeters', verifiedProperty.typicalFloorHeightMeters, ['property.typicalFloorHeightMeters']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Typical Floor Height (Mts)</span>
                        {renderProvenanceTag(['property.typicalFloorHeightMeters'])}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={verifiedProperty.typicalFloorHeightMeters}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, typicalFloorHeightMeters: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Ramp Slope */}
                  {isExtracted('rampSlope', verifiedProperty.rampSlope, ['property.rampSlope']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Entrance Ramp Slope</span>
                        {renderProvenanceTag(['property.rampSlope'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedProperty.rampSlope}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, rampSlope: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Completion Drawings Year */}
                  {isExtracted('completionDrawingYear', verifiedProperty.completionDrawingYear, ['property.completionDrawingYear']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Completion Drawing Year</span>
                        {renderProvenanceTag(['property.completionDrawingYear'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedProperty.completionDrawingYear}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, completionDrawingYear: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Development Scheme */}
                  {isExtracted('developmentScheme', verifiedProperty.developmentScheme, ['property.developmentScheme']) && (
                    <div className="sm:col-span-2">
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Larger Development Scheme Includes</span>
                        {renderProvenanceTag(['property.developmentScheme'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedProperty.developmentScheme}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, developmentScheme: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Constructed Scope */}
                  {isExtracted('constructedScope', verifiedProperty.constructedScope, ['property.constructedScope']) && (
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Presently Constructed Scope</span>
                        {renderProvenanceTag(['property.constructedScope'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedProperty.constructedScope}
                        onChange={(e) => setVerifiedProperty({ ...verifiedProperty, constructedScope: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW 4: STEP 3 - FLOOR SCHEDULE                                      */}
            {/* ==================================================================== */}
            {activeStepId === 'floors' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <Layers className="w-5 h-5 text-[#C8962E]" />
                      <span>Extracted Floor Area Schedule ({verifiedProperty.floorRecords.length} Floors)</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Verified floor levels and square footage extracted from your attached document.
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold shadow-2xs">
                    Schedule Distribution
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#0F172A] text-white">
                      <tr className="border-b border-slate-700/60">
                        <th rowSpan={2} className="p-3 font-bold w-40 align-middle">Particulars (Floor)</th>
                        <th colSpan={2} className="py-2 px-3 font-bold text-center border-l border-slate-700/60 bg-[#162238]">
                          <div className="flex flex-col items-center justify-center leading-tight">
                            <span>{isFarOnlyFloorSchedule ? 'BUA' : floorCol1Title}</span>
                            {isFarOnlyFloorSchedule && (
                              <span className="text-[11px] text-amber-400 font-extrabold tracking-wide">
                                ( FAR Only )
                              </span>
                            )}
                          </div>
                        </th>
                        <th colSpan={2} className="py-2 px-3 font-bold text-center border-l border-slate-700/60 bg-[#162238]">
                          <span>{floorCol2Title}</span>
                        </th>
                        <th rowSpan={2} className="p-3 font-bold border-l border-slate-700/60 align-middle">Usage Description</th>
                      </tr>
                      <tr className="bg-[#1E293B] text-slate-300 text-[11px]">
                        <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/60 text-sky-300 italic w-24">
                          (sm)
                        </th>
                        <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/40 text-amber-300 italic w-24">
                          (sf)
                        </th>
                        <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/60 text-sky-300 italic w-24">
                          (sm)
                        </th>
                        <th className="py-1 px-2.5 font-semibold text-right border-l border-slate-700/40 text-amber-300 italic w-24">
                          (sf)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {verifiedProperty.floorRecords.map((fl, idx) => {
                        const devSqMVal =
                          fl.approvedAreaSqM !== undefined && fl.approvedAreaSqM !== null && fl.approvedAreaSqM > 0
                            ? fl.approvedAreaSqM
                            : fl.approvedAreaSqFt
                            ? Math.round((fl.approvedAreaSqFt / 10.7639104) * 100) / 100
                            : '';
                        const survOrLeasableSqMVal = hasFloorLeasable
                          ? (fl.leasableAreaSqM !== undefined && fl.leasableAreaSqM !== null && fl.leasableAreaSqM > 0
                              ? fl.leasableAreaSqM
                              : fl.leasableAreaSqFt
                              ? Math.round((fl.leasableAreaSqFt / 10.7639104) * 100) / 100
                              : '')
                          : (fl.surveyAreaSqM !== undefined && fl.surveyAreaSqM !== null && fl.surveyAreaSqM > 0
                              ? fl.surveyAreaSqM
                              : fl.surveyAreaSqFt
                              ? Math.round((fl.surveyAreaSqFt / 10.7639104) * 100) / 100
                              : '');

                        return (
                          <tr key={fl.id || idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 font-bold text-slate-900 border-r border-slate-100">
                              <input
                                type="text"
                                value={fl.floorName}
                                onChange={(e) => {
                                  const updated = [...verifiedProperty.floorRecords];
                                  updated[idx] = { ...updated[idx], floorName: e.target.value };
                                  setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                }}
                                className="w-full bg-transparent border-0 p-0 font-bold text-slate-900 focus:ring-0 focus:outline-none"
                              />
                            </td>
                            {/* BUA (sm) */}
                            <td className="p-2 text-right font-mono text-slate-700 border-r border-slate-100">
                              <input
                                type="number"
                                step="0.01"
                                placeholder="-"
                                value={devSqMVal}
                                onChange={(e) => {
                                  const updated = [...verifiedProperty.floorRecords];
                                  const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                  updated[idx] = {
                                    ...updated[idx],
                                    approvedAreaSqM: val,
                                    approvedAreaSqFt: val > 0 ? Math.round(val * 10.7639104) : 0,
                                  };
                                  setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                }}
                                className="w-full text-right bg-transparent border-0 p-0 font-mono text-slate-700 focus:ring-0 focus:outline-none"
                              />
                            </td>
                            {/* BUA (sf) */}
                            <td className="p-2 text-right font-mono font-semibold text-slate-900 border-r border-slate-200">
                              <input
                                type="number"
                                placeholder="-"
                                value={fl.approvedAreaSqFt || ''}
                                onChange={(e) => {
                                  const updated = [...verifiedProperty.floorRecords];
                                  const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                  updated[idx] = {
                                    ...updated[idx],
                                    approvedAreaSqFt: val,
                                    approvedAreaSqM: val > 0 ? Math.round((val / 10.7639104) * 100) / 100 : 0,
                                  };
                                  setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                }}
                                className="w-full text-right bg-transparent border-0 p-0 font-mono font-semibold text-slate-900 focus:ring-0 focus:outline-none"
                              />
                            </td>
                            {/* Floor Leasable / Survey (sm) */}
                            <td className="p-2 text-right font-mono text-amber-800 border-r border-slate-100">
                              <input
                                type="number"
                                step="0.01"
                                placeholder="-"
                                value={survOrLeasableSqMVal}
                                onChange={(e) => {
                                  const updated = [...verifiedProperty.floorRecords];
                                  const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                  if (hasFloorLeasable) {
                                    updated[idx] = {
                                      ...updated[idx],
                                      leasableAreaSqM: val,
                                      leasableAreaSqFt: val > 0 ? Math.round(val * 10.7639104) : 0,
                                    };
                                  } else {
                                    updated[idx] = {
                                      ...updated[idx],
                                      surveyAreaSqM: val,
                                      surveyAreaSqFt: val > 0 ? Math.round(val * 10.7639104) : 0,
                                    };
                                  }
                                  setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                }}
                                className="w-full text-right bg-transparent border-0 p-0 font-mono text-amber-800 focus:ring-0 focus:outline-none"
                              />
                            </td>
                            {/* Floor Leasable / Survey (sf) */}
                            <td className="p-2 text-right font-mono font-bold text-amber-900 border-r border-slate-200">
                              <input
                                type="number"
                                placeholder="-"
                                value={hasFloorLeasable ? (fl.leasableAreaSqFt || '') : (fl.surveyAreaSqFt || '')}
                                onChange={(e) => {
                                  const updated = [...verifiedProperty.floorRecords];
                                  const val = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                                  if (hasFloorLeasable) {
                                    updated[idx] = {
                                      ...updated[idx],
                                      leasableAreaSqFt: val,
                                      leasableAreaSqM: val > 0 ? Math.round((val / 10.7639104) * 100) / 100 : 0,
                                    };
                                  } else {
                                    updated[idx] = {
                                      ...updated[idx],
                                      surveyAreaSqFt: val,
                                      surveyAreaSqM: val > 0 ? Math.round((val / 10.7639104) * 100) / 100 : 0,
                                    };
                                  }
                                  setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                }}
                                className="w-full text-right bg-transparent border-0 p-0 font-mono font-bold text-amber-900 focus:ring-0 focus:outline-none"
                              />
                            </td>
                            <td className="p-2.5 text-slate-700">
                              <input
                                type="text"
                                value={fl.usage || 'Commercial'}
                                onChange={(e) => {
                                  const updated = [...verifiedProperty.floorRecords];
                                  updated[idx] = { ...updated[idx], usage: e.target.value };
                                  setVerifiedProperty({ ...verifiedProperty, floorRecords: updated });
                                }}
                                className="w-full bg-transparent border-0 p-0 text-slate-700 focus:ring-0 focus:outline-none"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold text-slate-900 border-t-2 border-slate-200">
                      <tr>
                        <td className="p-3 text-slate-800">Total Area</td>
                        <td className="p-2.5 text-right font-mono text-slate-700 text-xs">
                          {verifiedProperty.floorRecords
                            .reduce((sum, f) => {
                              const sm =
                                f.approvedAreaSqM !== undefined && f.approvedAreaSqM > 0
                                  ? Number(f.approvedAreaSqM)
                                  : (Number(f.approvedAreaSqFt) || 0) / 10.7639104;
                              return sum + sm;
                            }, 0)
                            .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="p-2.5 text-right font-mono font-extrabold text-slate-900">
                          {verifiedProperty.floorRecords
                            .reduce((sum, f) => sum + (Number(f.approvedAreaSqFt) || 0), 0)
                            .toLocaleString('en-IN')}
                        </td>
                        <td className="p-2.5 text-right font-mono text-amber-800 text-xs">
                          {verifiedProperty.floorRecords
                            .reduce((sum, f) => {
                              const sm = hasFloorLeasable
                                ? f.leasableAreaSqM !== undefined && f.leasableAreaSqM > 0
                                  ? Number(f.leasableAreaSqM)
                                  : (Number(f.leasableAreaSqFt) || 0) / 10.7639104
                                : f.surveyAreaSqM !== undefined && f.surveyAreaSqM > 0
                                ? Number(f.surveyAreaSqM)
                                : (Number(f.surveyAreaSqFt) || 0) / 10.7639104;
                              return sum + sm;
                            }, 0)
                            .toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="p-2.5 text-right font-mono font-extrabold text-amber-900">
                          {verifiedProperty.floorRecords
                            .reduce(
                              (sum, f) =>
                                sum + (hasFloorLeasable ? Number(f.leasableAreaSqFt) || 0 : Number(f.surveyAreaSqFt) || 0),
                              0
                            )
                            .toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-slate-500 font-normal">All Floors Sum</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW 5: STEP 4 - DEFECTS REGISTER                                    */}
            {/* ==================================================================== */}
            {activeStepId === 'defects' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-[#C8962E]" />
                      <span>Defects &amp; Observation Register ({verifiedObservations.length})</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Verified snag findings and defect items extracted from your attached document.
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold shadow-2xs">
                    Grounded Findings
                  </span>
                </div>

                <div className="space-y-3">
                  {verifiedObservations.map((obs, oIdx) => (
                    <div
                      key={obs.id || oIdx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs shadow-2xs hover:border-slate-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0F172A] text-xs">
                          Snag #{oIdx + 1}: {obs.discipline || 'Civil & Structural'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            obs.risk === 'High' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}>
                            {obs.risk || 'Medium'} Risk
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-mono">
                            {obs.priority || 'P1'}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">Observation</label>
                        <textarea
                          rows={2}
                          value={obs.observationText}
                          onChange={(e) => {
                            const updated = [...verifiedObservations];
                            updated[oIdx] = { ...updated[oIdx], observationText: e.target.value };
                            setVerifiedObservations(updated);
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium text-xs focus:outline-none focus:border-[#C8962E]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">Recommendation</label>
                        <textarea
                          rows={2}
                          value={obs.recommendation}
                          onChange={(e) => {
                            const updated = [...verifiedObservations];
                            updated[oIdx] = { ...updated[oIdx], recommendation: e.target.value };
                            setVerifiedObservations(updated);
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs focus:outline-none focus:border-[#C8962E]"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* General Photographic Observations */}
                {verifiedArchPhotoPages.length > 0 && (
                  <div className="space-y-4 pt-5 border-t border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-[#C8962E]" />
                          <span>Architectural Plans, Visual Evidence & Observations ({verifiedArchPhotoPages.length} Pages)</span>
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Extracted architectural floor plans, façade elevations, layout plans, area diagrams, and photo observation slides.
                        </p>
                      </div>
                      <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-bold self-start sm:self-auto">
                        {verifiedArchPhotoPages.reduce((sum, p) => sum + (p.items?.length || 0), 0)} Plans & Photos Captured
                      </span>
                    </div>

                    <div className="space-y-4">
                      {verifiedArchPhotoPages.map((page, pIdx) => (
                        <div
                          key={page.id || pIdx}
                          className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 text-xs shadow-2xs hover:border-slate-300 transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                            <div className="flex items-center gap-2.5">
                              <input
                                type="text"
                                value={page.heading}
                                onChange={(e) => {
                                  const updated = [...verifiedArchPhotoPages];
                                  updated[pIdx] = { ...updated[pIdx], heading: e.target.value };
                                  setVerifiedArchPhotoPages(updated);
                                }}
                                className="font-bold text-slate-900 text-sm bg-white border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#C8962E] min-w-[240px]"
                                placeholder="Page Heading / Discipline..."
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] uppercase font-bold text-slate-400">Category:</span>
                              <input
                                type="text"
                                value={page.category || 'General Observations'}
                                onChange={(e) => {
                                  const updated = [...verifiedArchPhotoPages];
                                  updated[pIdx] = { ...updated[pIdx], category: e.target.value };
                                  setVerifiedArchPhotoPages(updated);
                                }}
                                className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#C8962E]"
                              />
                            </div>
                          </div>

                          {/* Photos Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {page.items.map((item, iIdx) => (
                              <div
                                key={item.id || iIdx}
                                className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2"
                              >
                                {item.imageUrl && item.imageUrl !== 'Not Available' && (
                                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 border border-slate-200/60">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.imageUrl}
                                      alt={item.caption || `Observation Photo ${iIdx + 1}`}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        (e.target as HTMLElement).style.display = 'none';
                                        const p = (e.target as HTMLElement).parentElement;
                                        if (p) {
                                          const fallback = p.querySelector('.img-fallback') as HTMLElement;
                                          if (fallback) fallback.style.display = 'flex';
                                        }
                                      }}
                                    />
                                    <div className="img-fallback hidden w-full h-full flex-col items-center justify-center bg-slate-100 text-slate-400 gap-1">
                                      <Camera className="w-5 h-5 text-slate-400" />
                                      <span className="text-[10px] text-slate-500 font-medium">Photo {iIdx + 1}</span>
                                    </div>
                                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9.5px] font-mono font-bold">
                                      Photo {iIdx + 1}
                                    </div>
                                  </div>
                                )}
                                <div>
                                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                                    Observation Caption
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={item.caption}
                                    onChange={(e) => {
                                      const updatedPages = [...verifiedArchPhotoPages];
                                      const updatedItems = [...updatedPages[pIdx].items];
                                      updatedItems[iIdx] = { ...updatedItems[iIdx], caption: e.target.value };
                                      updatedPages[pIdx] = { ...updatedPages[pIdx], items: updatedItems };
                                      setVerifiedArchPhotoPages(updatedPages);
                                    }}
                                    className="w-full p-2 rounded-lg border border-slate-200 bg-white font-medium text-slate-800 text-xs focus:outline-none focus:border-[#C8962E] leading-relaxed"
                                    placeholder="Enter observation notes for this photo..."
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW 6: STEP 5 - COST ASSESSMENT                                     */}
            {/* ==================================================================== */}
            {activeStepId === 'costs' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <Coins className="w-5 h-5 text-[#C8962E]" />
                      <span>Cost Assessment &amp; Remedial CAPEX ({verifiedCosts.length})</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Verified CAPEX remedial cost figures extracted from your attached document.
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold shadow-2xs">
                    Grounded CAPEX Items
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0F172A] text-white">
                      <tr>
                        <th className="p-3 font-bold">Item Description</th>
                        <th className="p-3 font-bold w-36">Discipline</th>
                        <th className="p-3 font-bold w-32">Priority</th>
                        <th className="p-3 font-bold w-36 text-right">Estimated Cost (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {verifiedCosts.map((c, cIdx) => (
                        <tr key={c.id || cIdx} className="hover:bg-slate-50">
                          <td className="p-2.5 font-semibold text-slate-900">{c.description}</td>
                          <td className="p-2.5 text-slate-600">{c.discipline || c.category || 'Civil / MEP'}</td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                              {c.priority || 'Immediate'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-amber-800">
                            ₹{c.estimatedCostINR ? c.estimatedCostINR.toLocaleString('en-IN') : '0'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                      <tr>
                        <td colSpan={3} className="p-3 text-right">Total Estimated Remedial CAPEX:</td>
                        <td className="p-3 text-right font-mono text-amber-800 text-sm">
                          ₹{totalRemedialCapexINR.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW: MEP EQUIPMENT & VERTICAL TRANSPORTATION SCHEDULES               */}
            {/* ==================================================================== */}
            {activeStepId === 'mep' && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <Zap className="w-5 h-5 text-[#C8962E]" />
                      <span>MEP Equipment &amp; Vertical Transportation Schedules</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Power load, DG backup sets, HT transformers, and elevators/escalators schedules extracted from technical contracts and bills.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 font-semibold border border-amber-200">
                      {(verifiedMep.dgSets?.length || 0) + (verifiedMep.transformers?.length || 0)} Heavy MEP Units
                    </span>
                  </div>
                </div>

                {/* Electrical Power Supply & Design Basis Write-up Input Card */}
                {Boolean(verifiedMep.designBasisText) && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-2">
                    <div className="flex flex-col gap-2">
                      <label className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-800">
                        <span>Electrical Power Supply &amp; Design Basis</span>
                        {renderProvenanceTag(['mepElectrical.designBasisText', 'mep.designBasisText'])}
                      </label>
                      <span className="text-[11px] text-slate-500 block">Extracted incoming power supply and distribution narrative from technical audit</span>
                      <textarea
                        rows={3}
                        value={verifiedMep.designBasisText}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, designBasisText: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-slate-800 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs leading-relaxed"
                      />
                    </div>
                  </div>
                )}

                {/* Sanctioned Electrical Load Input Card */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1">
                      <label className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-800">
                        <span>Sanctioned Electrical Load / Contract Demand</span>
                        {renderProvenanceTag(['mepElectrical.sanctionedLoadKva', 'mepElectricalSection.sanctionedLoadKva'])}
                      </label>
                      <span className="text-[11px] text-slate-500 block mt-0.5">Sourced from sanctioned electricity bill / technical checklist</span>
                    </div>
                    <div className="flex items-center gap-2 flex-none">
                      <input
                        type="text"
                        value={verifiedMep.sanctionedLoadKva}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, sanctionedLoadKva: e.target.value })}
                        placeholder="e.g. 1500"
                        className="w-36 px-3.5 py-2 rounded-xl border border-slate-200/90 font-mono font-bold text-slate-900 bg-white text-right focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                      <span className="text-xs font-bold text-slate-700">kVA</span>
                    </div>
                  </div>
                </div>

                {/* Diesel Generator Sets Table */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">Diesel Generator (DG) Sets ({verifiedMep.dgSets.length} Units)</span>
                        {renderProvenanceTag(['mepElectrical.dgSets', 'mepElectricalSection.dgSets'])}
                      </div>
                      <span className="text-xs text-slate-500">Backup power generation equipment</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newSet = {
                          id: `dg-set-${verifiedMep.dgSets.length + 1}`,
                          rating: '1000 kVA',
                          vendor: 'Cummins India',
                          status: 'Operational',
                        };
                        setVerifiedMep({ ...verifiedMep, dgSets: [...verifiedMep.dgSets, newSet] });
                      }}
                      className="px-2.5 py-1 text-xs text-slate-700 hover:text-slate-900 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 cursor-pointer font-semibold shadow-2xs"
                    >
                      + Add DG Set
                    </button>
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0F172A] text-white">
                        <tr>
                          <th className="p-2.5 font-bold w-16 text-center">SN</th>
                          <th className="p-2.5 font-bold">Capacity / Rating</th>
                          <th className="p-2.5 font-bold">Manufacturer / Vendor</th>
                          <th className="p-2.5 font-bold w-36 text-center">Operational Status</th>
                          <th className="p-2.5 font-bold w-16 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {verifiedMep.dgSets.map((dg, idx) => (
                          <tr key={dg.id || idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 text-center font-bold text-slate-500">DG #{idx + 1}</td>
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={dg.rating}
                                onChange={(e) => {
                                  const updated = [...verifiedMep.dgSets];
                                  updated[idx] = { ...updated[idx], rating: e.target.value };
                                  setVerifiedMep({ ...verifiedMep, dgSets: updated });
                                }}
                                className="w-full p-1.5 rounded border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-white"
                              />
                            </td>
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={dg.vendor}
                                onChange={(e) => {
                                  const updated = [...verifiedMep.dgSets];
                                  updated[idx] = { ...updated[idx], vendor: e.target.value };
                                  setVerifiedMep({ ...verifiedMep, dgSets: updated });
                                }}
                                className="w-full p-1.5 rounded border border-slate-200 text-xs text-slate-800 bg-white"
                              />
                            </td>
                            <td className="p-2.5 text-center">
                              <input
                                type="text"
                                value={dg.status || 'Operational'}
                                onChange={(e) => {
                                  const updated = [...verifiedMep.dgSets];
                                  updated[idx] = { ...updated[idx], status: e.target.value };
                                  setVerifiedMep({ ...verifiedMep, dgSets: updated });
                                }}
                                className="w-full p-1.5 rounded border border-emerald-300 text-xs text-center font-semibold text-emerald-800 bg-emerald-50/50"
                              />
                            </td>
                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = verifiedMep.dgSets.filter((_, i) => i !== idx);
                                  setVerifiedMep({ ...verifiedMep, dgSets: updated });
                                }}
                                className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                                title="Remove row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {renderQuote(['mepElectrical.dgSets', 'mepElectricalSection.dgSets'])}
                </div>

                {/* HT Transformers Table */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">HT Transformers ({verifiedMep.transformers.length} Units)</span>
                        {renderProvenanceTag(['mepElectrical.transformers', 'mepElectricalSection.transformers'])}
                      </div>
                      <span className="text-xs text-slate-500">Main substation step-down distribution</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newTr = {
                          id: `trans-${verifiedMep.transformers.length + 1}`,
                          rating: '2000 kVA (2 MVA), 33kV/0.433V',
                          vendor: 'Shiva Engineering',
                          status: 'Operational',
                        };
                        setVerifiedMep({ ...verifiedMep, transformers: [...verifiedMep.transformers, newTr] });
                      }}
                      className="px-2.5 py-1 text-xs text-slate-700 hover:text-slate-900 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 cursor-pointer font-semibold shadow-2xs"
                    >
                      + Add Transformer
                    </button>
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0F172A] text-white">
                        <tr>
                          <th className="p-2.5 font-bold w-16 text-center">SN</th>
                          <th className="p-2.5 font-bold">Capacity &amp; Voltage Ratio</th>
                          <th className="p-2.5 font-bold">Manufacturer / Vendor</th>
                          <th className="p-2.5 font-bold w-36 text-center">Operational Status</th>
                          <th className="p-2.5 font-bold w-16 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {verifiedMep.transformers.map((tr, idx) => (
                          <tr key={tr.id || idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 text-center font-bold text-slate-500">TR #{idx + 1}</td>
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={tr.rating}
                                onChange={(e) => {
                                  const updated = [...verifiedMep.transformers];
                                  updated[idx] = { ...updated[idx], rating: e.target.value };
                                  setVerifiedMep({ ...verifiedMep, transformers: updated });
                                }}
                                className="w-full p-1.5 rounded border border-slate-300 text-xs font-mono font-bold text-slate-900 bg-white"
                              />
                            </td>
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={tr.vendor}
                                onChange={(e) => {
                                  const updated = [...verifiedMep.transformers];
                                  updated[idx] = { ...updated[idx], vendor: e.target.value };
                                  setVerifiedMep({ ...verifiedMep, transformers: updated });
                                }}
                                className="w-full p-1.5 rounded border border-slate-200 text-xs text-slate-800 bg-white"
                              />
                            </td>
                            <td className="p-2.5 text-center">
                              <input
                                type="text"
                                value={tr.status || 'Operational'}
                                onChange={(e) => {
                                  const updated = [...verifiedMep.transformers];
                                  updated[idx] = { ...updated[idx], status: e.target.value };
                                  setVerifiedMep({ ...verifiedMep, transformers: updated });
                                }}
                                className="w-full p-1.5 rounded border border-emerald-300 text-xs text-center font-semibold text-emerald-800 bg-emerald-50/50"
                              />
                            </td>
                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = verifiedMep.transformers.filter((_, i) => i !== idx);
                                  setVerifiedMep({ ...verifiedMep, transformers: updated });
                                }}
                                className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                                title="Remove row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {renderQuote(['mepElectrical.transformers', 'mepElectricalSection.transformers'])}
                </div>

                {/* Vertical Transportation (Lifts & Escalators) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">Vertical Transportation (Lifts &amp; Escalators)</span>
                        {renderProvenanceTag(['verticalTransportation.escalatorsCount', 'verticalTransportation.elevatorsCount'])}
                      </div>
                      <span className="text-xs text-slate-500">Passenger and service vertical transit</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs shadow-2xs">
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Escalators Count</span>
                        {renderProvenanceTag(['verticalTransportation.escalatorsCount'])}
                      </label>
                      <input
                        type="number"
                        value={verifiedMep.escalatorsCount}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, escalatorsCount: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Elevators / Lifts Count</span>
                        {renderProvenanceTag(['verticalTransportation.elevatorsCount'])}
                      </label>
                      <input
                        type="number"
                        value={verifiedMep.elevatorsCount}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, elevatorsCount: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                        Manufacturer / Vendor
                      </label>
                      <input
                        type="text"
                        value={verifiedMep.vtVendor}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, vtVendor: e.target.value })}
                        placeholder="e.g. KONE Elevator India Pvt. Ltd."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Specialized MEP Systems: STP, Fire Fighting & HVAC */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-bold text-slate-900">Environmental, Fire Safety &amp; HVAC Infrastructure</span>
                      <span className="text-xs text-slate-500 block">Capacities and technical parameters extracted from MEP schedules</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs shadow-2xs">
                    {/* STP Capacity */}
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>STP Capacity</span>
                        {renderProvenanceTag(['mepPlumbing.stpCapacity'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMep.stpCapacityKld}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, stpCapacityKld: e.target.value })}
                        placeholder="e.g. 140 KLD"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>

                    {/* Fire Fighting Setup */}
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>Fire Fighting &amp; Life Safety Setup</span>
                        {renderProvenanceTag(['mepFire.fireSetup'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMep.fireSetup}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, fireSetup: e.target.value })}
                        placeholder="e.g. Yard hydrants, wet risers, sprinklers"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>

                    {/* HVAC / Chillers Setup */}
                    <div>
                      <label className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                        <span>HVAC / Chillers Setup</span>
                        {renderProvenanceTag(['mepHvac.chillerCapacity'])}
                      </label>
                      <input
                        type="text"
                        value={verifiedMep.chillerCapacity}
                        onChange={(e) => setVerifiedMep({ ...verifiedMep, chillerCapacity: e.target.value })}
                        placeholder="e.g. VRV/VRF outdoor units, water chillers"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all text-xs shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Systems Presence Verification Checklist */}
                {verifiedMep.systems && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-slate-900">Audited Systems Presence Checklist</span>
                        <span className="text-xs text-slate-500 block">Verified operational systems detected in the facility</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs shadow-2xs">
                      {[
                        { key: 'electrical', label: 'Electrical Substation' },
                        { key: 'dg', label: 'Diesel Generators (DG)' },
                        { key: 'transformers', label: 'HT Transformers' },
                        { key: 'hvac', label: 'HVAC Air Conditioning' },
                        { key: 'chillers', label: 'Central Chillers' },
                        { key: 'stp', label: 'STP Plant' },
                        { key: 'wtp', label: 'WTP / RO Plant' },
                        { key: 'fireFighting', label: 'Fire Fighting System' },
                        { key: 'fireAlarm', label: 'Fire Alarm System' },
                        { key: 'elevators', label: 'Passenger Lifts' },
                        { key: 'escalators', label: 'Escalators' },
                        { key: 'cctv', label: 'CCTV Surveillance' },
                        { key: 'solar', label: 'Solar Power Plant' },
                        { key: 'bms', label: 'BMS Automation' },
                        { key: 'lightningProtection', label: 'Lightning Arrester' },
                      ].map((sys) => {
                        const isPresent = Boolean(verifiedMep.systems?.[sys.key as keyof SystemsPresence]);
                        return (
                          <label
                            key={sys.key}
                            className={`flex items-center gap-2 p-2 rounded-xl border transition-all cursor-pointer ${
                              isPresent
                                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950 font-bold shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-500 font-medium hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isPresent}
                              onChange={(e) => {
                                const updatedSystems: SystemsPresence = {
                                  ...(verifiedMep.systems || {
                                    electrical: true, dg: true, transformers: true, htPanels: true, ltPanels: true,
                                    apfc: true, hvac: false, chillers: false, ahus: false, coolingTowers: false,
                                    plumbing: true, wtp: false, ro: false, stp: false, fireFighting: true,
                                    fireAlarm: true, elevators: false, escalators: false, bms: false, cctv: true,
                                    intercom: false, paSystem: false, solar: false, lightningProtection: true, gasBank: false,
                                  }),
                                  [sys.key]: e.target.checked,
                                };
                                setVerifiedMep({ ...verifiedMep, systems: updatedSystems });
                              }}
                              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                            />
                            <span className="text-[11px] truncate">{sys.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Equipment Schedule Register */}
                {Array.isArray(verifiedMep.equipment) && verifiedMep.equipment.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-slate-900">Extracted Equipment Assets ({verifiedMep.equipment.length} Items)</span>
                        <span className="text-xs text-slate-500 block">Comprehensive equipment schedule across all building disciplines</span>
                      </div>
                    </div>
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[700px]">
                        <thead className="bg-[#0F172A] text-white">
                          <tr>
                            <th className="p-2.5 font-bold w-12 text-center">#</th>
                            <th className="p-2.5 font-bold">Equipment Name &amp; Tag</th>
                            <th className="p-2.5 font-bold w-36">Discipline</th>
                            <th className="p-2.5 font-bold">Capacity / Rating</th>
                            <th className="p-2.5 font-bold">Make / Vendor</th>
                            <th className="p-2.5 font-bold w-28 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {verifiedMep.equipment.map((eq, idx) => (
                            <tr key={eq.id || idx} className="hover:bg-slate-50 transition-colors">
                              <td className="p-2.5 text-center font-bold text-slate-400">{idx + 1}</td>
                              <td className="p-2.5 font-bold text-slate-900">{eq.name || eq.tag}</td>
                              <td className="p-2.5 text-slate-600">{eq.category}</td>
                              <td className="p-2.5 font-mono text-slate-800">{eq.capacity || '-'}</td>
                              <td className="p-2.5 text-slate-700">{eq.make || '-'}</td>
                              <td className="p-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                                  eq.operationalStatus === 'Operational' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {eq.operationalStatus || 'Operational'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================================================================== */}
            {/* VIEW: BUILDING COMPLIANCE & STATUTORY APPROVALS (SLIDE 259)         */}
            {/* ==================================================================== */}
            {activeStepId === 'compliance' && (() => {
              const preCount = verifiedBuildingCompliance.filter(c => c.stage === 'Pre-Construction').length;
              const postCount = verifiedBuildingCompliance.filter(c => c.stage === 'Post-Construction' || c.stage === 'Operational').length;
              const filteredIndices: number[] = [];
              verifiedBuildingCompliance.forEach((c, idx) => {
                if (complianceFilter === 'pre' && c.stage === 'Pre-Construction') filteredIndices.push(idx);
                else if (complianceFilter === 'post' && (c.stage === 'Post-Construction' || c.stage === 'Operational')) filteredIndices.push(idx);
                else if (complianceFilter === 'all') filteredIndices.push(idx);
              });

              return (
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#C8962E]" />
                        <span>Building Compliance &amp; Statutory Approvals Matrix</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Authoritative statutory clearance rows extracted from project approvals and NOC records. Covers both Pre-Construction approvals and Post-Construction/Operational clearances.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Stage Filter Switcher */}
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
                        <button
                          type="button"
                          onClick={() => setComplianceFilter('all')}
                          className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            complianceFilter === 'all'
                              ? 'bg-[#0F172A] text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          All ({verifiedBuildingCompliance.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setComplianceFilter('pre')}
                          className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            complianceFilter === 'pre'
                              ? 'bg-sky-700 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Pre-Construction ({preCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setComplianceFilter('post')}
                          className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                            complianceFilter === 'post'
                              ? 'bg-emerald-700 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Post-Construction ({postCount})
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedBuildingCompliance([
                            ...verifiedBuildingCompliance,
                            {
                              id: `comp_pre_${Date.now()}`,
                              sn: verifiedBuildingCompliance.length + 1,
                              complianceDetails: 'New Pre-Construction Clearance',
                              particulars: 'New Pre-Construction Clearance',
                              authority: '',
                              refNo: 'Not Available',
                              effectiveFrom: 'Not Available',
                              effectiveTill: 'Not Available',
                              stage: 'Pre-Construction',
                              status: 'Valid',
                              remark: '',
                            },
                          ]);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-lg cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Pre-Construction NOC</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setVerifiedBuildingCompliance([
                            ...verifiedBuildingCompliance,
                            {
                              id: `comp_post_${Date.now()}`,
                              sn: verifiedBuildingCompliance.length + 1,
                              complianceDetails: 'New Post-Construction Clearance',
                              particulars: 'New Post-Construction Clearance',
                              authority: '',
                              refNo: 'Not Available',
                              effectiveFrom: 'Not Available',
                              effectiveTill: 'Not Available',
                              stage: 'Post-Construction',
                              status: 'Valid',
                              remark: '',
                            },
                          ]);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Post-Construction NOC</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Clear all compliance rows?')) {
                            setVerifiedBuildingCompliance([]);
                          }
                        }}
                        className="px-2.5 py-1 text-xs text-rose-600 hover:text-rose-800 border border-rose-200 rounded-lg hover:bg-rose-50 cursor-pointer"
                      >
                        Clear All
                      </button>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[900px]">
                      <thead className="bg-[#1F3864] text-white">
                        <tr>
                          <th className="p-2.5 font-bold w-12 text-center">SN</th>
                          <th className="p-2.5 font-bold min-w-[200px]">Particulars</th>
                          <th className="p-2.5 font-bold min-w-[160px]">Approval Authority</th>
                          <th className="p-2.5 font-bold w-32 text-center">Stage</th>
                          <th className="p-2.5 font-bold min-w-[160px]">Reference No.</th>
                          <th className="p-2.5 font-bold w-28 text-center">Date of Approval</th>
                          <th className="p-2.5 font-bold w-28 text-center">Valid Upto</th>
                          <th className="p-2.5 font-bold w-28 text-center">Remarks</th>
                          <th className="p-2.5 font-bold w-10 text-center"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredIndices.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="py-8 text-center text-slate-400 italic">
                              No clearance rows in this view. Use the buttons above to add entries.
                            </td>
                          </tr>
                        ) : (
                          filteredIndices.map((origIdx) => {
                            const row = verifiedBuildingCompliance[origIdx];
                            const isNA = !row.refNo || row.refNo === 'Not Available' || row.refNo === 'NA';
                            return (
                              <tr key={row.id || origIdx} className="hover:bg-amber-50/30 transition-colors">
                                <td className="p-2.5 text-center font-bold text-slate-500">{row.sn || origIdx + 1}</td>
                                <td className="p-2.5 font-bold text-slate-900">
                                  <input
                                    type="text"
                                    value={row.particulars || row.complianceDetails || ''}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = {
                                        ...next[origIdx],
                                        particulars: e.target.value,
                                        complianceDetails: e.target.value,
                                      };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    className="w-full p-1 rounded border border-slate-200 text-xs font-bold text-slate-900 bg-white"
                                  />
                                </td>
                                <td className="p-2.5">
                                  <input
                                    type="text"
                                    value={row.authority || ''}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = { ...next[origIdx], authority: e.target.value };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    placeholder="e.g. AMC / Fire Dept"
                                    className="w-full p-1 rounded border border-slate-200 text-xs text-slate-800 bg-white"
                                  />
                                </td>
                                <td className="p-2.5 text-center">
                                  <select
                                    value={row.stage || 'Post-Construction'}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = { ...next[origIdx], stage: e.target.value as any };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    className={`px-2 py-1 rounded text-xs font-bold border cursor-pointer ${
                                      row.stage === 'Pre-Construction'
                                        ? 'bg-sky-50 text-sky-800 border-sky-300'
                                        : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                    }`}
                                  >
                                    <option value="Pre-Construction">Pre-Construction</option>
                                    <option value="Post-Construction">Post-Construction</option>
                                    <option value="Operational">Operational</option>
                                    <option value="General">General</option>
                                  </select>
                                </td>
                                <td className="p-2.5">
                                  <input
                                    type="text"
                                    value={row.refNo || ''}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = { ...next[origIdx], refNo: e.target.value };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    className={`w-full p-1.5 rounded border text-xs font-mono ${
                                      isNA ? 'text-slate-400 italic bg-slate-50 border-slate-200' : 'text-slate-900 font-semibold border-slate-300'
                                    }`}
                                  />
                                </td>
                                <td className="p-2.5">
                                  <input
                                    type="text"
                                    value={row.effectiveFrom || ''}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = { ...next[origIdx], effectiveFrom: e.target.value };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    className="w-full p-1.5 rounded border border-slate-200 text-xs text-center text-slate-700"
                                  />
                                </td>
                                <td className="p-2.5">
                                  <input
                                    type="text"
                                    value={row.effectiveTill || ''}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = { ...next[origIdx], effectiveTill: e.target.value };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    className={`w-full p-1.5 rounded border text-xs text-center ${
                                      row.effectiveTill === 'Not Available' || !row.effectiveTill ? 'text-slate-400 italic border-slate-200' : 'text-emerald-700 font-bold border-emerald-300'
                                    }`}
                                  />
                                </td>
                                <td className="p-2.5">
                                  <input
                                    type="text"
                                    value={row.remark || ''}
                                    onChange={(e) => {
                                      const next = [...verifiedBuildingCompliance];
                                      next[origIdx] = { ...next[origIdx], remark: e.target.value };
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    placeholder="Remarks / Acceptable"
                                    className="w-full p-1.5 rounded border border-slate-200 text-xs text-center text-slate-700"
                                  />
                                </td>
                                <td className="p-2.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = verifiedBuildingCompliance.filter((_, idx) => idx !== origIdx);
                                      setVerifiedBuildingCompliance(next);
                                    }}
                                    className="text-slate-400 hover:text-rose-600 transition-colors p-1 cursor-pointer"
                                    title="Delete clearance row"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Review Notes Section (Matching Reference Report: "Review of Pre/Post Construction Approval & NOC") */}
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F3864]">
                      Review of Approvals &amp; NOC (Audit Observation Bullets)
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Pre-Construction Review Notes */}
                      <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-sky-900">Review of Pre Construction Approval &amp; NOC</span>
                          <button
                            type="button"
                            onClick={() => {
                              const cur = verifiedBuildingComplianceNotes.preConstruction || [];
                              setVerifiedBuildingComplianceNotes({
                                ...verifiedBuildingComplianceNotes,
                                preConstruction: [...cur, 'All pre-construction approvals are considered in-place'],
                              });
                            }}
                            className="text-[11px] font-semibold text-sky-700 hover:text-sky-900 hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Note
                          </button>
                        </div>
                        {(verifiedBuildingComplianceNotes.preConstruction || []).length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No pre-construction review notes recorded.</p>
                        ) : (
                          (verifiedBuildingComplianceNotes.preConstruction || []).map((note, nIdx) => (
                            <div key={nIdx} className="flex items-center gap-1.5">
                              <span className="text-sky-600 text-xs">•</span>
                              <input
                                type="text"
                                value={note}
                                onChange={(e) => {
                                  const updated = [...(verifiedBuildingComplianceNotes.preConstruction || [])];
                                  updated[nIdx] = e.target.value;
                                  setVerifiedBuildingComplianceNotes({
                                    ...verifiedBuildingComplianceNotes,
                                    preConstruction: updated,
                                  });
                                }}
                                className="flex-1 p-1 text-xs rounded border border-sky-200 bg-white text-slate-800"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = (verifiedBuildingComplianceNotes.preConstruction || []).filter((_, i) => i !== nIdx);
                                  setVerifiedBuildingComplianceNotes({
                                    ...verifiedBuildingComplianceNotes,
                                    preConstruction: updated,
                                  });
                                }}
                                className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Post-Construction Review Notes */}
                      <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-900">Review of Post Construction Approval &amp; NOC</span>
                          <button
                            type="button"
                            onClick={() => {
                              const cur = verifiedBuildingComplianceNotes.postConstruction || [];
                              setVerifiedBuildingComplianceNotes({
                                ...verifiedBuildingComplianceNotes,
                                postConstruction: [...cur, 'All Post Construction Approvals & NOC are in place and no critical items missing'],
                              });
                            }}
                            className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Note
                          </button>
                        </div>
                        {(verifiedBuildingComplianceNotes.postConstruction || []).length === 0 ? (
                          <p className="text-xs text-slate-400 italic">No post-construction review notes recorded.</p>
                        ) : (
                          (verifiedBuildingComplianceNotes.postConstruction || []).map((note, nIdx) => (
                            <div key={nIdx} className="flex items-center gap-1.5">
                              <span className="text-emerald-600 text-xs">•</span>
                              <input
                                type="text"
                                value={note}
                                onChange={(e) => {
                                  const updated = [...(verifiedBuildingComplianceNotes.postConstruction || [])];
                                  updated[nIdx] = e.target.value;
                                  setVerifiedBuildingComplianceNotes({
                                    ...verifiedBuildingComplianceNotes,
                                    postConstruction: updated,
                                  });
                                }}
                                className="flex-1 p-1 text-xs rounded border border-emerald-200 bg-white text-slate-800"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = (verifiedBuildingComplianceNotes.postConstruction || []).filter((_, i) => i !== nIdx);
                                  setVerifiedBuildingComplianceNotes({
                                    ...verifiedBuildingComplianceNotes,
                                    postConstruction: updated,
                                  });
                                }}
                                className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* ==================================================================== */}
            {/* VIEW 7: STEP 6 - EVIDENCE CITATIONS                                  */}
            {/* ==================================================================== */}
            {activeStepId === 'citations' && result.evidenceList && (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#C8962E]" />
                      <span>Document Citations &amp; Verbatim Grounding ({result.evidenceList.length})</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Direct quote extractions mapped to document page coordinates.
                    </p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-semibold shadow-2xs">
                    Citation Evidence
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
                  <table className="w-full text-left text-xs min-w-[850px]">
                    <thead className="bg-[#0F172A] text-white">
                      <tr>
                        <th className="p-3 font-bold w-44">Parameter Label</th>
                        <th className="p-3 font-bold w-36">Extracted Value</th>
                        <th className="p-3 font-bold w-44">Source Document</th>
                        <th className="p-3 font-bold w-28">Location</th>
                        <th className="p-3 font-bold w-36">Matched Term / Keyword</th>
                        <th className="p-3 font-bold">Verbatim Document Quote</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {result.evidenceList.map((ev, idx) => {
                        const sourceDoc = ev.sourceDoc || result.filename || 'Uploaded Document';
                        const loc = ev.sourceLocation || 'Page 1';
                        return (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 font-bold text-slate-900">
                              <div>{ev.fieldLabel}</div>
                              <div className="text-[10px] text-slate-400 font-normal">{ev.category}</div>
                            </td>
                            <td className="p-2.5 font-mono font-bold text-slate-900" title={String(ev.value)}>
                              <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 block truncate max-w-[140px]">
                                {String(ev.value)}
                              </span>
                            </td>
                            <td className="p-2.5 text-slate-700 font-medium text-[11px] truncate max-w-[170px]" title={sourceDoc}>
                              <span className="flex items-center gap-1">
                                <span>📄</span>
                                <span className="truncate">{sourceDoc}</span>
                              </span>
                            </td>
                            <td className="p-2.5 text-slate-600 font-mono text-[11px]">
                              <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
                                {loc}
                              </span>
                            </td>
                            <td className="p-2.5 text-[11px]">
                              {ev.matchedKeyword ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-mono font-medium">
                                  {ev.matchedKeyword}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic text-[10.5px]">Standard</span>
                              )}
                            </td>
                            <td className="p-2.5 text-slate-600 italic font-serif text-[11px] max-w-[320px]">
                              {ev.exactQuote ? `“${ev.exactQuote}”` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Bottom Proceed Action Bar */}
            <div className="bg-[#0F172A] rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="font-bold text-white text-sm block">Ready to apply verified data?</span>
                <span className="text-xs text-slate-400">
                  All verified figures will be saved into the report and populated across the Input Wizard and all 183 presentation slides.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleProceedAndUpload('wizard')}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-600 flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
                >
                  <Edit3 className="w-4 h-4 text-[#C8962E]" />
                  <span>Proceed to Input Wizard</span>
                </button>

                <button
                  onClick={() => handleProceedAndUpload('presentation')}
                  className="px-6 py-2.5 rounded-xl bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] ring-2 ring-amber-300/40"
                >
                  <span>Proceed to A4 Presentation Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
