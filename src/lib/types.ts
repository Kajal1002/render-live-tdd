// ==========================================
// EVIDENCE-DRIVEN TDD TYPES FOR VVA DESIGN STUDIO
// ==========================================

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';
export type FieldStatus = 'Available' | 'Not Available' | 'Not Applicable' | 'Not Verified' | 'Awaiting Document' | 'Unknown';
export type RiskLevel = 'High' | 'Medium' | 'Low' | 'For Information' | 'Informational';
export type RiskType = 'Compliance' | 'Code' | 'Fire' | 'Structural' | 'Electrical' | 'Mechanical' | 'Maintenance' | 'Safety' | 'Operational';
export type PriorityLevel = 'Immediate (Life Safety & Statutory)' | 'Short Term (0 - 6 Months)' | 'Long Term (6 - 24 Months)' | 'Good to have / Upgradation';
export type ComplianceStatus = 'YES' | 'NO' | 'NA' | 'Not Verified';
export type CostTimeframe = 'Immediate' | 'Short Term' | 'Long Term' | 'Good to have / Upgradation';
export type CostType = 'CAPEX' | 'OPEX';

export interface EvidenceSource {
  sourceType: 'Direct Measurement' | 'Official Document' | 'Testing Report' | 'Nameplate Record' | 'Client Provided' | 'External API' | 'AI Inference';
  documentName?: string;
  pageNumber?: number | string;
  verifiedAt?: string;
  confidence: ConfidenceLevel;
  notes?: string;
}

export interface FactRecord<T> {
  value: T;
  status: FieldStatus;
  evidence?: EvidenceSource;
}

// 1. Project Identity
export interface ProjectIdentity {
  id: string;
  projectName: string;
  propertyName: string;
  propertyType: string;
  propertySubtype?: string;
  fullAddress: string;
  plotNumber?: string;
  surveyKhasraNumber?: string;
  locality: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  currentStatus: 'Operational' | 'Under Construction' | 'Partially Operational' | 'Vacant' | 'Redevelopment' | 'Other';
}

// 2. Property & Building Specs
export interface FloorLevelItem {
  id: string;
  slNo: number;
  floorLevel: string;
  floorNomenclature: string;
}

export interface FloorRecord {
  id: string;
  floorName: string;
  floorLevel: number;
  approvedAreaSqFt: number;
  approvedAreaSqM?: number;
  surveyAreaSqFt: number;
  surveyAreaSqM?: number;
  leasableAreaSqFt?: number;
  leasableAreaSqM?: number;
  isFarOnly?: boolean;
  levelElevation?: string;
  floorNomenclature?: string;
  usage: string;
  remarks: string;
}

export interface PropertyBuilding {
  plotAreaSqFt: number;
  sitePlotAreaSqFt?: number;
  propertyType?: string;
  builtUpAreaSqFt: number;
  carpetAreaSqFt: number;
  leasableAreaSqFt: number;
  commonAreaSqFt: number;
  buildingBlocksCount: number;
  basementCount: number;
  groundFloorCount: number;
  upperFloorsCount: number;
  terraceCount: number;
  buildingHeightMeters: number;
  typicalFloorHeightMeters: number;
  parkingAreaSqFt: number;
  parkingCapacityCars: number;
  floorRecords: FloorRecord[];
  floorLevelSchedule?: FloorLevelItem[];
  areaStatementObservations?: string[];
  buaDifferenceNote?: string;
  rampSlope?: string;
  completionDrawingYear?: string;
  developmentScheme?: string;
  constructedScope?: string;
  generalObservationsCustom?: string[];
  buaType?: 'generic' | 'far_only';
  buaIsFarOnly?: boolean;
}

// 3. Property Usage Multi-select
export type PropertyUsageType =
  | 'Retail'
  | 'Mall'
  | 'Office'
  | 'Residential'
  | 'Hotel'
  | 'Hospital'
  | 'Industrial'
  | 'Warehouse'
  | 'Mixed-use'
  | 'Multiplex'
  | 'Food Court'
  | 'Restaurant'
  | 'Institutional'
  | 'Other';

// 4. Client / Assignment
export interface ClientAssignment {
  owner: string;
  developer: string;
  clientName: string;
  appointedConsultant: string;
  assignmentReference: string;
  assignmentPurpose: string;
  transactionPurpose?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
}

// 5. Inspection Details
export interface InspectionDetails {
  inspectionStartDate: string;
  inspectionEndDate: string;
  leadInspector: string;
  teamMembers: Array<{ role: string; name: string }>;
  inspectionMethods: string[];
}

// 6. Documents & Evidence Dropzone
export type DocumentCategory =
  | 'Approved Drawings'
  | 'Sanction Plans'
  | 'Completion Certificate'
  | 'Occupancy Certificate'
  | 'Fire NOC'
  | 'Electrical Safety NOC'
  | 'Lift Certificates'
  | 'AMC Contracts'
  | 'Warranty Documents'
  | 'Testing Reports'
  | 'Asset Registers'
  | 'Structural Drawings'
  | 'MEP Drawings'
  | 'Environmental Documents'
  | 'Water/Sewer Approvals'
  | 'Other';

export interface CategorizedDocument {
  id: string;
  category: DocumentCategory;
  fileName: string;
  fileSize?: string;
  uploadDate: string;
  status: 'Verified' | 'Pending Verification' | 'Rejected';
  extractedFactsCount: number;
  evidenceNotes?: string;
  fileUrl?: string;
  placementTarget?: string;
  placementLabel?: string;
  targetSection?: string;
}

// 7. Verified Location & Map
export interface ConnectivityPoint {
  id: string;
  type: 'road' | 'metro' | 'railway' | 'airport' | 'bus';
  name: string;
  distanceKm: string;
  travelTime?: string;
  lat?: number;
  lng?: number;
  color?: string;
  verifiedSource?: string;
  travelMode?: 'walking' | 'transit' | 'driving' | 'railway';
  walkwayAvailable?: boolean;
  routeSummary?: string;
  customDescription?: string;
  routePolyline?: string;
}

export interface NearbyMetroAlternative {
  name: string;
  line: string;
  lat: number;
  lng: number;
  distanceKm: number;
  formattedDistance: string;
}

export interface DynamicTransitResponse {
  h3Cell: string;
  source: 'cache' | 'dynamic_geospatial_pipeline';
  metro: {
    primary: ConnectivityPoint | null;
    nearbyAlternatives: NearbyMetroAlternative[];
  };
  railway: ConnectivityPoint | null;
  road: ConnectivityPoint | null;
  airport: ConnectivityPoint | null;
  bus: ConnectivityPoint | null;
}

export interface VerifiedLocation {
  lat: number;
  lng: number;
  formattedAddress: string;
  isConfirmed: boolean;
  geocodedSource?: string;
  retrievalTimestamp?: string;
  transitPoints: ConnectivityPoint[];
  mapZoom?: number;
  zoomScale?: number;
  panX?: number;
  panY?: number;
}

// 8. Systems Presence
export interface SystemsPresence {
  electrical: boolean;
  dg: boolean;
  transformers: boolean;
  htPanels: boolean;
  ltPanels: boolean;
  apfc: boolean;
  hvac: boolean;
  chillers: boolean;
  ahus: boolean;
  coolingTowers: boolean;
  plumbing: boolean;
  wtp: boolean;
  ro: boolean;
  stp: boolean;
  fireFighting: boolean;
  fireAlarm: boolean;
  elevators: boolean;
  escalators: boolean;
  bms: boolean;
  cctv: boolean;
  intercom: boolean;
  paSystem: boolean;
  solar: boolean;
  lightningProtection: boolean;
  gasBank: boolean;
}

// 9. Equipment Inventory
export interface UniversalEquipmentItem {
  id: string;
  category: 'Electrical' | 'HVAC' | 'Plumbing' | 'Fire' | 'Vertical Transportation' | 'BMS / ELV' | 'Structure';
  name: string;
  tag: string;
  location: string;
  make: string;
  model: string;
  serialNumber?: string;
  yearOfInstallation: number;
  capacity: string;
  quantity: number;
  operationalStatus: 'Operational' | 'Standby' | 'Non-Operational' | 'Decommissioned';
  condition: 'Good' | 'Fair' | 'Poor';
  warranty: boolean;
  warrantyExpiry?: string;
  statutoryApproval: boolean | 'NA';
  approvalValidUntil?: string;
  maintenanceRecord: boolean;
  lastMaintenanceDate?: string;
  amcContract: boolean;
  amcExpiry?: string;
  testingDone: boolean;
  testDate?: string;
  testResult?: string;
  remainingUsefulLifeYears: number;
  photoUrl?: string;
  remarks?: string;
}

// 10. Unified Observations
export interface UnifiedObservation {
  id: string;
  slNo: number;
  discipline: 'Architecture' | 'Structure' | 'Civil & Waterproofing' | 'Facade & Glazing' | 'Electrical' | 'HVAC' | 'Plumbing / PHE' | 'Fire & Life Safety' | 'Elevators / Escalators' | 'BMS & Security';
  subSystem?: string;
  location: string;
  floor?: string;
  roomArea?: string;
  inspectionDate: string;
  observationText: string;
  condition: 'Good' | 'Fair' | 'Poor';
  risk: RiskLevel;
  riskColor?: string;
  sectionCode?: string;
  riskType: RiskType;
  complianceImpact?: string;
  recommendation: string;
  priority: PriorityLevel;
  estimatedCostINR: number;
  costType: CostType;
  timeframe: CostTimeframe;
  photos: string[];
  beforePhoto?: string;
  afterPhoto?: string;
  evidenceDocRef?: string;
  inspector?: string;
  confidence: ConfidenceLevel;
}

// 11. Accessibility Checklist
export interface AccessibilityItem {
  id: string;
  category: 'ENTRANCES' | 'CORRIDORS' | 'LIFTS' | 'TOILETS' | 'PARKING' | 'SIGNAGE' | 'RAMPS';
  slNo: number;
  question: string;
  status: 'YES' | 'NO' | 'NA';
  measurementOrFinding: string;
  remarks: string;
}

// 12. Universal Cost Item
export interface UniversalCostItem {
  id: string;
  slNo: number;
  discipline: string;
  category: 'Immediate (Life Safety & Statutory)' | 'Short Term (0 - 6 Months)' | 'Long Term (6 - 24 Months)' | 'Good to have / Upgradation' | 'Architecture' | 'Structure' | 'Electrical' | 'HVAC' | 'Fire Fighting' | 'PHE' | 'Vertical Transportation' | 'BMS/ELV' | 'Approval' | 'Other';
  description: string;
  quantity?: number;
  unit?: string;
  unitRateINR?: number;
  materialCostINR?: number;
  labourCostINR?: number;
  totalEstimatedCostINR?: number;
  estimatedCostINR?: number;
  costSource?: string;
  rateDate?: string;
  type?: CostType;
  timeframe?: CostTimeframe;
  priority?: 'High' | 'Medium' | 'Low';
  taxIncluded?: boolean;
  contingencyPercent?: number;
  confidence?: ConfidenceLevel;
}

// 13. Abbreviations
export interface AbbreviationItem {
  abbr: string;
  full: string;
  category: 'Civil' | 'MEP' | 'Electrical' | 'Statutory' | 'General';
  isAutoExtracted?: boolean;
}

export interface ScopePillar {
  id: string;
  title: string;
  category: string;
  items: string[];
  description?: string;
  icon?: string;
  footerNote?: string;
}

// 14. Report Metadata
export interface ReportMetadata {
  id: string;
  projectName: string;
  propertyType: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  buildingHeightMeters: number;
  floorConfiguration: string;
  clientName: string;
  consultantName: string;
  companyName?: string;
  consultantLogoUrl?: string;
  clientLogoUrl?: string;
  inspectionDateRange: string;
  reportDate: string;
  reportVariant: string;
  coverPhotoUrl?: string;
  tocPhotoUrl?: string;
  sectionPhotos?: Record<string, string>;
  selectedSections: string[];
  scopePillars?: ScopePillar[];
  scopePoints?: string[];
  scopeFormat?: 'pillars' | 'points';
  reportRefNumber?: string;
  inspectionDate?: string;
  hasToggledCompliance?: boolean;
}

export type ProjectMetadata = ReportMetadata;

// Layout Markers
export interface LayoutMarker {
  id: string;
  label: string;
  type?: 'entry' | 'exit' | 'parking' | 'transformer' | 'dg' | 'chiller' | 'stp' | 'energy_center' | 'complex' | 'frontage' | 'other' | string;
  xPercent: number;
  yPercent: number;
  color?: string;
  description?: string;
}

export type AnnotatedLayoutMarker = LayoutMarker;

export interface BoundaryPoint {
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
}

export interface CalloutPin {
  id: number;
  label?: string;
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  noteIndex?: number;
}

// Historical Imagery
export interface HistoricalImageryItem {
  id: string;
  dateLabel: string;
  year?: number;
  imageUrl: string;
  source: string;
  areaReviewed: string;
  observedChange: string;
  confidence: ConfidenceLevel;
  isAvailable: boolean;
  notes?: string[];
  boundaryPoints?: BoundaryPoint[];
  pins?: CalloutPin[];
  sensor?: string;
  acquisitionDate?: string;
  resolution?: string;
  releaseNum?: number;
}

export type TimelineMilestone = HistoricalImageryItem;

// Backward-compatible types for slides
export interface RiskObservation {
  id: string;
  slNo: number;
  sectionCode?: string;
  section?: string;
  description?: string;
  wayForward?: string;
  risk?: 'High' | 'Medium' | 'Low' | 'For Information' | string;
  riskColor?: string;
  discipline?: string;
  system?: string;
  location?: string;
  observation?: string;
  riskRating?: 'High' | 'Medium' | 'Low' | 'For Information' | string;
  riskType?: string;
  recommendation?: string;
  estimatedCostINR?: number;
}

export interface DefectObservation {
  id: string;
  slNo: number;
  category: string;
  location: string;
  issue: string;
  recommendation: string;
  criticality: 'High' | 'Medium' | 'Low' | string;
  photos: string[];
  beforePhoto?: string;
  afterPhoto?: string;
}

export interface TransformerSpecs {
  id: string;
  tag: string;
  location: string;
  make: string;
  type: string;
  year: number;
  condition: string;
  voltage?: string;
  voltageTransformation?: string;
  capacity?: string;
  totalUnits?: string;
}

export interface PowerQualityReading {
  id: string;
  parameter?: string;
  measured?: string;
  standard?: string;
  status?: 'Compliant' | 'Non-Compliant' | 'Moderate Risk' | string;
  location?: string;
  voltage?: string;
  thdvPercent?: string;
  current?: string;
  kw?: string;
  kva?: string;
  powerFactor?: string;
}

export interface MonthlyConsumption {
  month: string;
  maxDemandKva: number;
  unitsConsumedKwh: number;
  feeder1_kwh?: number;
  feeder2_kwh?: number;
}

export interface ChillerRunningTest {
  id: string;
  make: string;
  capacity: string;
  refrigerant: string;
  type: string;
  year: number;
  operational: boolean;
  condition: string;
  tag?: string;
  chillerTag?: string;
  dischargeTempF?: string;
  fullLoadCurrentPercent?: string;
  condenserWaterInTempF?: string;
  condenserWaterOutTempF?: string;
  chilledWaterOutTempF?: string;
  tonnage?: string;
}

export interface AHUSpec {
  id: string;
  location: string;
  cfm: number;
  motorKw: number;
  vfdProvided: boolean;
  condition: string;
  tag?: string;
  make?: string;
  capacityCfm?: string | number;
  staticPressureMmwg?: string | number;
  filterCondition?: string;
}

export interface ElevatorEscalatorSpec {
  id: string;
  type: string;
  make: string;
  capacity: string;
  speed: string;
  status: string;
  tag?: string;
  conditionNotes?: string;
  hasARD?: boolean | string;
  hasIntercom?: boolean | string;
  hasSmokeDetectorMachineRoom?: boolean | string;
  ard?: string;
  intercom?: string;
}

export interface FireSystemItem {
  id: string;
  capacity: string;
  status: string;
  system?: string;
  location?: string;
  item?: string;
  description?: string;
  statusNotes?: string;
}

export interface AMCContractRecord {
  id: string;
  slNo?: number;
  equipment?: string;
  systemDetails?: string;
  equipmentCount?: string;
  vendor?: string;
  vendorName?: string;
  type?: string;
  contractType?: string;
  validTill?: string;
  effectiveTill?: string;
  contractNo?: string;
  status?: string;
  remarks?: string;
}

export interface BuildingComplianceItem {
  id: string;
  sn: number;
  complianceDetails: string;
  particulars?: string;
  authority?: string;
  refNo: string;
  effectiveFrom: string;
  effectiveTill: string;
  remark: string;
  status?: 'Valid' | 'Expired' | 'Under Renewal' | 'Not Available' | 'Awaiting Document';
  stage?: 'Pre-Construction' | 'Post-Construction' | 'Operational' | 'General';
  category?: string;
  sourceDoc?: string;
  sourceLocation?: string;
  matchedKeyword?: string;
}

// Client Document & Information Requisition Checklist
export type ChecklistRequirementLevel = 'Must Have' | 'Good to have' | 'Standard';
export type ChecklistItemStatus = 'Received' | 'Not Received' | 'Not Applicable' | 'Under Preparation' | 'Partially Received';

export interface ClientChecklistItem {
  id: string;
  category: string;
  subCategory?: string;
  wizardStepId: string;
  slNo: string;
  particulars: string;
  requirement: ChecklistRequirementLevel;
  status: ChecklistItemStatus;
  remark: string;
  submittedDocumentName?: string;
  dateProvided?: string;
  clientNotes?: string;
}

export interface EquipmentSummaryRow {
  id: string;
  slNo: number;
  group?: 'ELEC_1' | 'ELEC_2' | 'FIRE' | 'PLUMB_1' | 'PLUMB_2' | 'HVAC' | 'BMS' | string;
  headerColLabel?: 'Equipment' | 'System';
  discipline: string;
  equipment: string;
  capacity?: string;
  quantity?: string;
  make?: string;
  year?: number;
  condition?: 'Good' | 'Fair' | 'Poor';
  usefulLifeLeftYears?: number;
  amcStatus?: 'Active' | 'Expired' | 'No AMC';
  statutoryApproval?: string | boolean;
  maintenanceRecord?: string | boolean;
  visualInspection?: string | boolean;
  warranty?: string | boolean;
  details?: string;
  remarks?: string;
}

export type AMCEntry = AMCContractRecord;
export type CostItem = UniversalCostItem;

export type CustomSlideLayout =
  | 'observation'
  | 'before_after'
  | 'full_image'
  | 'text_note'
  | 'blank'
  | 'one_column'
  | 'two_columns'
  | 'comparison'
  | 'table'
  | 'photo_grid';

// Custom Slide
export interface CustomSlide {
  id: string;
  title: string;
  subtitle?: string;
  sectionNumber: string;
  layout: CustomSlideLayout;
  sortOrder?: number;
  content: {
    text?: string;
    bullets?: string[];
    photos?: string[];
    beforePhoto?: string;
    afterPhoto?: string;
    tableHeaders?: string[];
    tableRows?: string[][];
    badgeText?: string;
    issue?: string;
    recommendation?: string;
    location?: string;
    category?: string;
    criticality?: string;
    imageUrl?: string;
    caption?: string;
  };
}

export interface BoundaryDevelopmentImagery {
  topTitle?: string;
  bottomTitle?: string;
  topImages?: (string | null)[];
  bottomImages?: (string | null)[];
  viewMode?: 'interactive' | 'static';
  googleApiKey?: string;
}

export interface ArchEntranceObservationPage {
  id: string;
  heading: string;
  photoUrl: string;
  captionBoldPrefix: string;
  captionText: string;
  drawingUrl: string;
  calloutLabel?: string;
  calloutPosition?: 'top' | 'bottom-right' | 'right' | 'left' | 'bottom' | 'none';
  showCompass?: boolean;
}

export interface FireCircleDiagramItem {
  id: string;
  title: string;
  imageUrl: string;
  topCalloutText?: string;
  bottomCalloutText?: string;
  showBlueCircleOverlay?: boolean;
  hasTopLeftViolationBox?: boolean;
}

export interface ToiletFitmentRow {
  id: string;
  floor: string;
  groupOfOccupancy: string;
  toiletM: string;
  toiletF: string;
  toiletHCap: string;
  toiletTotal: string;
  area: string;
  fixedSeating: string;
  occFactor: string;
  occupancy: string;
  noOfPersons: string;
  malePopulation: string;
  maleToiletsReq: string;
  femalePopulation: string;
  femaleToiletsReq: string;
  totalToiletsReq: string;
  shortfall: string;
}

export interface ToiletFitmentCalculation {
  buildingCategoryLine?: string;
  occupanciesHeaderLine?: string;
  mixedOccupanciesLine?: string;
  occupancyItems?: string[];
  tableHeaderLine1?: string;
  tableHeaderLine2?: string;
  rows: ToiletFitmentRow[];
  inferenceText?: string;
}

export interface ArchPhotoGridItem {
  id: string;
  imageUrl: string;
  caption: string;
  spanTwoColumnsCaption?: boolean;
  rotateDeg?: number;
}

export interface ArchPhotoObservationPage {
  id: string;
  slideNumber: number;
  footerPageNumber: number;
  heading: string;
  category: string;
  gridRows?: number;
  gridCols?: number;
  items: ArchPhotoGridItem[];
}

export interface RPwDCheckItem {
  id: string;
  slNo: number;
  question: string;
  status: 'YES' | 'NO' | 'NA' | 'NONE' | string;
  remarks?: string;
}

export interface RPwDCheckSection {
  id: string;
  title: string;
  columnsMode: '4col' | '6col' | string;
  items: RPwDCheckItem[];
}

export interface RPwDCheckPage {
  id: string;
  slideNumber: number;
  enabled?: boolean;
  hasHeroBanner?: boolean;
  bannerTitle?: string;
  bannerSubtitle?: string;
  bannerDescription?: string;
  bannerImageUrl?: string;
  sections: RPwDCheckSection[];
}

export interface CivilCostRow {
  id: string;
  slNo: string;
  particulars: string;
  immediately: number | null;
  goodToHave: number | null;
  directTotal?: number | null;
}

export interface MepCostRow {
  id: string;
  slNo: string;
  particulars: string;
  capex: number | null;
  opex: number | null;
  isHeaderRow?: boolean;
}

export interface StandardCostAssessmentData {
  civilRows: CivilCostRow[];
  civilContingencyPercent: number;
  civilAutoContingency: boolean;
  civilManualContingencyImm?: number | null;
  civilManualContingencyGood?: number | null;
  mepRows: MepCostRow[];
  mepContingencyPercent: number;
  mepAutoContingency: boolean;
  mepManualContingencyCapex?: number | null;
  mepManualContingencyOpex?: number | null;
}

// 13. Section 04: MEP Electrical, DG & ELV System Data
export interface PowerConsumptionItem {
  id: string;
  area: string;
  kwh: number | string;
  percentage?: number | string;
}

export interface DesignLoadRow {
  id: string;
  month: string;
  maxDemandKva: number | string;
  totalEnergyKvah: number | string;
  sanctionedLoadKva: number | string;
  demandPercentage?: number | string;
}

export interface TransformerDetailItem {
  id: string;
  tag?: string;
  type?: string;
  voltageRatio?: string;
  capacity?: string;
  rating?: string;
  vendor?: string;
  location?: string;
  make?: string;
  installationYear?: string;
  cooling?: string;
  status: string;
  windingMaterial?: string;
  vectorGroup?: string;
  specs?: Array<{
    id: string;
    key: string;
    value: string;
  }>;
}

export interface MepParagraphBlock {
  id: string;
  title: string;
  content: string;
  bullets?: string[];
  image?: string;
  highlightText?: string;
  note?: string;
}

export interface CustomMepTable {
  id: string;
  title: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface MepGraphImageItem {
  id: string;
  title: string;
  imageUrl: string;
  description?: string;
  category?: string;
}

export interface MepPhotoItem {
  id: string;
  imageUrl: string;
  caption: string;
  description?: string;
  badge?: string;
}

export type MepImageGridLayout =
  | '1_col_split'
  | '1_col_full'
  | '2_col'
  | '3_col'
  | '4_col_grid'
  | '4_col_row';

export interface MepGraphMetric {
  label: string;
  value: string;
}

export type MepBlockType =
  | 'paragraph'
  | 'bullet_points'
  | 'image'
  | 'photo_grid'
  | 'table'
  | 'graph_image';

export interface MepPageBlock {
  id: string;
  type: MepBlockType;
  title?: string;
  subtitle?: string;

  // Grid layout for images / photos
  gridLayout?: MepImageGridLayout;

  // Paragraph block
  text?: string;
  highlightText?: string;
  highlightType?: 'warning' | 'info' | 'success';

  // Bullet points
  bullets?: string[];

  // Image block
  imageUrl?: string;
  imageCaption?: string;
  imageDescription?: string;
  badge?: string;

  // Photo grid (2 or 4 photos)
  photos?: MepPhotoItem[];

  // Table block
  tableHeaders?: string[];
  tableRows?: string[][];
  tableNote?: string;

  // Graph image block
  graphImageUrl?: string;
  graphTitle?: string;
  graphDescription?: string;
  graphMetrics?: MepGraphMetric[];
}

export interface DynamicMepPage {
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  imageGridLayout?: MepImageGridLayout;
  blocks: MepPageBlock[];
}

export interface PowerConsumptionChartSeries {
  name: string;
  color?: string;
  values: number[];
  unit?: string;
}

export interface PowerConsumptionChartItem {
  id: string;
  title: string;
  subtitle?: string;
  chartType?: 'line' | 'bar' | 'image';
  image?: string;
  labels?: string[];
  series?: PowerConsumptionChartSeries[];
  yAxisLabel?: string;
  conclusion: string;
}

export interface TransformerAuditRow {
  id: string;
  particulars: string;
  status: string;
  category?: string;
}

export interface TransformerDetailedAuditItem {
  id: string;
  tag: string;
  title: string;
  subtitle?: string;
  introText?: string;
  totalUnits?: string;
  rows: TransformerAuditRow[];
}

export interface TransformerPhotoItem {
  id: string;
  title: string;
  imageUrl: string;
  caption?: string;
  description?: string;
}

// --- Slides 70 to 145 Electrical Modules Types ---

export interface MepPowerQualityRow {
  id: string;
  location: string;
  voltage: string;
  thdv: string;
  current: string;
  thdi: string;
  kw: string;
  kva: string;
  pf: string;
}

export interface MepPowerQualityWaveformItem {
  id: string;
  transformer: string;
  parameter: string;
  imageUrl: string;
  caption?: string;
}

export interface MepPowerQualityData {
  introText?: string;
  meterImage?: string;
  observations?: string[];
  recommendations?: string;
  criticalFinding?: string;
  summaryRows: MepPowerQualityRow[];
  waveformImages?: MepPowerQualityWaveformItem[];
}

export interface MepDGSetItem {
  id: string;
  tag: string;
  capacity: string;
  engineMake: string;
  model: string;
  engineNo?: string;
  maxLoad?: string;
  alternatorEnclosure?: string;
  insulationClass?: string;
  alternatorMake?: string;
  location?: string;
  yearOfInstallation?: string;
  runningHours?: string;
  cumulativeKwh?: string;
  busDuctCable?: string;
  batteryReplacementDate?: string;
  lastBCheckDone?: string;
  earthing?: string;
  serviceRecords?: string;
  status?: string;
  remark?: string;
  imageUrl?: string;
}

export interface MepCondenserPumpItem {
  id: string;
  tag: string;
  capacity: string;
  make: string;
  feedingDg: string;
  status: string;
  remark?: string;
  imageUrl?: string;
}

export interface MepCoolingTowerItem {
  id: string;
  tag: string;
  location: string;
  status: string;
  comments?: string;
  imageUrl?: string;
}

export interface MepChecklistRow {
  slNo: string;
  description: string;
  comments: string[];
}

export interface MepDGAuxiliariesData {
  dgSetsIntro?: string;
  dgCapacitySummary?: string;
  dgGrapNote?: string;
  dgCaqmDirective?: string;
  dgRecommendation?: string;
  dgSets: MepDGSetItem[];
  condenserPumpsIntro?: string;
  condenserOverviewPhoto?: string;
  condenserPumps: MepCondenserPumpItem[];
  pipelineConditionText?: string;
  pipelinePhotos?: MepPhotoItem[];
  coolingTowersIntro?: string;
  coolingTowersRecommendation?: string;
  coolingTowers?: MepCoolingTowerItem[];
  coolingTower1Status?: {
    tag: string;
    location: string;
    status: string;
    photo: string;
  };
  coolingTowersChecklist?: MepChecklistRow[];
  coolingTowersPhotos?: MepPhotoItem[];
  ventilationText?: string;
  ventilationRecommendation?: string;
  ventilationChecklist?: MepChecklistRow[];
  ventilationPhotos?: MepPhotoItem[];
  fuelStorageText?: string;
  fuelStorageObservations?: string[];
  fuelStoragePhotos?: MepPhotoItem[];
}

export interface MepLVPanelItem {
  id: string;
  name: string;
  location: string;
  make: string;
  busbar: string;
  feederSpecs?: string;
  condition?: string;
  photos?: MepPhotoItem[];
}

export interface MepLVGeneralSpecItem {
  slNo: string;
  description: string;
  particulars: string;
}

export interface MepLVFeederItem {
  slNo: string;
  description: string;
  feederName: string;
  currentRating: string;
  breakerType: string;
  faultRating: string;
  makeModel: string;
  condition: string;
  indicatingLamps: string;
  operatingHandle: string;
  specialComments?: string;
}

export interface MepLVPanelDetailedItem {
  panelName: string;
  equipmentDescription?: string[];
  generalSpecs: MepLVGeneralSpecItem[];
  feeders: MepLVFeederItem[];
  photos: MepPhotoItem[];
}

export interface MepLVPanelsData {
  introText?: string;
  protectionStatus?: string;
  panels?: MepLVPanelItem[];
  mainLT?: MepLVPanelDetailedItem;
  dgSync?: MepLVPanelDetailedItem;
  hvac?: MepLVPanelDetailedItem;
  mall?: MepLVPanelDetailedItem;
  sldTitle?: string;
  sldImageUrl?: string;
  sldNotes?: string[];
}

export interface MepThermalScanItem {
  id: string;
  srNo?: number;
  panelDetail?: string;
  panelFeeder?: string;
  ambientTempC?: number | string;
  tempC?: number | string;
  thermalImageUrl?: string;
  observation?: string;
  suggestedAction?: string;
  severity?: 'Normal' | 'Alert' | 'High' | 'Severe' | 'Critical';
  tempColor?: string;

  // Legacy / alternate compatibility properties
  panelTag?: string;
  location?: string;
  maxTempC?: number;
  deltaT?: number;
  phaseOrComponent?: string;
  irImageUrl?: string;
  visualImageUrl?: string;
  recommendation?: string;
}

export interface MepThermalInspectionData {
  introText?: string;
  summaryNormal?: number;
  summaryAlert?: number;
  summaryHigh?: number;
  summarySevere?: number;
  summaryCritical?: number;
  scanItems: MepThermalScanItem[];
}

export interface MepEarthPitItem {
  id: string;
  srNo?: number;
  slNo?: number;
  pitTag?: string;
  photoUrl?: string;
  reportImageUrl?: string;
  location: string;
  earthPitDetail?: string;
  pitDetail?: string;
  measuredResistance?: number;
  measuredOhms?: number;
  allowableLimitOhms?: number;
  status?: 'Pass' | 'Fail';
  testDate?: string;
  remark?: string;
  conditionRemark?: string;
}

export interface MepEarthResistanceData {
  introTitle?: string;
  introParagraph1?: string;
  introParagraph2?: string;
  introParagraph3?: string;
  diagramUrl?: string;
  diagramHeightCm?: number;
  diagramWidthCm?: number;
  items: MepEarthPitItem[];
}

export interface MepLuxScheduleItem {
  id: string;
  srNo: number;
  photoUrl: string;
  location: string;
  luxLevel: number | string;
  recommended: string;
  remark: string;
}

export type AnnotationShapeType = 'circle' | 'arrow' | 'rectangle' | 'text' | 'pen';

export interface ImageAnnotation {
  id: string;
  type: AnnotationShapeType;
  x: number; // percentage (0-100) or start x for arrow
  y: number; // percentage (0-100) or start y for arrow
  width?: number; // percentage (0-100) for circle/rect
  height?: number; // percentage (0-100) for circle/rect
  endX?: number; // percentage (0-100) for arrow
  endY?: number; // percentage (0-100) for arrow
  points?: Array<{ x: number; y: number }>; // percentage coordinates for pen
  text?: string;
  color?: string; // hex e.g. '#ED1B34'
  strokeWidth?: number; // in pixels (default 3.5)
}

export interface MepLuxLevelTestingData {
  introTitle?: string;
  introParagraph1?: string;
  introParagraph2?: string;
  introParagraph3?: string;
  luxMeterPhotoUrl?: string;
  items: MepLuxScheduleItem[];
  // Slide 136: East Atrium
  eastAtriumPhotoUrl?: string;
  eastAtriumCaption?: string;
  showEastAtriumAnnotations?: boolean;
  eastAtriumAnnotations?: ImageAnnotation[];
  // Slide 137: West Atrium (Top) & Front side of mall (Bottom)
  slide137TopPhotoUrl?: string;
  slide137TopCaption?: string;
  slide137TopAnnotations?: ImageAnnotation[];
  slide137BottomPhotoUrl?: string;
  slide137BottomCaption?: string;
  slide137BottomAnnotations?: ImageAnnotation[];
  // Slide 138: Entrance staircase (Top) & External pole lights (Bottom 2 photos)
  slide138TopPhotoUrl?: string;
  slide138TopCaption?: string;
  slide138TopAnnotations?: ImageAnnotation[];
  slide138BottomLeftPhotoUrl?: string;
  slide138BottomRightPhotoUrl?: string;
  slide138BottomCaption?: string;
}

export interface MepLuxTestItem {
  id: string;
  areaZone: string;
  measuredLux: number;
  standardLux: number;
  status: 'Compliant' | 'Non-Compliant' | 'Sub-optimal';
  observation?: string;
  imageUrl?: string;
}

export interface MepTestingAuditsData {
  earthTestIntro?: string;
  earthPits: MepEarthPitItem[];
  earthTestReportImages?: string[];
  luxTestIntro?: string;
  luxReadings: MepLuxTestItem[];
  luxObservationPhotos?: MepPhotoItem[];
  criticalObservation?: string;
}

export interface MepElectricalObservationItem {
  id: string;
  slNo: number;
  areaLocation?: string;
  issueObservation: string;
  nextStepRecommendation: string;
  criticality: 'High' | 'Medium' | 'Low' | 'NA' | string;
  imageUrl?: string;
  photoUrl?: string;
}

export interface MEPElectricalSectionData {
  enabled?: boolean;
  bannerTitle?: string;
  bannerImage?: string;
  introText?: string;
  designBasisText?: string;
  inspectionAreas?: string[];
  designStandardsText?: string;
  standardCodes?: string[];
  customIntroBlocks?: MepParagraphBlock[];

  distributionBlocks?: MepParagraphBlock[];
  cpcbNoiseImage?: string;

  powerConsumptionTitle?: string;
  consumptionRows: PowerConsumptionItem[];
  consumptionNotes?: string[];
  designLoadTitle?: string;
  designLoadDescription?: string;
  designLoadRows: DesignLoadRow[];

  conclusions?: string[];
  transformerIntro?: string;
  transformers: TransformerDetailItem[];
  sanctionedLoadKva?: number | string;
  dgSets?: Array<{ id: string; rating: string; vendor: string; status: string }>;
  graphImages?: MepGraphImageItem[];
  customTables?: CustomMepTable[];
  customPages?: DynamicMepPage[];

  // Slides 70 to 145 Modules
  consumptionCharts?: PowerConsumptionChartItem[];
  detailedTransformers?: TransformerDetailedAuditItem[];
  transformerPhotos?: TransformerPhotoItem[];
  powerQuality?: MepPowerQualityData;
  dgAuxiliaries?: MepDGAuxiliariesData;
  lvPanels?: MepLVPanelsData;
  thermalInspection?: MepThermalInspectionData;
  testingAudits?: MepTestingAuditsData;
  earthResistance?: MepEarthResistanceData;
  luxLevelTesting?: MepLuxLevelTestingData;
  electricalObservations?: MepElectricalObservationItem[];
  stpCapacityKld?: string;
  fireSetup?: string;
  hvacSetup?: string;
}

// Vertical Transportation (Lifts & Escalators - Slides 146 to 176)
export interface MepVTChecklistItem {
  srNo: string;
  check: string;
  status: string;
  remark?: string;
}

export interface MepVTPhotoEvidenceItem {
  id: string;
  caption: string;
  imageUrl: string;
  subtitle?: string;
}

export interface MepEscalatorUnit {
  id: string;
  unitName: string;
  location: string;
  environment?: string;
  manufacturer?: string;
  observations?: string[];
  checklistPart1: MepVTChecklistItem[];
  checklistPart2: MepVTChecklistItem[];
}

export interface MepLiftUnit {
  id: string;
  equipmentId: string;
  capacity: string;
  location: string;
  status: string;
  type: string;
  installationYear: string;
  level?: string;
  typeAndLevels?: string;
  observations?: string[];
  checklistPart1?: MepVTChecklistItem[];
  checklistPart2?: MepVTChecklistItem[];
  photos?: MepVTPhotoEvidenceItem[];
  isBreakdown?: boolean;
  motorCapacity?: string;
}

export interface MepVerticalTransportationData {
  enabled?: boolean;
  introTitle?: string;
  introParagraphs?: string[];
  introPhotos?: MepVTPhotoEvidenceItem[];
  escalators: MepEscalatorUnit[];
  escalatorPhotos?: MepVTPhotoEvidenceItem[];
  escalatorPhotos1?: MepVTPhotoEvidenceItem[];
  escalatorPhotos2?: MepVTPhotoEvidenceItem[];
  lifts: MepLiftUnit[];
  elevatorsCount?: number;
  escalatorsCount?: number;
  vendor?: string;
  details?: string;
  liftInspectorNote?: string;
  auditorNote?: string;
}

// Master Full Report Schema
export interface FullTDDReport {
  metadata: ReportMetadata;
  identity: ProjectIdentity;
  property: PropertyBuilding;
  usages: PropertyUsageType[];
  assignment: ClientAssignment;
  inspection: InspectionDetails;
  documents: CategorizedDocument[];
  location: VerifiedLocation;
  timelineMilestones: HistoricalImageryItem[];
  boundaryDevelopment?: BoundaryDevelopmentImagery;
  archEntrancePages?: ArchEntranceObservationPage[];
  fireCircleDiagrams?: FireCircleDiagramItem[];
  fireCircleInference?: string;
  toiletFitment?: ToiletFitmentCalculation;
  archPhotoObservationPages?: ArchPhotoObservationPage[];
  rpwdCheckPages?: RPwDCheckPage[];
  standardCostAssessment?: StandardCostAssessmentData;
  mepElectricalSection?: MEPElectricalSectionData;
  verticalTransportation?: MepVerticalTransportationData;
  systems: SystemsPresence;
  equipment: UniversalEquipmentItem[];
  observations: UnifiedObservation[];
  accessibilityChecklist: AccessibilityItem[];
  costAssessments: UniversalCostItem[];
  costItems?: any[];
  costs?: any[];
  abbreviations: AbbreviationItem[];
  scopePillars?: ScopePillar[];
  scopePoints?: string[];
  scopeFormat?: 'pillars' | 'points';
  buildingCompliance?: BuildingComplianceItem[];
  buildingComplianceNotes?: { preConstruction?: string[]; postConstruction?: string[] };
  clientChecklist?: ClientChecklistItem[];

  // Optional/Legacy arrays
  connectivityPoints?: ConnectivityPoint[];
  layoutMarkers?: LayoutMarker[];
  satelliteLayoutUrl?: string;
  sanctionedLoadKva?: number;
  maxDemandKva?: number;
  monthlyPowerData?: MonthlyConsumption[];
  transformers?: TransformerSpecs[];
  powerQuality?: PowerQualityReading[];
  chillers?: ChillerRunningTest[];
  ahus?: AHUSpec[];
  elevatorsEscalators?: ElevatorEscalatorSpec[];
  fireSystems?: FireSystemItem[];
  amcRecords?: AMCContractRecord[];
  customSlides?: CustomSlide[];
  riskObservations?: any[];
  architecturalDefects?: any[];
  mepDefects?: any[];
  equipmentSummaries?: any[];

  // Word-Style Rich-Text Slide Content Overrides (every slide line/word editable)
  slideRichOverrides?: Record<string, SlideRichOverride>;

  // AI Extraction Metadata & Field Provenance
  extractionMetadata?: {
    filename?: string;
    extractedAt?: string;
    modelUsed?: string;
    evidenceList?: any[];
    conflicts?: any[];
    missingFields?: any[];
    fieldProvenance?: Record<string, 'extracted' | 'user' | 'ai_synthesis'>;
  };
}

export interface SlideRichOverride {
  title?: string;
  subtitle?: string;
  html: string;
  updatedAt?: string;
}

export interface ValidationAuditResult {
  completenessScore: number;
  totalObservations: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  missingPhotosCount: number;
  missingDocsCount: number;
  warnings: string[];
  readinessStatus: 'Ready' | 'Needs Attention' | 'Incomplete';
}
