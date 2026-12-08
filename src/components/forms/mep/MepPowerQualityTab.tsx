'use client';

import React, { useState } from 'react';
import {
  MEPElectricalSectionData,
  TransformerDetailedAuditItem,
  TransformerAuditRow,
  TransformerPhotoItem,
  MepPowerQualityData,
  MepPowerQualityRow,
  MepPowerQualityWaveformItem,
} from '@/lib/types';
import { defaultMEPElectricalSection } from '@/lib/mep-electrical-data';
import {
  Sliders,
  Plus,
  Trash2,
  Upload,
  Activity,
  Image as ImageIcon,
  RotateCcw,
  CheckCircle2,
  Camera,
  Layers,
  Search,
  FileText,
  Filter,
} from 'lucide-react';

interface MepPowerQualityTabProps {
  current: MEPElectricalSectionData;
  update: (patch: Partial<MEPElectricalSectionData>) => void;
  handleImageUpload: (file: File, onSuccess: (url: string) => void) => void;
}

type PowerQualitySubTab = 'transformers' | 'photos' | 'pq_audit' | 'waveforms';

export const MepPowerQualityTab: React.FC<MepPowerQualityTabProps> = ({
  current,
  update,
  handleImageUpload,
}) => {
  const [subTab, setSubTab] = useState<PowerQualitySubTab>('transformers');

  // SubTab 1: Detailed Transformers data
  const detailedTransformers: TransformerDetailedAuditItem[] =
    current.detailedTransformers || [];

  const [selectedTrIdx, setSelectedTrIdx] = useState<number>(0);
  const [checklistSearch, setChecklistSearch] = useState<string>('');

  const activeTransformer =
    detailedTransformers[selectedTrIdx] || detailedTransformers[0] || {
      id: 'tr-new',
      tag: 'Transformer No. 1',
      title: 'Equipment Description: Transformer No. 1',
      subtitle: '33kV/11kV Step-Down Transformer',
      introText: '',
      rows: [],
    };

  // SubTab 2: Transformer Photos
  const transformerPhotos: TransformerPhotoItem[] =
    current.transformerPhotos || [];

  // SubTab 3: Power Quality Analysis data
  const pq: MepPowerQualityData = current.powerQuality || {
    introText: '',
    meterImage: '/reference-assets/mep/slide_74_img_1.jpg',
    observations: [],
    summaryRows: [],
    waveformImages: [],
  };
  const pqRows = pq.summaryRows || [];

  // SubTab 4: Power Quality Waveforms data (2 per slide across Slides 75 to 85)
  const waveforms: MepPowerQualityWaveformItem[] =
    pq.waveformImages || [];

  const [waveformFilter, setWaveformFilter] = useState<string>('all');

  const updatePQ = (patch: Partial<MepPowerQualityData>) => {
    update({ powerQuality: { ...pq, ...patch } });
  };

  const updateDetailedTransformers = (next: TransformerDetailedAuditItem[]) => {
    update({ detailedTransformers: next });
  };

  const updatePhotos = (next: TransformerPhotoItem[]) => {
    update({ transformerPhotos: next });
  };

  const updateWaveforms = (next: MepPowerQualityWaveformItem[]) => {
    updatePQ({ waveformImages: next });
  };

  // Filter checklist rows by search query
  const filteredChecklistRows = (activeTransformer.rows || []).filter((r) => {
    if (!checklistSearch.trim()) return true;
    const q = checklistSearch.toLowerCase();
    return (
      r.particulars.toLowerCase().includes(q) ||
      r.status.toLowerCase().includes(q) ||
      (r.category && r.category.toLowerCase().includes(q))
    );
  });

  // Filter waveforms by transformer
  const filteredWaveforms = waveforms.filter((wf) => {
    if (waveformFilter === 'all') return true;
    return wf.transformer.toLowerCase().includes(waveformFilter.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* SECTION HEADER & SUB-NAVIGATION */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-heading text-base font-bold text-[#1B2A4A] flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#43637d]" />
              <span>Section 04: Transformers & Power Quality Audit (Slides 71 to 85)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive equipment specifications, 6-photo physical evidence, IEEE 519 harmonics analysis, and 2-per-page waveform graphs.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              update({
                detailedTransformers: defaultMEPElectricalSection.detailedTransformers || [],
                transformerPhotos: defaultMEPElectricalSection.transformerPhotos || [],
                powerQuality: defaultMEPElectricalSection.powerQuality,
              });
            }}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-lg flex items-center gap-1.5 transition-all border border-slate-300 self-start sm:self-auto cursor-pointer"
            title="Reset Transformers, Photos, and Power Quality to reference format"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset All Tab 4 Data</span>
          </button>
        </div>

        {/* SUB-TABS NAVIGATION PILLS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            {
              id: 'transformers',
              label: '1. Transformer Checklists',
              sub: 'Slides 71 & 72 (34 & 36 Rows)',
              icon: Layers,
              count: `${detailedTransformers.length} Units`,
            },
            {
              id: 'photos',
              label: '2. Photographic Evidence',
              sub: 'Slide 73 (6-Photo Grid)',
              icon: Camera,
              count: `${transformerPhotos.length} Photos`,
            },
            {
              id: 'pq_audit',
              label: '3. PQ Analysis Table',
              sub: 'Slide 74 (Meter & Parameters)',
              icon: Activity,
              count: `${pqRows.length} Locations`,
            },
            {
              id: 'waveforms',
              label: '4. Waveform Graphs',
              sub: 'Slides 75-85 (2 Graphs/Slide)',
              icon: ImageIcon,
              count: `${waveforms.length} Graphs`,
            },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id as PowerQualitySubTab)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-[#1B2A4A] text-white border-[#1B2A4A] shadow-xs'
                    : 'bg-slate-50/70 hover:bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-1.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="font-heading text-xs font-bold">{item.label}</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.count}
                  </span>
                </div>
                <span className={`text-[10px] ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                  {item.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: DETAILED TRANSFORMER CHECKLISTS (SLIDES 71 & 72) */}
      {subTab === 'transformers' && (
        <div className="space-y-5">
          {/* Transformer Units Selector */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                  Select Transformer Unit Specification (Slides 71 & 72)
                </span>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {detailedTransformers.map((tr, idx) => (
                    <button
                      key={tr.id || idx}
                      type="button"
                      onClick={() => setSelectedTrIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
                        selectedTrIdx === idx
                          ? 'bg-[#1B2A4A] text-white border-[#1B2A4A] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <span>{tr.tag}</span>
                      <span className="text-[10px] opacity-75 font-mono">
                        ({(tr.rows || []).length} rows)
                      </span>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      const newTr: TransformerDetailedAuditItem = {
                        id: `tr-${Date.now()}`,
                        tag: `Transformer No. ${detailedTransformers.length + 1}`,
                        title: `Equipment Description: Transformer No. ${detailedTransformers.length + 1}`,
                        subtitle: 'Step-Down Transformer',
                        introText:
                          'Transformed power supply with 415 V is distributed to the various LT loads through Main LT Panel.',
                        rows: [
                          { id: `r-${Date.now()}-1`, particulars: 'Voltage Transformation', status: '11kV/415V' },
                          { id: `r-${Date.now()}-2`, particulars: 'Type', status: 'Cast Resin Dry Type' },
                          { id: `r-${Date.now()}-3`, particulars: 'Capacity', status: '2000 kVA' },
                          { id: `r-${Date.now()}-4`, particulars: 'Make', status: 'Voltamp' },
                          { id: `r-${Date.now()}-5`, particulars: 'Installation Year', status: '2010' },
                          { id: `r-${Date.now()}-6`, particulars: 'Condition of Tap / OLTC', status: 'Functional' },
                          { id: `r-${Date.now()}-7`, particulars: 'Winding Material', status: 'Copper' },
                          { id: `r-${Date.now()}-8`, particulars: 'Earthing Status', status: '2 GI body and copper neutral intact' },
                        ],
                      };
                      const next = [...detailedTransformers, newTr];
                      updateDetailedTransformers(next);
                      setSelectedTrIdx(next.length - 1);
                    }}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Unit</span>
                  </button>
                </div>
              </div>

              {detailedTransformers.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = detailedTransformers.filter((_, i) => i !== selectedTrIdx);
                    updateDetailedTransformers(next);
                    setSelectedTrIdx(Math.max(0, selectedTrIdx - 1));
                  }}
                  className="px-3 py-1.5 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg text-xs font-bold flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                  title="Delete this transformer checklist"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Selected Unit</span>
                </button>
              )}
            </div>

            {/* Selected Unit Meta Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                  Tag Name
                </label>
                <input
                  type="text"
                  value={activeTransformer.tag}
                  onChange={(e) => {
                    const next = [...detailedTransformers];
                    next[selectedTrIdx] = { ...next[selectedTrIdx], tag: e.target.value };
                    updateDetailedTransformers(next);
                  }}
                  placeholder="e.g. Transformer No. 1"
                  className="w-full p-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                  Slide Heading Title & Description
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={activeTransformer.title}
                    onChange={(e) => {
                      const next = [...detailedTransformers];
                      next[selectedTrIdx] = { ...next[selectedTrIdx], title: e.target.value };
                      updateDetailedTransformers(next);
                    }}
                    placeholder="e.g. Equipment Description: Transformer No. 1 (Oil Type)"
                    className="flex-1 p-2 rounded-lg border border-slate-300 text-xs font-bold text-[#1B2A4A] bg-white"
                  />
                  <input
                    type="text"
                    value={activeTransformer.subtitle || ''}
                    onChange={(e) => {
                      const next = [...detailedTransformers];
                      next[selectedTrIdx] = { ...next[selectedTrIdx], subtitle: e.target.value };
                      updateDetailedTransformers(next);
                    }}
                    placeholder="e.g. 1 x 10,000 kVA, 33kV/11kV"
                    className="w-48 p-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                Introductory Technical Scope Narrative
              </label>
              <textarea
                rows={2}
                value={activeTransformer.introText || ''}
                onChange={(e) => {
                  const next = [...detailedTransformers];
                  next[selectedTrIdx] = { ...next[selectedTrIdx], introText: e.target.value };
                  updateDetailedTransformers(next);
                }}
                placeholder="The HT power supply is transformed in two stages from 33kV to 415V..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white leading-relaxed"
              />
            </div>
          </div>

          {/* Checklist Table (Matches 3rd Image, Slides 71 & 72) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#43637d]" />
                    <span>Technical Checklist & Physical Inspection Table</span>
                  </h4>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {(activeTransformer.rows || []).length} Particulars Verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Matches Reference Image 3 (Slides 71 & 72). 2-column checklist covering electrical parameters, OLTC, cooling, silica gel, earthing, and physical health.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={checklistSearch}
                    onChange={(e) => setChecklistSearch(e.target.value)}
                    placeholder="Search checklist..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:bg-white w-40 sm:w-52"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newRow: TransformerAuditRow = {
                      id: `tr-row-${Date.now()}`,
                      particulars: 'New Inspection Item',
                      status: 'Complied / Satisfactory',
                    };
                    const next = [...detailedTransformers];
                    next[selectedTrIdx] = {
                      ...next[selectedTrIdx],
                      rows: [...(next[selectedTrIdx].rows || []), newRow],
                    };
                    updateDetailedTransformers(next);
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Checklist Row</span>
                </button>
              </div>
            </div>

            {/* Checklist Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#1B2A4A] text-white font-bold">
                    <th className="py-2.5 px-3 w-[8%] text-center">#</th>
                    <th className="py-2.5 px-3 w-[44%]">Particulars</th>
                    <th className="py-2.5 px-3 w-[40%]">Status / Findings</th>
                    <th className="py-2.5 px-2 w-[8%] text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredChecklistRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-xs text-slate-400 italic">
                        No checklist items match &quot;{checklistSearch}&quot;.
                      </td>
                    </tr>
                  ) : (
                    filteredChecklistRows.map((row, rIdx) => {
                      // Find real index in activeTransformer.rows
                      const realIndex = (activeTransformer.rows || []).findIndex(
                        (r) => r.id === row.id
                      );

                      return (
                        <tr
                          key={row.id || rIdx}
                          className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}
                        >
                          <td className="py-2 px-3 text-center font-mono font-bold text-slate-400">
                            {realIndex >= 0 ? realIndex + 1 : rIdx + 1}
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={row.particulars}
                              onChange={(e) => {
                                const next = [...detailedTransformers];
                                const rowsCopy = [...(next[selectedTrIdx].rows || [])];
                                rowsCopy[realIndex] = { ...rowsCopy[realIndex], particulars: e.target.value };
                                next[selectedTrIdx] = { ...next[selectedTrIdx], rows: rowsCopy };
                                updateDetailedTransformers(next);
                              }}
                              className="w-full p-1.5 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-semibold text-slate-900 bg-transparent focus:bg-white text-xs"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={row.status}
                                onChange={(e) => {
                                  const next = [...detailedTransformers];
                                  const rowsCopy = [...(next[selectedTrIdx].rows || [])];
                                  rowsCopy[realIndex] = { ...rowsCopy[realIndex], status: e.target.value };
                                  next[selectedTrIdx] = { ...next[selectedTrIdx], rows: rowsCopy };
                                  updateDetailedTransformers(next);
                                }}
                                className="flex-1 p-1.5 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 text-slate-800 bg-transparent focus:bg-white text-xs font-medium"
                              />

                              {/* Quick status shortcuts */}
                              <div className="hidden sm:flex items-center gap-1">
                                {['Operational', 'Complied', 'Functional'].map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => {
                                      const next = [...detailedTransformers];
                                      const rowsCopy = [...(next[selectedTrIdx].rows || [])];
                                      rowsCopy[realIndex] = { ...rowsCopy[realIndex], status: st };
                                      next[selectedTrIdx] = { ...next[selectedTrIdx], rows: rowsCopy };
                                      updateDetailedTransformers(next);
                                    }}
                                    className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold"
                                    title={`Set status to "${st}"`}
                                  >
                                    {st.slice(0, 4)}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...detailedTransformers];
                                const rowsCopy = (next[selectedTrIdx].rows || []).filter(
                                  (_, i) => i !== realIndex
                                );
                                next[selectedTrIdx] = { ...next[selectedTrIdx], rows: rowsCopy };
                                updateDetailedTransformers(next);
                              }}
                              className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                              title="Delete row"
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
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PHOTOGRAPHIC EVIDENCE GRID (SLIDE 73) */}
      {subTab === 'photos' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#43637d]" />
                  <span>Transformer Photographic Evidence (Slide 73)</span>
                </h4>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  6-Photo Grid per Slide
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Matches Reference Image 4 (Slide 73). Captures photos of transformer installations, marshal boxes, coil insulation, and earthing strips.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const newPhoto: TransformerPhotoItem = {
                    id: `tp-${Date.now()}`,
                    title: `Transformer Photo ${transformerPhotos.length + 1}`,
                    imageUrl: '/reference-assets/mep/slide_73_img_1.jpg',
                    caption: 'Transformer inspection detail',
                  };
                  updatePhotos([...transformerPhotos, newPhoto]);
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Evidence Photo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  updatePhotos(defaultMEPElectricalSection.transformerPhotos || []);
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1 border border-slate-300 cursor-pointer"
                title="Reset to 6 authentic reference photos"
              >
                <RotateCcw className="w-3 h-3 text-slate-500" />
                <span>Reset 6 Photos</span>
              </button>
            </div>
          </div>

          {/* 6-Photo Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {transformerPhotos.map((photo, pIdx) => {
              const slidePage = Math.floor(pIdx / 6) + 1;
              const photoSlot = (pIdx % 6) + 1;

              return (
                <div
                  key={photo.id || pIdx}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden shadow-2xs flex flex-col justify-between"
                >
                  <div className="bg-[#1B2A4A] text-white px-3 py-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-900 font-extrabold text-[10px] flex items-center justify-center">
                        {pIdx + 1}
                      </span>
                      <span>Photo #{pIdx + 1}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-300 font-mono">
                        Slide 73 ({photoSlot}/6)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = transformerPhotos.filter((_, i) => i !== pIdx);
                          updatePhotos(next);
                        }}
                        className="p-1 text-red-300 hover:text-white hover:bg-red-600 rounded transition-all cursor-pointer"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Photo Preview & Upload Overlay */}
                  <div className="h-44 bg-slate-900 relative group overflow-hidden flex items-center justify-center">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />

                    <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white font-bold text-xs gap-1">
                      <Upload className="w-5 h-5 text-amber-300" />
                      <span>Upload / Replace Photo</span>
                      <span className="text-[10px] text-slate-300">Click to select image file</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) => {
                              const next = [...transformerPhotos];
                              next[pIdx] = { ...next[pIdx], imageUrl: url };
                              updatePhotos(next);
                            });
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Photo Title & Caption Inputs */}
                  <div className="p-3 bg-white space-y-2 border-t border-slate-200">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                        Photo Title
                      </label>
                      <input
                        type="text"
                        value={photo.title}
                        onChange={(e) => {
                          const next = [...transformerPhotos];
                          next[pIdx] = { ...next[pIdx], title: e.target.value };
                          updatePhotos(next);
                        }}
                        placeholder="e.g. Transformer - 1"
                        className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-900 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                        Caption / Description
                      </label>
                      <textarea
                        rows={2}
                        value={photo.caption || ''}
                        onChange={(e) => {
                          const next = [...transformerPhotos];
                          next[pIdx] = { ...next[pIdx], caption: e.target.value };
                          updatePhotos(next);
                        }}
                        placeholder="e.g. 2000 kVA Dry type Cast Resin transformer at Energy Centre"
                        className="w-full p-1.5 rounded border border-slate-300 text-xs text-slate-800 bg-white leading-tight"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: POWER QUALITY ANALYSIS TABLE & METER (SLIDE 74) */}
      {subTab === 'pq_audit' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#43637d]" />
                  <span>Power Quality Audit: Harmonics & Recorded Parameters (Slide 74)</span>
                </h4>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  IEEE 519 Standard Compliance
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Displays the Power Quality Analyzer meter photograph, recorded voltage/current distortion parameters table, and IEEE 519 evaluation bullets.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const newRow: MepPowerQualityRow = {
                  id: `pq-${Date.now()}`,
                  location: `Transformer No-${pqRows.length + 1}`,
                  voltage: '400 - 408 V',
                  thdv: '2.5%',
                  current: '850 - 950 A',
                  thdi: '10.0%',
                  kw: '620 kW',
                  kva: '640 kVA',
                  pf: '0.97',
                };
                updatePQ({ summaryRows: [...pqRows, newRow] });
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Location Row</span>
            </button>
          </div>

          {/* Section Narrative & Meter Photo Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Power Quality Audit Overview Narrative
                </label>
                <textarea
                  rows={3}
                  value={pq.introText || ''}
                  onChange={(e) => updatePQ({ introText: e.target.value })}
                  placeholder="Power quality refers to electric power that drives an electrical load and the load's ability to function properly..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white leading-relaxed"
                />
              </div>

              {/* Recorded Parameters Summary Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#43637d] text-white font-bold">
                      <th className="py-2.5 px-3">Location</th>
                      <th className="py-2.5 px-2 text-center">Voltage</th>
                      <th className="py-2.5 px-2 text-center">%Thdv</th>
                      <th className="py-2.5 px-2 text-center">Current</th>
                      <th className="py-2.5 px-2 text-center">%Thdi</th>
                      <th className="py-2.5 px-2 text-center">KW</th>
                      <th className="py-2.5 px-2 text-center">KVA</th>
                      <th className="py-2.5 px-2 text-center">P. F</th>
                      <th className="py-2.5 px-2 text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pqRows.map((r, rIdx) => (
                      <tr key={r.id || rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={r.location}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], location: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-full p-1 rounded border border-slate-200 text-xs font-bold text-slate-900 bg-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.voltage}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], voltage: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-28 p-1 rounded border border-slate-200 text-xs text-center font-mono bg-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.thdv}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], thdv: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-20 p-1 rounded border border-slate-200 text-xs text-center font-mono font-bold text-slate-900 bg-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.current}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], current: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-24 p-1 rounded border border-slate-200 text-xs text-center font-mono bg-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.thdi}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], thdi: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-20 p-1 rounded border border-slate-200 text-xs text-center font-mono font-bold text-slate-900 bg-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.kw}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], kw: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-20 p-1 rounded border border-slate-200 text-xs text-center font-mono bg-white"
                            placeholder="KW"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.kva}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], kva: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-20 p-1 rounded border border-slate-200 text-xs text-center font-mono bg-white"
                            placeholder="KVA"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="text"
                            value={r.pf}
                            onChange={(e) => {
                              const next = [...pqRows];
                              next[rIdx] = { ...next[rIdx], pf: e.target.value };
                              updatePQ({ summaryRows: next });
                            }}
                            className="w-14 p-1 rounded border border-slate-200 text-xs text-center font-mono font-bold bg-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              const next = pqRows.filter((_, i) => i !== rIdx);
                              updatePQ({ summaryRows: next });
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="Delete row"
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

            {/* Meter Instrument Photo Card */}
            <div className="lg:col-span-4 bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
              <span className="text-xs font-bold uppercase text-slate-700 block">
                Power Quality Analyzer Meter Photo (Slide 74)
              </span>

              <div className="h-44 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 relative group flex items-center justify-center">
                <img
                  src={pq.meterImage || '/reference-assets/mep/slide_74_img_1.jpg'}
                  alt="Power Quality Analyzer Meter"
                  className="w-full h-full object-contain"
                />

                <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white font-bold text-xs gap-1">
                  <Upload className="w-5 h-5 text-amber-300" />
                  <span>Upload / Replace Meter Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageUpload(f, (url) => {
                          updatePQ({ meterImage: url });
                        });
                      }
                    }}
                  />
                </label>
              </div>

              <p className="text-[11px] text-slate-500 italic">
                Fluke 435 Series II / Power Quality Analyzer connected at LV bus.
              </p>
            </div>
          </div>

          {/* Observations & IEEE 519 Standard Evaluation */}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="font-heading text-xs font-bold text-slate-800">
                  IEEE 519 Observations & Compliance Bullet Points
                </h5>
                <p className="text-[11px] text-slate-500">
                  Technical audit notes regarding %THDv harmonic distortion limits (&lt;5.0%) and current harmonic spikes.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = [...(pq.observations || []), ''];
                  updatePQ({ observations: next });
                }}
                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded border border-blue-200 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Observation Bullet</span>
              </button>
            </div>

            <div className="space-y-2">
              {(pq.observations || []).map((obs, oIdx) => (
                <div key={oIdx} className="flex items-center gap-2">
                  <span className="w-5 text-center text-xs font-bold text-blue-600">•</span>
                  <input
                    type="text"
                    value={obs}
                    onChange={(e) => {
                      const next = [...(pq.observations || [])];
                      next[oIdx] = e.target.value;
                      updatePQ({ observations: next });
                    }}
                    className="flex-1 p-2 rounded border border-slate-300 text-xs text-slate-800 bg-white"
                    placeholder="Audit observation bullet point..."
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = (pq.observations || []).filter((_, i) => i !== oIdx);
                      updatePQ({ observations: next });
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Recommendations Section */}
            <div className="pt-3 border-t border-slate-200">
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Power Quality Audit Recommendations (Slide 74)
              </label>
              <textarea
                rows={2}
                value={pq.recommendations || ''}
                onChange={(e) => updatePQ({ recommendations: e.target.value })}
                placeholder="It is recommended to reduce and limit the harmonics level by installing the harmonic filter for the load of transformer no-1."
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: ANALYZER WAVEFORMS & LOAD PROFILE GRAPHS (SLIDES 75 TO 85) */}
      {subTab === 'waveforms' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#43637d]" />
                  <span>Power Quality Analyzer Waveforms & Load Profiles (Slides 75 to 85)</span>
                </h4>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  2 Waveform Graphs per Slide
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Full 21 authentic waveforms across Transformer 1, 2 & 3. Automatically paginated 2 per slide in Studio and native PowerPoint export.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const newWf: MepPowerQualityWaveformItem = {
                    id: `wf-${Date.now()}`,
                    transformer: 'Transformer no-1',
                    parameter: 'Voltage',
                    imageUrl: '/reference-assets/mep/slide_75_img_1.png',
                    caption: 'Voltage Waveform Logging (396 V - 403.7 V)',
                  };
                  updateWaveforms([...waveforms, newWf]);
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Waveform Graph (2/slide)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  updateWaveforms(defaultMEPElectricalSection.powerQuality?.waveformImages || []);
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1 border border-slate-300 cursor-pointer"
                title="Reset to the 21 authentic waveform graphs"
              >
                <RotateCcw className="w-3 h-3 text-slate-500" />
                <span>Reset 21 Waveforms</span>
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Filter by Transformer:</span>
            </span>

            {[
              { id: 'all', label: `All (${waveforms.length})` },
              { id: 'Transformer no-1', label: 'Transformer 1' },
              { id: 'Transformer no-2', label: 'Transformer 2' },
              { id: 'Transformer no-3', label: 'Transformer 3' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setWaveformFilter(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  waveformFilter === f.id
                    ? 'bg-[#1B2A4A] text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Waveform Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {filteredWaveforms.map((wf, idx) => {
              const globalIdx = waveforms.findIndex((w) => w.id === wf.id);
              const slideNum = 75 + Math.floor((globalIdx >= 0 ? globalIdx : idx) / 2);
              const position = (globalIdx >= 0 ? globalIdx : idx) % 2 === 0 ? 'Top Graph' : 'Bottom Graph';

              return (
                <div
                  key={wf.id || idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden shadow-2xs flex flex-col justify-between"
                >
                  <div className="bg-[#1B2A4A] text-white px-3 py-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-900 font-extrabold text-[10px] flex items-center justify-center">
                        {globalIdx >= 0 ? globalIdx + 1 : idx + 1}
                      </span>
                      <span>{wf.transformer}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-300 font-mono">
                        Slide {slideNum} • {position}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = waveforms.filter((w) => w.id !== wf.id);
                          updateWaveforms(next);
                        }}
                        className="p-1 text-red-300 hover:text-white hover:bg-red-600 rounded transition-all cursor-pointer"
                        title="Delete waveform"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Waveform Image Preview & Upload Overlay */}
                  <div className="h-44 bg-slate-900 relative group overflow-hidden flex items-center justify-center">
                    <img
                      src={wf.imageUrl}
                      alt={wf.parameter}
                      className="w-full h-full object-contain bg-white"
                    />

                    <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white font-bold text-xs gap-1">
                      <Upload className="w-5 h-5 text-amber-300" />
                      <span>Upload / Replace Waveform Image</span>
                      <span className="text-[10px] text-slate-300">Click to select image file</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) => {
                              const next = [...waveforms];
                              const targetIdx = next.findIndex((w) => w.id === wf.id);
                              if (targetIdx >= 0) {
                                next[targetIdx] = { ...next[targetIdx], imageUrl: url };
                                updateWaveforms(next);
                              }
                            });
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Waveform Meta Inputs */}
                  <div className="p-3 bg-white space-y-2 border-t border-slate-200">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                          Transformer Tag
                        </label>
                        <select
                          value={wf.transformer}
                          onChange={(e) => {
                            const next = [...waveforms];
                            const targetIdx = next.findIndex((w) => w.id === wf.id);
                            if (targetIdx >= 0) {
                              next[targetIdx] = { ...next[targetIdx], transformer: e.target.value };
                              updateWaveforms(next);
                            }
                          }}
                          className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                        >
                          <option value="Transformer no-1">Transformer no-1</option>
                          <option value="Transformer no-2">Transformer no-2</option>
                          <option value="Transformer no-3">Transformer no-3</option>
                          <option value="Transformer no-4">Transformer no-4</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                          Parameter Tag
                        </label>
                        <input
                          type="text"
                          value={wf.parameter}
                          onChange={(e) => {
                            const next = [...waveforms];
                            const targetIdx = next.findIndex((w) => w.id === wf.id);
                            if (targetIdx >= 0) {
                              next[targetIdx] = { ...next[targetIdx], parameter: e.target.value };
                              updateWaveforms(next);
                            }
                          }}
                          placeholder="e.g. Voltage, %Thdv, Load in Amps"
                          className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-900 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
                        Waveform Caption & Logging Range
                      </label>
                      <input
                        type="text"
                        value={wf.caption || ''}
                        onChange={(e) => {
                          const next = [...waveforms];
                          const targetIdx = next.findIndex((w) => w.id === wf.id);
                          if (targetIdx >= 0) {
                            next[targetIdx] = { ...next[targetIdx], caption: e.target.value };
                            updateWaveforms(next);
                          }
                        }}
                        placeholder="e.g. Voltage Waveform Logging (396 V - 403.7 V)"
                        className="w-full p-1.5 rounded border border-slate-300 text-xs text-slate-800 bg-white"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
