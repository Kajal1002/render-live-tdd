import React, { useState } from 'react';
import { UniversalEquipmentItem } from '@/lib/types';
import { Cpu, Plus, Trash2, CheckCircle2, AlertTriangle, Wrench, ShieldCheck, FileCheck } from 'lucide-react';

interface EquipmentManagerProps {
  equipment: UniversalEquipmentItem[];
  onUpdateEquipment: (updated: UniversalEquipmentItem[]) => void;
}

export const EquipmentManager: React.FC<EquipmentManagerProps> = ({
  equipment,
  onUpdateEquipment,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isAdding, setIsAdding] = useState(false);

  const categories = ['All', 'Electrical', 'HVAC', 'Plumbing', 'Fire', 'Vertical Transportation', 'BMS / ELV'];

  const filteredEquipment = activeCategory === 'All'
    ? equipment
    : equipment.filter((e) => e.category === activeCategory);

  const handleDelete = (id: string) => {
    onUpdateEquipment(equipment.filter((e) => e.id !== id));
  };

  const handleAddNew = () => {
    const newItem: UniversalEquipmentItem = {
      id: `eq-${Date.now()}`,
      category: (activeCategory !== 'All' ? activeCategory : 'Electrical') as any,
      name: 'New Asset Item',
      tag: `EQ-${equipment.length + 1}`,
      location: 'Ground Floor Plant Room',
      make: 'OEM Manufacturer',
      model: 'Model Spec',
      serialNumber: 'SN-00000',
      yearOfInstallation: 2020,
      capacity: 'Standard Capacity',
      quantity: 1,
      operationalStatus: 'Operational',
      condition: 'Good',
      warranty: false,
      statutoryApproval: true,
      approvalValidUntil: '31-Dec-2025',
      maintenanceRecord: true,
      lastMaintenanceDate: '01-Jan-2024',
      amcContract: true,
      amcExpiry: '31-Dec-2024',
      testingDone: true,
      testDate: '01-Jan-2024',
      testResult: 'Tested functional under normal load',
      remainingUsefulLifeYears: 8,
      remarks: 'Inspected on site',
    };
    onUpdateEquipment([...equipment, newItem]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Category Tabs & Add Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-1 overflow-x-auto max-w-full no-scrollbar py-1">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeCategory === c
                  ? 'bg-[#43637d] text-white shadow'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c} {c !== 'All' ? `(${equipment.filter(e => e.category === c).length})` : `(${equipment.length})`}
            </button>
          ))}
        </div>

        <button
          onClick={handleAddNew}
          className="px-4 py-2 bg-[#C8962E] hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition-all flex-none"
        >
          <Plus className="w-4 h-4" />
          <span>Add Equipment Asset</span>
        </button>
      </div>

      {/* Equipment List Table */}
      <div className="space-y-4">
        {filteredEquipment.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
            No equipment assets registered in this category. Click &quot;Add Equipment Asset&quot; above.
          </div>
        ) : (
          filteredEquipment.map((eq) => (
            <div key={eq.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3 hover:border-slate-300 transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-xs font-mono font-black bg-[#1B2A4A] text-amber-300 px-2.5 py-1 rounded">
                    {eq.tag}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{eq.name}</h4>
                    <p className="text-xs text-slate-500">
                      {eq.location} • Make: <strong>{eq.make}</strong> • Model: {eq.model} • Installed: {eq.yearOfInstallation}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded ${
                    eq.condition === 'Good' ? 'bg-emerald-100 text-emerald-800' : eq.condition === 'Fair' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                  }`}>
                    Condition: {eq.condition}
                  </span>
                  <button
                    onClick={() => handleDelete(eq.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Grid of Key Technical & Statutory Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg text-xs border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Capacity / Rating</span>
                  <span className="font-semibold text-slate-800">{eq.capacity} (Qty: {eq.quantity})</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Statutory Approval</span>
                  <span className="font-semibold text-emerald-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{eq.statutoryApproval === true ? `Valid till ${eq.approvalValidUntil || 'Active'}` : 'Not Applicable'}</span>
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">AMC Contract</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <FileCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>{eq.amcContract === true ? `Expires ${eq.amcExpiry || 'Active'}` : 'No AMC'}</span>
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Remaining Useful Life</span>
                  <span className="font-bold text-[#1B2A4A]">{eq.remainingUsefulLifeYears} Years Approx.</span>
                </div>
              </div>

              {/* Testing Log & Remarks */}
              <div className="text-xs text-slate-600 flex items-center justify-between pt-1">
                <span><strong>Testing Record:</strong> {eq.testResult || 'Visual inspection only'} ({eq.testDate || 'N/A'})</span>
                <span className="text-slate-500 italic text-[11px]">{eq.remarks}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
