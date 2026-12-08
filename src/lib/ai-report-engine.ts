import { FullTDDReport, ValidationAuditResult, UnifiedObservation, UniversalCostItem, AbbreviationItem } from './types';

/**
 * Validates report completeness and evidence integrity.
 * Flags missing photos, unverified compliance, missing statutory documents, and rate anomalies.
 */
export function runValidationAudit(report: FullTDDReport): ValidationAuditResult {
  const warnings: string[] = [];
  let score = 100;

  // 1. Check Observations & Photos
  const totalObs = report.observations.length;
  const missingPhotos = report.observations.filter(
    (o) => !o.photos || o.photos.length === 0
  );
  if (missingPhotos.length > 0) {
    warnings.push(`${missingPhotos.length} defect observation(s) lack supporting site photographs.`);
    score -= missingPhotos.length * 4;
  }

  // 2. Check High Risk Items
  const highRisks = report.observations.filter((o) => o.risk === 'High');

  // 3. Check Critical Documents
  const criticalDocCategories = ['Fire NOC', 'Lift Certificates', 'Completion Certificate', 'Electrical Safety NOC'];
  const uploadedCategories = report.documents.map((d) => d.category);
  const missingDocs = criticalDocCategories.filter((c) => !uploadedCategories.includes(c as any));

  if (missingDocs.length > 0) {
    warnings.push(`Missing critical statutory document(s): ${missingDocs.join(', ')}.`);
    score -= missingDocs.length * 5;
  }

  // 4. Check Location Confirmation
  if (!report.location?.isConfirmed) {
    warnings.push('Property geocoded location has not been confirmed on the interactive map.');
    score -= 8;
  }

  // 5. Check Equipment Data
  const unverifiedEquipment = report.equipment.filter(
    (e) => e.statutoryApproval === 'NA' || !e.make || e.make === 'Unknown'
  );
  if (unverifiedEquipment.length > 0) {
    warnings.push(`${unverifiedEquipment.length} equipment asset(s) have incomplete nameplate / statutory approval details.`);
    score -= Math.min(10, unverifiedEquipment.length * 2);
  }

  // 6. Check Accessibility Compliance
  const unverifiedAccessibility = (report.accessibilityChecklist || []).filter(
    (a) => a.status === 'NO' || !a.measurementOrFinding
  );
  if (unverifiedAccessibility.length > 0) {
    warnings.push(`${unverifiedAccessibility.length} accessibility checklist item(s) require remedial attention.`);
    score -= 4;
  }

  const finalScore = Math.max(0, Math.min(100, score));
  let readinessStatus: 'Ready' | 'Needs Attention' | 'Incomplete' = 'Ready';
  if (finalScore < 70 || missingDocs.length > 2) {
    readinessStatus = 'Incomplete';
  } else if (finalScore < 90 || warnings.length > 0) {
    readinessStatus = 'Needs Attention';
  }

  return {
    completenessScore: finalScore,
    totalObservations: totalObs,
    highRiskCount: highRisks.length,
    mediumRiskCount: (report.observations || []).filter((o) => o.risk === 'Medium').length,
    lowRiskCount: (report.observations || []).filter((o) => o.risk === 'Low').length,
    missingPhotosCount: missingPhotos.length,
    missingDocsCount: missingDocs.length,
    warnings,
    readinessStatus,
  };
}

/**
 * Auto-synthesizes Executive Summary Table and High-Level Insights from validated observations
 */
export function synthesizeExecutiveSummary(report: FullTDDReport) {
  const highRisks = report.observations.filter((o) => o.risk === 'High');
  const medRisks = report.observations.filter((o) => o.risk === 'Medium');
  const lowRisks = report.observations.filter((o) => o.risk === 'Low');

  const immediateActions = report.observations
    .filter((o) => o.priority.includes('Immediate') || o.risk === 'High')
    .map((o) => o.recommendation);

  return {
    totalObservations: report.observations.length,
    highRiskCount: highRisks.length,
    mediumRiskCount: medRisks.length,
    lowRiskCount: lowRisks.length,
    immediateActions,
    overallHealthSummary:
      highRisks.length === 0
        ? 'The subject property exhibits sound overall operational condition with minor routine maintenance snags.'
        : `The property requires immediate attention regarding ${highRisks.length} high-criticality life-safety / structural finding(s).`,
  };
}

/**
 * Auto-calculates CAPEX, OPEX, contingency and timeframe totals
 */
export function synthesizeCostTotals(costs: UniversalCostItem[]) {
  let immediateTotal = 0;
  let shortTermTotal = 0;
  let longTermTotal = 0;
  let upgradeTotal = 0;
  let capexTotal = 0;
  let opexTotal = 0;

  costs.forEach((c) => {
    const cost = c.totalEstimatedCostINR || 0;
    if (c.timeframe === 'Immediate') immediateTotal += cost;
    else if (c.timeframe === 'Short Term') shortTermTotal += cost;
    else if (c.timeframe === 'Long Term') longTermTotal += cost;
    else if (c.timeframe === 'Good to have / Upgradation') upgradeTotal += cost;

    if (c.type === 'CAPEX') capexTotal += cost;
    else opexTotal += cost;
  });

  const subTotal = immediateTotal + shortTermTotal + longTermTotal + upgradeTotal;
  const avgContingency = costs.length > 0 ? costs.reduce((acc, c) => acc + (c.contingencyPercent || 5), 0) / costs.length : 5;
  const contingencyAmount = (subTotal * avgContingency) / 100;
  const grandTotal = subTotal + contingencyAmount;

  return {
    immediateTotal,
    shortTermTotal,
    longTermTotal,
    upgradeTotal,
    capexTotal,
    opexTotal,
    subTotal,
    contingencyPercent: Math.round(avgContingency),
    contingencyAmount,
    grandTotal,
  };
}

/**
 * Scans all text and acronyms in report to build glossary
 */
export const STANDARD_ABBREVIATIONS_DICT: Record<string, string> = {
  FAR: 'Floor Area Ratio',
  FSI: 'Floor Space Index',
  DBR: 'Design Brief Report',
  BUA: 'Built Up Area',
  AMC: 'Annual Maintenance Contract',
  LEED: 'Leadership in Energy and Environmental Design',
  IGBC: 'Indian Green Building Council',
  CCTV: 'Closed-Circuit Television',
  FHR: 'Fire Hose Reels',
  ACP: 'Aluminium Composite Panel',
  AHU: 'Air Handling Unit',
  TR: 'Tons of Refrigeration',
  ACH: 'Air Changes per Hour',
  NBC: 'National Building Code (2016)',
  RH: 'Relative Humidity',
  ASHRAE: 'American Society of Heating, Refrigerating and Air-Conditioning Engineers',
  VFD: 'Variable Frequency Drive',
  OLTC: 'On Load Tap Changer',
  DG: 'Diesel Generator Sets',
  APFC: 'Auto Power Factor Correction Panel',
  WTP: 'Water Treatment Plant',
  STP: 'Sewage Treatment Plant',
  RO: 'Reverse Osmosis Unit',
  TDS: 'Total Dissolved Solids',
  NOC: 'No Objection Certificate',
  ARD: 'Automatic Rescue Device (Elevators)',
  THD: 'Total Harmonic Distortion',
  EB: 'Electricity Board',
  HT: 'High Tension (11kV / 33kV)',
  LT: 'Low Tension (415V)',
  OWC: 'Organic Waste Converter',
  PA: 'Public Address System',
  IBMS: 'Integrated Building Management System',
};

export function autoExtractAbbreviations(textCorpus: string): AbbreviationItem[] {
  const result: AbbreviationItem[] = [];
  const words = textCorpus.match(/[A-Z]{2,6}/g) || [];
  const uniqueWords = Array.from(new Set(words));

  uniqueWords.forEach((w) => {
    if (STANDARD_ABBREVIATIONS_DICT[w]) {
      result.push({
        abbr: w,
        full: STANDARD_ABBREVIATIONS_DICT[w],
        category: 'General',
        isAutoExtracted: true,
      });
    }
  });

  return result;
}
