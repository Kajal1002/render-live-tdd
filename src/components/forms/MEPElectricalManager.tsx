'use client';

import React, { useState } from 'react';
import {
  MEPElectricalSectionData,
  PowerConsumptionItem,
  PowerConsumptionChartItem,
  PowerConsumptionChartSeries,
  DesignLoadRow,
  TransformerDetailItem,
  MepParagraphBlock,
  CustomMepTable,
  MepGraphImageItem,
  DynamicMepPage,
  MepPageBlock,
  MepPhotoItem,
  MepImageGridLayout,
  MepPowerQualityData,
  MepPowerQualityRow,
  MepDGAuxiliariesData,
  MepDGSetItem,
  MepCondenserPumpItem,
  MepCoolingTowerItem,
  MepLVPanelsData,
  MepLVPanelItem,
  MepThermalInspectionData,
  MepThermalScanItem,
  MepTestingAuditsData,
  MepEarthPitItem,
  MepLuxTestItem,
  MepElectricalObservationItem,
} from '@/lib/types';
import {
  emptyMEPElectricalSection,
  defaultMEPElectricalSection,
  computeConsumptionPercentages,
  computeTotalConsumptionKwh,
  computeDemandPercentages,
  PIE_CHART_COLORS,
  createDefaultPlumbingPage,
  createDefaultFireProtectionPage,
  createDefaultHVACPage,
  createBlankMepPage,
  defaultMepElectricalObservations,
} from '@/lib/mep-electrical-data';
import { PowerConsumptionPieChart } from '../ui/PowerConsumptionPieChart';
import {
  Zap,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Sliders,
  Table as TableIcon,
  Layers,
  FileText,
  PieChart as PieChartIcon,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowUp,
  ArrowDown,
  Copy,
  Droplets,
  Flame,
  Wind,
  LayoutGrid,
  Activity,
  ListPlus,
  HelpCircle,
  Sun,
  Thermometer,
  ShieldAlert,
  ShieldCheck,
  CheckCircle,
  Wrench,
} from 'lucide-react';
import { MepPowerQualityTab } from './mep/MepPowerQualityTab';
import { MepDGAuxiliariesTab } from './mep/MepDGAuxiliariesTab';
import { MepLVPanelsTab } from './mep/MepLVPanelsTab';
import { MepThermalInspectionTab } from './mep/MepThermalInspectionTab';
import { MepTestingAuditsTab } from './mep/MepTestingAuditsTab';
import { MepElectricalObservationsTab } from './mep/MepElectricalObservationsTab';

interface MEPElectricalManagerProps {
  data?: MEPElectricalSectionData;
  onChange: (updated: MEPElectricalSectionData) => void;
}

type TabKey =
  | 'design_basis'
  | 'distribution'
  | 'consumption'
  | 'power_quality'
  | 'dg_auxiliaries'
  | 'lv_panels'
  | 'thermal_inspection'
  | 'testing_audits'
  | 'electrical_observations'
  | 'custom_pages';

export const MEPElectricalManager: React.FC<MEPElectricalManagerProps> = ({
  data,
  onChange,
}) => {
  const current: MEPElectricalSectionData = data || emptyMEPElectricalSection;
  const [activeTab, setActiveTab] = useState<TabKey>('design_basis');

  const update = (patch: Partial<MEPElectricalSectionData>) => {
    onChange({ ...current, ...patch });
  };

  // Helper for image upload
  const handleImageUpload = (
    file: File,
    onSuccess: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const res = e.target?.result as string;
      if (res) onSuccess(res);
    };
    reader.readAsDataURL(file);
  };

  // Stats
  const consumptionSlices = computeConsumptionPercentages(current.consumptionRows || []);
  const totalKwh = computeTotalConsumptionKwh(current.consumptionRows || []);
  const demandRows = computeDemandPercentages(current.designLoadRows || []);

  return (
    <div className="space-y-6 font-sans">
      {/* SECTION HEADER CARD */}
      <div className="rounded-xl overflow-hidden border-2 border-[#43637d] bg-white shadow-sm">
        <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
          <img
            src={current.bannerImage || '/reference-assets/mep/slide_67_img_1.jpg'}
            alt="MEP Electrical Banner"
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div
            className="absolute left-0 bottom-0 w-full sm:w-[58%] h-32 flex flex-col justify-center pl-8 pr-6 shadow-lg border-t-2 border-r-2 border-[#C8962E]/75"
            style={{ backgroundColor: 'rgba(67, 99, 125, 0.95)' }}
          >
            <span className="text-[11px] uppercase tracking-widest font-extrabold text-amber-300 mb-0.5">
              Section 04 • Technical Due Diligence
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-white">
              {current.bannerTitle || 'Electrical, DG & ELV'}
            </h3>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-2">
            <label className="px-3 py-1.5 bg-white/95 hover:bg-white text-[#43637d] font-extrabold text-xs rounded-lg shadow cursor-pointer flex items-center gap-1.5 transition-all">
              <Upload className="w-3.5 h-3.5" />
              <span>Change Banner Photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageUpload(f, (url) => update({ bannerImage: url }));
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => update(defaultMEPElectricalSection)}
              className="px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 text-white font-extrabold text-xs rounded-lg shadow cursor-pointer flex items-center gap-1.5 transition-all"
              title="Reset all Section 04 MEP fields to default reference values"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
              <span>Reset to Defaults</span>
            </button>
          </div>
        </div>

        {/* SUB-TABS NAVIGATION (Slides 67 to 145 + Further Pages) */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto scrollbar-thin">
          {[
            { id: 'design_basis', label: '1. Standards', fullLabel: '1. Design Basis & Standards (Slide 67)', icon: Layers, badge: `${(current.standardCodes || []).length}` },
            { id: 'distribution', label: '2. Distribution', fullLabel: '2. Power Distribution & DG (Slide 68)', icon: Zap, badge: `${(current.distributionBlocks || []).length}` },
            { id: 'consumption', label: '3. Consumption & Conclusion', fullLabel: '3. Power Consumption & Savings (Slide 69-70)', icon: PieChartIcon, badge: `${(current.consumptionRows || []).length} Feeders` },
            { id: 'power_quality', label: '4. Transformers & PQ', fullLabel: '4. Transformers & Power Quality (Slide 71-85)', icon: Sliders, badge: `${(current.transformers || []).length} Tr` },
            { id: 'dg_auxiliaries', label: '5. DG & Auxiliaries', fullLabel: '5. DG Sets & Auxiliaries (Slide 86-97)', icon: Activity, badge: `${(current.dgAuxiliaries?.dgSets || []).length} DGs` },
            { id: 'lv_panels', label: '6. LV Panels & SLD', fullLabel: '6. LV Switchgear & SLD (Slide 98-105)', icon: TableIcon, badge: `${(current.lvPanels?.panels || []).length}` },
            { id: 'thermal_inspection', label: '7. Thermal Inspection', fullLabel: '7. Thermal Inspection (Slide 106-124)', icon: Flame, badge: `${(current.thermalInspection?.scanItems || []).length}` },
            { id: 'testing_audits', label: '8. Earth & Lux Testing', fullLabel: '8. Earth & Lux Testing (Slide 125-138)', icon: CheckCircle2, badge: `${(current.earthResistance?.items || []).length} Pits • ${(current.luxLevelTesting?.items || []).length} Lux` },
            { id: 'electrical_observations', label: '9. Walk-Through Observations', fullLabel: '9. Walk-Through Observations (Slide 139-145)', icon: AlertTriangle, badge: `${(current.electricalObservations || []).length}` },
            { id: 'custom_pages', label: '10. Further Consultant Pages', fullLabel: '10. Further Consultant Pages (Plumbing, Fire, HVAC)', icon: FileText, badge: `${(current.customPages || []).length}` },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabKey)}
                title={tab.fullLabel}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1B2A4A] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: DESIGN BASIS & STANDARDS (SLIDE 67) */}
      {activeTab === 'design_basis' && (
        <div className="space-y-6">
          {/* Banner Title & Intro Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#43637d]" />
                <span>Section Heading & Executive Introduction (Slide 67)</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure the main header text and initial scope briefing narrative.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Main Section Banner Title
                </label>
                <input
                  type="text"
                  value={current.bannerTitle || ''}
                  onChange={(e) => update({ bannerTitle: e.target.value })}
                  placeholder="e.g. Electrical, DG & ELV"
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Introductory Overview Paragraph
                </label>
                <textarea
                  rows={2}
                  value={current.introText || ''}
                  onChange={(e) => update({ introText: e.target.value })}
                  placeholder="This Section of report outlines all the design basis..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Design Basis Narrative & Inspection Areas */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#43637d]" />
                <span>Design Basis & Physical Site Inspection Scope</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Describe the utility voltage supply (e.g. 33kV), AMF backup, and list inspected physical areas.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Design Basis Narrative
              </label>
              <textarea
                rows={3}
                value={current.designBasisText || ''}
                onChange={(e) => update({ designBasisText: e.target.value })}
                placeholder="The electrical power supply to the building is feeding from..."
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase text-slate-700">
                  Inspection Areas Covered ({ (current.inspectionAreas || []).length } items)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.inspectionAreas || []), ''];
                    update({ inspectionAreas: next });
                  }}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-md border border-blue-200 flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Inspection Area</span>
                </button>
              </div>

              <div className="space-y-2">
                {(current.inspectionAreas || []).map((area, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-center text-xs font-mono font-bold text-slate-400">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={area}
                      onChange={(e) => {
                        const next = [...(current.inspectionAreas || [])];
                        next[idx] = e.target.value;
                        update({ inspectionAreas: next });
                      }}
                      placeholder="e.g. Energy Centre, Typical Mall Floors, Terrace..."
                      className="flex-1 p-2 rounded-md border border-slate-300 text-xs text-slate-900 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (current.inspectionAreas || []).filter((_, i) => i !== idx);
                        update({ inspectionAreas: next });
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-md border border-transparent hover:border-red-200 cursor-pointer"
                      title="Delete this area line"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Design Standards & Engineering Codes */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#43637d]" />
                  <span>Design Standards and Engineering Codes (IS / IEC / IEEE)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Adhered standards verified during physical inspection.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = [...(current.standardCodes || []), ''];
                  update({ standardCodes: next });
                }}
                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-md border border-blue-200 flex items-center gap-1 cursor-pointer transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Code / Standard Line</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Standards Narrative Intro
              </label>
              <textarea
                rows={2}
                value={current.designStandardsText || ''}
                onChange={(e) => update({ designStandardsText: e.target.value })}
                placeholder="DBR is not found at site to review considered design standards..."
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-700">
                Applicable IS Codes & Guidelines
              </label>
              {(current.standardCodes || []).map((code, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-center text-xs font-mono font-bold text-blue-600">
                    •
                  </span>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => {
                      const next = [...(current.standardCodes || [])];
                      next[idx] = e.target.value;
                      update({ standardCodes: next });
                    }}
                    placeholder="e.g. IS-694:1990 PVC insulated Electric cable..."
                    className="flex-1 p-2 rounded-md border border-slate-300 text-xs text-slate-900 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = (current.standardCodes || []).filter((_, i) => i !== idx);
                      update({ standardCodes: next });
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-md border border-transparent hover:border-red-200 cursor-pointer"
                    title="Delete standard code line"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* User Custom Paragraph Blocks for Slide 67 */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#43637d]" />
                  <span>Custom Paragraph Blocks (Slide 67)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add custom paragraphs, headers, and descriptions to Slide 67.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newBlock: MepParagraphBlock = {
                    id: `custom-intro-${Date.now()}`,
                    title: 'New Technical Observation',
                    content: '',
                  };
                  update({ customIntroBlocks: [...(current.customIntroBlocks || []), newBlock] });
                }}
                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Paragraph Block</span>
              </button>
            </div>

            {(!current.customIntroBlocks || current.customIntroBlocks.length === 0) ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
                No custom paragraph blocks added yet. Click &quot;Add Paragraph Block&quot; above to include additional narrative sections.
              </div>
            ) : (
              <div className="space-y-3">
                {current.customIntroBlocks.map((block, idx) => (
                  <div key={block.id || idx} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={block.title}
                        onChange={(e) => {
                          const next = [...(current.customIntroBlocks || [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          update({ customIntroBlocks: next });
                        }}
                        placeholder="Block Title / Heading"
                        className="flex-1 p-2 rounded border border-slate-300 text-xs font-bold text-[#1d4ed8] bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (current.customIntroBlocks || []).filter((_, i) => i !== idx);
                          update({ customIntroBlocks: next });
                        }}
                        className="px-2 py-1 text-red-600 hover:bg-red-50 rounded border border-red-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete Block</span>
                      </button>
                    </div>

                    <textarea
                      rows={3}
                      value={block.content}
                      onChange={(e) => {
                        const next = [...(current.customIntroBlocks || [])];
                        next[idx] = { ...next[idx], content: e.target.value };
                        update({ customIntroBlocks: next });
                      }}
                      placeholder="Enter technical observation or detailed paragraph text..."
                      className="w-full p-2.5 rounded border border-slate-300 text-xs text-slate-800 bg-white"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: POWER DISTRIBUTION & DG (SLIDE 68) */}
      {activeTab === 'distribution' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#43637d]" />
                  <span>Power Distribution, DG Sets & LT Panel Rooms (Slide 68)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage narrative blocks for incoming 33kV/11kV power, standby DG power, CPCB noise regulations, and bus ducts.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const newBlock: MepParagraphBlock = {
                    id: `dist-${Date.now()}`,
                    title: 'New Distribution Sub-Section:',
                    content: '',
                  };
                  update({ distributionBlocks: [...(current.distributionBlocks || []), newBlock] });
                }}
                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Distribution Block</span>
              </button>
            </div>

            {/* Distribution Blocks List */}
            <div className="space-y-5">
              {(current.distributionBlocks || []).map((block, idx) => (
                <div
                  key={block.id || idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 relative"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1">
                      <span className="w-6 h-6 rounded-full bg-[#1B2A4A] text-white flex items-center justify-center font-bold text-xs">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={block.title}
                        onChange={(e) => {
                          const next = [...(current.distributionBlocks || [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          update({ distributionBlocks: next });
                        }}
                        className="flex-1 p-2 rounded-lg border border-slate-300 text-xs font-bold text-[#1d4ed8] bg-white"
                        placeholder="e.g. Power Distribution: / DG Power: / LT Panel Room:"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next = (current.distributionBlocks || []).filter((_, i) => i !== idx);
                        update({ distributionBlocks: next });
                      }}
                      className="px-2 py-1 text-red-600 hover:bg-red-50 rounded border border-red-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                      Paragraph Content
                    </label>
                    <textarea
                      rows={4}
                      value={block.content}
                      onChange={(e) => {
                        const next = [...(current.distributionBlocks || [])];
                        next[idx] = { ...next[idx], content: e.target.value };
                        update({ distributionBlocks: next });
                      }}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white leading-relaxed"
                      placeholder="Detailed narrative describing cables, transformers, breakers, bus ducts..."
                    />
                  </div>

                  {/* Highlight Alert (e.g. CPCB noise limit non-compliance) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-red-600 mb-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Highlighted Warning / Non-Compliance Note</span>
                      </label>
                      <input
                        type="text"
                        value={block.highlightText || ''}
                        onChange={(e) => {
                          const next = [...(current.distributionBlocks || [])];
                          next[idx] = { ...next[idx], highlightText: e.target.value };
                          update({ distributionBlocks: next });
                        }}
                        placeholder="e.g. Therefore CPCB recommendation for noise limit is not complied here."
                        className="w-full p-2 rounded border border-red-200 bg-red-50/50 text-xs font-semibold text-red-800"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5" />
                        <span>Statutory Reference / Footnote</span>
                      </label>
                      <input
                        type="text"
                        value={block.note || ''}
                        onChange={(e) => {
                          const next = [...(current.distributionBlocks || [])];
                          next[idx] = { ...next[idx], note: e.target.value };
                          update({ distributionBlocks: next });
                        }}
                        placeholder="e.g. Note: Noise Limit for Generator Sets run with Diesel were notified by GSR 371(E)..."
                        className="w-full p-2 rounded border border-slate-300 bg-white text-xs text-slate-700 italic"
                      />
                    </div>
                  </div>

                  {/* Attached Image (e.g. CPCB noise limits table image) */}
                  <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {block.image ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={block.image}
                            alt="Block attachment"
                            className="w-20 h-12 object-contain bg-white rounded border border-slate-300 p-0.5"
                          />
                          <span className="text-xs text-slate-600 font-medium">Image attached</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...(current.distributionBlocks || [])];
                              next[idx] = { ...next[idx], image: undefined };
                              update({ distributionBlocks: next });
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No image attached</span>
                      )}
                    </div>

                    <label className="px-3 py-1 bg-white hover:bg-slate-100 text-[#43637d] font-bold text-xs rounded border border-slate-300 cursor-pointer flex items-center gap-1.5 shadow-2xs">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{block.image ? 'Replace Image' : 'Attach CPCB / Regulation Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) => {
                              const next = [...(current.distributionBlocks || [])];
                              next[idx] = { ...next[idx], image: url };
                              update({ distributionBlocks: next });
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
        </div>
      )}

      {/* TAB 3: POWER CONSUMPTION & LOAD PROFILE (SLIDE 69) — WITH LIVE CIRCULAR PIE CHART! */}
      {activeTab === 'consumption' && (
        <div className="space-y-6">
          {/* Top: Consumption Table + Live Auto-Generated SVG Pie Chart */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <PieChartIcon className="w-4 h-4 text-[#43637d]" />
                  <span>Power Consumption Pattern & Auto-Generated Pie Chart (Slide 69)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Values entered below automatically calculate total kWH, % share, and dynamically generate the pie chart!
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const newRow: PowerConsumptionItem = {
                    id: `pc-${Date.now()}`,
                    area: `Feeder ${(current.consumptionRows || []).length + 1}`,
                    kwh: 1000,
                  };
                  update({ consumptionRows: [...(current.consumptionRows || []), newRow] });
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Consumption Row</span>
              </button>
            </div>

            {/* Split Grid: Left = Table, Right = Live Pie Chart Preview (The circled part!) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Editable Rows Table */}
              <div className="lg:col-span-7 space-y-3">
                <div className="overflow-hidden border border-slate-200 rounded-lg shadow-xs bg-white">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#1B2A4A] text-white font-bold text-center">
                        <th className="py-2.5 px-3 text-left w-[46%]">Area / Feeder Name</th>
                        <th className="py-2.5 px-3 w-[24%]">kWH</th>
                        <th className="py-2.5 px-2 w-[18%]">Auto %</th>
                        <th className="py-2.5 px-2 w-[12%]">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {consumptionSlices.map((row, idx) => (
                        <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                                style={{ backgroundColor: row.color }}
                                title={`Slice color: ${row.color}`}
                              />
                              <input
                                type="text"
                                value={row.area}
                                onChange={(e) => {
                                  const next = [...(current.consumptionRows || [])];
                                  next[idx] = { ...next[idx], area: e.target.value };
                                  update({ consumptionRows: next });
                                }}
                                className="w-full p-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-semibold text-slate-900 bg-transparent focus:bg-white text-xs"
                                placeholder="Feeder name"
                              />
                            </div>
                          </td>
                          <td className="py-2 px-2 text-center">
                            <input
                              type="number"
                              value={row.kwh}
                              onChange={(e) => {
                                const next = [...(current.consumptionRows || [])];
                                const parsed = parseFloat(e.target.value);
                                next[idx] = { ...next[idx], kwh: isNaN(parsed) ? e.target.value : parsed };
                                update({ consumptionRows: next });
                              }}
                              className="w-full p-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-mono font-bold text-center text-slate-900 bg-transparent focus:bg-white text-xs"
                              placeholder="kWH"
                            />
                          </td>
                          <td className="py-2 px-2 text-center">
                            <span className="inline-block px-2 py-0.5 rounded font-extrabold text-blue-700 bg-blue-50 border border-blue-200 font-mono text-[11px]">
                              {row.percentageStr}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                const next = (current.consumptionRows || []).filter((_, i) => i !== idx);
                                update({ consumptionRows: next });
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}

                      {/* Total Row */}
                      <tr className="bg-slate-200 font-black text-slate-950 border-t-2 border-slate-400">
                        <td className="py-2 px-3 uppercase tracking-wider text-xs">
                          Total Consumption
                        </td>
                        <td className="py-2 px-2 text-center font-mono text-xs">
                          {totalKwh.toLocaleString('en-IN')} kWH
                        </td>
                        <td className="py-2 px-2 text-center font-mono text-xs text-emerald-800">
                          100%
                        </td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Notes Editor */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase text-slate-700">
                      Consumption Table Notes ({ (current.consumptionNotes || []).length } items)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(current.consumptionNotes || []), ''];
                        update({ consumptionNotes: next });
                      }}
                      className="px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] rounded border border-blue-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Note</span>
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(current.consumptionNotes || []).map((note, nIdx) => (
                      <div key={nIdx} className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">
                          {nIdx + 1})
                        </span>
                        <input
                          type="text"
                          value={note}
                          onChange={(e) => {
                            const next = [...(current.consumptionNotes || [])];
                            next[nIdx] = e.target.value;
                            update({ consumptionNotes: next });
                          }}
                          className="flex-1 p-1.5 rounded border border-slate-300 text-xs text-slate-800 font-medium bg-white"
                          placeholder="Note text..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = (current.consumptionNotes || []).filter((_, i) => i !== nIdx);
                            update({ consumptionNotes: next });
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Interactive SVG Pie Chart (Circled Part) */}
              <div className="lg:col-span-5 bg-gradient-to-b from-slate-50 to-slate-100/70 border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center shadow-xs">
                <div className="w-full flex items-center justify-between pb-2 border-b border-slate-200 mb-3">
                  <span className="text-xs font-extrabold text-[#1B2A4A] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Auto-Generated Pie Chart Preview
                  </span>
                  <span className="text-[10.5px] font-mono font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                    Live Reactive SVG
                  </span>
                </div>

                <div className="p-2 bg-white rounded-lg border border-slate-200/80 shadow-2xs w-full flex justify-center">
                  <PowerConsumptionPieChart
                    rows={current.consumptionRows || []}
                    size={220}
                    showLegend={true}
                  />
                </div>

                <p className="text-[11px] text-slate-500 text-center mt-3 font-medium">
                  Matches the circled reference diagram from Section 4 (Slide 69). Renders crisply across PPTX and web reports.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom: Design Load Consideration Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#43637d]" />
                  <span>Design Load Consideration & Demand Analysis (Slide 69)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track monthly maximum demand vs. sanctioned load. % of demand load is auto-calculated!
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const newRow: DesignLoadRow = {
                    id: `dl-${Date.now()}`,
                    month: 'New Month',
                    maxDemandKva: 2000,
                    totalEnergyKvah: 750000,
                    sanctionedLoadKva: 5111,
                  };
                  update({ designLoadRows: [...(current.designLoadRows || []), newRow] });
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Month Row</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Design Load Intro Narrative
              </label>
              <textarea
                rows={2}
                value={current.designLoadDescription || ''}
                onChange={(e) => update({ designLoadDescription: e.target.value })}
                placeholder="No reference document i.e. DBR is made available..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <div className="overflow-hidden border border-slate-200 rounded-lg shadow-xs bg-white">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="bg-[#1B2A4A] text-white font-bold">
                    <th className="py-2.5 px-3 w-[18%]">Month</th>
                    <th className="py-2.5 px-3 w-[22%]">Maximum Demand load (kVA)</th>
                    <th className="py-2.5 px-3 w-[24%]">Total Energy (kVAh)</th>
                    <th className="py-2.5 px-3 w-[18%]">Sanctioned Load (kVA)</th>
                    <th className="py-2.5 px-3 w-[18%]">% of Demand Load</th>
                    <th className="py-2.5 px-2 w-[8%]">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {demandRows.map((row, idx) => (
                    <tr key={row.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.month}
                          onChange={(e) => {
                            const next = [...(current.designLoadRows || [])];
                            next[idx] = { ...next[idx], month: e.target.value };
                            update({ designLoadRows: next });
                          }}
                          className="w-full p-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-bold text-center text-slate-900 bg-transparent focus:bg-white text-xs"
                          placeholder="Month"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.maxDemandKva}
                          onChange={(e) => {
                            const next = [...(current.designLoadRows || [])];
                            const parsed = parseFloat(e.target.value);
                            next[idx] = { ...next[idx], maxDemandKva: isNaN(parsed) ? e.target.value : parsed };
                            update({ designLoadRows: next });
                          }}
                          className="w-full p-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-mono font-bold text-center text-slate-900 bg-transparent focus:bg-white text-xs"
                          placeholder="kVA"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.totalEnergyKvah}
                          onChange={(e) => {
                            const next = [...(current.designLoadRows || [])];
                            const parsed = parseFloat(e.target.value);
                            next[idx] = { ...next[idx], totalEnergyKvah: isNaN(parsed) ? e.target.value : parsed };
                            update({ designLoadRows: next });
                          }}
                          className="w-full p-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-mono text-center text-slate-900 bg-transparent focus:bg-white text-xs"
                          placeholder="kVAh"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.sanctionedLoadKva}
                          onChange={(e) => {
                            const next = [...(current.designLoadRows || [])];
                            const parsed = parseFloat(e.target.value);
                            next[idx] = { ...next[idx], sanctionedLoadKva: isNaN(parsed) ? e.target.value : parsed };
                            update({ designLoadRows: next });
                          }}
                          className="w-full p-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-500 font-mono text-center text-slate-900 bg-transparent focus:bg-white text-xs"
                          placeholder="Sanctioned kVA"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <span className="inline-block px-2.5 py-0.5 rounded font-extrabold text-blue-800 bg-blue-50 border border-blue-200 font-mono text-xs">
                          {row.demandPercentageStr}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            const next = (current.designLoadRows || []).filter((_, i) => i !== idx);
                            update({ designLoadRows: next });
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

          {/* Slide 70: Power Demand & Energy Consumption Charts (2 Charts per Slide with Conclusions) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#43637d]" />
                    <span>Power Demand & Energy Consumption Charts (Slide 70)</span>
                  </h4>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    2 Charts per Slide
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure line graph data or upload custom chart images. Each slide accommodates exactly 2 charts with their respective conclusions beneath each chart.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const existing = current.consumptionCharts || [];
                    const newChart: PowerConsumptionChartItem = {
                      id: `cc-${Date.now()}`,
                      title: `Chart ${existing.length + 1}: Maximum Demand Load Analysis`,
                      subtitle: 'Recorded Demand vs Contract Sanctioned Demand',
                      chartType: 'line',
                      yAxisLabel: 'kVA',
                      labels: ['Apr 23', 'May 23', 'Jun 23', 'Jul 23', 'Aug 23'],
                      series: [
                        {
                          name: 'Recorded Demand (kVA)',
                          color: '#1B2A4A',
                          values: [1940, 1918, 1867, 2373, 2089],
                          unit: 'kVA',
                        },
                      ],
                      conclusion:
                        'Conclusion: Recorded demand remained consistently within permissible thresholds. Potential optimization identified for contract sanctioned load.',
                    };
                    update({ consumptionCharts: [...existing, newChart] });
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Chart Card (2/slide)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    update({ consumptionCharts: defaultMEPElectricalSection.consumptionCharts || [] });
                  }}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer transition-all border border-slate-300"
                  title="Reset to the 2 reference charts from Slide 70"
                >
                  <RotateCcw className="w-3 h-3 text-slate-500" />
                  <span>Reset Charts</span>
                </button>
              </div>
            </div>

            {/* List of Chart Cards */}
            {(() => {
              const chartsList = current.consumptionCharts || [];
              if (chartsList.length === 0) {
                return (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <p className="text-xs text-slate-500">No chart cards defined. Click &quot;Add Chart Card&quot; to create one.</p>
                  </div>
                );
              }

              return (
                <div className="space-y-5">
                  {chartsList.map((chart, cIdx) => {
                    const slidePart = Math.floor(cIdx / 2) + 1;
                    const positionInSlide = cIdx % 2 === 0 ? 'Top Chart' : 'Bottom Chart';

                    return (
                      <div
                        key={chart.id || cIdx}
                        className="rounded-xl border border-slate-300 bg-slate-50/60 overflow-hidden shadow-xs space-y-3"
                      >
                        {/* Card Header */}
                        <div className="bg-[#1B2A4A] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded bg-amber-400 text-slate-900 font-extrabold text-xs flex items-center justify-center">
                              #{cIdx + 1}
                            </span>
                            <span className="font-bold text-xs">{chart.title || `Chart #${cIdx + 1}`}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-mono">
                              Slide 70 Part {slidePart} • {positionInSlide}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Toggle Mode: SVG Line Chart vs Image */}
                            <div className="flex items-center bg-white/10 rounded-lg p-0.5 border border-white/20 text-[11px]">
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...chartsList];
                                  next[cIdx] = { ...next[cIdx], chartType: 'line', image: undefined };
                                  update({ consumptionCharts: next });
                                }}
                                className={`px-2 py-0.5 rounded font-bold transition-all ${
                                  !chart.image && chart.chartType !== 'image'
                                    ? 'bg-amber-400 text-slate-900'
                                    : 'text-white hover:text-amber-200'
                                }`}
                              >
                                SVG Line Chart
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...chartsList];
                                  next[cIdx] = { ...next[cIdx], chartType: 'image' };
                                  update({ consumptionCharts: next });
                                }}
                                className={`px-2 py-0.5 rounded font-bold transition-all ${
                                  chart.image || chart.chartType === 'image'
                                    ? 'bg-amber-400 text-slate-900'
                                    : 'text-white hover:text-amber-200'
                                }`}
                              >
                                Upload Image
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const next = chartsList.filter((_, i) => i !== cIdx);
                                update({ consumptionCharts: next });
                              }}
                              className="p-1.5 text-red-300 hover:text-white hover:bg-red-600 rounded transition-all cursor-pointer"
                              title="Delete this chart card"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Card Form Body */}
                        <div className="p-4 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                                Chart Title
                              </label>
                              <input
                                type="text"
                                value={chart.title}
                                onChange={(e) => {
                                  const next = [...chartsList];
                                  next[cIdx] = { ...next[cIdx], title: e.target.value };
                                  update({ consumptionCharts: next });
                                }}
                                placeholder="e.g. Maximum Demand Vs Sanctioned Load"
                                className="w-full p-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 bg-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                                Chart Subtitle / Y-Axis Label
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={chart.yAxisLabel || ''}
                                  onChange={(e) => {
                                    const next = [...chartsList];
                                    next[cIdx] = { ...next[cIdx], yAxisLabel: e.target.value };
                                    update({ consumptionCharts: next });
                                  }}
                                  placeholder="Y-Unit (e.g. kVA)"
                                  className="w-24 p-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                                />
                                <input
                                  type="text"
                                  value={chart.subtitle || ''}
                                  onChange={(e) => {
                                    const next = [...chartsList];
                                    next[cIdx] = { ...next[cIdx], subtitle: e.target.value };
                                    update({ consumptionCharts: next });
                                  }}
                                  placeholder="Subheading / description"
                                  className="flex-1 p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Chart Mode 1: Custom Image Upload */}
                          {(chart.image || chart.chartType === 'image') ? (
                            <div className="p-4 bg-white rounded-lg border border-slate-200 space-y-3">
                              <span className="block text-xs font-bold text-slate-700">Uploaded Chart Image:</span>
                              <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-64 h-36 bg-slate-100 rounded-lg border border-slate-300 flex items-center justify-center overflow-hidden relative group">
                                  {chart.image ? (
                                    <img src={chart.image} alt={chart.title} className="w-full h-full object-contain" />
                                  ) : (
                                    <span className="text-xs text-slate-400 italic">No image uploaded yet</span>
                                  )}
                                </div>
                                <div className="space-y-2">
                                  <label className="px-3 py-1.5 bg-[#1B2A4A] hover:bg-slate-800 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 shadow-xs">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>{chart.image ? 'Replace Chart Image' : 'Upload Chart Image'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) {
                                          handleImageUpload(f, (url) => {
                                            const next = [...chartsList];
                                            next[cIdx] = { ...next[cIdx], image: url, chartType: 'image' };
                                            update({ consumptionCharts: next });
                                          });
                                        }
                                      }}
                                    />
                                  </label>
                                  {chart.image && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...chartsList];
                                        next[cIdx] = { ...next[cIdx], image: undefined, chartType: 'line' };
                                        update({ consumptionCharts: next });
                                      }}
                                      className="text-xs text-red-600 hover:text-red-700 font-bold block"
                                    >
                                      Remove image and switch to SVG Line Chart
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* Chart Mode 2: Interactive SVG Line Chart Data */
                            <div className="p-4 bg-white rounded-lg border border-slate-200 space-y-4">
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-600 mb-1">
                                  X-Axis Categories / Months (Comma-Separated)
                                </label>
                                <input
                                  type="text"
                                  value={(chart.labels || []).join(', ')}
                                  onChange={(e) => {
                                    const next = [...chartsList];
                                    const raw = e.target.value;
                                    next[cIdx] = {
                                      ...next[cIdx],
                                      labels: raw.split(',').map((s) => s.trim()).filter(Boolean),
                                    };
                                    update({ consumptionCharts: next });
                                  }}
                                  placeholder="e.g. Apr 23, May 23, Jun 23, Jul 23, Aug 23"
                                  className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 font-mono bg-white"
                                />
                              </div>

                              {/* Series Data Editor */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <label className="text-[10px] font-bold uppercase text-slate-600">
                                    Data Series (Lines on Chart)
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = [...chartsList];
                                      const sList = next[cIdx].series || [];
                                      next[cIdx] = {
                                        ...next[cIdx],
                                        series: [
                                          ...sList,
                                          {
                                            name: `Series ${sList.length + 1}`,
                                            color: sList.length % 2 === 0 ? '#1B2A4A' : '#00A3E0',
                                            values: [1000, 1200, 1100, 1400, 1300],
                                          },
                                        ],
                                      };
                                      update({ consumptionCharts: next });
                                    }}
                                    className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Add Series Line</span>
                                  </button>
                                </div>

                                {(chart.series || []).map((ser, sIdx) => (
                                  <div
                                    key={sIdx}
                                    className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center gap-3"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="color"
                                        value={ser.color || '#1B2A4A'}
                                        onChange={(e) => {
                                          const next = [...chartsList];
                                          const sList = [...(next[cIdx].series || [])];
                                          sList[sIdx] = { ...sList[sIdx], color: e.target.value };
                                          next[cIdx] = { ...next[cIdx], series: sList };
                                          update({ consumptionCharts: next });
                                        }}
                                        className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0"
                                        title="Pick Line Color"
                                      />
                                      <input
                                        type="text"
                                        value={ser.name}
                                        onChange={(e) => {
                                          const next = [...chartsList];
                                          const sList = [...(next[cIdx].series || [])];
                                          sList[sIdx] = { ...sList[sIdx], name: e.target.value };
                                          next[cIdx] = { ...next[cIdx], series: sList };
                                          update({ consumptionCharts: next });
                                        }}
                                        placeholder="Series Name"
                                        className="w-44 p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                                      />
                                    </div>

                                    <div className="flex-1 min-w-[200px]">
                                      <input
                                        type="text"
                                        value={(ser.values || []).join(', ')}
                                        onChange={(e) => {
                                          const next = [...chartsList];
                                          const sList = [...(next[cIdx].series || [])];
                                          const nums = e.target.value
                                            .split(',')
                                            .map((v) => parseFloat(v.trim()))
                                            .filter((n) => !isNaN(n));
                                          sList[sIdx] = { ...sList[sIdx], values: nums };
                                          next[cIdx] = { ...next[cIdx], series: sList };
                                          update({ consumptionCharts: next });
                                        }}
                                        placeholder="Values comma-separated: 1940, 1918, 1867..."
                                        className="w-full p-1.5 rounded border border-slate-300 text-xs font-mono text-slate-900 bg-white"
                                      />
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...chartsList];
                                        const sList = (next[cIdx].series || []).filter((_, i) => i !== sIdx);
                                        next[cIdx] = { ...next[cIdx], series: sList };
                                        update({ consumptionCharts: next });
                                      }}
                                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                      title="Delete Series"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Conclusion Box Underneath Chart */}
                          <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-200 space-y-1.5">
                            <label className="block text-xs font-bold uppercase text-amber-900 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                              <span>Analytical Conclusion & Recommendations for this Chart:</span>
                            </label>
                            <textarea
                              rows={2}
                              value={chart.conclusion}
                              onChange={(e) => {
                                const next = [...chartsList];
                                next[cIdx] = { ...next[cIdx], conclusion: e.target.value };
                                update({ consumptionCharts: next });
                              }}
                              placeholder="e.g. Conclusion: Maximum demand load has been quite low than sanctioned load..."
                              className="w-full p-2.5 rounded-md border border-amber-300 text-xs text-slate-900 bg-white leading-relaxed font-medium focus:ring-2 focus:ring-amber-500"
                            />
                            <p className="text-[10.5px] text-amber-800 italic">
                              Renders directly underneath this chart in Slide 70 and native PowerPoint export.
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {/* Optional / Executive Recommendations List */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-heading text-xs font-bold text-slate-800">
                    Additional Executive Recommendations / Monetary Savings Summary
                  </h5>
                  <p className="text-[11px] text-slate-500">
                    General takeaways and audit recommendations recorded for Section 04.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.conclusions || []), ''];
                    update({ conclusions: next });
                  }}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded border border-blue-200 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Recommendation</span>
                </button>
              </div>

              <div className="space-y-2">
                {(current.conclusions || []).map((conc, cIdx) => (
                  <div key={cIdx} className="flex items-start gap-2">
                    <span className="w-5 text-center text-xs font-mono font-bold text-blue-600 pt-2">
                      {cIdx + 1}.
                    </span>
                    <textarea
                      rows={2}
                      value={conc}
                      onChange={(e) => {
                        const next = [...(current.conclusions || [])];
                        next[cIdx] = e.target.value;
                        update({ conclusions: next });
                      }}
                      placeholder="Enter executive recommendation..."
                      className="flex-1 p-2 rounded border border-slate-300 text-xs text-slate-800 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (current.conclusions || []).filter((_, i) => i !== cIdx);
                        update({ conclusions: next });
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded cursor-pointer mt-1"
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

      {/* TAB 4: TRANSFORMERS & POWER QUALITY (SLIDES 71-85) */}
      {activeTab === 'power_quality' && (
        <MepPowerQualityTab
          current={current}
          update={update}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* TAB 5: DG SETS & AUXILIARIES (SLIDES 86-97) */}
      {activeTab === 'dg_auxiliaries' && (
        <MepDGAuxiliariesTab
          current={current}
          update={update}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* TAB 6: LV PANELS & SLD (SLIDES 98-105) */}
      {activeTab === 'lv_panels' && (
        <MepLVPanelsTab
          current={current}
          update={update}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* TAB 7: THERMAL INSPECTION (SLIDES 106-124) */}
      {activeTab === 'thermal_inspection' && (
        <MepThermalInspectionTab
          current={current}
          update={update}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* TAB 8: EARTH & LUX TESTING (SLIDES 125-138) */}
      {activeTab === 'testing_audits' && (
        <MepTestingAuditsTab
          current={current}
          update={update}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* TAB 9: WALK-THROUGH OBSERVATIONS (SLIDES 139-145) */}
      {activeTab === 'electrical_observations' && (
        <MepElectricalObservationsTab
          current={current}
          update={update}
          handleImageUpload={handleImageUpload}
        />
      )}

      {/* TAB 10: FURTHER MEP PAGES (CONSULTANT REPORTS & SITE OBSERVATIONS) */}
      {activeTab === 'custom_pages' && (
        <div className="space-y-6">
          {/* Header Description & Quick Actions Banner */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h4 className="font-heading text-base font-bold text-[#1B2A4A] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#43637d]" />
                  <span>Further MEP Pages (Consultant Reports & Site Observations)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  MEP services vary by site depending on specialist consultant reports (Electrician, Plumber, Fire Protection, HVAC, STP/WTP). Add custom pages with photos and detailed descriptions, tables, graphs, narrative paragraphs, and bullet points.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.customPages || []), createBlankMepPage()];
                    update({ customPages: next });
                  }}
                  className="px-3.5 py-2 bg-[#43637d] hover:bg-[#344d62] text-white font-extrabold text-xs rounded-lg shadow flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  <span>Add New MEP Page</span>
                </button>
              </div>
            </div>

            {/* Quick Template Presets */}
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Quick Template Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.customPages || []), createDefaultPlumbingPage()];
                    update({ customPages: next });
                  }}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>+ Water Supply & Plumbing Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.customPages || []), createDefaultFireProtectionPage()];
                    update({ customPages: next });
                  }}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>+ Fire Fighting & Safety Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.customPages || []), createDefaultHVACPage()];
                    update({ customPages: next });
                  }}
                  className="px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 border border-cyan-200 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span>+ HVAC & Chiller Plant Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = [...(current.customPages || []), createBlankMepPage('Site Observation & Inspection Page')];
                    update({ customPages: next });
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Blank Consultant Page</span>
                </button>
              </div>
            </div>
          </div>

          {/* List of Dynamic MEP Pages */}
          {(!current.customPages || current.customPages.length === 0) ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs space-y-3">
              <FileText className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-heading text-base font-bold text-slate-700">No Additional MEP Pages Added Yet</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click one of the Quick Template Presets above or &ldquo;Add New MEP Page&rdquo; to add customized consultant pages for Plumbing, Fire Safety, HVAC, STP, or Electrical site observations.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {current.customPages.map((pg, pgIdx) => (
                <div
                  key={pg.id || pgIdx}
                  className="bg-white rounded-xl border-2 border-slate-300 shadow-sm overflow-hidden space-y-4"
                >
                  {/* Page Top Header Bar */}
                  <div className="bg-[#43637d] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#C8962E]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#C8962E] text-slate-950 font-bold text-xs flex items-center justify-center">
                        {pgIdx + 5}
                      </span>
                      <div>
                        <span className="text-[10.5px] uppercase tracking-wider text-amber-200 font-extrabold">
                          Section 04 • MEP Consultant Page {pgIdx + 1}
                        </span>
                        <h4 className="font-heading text-sm font-bold text-white truncate max-w-md">
                          {pg.title || 'Untitled Consultant Page'}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Move Up */}
                      <button
                        type="button"
                        disabled={pgIdx === 0}
                        onClick={() => {
                          if (pgIdx === 0) return;
                          const next = [...(current.customPages || [])];
                          const temp = next[pgIdx - 1];
                          next[pgIdx - 1] = next[pgIdx];
                          next[pgIdx] = temp;
                          update({ customPages: next });
                        }}
                        className={`p-1.5 rounded text-white hover:bg-white/20 transition-all ${
                          pgIdx === 0 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                        title="Move Page Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>

                      {/* Move Down */}
                      <button
                        type="button"
                        disabled={pgIdx === (current.customPages || []).length - 1}
                        onClick={() => {
                          if (pgIdx === (current.customPages || []).length - 1) return;
                          const next = [...(current.customPages || [])];
                          const temp = next[pgIdx + 1];
                          next[pgIdx + 1] = next[pgIdx];
                          next[pgIdx] = temp;
                          update({ customPages: next });
                        }}
                        className={`p-1.5 rounded text-white hover:bg-white/20 transition-all ${
                          pgIdx === (current.customPages || []).length - 1
                            ? 'opacity-30 cursor-not-allowed'
                            : 'cursor-pointer'
                        }`}
                        title="Move Page Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>

                      {/* Duplicate */}
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...(current.customPages || [])];
                          const copy = JSON.parse(JSON.stringify(pg));
                          copy.id = `mep-page-${Date.now()}`;
                          copy.title = `${copy.title} (Copy)`;
                          next.splice(pgIdx + 1, 0, copy);
                          update({ customPages: next });
                        }}
                        className="p-1.5 rounded text-white hover:bg-white/20 cursor-pointer transition-all"
                        title="Duplicate Page"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete page "${pg.title}"?`)) {
                            const next = (current.customPages || []).filter((_, i) => i !== pgIdx);
                            update({ customPages: next });
                          }
                        }}
                        className="p-1.5 rounded text-rose-300 hover:text-white hover:bg-rose-600/60 cursor-pointer transition-all"
                        title="Delete Page"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Page Metadata Inputs */}
                  <div className="px-5 grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-4">
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Page Title (Displayed in Slide Header)
                      </label>
                      <input
                        type="text"
                        value={pg.title || ''}
                        onChange={(e) => {
                          const next = [...(current.customPages || [])];
                          next[pgIdx] = { ...next[pgIdx], title: e.target.value };
                          update({ customPages: next });
                        }}
                        className="w-full p-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. Water Supply & Plumbing Infrastructure"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Slide Subtitle / Focus Areas
                      </label>
                      <input
                        type="text"
                        value={pg.subtitle || ''}
                        onChange={(e) => {
                          const next = [...(current.customPages || [])];
                          next[pgIdx] = { ...next[pgIdx], subtitle: e.target.value };
                          update({ customPages: next });
                        }}
                        className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. Booster Skid, Storage Tanks & Piping Network"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                        Discipline / Category
                      </label>
                      <select
                        value={pg.category || 'General MEP'}
                        onChange={(e) => {
                          const next = [...(current.customPages || [])];
                          next[pgIdx] = { ...next[pgIdx], category: e.target.value };
                          update({ customPages: next });
                        }}
                        className="w-full p-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                      >
                        <option value="Plumbing & Drainage">Plumbing & Drainage</option>
                        <option value="Fire Fighting & Protection">Fire Fighting</option>
                        <option value="HVAC & Ventilation">HVAC & Chiller</option>
                        <option value="ELV & Security">ELV & Security</option>
                        <option value="STP / WTP">STP & WTP</option>
                        <option value="Electrical">Electrical</option>
                        <option value="General MEP">General MEP</option>
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1 flex items-center gap-1">
                        <ImageIcon className="w-3 h-3 text-[#43637d]" />
                        <span>Page Image Grid</span>
                      </label>
                      <select
                        value={pg.imageGridLayout || '2_col'}
                        onChange={(e) => {
                          const next = [...(current.customPages || [])];
                          next[pgIdx] = { ...next[pgIdx], imageGridLayout: e.target.value as MepImageGridLayout };
                          update({ customPages: next });
                        }}
                        className="w-full p-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                      >
                        <option value="1_col_split">1 Image — Split (Photo + Side Description)</option>
                        <option value="1_col_full">1 Image — Full Width Banner (Description Below)</option>
                        <option value="2_col">2 Images — Side-by-Side (2 Columns)</option>
                        <option value="3_col">3 Images — 3 Columns Grid</option>
                        <option value="4_col_grid">4 Images — 2x2 Quad Grid</option>
                        <option value="4_col_row">4 Images — 4 Columns (Single Row)</option>
                      </select>
                    </div>
                  </div>

                  {/* Page Blocks Section */}
                  <div className="px-5 pb-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-2 gap-2">
                      <span className="text-xs font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#43637d]" />
                        <span>Content Blocks on this Page ({pg.blocks?.length || 0})</span>
                      </span>

                      {/* Add Block Dropdown / Quick Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* Dynamic Image Grid Selector Dropdown */}
                        <div className="flex items-center gap-1 bg-amber-50/90 pl-2.5 pr-1 py-1 rounded-lg border border-amber-300 shadow-2xs">
                          <ImageIcon className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span className="text-[11px] font-extrabold text-amber-950 whitespace-nowrap">+ Add Photos:</span>
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (!e.target.value) return;
                              const layout = e.target.value as MepImageGridLayout;
                              const count = layout === '4_col_grid' || layout === '4_col_row' ? 4 : layout === '3_col' ? 3 : layout === '2_col' ? 2 : 1;
                              const initialPhotos: MepPhotoItem[] = Array.from({ length: count }, (_, i) => ({
                                id: `p-${Date.now()}-${i + 1}`,
                                imageUrl: i === 0 ? '/reference-assets/mep/slide_68_img_1.png' : '/sample-media/site-photo-1.jpg',
                                caption: `Site Photo ${i + 1}`,
                                description: 'Inspection observation, condition notes, and consultant recommendation.',
                                badge: i === 0 ? 'Satisfactory' : undefined,
                              }));

                              const newBlock: MepPageBlock = {
                                id: `blk-${Date.now()}`,
                                type: 'image',
                                gridLayout: layout,
                                title: layout === '1_col_split' || layout === '1_col_full' ? 'Site Inspection Photograph' : 'Site Photographic Inspection Record',
                                imageUrl: initialPhotos[0].imageUrl,
                                imageCaption: initialPhotos[0].caption,
                                imageDescription: initialPhotos[0].description,
                                badge: initialPhotos[0].badge,
                                photos: initialPhotos,
                              };

                              const next = [...(current.customPages || [])];
                              next[pgIdx].blocks = [...(next[pgIdx].blocks || []), newBlock];
                              update({ customPages: next });
                              e.target.value = '';
                            }}
                            className="p-1 bg-white border border-amber-300 rounded text-[11px] font-bold text-amber-900 cursor-pointer shadow-2xs hover:bg-amber-50"
                          >
                            <option value="" disabled>Choose Grid Layout ▾</option>
                            <option value="1_col_split">1 Image — Split (Photo + Side Description)</option>
                            <option value="1_col_full">1 Image — Full Width Banner (Description Below)</option>
                            <option value="2_col">2 Images — Side-by-Side (2 Columns)</option>
                            <option value="3_col">3 Images — 3 Columns Grid</option>
                            <option value="4_col_grid">4 Images — 2x2 Quad Grid</option>
                            <option value="4_col_row">4 Images — 4 Columns (Single Row)</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const newBlock: MepPageBlock = {
                              id: `blk-${Date.now()}`,
                              type: 'paragraph',
                              title: 'Engineering Assessment & Description',
                              text: 'Enter detailed findings, consultant assessment notes, and engineering observations here.',
                            };
                            const next = [...(current.customPages || [])];
                            next[pgIdx].blocks = [...(next[pgIdx].blocks || []), newBlock];
                            update({ customPages: next });
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span>+ Paragraph</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const newBlock: MepPageBlock = {
                              id: `blk-${Date.now()}`,
                              type: 'bullet_points',
                              title: 'Key Consultant Recommendations',
                              bullets: [
                                'Recommendation 1 based on physical inspection.',
                                'Recommendation 2 based on consultant findings.',
                              ],
                            };
                            const next = [...(current.customPages || [])];
                            next[pgIdx].blocks = [...(next[pgIdx].blocks || []), newBlock];
                            update({ customPages: next });
                          }}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <ListPlus className="w-3 h-3" />
                          <span>+ Bullet Points</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const newBlock: MepPageBlock = {
                              id: `blk-${Date.now()}`,
                              type: 'table',
                              title: 'Technical Parameters Schedule',
                              tableHeaders: ['Parameter / Asset', 'Specification', 'Capacity', 'Condition'],
                              tableRows: [
                                ['Unit #1', 'Standard Spec', 'Rating Value', 'Operational'],
                                ['Unit #2', 'Standard Spec', 'Rating Value', 'Operational'],
                              ],
                            };
                            const next = [...(current.customPages || [])];
                            next[pgIdx].blocks = [...(next[pgIdx].blocks || []), newBlock];
                            update({ customPages: next });
                          }}
                          className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <TableIcon className="w-3 h-3" />
                          <span>+ Custom Table</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const newBlock: MepPageBlock = {
                              id: `blk-${Date.now()}`,
                              type: 'graph_image',
                              title: 'Technical Waveform / Analysis Curve',
                              graphImageUrl: '/reference-assets/mep/slide_75_img_1.png',
                              graphTitle: 'Load Variation Waveform Record',
                              graphDescription: 'Harmonic distortion and power waveform recorded during peak operations.',
                              graphMetrics: [
                                { label: 'Peak Load', value: '450 kVA' },
                                { label: 'THDv', value: '3.2%' },
                              ],
                            };
                            const next = [...(current.customPages || [])];
                            next[pgIdx].blocks = [...(next[pgIdx].blocks || []), newBlock];
                            update({ customPages: next });
                          }}
                          className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Activity className="w-3 h-3" />
                          <span>+ Graph / Waveform</span>
                        </button>
                      </div>
                    </div>

                    {/* Rendered Block Editors */}
                    {(!pg.blocks || pg.blocks.length === 0) ? (
                      <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">
                        This page has no blocks yet. Use the buttons above to add Images, Tables, Paragraphs, or Bullet Points.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pg.blocks.map((blk, blkIdx) => (
                          <div
                            key={blk.id || blkIdx}
                            className="bg-slate-50 border border-slate-300 rounded-lg p-4 space-y-3 relative"
                          >
                            {/* Block Action Controls */}
                            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                              <span className="text-xs font-bold text-[#43637d] flex items-center gap-1.5 uppercase">
                                <span className="w-2 h-2 rounded-full bg-[#C8962E]" />
                                <span>
                                  Block {blkIdx + 1}: {blk.type.replace('_', ' ')}
                                </span>
                              </span>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={blkIdx === 0}
                                  onClick={() => {
                                    if (blkIdx === 0) return;
                                    const next = [...(current.customPages || [])];
                                    const blocks = [...(next[pgIdx].blocks || [])];
                                    const temp = blocks[blkIdx - 1];
                                    blocks[blkIdx - 1] = blocks[blkIdx];
                                    blocks[blkIdx] = temp;
                                    next[pgIdx].blocks = blocks;
                                    update({ customPages: next });
                                  }}
                                  className={`p-1 rounded text-slate-500 hover:text-slate-900 ${
                                    blkIdx === 0 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                                  }`}
                                  title="Move Block Up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  disabled={blkIdx === (pg.blocks || []).length - 1}
                                  onClick={() => {
                                    if (blkIdx === (pg.blocks || []).length - 1) return;
                                    const next = [...(current.customPages || [])];
                                    const blocks = [...(next[pgIdx].blocks || [])];
                                    const temp = blocks[blkIdx + 1];
                                    blocks[blkIdx + 1] = blocks[blkIdx];
                                    blocks[blkIdx] = temp;
                                    next[pgIdx].blocks = blocks;
                                    update({ customPages: next });
                                  }}
                                  className={`p-1 rounded text-slate-500 hover:text-slate-900 ${
                                    blkIdx === (pg.blocks || []).length - 1 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                                  }`}
                                  title="Move Block Down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...(current.customPages || [])];
                                    next[pgIdx].blocks = (next[pgIdx].blocks || []).filter((_, i) => i !== blkIdx);
                                    update({ customPages: next });
                                  }}
                                  className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 cursor-pointer ml-1"
                                  title="Delete Block"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* BLOCK FORM: PARAGRAPH */}
                            {blk.type === 'paragraph' && (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                    Heading
                                  </label>
                                  <input
                                    type="text"
                                    value={blk.title || ''}
                                    onChange={(e) => {
                                      const next = [...(current.customPages || [])];
                                      next[pgIdx].blocks[blkIdx].title = e.target.value;
                                      update({ customPages: next });
                                    }}
                                    className="w-full p-2 rounded border border-slate-300 text-xs font-semibold bg-white"
                                    placeholder="e.g. System Architecture & Bulk Storage"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                    Narrative Content
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={blk.text || ''}
                                    onChange={(e) => {
                                      const next = [...(current.customPages || [])];
                                      next[pgIdx].blocks[blkIdx].text = e.target.value;
                                      update({ customPages: next });
                                    }}
                                    className="w-full p-2 rounded border border-slate-300 text-xs bg-white leading-relaxed"
                                    placeholder="Enter descriptive paragraph text..."
                                  />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                                  <div className="md:col-span-9">
                                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                      Optional Alert / Highlight Callout Box
                                    </label>
                                    <input
                                      type="text"
                                      value={blk.highlightText || ''}
                                      onChange={(e) => {
                                        const next = [...(current.customPages || [])];
                                        next[pgIdx].blocks[blkIdx].highlightText = e.target.value;
                                        update({ customPages: next });
                                      }}
                                      className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                                      placeholder="e.g. Notice: Annual fire audit renewal due within 45 days."
                                    />
                                  </div>
                                  <div className="md:col-span-3">
                                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                      Alert Style
                                    </label>
                                    <select
                                      value={blk.highlightType || 'warning'}
                                      onChange={(e) => {
                                        const next = [...(current.customPages || [])];
                                        next[pgIdx].blocks[blkIdx].highlightType = e.target.value as any;
                                        update({ customPages: next });
                                      }}
                                      className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                                    >
                                      <option value="warning">Warning (Red)</option>
                                      <option value="info">Information (Slate)</option>
                                      <option value="success">Compliant (Green)</option>
                                    </select>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* BLOCK FORM: BULLET POINTS */}
                            {blk.type === 'bullet_points' && (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                    Section Title
                                  </label>
                                  <input
                                    type="text"
                                    value={blk.title || ''}
                                    onChange={(e) => {
                                      const next = [...(current.customPages || [])];
                                      next[pgIdx].blocks[blkIdx].title = e.target.value;
                                      update({ customPages: next });
                                    }}
                                    className="w-full p-2 rounded border border-slate-300 text-xs font-semibold bg-white"
                                    placeholder="e.g. Consultant Key Recommendations & Action Items"
                                  />
                                </div>

                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <label className="block text-[11px] font-bold uppercase text-slate-600">
                                      Bullet Points ({blk.bullets?.length || 0})
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...(current.customPages || [])];
                                        next[pgIdx].blocks[blkIdx].bullets = [
                                          ...(next[pgIdx].blocks[blkIdx].bullets || []),
                                          '',
                                        ];
                                        update({ customPages: next });
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>Add Point</span>
                                    </button>
                                  </div>

                                  {(blk.bullets || []).map((bText, bIdx) => (
                                    <div key={bIdx} className="flex items-center gap-2">
                                      <span className="text-amber-500 font-bold">•</span>
                                      <input
                                        type="text"
                                        value={bText}
                                        onChange={(e) => {
                                          const next = [...(current.customPages || [])];
                                          const bullets = [...(next[pgIdx].blocks[blkIdx].bullets || [])];
                                          bullets[bIdx] = e.target.value;
                                          next[pgIdx].blocks[blkIdx].bullets = bullets;
                                          update({ customPages: next });
                                        }}
                                        className="flex-1 p-1.5 rounded border border-slate-300 text-xs bg-white"
                                        placeholder={`Point #${bIdx + 1}...`}
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const next = [...(current.customPages || [])];
                                          next[pgIdx].blocks[blkIdx].bullets = (next[pgIdx].blocks[blkIdx].bullets || []).filter((_, i) => i !== bIdx);
                                          update({ customPages: next });
                                        }}
                                        className="p-1 text-slate-400 hover:text-red-600"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* BLOCK FORM: IMAGE & PHOTO GRID (DYNAMIC GRID LAYOUT) */}
                            {(blk.type === 'image' || blk.type === 'photo_grid') && (() => {
                              const currentLayout: MepImageGridLayout =
                                blk.gridLayout ||
                                pg.imageGridLayout ||
                                (blk.photos && blk.photos.length > 2
                                  ? '4_col_grid'
                                  : blk.photos && blk.photos.length > 1
                                  ? '2_col'
                                  : '1_col_split');

                              const photosList: MepPhotoItem[] =
                                blk.photos && blk.photos.length > 0
                                  ? blk.photos
                                  : [
                                      {
                                        id: `p-${Date.now()}-1`,
                                        imageUrl: blk.imageUrl || '/reference-assets/mep/slide_68_img_1.png',
                                        caption: blk.imageCaption || '',
                                        description: blk.imageDescription || '',
                                        badge: blk.badge || '',
                                      },
                                    ];

                              const updatePhotos = (
                                newPhotos: MepPhotoItem[],
                                newLayout?: MepImageGridLayout
                              ) => {
                                const next = [...(current.customPages || [])];
                                const b = next[pgIdx].blocks[blkIdx];
                                b.photos = newPhotos;
                                if (newLayout) b.gridLayout = newLayout;
                                if (newPhotos.length > 0) {
                                  b.imageUrl = newPhotos[0].imageUrl;
                                  b.imageCaption = newPhotos[0].caption;
                                  b.imageDescription = newPhotos[0].description;
                                  b.badge = newPhotos[0].badge;
                                }
                                update({ customPages: next });
                              };

                              const handleLayoutChange = (selectedLayout: MepImageGridLayout) => {
                                const targetCount =
                                  selectedLayout === '4_col_grid' || selectedLayout === '4_col_row'
                                    ? 4
                                    : selectedLayout === '3_col'
                                    ? 3
                                    : selectedLayout === '2_col'
                                    ? 2
                                    : 1;

                                let updatedList = [...photosList];
                                if (updatedList.length < targetCount) {
                                  for (let i = updatedList.length; i < targetCount; i++) {
                                    updatedList.push({
                                      id: `p-${Date.now()}-${i + 1}`,
                                      imageUrl: '/sample-media/site-photo-1.jpg',
                                      caption: `Photo ${i + 1}`,
                                      description: 'Inspection observation, condition notes, and consultant recommendation.',
                                    });
                                  }
                                }
                                updatePhotos(updatedList, selectedLayout);
                              };

                              return (
                                <div className="space-y-4">
                                  {/* Top Bar: Title & Grid Selector */}
                                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-white p-3 rounded-lg border border-slate-200">
                                    <div className="md:col-span-5">
                                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                        Section / Photo Title
                                      </label>
                                      <input
                                        type="text"
                                        value={blk.title || ''}
                                        onChange={(e) => {
                                          const next = [...(current.customPages || [])];
                                          next[pgIdx].blocks[blkIdx].title = e.target.value;
                                          update({ customPages: next });
                                        }}
                                        className="w-full p-2 rounded border border-slate-300 text-xs font-semibold bg-white"
                                        placeholder="e.g. Main Fire Pump Room & Automatic Diesel Engine Standby"
                                      />
                                    </div>

                                    <div className="md:col-span-4">
                                      <label className="block text-[11px] font-bold uppercase text-amber-900 mb-0.5 flex items-center gap-1">
                                        <LayoutGrid className="w-3.5 h-3.5 text-amber-700" />
                                        <span>Image Grid Layout:</span>
                                      </label>
                                      <select
                                        value={currentLayout}
                                        onChange={(e) => handleLayoutChange(e.target.value as MepImageGridLayout)}
                                        className="w-full p-2 bg-amber-50/70 border border-amber-300 rounded text-xs font-bold text-amber-950 cursor-pointer hover:bg-amber-100/60"
                                      >
                                        <option value="1_col_split">1 Image — Split (Photo Left + Description Right)</option>
                                        <option value="1_col_full">1 Image — Full Width Banner (Description Below)</option>
                                        <option value="2_col">2 Images — Side-by-Side (2 Columns)</option>
                                        <option value="3_col">3 Images — 3 Columns Grid</option>
                                        <option value="4_col_grid">4 Images — 2x2 Quad Grid</option>
                                        <option value="4_col_row">4 Images — 4 Columns (Single Row)</option>
                                      </select>
                                    </div>

                                    <div className="md:col-span-3 flex justify-end">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const newPhoto: MepPhotoItem = {
                                            id: `p-${Date.now()}-${photosList.length + 1}`,
                                            imageUrl: '/sample-media/site-photo-1.jpg',
                                            caption: `Photo ${photosList.length + 1}`,
                                            description: 'Photo inspection description.',
                                          };
                                          updatePhotos([...photosList, newPhoto]);
                                        }}
                                        className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>+ Add Another Photo</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* 1 Image: Split Layout Editor */}
                                  {currentLayout === '1_col_split' && (
                                    <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-3">
                                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                                        <div className="md:col-span-4">
                                          <div className="relative h-36 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 group">
                                            {photosList[0]?.imageUrl ? (
                                              <img
                                                src={photosList[0].imageUrl}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                              />
                                            ) : (
                                              <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                                                <ImageIcon className="w-6 h-6 mb-1" />
                                                <span>No photo selected</span>
                                              </div>
                                            )}
                                            <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity">
                                              <Upload className="w-4 h-4 mr-1" />
                                              <span>Upload Photo</span>
                                              <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                  const f = e.target.files?.[0];
                                                  if (f) {
                                                    handleImageUpload(f, (url) => {
                                                      const updated = [...photosList];
                                                      updated[0] = { ...updated[0], imageUrl: url };
                                                      updatePhotos(updated);
                                                    });
                                                  }
                                                }}
                                              />
                                            </label>
                                          </div>
                                          <input
                                            type="text"
                                            value={photosList[0]?.imageUrl || ''}
                                            onChange={(e) => {
                                              const updated = [...photosList];
                                              updated[0] = { ...updated[0], imageUrl: e.target.value };
                                              updatePhotos(updated);
                                            }}
                                            className="w-full p-1 mt-1 rounded border border-slate-300 text-[10px] text-slate-600 bg-white"
                                            placeholder="Image URL or upload..."
                                          />
                                        </div>

                                        <div className="md:col-span-8 space-y-2">
                                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                            <div className="sm:col-span-8">
                                              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                                Photo Caption / Sub-Heading
                                              </label>
                                              <input
                                                type="text"
                                                value={photosList[0]?.caption || ''}
                                                onChange={(e) => {
                                                  const updated = [...photosList];
                                                  updated[0] = { ...updated[0], caption: e.target.value };
                                                  updatePhotos(updated);
                                                }}
                                                className="w-full p-1.5 rounded border border-slate-300 text-xs font-semibold bg-white"
                                                placeholder="e.g. Dedicated Fire Pump Room (Ground Perimeter)"
                                              />
                                            </div>
                                            <div className="sm:col-span-4">
                                              <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                                Status Badge (Optional)
                                              </label>
                                              <input
                                                type="text"
                                                value={photosList[0]?.badge || blk.badge || ''}
                                                onChange={(e) => {
                                                  const updated = [...photosList];
                                                  updated[0] = { ...updated[0], badge: e.target.value };
                                                  updatePhotos(updated);
                                                }}
                                                className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                                                placeholder="e.g. Operational"
                                              />
                                            </div>
                                          </div>

                                          <div>
                                            <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                              Detailed Inspection Description & Consultant Findings
                                            </label>
                                            <textarea
                                              rows={3}
                                              value={photosList[0]?.description || ''}
                                              onChange={(e) => {
                                                const updated = [...photosList];
                                                updated[0] = { ...updated[0], description: e.target.value };
                                                updatePhotos(updated);
                                              }}
                                              className="w-full p-2 rounded border border-slate-300 text-xs bg-white leading-relaxed"
                                              placeholder="Describe what was observed on site, condition, operational checks..."
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* 1 Image: Full Width Banner Editor */}
                                  {currentLayout === '1_col_full' && (
                                    <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-3">
                                      <div className="relative h-44 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 group">
                                        {photosList[0]?.imageUrl ? (
                                          <img
                                            src={photosList[0].imageUrl}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                                            <ImageIcon className="w-8 h-8 mb-1" />
                                            <span>No photo selected</span>
                                          </div>
                                        )}
                                        <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity">
                                          <Upload className="w-4 h-4 mr-1.5" />
                                          <span>Upload Full-Width Banner Photo</span>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                              const f = e.target.files?.[0];
                                              if (f) {
                                                handleImageUpload(f, (url) => {
                                                  const updated = [...photosList];
                                                  updated[0] = { ...updated[0], imageUrl: url };
                                                  updatePhotos(updated);
                                                });
                                              }
                                            }}
                                          />
                                        </label>
                                      </div>

                                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                        <div className="sm:col-span-8">
                                          <input
                                            type="text"
                                            value={photosList[0]?.caption || ''}
                                            onChange={(e) => {
                                              const updated = [...photosList];
                                              updated[0] = { ...updated[0], caption: e.target.value };
                                              updatePhotos(updated);
                                            }}
                                            className="w-full p-1.5 rounded border border-slate-300 text-xs font-semibold bg-white"
                                            placeholder="Banner Photo Caption (e.g. Panoramic View of Primary Substation)"
                                          />
                                        </div>
                                        <div className="sm:col-span-4">
                                          <input
                                            type="text"
                                            value={photosList[0]?.badge || blk.badge || ''}
                                            onChange={(e) => {
                                              const updated = [...photosList];
                                              updated[0] = { ...updated[0], badge: e.target.value };
                                              updatePhotos(updated);
                                            }}
                                            className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                                            placeholder="Status Badge (e.g. Satisfactory)"
                                          />
                                        </div>
                                      </div>

                                      <textarea
                                        rows={3}
                                        value={photosList[0]?.description || ''}
                                        onChange={(e) => {
                                          const updated = [...photosList];
                                          updated[0] = { ...updated[0], description: e.target.value };
                                          updatePhotos(updated);
                                        }}
                                        className="w-full p-2 rounded border border-slate-300 text-xs bg-white leading-relaxed"
                                        placeholder="Detailed description appearing directly beneath full-width photo..."
                                      />
                                    </div>
                                  )}

                                  {/* Multi-Image Grid Editors (2_col, 3_col, 4_col_grid, 4_col_row) */}
                                  {currentLayout !== '1_col_split' && currentLayout !== '1_col_full' && (
                                    <div
                                      className={`grid gap-3 ${
                                        currentLayout === '2_col'
                                          ? 'grid-cols-1 md:grid-cols-2'
                                          : currentLayout === '3_col'
                                          ? 'grid-cols-1 md:grid-cols-3'
                                          : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4'
                                      }`}
                                    >
                                      {photosList.map((photo, pIdx) => (
                                        <div
                                          key={photo.id || pIdx}
                                          className="bg-white border border-slate-200 rounded-lg p-2.5 space-y-2 shadow-2xs"
                                        >
                                          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                                            <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                              <span>Photo {pIdx + 1}</span>
                                            </span>
                                            {photosList.length > 1 && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const updated = photosList.filter((_, i) => i !== pIdx);
                                                  updatePhotos(updated);
                                                }}
                                                className="text-red-500 hover:text-red-700 p-0.5 hover:bg-red-50 rounded"
                                                title="Remove Photo"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            )}
                                          </div>

                                          <div className="relative h-28 bg-slate-900 rounded overflow-hidden group">
                                            <img
                                              src={photo.imageUrl}
                                              alt={photo.caption}
                                              className="w-full h-full object-cover"
                                            />
                                            <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity">
                                              <Upload className="w-3.5 h-3.5 mr-1" />
                                              <span>Change Photo</span>
                                              <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                  const f = e.target.files?.[0];
                                                  if (f) {
                                                    handleImageUpload(f, (url) => {
                                                      const updated = [...photosList];
                                                      updated[pIdx] = { ...updated[pIdx], imageUrl: url };
                                                      updatePhotos(updated);
                                                    });
                                                  }
                                                }}
                                              />
                                            </label>
                                          </div>

                                          <input
                                            type="text"
                                            value={photo.imageUrl || ''}
                                            onChange={(e) => {
                                              const updated = [...photosList];
                                              updated[pIdx] = { ...updated[pIdx], imageUrl: e.target.value };
                                              updatePhotos(updated);
                                            }}
                                            className="w-full p-1 rounded border border-slate-200 text-[10px] text-slate-500 bg-slate-50"
                                            placeholder="Image URL..."
                                          />

                                          <div>
                                            <input
                                              type="text"
                                              value={photo.caption || ''}
                                              onChange={(e) => {
                                                const updated = [...photosList];
                                                updated[pIdx] = { ...updated[pIdx], caption: e.target.value };
                                                updatePhotos(updated);
                                              }}
                                              className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-900"
                                              placeholder={`Photo ${pIdx + 1} Caption`}
                                            />
                                          </div>

                                          <div>
                                            <input
                                              type="text"
                                              value={photo.badge || ''}
                                              onChange={(e) => {
                                                const updated = [...photosList];
                                                updated[pIdx] = { ...updated[pIdx], badge: e.target.value };
                                                updatePhotos(updated);
                                              }}
                                              className="w-full p-1 rounded border border-slate-300 text-[11px] text-slate-700 bg-white"
                                              placeholder="Badge (e.g. Satisfactory)"
                                            />
                                          </div>

                                          <div>
                                            <textarea
                                              rows={2}
                                              value={photo.description || ''}
                                              onChange={(e) => {
                                                const updated = [...photosList];
                                                updated[pIdx] = { ...updated[pIdx], description: e.target.value };
                                                updatePhotos(updated);
                                              }}
                                              className="w-full p-1.5 rounded border border-slate-300 text-xs text-slate-700"
                                              placeholder="Description / findings..."
                                            />
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                            {/* BLOCK FORM: CUSTOM TABLE */}
                            {blk.type === 'table' && (
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                    Table Title
                                  </label>
                                  <input
                                    type="text"
                                    value={blk.title || ''}
                                    onChange={(e) => {
                                      const next = [...(current.customPages || [])];
                                      next[pgIdx].blocks[blkIdx].title = e.target.value;
                                      update({ customPages: next });
                                    }}
                                    className="w-full p-2 rounded border border-slate-300 text-xs font-semibold bg-white"
                                    placeholder="e.g. Pump Room Technical Parameters & Capacity Schedule"
                                  />
                                </div>

                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold uppercase text-slate-600">
                                    Columns ({blk.tableHeaders?.length || 0}) & Rows ({blk.tableRows?.length || 0})
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...(current.customPages || [])];
                                        const curHeaders = next[pgIdx].blocks[blkIdx].tableHeaders || ['Col 1'];
                                        next[pgIdx].blocks[blkIdx].tableHeaders = [...curHeaders, `Col ${curHeaders.length + 1}`];
                                        next[pgIdx].blocks[blkIdx].tableRows = (next[pgIdx].blocks[blkIdx].tableRows || []).map((r) => [...r, '-']);
                                        update({ customPages: next });
                                      }}
                                      className="px-2 py-0.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>Add Column</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...(current.customPages || [])];
                                        const colCount = (next[pgIdx].blocks[blkIdx].tableHeaders || []).length || 4;
                                        const emptyRow = Array(colCount).fill('-');
                                        next[pgIdx].blocks[blkIdx].tableRows = [...(next[pgIdx].blocks[blkIdx].tableRows || []), emptyRow];
                                        update({ customPages: next });
                                      }}
                                      className="px-2 py-0.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>Add Row</span>
                                    </button>
                                  </div>
                                </div>

                                <div className="overflow-x-auto border border-slate-300 rounded bg-white">
                                  <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                      <tr className="bg-[#43637d] text-white">
                                        {(blk.tableHeaders || []).map((hdr, hIdx) => (
                                          <th key={hIdx} className="p-1.5 border-r border-slate-400/40">
                                            <div className="flex items-center gap-1">
                                              <input
                                                type="text"
                                                value={hdr}
                                                onChange={(e) => {
                                                  const next = [...(current.customPages || [])];
                                                  next[pgIdx].blocks[blkIdx].tableHeaders![hIdx] = e.target.value;
                                                  update({ customPages: next });
                                                }}
                                                className="w-full bg-transparent text-white font-bold p-0.5 text-xs focus:bg-white focus:text-slate-900 rounded"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const next = [...(current.customPages || [])];
                                                  next[pgIdx].blocks[blkIdx].tableHeaders = next[pgIdx].blocks[blkIdx].tableHeaders!.filter((_, i) => i !== hIdx);
                                                  next[pgIdx].blocks[blkIdx].tableRows = next[pgIdx].blocks[blkIdx].tableRows!.map((r) => r.filter((_, i) => i !== hIdx));
                                                  update({ customPages: next });
                                                }}
                                                className="text-amber-200 hover:text-white p-0.5"
                                                title="Delete Column"
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </button>
                                            </div>
                                          </th>
                                        ))}
                                        <th className="w-8"></th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {(blk.tableRows || []).map((row, rIdx) => (
                                        <tr key={rIdx}>
                                          {row.map((cell, cIdx) => (
                                            <td key={cIdx} className="p-1 border-r border-slate-200 last:border-r-0">
                                              <input
                                                type="text"
                                                value={cell}
                                                onChange={(e) => {
                                                  const next = [...(current.customPages || [])];
                                                  next[pgIdx].blocks[blkIdx].tableRows![rIdx][cIdx] = e.target.value;
                                                  update({ customPages: next });
                                                }}
                                                className="w-full p-1 rounded text-xs text-slate-800 border border-transparent hover:border-slate-300 focus:border-blue-500 bg-transparent focus:bg-white"
                                              />
                                            </td>
                                          ))}
                                          <td className="p-1 text-center">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const next = [...(current.customPages || [])];
                                                next[pgIdx].blocks[blkIdx].tableRows = next[pgIdx].blocks[blkIdx].tableRows!.filter((_, i) => i !== rIdx);
                                                update({ customPages: next });
                                              }}
                                              className="p-1 text-red-500 hover:text-red-700"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                    Table Reference Note / Footnote
                                  </label>
                                  <input
                                    type="text"
                                    value={blk.tableNote || ''}
                                    onChange={(e) => {
                                      const next = [...(current.customPages || [])];
                                      next[pgIdx].blocks[blkIdx].tableNote = e.target.value;
                                      update({ customPages: next });
                                    }}
                                    className="w-full p-1.5 rounded border border-slate-300 text-xs italic bg-white"
                                    placeholder="e.g. Pumps inspected under live load test. Standby auto-changeover operational."
                                  />
                                </div>
                              </div>
                            )}

                            {/* BLOCK FORM: GRAPH / WAVEFORM */}
                            {blk.type === 'graph_image' && (
                              <div className="space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                                  <div className="md:col-span-4">
                                    <div className="relative h-28 bg-slate-900 rounded overflow-hidden group">
                                      {blk.graphImageUrl ? (
                                        <img src={blk.graphImageUrl} alt="Graph" className="w-full h-full object-contain" />
                                      ) : (
                                        <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                                          <Activity className="w-6 h-6 mb-1" />
                                          <span>No graph image</span>
                                        </div>
                                      )}
                                      <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity">
                                        <Upload className="w-3.5 h-3.5 mr-1" />
                                        <span>Upload Graph</span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                              handleImageUpload(f, (url) => {
                                                const next = [...(current.customPages || [])];
                                                next[pgIdx].blocks[blkIdx].graphImageUrl = url;
                                                update({ customPages: next });
                                              });
                                            }
                                          }}
                                        />
                                      </label>
                                    </div>
                                  </div>

                                  <div className="md:col-span-8 space-y-2">
                                    <div>
                                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                        Graph Title
                                      </label>
                                      <input
                                        type="text"
                                        value={blk.graphTitle || ''}
                                        onChange={(e) => {
                                          const next = [...(current.customPages || [])];
                                          next[pgIdx].blocks[blkIdx].graphTitle = e.target.value;
                                          update({ customPages: next });
                                        }}
                                        className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold bg-white"
                                        placeholder="e.g. Load Variation Waveform Record"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-0.5">
                                        Graph Description
                                      </label>
                                      <textarea
                                        rows={2}
                                        value={blk.graphDescription || ''}
                                        onChange={(e) => {
                                          const next = [...(current.customPages || [])];
                                          next[pgIdx].blocks[blkIdx].graphDescription = e.target.value;
                                          update({ customPages: next });
                                        }}
                                        className="w-full p-1.5 rounded border border-slate-300 text-xs bg-white"
                                        placeholder="Harmonic distortion and power waveform recorded during peak operations..."
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
