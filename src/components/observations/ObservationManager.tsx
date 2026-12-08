import React, { useState } from 'react';
import { UnifiedObservation, RiskLevel, RiskType, PriorityLevel } from '@/lib/types';
import { ShieldAlert, Plus, Trash2, Image as ImageIcon, CheckCircle2, AlertCircle, DollarSign, Camera } from 'lucide-react';

interface ObservationManagerProps {
  observations: UnifiedObservation[];
  onUpdateObservations: (updated: UnifiedObservation[]) => void;
}

export const ObservationManager: React.FC<ObservationManagerProps> = ({
  observations,
  onUpdateObservations,
}) => {
  const [filterDiscipline, setFilterDiscipline] = useState('All');
  const [filterRisk, setFilterRisk] = useState('All');

  const disciplines = [
    'All',
    'Architecture',
    'Structure',
    'Civil & Waterproofing',
    'Facade & Glazing',
    'Electrical',
    'HVAC',
    'Plumbing / PHE',
    'Fire & Life Safety',
    'Elevators / Escalators',
  ];

  const filteredObservations = observations.filter((o) => {
    const matchDiscipline = filterDiscipline === 'All' || o.discipline === filterDiscipline;
    const matchRisk = filterRisk === 'All' || o.risk === filterRisk;
    return matchDiscipline && matchRisk;
  });

  const handleDelete = (id: string) => {
    onUpdateObservations(observations.filter((o) => o.id !== id));
  };

  const handleAddNew = () => {
    const newObs: UnifiedObservation = {
      id: `obs-${Date.now()}`,
      slNo: observations.length + 1,
      discipline: (filterDiscipline !== 'All' ? filterDiscipline : 'Architecture') as any,
      location: 'Site Location / Area',
      inspectionDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      observationText: 'Defect or engineering finding recorded during on-site inspection.',
      condition: 'Poor',
      risk: 'Medium',
      riskType: 'Maintenance',
      complianceImpact: 'May cause operational degradation if left untreated.',
      recommendation: 'Undertake repair/rectification per engineering standards.',
      priority: 'Short Term (0 - 6 Months)',
      estimatedCostINR: 150000,
      costType: 'CAPEX',
      timeframe: 'Short Term',
      photos: ['/sample-media/site-photo-1.jpg'],
      confidence: 'High',
      inspector: 'VVA Design Studio Auditor',
    };
    onUpdateObservations([...observations, newObs]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Filter & Add Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div>
            <label className="block text-[9px] font-bold uppercase text-slate-400 mb-0.5">Discipline</label>
            <select
              value={filterDiscipline}
              onChange={(e) => setFilterDiscipline(e.target.value)}
              className="text-xs p-1.5 rounded border border-slate-300 font-semibold text-slate-800"
            >
              {disciplines.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[9px] font-bold uppercase text-slate-400 mb-0.5">Risk Level</label>
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="text-xs p-1.5 rounded border border-slate-300 font-semibold text-slate-800"
            >
              <option value="All">All Risks</option>
              <option value="High">High Risk Only</option>
              <option value="Medium">Medium Risk Only</option>
              <option value="Low">Low Risk Only</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleAddNew}
          className="px-4 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition-all flex-none"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Defect Observation</span>
        </button>
      </div>

      {/* Observations List */}
      <div className="space-y-4">
        {filteredObservations.map((obs) => (
          <div key={obs.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:border-slate-300 transition-all">
            <div className="bg-[#1B2A4A] text-white px-5 py-3 flex items-center justify-between border-b-2 border-[#C8962E]">
              <div className="flex items-center space-x-3">
                <span className="w-7 h-7 rounded bg-[#C8962E] text-slate-950 font-black text-xs flex items-center justify-center shadow">
                  #{obs.slNo}
                </span>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    {obs.discipline} — {obs.subSystem || obs.location}
                  </h4>
                  <p className="text-[11px] text-amber-200/80">
                    📍 {obs.location} • Inspected: {obs.inspectionDate} • Auditor: {obs.inspector || 'VVA Auditor'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded shadow-sm ${
                  obs.risk === 'High' ? 'bg-red-600 text-white' : obs.risk === 'Medium' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
                }`}>
                  {obs.risk} Risk ({obs.riskType})
                </span>
                <button
                  onClick={() => handleDelete(obs.id)}
                  className="p-1 text-slate-400 hover:text-red-400 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Text & Recommendation */}
              <div className="md:col-span-8 space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Finding & Condition:</span>
                  <p className="text-slate-800 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100">
                    {obs.observationText}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Way Forward / Recommended Rectification:</span>
                  <p className="text-slate-900 font-medium leading-relaxed bg-amber-50/50 p-2.5 rounded border border-amber-200">
                    {obs.recommendation}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Priority Level</span>
                    <strong className="text-slate-800">{obs.priority}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Estimated Cost (INR)</span>
                    <strong className="text-emerald-700 font-mono text-xs">₹ {obs.estimatedCostINR.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Cost Category</span>
                    <strong className="text-slate-800">{obs.costType} ({obs.timeframe})</strong>
                  </div>
                </div>
              </div>

              {/* Photo Evidence Preview */}
              <div className="md:col-span-4 flex flex-col justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2 flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5 text-[#C8962E]" />
                    <span>Real Site Photo Evidence ({obs.photos.length})</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {obs.photos.slice(0, 2).map((p, pIdx) => (
                      <div key={pIdx} className="h-24 bg-slate-200 rounded overflow-hidden border border-slate-300">
                        <img src={p} alt="Defect Photo" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-between">
                  <span>Ground-truth Verified</span>
                  <span className="font-bold text-emerald-700">Confidence: {obs.confidence}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
