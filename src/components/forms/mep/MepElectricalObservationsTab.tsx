'use client';

import React, { useState } from 'react';
import {
  MEPElectricalSectionData,
  MepElectricalObservationItem,
} from '@/lib/types';
import { defaultMepElectricalObservations, MEP_OBSERVATIONS_PER_PAGE } from '@/lib/mep-observations-data';
import {
  AlertTriangle,
  Plus,
  Trash2,
  Upload,
  RotateCcw,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Layers,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';

interface MepElectricalObservationsTabProps {
  current: MEPElectricalSectionData;
  update: (patch: Partial<MEPElectricalSectionData>) => void;
  handleImageUpload: (file: File, onSuccess: (url: string) => void) => void;
}

export const MepElectricalObservationsTab: React.FC<MepElectricalObservationsTabProps> = ({
  current,
  update,
  handleImageUpload,
}) => {
  const observations: MepElectricalObservationItem[] = current.electricalObservations || [];

  // Selected slide view: -1 for all, 0..N for slide index
  const [selectedSlideIdx, setSelectedSlideIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [criticalityFilter, setCriticalityFilter] = useState<string>('all');

  const totalPages = Math.max(1, Math.ceil(observations.length / MEP_OBSERVATIONS_PER_PAGE));

  // Count stats
  const highCount = observations.filter((o) => (o.criticality || '').toLowerCase() === 'high').length;
  const medCount = observations.filter((o) => (o.criticality || '').toLowerCase() === 'medium').length;
  const lowCount = observations.filter((o) => (o.criticality || '').toLowerCase() === 'low').length;
  const naCount = observations.filter((o) => {
    const c = (o.criticality || '').toLowerCase();
    return c === 'na' || c === 'n/a';
  }).length;

  // Filter items
  const filteredObservations = observations.filter((item, idx) => {
    const slNo = item.slNo || idx + 1;
    // Criticality filter
    if (criticalityFilter !== 'all') {
      const crit = (item.criticality || '').toLowerCase();
      if (criticalityFilter === 'na' && crit !== 'na' && crit !== 'n/a') return false;
      if (criticalityFilter !== 'na' && crit !== criticalityFilter) return false;
    }
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchIssue = (item.issueObservation || '').toLowerCase().includes(q);
      const matchRec = (item.nextStepRecommendation || '').toLowerCase().includes(q);
      const matchNum = String(slNo).includes(q);
      if (!matchIssue && !matchRec && !matchNum) return false;
    }
    // Slide index filter
    if (selectedSlideIdx !== -1 && !searchQuery.trim() && criticalityFilter === 'all') {
      const pageStart = selectedSlideIdx * MEP_OBSERVATIONS_PER_PAGE;
      const pageEnd = pageStart + MEP_OBSERVATIONS_PER_PAGE;
      return idx >= pageStart && idx < pageEnd;
    }
    return true;
  });

  const handleUpdateItem = (index: number, patch: Partial<MepElectricalObservationItem>) => {
    const next = [...observations];
    next[index] = { ...next[index], ...patch };
    update({ electricalObservations: next });
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= observations.length) return;
    const next = [...observations];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    // Renumber slNos
    const renumbered = next.map((item, idx) => ({ ...item, slNo: idx + 1 }));
    update({ electricalObservations: renumbered });
  };

  const handleDelete = (index: number) => {
    const itemNum = observations[index]?.slNo || index + 1;
    if (window.confirm(`Are you sure you want to delete observation snag #${itemNum}?`)) {
      const next = observations.filter((_, i) => i !== index);
      const renumbered = next.map((item, idx) => ({ ...item, slNo: idx + 1 }));
      update({ electricalObservations: renumbered });
    }
  };

  const handleAddNew = () => {
    const newSlNo = observations.length + 1;
    const newObs: MepElectricalObservationItem = {
      id: `obs-e-${Date.now()}`,
      slNo: newSlNo,
      issueObservation: 'Physical walk-through observation noted during electrical audit.',
      nextStepRecommendation: 'Rectification and compliance action required.',
      criticality: 'Medium',
      imageUrl: `/reference-assets/mep/observations/obs_${Math.min(newSlNo, 42)}.jpg`,
      photoUrl: `/reference-assets/mep/observations/obs_${Math.min(newSlNo, 42)}.jpg`,
    };
    const next = [...observations, newObs];
    update({ electricalObservations: next });
    // Navigate to the slide of the new item
    const targetSlide = Math.floor(observations.length / MEP_OBSERVATIONS_PER_PAGE);
    setSelectedSlideIdx(targetSlide);
  };

  const handleResetToDefault = () => {
    if (
      window.confirm(
        'Reset all electrical walk-through observations to the 42 reference items from Slides 139 to 145?'
      )
    ) {
      update({ electricalObservations: defaultMepElectricalObservations });
      setSelectedSlideIdx(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h4 className="font-heading text-base font-extrabold text-[#1B365D] uppercase tracking-tight flex items-center gap-2">
                <span>Site Walk Through Observations: (Electrical)</span>
                <span className="text-xs font-bold text-[#43637D] bg-[#43637D]/10 px-2 py-0.5 rounded border border-[#43637D]/30 normal-case">
                  Slides 139 to 145 ({observations.length} Snags)
                </span>
              </h4>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Electrical engineering defect register documenting site walk-through observations, compliance deviations, safety hazards, and recommendations across 7 presentation slides (6 items per slide).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleResetToDefault}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer border border-slate-300 shadow-2xs transition-all"
              title="Reset to 42 reference observations from sample PPTX"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset to Reference (42)</span>
            </button>

            <button
              type="button"
              onClick={handleAddNew}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Observation Snag</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">Total Items</span>
            <span className="text-sm font-extrabold text-[#1B365D] font-mono">{observations.length}</span>
          </div>

          <div className="p-2.5 rounded-lg border border-red-200 bg-red-50/60 flex items-center justify-between">
            <span className="text-[11px] font-bold text-red-700 uppercase">High Risk</span>
            <span className="text-sm font-extrabold text-red-700 font-mono">{highCount}</span>
          </div>

          <div className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/60 flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase">Medium Risk</span>
            <span className="text-sm font-extrabold text-amber-700 font-mono">{medCount}</span>
          </div>

          <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/60 flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase">Low Risk</span>
            <span className="text-sm font-extrabold text-emerald-700 font-mono">{lowCount}</span>
          </div>

          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 flex items-center justify-between col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-slate-600 uppercase">For Info (NA)</span>
            <span className="text-sm font-extrabold text-slate-700 font-mono">{naCount}</span>
          </div>
        </div>

        {/* Slide Selection Navigation Tabs */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#43637D]" />
              <span>Select Slide to Edit (6 items per slide):</span>
            </span>

            {selectedSlideIdx !== -1 && (
              <span className="text-[11px] text-[#43637D] font-bold">
                Showing Slide {139 + selectedSlideIdx} (Items {selectedSlideIdx * 6 + 1}–{Math.min((selectedSlideIdx + 1) * 6, observations.length)})
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {Array.from({ length: totalPages }).map((_, pIdx) => {
              const slideNum = 139 + pIdx;
              const startNum = pIdx * 6 + 1;
              const endNum = Math.min((pIdx + 1) * 6, observations.length);
              const isSelected = selectedSlideIdx === pIdx;

              return (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => {
                    setSelectedSlideIdx(pIdx);
                    setSearchQuery('');
                    setCriticalityFilter('all');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#43637D] text-white border-[#43637D] shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  Slide {slideNum} <span className="opacity-75 text-[10px]">({startNum}–{endNum})</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedSlideIdx(-1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                selectedSlideIdx === -1
                  ? 'bg-[#43637D] text-white border-[#43637D] shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
              }`}
            >
              View All ({observations.length})
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search observations, recommendations, or item #..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-[#43637D] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Filter Risk:</span>
            <select
              value={criticalityFilter}
              onChange={(e) => setCriticalityFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Criticalities</option>
              <option value="high">High Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="low">Low Risk</option>
              <option value="na">For Info (NA)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Observations Snag List */}
      <div className="space-y-4">
        {filteredObservations.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            <p className="text-sm font-semibold">No observation snags match the current filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCriticalityFilter('all');
                setSelectedSlideIdx(0);
              }}
              className="mt-2 text-xs text-[#43637D] hover:underline font-bold cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filteredObservations.map((obs) => {
            const realIndex = observations.findIndex((o) => o.id === obs.id || o.slNo === obs.slNo);
            const slNo = obs.slNo || realIndex + 1;
            const photoSrc = obs.photoUrl || obs.imageUrl || '';
            const currentSlide = 139 + Math.floor(realIndex / MEP_OBSERVATIONS_PER_PAGE);

            const crit = (obs.criticality || 'Medium').toString().trim();
            let critBadgeClass = 'bg-amber-50 text-amber-800 border-amber-300';
            if (crit.toLowerCase() === 'high') {
              critBadgeClass = 'bg-red-50 text-red-700 border-red-300';
            } else if (crit.toLowerCase() === 'low') {
              critBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-300';
            } else if (crit.toLowerCase() === 'na' || crit.toLowerCase() === 'n/a') {
              critBadgeClass = 'bg-slate-100 text-slate-600 border-slate-300';
            }

            return (
              <div
                key={obs.id || `obs-${realIndex}`}
                className="bg-white rounded-xl border border-slate-300 shadow-2xs hover:shadow-xs transition-shadow overflow-hidden flex flex-col md:flex-row"
              >
                {/* Left Side: Number, Slide Tag & Photo */}
                <div className="md:w-64 p-4 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between shrink-0 gap-3">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-[#43637D] text-white font-mono font-extrabold text-sm flex items-center justify-center shadow-2xs">
                      #{slNo}
                    </span>
                    <span className="text-[10.5px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      Slide {currentSlide}
                    </span>
                  </div>

                  {/* Photo Preview & Upload */}
                  <div className="space-y-2">
                    <div className="w-full h-36 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 relative group flex items-center justify-center shadow-2xs">
                      {photoSrc ? (
                        <img
                          src={photoSrc}
                          alt={`Observation #${slNo}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                          <span className="text-xs font-semibold">No Photo Uploaded</span>
                          <span className="text-[10px] text-slate-500">Attach an image below</span>
                        </div>
                      )}
                      <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white font-bold text-xs gap-1.5 backdrop-blur-2xs">
                        <Upload className="w-4 h-4" />
                        <span>{photoSrc ? 'Replace Photo' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f && realIndex !== -1) {
                              handleImageUpload(f, (url) => {
                                handleUpdateItem(realIndex, {
                                  imageUrl: url,
                                  photoUrl: url,
                                });
                              });
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="truncate max-w-[140px] font-mono" title={photoSrc}>
                        {photoSrc.split('/').pop()}
                      </span>
                      <label className="text-[#43637D] hover:underline font-bold cursor-pointer flex items-center gap-1">
                        <Upload className="w-3 h-3" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f && realIndex !== -1) {
                              handleImageUpload(f, (url) => {
                                handleUpdateItem(realIndex, {
                                  imageUrl: url,
                                  photoUrl: url,
                                });
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Move & Delete Controls */}
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={realIndex === 0}
                        onClick={() => handleMove(realIndex, realIndex - 1)}
                        className="p-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={realIndex === observations.length - 1}
                        onClick={() => handleMove(realIndex, realIndex + 1)}
                        className="p-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(realIndex)}
                      className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs font-bold flex items-center gap-1 cursor-pointer border border-transparent hover:border-red-200 transition-colors"
                      title="Delete this observation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {/* Right Side: Issue, Recommendation & Criticality */}
                <div className="flex-1 p-5 space-y-4">
                  {/* Criticality & Manual SlNo */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-700">Criticality Rating:</span>
                      <select
                        value={obs.criticality || 'Medium'}
                        onChange={(e) => {
                          if (realIndex !== -1) {
                            handleUpdateItem(realIndex, { criticality: e.target.value as any });
                          }
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold uppercase border cursor-pointer focus:outline-none ${critBadgeClass}`}
                      >
                        <option value="High">HIGH</option>
                        <option value="Medium">MEDIUM</option>
                        <option value="Low">LOW</option>
                        <option value="NA">FOR INFO (NA)</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-bold text-slate-500">Custom Sl. No.:</label>
                      <input
                        type="number"
                        value={obs.slNo || realIndex + 1}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val) && realIndex !== -1) {
                            handleUpdateItem(realIndex, { slNo: val });
                          }
                        }}
                        className="w-16 px-2 py-0.5 rounded border border-slate-300 text-xs font-mono font-bold text-slate-800 text-center"
                      />
                    </div>
                  </div>

                  {/* Textareas */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#43637D] mb-1">
                        Issue / Observation:
                      </label>
                      <textarea
                        rows={3}
                        value={obs.issueObservation || ''}
                        onChange={(e) => {
                          if (realIndex !== -1) {
                            handleUpdateItem(realIndex, { issueObservation: e.target.value });
                          }
                        }}
                        placeholder="Detail the physical walk-through defect or observation..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-xs sm:text-[13px] text-slate-800 bg-white focus:outline-none focus:border-[#43637D] focus:ring-1 focus:ring-[#43637D]/20 leading-relaxed transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#43637D] mb-1">
                        Next Step / Recommendation:
                      </label>
                      <textarea
                        rows={3}
                        value={obs.nextStepRecommendation || ''}
                        onChange={(e) => {
                          if (realIndex !== -1) {
                            handleUpdateItem(realIndex, { nextStepRecommendation: e.target.value });
                          }
                        }}
                        placeholder="Detail the remedial action, rectification, or recommendation..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-xs sm:text-[13px] text-slate-800 bg-white focus:outline-none focus:border-[#43637D] focus:ring-1 focus:ring-[#43637D]/20 leading-relaxed transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
