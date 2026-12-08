import React, { useState } from 'react';
import { FullTDDReport } from '@/lib/types';
import { CheckSquare, Square, Building2, MapPin, ShieldAlert, Cpu, DollarSign, Layers } from 'lucide-react';

interface ProjectFormWizardProps {
  report: FullTDDReport;
  onUpdateReport: (updated: FullTDDReport) => void;
}

export const ProjectFormWizard: React.FC<ProjectFormWizardProps> = ({
  report,
  onUpdateReport,
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'sections' | 'connectivity' | 'risks' | 'costs'>('info');

  const availableSections = [
    { id: '01_brief_scope', name: '01 — Project Brief & Physical Description', group: 'Section 01' },
    { id: '01_connectivity', name: '01 — Site Connectivity (Road & Metro Network)', group: 'Section 01' },
    { id: '01_timeline', name: '01 — Historical Google Satellite Imagery Timeline', group: 'Section 01' },
    { id: '02_exec_summary', name: '02 — Executive Summary (Critical Risk Matrix & Statutory Audit)', group: 'Section 02' },
    { id: '03_architecture', name: '03 — Architectural Defect Register & Civil Audit', group: 'Section 03' },
    { id: '03_accessibility', name: '03 — Universal Accessibility Checklist (NBC/IS Standards)', group: 'Section 03' },
    { id: '04_mep_electrical', name: '04 — MEP: Electrical, Transformers & Power Quality Analysis', group: 'Section 04' },
    { id: '04_mep_hvac', name: '04 — MEP: HVAC Chiller Plant & AHU Health Schedule', group: 'Section 04' },
    { id: '04_mep_fire', name: '04 — MEP: Fire Fighting & Smoke Extraction Systems', group: 'Section 04' },
    { id: '04_mep_lifts', name: '04 — MEP: Elevators & Escalators Safety Review', group: 'Section 04' },
    { id: '04_amc_records', name: '04 — MEP: Annual Maintenance Contracts (AMC) Compliance', group: 'Section 04' },
    { id: '04_building_compliance', name: '04 — Building Compliance: Pre & Post-Construction Statutory Approvals Matrix', group: 'Section 04' },
    { id: '05_cost_assessment', name: '05 — Cost Assessment (Immediate & Long-Term CAPEX)', group: 'Section 05' },
    { id: '06_abbreviations', name: '06 — Abbreviations & Technical Glossary', group: 'Section 06' },
  ];

  const toggleSection = (secId: string) => {
    const current = report.metadata.selectedSections || [];
    const updated = current.includes(secId)
      ? current.filter((s) => s !== secId)
      : [...current, secId];

    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        selectedSections: updated,
      },
    });
  };

  const handleMetadataChange = (field: string, val: any) => {
    onUpdateReport({
      ...report,
      metadata: {
        ...report.metadata,
        [field]: val,
      },
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
      {/* Tab Navigation */}
      <div className="bg-[#1B2A4A] text-white px-6 py-3 flex items-center justify-between border-b-2 border-[#C8962E]">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'info' ? 'bg-[#C8962E] text-slate-950 shadow' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>1. Project Setup</span>
          </button>
          <button
            onClick={() => setActiveTab('sections')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'sections' ? 'bg-[#C8962E] text-slate-950 shadow' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2. Choose Sections</span>
          </button>
          <button
            onClick={() => setActiveTab('connectivity')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'connectivity' ? 'bg-[#C8962E] text-slate-950 shadow' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>3. Maps & Connectivity</span>
          </button>
          <button
            onClick={() => setActiveTab('risks')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'risks' ? 'bg-[#C8962E] text-slate-950 shadow' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>4. Risk Matrix</span>
          </button>
          <button
            onClick={() => setActiveTab('costs')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'costs' ? 'bg-[#C8962E] text-slate-950 shadow' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>5. Cost Assessment</span>
          </button>
        </div>
        <span className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider">
          Auto-Saved
        </span>
      </div>

      <div className="p-6">
        {/* TAB 1: Project Setup */}
        {activeTab === 'info' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-sm font-bold uppercase text-[#1B2A4A] pb-2 border-b border-slate-200">
              Project Metadata & Branding
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Project Name</label>
                <input
                  type="text"
                  value={report.metadata.projectName}
                  onChange={(e) => handleMetadataChange('projectName', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Property Type</label>
                <input
                  type="text"
                  value={report.metadata.propertyType}
                  onChange={(e) => handleMetadataChange('propertyType', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={report.metadata.address}
                  onChange={(e) => handleMetadataChange('address', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">City, State</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={report.metadata.city}
                    onChange={(e) => handleMetadataChange('city', e.target.value)}
                    placeholder="City"
                    className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                  />
                  <input
                    type="text"
                    value={report.metadata.state}
                    onChange={(e) => handleMetadataChange('state', e.target.value)}
                    placeholder="State"
                    className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Client / Appointed By</label>
                <input
                  type="text"
                  value={report.metadata.clientName}
                  onChange={(e) => handleMetadataChange('clientName', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Due Diligence Agency</label>
                <input
                  type="text"
                  value={report.metadata.consultantName}
                  onChange={(e) => handleMetadataChange('consultantName', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Inspection Period</label>
                <input
                  type="text"
                  value={report.metadata.inspectionDateRange}
                  onChange={(e) => handleMetadataChange('inspectionDateRange', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Report Date</label>
                <input
                  type="text"
                  value={report.metadata.reportDate}
                  onChange={(e) => handleMetadataChange('reportDate', e.target.value)}
                  className="w-full text-xs p-2.5 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Section Selector */}
        {activeTab === 'sections' && (
          <div className="space-y-4 max-w-4xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold uppercase text-[#1B2A4A]">
                Select Included Report Modules
              </h3>
              <span className="text-xs text-slate-500">
                Unchecked sections are excluded and the Table of Contents dynamically updates.
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {availableSections.map((sec) => {
                const isSelected = report.metadata.selectedSections?.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className={`p-3.5 rounded-lg border text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-amber-50/60 border-[#C8962E] shadow-sm'
                        : 'bg-slate-50 border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-[#C8962E]" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400" />
                      )}
                      <div>
                        <span className={`text-xs font-bold ${isSelected ? 'text-[#1B2A4A]' : 'text-slate-600'}`}>
                          {sec.name}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                      {sec.group}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Connectivity */}
        {activeTab === 'connectivity' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-sm font-bold uppercase text-[#1B2A4A] pb-2 border-b border-slate-200">
              Road & Metro Connectivity Points
            </h3>
            {(report.connectivityPoints || []).map((pt, idx) => (
              <div key={pt.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B2A4A]">Transit Link #{idx + 1} ({pt.type.toUpperCase()})</span>
                  <span className="text-xs font-extrabold text-red-600">{pt.distanceKm}</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Station / Highway Name</label>
                    <input
                      type="text"
                      value={pt.name}
                      onChange={(e) => {
                        const updated = [...(report.connectivityPoints || [])];
                        updated[idx].name = e.target.value;
                        onUpdateReport({ ...report, connectivityPoints: updated });
                      }}
                      className="w-full text-xs p-2 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Distance</label>
                    <input
                      type="text"
                      value={pt.distanceKm}
                      onChange={(e) => {
                        const updated = [...(report.connectivityPoints || [])];
                        updated[idx].distanceKm = e.target.value;
                        onUpdateReport({ ...report, connectivityPoints: updated });
                      }}
                      className="w-full text-xs p-2 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Travel Time</label>
                    <input
                      type="text"
                      value={pt.travelTime || ''}
                      onChange={(e) => {
                        const updated = [...(report.connectivityPoints || [])];
                        updated[idx].travelTime = e.target.value;
                        onUpdateReport({ ...report, connectivityPoints: updated });
                      }}
                      className="w-full text-xs p-2 rounded border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: Risks */}
        {activeTab === 'risks' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-sm font-bold uppercase text-[#1B2A4A] pb-2 border-b border-slate-200">
              Executive Summary Risk Observations
            </h3>
            <div className="space-y-2">
              {(report.riskObservations || report.observations || []).map((r: any) => (
                <div key={r.id} className="p-3 bg-slate-50 rounded border border-slate-200 text-xs flex items-center justify-between">
                  <div className="flex-1 mr-4">
                    <span className="font-bold text-[#1B2A4A] block">{r.section || r.discipline} — Item #{r.slNo}</span>
                    <p className="text-slate-600 truncate">{r.description || r.observationText}</p>
                  </div>
                  <span className={`font-bold px-2.5 py-0.5 rounded text-[11px] ${(r.risk || r.criticality) === 'High' ? 'bg-red-100 text-red-700' : (r.risk || r.criticality) === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {r.risk || r.criticality || 'Medium'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Costs */}
        {activeTab === 'costs' && (
          <div className="space-y-4 max-w-4xl">
            <h3 className="text-sm font-bold uppercase text-[#1B2A4A] pb-2 border-b border-slate-200">
              CAPEX Cost Estimates
            </h3>
            <div className="space-y-2">
              {(report.costAssessments || []).map((c) => (
                <div key={c.id} className="p-3 bg-slate-50 rounded border border-slate-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#1B2A4A]">{c.discipline} ({c.category})</span>
                    <p className="text-slate-600">{c.description}</p>
                  </div>
                  <span className="font-black text-[#1B2A4A] text-sm">
                    ₹ {(c.estimatedCostINR || c.totalEstimatedCostINR || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
