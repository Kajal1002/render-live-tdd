import React, { useState, useRef, useEffect } from 'react';
import { FullTDDReport } from '@/lib/types';
import { parseUploadedDocument } from '@/lib/document-parser';
import {
  AIDocumentExtractionResponse,
  ExtractedFactEvidence,
  DocumentConflict,
  MissingFieldNotice,
} from '@/lib/ai-extraction-types';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  X,
  Building2,
  Layers,
  ArrowRight,
  RefreshCw,
  Key,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Check,
  FileSpreadsheet,
  Cpu,
  Info,
} from 'lucide-react';

interface DocumentAutoFillModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentReport?: FullTDDReport;
  onApplyExtractedReport: (report: FullTDDReport) => void;
  onProceedToStudio?: () => void;
  onNavigateToWizardStep?: (stepId: string) => void;
}

export const DocumentAutoFillModal: React.FC<DocumentAutoFillModalProps> = ({
  isOpen,
  onClose,
  currentReport,
  onApplyExtractedReport,
  onProceedToStudio,
  onNavigateToWizardStep,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [result, setResult] = useState<AIDocumentExtractionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'facts' | 'conflicts' | 'missing' | 'preview'>('facts');

  // AI Configuration State
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<'auto' | 'gemini' | 'openai' | 'rule_based'>('auto');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [keySaveMessage, setKeySaveMessage] = useState<string | null>(null);
  const [providerConfig, setProviderConfig] = useState<{
    hasGeminiKey: boolean;
    hasOpenAIKey: boolean;
    activeProvider: string;
  }>({
    hasGeminiKey: false,
    hasOpenAIKey: false,
    activeProvider: 'rule_based',
  });

  // Conflict Resolution State: map conflict.id -> resolved option or custom value
  const [resolvedConflicts, setResolvedConflicts] = useState<Record<string, { value: any; source: string; quote?: string }>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load backend AI provider status on mount
  useEffect(() => {
    if (isOpen) {
      fetch('/api/ai-config')
        .then((res) => res.json())
        .then((data) => {
          setProviderConfig(data);
          if (data.activeProvider) {
            setSelectedProvider(data.activeProvider as any);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) return;
    setIsSavingKey(true);
    setKeySaveMessage(null);

    const providerToSave = selectedProvider === 'openai' ? 'openai' : 'gemini';

    try {
      const res = await fetch('/api/ai-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: providerToSave,
          apiKey: apiKeyInput.trim(),
          saveToEnv: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setKeySaveMessage(`${providerToSave.toUpperCase()} key verified & connected!`);
        setProviderConfig((prev) => ({
          ...prev,
          hasGeminiKey: providerToSave === 'gemini' ? true : prev.hasGeminiKey,
          hasOpenAIKey: providerToSave === 'openai' ? true : prev.hasOpenAIKey,
          activeProvider: providerToSave,
        }));
        setTimeout(() => setShowKeyConfig(false), 1500);
      } else {
        setKeySaveMessage(`✗ Error: ${data.error || 'Failed to validate API key'}`);
      }
    } catch (err: any) {
      setKeySaveMessage(`✗ Network error: ${err.message}`);
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleFileSelected = async (file: File) => {
    setIsProcessing(true);
    setProcessingStatus(`1/3 Reading file format (${file.name})...`);
    setErrorMessage(null);
    setResult(null);
    setResolvedConflicts({});

    try {
      // Step 1: Parse document text page-by-page or sheet-by-sheet
      const parsedDoc = await parseUploadedDocument(file);
      setProcessingStatus(`2/3 Extracted ${parsedDoc.totalPagesOrSheets} pages/sheets (${parsedDoc.totalWords} words). Analyzing via AI...`);

      // Step 2: Call backend extraction API
      const res = await fetch('/api/extract-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parsedDoc,
          apiKey: apiKeyInput.trim() || undefined,
          provider: selectedProvider,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server extraction failed with status ${res.status}`);
      }

      setProcessingStatus('3/3 Verifying quotes and grounding against document...');
      const extractionResult: AIDocumentExtractionResponse = await res.json();
      setResult(extractionResult);

      // Auto-set tab based on whether conflicts exist
      if (extractionResult.conflicts && extractionResult.conflicts.length > 0) {
        setActiveTab('conflicts');
      } else {
        setActiveTab('facts');
      }
    } catch (err: any) {
      console.error('File extraction error:', err);
      setErrorMessage(err.message || 'Failed to extract data from uploaded file.');
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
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
  };

  const handleApply = (openStudio: boolean = false) => {
    if (!result) return;

    // Merge extracted data onto base report WITHOUT inventing missing fields
    const base: FullTDDReport = currentReport ? JSON.parse(JSON.stringify(currentReport)) : {} as any;
    const partial = result.extractedReportPartial || {};

    // 1. Metadata & Identity
    if (partial.metadata) {
      base.metadata = {
        ...base.metadata,
        ...partial.metadata,
      };
    }
    if (partial.identity) {
      base.identity = {
        ...base.identity,
        ...partial.identity,
      };
    }

    // 2. Property
    if (partial.property) {
      base.property = {
        ...base.property,
        ...(partial.property.builtUpAreaSqFt ? { builtUpAreaSqFt: partial.property.builtUpAreaSqFt } : {}),
        ...(partial.property.plotAreaSqFt ? { plotAreaSqFt: partial.property.plotAreaSqFt } : {}),
        ...(partial.property.buildingHeightMeters ? { buildingHeightMeters: partial.property.buildingHeightMeters } : {}),
        ...(partial.property.floorRecords && partial.property.floorRecords.length > 0
          ? { floorRecords: partial.property.floorRecords }
          : {}),
      };
    }

    // 3. Observations (Only append/merge if explicitly extracted)
    if (partial.observations && partial.observations.length > 0) {
      base.observations = partial.observations;
    }

    // 4. Cost assessments (Only append/merge if explicitly extracted)
    if (partial.costAssessments && partial.costAssessments.length > 0) {
      base.costAssessments = partial.costAssessments;
    }

    // 5. Apply User Conflict Resolutions
    if (result.conflicts) {
      for (const conflict of result.conflicts) {
        const resolved = resolvedConflicts[conflict.id];
        if (resolved) {
          const keys = conflict.fieldKey.split('.');
          let target: any = base;
          for (let i = 0; i < keys.length - 1; i++) {
            if (!target[keys[i]]) target[keys[i]] = {};
            target = target[keys[i]];
          }
          target[keys[keys.length - 1]] = resolved.value;
        }
      }
    }

    // 6. Record Provenance & Metadata
    const fieldProvenance: Record<string, 'extracted' | 'user' | 'ai_synthesis'> = {};
    result.evidenceList.forEach((ev) => {
      fieldProvenance[ev.fieldKey] = 'extracted';
    });

    base.extractionMetadata = {
      filename: result.filename,
      extractedAt: new Date().toISOString(),
      modelUsed: result.aiModelUsed,
      evidenceList: result.evidenceList,
      conflicts: result.conflicts,
      missingFields: result.missingFields,
      fieldProvenance,
    };

    onApplyExtractedReport(base);
    onClose();

    if (openStudio && onProceedToStudio) {
      onProceedToStudio();
    }
  };

  const unresolvedConflictsCount = (result?.conflicts || []).filter(
    (c) => !resolvedConflicts[c.id]
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#1B2A4A] border-b border-[#C8962E]/60 flex items-center justify-between flex-none">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-[#C8962E] text-slate-950 font-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                <span>AI Technical Document Extraction</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Zero Fabrication
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Extract verified facts from PDF, Word, or Excel. Unsupported fields remain blank for manual wizard entry.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowKeyConfig(!showKeyConfig)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                showKeyConfig
                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
              title="Configure AI API Key (Gemini / OpenAI)"
            >
              <Key className="w-3.5 h-3.5" />
              <span>AI Engine</span>
              {showKeyConfig ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Key & Provider Configuration Drawer */}
        {showKeyConfig && (
          <div className="bg-slate-950/90 border-b border-slate-800 px-6 py-4 text-xs animate-in slide-in-from-top-2 duration-150">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
              <div>
                <span className="font-semibold text-slate-200 block">AI Backend Integration</span>
                <span className="text-slate-400">
                  Connect your Google Gemini or OpenAI API key for live deep-reading. Or use the built-in Grounded Extractor.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Active:</span>
                <span className="px-2 py-0.5 rounded font-mono font-bold text-[11px] bg-slate-800 text-amber-300 border border-slate-700">
                  {providerConfig.hasGeminiKey
                    ? 'Google Gemini API'
                    : providerConfig.hasOpenAIKey
                    ? 'OpenAI GPT-4o'
                    : 'Strict Deterministic Extractor'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                <input
                  type="radio"
                  name="providerChoice"
                  checked={selectedProvider === 'gemini' || (selectedProvider === 'auto' && providerConfig.hasGeminiKey)}
                  onChange={() => setSelectedProvider('gemini')}
                  className="accent-[#C8962E]"
                />
                <div>
                  <div className="font-semibold text-slate-200">Google Gemini</div>
                  <div className="text-[10px] text-slate-400">gemini-1.5-flash / 2.0</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                <input
                  type="radio"
                  name="providerChoice"
                  checked={selectedProvider === 'openai' || (selectedProvider === 'auto' && providerConfig.hasOpenAIKey && !providerConfig.hasGeminiKey)}
                  onChange={() => setSelectedProvider('openai')}
                  className="accent-[#C8962E]"
                />
                <div>
                  <div className="font-semibold text-slate-200">OpenAI</div>
                  <div className="text-[10px] text-slate-400">gpt-4o-mini / gpt-4o</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                <input
                  type="radio"
                  name="providerChoice"
                  checked={selectedProvider === 'rule_based'}
                  onChange={() => setSelectedProvider('rule_based')}
                  className="accent-[#C8962E]"
                />
                <div>
                  <div className="font-semibold text-slate-200">Grounded Extractor</div>
                  <div className="text-[10px] text-slate-400">Built-in (Zero API key needed)</div>
                </div>
              </label>
            </div>

            {selectedProvider !== 'rule_based' && (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  placeholder={
                    selectedProvider === 'gemini'
                      ? 'Enter Google Gemini API Key (AIzaSy...)'
                      : 'Enter OpenAI API Key (sk-...)'
                  }
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder:text-slate-500 font-mono text-xs focus:outline-hidden focus:border-[#C8962E]"
                />
                <button
                  onClick={handleSaveApiKey}
                  disabled={isSavingKey || !apiKeyInput.trim()}
                  className="px-4 py-2 bg-[#C8962E] hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                >
                  {isSavingKey ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Key</span>
                </button>
              </div>
            )}

            {keySaveMessage && (
              <div
                className={`mt-2 font-medium text-xs ${
                  keySaveMessage.includes('verified') ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {keySaveMessage}
              </div>
            )}
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          {/* File Upload Dropzone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-[#C8962E] bg-[#C8962E]/10 scale-[1.01]'
                : 'border-slate-700 hover:border-slate-500 bg-slate-950/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleFileSelected(e.target.files[0]);
                }
              }}
            />

            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="p-3.5 rounded-full bg-slate-800 text-[#C8962E] shadow-inner">
                {isProcessing ? (
                  <RefreshCw className="w-7 h-7 animate-spin text-amber-400" />
                ) : (
                  <Upload className="w-7 h-7" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  {isProcessing
                    ? processingStatus || 'Processing document with AI...'
                    : 'Click to upload or drag & drop inspection files'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supported formats: <strong>PDF (.pdf)</strong>, <strong>Word (.docx)</strong>, <strong>Excel (.xlsx, .csv)</strong>
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Strictly evidence-based
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> No synthetic guessing
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Page & Cell citations
                </span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-200 flex items-start space-x-3 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-none mt-0.5" />
              <div>
                <span className="font-semibold block mb-0.5">Extraction Error:</span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Result Presentation */}
          {result && (
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Document Overview Bar */}
              <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-slate-700 text-amber-300">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-100 text-sm block">{result.filename}</span>
                    <span className="text-slate-400 text-[11px]">
                      {result.fileType} • {result.documentSummary.pagesOrSheetsCount} Pages/Sheets • {result.documentSummary.totalWords.toLocaleString()} Words
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 flex items-center gap-1.5">
                    <Cpu className="w-3 h-3 text-[#C8962E]" />
                    <span className="text-[11px] text-slate-300">{result.aiModelUsed}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold">
                    {result.extractedFieldsCount} Facts Extracted
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center border-b border-slate-800 space-x-1 text-xs">
                <button
                  onClick={() => setActiveTab('facts')}
                  className={`px-4 py-2 font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'facts'
                      ? 'border-[#C8962E] text-[#C8962E]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Extracted Facts ({result.evidenceList.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('conflicts')}
                  className={`px-4 py-2 font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'conflicts'
                      ? 'border-[#C8962E] text-[#C8962E]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Conflicting Data ({result.conflicts.length})
                    {unresolvedConflictsCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px]">
                        {unresolvedConflictsCount} to resolve
                      </span>
                    )}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('missing')}
                  className={`px-4 py-2 font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'missing'
                      ? 'border-[#C8962E] text-[#C8962E]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                  <span>Missing in Document ({result.missingFields.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-4 py-2 font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'preview'
                      ? 'border-[#C8962E] text-[#C8962E]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Document Text Preview</span>
                </button>
              </div>

              {/* TAB 1: Extracted Facts with Verbatim Evidence & Page Citations */}
              {activeTab === 'facts' && (
                <div className="space-y-3">
                  <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-3 text-xs text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-none" />
                    <span>
                      All extracted items below cite exact verbatim evidence from the document with page and cell locations. Non-supported fields were left empty.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {result.evidenceList.map((ev, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col gap-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-200">{ev.fieldLabel}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                              {ev.category}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-400/10 text-amber-300 border border-amber-400/20 font-mono">
                              📄 {ev.sourceDoc ? `${ev.sourceDoc} • ` : ''}{ev.sourceLocation || 'Document'}
                            </span>
                            {ev.matchedKeyword && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-medium">
                                Matched: &quot;{ev.matchedKeyword}&quot;
                              </span>
                            )}
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                              {ev.confidence}
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-900/90 rounded-lg p-2 font-mono text-amber-200 text-xs">
                          {typeof ev.value === 'object' ? JSON.stringify(ev.value) : String(ev.value)}
                        </div>

                        {ev.exactQuote && (
                          <div className="text-[11px] text-slate-400 italic bg-slate-900/40 p-1.5 rounded border border-slate-800/50">
                            Quote: {ev.exactQuote}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: Conflicting Information Resolution */}
              {activeTab === 'conflicts' && (
                <div className="space-y-3">
                  {result.conflicts.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs bg-slate-950/50 rounded-xl border border-slate-800">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                      <p className="font-semibold text-slate-200">No Discrepancies or Conflicts Found</p>
                      <p className="text-slate-400 mt-1">
                        The uploaded document presents consistent data across all sections.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-amber-950/40 border border-amber-800/50 rounded-xl p-3 text-xs text-amber-200 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-none" />
                        <span>
                          The document contains conflicting values on different pages. Please choose the correct value to apply to the report.
                        </span>
                      </div>

                      {result.conflicts.map((conflict) => {
                        const currentResolution = resolvedConflicts[conflict.id];
                        const rawOptions = Array.isArray(conflict.options)
                          ? conflict.options
                          : Array.isArray((conflict as any).conflictingValues)
                          ? (conflict as any).conflictingValues.map((cv: any, cidx: number) => ({
                              id: `opt-${conflict.id}-${cidx}`,
                              value: typeof cv === 'object' && cv !== null ? cv.value : cv,
                              sourceLocation: typeof cv === 'object' && cv !== null ? cv.sourceLocation || 'Document' : 'Document',
                              quote: typeof cv === 'object' && cv !== null ? cv.quote || cv.exactQuote : undefined,
                              label: typeof cv === 'object' && cv !== null ? cv.label || String(cv.value) : String(cv),
                            }))
                          : [];

                        return (
                          <div
                            key={conflict.id}
                            className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-3 text-xs shadow-md"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-amber-300 text-sm">
                                {conflict.fieldLabel || conflict.fieldKey || 'Data Discrepancy'}
                              </span>
                              {currentResolution ? (
                                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                                  Resolved
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                                  Action Required
                                </span>
                              )}
                            </div>
                            <p className="text-slate-300">{conflict.description}</p>

                            {rawOptions.length > 0 && (
                              <div className="space-y-2 pt-1">
                                {rawOptions.map((opt: any, optIdx: number) => {
                                  const isSelected = currentResolution?.value === opt.value;
                                  return (
                                    <label
                                      key={opt.id || `opt_${conflict.id}_${optIdx}`}
                                      onClick={() => handleResolveConflict(conflict.id, opt)}
                                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                        isSelected
                                          ? 'bg-amber-500/10 border-amber-400 text-white'
                                          : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`conflict_${conflict.id}`}
                                        checked={isSelected}
                                        onChange={() => handleResolveConflict(conflict.id, opt)}
                                        className="accent-[#C8962E] mt-1"
                                      />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-bold text-slate-100">{opt.label || String(opt.value)}</span>
                                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                                            📍 {opt.sourceLocation || 'Document'}
                                          </span>
                                        </div>
                                        {opt.quote && (
                                          <p className="text-[11px] text-slate-400 italic mt-1">
                                            Quote: {opt.quote}
                                          </p>
                                        )}
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Missing Fields Notice & Wizard Step Links */}
              {activeTab === 'missing' && (
                <div className="space-y-3">
                  <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 flex items-center gap-2">
                    <Info className="w-4 h-4 text-slate-400 flex-none" />
                    <span>
                      These standard TDD fields were not found in the uploaded document and have not been fabricated. Complete them manually via the Input Wizard:
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {result.missingFields.map((mf, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-200">{mf.fieldLabel}</span>
                            {mf.isRequired && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-bold">
                                Required
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            Category: {mf.category}
                          </span>
                          <p className="text-[11px] text-slate-400 mt-1 italic">{mf.reason}</p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                          <span className="text-[11px] text-amber-300/80 font-medium">
                            Wizard Step: <strong className="text-white">{mf.wizardStepId}</strong>
                          </span>
                          {onNavigateToWizardStep && (
                            <button
                              onClick={() => {
                                handleApply(false);
                                onNavigateToWizardStep(mf.wizardStepId);
                              }}
                              className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <span>Go to step</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: Raw Document Text Preview */}
              {activeTab === 'preview' && (
                <div className="space-y-2">
                  <div className="text-xs text-slate-400">
                    Previewing parsed text from uploaded file for manual coordinate verification:
                  </div>
                  <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 max-h-[400px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {result.documentSummary.rawTextPreview || 'No text content available'}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Action Bar */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between flex-none">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center space-x-3">
            {result && (
              <>
                <button
                  onClick={() => handleApply(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-600 flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Apply & Edit in Wizard</span>
                </button>

                <button
                  onClick={() => handleApply(true)}
                  className="px-5 py-2 rounded-lg bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg flex items-center gap-1.5 cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <span>Apply & Proceed to A4 Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
