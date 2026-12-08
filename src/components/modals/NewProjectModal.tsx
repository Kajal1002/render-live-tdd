'use client';

import React, { useState } from 'react';
import { FullTDDReport } from '@/lib/types';
import { createEmptyReport } from '@/lib/empty-report';
import {
  Building2,
  FolderPlus,
  X,
  FileSpreadsheet,
  Upload,
  Edit3,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (newReport: FullTDDReport, targetView: 'wizard' | 'autofill') => void;
  onLoadDemoProject?: () => void;
}

const PROPERTY_TYPES = [
  'Commercial Office Tower',
  'Shopping Mall & Retail Center',
  'Residential Complex / High-Rise',
  'Industrial Park & Warehousing',
  'Hospital & Healthcare Facility',
  'Hotel & Hospitality Asset',
  'Mixed-Use Commercial & Retail',
  'Data Center / IT Park',
  'Educational Campus / School',
  'Other / Custom Property',
];

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject,
  onLoadDemoProject,
}) => {
  const [projectName, setProjectName] = useState('');
  const [propertyType, setPropertyType] = useState('Commercial Office Tower');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [clientName, setClientName] = useState('');
  const [startingMode, setStartingMode] = useState<'autofill' | 'wizard'>('autofill');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = projectName.trim() || 'Untitled TDD Project';
    const report = createEmptyReport(finalName, propertyType);

    if (city.trim()) {
      report.metadata.city = city.trim();
      report.identity.city = city.trim();
    }
    if (state.trim()) {
      report.metadata.state = state.trim();
      report.identity.state = state.trim();
    }
    if (clientName.trim()) {
      report.metadata.clientName = clientName.trim();
      report.assignment.clientName = clientName.trim();
    }

    onCreateProject(report, startingMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#0F172A] border border-slate-700/80 rounded-2xl shadow-2xl max-w-xl w-full text-slate-100 overflow-hidden flex flex-col font-sans">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 to-[#111C33]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Create New Project</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Clean &amp; Empty
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Zero pre-filled or hardcoded write-ups. Ready for fresh document intake or manual inputs.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleCreate} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Project / Property Name <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Imperia Cyber Tower, One Horizon Center, DLF Tech Park"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/20 transition-all font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Property Category
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-[#C8962E] transition-all cursor-pointer"
              >
                {PROPERTY_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Client / Fund Name
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Blackstone, Kotak Realty, Lender"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-[#C8962E] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru, Mumbai, Gurgaon"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-[#C8962E] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                State / Region
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Karnataka, Maharashtra, Haryana"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-[#C8962E] transition-all"
              />
            </div>
          </div>

          {/* Starting Flow Selection */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Where would you like to start?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  startingMode === 'autofill'
                    ? 'bg-amber-400/10 border-amber-400 text-white shadow-xs'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="startMode"
                  checked={startingMode === 'autofill'}
                  onChange={() => setStartingMode('autofill')}
                  className="sr-only"
                />
                <Upload className={`w-4 h-4 mt-0.5 flex-none ${startingMode === 'autofill' ? 'text-amber-400' : 'text-slate-500'}`} />
                <div>
                  <span className="font-bold text-xs text-white block">Document Intake</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5 leading-snug">
                    Upload dossier/PDF to extract data directly.
                  </span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  startingMode === 'wizard'
                    ? 'bg-amber-400/10 border-amber-400 text-white shadow-xs'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="startMode"
                  checked={startingMode === 'wizard'}
                  onChange={() => setStartingMode('wizard')}
                  className="sr-only"
                />
                <Edit3 className={`w-4 h-4 mt-0.5 flex-none ${startingMode === 'wizard' ? 'text-amber-400' : 'text-slate-500'}`} />
                <div>
                  <span className="font-bold text-xs text-white block">Report Inputs</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5 leading-snug">
                    Enter parameters manually step-by-step.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
            {onLoadDemoProject ? (
              <button
                type="button"
                onClick={() => {
                  onLoadDemoProject();
                  onClose();
                }}
                className="text-xs text-slate-400 hover:text-amber-300 transition-colors underline cursor-pointer"
              >
                Load Shipra Mall Demo
              </button>
            ) : <span />}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Create Blank Project</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
