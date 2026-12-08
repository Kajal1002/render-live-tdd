'use client';

import React, { useState } from 'react';
import {
  MEPElectricalSectionData,
  MepLVPanelsData,
  MepLVPanelDetailedItem,
  MepLVGeneralSpecItem,
  MepLVFeederItem,
  MepPhotoItem,
} from '@/lib/types';
import { defaultMepLVPanelsData } from '@/lib/mep-lv-data';
import {
  Layers,
  Table as TableIcon,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  ListPlus,
} from 'lucide-react';

interface MepLVPanelsTabProps {
  current: MEPElectricalSectionData;
  update: (patch: Partial<MEPElectricalSectionData>) => void;
  handleImageUpload: (file: File, onSuccess: (url: string) => void) => void;
}

type SubTab = 'mainLT' | 'dgSync' | 'hvac' | 'mall' | 'sld';

const createEmptyPanel = (name: string): MepLVPanelDetailedItem => ({
  panelName: name,
  equipmentDescription: [],
  generalSpecs: [],
  feeders: [],
  photos: [],
});

const emptyMepLVPanelsData: MepLVPanelsData = {
  mainLT: createEmptyPanel('Main LT Panel'),
  dgSync: createEmptyPanel('DG Sync Panel'),
  hvac: createEmptyPanel('HVAC Panel'),
  mall: createEmptyPanel('Mall Panel'),
  sldNotes: [],
};

export const MepLVPanelsTab: React.FC<MepLVPanelsTabProps> = ({
  current,
  update,
  handleImageUpload,
}) => {
  const lv: MepLVPanelsData = current.lvPanels || emptyMepLVPanelsData;
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('mainLT');

  const updateLV = (patch: Partial<MepLVPanelsData>) => {
    update({ lvPanels: { ...lv, ...patch } });
  };

  const updatePanel = (
    key: 'mainLT' | 'dgSync' | 'hvac' | 'mall',
    patch: Partial<MepLVPanelDetailedItem>
  ) => {
    const existing = lv[key] || emptyMepLVPanelsData[key]!;
    updateLV({
      [key]: {
        ...existing,
        ...patch,
      },
    });
  };

  const currentPanel: MepLVPanelDetailedItem =
    activeSubTab !== 'sld'
      ? lv[activeSubTab] || emptyMepLVPanelsData[activeSubTab]!
      : emptyMepLVPanelsData.mainLT!;

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveSubTab('mainLT')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeSubTab === 'mainLT'
              ? 'bg-[#1B365D] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Main LT Panel (Slide 98-99)
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('dgSync')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeSubTab === 'dgSync'
              ? 'bg-[#1B365D] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          DG Sync Panel (Slide 100)
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('hvac')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeSubTab === 'hvac'
              ? 'bg-[#1B365D] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          HVAC Panel (Slide 101)
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('mall')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeSubTab === 'mall'
              ? 'bg-[#1B365D] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Mall Panel (Slide 102-104)
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('sld')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeSubTab === 'sld'
              ? 'bg-[#1B365D] text-white shadow-xs'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Single Line Diagram (Slide 105)
        </button>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('Load reference LV panels (Main LT, DG Sync, HVAC, Mall Panels & SLD)?')) {
              update({ lvPanels: defaultMepLVPanelsData });
            }
          }}
          className="ml-auto px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
        >
          Load Reference Panels
        </button>
      </div>

      {activeSubTab !== 'sld' ? (
        <div className="space-y-6">
          {/* Header Info */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-sm font-bold text-[#1B365D]">
                {currentPanel.panelName} Specifications & Feeders
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Edit panel particulars, general specifications (11 parameters), and all outgoing/incoming feeders.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded border border-blue-200">
                {(currentPanel.feeders || []).length} Feeders Total
              </span>
            </div>
          </div>

          {/* Equipment Description Bullets (for Main LT Panel) */}
          {activeSubTab === 'mainLT' && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <label className="text-xs font-bold text-[#1B365D] uppercase">
                  Equipment Description (LV Panel Highlights)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const bullets = [...(currentPanel.equipmentDescription || [])];
                    bullets.push('');
                    updatePanel('mainLT', { equipmentDescription: bullets });
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Highlight</span>
                </button>
              </div>
              <div className="space-y-2">
                {(currentPanel.equipmentDescription || []).map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-600">•</span>
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => {
                        const next = [...(currentPanel.equipmentDescription || [])];
                        next[bIdx] = e.target.value;
                        updatePanel('mainLT', { equipmentDescription: next });
                      }}
                      className="flex-1 p-2 text-xs border border-slate-200 rounded text-slate-800 font-medium"
                      placeholder="e.g. Bus bar Material: Aluminum"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (currentPanel.equipmentDescription || []).filter((_, i) => i !== bIdx);
                        updatePanel('mainLT', { equipmentDescription: next });
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* General Specifications (11 rows) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold text-[#1B365D] uppercase border-b border-slate-100 pb-2">
              General Panel Specifications (Rows 1 to 11)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {(currentPanel.generalSpecs || []).map((spec, sIdx) => (
                <div key={sIdx} className="space-y-1 bg-slate-50/70 p-2.5 rounded border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">
                      {spec.slNo}. {spec.description}
                    </span>
                  </div>
                  {spec.description.includes('Remarks') || spec.description.includes('Conclusion') ? (
                    <textarea
                      rows={2}
                      value={spec.particulars}
                      onChange={(e) => {
                        const next = [...(currentPanel.generalSpecs || [])];
                        next[sIdx] = { ...next[sIdx], particulars: e.target.value };
                        updatePanel(activeSubTab as any, { generalSpecs: next });
                      }}
                      className="w-full p-2 bg-white border border-slate-200 rounded text-xs text-slate-800 font-medium"
                    />
                  ) : (
                    <input
                      type="text"
                      value={spec.particulars}
                      onChange={(e) => {
                        const next = [...(currentPanel.generalSpecs || [])];
                        next[sIdx] = { ...next[sIdx], particulars: e.target.value };
                        updatePanel(activeSubTab as any, { generalSpecs: next });
                      }}
                      className="w-full p-1.5 bg-white border border-slate-200 rounded text-xs text-slate-800 font-medium"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Feeders Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-[#1B365D] uppercase">
                Switchgear & Feeders Schedule ({(currentPanel.feeders || []).length} Feeders)
              </h4>
              <button
                type="button"
                onClick={() => {
                  const feeders = [...(currentPanel.feeders || [])];
                  const newFeeder: MepLVFeederItem = {
                    slNo: `${feeders.length + 1}`,
                    description: 'O/G',
                    feederName: `Feeder ${feeders.length + 1}`,
                    currentRating: '400A',
                    breakerType: 'MCCB',
                    faultRating: '36kA',
                    makeModel: 'L&T',
                    condition: 'Good',
                    indicatingLamps: 'Working',
                    operatingHandle: 'Working',
                    specialComments: '',
                  };
                  feeders.push(newFeeder);
                  updatePanel(activeSubTab as any, { feeders });
                }}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Feeder</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-[11px] border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-[#43637D] text-white font-bold">
                    <th className="py-1.5 px-2 w-10 text-center">#</th>
                    <th className="py-1.5 px-2 w-16">Type</th>
                    <th className="py-1.5 px-2 w-36">Feeder Name</th>
                    <th className="py-1.5 px-2 w-20 text-center">Rating</th>
                    <th className="py-1.5 px-2 w-20 text-center">Breaker</th>
                    <th className="py-1.5 px-2 w-16 text-center">Fault</th>
                    <th className="py-1.5 px-2 w-16 text-center">Make</th>
                    <th className="py-1.5 px-2 w-20 text-center">Condition</th>
                    <th className="py-1.5 px-2 w-24 text-center">Lamps</th>
                    <th className="py-1.5 px-2 w-20 text-center">Handle</th>
                    <th className="py-1.5 px-2">Comments</th>
                    <th className="py-1.5 px-2 w-8 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(currentPanel.feeders || []).map((f, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-1 px-1.5 text-center font-bold text-slate-700">
                        <input
                          type="text"
                          value={f.slNo}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], slNo: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-8 p-1 text-center border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <select
                          value={f.description}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], description: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 border border-slate-200 rounded text-[11px] font-semibold"
                        >
                          <option value="I/C">I/C</option>
                          <option value="O/G">O/G</option>
                          <option value="Coupler">Coupler</option>
                        </select>
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.feederName}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], feederName: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 border border-slate-200 rounded text-[11px] font-medium"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.currentRating}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], currentRating: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 text-center border border-slate-200 rounded text-[11px] font-bold text-[#1B365D]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.breakerType}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], breakerType: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 text-center border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.faultRating}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], faultRating: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 text-center border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.makeModel}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], makeModel: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 text-center border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <select
                          value={f.condition}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], condition: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 border border-slate-200 rounded text-[11px] font-semibold"
                        >
                          <option value="Good">Good</option>
                          <option value="Best">Best</option>
                          <option value="Bad">Bad</option>
                          <option value="Satisfactory">Satisfactory</option>
                        </select>
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.indicatingLamps}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], indicatingLamps: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 text-center border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.operatingHandle}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], operatingHandle: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 text-center border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                      <td className="py-1 px-1.5">
                        <input
                          type="text"
                          value={f.specialComments || ''}
                          onChange={(e) => {
                            const next = [...currentPanel.feeders];
                            next[idx] = { ...next[idx], specialComments: e.target.value };
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="w-full p-1 border border-slate-200 rounded text-[11px]"
                          placeholder="Comments"
                        />
                      </td>
                      <td className="py-1 px-1 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            const next = currentPanel.feeders.filter((_, i) => i !== idx);
                            updatePanel(activeSubTab as any, { feeders: next });
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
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

          {/* Photos Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold text-[#1B365D] uppercase border-b border-slate-100 pb-2">
              Photographic Evidence ({(currentPanel.photos || []).length} Photos)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {(currentPanel.photos || []).map((photo, pIdx) => (
                <div
                  key={pIdx}
                  className="bg-slate-50 rounded-lg border border-slate-200 p-2.5 flex flex-col items-center space-y-2"
                >
                  <div className="w-full h-36 rounded overflow-hidden bg-slate-200 relative group border border-slate-300">
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption}
                      className="w-full h-full object-cover"
                    />
                    <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white text-xs font-bold gap-1">
                      <Upload className="w-4 h-4" />
                      <span>Replace Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) => {
                              const next = [...(currentPanel.photos || [])];
                              next[pIdx] = { ...next[pIdx], imageUrl: url };
                              updatePanel(activeSubTab as any, { photos: next });
                            });
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={photo.caption}
                    onChange={(e) => {
                      const next = [...(currentPanel.photos || [])];
                      next[pIdx] = { ...next[pIdx], caption: e.target.value };
                      updatePanel(activeSubTab as any, { photos: next });
                    }}
                    className="w-full p-1.5 text-xs text-center font-bold text-[#1B365D] border border-slate-200 rounded bg-white"
                    placeholder="Caption"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* SLD Tab */
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h4 className="font-heading text-sm font-bold text-[#1B365D] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#43637D]" />
                <span>Single Line Diagram (SLD) Schematic & Review (Slide 105)</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Full-page electrical schematic drawing showing 33kV incomers, 11kV bus, dry transformers, and DG synchronization bus.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                SLD Slide Title
              </label>
              <input
                type="text"
                value={lv.sldTitle || 'Single Line Diagram of Electrical Distribution System:'}
                onChange={(e) => updateLV({ sldTitle: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 font-bold"
              />
            </div>

            {/* SLD Image Upload Box */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-700">
                SLD Schematic Drawing Image
              </label>
              <div className="h-64 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 relative group flex items-center justify-center p-2">
                <img
                  src={lv.sldImageUrl || '/reference-assets/mep/slide_105_img_1.jpg'}
                  alt="SLD Schematic"
                  className="w-full h-full object-contain"
                />
                <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white font-bold text-xs gap-1.5">
                  <Upload className="w-4 h-4" />
                  <span>Upload New SLD Schematic</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f, (url) => updateLV({ sldImageUrl: url }));
                    }}
                  />
                </label>
              </div>
            </div>

            {/* SLD Notes */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase text-slate-700">
                  Scheme Verification Notes ({(lv.sldNotes || []).length} Notes)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(lv.sldNotes || []), ''];
                    updateLV({ sldNotes: next });
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Note</span>
                </button>
              </div>

              <div className="space-y-2">
                {(lv.sldNotes || []).map((note, nIdx) => (
                  <div key={nIdx} className="flex items-start gap-2">
                    <span className="w-5 text-center text-xs font-bold text-blue-600 pt-1.5">•</span>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => {
                        const next = [...(lv.sldNotes || [])];
                        next[nIdx] = e.target.value;
                        updateLV({ sldNotes: next });
                      }}
                      placeholder="Enter scheme observation note..."
                      className="flex-1 p-2 rounded border border-slate-300 text-xs text-slate-800 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (lv.sldNotes || []).filter((_, i) => i !== nIdx);
                        updateLV({ sldNotes: next });
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer mt-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
