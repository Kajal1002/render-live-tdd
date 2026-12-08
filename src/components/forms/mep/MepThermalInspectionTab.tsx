'use client';

import React, { useState, useMemo } from 'react';
import {
  MEPElectricalSectionData,
  MepThermalInspectionData,
  MepThermalScanItem,
} from '@/lib/types';
import { defaultMepThermalInspectionData } from '@/lib/mep-thermal-data';
import {
  Flame,
  Plus,
  Trash2,
  Upload,
  AlertTriangle,
  CheckCircle,
  AlertOctagon,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';

interface MepThermalInspectionTabProps {
  current: MEPElectricalSectionData;
  update: (patch: Partial<MEPElectricalSectionData>) => void;
  handleImageUpload: (file: File, onSuccess: (url: string) => void) => void;
}

export const MepThermalInspectionTab: React.FC<MepThermalInspectionTabProps> = ({
  current,
  update,
  handleImageUpload,
}) => {
  const th: MepThermalInspectionData = current.thermalInspection || { scanItems: [] };
  const scans = th.scanItems || [];

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const updateTH = (patch: Partial<MepThermalInspectionData>) => {
    update({ thermalInspection: { ...th, ...patch } });
  };

  // Filtered list
  const filteredScans = useMemo(() => {
    return scans.filter((item, idx) => {
      const q = searchQuery.toLowerCase().trim();
      const sr = `${item.srNo ?? idx + 1}`;
      const panel = (item.panelDetail || item.panelTag || '').toLowerCase();
      const feeder = (item.panelFeeder || item.location || '').toLowerCase();
      const obs = (item.observation || '').toLowerCase();
      const sev = (item.severity || 'Normal').toUpperCase();

      const matchesSearch = !q || sr.includes(q) || panel.includes(q) || feeder.includes(q) || obs.includes(q);
      const matchesSev = severityFilter === 'ALL' || sev === severityFilter;

      return matchesSearch && matchesSev;
    });
  }, [scans, searchQuery, severityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredScans.length / pageSize));
  const currentPageSafe = Math.min(page, totalPages);
  const pagedItems = filteredScans.slice((currentPageSafe - 1) * pageSize, currentPageSafe * pageSize);

  const handleUpdateItem = (srNo: number, patch: Partial<MepThermalScanItem>) => {
    const next = scans.map((s, idx) => {
      const currentSr = s.srNo ?? idx + 1;
      if (currentSr === srNo) {
        return { ...s, ...patch };
      }
      return s;
    });
    updateTH({ scanItems: next });
  };

  const handleDeleteItem = (srNo: number) => {
    const next = scans.filter((s, idx) => (s.srNo ?? idx + 1) !== srNo);
    // Re-index srNo
    const reindexed = next.map((s, idx) => ({ ...s, srNo: idx + 1 }));
    updateTH({ scanItems: reindexed });
  };

  const handleAddNewItem = () => {
    const nextSr = scans.length + 1;
    const newItem: MepThermalScanItem = {
      id: `th-scan-${Date.now()}`,
      srNo: nextSr,
      panelDetail: 'Main LT Panel',
      panelFeeder: `Feeder ${nextSr}`,
      ambientTempC: 38,
      tempC: 42.0,
      thermalImageUrl: `/reference-assets/mep/thermal/thermal_scan_${Math.min(107, nextSr)}.png`,
      observation: 'Normal',
      suggestedAction: 'No Action Required',
      severity: 'Normal',
    };
    updateTH({ scanItems: [...scans, newItem] });
    setPage(Math.ceil((scans.length + 1) / pageSize));
  };

  const handleResetToDefault = () => {
    if (window.confirm('Reset all thermal inspection records to the 107 authentic reference scan items?')) {
      updateTH({
        summaryNormal: defaultMepThermalInspectionData.summaryNormal,
        summaryAlert: defaultMepThermalInspectionData.summaryAlert,
        summaryHigh: defaultMepThermalInspectionData.summaryHigh,
        summarySevere: defaultMepThermalInspectionData.summarySevere,
        scanItems: defaultMepThermalInspectionData.scanItems,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Overview, Methodology & Summary Statistics */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#C8962E]" />
              <span>Thermal / Thermographic Inspection of Electrical Panels (Slides 106–124)</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Methodology narrative, NFPA 70B & ASTM E1934 standards, and defect severity classification.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetToDefault}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 107 Reference Scans</span>
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
            Thermographic Audit Methodology & Standard Text
          </label>
          <textarea
            rows={3}
            value={th.introText || ''}
            onChange={(e) => updateTH({ introText: e.target.value })}
            placeholder="Thermography is a method of inspecting electrical and mechanical equipment by obtaining heat distribution pictures..."
            className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#C8962E]"
          />
        </div>

        {/* Severity Summary Counters Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1 text-emerald-950 font-bold text-xs">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Normal (&Delta;T &lt; 10°C)</span>
              </div>
              <span className="text-[10.5px] text-emerald-700">Satisfactory</span>
            </div>
            <input
              type="number"
              value={th.summaryNormal ?? 72}
              onChange={(e) => updateTH({ summaryNormal: parseInt(e.target.value) || 0 })}
              className="w-14 p-1 rounded border border-emerald-300 font-mono font-extrabold text-center text-emerald-900 bg-white"
            />
          </div>

          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1 text-amber-950 font-bold text-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Alert (&Delta;T 10°–20°C)</span>
              </div>
              <span className="text-[10.5px] text-amber-700">Review required</span>
            </div>
            <input
              type="number"
              value={th.summaryAlert ?? 19}
              onChange={(e) => updateTH({ summaryAlert: parseInt(e.target.value) || 0 })}
              className="w-14 p-1 rounded border border-amber-300 font-mono font-extrabold text-center text-amber-900 bg-white"
            />
          </div>

          <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1 text-orange-950 font-bold text-xs">
                <AlertOctagon className="w-3.5 h-3.5 text-orange-600" />
                <span>High (&Delta;T 20°–35°C)</span>
              </div>
              <span className="text-[10.5px] text-orange-700">Priority servicing</span>
            </div>
            <input
              type="number"
              value={th.summaryHigh ?? 10}
              onChange={(e) => updateTH({ summaryHigh: parseInt(e.target.value) || 0 })}
              className="w-14 p-1 rounded border border-orange-300 font-mono font-extrabold text-center text-orange-900 bg-white"
            />
          </div>

          <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1 text-red-950 font-bold text-xs">
                <Flame className="w-3.5 h-3.5 text-red-600" />
                <span>Severe (&Delta;T &gt; 35°C)</span>
              </div>
              <span className="text-[10.5px] text-red-700">Shutdown hazard</span>
            </div>
            <input
              type="number"
              value={th.summarySevere ?? 6}
              onChange={(e) => updateTH({ summarySevere: parseInt(e.target.value) || 0 })}
              className="w-14 p-1 rounded border border-red-300 font-mono font-extrabold text-center text-red-900 bg-white"
            />
          </div>
        </div>
      </div>

      {/* 2. Interactive Thermal Scan Schedule Manager */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#43637D]" />
              <span>Thermal Scan Items ({scans.length} Total Records Across 19 Slides)</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Slide 106 displays items 1–3; subsequent continuation slides display 6 items per page.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddNewItem}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Scan Record</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div className="relative flex-1 w-full sm:w-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Sr. No., Panel, Feeder, or Observation..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#C8962E]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setPage(1);
              }}
              className="p-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium text-slate-700"
            >
              <option value="ALL">All Severities ({scans.length})</option>
              <option value="NORMAL">Normal</option>
              <option value="ALERT">Alert</option>
              <option value="HIGH">High</option>
              <option value="SEVERE">Severe</option>
            </select>
          </div>
        </div>

        {/* Paginated Items Cards / Rows */}
        <div className="space-y-3.5">
          {pagedItems.map((item, idx) => {
            const sr = item.srNo ?? idx + 1;
            const panelName = item.panelDetail || item.panelTag || 'Main LT Panel';
            const feederName = item.panelFeeder || item.location || `Feeder ${sr}`;
            const amb = item.ambientTempC !== undefined ? item.ambientTempC : 38;
            const tempVal = item.tempC ?? item.maxTempC ?? 41.4;
            const imgUrl = item.thermalImageUrl || item.irImageUrl || `/reference-assets/mep/thermal/thermal_scan_${sr}.png`;
            const sev = (item.severity || 'Normal').toUpperCase();

            return (
              <div
                key={item.id || sr}
                className="p-3.5 rounded-xl border border-slate-300 bg-white shadow-2xs space-y-3 hover:border-slate-400 transition-all"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-md bg-[#43637D] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                      #{sr}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      Slide {sr <= 3 ? 106 : 106 + Math.ceil((sr - 3) / 6)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={item.severity || 'Normal'}
                      onChange={(e) => handleUpdateItem(sr, { severity: e.target.value as any })}
                      className={`p-1 text-xs font-bold rounded border ${
                        sev === 'SEVERE'
                          ? 'bg-red-50 text-red-800 border-red-300'
                          : sev === 'HIGH'
                          ? 'bg-orange-50 text-orange-800 border-orange-300'
                          : sev === 'ALERT'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      }`}
                    >
                      <option value="Normal">Normal</option>
                      <option value="Alert">Alert</option>
                      <option value="High">High</option>
                      <option value="Severe">Severe</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(sr)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Form Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                  {/* Left: Thermal Scan Photo */}
                  <div className="md:col-span-3 space-y-1">
                    <span className="block text-[10px] font-bold uppercase text-slate-500">
                      Thermal Image
                    </span>
                    <div className="h-28 w-full bg-black rounded border border-slate-300 overflow-hidden relative group flex items-center justify-center">
                      <img
                        src={imgUrl}
                        alt={`Scan #${sr}`}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                        }}
                      />
                      <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white font-bold text-[11px] gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Change Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleImageUpload(f, (url) => {
                                handleUpdateItem(sr, { thermalImageUrl: url, irImageUrl: url });
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Center: Details & Temps */}
                  <div className="md:col-span-5 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          Panel Detail
                        </span>
                        <input
                          type="text"
                          value={panelName}
                          onChange={(e) => handleUpdateItem(sr, { panelDetail: e.target.value, panelTag: e.target.value })}
                          className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                          placeholder="e.g. Main LT Panel"
                        />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          Panel's Feeder
                        </span>
                        <input
                          type="text"
                          value={feederName}
                          onChange={(e) => handleUpdateItem(sr, { panelFeeder: e.target.value, location: e.target.value })}
                          className="w-full p-1.5 rounded border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                          placeholder="e.g. Mall Feeder-1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          Ambient Temp (°C)
                        </span>
                        <input
                          type="number"
                          step="0.1"
                          value={amb}
                          onChange={(e) => handleUpdateItem(sr, { ambientTempC: parseFloat(e.target.value) || 0 })}
                          className="w-full p-1.5 rounded border border-slate-300 font-mono text-xs text-slate-800 bg-white text-center"
                        />
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          Measured Temp (°C)
                        </span>
                        <input
                          type="number"
                          step="0.1"
                          value={tempVal}
                          onChange={(e) => handleUpdateItem(sr, { tempC: parseFloat(e.target.value) || 0, maxTempC: parseFloat(e.target.value) || 0 })}
                          className="w-full p-1.5 rounded border border-slate-300 font-mono font-bold text-xs text-slate-900 bg-white text-center"
                        />
                      </div>
                    </div>

                    {/* Temp Cell Background Color Picker & Presets */}
                    {(() => {
                      const defaultColor =
                        sev === 'SEVERE'
                          ? '#800000'
                          : sev === 'HIGH'
                          ? '#FF4500'
                          : sev === 'ALERT'
                          ? '#FFD700'
                          : '#00D000';
                      const activeColor = item.tempColor || defaultColor;
                      return (
                        <div className="pt-2 border-t border-slate-100 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="block text-[10px] font-bold uppercase text-slate-500">
                              Temp Cell Color
                            </span>
                            {item.tempColor && (
                              <button
                                type="button"
                                onClick={() => handleUpdateItem(sr, { tempColor: undefined })}
                                className="text-[10px] text-blue-600 hover:text-blue-800 underline cursor-pointer"
                              >
                                Reset to Default
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {/* Preset Buttons matching reference report */}
                            <div className="flex items-center gap-1.5">
                              {[
                                { name: 'Normal (Green)', color: '#00D000' },
                                { name: 'Alert (Yellow)', color: '#FFD700' },
                                { name: 'High (Orange)', color: '#FF4500' },
                                { name: 'Severe (Maroon)', color: '#800000' },
                              ].map((preset) => {
                                const isSelected = activeColor.toUpperCase() === preset.color.toUpperCase();
                                return (
                                  <button
                                    key={preset.color}
                                    type="button"
                                    title={preset.name}
                                    onClick={() => handleUpdateItem(sr, { tempColor: preset.color })}
                                    className={`w-6 h-6 rounded border-2 transition-all cursor-pointer ${
                                      isSelected
                                        ? 'border-slate-900 scale-110 shadow-xs ring-1 ring-slate-400'
                                        : 'border-slate-200 hover:scale-105'
                                    }`}
                                    style={{ backgroundColor: preset.color }}
                                  />
                                );
                              })}
                            </div>

                            {/* Color Picker & Hex Input */}
                            <div className="flex items-center gap-1.5 ml-auto">
                              <input
                                type="color"
                                value={activeColor.startsWith('#') && activeColor.length === 7 ? activeColor : '#00D000'}
                                onChange={(e) => handleUpdateItem(sr, { tempColor: e.target.value })}
                                className="w-7 h-7 p-0.5 rounded border border-slate-300 cursor-pointer bg-white"
                                title="Pick Custom Color"
                              />
                              <input
                                type="text"
                                value={item.tempColor || ''}
                                onChange={(e) => handleUpdateItem(sr, { tempColor: e.target.value })}
                                placeholder={defaultColor}
                                className="w-20 p-1 text-[11px] font-mono rounded border border-slate-300 bg-white text-center uppercase"
                              />
                            </div>
                          </div>

                          {/* Live Preview Pill */}
                          <div
                            className="px-2 py-1 rounded text-center font-mono font-black text-[12px] border border-slate-300/60 shadow-2xs"
                            style={{
                              backgroundColor: activeColor,
                              color: activeColor === '#FFD700' || activeColor === '#00D000' ? '#000000' : '#ffffff',
                            }}
                          >
                            Preview Cell: {tempVal}°C
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Right: Observation & Suggested Action */}
                  <div className="md:col-span-4 space-y-2">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-500">
                        Observation
                      </span>
                      <textarea
                        rows={2}
                        value={item.observation || ''}
                        onChange={(e) => handleUpdateItem(sr, { observation: e.target.value })}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs text-slate-800 bg-white leading-snug"
                        placeholder="Finding / inspection observation..."
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-500">
                        Suggested Action
                      </span>
                      <textarea
                        rows={2}
                        value={item.suggestedAction || item.recommendation || ''}
                        onChange={(e) => handleUpdateItem(sr, { suggestedAction: e.target.value, recommendation: e.target.value })}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs text-slate-800 bg-white leading-snug"
                        placeholder="Corrective action / tightness..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span>
            Showing {(currentPageSafe - 1) * pageSize + 1} to {Math.min(currentPageSafe * pageSize, filteredScans.length)} of {filteredScans.length} records
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPageSafe <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-800 px-2">
              Page {currentPageSafe} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPageSafe >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-slate-300 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
