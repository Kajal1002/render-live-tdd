'use client';

import React, { useState } from 'react';
import { BuildingComplianceItem } from '@/lib/types';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Trash2,
  Search,
  ArrowUp,
  ArrowDown,
  Info,
} from 'lucide-react';

interface BuildingComplianceManagerProps {
  compliance?: BuildingComplianceItem[];
  onUpdateCompliance: (updated: BuildingComplianceItem[]) => void;
  complianceNotes?: { preConstruction?: string[]; postConstruction?: string[] };
  onUpdateComplianceNotes?: (notes: { preConstruction?: string[]; postConstruction?: string[] }) => void;
  onOpenChecklist?: () => void;
}

export const BuildingComplianceManager: React.FC<BuildingComplianceManagerProps> = ({
  compliance,
  onUpdateCompliance,
  complianceNotes,
  onUpdateComplianceNotes,
}) => {
  const items = Array.isArray(compliance) ? compliance : [];
  const [filterText, setFilterText] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | 'PRE' | 'POST'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VALID' | 'PENDING'>('ALL');

  const preCount = items.filter((i) => i.stage === 'Pre-Construction').length;
  const postCount = items.filter((i) => i.stage === 'Post-Construction' || i.stage === 'Operational').length;

  const validCount = items.filter(
    (i) => i.refNo && i.refNo !== 'Not Available' && i.refNo !== 'NA' && i.refNo !== '-'
  ).length;
  const naCount = items.length - validCount;

  const handleUpdateItem = (index: number, field: keyof BuildingComplianceItem, value: any) => {
    const next = items.map((item, idx) => {
      if (idx !== index) return item;
      const updated: BuildingComplianceItem = { ...item, [field]: value };
      // Sync particulars and complianceDetails
      if (field === 'complianceDetails') {
        updated.particulars = value;
      } else if (field === 'particulars') {
        updated.complianceDetails = value;
      }
      // Auto-compute status if field is refNo or effectiveTill
      if (field === 'refNo' || field === 'effectiveTill') {
        if (!updated.refNo || updated.refNo === 'Not Available' || updated.refNo === 'NA') {
          updated.status = 'Not Available';
        } else if (updated.effectiveTill && updated.effectiveTill !== 'Not Available') {
          updated.status = 'Valid';
        }
      }
      return updated;
    });
    onUpdateCompliance(next);
  };

  const handleAddPreItem = () => {
    const newItem: BuildingComplianceItem = {
      id: `bc-pre-${Date.now()}`,
      sn: items.length + 1,
      complianceDetails: 'New Pre-Construction Clearance',
      particulars: 'New Pre-Construction Clearance',
      authority: '',
      stage: 'Pre-Construction',
      refNo: 'Not Available',
      effectiveFrom: 'Not Available',
      effectiveTill: 'Not Available',
      remark: '',
      status: 'Valid',
    };
    onUpdateCompliance([...items, newItem]);
  };

  const handleAddPostItem = () => {
    const newItem: BuildingComplianceItem = {
      id: `bc-post-${Date.now()}`,
      sn: items.length + 1,
      complianceDetails: 'New Post-Construction Clearance',
      particulars: 'New Post-Construction Clearance',
      authority: '',
      stage: 'Post-Construction',
      refNo: 'Not Available',
      effectiveFrom: 'Not Available',
      effectiveTill: 'Not Available',
      remark: '',
      status: 'Valid',
    };
    onUpdateCompliance([...items, newItem]);
  };

  const handleAddItem = () => {
    const defaultStage = stageFilter === 'PRE' ? 'Pre-Construction' : 'Post-Construction';
    const newItem: BuildingComplianceItem = {
      id: `bc-custom-${Date.now()}`,
      sn: items.length + 1,
      complianceDetails: `New ${defaultStage} Clearance / Approval`,
      particulars: `New ${defaultStage} Clearance / Approval`,
      authority: '',
      stage: defaultStage,
      refNo: 'Not Available',
      effectiveFrom: 'Not Available',
      effectiveTill: 'Not Available',
      remark: '',
      status: 'Valid',
    };
    onUpdateCompliance([...items, newItem]);
  };

  const handleDeleteItem = (index: number) => {
    const next = items
      .filter((_, idx) => idx !== index)
      .map((it, idx) => ({ ...it, sn: idx + 1 }));
    onUpdateCompliance(next);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;
    const reindexed = next.map((it, idx) => ({ ...it, sn: idx + 1 }));
    onUpdateCompliance(reindexed);
  };

  const handleClearAll = () => {
    if (window.confirm('Clear all statutory compliance rows?')) {
      onUpdateCompliance([]);
    }
  };

  const handleQuickSetNA = (index: number) => {
    const next = items.map((item, idx) => {
      if (idx !== index) return item;
      return {
        ...item,
        refNo: 'Not Available',
        effectiveFrom: 'Not Available',
        effectiveTill: 'Not Available',
        remark: '',
        status: 'Not Available' as const,
      };
    });
    onUpdateCompliance(next);
  };

  // Filtered rows
  const filteredItems = items
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => {
      // Stage filter
      if (stageFilter === 'PRE' && item.stage !== 'Pre-Construction') return false;
      if (stageFilter === 'POST' && item.stage === 'Pre-Construction') return false;

      // Status filter
      const isNA = !item.refNo || item.refNo === 'Not Available' || item.refNo === 'NA' || item.refNo === '-';
      if (statusFilter === 'VALID' && isNA) return false;
      if (statusFilter === 'PENDING' && !isNA) return false;

      if (!filterText.trim()) return true;
      const q = filterText.toLowerCase();
      return (
        (item.complianceDetails && item.complianceDetails.toLowerCase().includes(q)) ||
        (item.particulars && item.particulars.toLowerCase().includes(q)) ||
        (item.authority && item.authority.toLowerCase().includes(q)) ||
        (item.refNo && item.refNo.toLowerCase().includes(q)) ||
        (item.remark && item.remark.toLowerCase().includes(q))
      );
    });

  const notes = complianceNotes || {};
  const preNotes = notes.preConstruction || [];
  const postNotes = notes.postConstruction || [];

  const updatePreNotes = (updated: string[]) => {
    if (onUpdateComplianceNotes) {
      onUpdateComplianceNotes({ ...notes, preConstruction: updated });
    }
  };

  const updatePostNotes = (updated: string[]) => {
    if (onUpdateComplianceNotes) {
      onUpdateComplianceNotes({ ...notes, postConstruction: updated });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#1B2A4A] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C8962E]" />
            <span>Building Compliance &amp; Statutory Approvals Matrix</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Authoritative pre-construction approvals &amp; post-construction/operational clearances matrix.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <button
            type="button"
            onClick={handleAddPreItem}
            className="px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Pre-Construction NOC</span>
          </button>

          <button
            type="button"
            onClick={handleAddPostItem}
            className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Post-Construction NOC</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="px-2.5 py-1.5 rounded-xl text-rose-600 hover:text-rose-800 border border-rose-200 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search particulars, authority, ref no..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#C8962E] bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto flex-wrap">
          {/* Stage Tabs */}
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setStageFilter('ALL')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                stageFilter === 'ALL'
                  ? 'bg-[#1B2A4A] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setStageFilter('PRE')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                stageFilter === 'PRE'
                  ? 'bg-sky-700 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pre-Construction ({preCount})
            </button>
            <button
              type="button"
              onClick={() => setStageFilter('POST')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                stageFilter === 'POST'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Post-Construction ({postCount})
            </button>
          </div>

          {/* Status Mode Switcher */}
          <div className="flex items-center gap-1.5">
            {(['ALL', 'VALID', 'PENDING'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStatusFilter(mode)}
                className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                  statusFilter === mode
                    ? 'bg-slate-800 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {mode === 'ALL' ? 'Status: All' : mode === 'VALID' ? `Verified (${validCount})` : `Pending (${naCount})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editable Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[950px]">
            <thead>
              <tr className="bg-[#1B2A4A] text-white font-bold uppercase tracking-wider text-[11px] border-b-2 border-[#C8962E]">
                <th className="py-2.5 px-3 w-12 text-center">SN</th>
                <th className="py-2.5 px-3 min-w-[200px]">Particulars</th>
                <th className="py-2.5 px-3 min-w-[170px]">Approval Authority</th>
                <th className="py-2.5 px-3 w-32 text-center">Stage</th>
                <th className="py-2.5 px-3 min-w-[160px]">Reference No.</th>
                <th className="py-2.5 px-3 min-w-[120px] text-center">Date of Approval</th>
                <th className="py-2.5 px-3 min-w-[120px] text-center">Valid Upto</th>
                <th className="py-2.5 px-3 min-w-[120px] text-center">Remarks</th>
                <th className="py-2.5 px-3 w-24 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 italic text-xs">
                    No statutory compliance rows recorded. Click &quot;+ Pre-Construction NOC&quot; or &quot;+ Post-Construction NOC&quot; above to add records.
                  </td>
                </tr>
              ) : (
                filteredItems.map(({ item, originalIndex }) => {
                  const isNA = !item.refNo || item.refNo === 'Not Available' || item.refNo === 'NA' || item.refNo === '-';

                  return (
                    <tr
                      key={item.id || `${item.sn}-${originalIndex}`}
                      className={`hover:bg-amber-50/40 transition-colors ${
                        originalIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'
                      }`}
                    >
                      {/* SN */}
                      <td className="py-2 px-3 text-center font-bold text-slate-500">
                        {item.sn || originalIndex + 1}
                      </td>

                      {/* Particulars */}
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={item.particulars || item.complianceDetails || ''}
                          onChange={(e) => handleUpdateItem(originalIndex, 'complianceDetails', e.target.value)}
                          className="w-full font-semibold text-[#1B2A4A] bg-transparent hover:bg-white focus:bg-white px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#C8962E] focus:outline-none transition-colors"
                        />
                        {(item.sourceDoc || item.sourceLocation) && (
                          <div className="flex items-center gap-1.5 mt-0.5 px-2">
                            <span
                              className="text-[9.5px] font-mono text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/80 inline-flex items-center gap-1 truncate max-w-[260px]"
                              title={`Source: ${item.sourceDoc ? `${item.sourceDoc} • ` : ''}${item.sourceLocation || 'Document'}`}
                            >
                              <span>📄</span>
                              <span className="truncate">{item.sourceDoc ? `${item.sourceDoc} • ` : ''}{item.sourceLocation || 'Document'}</span>
                            </span>
                            {item.matchedKeyword && (
                              <span
                                className="text-[9px] font-mono font-medium text-blue-700 bg-blue-50 px-1 py-0.5 rounded border border-blue-200"
                                title={`Matched statutory keyword: ${item.matchedKeyword}`}
                              >
                                Term: &quot;{item.matchedKeyword}&quot;
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Approval Authority */}
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={item.authority || ''}
                          onChange={(e) => handleUpdateItem(originalIndex, 'authority', e.target.value)}
                          placeholder="e.g. AMC / Fire Services"
                          className="w-full font-medium text-slate-800 bg-transparent hover:bg-white focus:bg-white px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#C8962E] focus:outline-none transition-colors"
                        />
                      </td>

                      {/* Stage Selector */}
                      <td className="py-2 px-3 text-center">
                        <select
                          value={item.stage || 'Post-Construction'}
                          onChange={(e) => handleUpdateItem(originalIndex, 'stage', e.target.value)}
                          className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                            item.stage === 'Pre-Construction'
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

                      {/* Ref. No. */}
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={item.refNo || ''}
                          onChange={(e) => handleUpdateItem(originalIndex, 'refNo', e.target.value)}
                          placeholder="e.g. 2287/JD or Not Available"
                          className={`w-full px-2 py-1 rounded border font-mono text-xs focus:outline-none transition-colors ${
                            isNA
                              ? 'text-slate-400 italic bg-transparent border-transparent hover:border-slate-300 focus:bg-white focus:border-[#C8962E]'
                              : 'font-medium text-slate-800 bg-white border-slate-200 focus:border-[#C8962E]'
                          }`}
                        />
                      </td>

                      {/* Date of Approval (Effective from) */}
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={item.effectiveFrom || ''}
                          onChange={(e) => handleUpdateItem(originalIndex, 'effectiveFrom', e.target.value)}
                          placeholder="e.g. 01-02-2022"
                          className="w-full px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#C8962E] focus:bg-white bg-transparent text-slate-700 focus:outline-none transition-colors text-center"
                        />
                      </td>

                      {/* Valid Upto (Effective till) */}
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={item.effectiveTill || ''}
                          onChange={(e) => handleUpdateItem(originalIndex, 'effectiveTill', e.target.value)}
                          placeholder="e.g. Valid for Operation"
                          className={`w-full px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#C8962E] focus:bg-white bg-transparent focus:outline-none transition-colors text-center ${
                            item.effectiveTill === 'Not Available' || !item.effectiveTill
                              ? 'text-slate-400 italic'
                              : 'text-emerald-700 font-bold'
                          }`}
                        />
                      </td>

                      {/* Remarks */}
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={item.remark || ''}
                          onChange={(e) => handleUpdateItem(originalIndex, 'remark', e.target.value)}
                          placeholder="e.g. Acceptable"
                          className="w-full px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-[#C8962E] focus:bg-white bg-transparent text-slate-700 focus:outline-none transition-colors text-center"
                        />
                      </td>

                      {/* Actions */}
                      <td className="py-2 px-3 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            type="button"
                            onClick={() => handleQuickSetNA(originalIndex)}
                            title="Quick mark as Not Available"
                            className="p-1 rounded text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(originalIndex, 'up')}
                            disabled={originalIndex === 0}
                            title="Move up"
                            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(originalIndex, 'down')}
                            disabled={originalIndex === items.length - 1}
                            title="Move down"
                            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(originalIndex)}
                            title="Delete row"
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Notes Section (Matching Reference Report: "Review of Pre/Post Construction Approval & NOC") */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-[#1B2A4A] uppercase tracking-wider flex items-center gap-2">
          <span>Review of Statutory Approvals &amp; NOC (Audit Observation Notes)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Pre-Construction Review Notes */}
          <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-950">Review of Pre Construction Approval &amp; NOC</span>
              <button
                type="button"
                onClick={() => updatePreNotes([...preNotes, 'All pre-construction approvals are considered in-place'])}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            </div>
            {preNotes.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No pre-construction review bullets added.</p>
            ) : (
              preNotes.map((note, nIdx) => (
                <div key={nIdx} className="flex items-center gap-1.5">
                  <span className="text-sky-600 text-xs font-bold">•</span>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => {
                      const updated = [...preNotes];
                      updated[nIdx] = e.target.value;
                      updatePreNotes(updated);
                    }}
                    className="flex-1 p-1 text-xs rounded border border-sky-200 bg-white text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => updatePreNotes(preNotes.filter((_, i) => i !== nIdx))}
                    className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Post-Construction Review Notes */}
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-950">Review of Post Construction Approval &amp; NOC</span>
              <button
                type="button"
                onClick={() =>
                  updatePostNotes([...postNotes, 'All Post Construction Approvals & NOC are in place and no critical items missing'])
                }
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            </div>
            {postNotes.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No post-construction review bullets added.</p>
            ) : (
              postNotes.map((note, nIdx) => (
                <div key={nIdx} className="flex items-center gap-1.5">
                  <span className="text-emerald-600 text-xs font-bold">•</span>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => {
                      const updated = [...postNotes];
                      updated[nIdx] = e.target.value;
                      updatePostNotes(updated);
                    }}
                    className="flex-1 p-1 text-xs rounded border border-emerald-200 bg-white text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => updatePostNotes(postNotes.filter((_, i) => i !== nIdx))}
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
};
