import React, { useState, useEffect } from 'react';
import { RiskObservation, EquipmentSummaryRow } from '@/lib/types';
import { defaultRiskObservations, defaultEquipmentSummaries } from '@/lib/sample-data';
import { RISK_COLOR_MAP, resolveRiskFillColor } from '../slides/SlideExecutiveSummary';
import {
  resolveExecutiveRiskObservations,
  resolveExecutiveEquipmentRows,
} from '../slides/SlideRenderer';
import { Plus, Trash2, Palette, RotateCcw, Layers, Wrench } from 'lucide-react';

interface ExecutiveSummaryManagerProps {
  riskObservations: RiskObservation[];
  onUpdateRiskObservations: (updated: RiskObservation[]) => void;
  equipmentSummaries?: EquipmentSummaryRow[];
  onUpdateEquipmentSummaries?: (updated: EquipmentSummaryRow[]) => void;
}

const PRESET_RISKS: Array<{
  label: string;
  value: 'High' | 'Medium' | 'Low' | 'For Information';
  hex: string;
  dot: string;
}> = [
  { label: '🔴 High Risk', value: 'High', hex: '#DC2626', dot: '🔴' },
  { label: '🟡 Medium Risk', value: 'Medium', hex: '#D97706', dot: '🟡' },
  { label: '🟢 Low Risk', value: 'Low', hex: '#16A34A', dot: '🟢' },
  { label: '🔵 For Information', value: 'For Information', hex: '#2563EB', dot: '🔵' },
];

const PRESET_CATEGORIES: Array<{ code: string; name: string }> = [
  { code: 'B', name: 'ARCHITECTURE' },
  { code: 'C', name: 'MEP – Electrical' },
  { code: 'H', name: 'MEP – Elevator & Escalators' },
  { code: 'D', name: 'MEP – Fire Fighting System' },
  { code: 'F', name: 'MEP – Plumbing System' },
  { code: 'G', name: 'MEP – HVAC System' },
  { code: 'E', name: 'MEP – Building Management System (BMS)' },
];

export const EQUIPMENT_GROUP_META: Array<{
  group: 'ELEC_1' | 'ELEC_2' | 'FIRE' | 'PLUMB_1' | 'PLUMB_2' | 'HVAC' | 'BMS';
  label: string;
  shortLabel: string;
  headerColLabel: 'Equipment' | 'System';
}> = [
  {
    group: 'ELEC_1',
    label: 'Electrical Equipment — Page 1 (Ref Slide 18)',
    shortLabel: 'Electrical (Page 1)',
    headerColLabel: 'Equipment',
  },
  {
    group: 'ELEC_2',
    label: 'Electrical & Elevators — Page 2 (Ref Slide 19)',
    shortLabel: 'Electrical & Elevators (Page 2)',
    headerColLabel: 'Equipment',
  },
  {
    group: 'FIRE',
    label: 'Fire Fighting System Summary (Ref Slide 21)',
    shortLabel: 'Fire Fighting System',
    headerColLabel: 'System',
  },
  {
    group: 'PLUMB_1',
    label: 'Plumbing System Summary — Part 1 (Ref Slide 22)',
    shortLabel: 'Plumbing (Part 1)',
    headerColLabel: 'System',
  },
  {
    group: 'PLUMB_2',
    label: 'Plumbing System Summary — Part 2 (Ref Slide 23)',
    shortLabel: 'Plumbing (Part 2)',
    headerColLabel: 'System',
  },
  {
    group: 'HVAC',
    label: 'HVAC System Summary (Ref Slide 25)',
    shortLabel: 'HVAC System',
    headerColLabel: 'System',
  },
  {
    group: 'BMS',
    label: 'BMS System Summary (Ref Slide 26)',
    shortLabel: 'BMS System',
    headerColLabel: 'System',
  },
];

export const ExecutiveSummaryManager: React.FC<ExecutiveSummaryManagerProps> = ({
  riskObservations,
  onUpdateRiskObservations,
  equipmentSummaries,
  onUpdateEquipmentSummaries,
}) => {
  const rows: RiskObservation[] = resolveExecutiveRiskObservations(riskObservations);
  const equipRows: EquipmentSummaryRow[] = resolveExecutiveEquipmentRows(equipmentSummaries);

  const [selectedTab, setSelectedTab] = useState<string>('ALL');
  const [newCategoryCode, setNewCategoryCode] = useState<string>('D');
  const [newCategoryName, setNewCategoryName] = useState<string>('MEP – Fire Fighting System');

  const [selectedEquipGroup, setSelectedEquipGroup] = useState<string>('ALL');

  // Distinct categories currently in rows
  const activeCategories = Array.from(
    new Set(rows.map((r) => (r.section || 'ARCHITECTURE').trim()))
  );

  const visibleRows = rows
    .map((r, globalIdx) => ({ row: r, globalIdx }))
    .filter(({ row }) =>
      selectedTab === 'ALL'
        ? true
        : (row.section || 'ARCHITECTURE').trim().toUpperCase() === selectedTab.toUpperCase()
    );

  const visibleEquipRows = equipRows
    .map((r, globalIdx) => ({ row: r, globalIdx }))
    .filter(({ row }) =>
      selectedEquipGroup === 'ALL'
        ? true
        : (row.group || 'ELEC_1').toUpperCase() === selectedEquipGroup.toUpperCase()
    );

  const handleUpdateField = (
    globalIdx: number,
    updates: Partial<RiskObservation>
  ) => {
    const next = [...rows];
    next[globalIdx] = { ...next[globalIdx], ...updates };
    onUpdateRiskObservations(next);
  };

  const handleSelectPresetRisk = (
    globalIdx: number,
    riskVal: 'High' | 'Medium' | 'Low' | 'For Information'
  ) => {
    const hex = RISK_COLOR_MAP[riskVal] || '#16A34A';
    handleUpdateField(globalIdx, {
      risk: riskVal,
      riskRating: riskVal,
      riskColor: hex,
    });
  };

  const handleAddRow = (targetCategory?: string, targetCode?: string) => {
    const cat =
      targetCategory ||
      (selectedTab !== 'ALL' ? selectedTab : activeCategories[0] || 'ARCHITECTURE');
    const presetMatch = PRESET_CATEGORIES.find(
      (c) => c.name.toUpperCase() === cat.toUpperCase()
    );
    const code =
      targetCode ||
      presetMatch?.code ||
      rows.find((r) => (r.section || '').toUpperCase() === cat.toUpperCase())?.sectionCode ||
      (cat.toUpperCase().includes('ARCH') ? 'B' : 'C');

    const catRows = rows.filter(
      (r) => (r.section || 'ARCHITECTURE').trim().toUpperCase() === cat.toUpperCase()
    );
    const nextSlNo = catRows.length + 1;

    const newRow: RiskObservation = {
      id: `ro-${Date.now()}`,
      slNo: nextSlNo,
      sectionCode: code,
      section: cat,
      discipline: cat.toUpperCase().includes('ARCH') ? 'Architecture' : 'Electrical',
      description: '',
      wayForward: '',
      risk: 'Low',
      riskColor: '#16A34A',
    };

    onUpdateRiskObservations([...rows, newRow]);
  };

  const handleDeleteRow = (globalIdx: number) => {
    const next = rows.filter((_, idx) => idx !== globalIdx);
    onUpdateRiskObservations(next);
  };

  const handleAddCategorySection = () => {
    const trimmedName = newCategoryName.trim();
    const trimmedCode = (newCategoryCode.trim() || 'D').toUpperCase();
    if (!trimmedName) return;
    handleAddRow(trimmedName, trimmedCode);
    setSelectedTab(trimmedName);
  };

  // Equipment / System Summary Row Handlers
  const handleUpdateEquipField = (
    globalIdx: number,
    updates: Partial<EquipmentSummaryRow>
  ) => {
    if (!onUpdateEquipmentSummaries) return;
    const next = [...equipRows];
    next[globalIdx] = { ...next[globalIdx], ...updates };
    onUpdateEquipmentSummaries(next);
  };

  const handleAddEquipRow = (targetGroup?: string) => {
    if (!onUpdateEquipmentSummaries) return;
    const grp = (
      targetGroup ||
      (selectedEquipGroup !== 'ALL' ? selectedEquipGroup : 'ELEC_1')
    ).toUpperCase() as EquipmentSummaryRow['group'];
    const meta = EQUIPMENT_GROUP_META.find((m) => m.group === grp);
    const newEquipRow: EquipmentSummaryRow = {
      id: `eq-${Date.now()}`,
      slNo: equipRows.length + 1,
      discipline: grp === 'FIRE' ? 'Fire & Life Safety' : grp === 'HVAC' ? 'HVAC' : grp === 'BMS' ? 'BMS & ELV' : grp?.startsWith('PLUMB') ? 'PHE & Plumbing' : 'Electrical',
      group: grp || 'ELEC_1',
      headerColLabel: meta?.headerColLabel || 'Equipment',
      equipment: '',
      details: '',
      warranty: 'NA',
      statutoryApproval: 'NA',
      maintenanceRecord: true,
      visualInspection: true,
      remarks: '',
    };
    onUpdateEquipmentSummaries([...equipRows, newEquipRow]);
  };

  const handleDeleteEquipRow = (globalIdx: number) => {
    if (!onUpdateEquipmentSummaries) return;
    const next = equipRows.filter((_, idx) => idx !== globalIdx);
    onUpdateEquipmentSummaries(next);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner & Risk Color Matrix Legend */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          className="px-5 py-3.5 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b-4 border-[#C8962E]"
          style={{ backgroundColor: '#43637d' }}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#C8962E] text-slate-950 font-black text-xs px-2 py-0.5 rounded">
                02
              </span>
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-white">
                Executive Summary — Key Observations Summary Table
              </h3>
            </div>
            <p className="text-[11px] text-amber-200/90 mt-0.5">
              Edit Sl. No., Section Category (B — ARCHITECTURE, C — MEP SERVICES, etc.), Description, Way Forward, and Risk Color (Preset or Manual Fill).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddRow()}
              className="px-3.5 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Observation Row</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateRiskObservations(defaultRiskObservations)}
              title="Reset to default reference Executive Summary observations"
              className="px-2.5 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-lg flex items-center gap-1 transition-all cursor-pointer border border-white/20"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {/* Standard Risk Color Reference Bar + Category Filter Pills */}
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* 4 Risk Colors Reference */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase text-slate-700 mr-1">
              Risk Color Standards:
            </span>
            {PRESET_RISKS.map((pr) => (
              <div
                key={pr.value}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-300 bg-white shadow-2xs text-[11px] font-bold text-slate-800"
              >
                <span
                  className="w-3.5 h-3.5 rounded-xs border border-black/15 inline-block"
                  style={{ backgroundColor: pr.hex }}
                />
                <span>{pr.label}</span>
                <code className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1 rounded">
                  {pr.hex}
                </code>
              </div>
            ))}
          </div>

          {/* Add New Section / Category Quick Control */}
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#43637d]" />
            <input
              type="text"
              value={newCategoryCode}
              onChange={(e) => setNewCategoryCode(e.target.value)}
              placeholder="Code (e.g. D)"
              className="w-11 text-xs p-1.5 rounded border border-slate-300 font-extrabold text-center text-slate-900 bg-white"
              title="Section Code Letter (A, B, C, D...)"
            />
            <select
              value={newCategoryName}
              onChange={(e) => {
                const val = e.target.value;
                setNewCategoryName(val);
                const found = PRESET_CATEGORIES.find((c) => c.name === val);
                if (found) setNewCategoryCode(found.code);
              }}
              className="text-xs p-1.5 rounded border border-slate-300 font-bold text-slate-800 bg-white"
            >
              {PRESET_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddCategorySection}
              className="px-2.5 py-1.5 bg-[#43637d] hover:bg-[#355066] text-white font-bold text-xs rounded flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Section</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-4 py-2.5 bg-white flex flex-wrap items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setSelectedTab('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-all cursor-pointer ${
              selectedTab === 'ALL'
                ? 'bg-[#43637d] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Sections ({rows.length} Rows)
          </button>
          {activeCategories.map((cat) => {
            const count = rows.filter(
              (r) => (r.section || 'ARCHITECTURE').trim().toUpperCase() === cat.toUpperCase()
            ).length;
            const code =
              rows.find(
                (r) => (r.section || 'ARCHITECTURE').trim().toUpperCase() === cat.toUpperCase()
              )?.sectionCode || (cat.toUpperCase().includes('ARCH') ? 'B' : 'C');
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedTab(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-all cursor-pointer ${
                  selectedTab === cat
                    ? 'bg-[#43637d] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {code} — {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Editable Spreadsheet Table matching Slide 14 Output */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className="text-white text-xs font-extrabold uppercase tracking-wider"
                style={{ backgroundColor: '#43637d' }}
              >
                <th className="py-2.5 px-2 w-14 text-center border border-slate-300">
                  Sl. No.
                </th>
                <th className="py-2.5 px-2.5 w-44 border border-slate-300">
                  Code &amp; Section
                </th>
                <th className="py-2.5 px-3 border border-slate-300">
                  Description (Observation / Finding)
                </th>
                <th className="py-2.5 px-3 border border-slate-300">
                  Way Forward (Action Plan)
                </th>
                <th className="py-2.5 px-3 w-64 text-center border border-slate-300">
                  Risk Level &amp; Manual Color Fill
                </th>
                <th className="py-2.5 px-2 w-12 text-center border border-slate-300">
                  Del
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic text-xs">
                    No risk observations recorded yet. Click &quot;Add Observation Row&quot; above to create findings, or &quot;Reset Defaults&quot; to load reference sample data.
                  </td>
                </tr>
              ) : (
                visibleRows.map(({ row, globalIdx }, vIdx) => {
                  const resolvedHex = resolveRiskFillColor(row);
                  const currentRisk =
                    row.risk === 'High' ||
                    row.risk === 'Medium' ||
                    row.risk === 'Low' ||
                    row.risk === 'For Information'
                      ? row.risk
                      : 'Low';

                  return (
                    <tr key={row.id || globalIdx} className="hover:bg-slate-50/80 bg-white">
                    {/* Sl. No. */}
                    <td className="p-2 border border-slate-300 align-top text-center">
                      <input
                        type="number"
                        value={row.slNo ?? vIdx + 1}
                        onChange={(e) =>
                          handleUpdateField(globalIdx, {
                            slNo: parseInt(e.target.value, 10) || 1,
                          })
                        }
                        className="w-11 p-1.5 text-center font-extrabold text-slate-900 border border-slate-300 rounded bg-white focus:border-[#43637d] focus:outline-none"
                      />
                    </td>

                    {/* Section Code + Category */}
                    <td className="p-2 border border-slate-300 align-top space-y-1.5">
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={row.sectionCode || (row.section?.toUpperCase().includes('ARCH') ? 'B' : 'C')}
                          onChange={(e) =>
                            handleUpdateField(globalIdx, {
                              sectionCode: e.target.value.toUpperCase(),
                            })
                          }
                          title="Section Letter Code (e.g. B, C, D)"
                          className="w-9 p-1 text-center font-black text-slate-900 border border-slate-300 rounded bg-slate-50"
                        />
                        <input
                          type="text"
                          value={row.section || 'ARCHITECTURE'}
                          onChange={(e) =>
                            handleUpdateField(globalIdx, {
                              section: e.target.value,
                            })
                          }
                          placeholder="ARCHITECTURE"
                          className="flex-1 min-w-0 p-1 font-bold text-[11px] text-slate-900 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    </td>

                    {/* Description */}
                    <td className="p-2 border border-slate-300 align-top">
                      <textarea
                        rows={2}
                        value={row.description || row.observation || ''}
                        onChange={(e) =>
                          handleUpdateField(globalIdx, {
                            description: e.target.value,
                            observation: e.target.value,
                          })
                        }
                        placeholder="Enter observation / defect description..."
                        className="w-full p-2 text-xs text-slate-900 border border-slate-300 rounded bg-white leading-snug focus:border-[#43637d] focus:outline-none resize-y"
                      />
                    </td>

                    {/* Way Forward */}
                    <td className="p-2 border border-slate-300 align-top">
                      <textarea
                        rows={2}
                        value={row.wayForward || row.recommendation || ''}
                        onChange={(e) =>
                          handleUpdateField(globalIdx, {
                            wayForward: e.target.value,
                            recommendation: e.target.value,
                          })
                        }
                        placeholder="Enter way forward / remedial action..."
                        className="w-full p-2 text-xs text-slate-900 border border-slate-300 rounded bg-white leading-snug focus:border-[#43637d] focus:outline-none resize-y"
                      />
                    </td>

                    {/* Risk Level Selector + 4 Quick Swatches + Manual Color Picker */}
                    <td className="p-2 border border-slate-300 align-top">
                      <div className="flex flex-col gap-1.5">
                        {/* Top Row: Risk Preset Dropdown + Live Solid Preview Cell */}
                        <div className="flex items-center gap-1.5">
                          <select
                            value={currentRisk}
                            onChange={(e) =>
                              handleSelectPresetRisk(
                                globalIdx,
                                e.target.value as 'High' | 'Medium' | 'Low' | 'For Information'
                              )
                            }
                            className="flex-1 p-1.5 text-[11px] font-extrabold text-slate-900 border border-slate-300 rounded bg-white focus:border-[#43637d] focus:outline-none"
                          >
                            <option value="High">🔴 High Risk (#DC2626)</option>
                            <option value="Medium">🟡 Medium Risk (#D97706)</option>
                            <option value="Low">🟢 Low Risk (#16A34A)</option>
                            <option value="For Information">🔵 For Information (#2563EB)</option>
                          </select>

                          {/* Live Output Cell Preview */}
                          <div
                            className="w-10 h-7 rounded border border-slate-400 shadow-inner flex-none"
                            style={{ backgroundColor: resolvedHex }}
                            title={`Active Cell Color: ${resolvedHex}`}
                          />
                        </div>

                        {/* Bottom Row: 4 Quick Color Swatches + Manual Color Picker Input */}
                        <div className="flex items-center justify-between gap-1 bg-slate-50 px-2 py-1 rounded border border-slate-200">
                          <div className="flex items-center gap-1">
                            {PRESET_RISKS.map((pr) => (
                              <button
                                key={pr.hex}
                                type="button"
                                onClick={() => handleSelectPresetRisk(globalIdx, pr.value)}
                                title={`Set ${pr.label} (${pr.hex})`}
                                className={`w-4 h-4 rounded-xs border transition-transform cursor-pointer ${
                                  resolvedHex.toUpperCase() === pr.hex
                                    ? 'border-slate-950 scale-110 ring-1 ring-slate-900'
                                    : 'border-black/20 hover:scale-105'
                                }`}
                                style={{ backgroundColor: pr.hex }}
                              />
                            ))}
                          </div>

                          <div className="flex items-center gap-1">
                            <Palette className="w-3 h-3 text-slate-500" />
                            <input
                              type="color"
                              value={
                                /^#[0-9A-Fa-f]{6}$/.test(resolvedHex) ? resolvedHex : '#16A34A'
                              }
                              onChange={(e) =>
                                handleUpdateField(globalIdx, {
                                  riskColor: e.target.value.toUpperCase(),
                                })
                              }
                              title="Pick manual custom color for this Risk cell"
                              className="w-5 h-5 p-0 border-0 rounded cursor-pointer bg-transparent"
                            />
                            <input
                              type="text"
                              value={resolvedHex}
                              onChange={(e) =>
                                handleUpdateField(globalIdx, {
                                  riskColor: e.target.value,
                                })
                              }
                              placeholder="#16A34A"
                              className="w-16 text-[10px] font-mono font-bold text-slate-800 px-1 py-0.5 border border-slate-300 rounded bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Delete Row */}
                    <td className="p-2 border border-slate-300 align-middle text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(globalIdx)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Delete Observation Row"
                      >
                        <Trash2 className="w-4 h-4" />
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

      {/* Equipment & System Summary Tables Manager (Ref Slides 18, 19, 21, 22, 23, 25, 26) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          className="px-5 py-3.5 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b-4 border-[#C8962E]"
          style={{ backgroundColor: '#43637d' }}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#C8962E] text-slate-950 font-black text-xs px-2 py-0.5 rounded flex items-center gap-1">
                <Wrench className="w-3 h-3" />
                02-EQ
              </span>
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-white">
                Executive Summary — Equipment &amp; System Summary Tables (Warranty / Statutory / Maintenance / Visual / Remark)
              </h3>
            </div>
            <p className="text-[11px] text-amber-200/90 mt-0.5">
              Add, edit, or delete Equipment &amp; System Summary rows across Electrical (Pages 1 &amp; 2), Fire Fighting, Plumbing (Parts 1 &amp; 2), HVAC, and BMS.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddEquipRow()}
              className="px-3.5 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Equipment / System Row</span>
            </button>
            {onUpdateEquipmentSummaries && (
              <button
                type="button"
                onClick={() => onUpdateEquipmentSummaries(defaultEquipmentSummaries)}
                title="Reset all 45 Equipment & System Summary rows to Reference Report defaults"
                className="px-2.5 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-lg flex items-center gap-1 transition-all cursor-pointer border border-white/20"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs for the 7 Equipment / System Summary Tables */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedEquipGroup('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-all cursor-pointer ${
              selectedEquipGroup === 'ALL'
                ? 'bg-[#43637d] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Equipment &amp; Systems ({equipRows.length} Rows)
          </button>
          {EQUIPMENT_GROUP_META.map((meta) => {
            const count = equipRows.filter(
              (r) => (r.group || 'ELEC_1').toUpperCase() === meta.group
            ).length;
            return (
              <button
                key={meta.group}
                type="button"
                onClick={() => setSelectedEquipGroup(meta.group)}
                className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-all cursor-pointer ${
                  selectedEquipGroup === meta.group
                    ? 'bg-[#43637d] text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {meta.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Editable Equipment & System Summary Spreadsheet */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className="text-white text-xs font-extrabold uppercase tracking-wider"
                style={{ backgroundColor: '#43637d' }}
              >
                <th className="py-2.5 px-2.5 w-44 border border-slate-300">
                  Slide Group &amp; Equipment/System
                </th>
                <th className="py-2.5 px-2.5 w-52 border border-slate-300">
                  Details
                </th>
                <th className="py-2.5 px-2 w-24 text-center border border-slate-300">
                  Warranty
                </th>
                <th className="py-2.5 px-2 w-24 text-center border border-slate-300">
                  Statutory Approval
                </th>
                <th className="py-2.5 px-2 w-24 text-center border border-slate-300">
                  Maint. Record
                </th>
                <th className="py-2.5 px-2 w-24 text-center border border-slate-300">
                  Visual Insp.
                </th>
                <th className="py-2.5 px-3 border border-slate-300">
                  Remark (Bullet Points per Line)
                </th>
                <th className="py-2.5 px-2 w-12 text-center border border-slate-300">
                  Del
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {visibleEquipRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 italic text-xs">
                    No equipment summary rows recorded yet. Click &quot;Add Equipment Row&quot; above to create inventory items, or &quot;Reset Defaults&quot; to load reference sample data.
                  </td>
                </tr>
              ) : (
                visibleEquipRows.map(({ row, globalIdx }) => {
                  const parseStatusVal = (val?: boolean | string): string =>
                    val === true || val === 'true'
                      ? 'true'
                      : val === false || val === 'false'
                      ? 'false'
                      : 'NA';

                  const encodeStatusVal = (str: string): boolean | 'NA' =>
                    str === 'true' ? true : str === 'false' ? false : 'NA';

                  return (
                    <tr key={row.id || globalIdx} className="hover:bg-slate-50/80 bg-white">
                    {/* Group + Equipment / System Name */}
                    <td className="p-2 border border-slate-300 align-top space-y-1.5">
                      <select
                        value={(row.group || 'ELEC_1').toUpperCase()}
                        onChange={(e) => {
                          const newGrp = e.target.value as EquipmentSummaryRow['group'];
                          const meta = EQUIPMENT_GROUP_META.find((m) => m.group === newGrp);
                          handleUpdateEquipField(globalIdx, {
                            group: newGrp,
                            headerColLabel: meta?.headerColLabel || 'Equipment',
                          });
                        }}
                        className="w-full p-1 text-[10.5px] font-extrabold text-[#43637d] border border-slate-300 rounded bg-slate-50"
                      >
                        {EQUIPMENT_GROUP_META.map((m) => (
                          <option key={m.group} value={m.group}>
                            {m.shortLabel}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={row.equipment || ''}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            equipment: e.target.value,
                          })
                        }
                        placeholder="Equipment / System Name"
                        className="w-full p-1.5 font-extrabold text-xs text-slate-900 border border-slate-300 rounded bg-white"
                      />
                    </td>

                    {/* Details */}
                    <td className="p-2 border border-slate-300 align-top">
                      <textarea
                        rows={2}
                        value={row.details || ''}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            details: e.target.value,
                          })
                        }
                        placeholder="Enter capacity / make / qty details..."
                        className="w-full p-2 text-xs text-slate-900 border border-slate-300 rounded bg-white leading-snug resize-y"
                      />
                    </td>

                    {/* Warranty */}
                    <td className="p-2 border border-slate-300 align-top text-center">
                      <select
                        value={parseStatusVal(row.warranty)}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            warranty: encodeStatusVal(e.target.value),
                          })
                        }
                        className="w-full p-1.5 text-xs font-extrabold text-center border border-slate-300 rounded bg-white text-slate-900"
                      >
                        <option value="true">Yes</option>
                        <option value="false">✕ No</option>
                        <option value="NA">NA</option>
                      </select>
                    </td>

                    {/* Statutory Approval */}
                    <td className="p-2 border border-slate-300 align-top text-center">
                      <select
                        value={parseStatusVal(row.statutoryApproval)}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            statutoryApproval: encodeStatusVal(e.target.value),
                          })
                        }
                        className="w-full p-1.5 text-xs font-extrabold text-center border border-slate-300 rounded bg-white text-slate-900"
                      >
                        <option value="true">Yes</option>
                        <option value="false">✕ No</option>
                        <option value="NA">NA</option>
                      </select>
                    </td>

                    {/* Maintenance Record */}
                    <td className="p-2 border border-slate-300 align-top text-center">
                      <select
                        value={parseStatusVal(row.maintenanceRecord)}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            maintenanceRecord: encodeStatusVal(e.target.value),
                          })
                        }
                        className="w-full p-1.5 text-xs font-extrabold text-center border border-slate-300 rounded bg-white text-slate-900"
                      >
                        <option value="true">Yes</option>
                        <option value="false">✕ No</option>
                        <option value="NA">NA</option>
                      </select>
                    </td>

                    {/* Visual Inspection */}
                    <td className="p-2 border border-slate-300 align-top text-center">
                      <select
                        value={parseStatusVal(row.visualInspection)}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            visualInspection: encodeStatusVal(e.target.value),
                          })
                        }
                        className="w-full p-1.5 text-xs font-extrabold text-center border border-slate-300 rounded bg-white text-slate-900"
                      >
                        <option value="true">Yes</option>
                        <option value="false">✕ No</option>
                        <option value="NA">NA</option>
                      </select>
                    </td>

                    {/* Remark */}
                    <td className="p-2 border border-slate-300 align-top">
                      <textarea
                        rows={2}
                        value={row.remarks || ''}
                        onChange={(e) =>
                          handleUpdateEquipField(globalIdx, {
                            remarks: e.target.value,
                          })
                        }
                        placeholder="Enter remarks (one bullet point per line)..."
                        className="w-full p-2 text-xs text-slate-900 border border-slate-300 rounded bg-white leading-snug resize-y"
                      />
                    </td>

                    {/* Delete Row */}
                    <td className="p-2 border border-slate-300 align-middle text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteEquipRow(globalIdx)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        title="Delete Equipment/System Row"
                      >
                        <Trash2 className="w-4 h-4" />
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
  );
};
