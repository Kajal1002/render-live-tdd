'use client';

import React, { useState } from 'react';
import {
  MEPElectricalSectionData,
  MepDGAuxiliariesData,
  MepDGSetItem,
  MepCondenserPumpItem,
  MepChecklistRow,
  MepPhotoItem,
} from '@/lib/types';
import {
  Activity,
  Plus,
  Trash2,
  Droplets,
  Wind,
  AlertTriangle,
  Upload,
  Fuel,
  Fan,
  Layers,
  ChevronRight,
} from 'lucide-react';

interface MepDGAuxiliariesTabProps {
  current: MEPElectricalSectionData;
  update: (patch: Partial<MEPElectricalSectionData>) => void;
  handleImageUpload: (file: File, onSuccess: (url: string) => void) => void;
}

type SubTabKey = 'dg_sets' | 'condenser_pumps' | 'cooling_towers' | 'ventilation' | 'fuel_storage';

export const MepDGAuxiliariesTab: React.FC<MepDGAuxiliariesTabProps> = ({
  current,
  update,
  handleImageUpload,
}) => {
  const [subTab, setSubTab] = useState<SubTabKey>('dg_sets');
  const dg: MepDGAuxiliariesData = current.dgAuxiliaries || {
    dgSetsIntro: '',
    dgSets: [],
    condenserPumpsIntro: '',
    condenserPumps: [],
    pipelineConditionText: '',
    coolingTowersIntro: '',
    ventilationText: '',
    fuelStorageText: '',
  };

  const dgSets = dg.dgSets || [];
  const pumps = dg.condenserPumps || [];

  const updateDG = (patch: Partial<MepDGAuxiliariesData>) => {
    update({ dgAuxiliaries: { ...dg, ...patch } });
  };

  return (
    <div className="space-y-5">
      {/* Subtab Navigation Bar */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setSubTab('dg_sets')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'dg_sets'
              ? 'bg-[#1B2A4A] text-white shadow-xs'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>DG Sets (Slides 86-88)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('condenser_pumps')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'condenser_pumps'
              ? 'bg-[#1B2A4A] text-white shadow-xs'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>Condenser Pumps & Pipelines (Slides 89-91)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('cooling_towers')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'cooling_towers'
              ? 'bg-[#1B2A4A] text-white shadow-xs'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Cooling Towers (Slides 92-94)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('ventilation')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'ventilation'
              ? 'bg-[#1B2A4A] text-white shadow-xs'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Fan className="w-3.5 h-3.5" />
          <span>DG Room Ventilation (Slides 95-96)</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('fuel_storage')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'fuel_storage'
              ? 'bg-[#1B2A4A] text-white shadow-xs'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
          }`}
        >
          <Fuel className="w-3.5 h-3.5" />
          <span>Bulk Fuel Storage (Slide 97)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. DIESEL GENERATORS (SLIDES 86-88) */}
      {/* ========================================================================= */}
      {subTab === 'dg_sets' && (
        <div className="space-y-5">
          {/* General Directives & Intro Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#43637d]" />
              <span>Diesel Generators: Directives & System Overview (Slide 86)</span>
            </h4>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Overview Narrative
              </label>
              <textarea
                rows={3}
                value={dg.dgSetsIntro || ''}
                onChange={(e) => updateDG({ dgSetsIntro: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Capacity Summary
                </label>
                <input
                  type="text"
                  value={dg.dgCapacitySummary || ''}
                  onChange={(e) => updateDG({ dgCapacitySummary: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-red-600 mb-1">
                  CAQM & CPCB Recommendation (Red Text)
                </label>
                <textarea
                  rows={2}
                  value={dg.dgRecommendation || ''}
                  onChange={(e) => updateDG({ dgRecommendation: e.target.value })}
                  className="w-full p-2 rounded-lg border border-red-300 text-xs text-red-700 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  GRAP Operation Note
                </label>
                <textarea
                  rows={2}
                  value={dg.dgGrapNote || ''}
                  onChange={(e) => updateDG({ dgGrapNote: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-700 italic"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  CAQM Dual Fuel Conversion Directive
                </label>
                <textarea
                  rows={2}
                  value={dg.dgCaqmDirective || ''}
                  onChange={(e) => updateDG({ dgCaqmDirective: e.target.value })}
                  className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* DG Sets Individual Cards (1 to 5) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="font-heading text-sm font-bold text-[#1B2A4A]">
                DG Set Specifications ({dgSets.length} Sets Total)
              </h5>
              <button
                type="button"
                onClick={() => {
                  const newSet: MepDGSetItem = {
                    id: `dg-${Date.now()}`,
                    tag: `DG No. ${dgSets.length + 1}`,
                    capacity: '1500 kVA',
                    engineMake: 'Cummins',
                    model: 'KTA 50',
                    engineNo: '',
                    alternatorMake: 'Stamford',
                    alternatorEnclosure: 'IP23',
                    insulationClass: 'H',
                    location: 'Energy Centre',
                    yearOfInstallation: '2005-06',
                    status: 'DG sets is functional.',
                    remark: 'DG set checked by running and found healthy.',
                  };
                  updateDG({ dgSets: [...dgSets, newSet] });
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add DG Set</span>
              </button>
            </div>

            {dgSets.map((item, idx) => (
              <div
                key={item.id || idx}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#1B2A4A] text-white text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{item.tag}</span>
                    <span className="text-xs text-slate-500 font-semibold">({item.capacity})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = dgSets.filter((_, i) => i !== idx);
                      updateDG({ dgSets: updated });
                    }}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                    title="Delete DG Set"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Tag</label>
                    <input
                      type="text"
                      value={item.tag}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], tag: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Capacity</label>
                    <input
                      type="text"
                      value={item.capacity}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], capacity: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Engine Make</label>
                    <input
                      type="text"
                      value={item.engineMake}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], engineMake: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Model</label>
                    <input
                      type="text"
                      value={item.model}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], model: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Engine No.</label>
                    <input
                      type="text"
                      value={item.engineNo || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], engineNo: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Max Load</label>
                    <input
                      type="text"
                      value={item.maxLoad || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], maxLoad: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Alternator Make</label>
                    <input
                      type="text"
                      value={item.alternatorMake || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], alternatorMake: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Enclosure & Class</label>
                    <input
                      type="text"
                      value={`${item.alternatorEnclosure || 'IP23'} / ${item.insulationClass || 'H'}`}
                      onChange={(e) => {
                        const parts = e.target.value.split('/');
                        const copy = [...dgSets];
                        copy[idx] = {
                          ...copy[idx],
                          alternatorEnclosure: parts[0]?.trim(),
                          insulationClass: parts[1]?.trim(),
                        };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Running Hours</label>
                    <input
                      type="text"
                      value={item.runningHours || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], runningHours: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Cumulative kWH</label>
                    <input
                      type="text"
                      value={item.cumulativeKwh || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], cumulativeKwh: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Last B Check Done</label>
                    <input
                      type="text"
                      value={item.lastBCheckDone || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], lastBCheckDone: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Battery Details</label>
                    <input
                      type="text"
                      value={item.batteryReplacementDate || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], batteryReplacementDate: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Earthing Details</label>
                    <input
                      type="text"
                      value={item.earthing || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], earthing: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Status</label>
                    <input
                      type="text"
                      value={item.status || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], status: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Remark</label>
                    <input
                      type="text"
                      value={item.remark || ''}
                      onChange={(e) => {
                        const copy = [...dgSets];
                        copy[idx] = { ...copy[idx], remark: e.target.value };
                        updateDG({ dgSets: copy });
                      }}
                      className="w-full p-1.5 rounded border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                {/* Photo Upload */}
                <div className="flex items-center gap-4 pt-1">
                  <div className="w-24 h-16 rounded border border-slate-300 overflow-hidden bg-slate-100 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.tag} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-slate-400">No Photo</span>
                    )}
                  </div>
                  <label className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload DG Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => {
                            const copy = [...dgSets];
                            copy[idx] = { ...copy[idx], imageUrl: url };
                            updateDG({ dgSets: copy });
                          });
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. CONDENSER PUMPS & PIPELINES (SLIDES 89-91) */}
      {/* ========================================================================= */}
      {subTab === 'condenser_pumps' && (
        <div className="space-y-5">
          {/* Overview Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[#43637d]" />
              <span>Condenser Pumps Station & Pipelines Overview</span>
            </h4>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Condenser Pumps Intro Narrative (Slide 89)
              </label>
              <textarea
                rows={2}
                value={dg.condenserPumpsIntro || ''}
                onChange={(e) => updateDG({ condenserPumpsIntro: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="w-32 h-20 rounded border border-slate-300 overflow-hidden bg-slate-100 flex items-center justify-center">
                {dg.condenserOverviewPhoto ? (
                  <img src={dg.condenserOverviewPhoto} alt="Overview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] text-slate-400">No Image</span>
                )}
              </div>
              <div>
                <label className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Pumps Station Overview Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageUpload(f, (url) => {
                          updateDG({ condenserOverviewPhoto: url });
                        });
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Pumps 1 to 10 Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h5 className="font-heading text-sm font-bold text-[#1B2A4A]">
                Condenser Pumps Inventory (Pumps 1 to 10)
              </h5>
              <button
                type="button"
                onClick={() => {
                  const newPump: MepCondenserPumpItem = {
                    id: `cp-${Date.now()}`,
                    tag: `Condenser Pump ${pumps.length + 1}`,
                    capacity: '5.5 kW',
                    make: 'Kirloskar',
                    feedingDg: 'DG No. 1',
                    status: 'Operational',
                    remark: 'Integrity- Maintained, Leak- No, Vibration- No',
                  };
                  updateDG({ condenserPumps: [...pumps, newPump] });
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Pump</span>
              </button>
            </div>

            <div className="space-y-3">
              {pumps.map((pump, idx) => (
                <div
                  key={pump.id || idx}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#1B2A4A]">
                      #{idx + 1} — {pump.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = pumps.filter((_, i) => i !== idx);
                        updateDG({ condenserPumps: copy });
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase">Tag</label>
                      <input
                        type="text"
                        value={pump.tag}
                        onChange={(e) => {
                          const copy = [...pumps];
                          copy[idx] = { ...copy[idx], tag: e.target.value };
                          updateDG({ condenserPumps: copy });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase">Capacity</label>
                      <input
                        type="text"
                        value={pump.capacity}
                        onChange={(e) => {
                          const copy = [...pumps];
                          copy[idx] = { ...copy[idx], capacity: e.target.value };
                          updateDG({ condenserPumps: copy });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase">Make</label>
                      <input
                        type="text"
                        value={pump.make}
                        onChange={(e) => {
                          const copy = [...pumps];
                          copy[idx] = { ...copy[idx], make: e.target.value };
                          updateDG({ condenserPumps: copy });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase">Feeding DG</label>
                      <input
                        type="text"
                        value={pump.feedingDg || ''}
                        onChange={(e) => {
                          const copy = [...pumps];
                          copy[idx] = { ...copy[idx], feedingDg: e.target.value };
                          updateDG({ condenserPumps: copy });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-600 uppercase">Remark</label>
                      <input
                        type="text"
                        value={pump.remark || ''}
                        onChange={(e) => {
                          const copy = [...pumps];
                          copy[idx] = { ...copy[idx], remark: e.target.value };
                          updateDG({ condenserPumps: copy });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-3">
                      <div className="w-12 h-10 rounded border border-slate-300 overflow-hidden bg-white shrink-0">
                        {pump.imageUrl ? (
                          <img src={pump.imageUrl} alt={pump.tag} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-slate-100 text-[8px] flex items-center justify-center">No Pic</div>
                        )}
                      </div>
                      <label className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white font-bold text-[10px] rounded cursor-pointer flex items-center gap-1 shadow-xs">
                        <Upload className="w-3 h-3" />
                        <span>Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleImageUpload(f, (url) => {
                                const copy = [...pumps];
                                copy[idx] = { ...copy[idx], imageUrl: url };
                                updateDG({ condenserPumps: copy });
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DG Condenser Pipelines Card (Slide 91) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>DG Condenser Pipelines & Defect Evidence (Slide 91)</span>
            </h4>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Pipelines Deterioration Narrative
              </label>
              <textarea
                rows={2}
                value={dg.pipelineConditionText || ''}
                onChange={(e) => updateDG({ pipelineConditionText: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(dg.pipelinePhotos || []).map((photo, pIdx) => (
                <div key={photo.id || pIdx} className="p-3 border border-slate-200 rounded-lg space-y-2 bg-slate-50/50">
                  <span className="font-bold text-xs text-slate-800">Defect Photo #{pIdx + 1}</span>
                  <div className="w-full h-32 rounded border border-slate-300 overflow-hidden bg-white">
                    {photo.imageUrl ? (
                      <img src={photo.imageUrl} alt={photo.caption} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={photo.caption}
                    onChange={(e) => {
                      const copy = [...(dg.pipelinePhotos || [])];
                      copy[pIdx] = { ...copy[pIdx], caption: e.target.value };
                      updateDG({ pipelinePhotos: copy });
                    }}
                    placeholder="Caption"
                    className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                  />
                  <label className="px-2.5 py-1 bg-slate-800 text-white font-bold text-xs rounded cursor-pointer flex items-center gap-1 w-fit">
                    <Upload className="w-3 h-3" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => {
                            const copy = [...(dg.pipelinePhotos || [])];
                            copy[pIdx] = { ...copy[pIdx], imageUrl: url };
                            updateDG({ pipelinePhotos: copy });
                          });
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. COOLING TOWERS (SLIDES 92-94) */}
      {/* ========================================================================= */}
      {subTab === 'cooling_towers' && (
        <div className="space-y-5">
          {/* Cooling Tower 01 & Intro (Slide 92) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#43637d]" />
              <span>Cooling Tower / DG - 01 (Slide 92)</span>
            </h4>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Cooling Towers Intro Narrative
              </label>
              <textarea
                rows={2}
                value={dg.coolingTowersIntro || ''}
                onChange={(e) => updateDG({ coolingTowersIntro: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase">Tag</label>
                <input
                  type="text"
                  value={dg.coolingTower1Status?.tag || 'Cooling Tower / DG - 01'}
                  onChange={(e) =>
                    updateDG({
                      coolingTower1Status: {
                        ...(dg.coolingTower1Status || {
                          tag: '',
                          location: 'Energy Centre',
                          status: 'Damaged & Non-functional',
                          photo: '',
                        }),
                        tag: e.target.value,
                      },
                    })
                  }
                  className="w-full p-1.5 rounded border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase">Location</label>
                <input
                  type="text"
                  value={dg.coolingTower1Status?.location || 'Energy Centre'}
                  onChange={(e) =>
                    updateDG({
                      coolingTower1Status: {
                        ...(dg.coolingTower1Status || {
                          tag: 'Cooling Tower / DG - 01',
                          location: '',
                          status: 'Damaged & Non-functional',
                          photo: '',
                        }),
                        location: e.target.value,
                      },
                    })
                  }
                  className="w-full p-1.5 rounded border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase">Operational Status</label>
                <input
                  type="text"
                  value={dg.coolingTower1Status?.status || 'Damaged & Non-functional'}
                  onChange={(e) =>
                    updateDG({
                      coolingTower1Status: {
                        ...(dg.coolingTower1Status || {
                          tag: 'Cooling Tower / DG - 01',
                          location: 'Energy Centre',
                          status: '',
                          photo: '',
                        }),
                        status: e.target.value,
                      },
                    })
                  }
                  className="w-full p-1.5 rounded border border-slate-300 text-xs font-semibold text-red-600"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <div className="w-32 h-20 rounded border border-slate-300 overflow-hidden bg-slate-100 flex items-center justify-center">
                {dg.coolingTower1Status?.photo ? (
                  <img src={dg.coolingTower1Status.photo} alt="CT 01" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] text-slate-400">No Image</span>
                )}
              </div>
              <label className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload CT-01 Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      handleImageUpload(f, (url) => {
                        updateDG({
                          coolingTower1Status: {
                            ...(dg.coolingTower1Status || {
                              tag: 'Cooling Tower / DG - 01',
                              location: 'Energy Centre',
                              status: 'Damaged & Non-functional',
                              photo: '',
                            }),
                            photo: url,
                          },
                        });
                      });
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* Cooling Towers 2 to 5 Checklist Table (Slide 93) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h5 className="font-heading text-sm font-bold text-[#1B2A4A]">
              17-Parameter Audit Checklist for CT/DG-02 to 05 (Slide 93)
            </h5>
            <div className="overflow-x-auto max-h-[400px] border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#43637d] text-white font-bold sticky top-0">
                  <tr>
                    <th className="py-1.5 px-2 border-r border-[#344f65] w-[5%] text-center">#</th>
                    <th className="py-1.5 px-3 border-r border-[#344f65] w-[35%]">Description</th>
                    <th className="py-1.5 px-2 border-r border-[#344f65] w-[15%]">CT/DG-02</th>
                    <th className="py-1.5 px-2 border-r border-[#344f65] w-[15%]">CT/DG-03</th>
                    <th className="py-1.5 px-2 border-r border-[#344f65] w-[15%]">CT/DG-04</th>
                    <th className="py-1.5 px-2 w-[15%]">CT/DG-05</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(dg.coolingTowersChecklist || []).map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-1 px-2 font-bold text-center border-r border-slate-200">{row.slNo}</td>
                      <td className="py-1 px-2.5 font-medium border-r border-slate-200">{row.description}</td>
                      {[0, 1, 2, 3].map((cIdx) => (
                        <td key={cIdx} className="py-1 px-2 border-r border-slate-200">
                          <input
                            type="text"
                            value={row.comments[cIdx] || ''}
                            onChange={(e) => {
                              const copy = [...(dg.coolingTowersChecklist || [])];
                              const comments = [...(copy[rIdx].comments || [])];
                              comments[cIdx] = e.target.value;
                              copy[rIdx] = { ...copy[rIdx], comments };
                              updateDG({ coolingTowersChecklist: copy });
                            }}
                            className="w-full p-1 rounded border border-slate-300 text-xs bg-white"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cooling Towers 4-Photo Evidence Grid (Slide 94) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h5 className="font-heading text-sm font-bold text-[#1B365D]">
              Photographic Evidence Grid (Slide 94)
            </h5>
            <div className="grid grid-cols-2 gap-4">
              {(dg.coolingTowersPhotos || []).slice(0, 4).map((p, idx) => (
                <div key={p.id || idx} className="p-3 border border-slate-200 rounded-lg space-y-2 bg-slate-50/50">
                  <div className="w-full h-36 rounded border border-slate-300 overflow-hidden bg-white">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.caption} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={p.caption}
                    onChange={(e) => {
                      const copy = [...(dg.coolingTowersPhotos || [])];
                      copy[idx] = { ...copy[idx], caption: e.target.value };
                      updateDG({ coolingTowersPhotos: copy });
                    }}
                    placeholder="Caption"
                    className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white font-bold"
                  />
                  <label className="px-2.5 py-1 bg-slate-800 text-white font-bold text-xs rounded cursor-pointer flex items-center gap-1 w-fit">
                    <Upload className="w-3 h-3" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => {
                            const copy = [...(dg.coolingTowersPhotos || [])];
                            copy[idx] = { ...copy[idx], imageUrl: url };
                            updateDG({ coolingTowersPhotos: copy });
                          });
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DG ROOM VENTILATION (SLIDES 95-96) */}
      {/* ========================================================================= */}
      {subTab === 'ventilation' && (
        <div className="space-y-5">
          {/* Narrative & Red Recommendation */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Fan className="w-4 h-4 text-[#43637d]" />
              <span>Exhaust & Ventilation System of DG Room (Slide 95)</span>
            </h4>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Ventilation System Narrative
              </label>
              <textarea
                rows={3}
                value={dg.ventilationText || ''}
                onChange={(e) => updateDG({ ventilationText: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-red-600 mb-1">
                Ventilation Recommendation (Red Text)
              </label>
              <textarea
                rows={2}
                value={dg.ventilationRecommendation || ''}
                onChange={(e) => updateDG({ ventilationRecommendation: e.target.value })}
                className="w-full p-2 rounded-lg border border-red-300 text-xs text-red-700 font-medium"
              />
            </div>
          </div>

          {/* 18-Parameter Checklist for Air Washers 1 to 3 */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h5 className="font-heading text-sm font-bold text-[#1B2A4A]">
              18-Parameter Air Washers Checklist Table (Slide 95)
            </h5>
            <div className="overflow-x-auto max-h-[400px] border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#43637d] text-white font-bold sticky top-0">
                  <tr>
                    <th className="py-1.5 px-2 border-r border-[#344f65] w-[5%] text-center">#</th>
                    <th className="py-1.5 px-3 border-r border-[#344f65] w-[40%]">Description</th>
                    <th className="py-1.5 px-2.5 border-r border-[#344f65] w-[18%]">Air Washer 1</th>
                    <th className="py-1.5 px-2.5 border-r border-[#344f65] w-[18%]">Air Washer 2</th>
                    <th className="py-1.5 px-2.5 w-[18%]">Air Washer 3</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(dg.ventilationChecklist || []).map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-1 px-2 font-bold text-center border-r border-slate-200">{row.slNo}</td>
                      <td className="py-1 px-2.5 font-medium border-r border-slate-200">{row.description}</td>
                      {[0, 1, 2].map((cIdx) => (
                        <td key={cIdx} className="py-1 px-2 border-r border-slate-200">
                          <input
                            type="text"
                            value={row.comments[cIdx] || ''}
                            onChange={(e) => {
                              const copy = [...(dg.ventilationChecklist || [])];
                              const comments = [...(copy[rIdx].comments || [])];
                              comments[cIdx] = e.target.value;
                              copy[rIdx] = { ...copy[rIdx], comments };
                              updateDG({ ventilationChecklist: copy });
                            }}
                            className="w-full p-1 rounded border border-slate-300 text-xs bg-white"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4-Photo Evidence Grid (Slide 96) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h5 className="font-heading text-sm font-bold text-[#1B365D]">
              Ventilation Photographic Evidence Grid (Slide 96)
            </h5>
            <div className="grid grid-cols-2 gap-4">
              {(dg.ventilationPhotos || []).slice(0, 4).map((p, idx) => (
                <div key={p.id || idx} className="p-3 border border-slate-200 rounded-lg space-y-2 bg-slate-50/50">
                  <div className="w-full h-36 rounded border border-slate-300 overflow-hidden bg-white">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.caption} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={p.caption}
                    onChange={(e) => {
                      const copy = [...(dg.ventilationPhotos || [])];
                      copy[idx] = { ...copy[idx], caption: e.target.value };
                      updateDG({ ventilationPhotos: copy });
                    }}
                    placeholder="Caption"
                    className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white font-bold"
                  />
                  <label className="px-2.5 py-1 bg-slate-800 text-white font-bold text-xs rounded cursor-pointer flex items-center gap-1 w-fit">
                    <Upload className="w-3 h-3" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => {
                            const copy = [...(dg.ventilationPhotos || [])];
                            copy[idx] = { ...copy[idx], imageUrl: url };
                            updateDG({ ventilationPhotos: copy });
                          });
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. BULK FUEL STORAGE (SLIDE 97) */}
      {/* ========================================================================= */}
      {subTab === 'fuel_storage' && (
        <div className="space-y-5">
          {/* Narrative Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Fuel className="w-4 h-4 text-[#43637d]" />
              <span>Bulk Fuel Storage (20 KL Yard & Day Tanks - Slide 97)</span>
            </h4>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Fuel Storage Narrative
              </label>
              <textarea
                rows={3}
                value={dg.fuelStorageText || ''}
                onChange={(e) => updateDG({ fuelStorageText: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>
          </div>

          {/* Observations List */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h5 className="font-heading text-sm font-bold text-[#1B2A4A]">
                Key Observations & Findings ({ (dg.fuelStorageObservations || []).length })
              </h5>
              <button
                type="button"
                onClick={() => {
                  const copy = [...(dg.fuelStorageObservations || []), 'New fuel yard observation'];
                  updateDG({ fuelStorageObservations: copy });
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Observation</span>
              </button>
            </div>

            <div className="space-y-2">
              {(dg.fuelStorageObservations || []).map((obs, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-center font-bold text-xs text-slate-500">{idx + 1}.</span>
                  <input
                    type="text"
                    value={obs}
                    onChange={(e) => {
                      const copy = [...(dg.fuelStorageObservations || [])];
                      copy[idx] = e.target.value;
                      updateDG({ fuelStorageObservations: copy });
                    }}
                    className="flex-1 p-2 rounded-lg border border-slate-300 text-xs text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const copy = (dg.fuelStorageObservations || []).filter((_, i) => i !== idx);
                      updateDG({ fuelStorageObservations: copy });
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Photo Evidence Grid */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
            <h5 className="font-heading text-sm font-bold text-[#1B365D]">
              Fuel Storage Photographic Evidence (Slide 97)
            </h5>
            <div className="grid grid-cols-2 gap-4">
              {(dg.fuelStoragePhotos || []).slice(0, 4).map((p, idx) => (
                <div key={p.id || idx} className="p-3 border border-slate-200 rounded-lg space-y-2 bg-slate-50/50">
                  <div className="w-full h-36 rounded border border-slate-300 overflow-hidden bg-white">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.caption} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={p.caption}
                    onChange={(e) => {
                      const copy = [...(dg.fuelStoragePhotos || [])];
                      copy[idx] = { ...copy[idx], caption: e.target.value };
                      updateDG({ fuelStoragePhotos: copy });
                    }}
                    placeholder="Caption"
                    className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white font-bold"
                  />
                  <label className="px-2.5 py-1 bg-slate-800 text-white font-bold text-xs rounded cursor-pointer flex items-center gap-1 w-fit">
                    <Upload className="w-3 h-3" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => {
                            const copy = [...(dg.fuelStoragePhotos || [])];
                            copy[idx] = { ...copy[idx], imageUrl: url };
                            updateDG({ fuelStoragePhotos: copy });
                          });
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
