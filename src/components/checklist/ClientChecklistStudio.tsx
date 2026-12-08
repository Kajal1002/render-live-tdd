'use client';

import React, { useState, useMemo, useRef } from 'react';
import { FullTDDReport, ClientChecklistItem, ChecklistItemStatus, ChecklistRequirementLevel } from '@/lib/types';
import {
  generateClientChecklistForReport,
  exportClientChecklistToExcel,
  exportClientChecklistToCSV,
  exportClientChecklistToPDF,
  parseClientChecklistFile,
} from '@/lib/client-checklist-data';
import {
  FileSpreadsheet,
  FileText,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Building2,
  Layers,
  ArrowRight,
  Sparkles,
  UserCheck,
  Check,
  X,
  FileCheck,
} from 'lucide-react';

interface ClientChecklistStudioProps {
  report: FullTDDReport;
  onUpdateReport: (updated: FullTDDReport) => void;
  onNavigateToWizardStep?: (stepId: string) => void;
}

export const ClientChecklistStudio: React.FC<ClientChecklistStudioProps> = ({
  report,
  onUpdateReport,
  onNavigateToWizardStep,
}) => {
  // Initialize checklist items
  const [items, setItems] = useState<ClientChecklistItem[]>(() => {
    return generateClientChecklistForReport(report);
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRequirement, setSelectedRequirement] = useState<'All' | 'Must Have' | 'Good to have'>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | ChecklistItemStatus>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isClientMode, setIsClientMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [importPreview, setImportPreview] = useState<{ updatedCount: number; matchedItems: any[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Expanded categories state
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Persist items to report
  const handleUpdateItems = (newItems: ClientChecklistItem[]) => {
    setItems(newItems);
    onUpdateReport({
      ...report,
      clientChecklist: newItems,
    });
  };

  // Item update handler
  const handleItemChange = (id: string, field: keyof ClientChecklistItem, value: any) => {
    const updated = items.map((it) => (it.id === id ? { ...it, [field]: value } : it));
    handleUpdateItems(updated);
  };

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => set.add(it.category));
    return Array.from(set);
  }, [items]);

  // Statistics
  const stats = useMemo(() => {
    const total = items.length;
    const mustHave = items.filter((it) => it.requirement === 'Must Have').length;
    const received = items.filter((it) => it.status === 'Received').length;
    const pending = items.filter((it) => it.status === 'Not Received').length;
    const underPrep = items.filter((it) => it.status === 'Under Preparation').length;
    const na = items.filter((it) => it.status === 'Not Applicable').length;
    const percent = total > 0 ? Math.round((received / (total - na || 1)) * 100) : 0;

    return { total, mustHave, received, pending, underPrep, na, percent };
  }, [items]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedRequirement !== 'All' && item.requirement !== selectedRequirement) return false;
      if (selectedStatus !== 'All' && item.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchPart = item.particulars.toLowerCase().includes(q);
        const matchSl = item.slNo.toLowerCase().includes(q);
        const matchRem = (item.remark || '').toLowerCase().includes(q);
        const matchCat = item.category.toLowerCase().includes(q);
        const matchSub = (item.subCategory || '').toLowerCase().includes(q);
        if (!matchPart && !matchSl && !matchRem && !matchCat && !matchSub) return false;
      }
      return true;
    });
  }, [items, selectedCategory, selectedRequirement, selectedStatus, searchQuery]);

  // Group items by category
  const groupedItems = useMemo(() => {
    const groups: Record<string, ClientChecklistItem[]> = {};
    filteredItems.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredItems]);

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [cat]: prev[cat] === undefined ? false : !prev[cat],
    }));
  };

  const isCategoryExpanded = (cat: string) => {
    return expandedCategories[cat] !== false; // Default true
  };

  // Add new custom item
  const handleAddCustomItem = () => {
    const newItem: ClientChecklistItem = {
      id: `chk-custom-${Date.now()}`,
      category: selectedCategory !== 'All' ? selectedCategory : 'Architecture',
      subCategory: 'Custom Requisition',
      wizardStepId: 'documents',
      slNo: `CUST-${items.length + 1}`,
      particulars: 'New requested technical document / drawings',
      requirement: 'Must Have',
      status: 'Not Received',
      remark: 'Requested by audit team',
      submittedDocumentName: '',
      dateProvided: '',
      clientNotes: '',
    };
    handleUpdateItems([...items, newItem]);
    showToast('New requisition item added');
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    handleUpdateItems(items.filter((it) => it.id !== id));
    showToast('Requisition item removed');
  };

  // Sync with report inputs
  const handleSyncWithReport = () => {
    let syncedCount = 0;
    const currentCompliance = [...(report.buildingCompliance || [])];

    items.forEach((item) => {
      if (item.status === 'Received' && item.wizardStepId === 'building_compliance') {
        const match = currentCompliance.find((c) =>
          c.complianceDetails.toLowerCase().includes(item.particulars.slice(0, 15).toLowerCase())
        );
        if (match && item.remark && (!match.refNo || match.refNo === 'Not Available')) {
          match.refNo = item.submittedDocumentName || item.remark;
          syncedCount++;
        }
      }
    });

    if (syncedCount > 0) {
      onUpdateReport({
        ...report,
        buildingCompliance: currentCompliance,
        clientChecklist: items,
      });
      showToast(`${syncedCount} received documents synchronized into report statutory compliance matrix!`);
    } else {
      onUpdateReport({
        ...report,
        clientChecklist: items,
      });
      showToast('Checklist state saved and synced with report.');
    }
  };

  // File upload for client responses
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await parseClientChecklistFile(file);
      setImportPreview(parsed);
      setIsImportModalOpen(true);
    } catch (err) {
      console.error(err);
      showToast('Error reading uploaded checklist file. Please upload .xlsx or .csv');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Apply imported client responses
  const handleApplyImportedResponses = () => {
    if (!importPreview || !importPreview.matchedItems) return;

    let applied = 0;
    const updated = items.map((orig) => {
      const match = importPreview.matchedItems.find(
        (imp) =>
          (imp.slNo && imp.slNo.trim() === orig.slNo.trim()) ||
          (imp.particulars && imp.particulars.trim().toLowerCase() === orig.particulars.trim().toLowerCase())
      );

      if (match) {
        applied++;
        return {
          ...orig,
          status: match.status,
          remark: match.remark || orig.remark,
          submittedDocumentName: match.submittedDocumentName || orig.submittedDocumentName,
        };
      }
      return orig;
    });

    handleUpdateItems(updated);
    setIsImportModalOpen(false);
    setImportPreview(null);
    showToast(`Successfully applied ${applied} document updates from client file!`);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC] text-slate-800 overflow-hidden select-none font-sans">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1B2A4A] text-white px-4 py-3 rounded-xl shadow-2xl font-semibold text-xs flex items-center gap-2.5 border border-slate-700 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-none" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner & Control Bar */}
      <div className="flex-none bg-white border-b border-slate-200/90 px-6 py-4 shadow-2xs z-10 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B2A4A] to-[#2E4A70] text-amber-300 flex items-center justify-center shadow-xs">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-base text-[#1B2A4A] tracking-wide">
                Document &amp; Information Requisition Checklist
              </h1>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Technical Due Diligence data requisition checklist for{' '}
                <strong className="text-slate-700 font-semibold">{report.metadata.projectName || 'Project'}</strong>
              </p>
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-2">

            {/* Export Excel (.xlsx) */}
            <button
              onClick={() => exportClientChecklistToExcel(items, report.metadata)}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs border border-emerald-700"
              title="Download standardized Excel spreadsheet (.xlsx) for client to fill out"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
              <span>Export Excel</span>
            </button>

            {/* Export CSV */}
            <button
              onClick={() => exportClientChecklistToCSV(items, report.metadata)}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
              title="Download exact CSV format"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            {/* Export PDF */}
            <button
              onClick={() => exportClientChecklistToPDF(items, report.metadata)}
              className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs border border-rose-700"
              title="Export formal printable A4 PDF checklist with sign-off block"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex-none bg-white border-b border-slate-200/80 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 font-sans shadow-2xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[260px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search document particulars, Sl. No, remarks..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#C8962E] focus:bg-white transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 shadow-2xs">
            <span className="text-slate-500 text-[11px] font-medium">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-slate-800 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Categories ({items.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({items.filter((i) => i.category === cat).length})
                </option>
              ))}
            </select>
          </div>

          {/* Requirement Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 shadow-2xs">
            <span className="text-slate-500 text-[11px] font-medium">Priority:</span>
            <select
              value={selectedRequirement}
              onChange={(e) => setSelectedRequirement(e.target.value as any)}
              className="bg-transparent text-slate-800 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Priorities</option>
              <option value="Must Have">Must Have Only</option>
              <option value="Good to have">Good to have</option>
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 shadow-2xs">
            <span className="text-slate-500 text-[11px] font-medium">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="bg-transparent text-slate-800 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Received">Received ({stats.received})</option>
              <option value="Not Received">Not Received ({stats.pending})</option>
              <option value="Under Preparation">Under Preparation ({stats.underPrep})</option>
              <option value="Not Applicable">Not Applicable ({stats.na})</option>
            </select>
          </div>

          {/* Add custom item */}
          <button
            onClick={handleAddCustomItem}
            className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#C8962E] hover:text-amber-800 border border-amber-300/80 text-xs font-bold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Main Checklist Body */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {Object.keys(groupedItems).length === 0 ? (
          <div className="p-12 text-center text-slate-500 border border-dashed border-slate-300 rounded-2xl bg-white shadow-2xs">
            <Filter className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-sm font-semibold text-slate-700">No requisition items match current filters.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedRequirement('All');
                setSelectedStatus('All');
                setSearchQuery('');
              }}
              className="mt-3 text-xs text-[#C8962E] hover:underline font-semibold cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          Object.entries(groupedItems).map(([category, catItems]) => {
            const isExp = isCategoryExpanded(category);
            const catReceived = catItems.filter((i) => i.status === 'Received').length;
            const catMustHave = catItems.filter((i) => i.requirement === 'Must Have').length;

            return (
              <div
                key={category}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xs transition-all"
              >
                {/* Category Header Bar */}
                <div
                  onClick={() => toggleCategory(category)}
                  className="px-5 py-3.5 bg-gradient-to-r from-[#1B2A4A] via-[#243B68] to-[#1B2A4A] border-b-2 border-[#C8962E] flex items-center justify-between cursor-pointer select-none group text-white"
                >
                  <div className="flex items-center space-x-3">
                    <button className="text-amber-300 group-hover:scale-110 transition-transform">
                      {isExp ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-heading font-bold text-sm text-white tracking-wide">
                          {category}
                        </h2>
                        <span className="text-[11px] font-semibold bg-white/15 px-2.5 py-0.5 rounded-full text-amber-200">
                          {catItems.length} items
                        </span>
                        {catMustHave > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-200 border border-red-400/40">
                            {catMustHave} Must Have
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progress info */}
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <span className="text-xs font-semibold text-emerald-300 font-mono">
                        {catReceived} / {catItems.length} Received
                      </span>
                    </div>
                    <div className="w-24 h-2 rounded-full bg-slate-900/60 overflow-hidden border border-slate-700/60 hidden sm:block">
                      <div
                        className="h-full bg-emerald-400 transition-all"
                        style={{ width: `${catItems.length > 0 ? (catReceived / catItems.length) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Table */}
                {isExp && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#43637D] text-white font-semibold text-[11.5px] border-b border-[#C8962E]">
                          <th className="py-2.5 px-3 w-16 text-center">Sl. No.</th>
                          <th className="py-2.5 px-4 min-w-[280px]">Particulars / Technical Document Required</th>
                          <th className="py-2.5 px-3 w-36 text-center">Requirement</th>
                          <th className="py-2.5 px-3 w-36 text-center">Client Status</th>
                          <th className="py-2.5 px-3 min-w-[200px]">Remarks &amp; Document Reference</th>
                          <th className="py-2.5 px-3 w-48">Submitted File Name / Link</th>
                          {!isClientMode && <th className="py-2.5 px-3 w-28 text-center">Wizard Step</th>}
                          {!isClientMode && <th className="py-2.5 px-2 w-10 text-center"></th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {catItems.map((item, idx) => {
                          const isMustHave = item.requirement === 'Must Have';
                          const isReceived = item.status === 'Received';
                          const isNA = item.status === 'Not Applicable';

                          return (
                            <tr
                              key={item.id}
                              className={`transition-colors hover:bg-amber-50/25 ${
                                idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                              }`}
                            >
                              {/* Sl. No. */}
                              <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-500">
                                {item.slNo}
                              </td>

                              {/* Particulars */}
                              <td className="py-2.5 px-4 font-normal text-slate-800">
                                <div className="space-y-0.5">
                                  <div className="font-medium text-slate-900 leading-snug">{item.particulars}</div>
                                  {item.subCategory && item.subCategory !== item.category && (
                                    <span className="inline-flex items-center text-[10.5px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded mt-0.5 border border-slate-200/80">
                                      • {item.subCategory}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Requirement Priority Dropdown */}
                              <td className="py-2.5 px-3 text-center">
                                <select
                                  value={item.requirement}
                                  onChange={(e) =>
                                    handleItemChange(item.id, 'requirement', e.target.value as ChecklistRequirementLevel)
                                  }
                                  className={`w-full text-xs font-semibold rounded-lg px-2 py-1.5 border transition-colors cursor-pointer focus:outline-hidden shadow-2xs ${
                                    isMustHave
                                      ? 'bg-red-50 text-red-700 border-red-200 hover:border-red-300'
                                      : item.requirement === 'Good to have'
                                      ? 'bg-amber-50 text-amber-700 border-amber-200 hover:border-amber-300'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  <option value="Must Have" className="bg-white text-red-700 font-bold">
                                    Must Have
                                  </option>
                                  <option value="Good to have" className="bg-white text-amber-700 font-bold">
                                    Good to have
                                  </option>
                                  {item.requirement !== 'Must Have' && item.requirement !== 'Good to have' && (
                                    <option value={item.requirement} className="bg-white text-slate-700">
                                      {item.requirement}
                                    </option>
                                  )}
                                </select>
                              </td>

                              {/* Client Status Dropdown */}
                              <td className="py-2.5 px-3 text-center">
                                <select
                                  value={item.status}
                                  onChange={(e) =>
                                    handleItemChange(item.id, 'status', e.target.value as ChecklistItemStatus)
                                  }
                                  className={`w-full text-xs font-semibold rounded-lg px-2.5 py-1.5 border transition-colors cursor-pointer focus:outline-hidden shadow-2xs ${
                                    isReceived
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                      : item.status === 'Under Preparation'
                                      ? 'bg-blue-50 text-blue-800 border-blue-300'
                                      : isNA
                                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                                      : 'bg-red-50 text-red-800 border-red-300'
                                  }`}
                                >
                                  <option value="Received">Received</option>
                                  <option value="Not Received">Not Received</option>
                                  <option value="Under Preparation">Under Preparation</option>
                                  <option value="Not Applicable">Not Applicable</option>
                                </select>
                              </td>

                              {/* Remarks */}
                              <td className="py-2.5 px-3">
                                <input
                                  type="text"
                                  value={item.remark || ''}
                                  onChange={(e) => handleItemChange(item.id, 'remark', e.target.value)}
                                  placeholder="Enter client or auditor remarks..."
                                  className="w-full bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200 focus:border-[#C8962E] rounded-lg px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden transition-colors shadow-2xs"
                                />
                              </td>

                              {/* Submitted Document Name / Link */}
                              <td className="py-2.5 px-3">
                                <input
                                  type="text"
                                  value={item.submittedDocumentName || ''}
                                  onChange={(e) =>
                                    handleItemChange(item.id, 'submittedDocumentName', e.target.value)
                                  }
                                  placeholder="e.g. AsBuilt_Plumbing_R2.pdf"
                                  className="w-full bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200 focus:border-[#C8962E] rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-mono placeholder-slate-400 focus:outline-hidden transition-colors shadow-2xs"
                                />
                              </td>

                              {/* Wizard Step Link */}
                              {!isClientMode && (
                                <td className="py-2.5 px-3 text-center">
                                  {onNavigateToWizardStep && item.wizardStepId ? (
                                    <button
                                      onClick={() => onNavigateToWizardStep(item.wizardStepId)}
                                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[10.5px] font-semibold flex items-center justify-center gap-1 w-full transition-colors cursor-pointer"
                                      title={`Jump to Input Wizard step: ${item.wizardStepId}`}
                                    >
                                      <span>Step</span>
                                      <ArrowRight className="w-3 h-3 text-[#C8962E]" />
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-500 font-mono">
                                      {item.wizardStepId}
                                    </span>
                                  )}
                                </td>
                              )}

                              {/* Delete Action */}
                              {!isClientMode && (
                                <td className="py-2.5 px-2 text-center">
                                  {item.id.startsWith('chk-custom-') && (
                                    <button
                                      onClick={() => handleDeleteItem(item.id)}
                                      className="text-slate-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 transition-colors"
                                      title="Remove item"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Modal: Import Client Responses Preview */}
      {isImportModalOpen && importPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-heading font-bold text-sm text-[#1B2A4A]">
                  Preview Imported Client Checklist
                </h3>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800">
                Found <strong>{importPreview.matchedItems.length}</strong> checklist rows in the uploaded file.
                Review the items below before applying them to your project checklist.
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-semibold sticky top-0">
                    <tr>
                      <th className="p-2 w-16 text-center">Sl.</th>
                      <th className="p-2">Particulars</th>
                      <th className="p-2 w-28 text-center">Status</th>
                      <th className="p-2">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {importPreview.matchedItems.slice(0, 50).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 text-center font-mono text-slate-500">{row.slNo}</td>
                        <td className="p-2 font-medium text-slate-800 truncate max-w-xs">{row.particulars}</td>
                        <td className="p-2 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.status === 'Received'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="p-2 text-slate-600 truncate max-w-xs">{row.remark || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyImportedResponses}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Apply Responses to Checklist</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
