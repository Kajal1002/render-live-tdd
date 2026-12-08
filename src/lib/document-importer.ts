import { FullTDDReport } from './types';
import { parseUploadedDocument } from './document-parser';
import { extractStrictlyFromDocument } from './strict-extractor';
import { AIDocumentExtractionResponse } from './ai-extraction-types';

export interface DocumentExtractionResult {
  success: boolean;
  filename: string;
  fileType: string;
  extractedFieldsCount: number;
  summary: {
    projectName: string;
    clientName: string;
    location: string;
    propertyType: string;
    floorCount: number;
    defectCount: number;
    equipmentCount: number;
    costTotalINR: number;
    confidence: 'High' | 'Medium' | 'Estimated';
  };
  rawTextPreview: string;
  extractedReport: FullTDDReport;
  warnings: string[];
}

/**
 * Universal File Processor - Strict Zero-Fabrication Pipeline
 */
export async function processUploadedTDDFile(file: File, baseReport?: FullTDDReport): Promise<DocumentExtractionResult> {
  const parsedDoc = await parseUploadedDocument(file);
  const extraction: AIDocumentExtractionResponse = extractStrictlyFromDocument(parsedDoc);

  const base: FullTDDReport = baseReport ? JSON.parse(JSON.stringify(baseReport)) : {} as any;
  const partial = extraction.extractedReportPartial;

  if (partial.metadata) {
    base.metadata = { ...(base.metadata || {}), ...partial.metadata };
  }
  if (partial.identity) {
    base.identity = { ...(base.identity || {}), ...partial.identity };
  }
  if (partial.property) {
    base.property = { ...(base.property || {}), ...partial.property };
  }
  if (partial.observations && partial.observations.length > 0) {
    base.observations = partial.observations;
  }
  if (partial.costAssessments && partial.costAssessments.length > 0) {
    base.costAssessments = partial.costAssessments;
  }

  const costTotalINR = (base.costAssessments || []).reduce((sum, c) => sum + (c.estimatedCostINR || 0), 0);

  return {
    success: true,
    filename: file.name,
    fileType: parsedDoc.fileType,
    extractedFieldsCount: extraction.extractedFieldsCount,
    summary: {
      projectName: base.metadata?.projectName || 'Not Specified',
      clientName: base.metadata?.clientName || 'Not Specified',
      location: `${base.metadata?.city || ''}, ${base.metadata?.state || ''}`.trim().replace(/^,|,$/g, ''),
      propertyType: base.metadata?.propertyType || 'Not Specified',
      floorCount: base.property?.floorRecords?.length || 0,
      defectCount: base.observations?.length || 0,
      equipmentCount: base.equipment?.length || 0,
      costTotalINR,
      confidence: extraction.extractedFieldsCount > 10 ? 'High' : extraction.extractedFieldsCount > 4 ? 'Medium' : 'Estimated',
    },
    rawTextPreview: parsedDoc.rawPreview,
    extractedReport: base,
    warnings: extraction.warnings,
  };
}
