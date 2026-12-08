'use client';

import React, { useState } from 'react';
import {
  MepVerticalTransportationData,
  MepEscalatorUnit,
  MepLiftUnit,
  MepVTPhotoEvidenceItem,
  MepVTChecklistItem,
} from '@/lib/types';
import { defaultMepVerticalTransportationData, emptyMepVerticalTransportationData } from '@/lib/mep-vt-data';
import {
  ArrowUpDown,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight,
  ShieldCheck,
  Award,
  Layers,
  Wrench,
  FileText,
  Camera,
  Check,
} from 'lucide-react';

interface MEPVerticalTransportationManagerProps {
  data?: MepVerticalTransportationData;
  onChange: (updated: MepVerticalTransportationData) => void;
}

export const MEPVerticalTransportationManager: React.FC<MEPVerticalTransportationManagerProps> = ({
  data,
  onChange,
}) => {
  const current = data || emptyMepVerticalTransportationData;

  const [activeTab, setActiveTab] = useState<
    'intro' | 'escalators' | 'escalator_photos' | 'lifts' | 'lift_photos' | 'breakdown_lift'
  >('intro');

  const [selectedEscalatorIdx, setSelectedEscalatorIdx] = useState(0);
  const [selectedEscalatorPart, setSelectedEscalatorPart] = useState<1 | 2>(1);

  const [selectedLiftIdx, setSelectedLiftIdx] = useState(0);
  const [selectedLiftPart, setSelectedLiftPart] = useState<1 | 2>(1);

  const [selectedEscPhotoPart, setSelectedEscPhotoPart] = useState<1 | 2>(1);

  const updateVT = (patch: Partial<MepVerticalTransportationData>) => {
    onChange({
      ...current,
      ...patch,
    });
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      if (dataUrl) onSuccess(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border-2 border-[#43637D] overflow-hidden shadow-sm">
        <div className="bg-[#43637D] px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#C8962E]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white border border-white/20">
              <ArrowUpDown className="w-5 h-5 text-[#C8962E]" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-[#C8962E] block">
                Section 04 • Building Services (MEP)
              </span>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                Vertical Transportation (Lifts & Escalators — Slides 146 to 176)
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all Vertical Transportation data to reference report defaults?')) {
                  onChange(JSON.parse(JSON.stringify(defaultMepVerticalTransportationData)));
                }
              }}
              className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border border-white/20"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C8962E]" />
              Reset All to Defaults
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-4 py-2 bg-slate-100/90 border-b border-slate-200 overflow-x-auto">
          {[
            { id: 'intro', label: '1. Overview (Slide 146)', icon: Layers },
            { id: 'escalators', label: '2. Escalator Checklists (147-158)', icon: Wrench },
            { id: 'escalator_photos', label: '3. Escalator Photos (159-160)', icon: Camera },
            { id: 'lifts', label: '4. Lift Checklists (161-175)', icon: FileText },
            { id: 'lift_photos', label: '5. Lift Machine Room Photos', icon: Camera },
            { id: 'breakdown_lift', label: '6. Breakdown Lift #6 (Slide 176)', icon: AlertTriangle },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#43637D] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C8962E]' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* =========================================================================
            TAB 1: OVERVIEW & STANDARDS (SLIDE 146)
        ========================================================================= */}
        {activeTab === 'intro' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Column: Narrative texts */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label className="text-xs font-black text-[#43637D] uppercase tracking-wider block mb-1.5">
                    Section Slide Title
                  </label>
                  <input
                    type="text"
                    value={current.introTitle || ''}
                    onChange={(e) => updateVT({ introTitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#43637D]"
                    placeholder="Vertical Transportation"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black text-[#43637D] uppercase tracking-wider block">
                      Executive Narrative & Audit Scope Paragraphs
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateVT({
                          introParagraphs: [
                            ...(current.introParagraphs || []),
                            'New observation / compliance paragraph...',
                          ],
                        })
                      }
                      className="px-2 py-1 bg-[#43637D] text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Paragraph
                    </button>
                  </div>

                  {(current.introParagraphs || []).map((p, pIdx) => (
                    <div key={pIdx} className="bg-slate-50 border border-slate-200 rounded-lg p-3 relative group">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          Paragraph #{pIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = (current.introParagraphs || []).filter((_, i) => i !== pIdx);
                            updateVT({ introParagraphs: next });
                          }}
                          className="text-slate-400 hover:text-red-600 p-1 rounded cursor-pointer"
                          title="Delete paragraph"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={p}
                        onChange={(e) => {
                          const next = [...(current.introParagraphs || [])];
                          next[pIdx] = e.target.value;
                          updateVT({ introParagraphs: next });
                        }}
                        className="w-full p-2 bg-white border border-slate-200 rounded text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#43637D]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: 2 Intro Visuals */}
              <div className="md:col-span-5 space-y-4">
                <label className="text-xs font-black text-[#43637D] uppercase tracking-wider block">
                  Reference Visuals (2 Photos on Slide 146)
                </label>

                {(current.introPhotos || []).slice(0, 2).map((photo, pIdx) => (
                  <div
                    key={photo.id || pIdx}
                    className="bg-white border-2 border-slate-200 rounded-xl overflow-hidden shadow-2xs space-y-2 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#43637D]">
                        Visual #{pIdx + 1}
                      </span>
                      <label className="px-2.5 py-1 bg-[#43637D] hover:bg-[#345066] text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" /> Change Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e, (url) => {
                              const next = [...(current.introPhotos || [])];
                              next[pIdx] = { ...next[pIdx], imageUrl: url };
                              updateVT({ introPhotos: next });
                            })
                          }
                        />
                      </label>
                    </div>

                    <div className="h-32 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex items-center justify-center">
                      {photo.imageUrl ? (
                        <img
                          src={photo.imageUrl}
                          alt={photo.caption}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">No Image</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Caption
                      </span>
                      <input
                        type="text"
                        value={photo.caption || ''}
                        onChange={(e) => {
                          const next = [...(current.introPhotos || [])];
                          next[pIdx] = { ...next[pIdx], caption: e.target.value };
                          updateVT({ introPhotos: next });
                        }}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#43637D]"
                        placeholder="Photo Caption..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: ESCALATOR CHECKLISTS (SLIDES 147–158)
        ========================================================================= */}
        {activeTab === 'escalators' && (
          <div className="p-6 space-y-6">
            {/* Escalator Unit Switcher */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
              {(current.escalators || []).map((esc, eIdx) => {
                const isSelected = selectedEscalatorIdx === eIdx;
                return (
                  <button
                    key={esc.id || eIdx}
                    type="button"
                    onClick={() => setSelectedEscalatorIdx(eIdx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#43637D] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {esc.unitName}
                  </button>
                );
              })}
            </div>

            {(() => {
              const esc = (current.escalators || [])[selectedEscalatorIdx];
              if (!esc) return <p className="text-slate-500">No escalator selected.</p>;

              const updateCurrentEscalator = (patch: Partial<MepEscalatorUnit>) => {
                const nextList = [...(current.escalators || [])];
                nextList[selectedEscalatorIdx] = { ...esc, ...patch };
                updateVT({ escalators: nextList });
              };

              const items =
                selectedEscalatorPart === 1 ? esc.checklistPart1 : esc.checklistPart2;

              const updateChecklistRow = (
                rowIdx: number,
                field: keyof MepVTChecklistItem,
                val: string
              ) => {
                const list = [...items];
                list[rowIdx] = { ...list[rowIdx], [field]: val };
                if (selectedEscalatorPart === 1) {
                  updateCurrentEscalator({ checklistPart1: list });
                } else {
                  updateCurrentEscalator({ checklistPart2: list });
                }
              };

              const addChecklistRow = () => {
                const list = [
                  ...items,
                  {
                    srNo: String.fromCharCode(65 + (items.length % 26)),
                    check: 'New Check Parameter',
                    status: 'Yes',
                    remark: '',
                  },
                ];
                if (selectedEscalatorPart === 1) {
                  updateCurrentEscalator({ checklistPart1: list });
                } else {
                  updateCurrentEscalator({ checklistPart2: list });
                }
              };

              const deleteChecklistRow = (rowIdx: number) => {
                const list = items.filter((_, i) => i !== rowIdx);
                if (selectedEscalatorPart === 1) {
                  updateCurrentEscalator({ checklistPart1: list });
                } else {
                  updateCurrentEscalator({ checklistPart2: list });
                }
              };

              return (
                <div className="space-y-6">
                  {/* Unit Metadata Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Unit Identification
                      </span>
                      <input
                        type="text"
                        value={esc.unitName}
                        onChange={(e) => updateCurrentEscalator({ unitName: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Location
                      </span>
                      <input
                        type="text"
                        value={esc.location}
                        onChange={(e) => updateCurrentEscalator({ location: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Environment
                      </span>
                      <input
                        type="text"
                        value={esc.environment || 'Indoor'}
                        onChange={(e) => updateCurrentEscalator({ environment: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Manufacturer
                      </span>
                      <input
                        type="text"
                        value={esc.manufacturer || 'Kone'}
                        onChange={(e) => updateCurrentEscalator({ manufacturer: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  {/* Observations Section (Slide 148/150/152/154/156/158 Callout Box) */}
                  <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <h4 className="text-xs font-black text-[#43637D] uppercase tracking-wider">
                          Walk-Through Observations & Recommendations ({esc.unitName})
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentEscalator({
                            observations: [...(esc.observations || []), 'New safety observation item'],
                          })
                        }
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Observation
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(esc.observations || []).map((obs, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <span className="text-amber-600 font-bold text-sm">•</span>
                          <input
                            type="text"
                            value={obs}
                            onChange={(e) => {
                              const nextObs = [...(esc.observations || [])];
                              nextObs[oIdx] = e.target.value;
                              updateCurrentEscalator({ observations: nextObs });
                            }}
                            className="flex-1 px-2.5 py-1 border border-amber-200 rounded text-xs font-medium text-slate-800 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextObs = (esc.observations || []).filter((_, i) => i !== oIdx);
                              updateCurrentEscalator({ observations: nextObs });
                            }}
                            className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Part 1 vs Part 2 Sub-Tabs */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedEscalatorPart(1)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            selectedEscalatorPart === 1
                              ? 'bg-[#43637D] text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          Part 1: Description & Clearances ({esc.checklistPart1.length} Rows)
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedEscalatorPart(2)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            selectedEscalatorPart === 2
                              ? 'bg-[#43637D] text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          Part 2: Safeties & Earthing ({esc.checklistPart2.length} Rows)
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={addChecklistRow}
                        className="px-2.5 py-1.5 bg-[#43637D] hover:bg-[#345066] text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Checklist Row
                      </button>
                    </div>

                    {/* Checklist Table */}
                    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-2xs">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-[#43637D] text-white text-[11px] font-bold uppercase tracking-wider">
                          <tr>
                            <th className="py-2 px-3 w-16 text-center border-r border-[#345066]">Sl. No.</th>
                            <th className="py-2 px-3 w-[45%] border-r border-[#345066]">Check Parameter</th>
                            <th className="py-2 px-3 w-[22%] border-r border-[#345066]">Status / Value</th>
                            <th className="py-2 px-3 w-[25%] border-r border-[#345066]">Remark</th>
                            <th className="py-2 px-2 text-center w-10">Del</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-xs">
                          {items.map((row, rIdx) => {
                            const isHeader = !row.check && row.srNo && !row.status;
                            if (isHeader) {
                              return (
                                <tr key={rIdx} className="bg-slate-100 font-bold">
                                  <td colSpan={4} className="py-1.5 px-3">
                                    <input
                                      type="text"
                                      value={row.srNo}
                                      onChange={(e) => updateChecklistRow(rIdx, 'srNo', e.target.value)}
                                      className="w-full font-black text-[#43637D] bg-transparent focus:outline-none"
                                    />
                                  </td>
                                  <td className="text-center">
                                    <button
                                      type="button"
                                      onClick={() => deleteChecklistRow(rIdx)}
                                      className="text-slate-400 hover:text-red-600 p-1"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            }
                            return (
                              <tr key={rIdx} className="hover:bg-slate-50/70">
                                <td className="py-1 px-2 border-r border-slate-200 text-center">
                                  <input
                                    type="text"
                                    value={row.srNo}
                                    onChange={(e) => updateChecklistRow(rIdx, 'srNo', e.target.value)}
                                    className="w-full text-center font-bold text-slate-700 bg-transparent focus:outline-none"
                                  />
                                </td>
                                <td className="py-1 px-2 border-r border-slate-200">
                                  <input
                                    type="text"
                                    value={row.check}
                                    onChange={(e) => updateChecklistRow(rIdx, 'check', e.target.value)}
                                    className="w-full text-slate-800 bg-transparent focus:outline-none"
                                  />
                                </td>
                                <td className="py-1 px-2 border-r border-slate-200">
                                  <div className="flex items-center gap-1">
                                    <input
                                      type="text"
                                      value={row.status}
                                      onChange={(e) => updateChecklistRow(rIdx, 'status', e.target.value)}
                                      className="flex-1 font-semibold text-slate-900 bg-transparent focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => updateChecklistRow(rIdx, 'status', 'Yes')}
                                      className="px-1 text-[10px] font-black text-emerald-700 hover:bg-emerald-50 rounded"
                                    >
                                      Y
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateChecklistRow(rIdx, 'status', 'No')}
                                      className="px-1 text-[10px] font-black text-red-700 hover:bg-red-50 rounded"
                                    >
                                      N
                                    </button>
                                  </div>
                                </td>
                                <td className="py-1 px-2 border-r border-slate-200">
                                  <input
                                    type="text"
                                    value={row.remark}
                                    onChange={(e) => updateChecklistRow(rIdx, 'remark', e.target.value)}
                                    className="w-full text-slate-600 bg-transparent focus:outline-none"
                                    placeholder="Optional remark..."
                                  />
                                </td>
                                <td className="py-1 px-1 text-center">
                                  <button
                                    type="button"
                                    onClick={() => deleteChecklistRow(rIdx)}
                                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =========================================================================
            TAB 3: ESCALATOR PHOTOGRAPHIC EVIDENCE (SLIDES 159 & 160)
        ========================================================================= */}
        {activeTab === 'escalator_photos' && (
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedEscPhotoPart(1)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  selectedEscPhotoPart === 1
                    ? 'bg-[#43637D] text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Part 1 (Slide 159: Deficiencies & Safeties)
              </button>
              <button
                type="button"
                onClick={() => setSelectedEscPhotoPart(2)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  selectedEscPhotoPart === 2
                    ? 'bg-[#43637D] text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Part 2 (Slide 160: Operation & Compliance)
              </button>
            </div>

            {(() => {
              const photoSet: MepVTPhotoEvidenceItem[] =
                selectedEscPhotoPart === 1
                  ? current.escalatorPhotos1 || defaultMepVerticalTransportationData.escalatorPhotos1 || []
                  : current.escalatorPhotos2 || defaultMepVerticalTransportationData.escalatorPhotos2 || [];

              const updatePhoto = (photoOffset: number, patch: Partial<MepVTPhotoEvidenceItem>) => {
                const nextList = [...photoSet];
                nextList[photoOffset] = { ...nextList[photoOffset], ...patch };
                if (selectedEscPhotoPart === 1) {
                  updateVT({ escalatorPhotos1: nextList });
                } else {
                  updateVT({ escalatorPhotos2: nextList });
                }
              };

              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {photoSet.map((photo: MepVTPhotoEvidenceItem, pIdx: number) => (
                    <div
                      key={photo.id || pIdx}
                      className="bg-white border-2 border-slate-200 rounded-xl overflow-hidden shadow-2xs p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-[#43637D]">
                          Photo #{(selectedEscPhotoPart - 1) * 6 + pIdx + 1}
                        </span>
                        <label className="px-2 py-0.5 bg-[#43637D] hover:bg-[#345066] text-white rounded text-[10.5px] font-bold flex items-center gap-1 cursor-pointer">
                          <Upload className="w-3 h-3" /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e, (url) => updatePhoto(pIdx, { imageUrl: url }))
                            }
                          />
                        </label>
                      </div>

                      <div className="h-36 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex items-center justify-center">
                        {photo.imageUrl ? (
                          <img
                            src={photo.imageUrl}
                            alt={photo.caption}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">No Image</span>
                        )}
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Caption
                        </span>
                        <input
                          type="text"
                          value={photo.caption || ''}
                          onChange={(e) => updatePhoto(pIdx, { caption: e.target.value })}
                          className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#43637D]"
                          placeholder="Caption..."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* =========================================================================
            TAB 4: LIFT CHECKLISTS & SPECS (SLIDES 161–175)
        ========================================================================= */}
        {activeTab === 'lifts' && (
          <div className="p-6 space-y-6">
            {/* Operational Lift Switcher (Lifts 1 to 5) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
              {(current.lifts || []).slice(0, 5).map((lift, lIdx) => {
                const isSelected = selectedLiftIdx === lIdx;
                return (
                  <button
                    key={lift.id || lIdx}
                    type="button"
                    onClick={() => setSelectedLiftIdx(lIdx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#43637D] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {lift.equipmentId} ({lift.status})
                  </button>
                );
              })}
            </div>

            {(() => {
              const lift = (current.lifts || [])[selectedLiftIdx];
              if (!lift) return <p className="text-slate-500">No lift selected.</p>;

              const updateCurrentLift = (patch: Partial<MepLiftUnit>) => {
                const nextList = [...(current.lifts || [])];
                nextList[selectedLiftIdx] = { ...lift, ...patch };
                updateVT({ lifts: nextList });
              };

              const items: MepVTChecklistItem[] =
                (selectedLiftPart === 1 ? lift.checklistPart1 : lift.checklistPart2) || [];

              const updateChecklistRow = (
                rowIdx: number,
                field: keyof MepVTChecklistItem,
                val: string
              ) => {
                const list = [...items];
                list[rowIdx] = { ...list[rowIdx], [field]: val };
                if (selectedLiftPart === 1) {
                  updateCurrentLift({ checklistPart1: list });
                } else {
                  updateCurrentLift({ checklistPart2: list });
                }
              };

              const addChecklistRow = () => {
                const list = [
                  ...items,
                  {
                    srNo: String.fromCharCode(65 + (items.length % 26)),
                    check: 'New Check Parameter',
                    status: 'Yes',
                    remark: '',
                  },
                ];
                if (selectedLiftPart === 1) {
                  updateCurrentLift({ checklistPart1: list });
                } else {
                  updateCurrentLift({ checklistPart2: list });
                }
              };

              const deleteChecklistRow = (rowIdx: number) => {
                const list = items.filter((_, i) => i !== rowIdx);
                if (selectedLiftPart === 1) {
                  updateCurrentLift({ checklistPart1: list });
                } else {
                  updateCurrentLift({ checklistPart2: list });
                }
              };

              return (
                <div className="space-y-6">
                  {/* Specifications Card (6 fields on Slide 161) */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Equipment Identification
                      </span>
                      <input
                        type="text"
                        value={lift.equipmentId}
                        onChange={(e) => updateCurrentLift({ equipmentId: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Capacity
                      </span>
                      <input
                        type="text"
                        value={lift.capacity}
                        onChange={(e) => updateCurrentLift({ capacity: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Location
                      </span>
                      <input
                        type="text"
                        value={lift.location}
                        onChange={(e) => updateCurrentLift({ location: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Operating Status
                      </span>
                      <input
                        type="text"
                        value={lift.status}
                        onChange={(e) => updateCurrentLift({ status: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-bold text-emerald-700 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Type & Levels
                      </span>
                      <input
                        type="text"
                        value={
                          lift.typeAndLevels ||
                          `${lift.type || 'Passenger'} / Level : ${lift.level || 'LG to 2nd Floor'}`
                        }
                        onChange={(e) =>
                          updateCurrentLift({ typeAndLevels: e.target.value, type: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        Installation Year
                      </span>
                      <input
                        type="text"
                        value={lift.installationYear}
                        onChange={(e) => updateCurrentLift({ installationYear: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                      />
                    </div>
                  </div>

                  {/* Part 1 vs Part 2 Sub-Tabs */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedLiftPart(1)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            selectedLiftPart === 1
                              ? 'bg-[#43637D] text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          Part 1: Pit, Car & Car Top ({lift.checklistPart1?.length || 0} Rows)
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedLiftPart(2)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            selectedLiftPart === 2
                              ? 'bg-[#43637D] text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          Part 2: Machine Room & Landings ({lift.checklistPart2?.length || 0} Rows)
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={addChecklistRow}
                        className="px-2.5 py-1.5 bg-[#43637D] hover:bg-[#345066] text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Checklist Row
                      </button>
                    </div>

                    {/* Checklist Table */}
                    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-2xs">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-[#43637D] text-white text-[11px] font-bold uppercase tracking-wider">
                          <tr>
                            <th className="py-2 px-3 w-16 text-center border-r border-[#345066]">Si. No.</th>
                            <th className="py-2 px-3 w-[45%] border-r border-[#345066]">Check Parameter</th>
                            <th className="py-2 px-3 w-[22%] border-r border-[#345066]">Status / Value</th>
                            <th className="py-2 px-3 w-[25%] border-r border-[#345066]">Remark</th>
                            <th className="py-2 px-2 text-center w-10">Del</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-xs">
                          {items.map((row, rIdx) => {
                            const isHeader = !row.check && row.srNo && !row.status;
                            if (isHeader) {
                              return (
                                <tr key={rIdx} className="bg-slate-100 font-bold">
                                  <td colSpan={4} className="py-1.5 px-3">
                                    <input
                                      type="text"
                                      value={row.srNo}
                                      onChange={(e) => updateChecklistRow(rIdx, 'srNo', e.target.value)}
                                      className="w-full font-black text-[#43637D] bg-transparent focus:outline-none"
                                    />
                                  </td>
                                  <td className="text-center">
                                    <button
                                      type="button"
                                      onClick={() => deleteChecklistRow(rIdx)}
                                      className="text-slate-400 hover:text-red-600 p-1"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            }
                            return (
                              <tr key={rIdx} className="hover:bg-slate-50/70">
                                <td className="py-1 px-2 border-r border-slate-200 text-center">
                                  <input
                                    type="text"
                                    value={row.srNo}
                                    onChange={(e) => updateChecklistRow(rIdx, 'srNo', e.target.value)}
                                    className="w-full text-center font-bold text-slate-700 bg-transparent focus:outline-none"
                                  />
                                </td>
                                <td className="py-1 px-2 border-r border-slate-200">
                                  <input
                                    type="text"
                                    value={row.check}
                                    onChange={(e) => updateChecklistRow(rIdx, 'check', e.target.value)}
                                    className="w-full text-slate-800 bg-transparent focus:outline-none"
                                  />
                                </td>
                                <td className="py-1 px-2 border-r border-slate-200">
                                  <div className="flex items-center gap-1">
                                    <input
                                      type="text"
                                      value={row.status}
                                      onChange={(e) => updateChecklistRow(rIdx, 'status', e.target.value)}
                                      className="flex-1 font-semibold text-slate-900 bg-transparent focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => updateChecklistRow(rIdx, 'status', 'Functional')}
                                      className="px-1 text-[10px] font-black text-emerald-700 hover:bg-emerald-50 rounded"
                                    >
                                      OK
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateChecklistRow(rIdx, 'status', 'Not functional')}
                                      className="px-1 text-[10px] font-black text-red-700 hover:bg-red-50 rounded"
                                    >
                                      NO
                                    </button>
                                  </div>
                                </td>
                                <td className="py-1 px-2 border-r border-slate-200">
                                  <input
                                    type="text"
                                    value={row.remark}
                                    onChange={(e) => updateChecklistRow(rIdx, 'remark', e.target.value)}
                                    className="w-full text-slate-600 bg-transparent focus:outline-none"
                                    placeholder="Optional remark..."
                                  />
                                </td>
                                <td className="py-1 px-1 text-center">
                                  <button
                                    type="button"
                                    onClick={() => deleteChecklistRow(rIdx)}
                                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =========================================================================
            TAB 5: LIFT MACHINE ROOM PHOTOS & OBSERVATIONS (SLIDES 163, 166, 169, 172, 175)
        ========================================================================= */}
        {activeTab === 'lift_photos' && (
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
              {(current.lifts || []).slice(0, 5).map((lift, lIdx) => {
                const isSelected = selectedLiftIdx === lIdx;
                return (
                  <button
                    key={lift.id || lIdx}
                    type="button"
                    onClick={() => setSelectedLiftIdx(lIdx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#43637D] text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {lift.equipmentId} (Evidence Slide)
                  </button>
                );
              })}
            </div>

            {(() => {
              const lift = (current.lifts || [])[selectedLiftIdx];
              if (!lift) return <p className="text-slate-500">No lift selected.</p>;

              const updateCurrentLift = (patch: Partial<MepLiftUnit>) => {
                const nextList = [...(current.lifts || [])];
                nextList[selectedLiftIdx] = { ...lift, ...patch };
                updateVT({ lifts: nextList });
              };

              const updateLiftPhoto = (
                photoIdx: number,
                patch: Partial<MepVTPhotoEvidenceItem>
              ) => {
                const nextPhotos = [...(lift.photos || [])];
                nextPhotos[photoIdx] = { ...nextPhotos[photoIdx], ...patch };
                updateCurrentLift({ photos: nextPhotos });
              };

              return (
                <div className="space-y-6">
                  {/* Defect Register Observations */}
                  <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <h4 className="text-xs font-black text-[#43637D] uppercase tracking-wider">
                          Machine Room Defect Register & Observations ({lift.equipmentId})
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentLift({
                            observations: [
                              ...(lift.observations || []),
                              'New machine room observation...',
                            ],
                          })
                        }
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Defect
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(lift.observations || []).map((obs, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2 bg-white p-1.5 rounded border border-amber-200">
                          <span className="text-amber-600 font-bold text-sm shrink-0">•</span>
                          <input
                            type="text"
                            value={obs}
                            onChange={(e) => {
                              const nextObs = [...(lift.observations || [])];
                              nextObs[oIdx] = e.target.value;
                              updateCurrentLift({ observations: nextObs });
                            }}
                            className="flex-1 text-xs font-medium text-slate-800 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextObs = (lift.observations || []).filter((_, i) => i !== oIdx);
                              updateCurrentLift({ observations: nextObs });
                            }}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 6 Component Photos */}
                  <div>
                    <h4 className="text-xs font-black text-[#43637D] uppercase tracking-wider mb-3">
                      6 Machine Room Component Photos ({lift.equipmentId})
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(lift.photos || []).slice(0, 6).map((photo, pIdx) => (
                        <div
                          key={photo.id || pIdx}
                          className="bg-white border-2 border-slate-200 rounded-xl overflow-hidden shadow-2xs p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-[#43637D]">
                              Component Photo #{pIdx + 1}
                            </span>
                            <label className="px-2 py-0.5 bg-[#43637D] hover:bg-[#345066] text-white rounded text-[10.5px] font-bold flex items-center gap-1 cursor-pointer">
                              <Upload className="w-3 h-3" /> Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleImageUpload(e, (url) =>
                                    updateLiftPhoto(pIdx, { imageUrl: url })
                                  )
                                }
                              />
                            </label>
                          </div>

                          <div className="h-32 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex items-center justify-center">
                            {photo.imageUrl ? (
                              <img
                                src={photo.imageUrl}
                                alt={photo.caption}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xs text-slate-400">No Image</span>
                            )}
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                              Caption
                            </span>
                            <input
                              type="text"
                              value={photo.caption || ''}
                              onChange={(e) => updateLiftPhoto(pIdx, { caption: e.target.value })}
                              className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#43637D]"
                              placeholder="Caption..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =========================================================================
            TAB 6: BREAKDOWN LIFT #6 & AUDITOR NOTE (SLIDE 176)
        ========================================================================= */}
        {activeTab === 'breakdown_lift' && (
          <div className="p-6 space-y-6">
            {(() => {
              const breakdownLift = (current.lifts || [])[5] || {
                id: 'lift-6',
                equipmentId: 'Lift # 6',
                location: 'Food Court back side',
                typeAndLevels: 'Service (LG to 2nd Floor)',
                status: 'Non-Operational',
                capacity: 'Not mentioned (Motor: 3.6 kW)',
                installationYear: '2004-05 (Confirmed by Site team)',
                observations: [
                  'Lift#06 which is located at back side of food court is not operational since long due to door and controlling issue.',
                ],
                checklistPart1: [],
                checklistPart2: [],
                photos: [],
              };

              const updateLift6 = (patch: Partial<MepLiftUnit>) => {
                const nextList = [...(current.lifts || [])];
                nextList[5] = { ...breakdownLift, ...patch };
                updateVT({ lifts: nextList });
              };

              return (
                <div className="space-y-6">
                  {/* Lift #6 Specs */}
                  <div className="bg-red-50/50 border-2 border-red-200 rounded-xl p-4 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-red-600" />
                      <h4 className="text-xs font-black text-red-950 uppercase tracking-wider">
                        Lift #6 Specifications (Breakdown Service Lift)
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Equipment ID
                        </span>
                        <input
                          type="text"
                          value={breakdownLift.equipmentId}
                          onChange={(e) => updateLift6({ equipmentId: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Location
                        </span>
                        <input
                          type="text"
                          value={breakdownLift.location}
                          onChange={(e) => updateLift6({ location: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Operating Status
                        </span>
                        <input
                          type="text"
                          value={breakdownLift.status}
                          onChange={(e) => updateLift6({ status: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-black text-red-600 bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Type & Travelling Levels
                        </span>
                        <input
                          type="text"
                          value={
                            breakdownLift.typeAndLevels ||
                            `${breakdownLift.type || 'Service'} (${breakdownLift.level || 'LG to 2nd Floor'})`
                          }
                          onChange={(e) =>
                            updateLift6({ typeAndLevels: e.target.value, type: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Capacity / Motor
                        </span>
                        <input
                          type="text"
                          value={breakdownLift.capacity}
                          onChange={(e) => updateLift6({ capacity: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Installation Year
                        </span>
                        <input
                          type="text"
                          value={breakdownLift.installationYear}
                          onChange={(e) => updateLift6({ installationYear: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-800 bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Diagnostic Observations */}
                  <div className="bg-white border-2 border-red-300 rounded-xl p-4 space-y-2">
                    <label className="text-xs font-black text-red-950 uppercase tracking-wider block">
                      Diagnostic Walk-Through Observations (Lift #6)
                    </label>
                    <textarea
                      rows={3}
                      value={breakdownLift.observations?.[0] || ''}
                      onChange={(e) => updateLift6({ observations: [e.target.value] })}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs leading-relaxed text-slate-800 focus:outline-none focus:ring-1 focus:ring-red-500"
                    />
                  </div>

                  {/* Official Statutory Inspector & Auditor Note */}
                  <div className="bg-white border-2 border-[#C8962E] rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#C8962E]" />
                      <label className="text-xs font-black text-[#43637D] uppercase tracking-wider">
                        Official Statutory Lift Inspector & MEP Consultant Endorsement Note
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      value={
                        current.auditorNote ||
                        current.liftInspectorNote ||
                        'Note: All Lifts and Escalators are inspected by Ex. Chief Electrical Inspector & Inspector of Lifts - Delhi Mr. Krishan Lal Grover along with MEP Consultant Deekshit Kumar.'
                      }
                      onChange={(e) =>
                        updateVT({
                          auditorNote: e.target.value,
                          liftInspectorNote: e.target.value,
                        })
                      }
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs font-medium leading-relaxed text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#43637D]"
                    />
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
