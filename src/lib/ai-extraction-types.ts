import { FullTDDReport } from './types';

export type ProvenanceOrigin = 'extracted' | 'user' | 'ai_synthesis';

export interface ExtractedFactEvidence {
  fieldKey: string;
  fieldLabel: string;
  category:
    | 'Project & Client'
    | 'Property & Floors'
    | 'MEP & Systems'
    | 'Defects & Observations'
    | 'Cost & CAPEX'
    | 'Statutory Approvals'
    | 'Other';
  value: any;
  sourceDoc: string;
  sourceLocation: string; // e.g. "Page 2", "Sheet1!B5:D12"
  matchedKeyword?: string; // e.g. "BUA", "Plinth Area", "UID Number", "Consent Order No.", "FSC"
  exactQuote?: string;
  confidence: 'High' | 'Medium' | 'Low';
  status: 'extracted' | 'user_edited' | 'conflict';
}

export interface DocumentConflict {
  id: string;
  fieldKey: string;
  fieldLabel: string;
  description: string;
  options: Array<{
    id: string;
    value: any;
    sourceLocation: string;
    quote?: string;
    label?: string;
  }>;
  resolvedValue?: any;
  resolvedSource?: string;
  resolvedQuote?: string;
  isResolved?: boolean;
}

export interface MissingFieldNotice {
  fieldKey: string;
  fieldLabel: string;
  category: string;
  wizardStepId: string; // e.g. 'project', 'property', 'location', 'exec_summary', 'architecture', 'mep_electrical'
  reason: string; // e.g. "Not mentioned in uploaded document"
  isRequired?: boolean;
}

export interface ExtractedImageInfo {
  id: string;
  url: string;
  width?: number;
  height?: number;
  y?: number;
}

export interface ParsedDocumentText {
  filename: string;
  fileType: string;
  totalPagesOrSheets: number;
  totalWords: number;
  structuredText: string;
  pages: Array<{
    pageNumber: number | string;
    text: string;
    items?: Array<{ str: string; x: number; y: number }>;
    images?: ExtractedImageInfo[];
  }>;
  rawPreview: string;
}

export interface AIDocumentExtractionResponse {
  success: boolean;
  filename: string;
  fileType: string;
  aiModelUsed: string; // e.g. "Google Gemini 2.5 Flash", "OpenAI GPT-4o", "Strict Deterministic Extractor"
  extractedFieldsCount: number;
  extractedReportPartial: Partial<FullTDDReport>;
  evidenceList: ExtractedFactEvidence[];
  conflicts: DocumentConflict[];
  missingFields: MissingFieldNotice[];
  documentSummary: {
    totalWords: number;
    pagesOrSheetsCount: number;
    rawTextPreview: string;
  };
  warnings: string[];
  error?: string;
}

export interface AIProviderConfig {
  hasGeminiKey: boolean;
  hasOpenAIKey: boolean;
  activeProvider: 'gemini' | 'openai' | 'rule_based';
}
