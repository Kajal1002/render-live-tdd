import React, { useState } from 'react';
import { CategorizedDocument, DocumentCategory } from '@/lib/types';
import {
  FileUp,
  FileText,
  CheckCircle2,
  Trash2,
  MapPin,
  Image as ImageIcon,
  Layers,
} from 'lucide-react';

export interface DrawingPlacementOption {
  value: string;
  label: string;
  defaultSection: string;
}

export const DRAWING_PLACEMENT_OPTIONS: DrawingPlacementOption[] = [
  {
    value: 'site_layout',
    label: '01 — Site Layout & General Observations (Section 01)',
    defaultSection: '01',
  },
  {
    value: 'sec_01_master_plan',
    label: '01 — Master Sanctioned Plan / Site Plan Drawing (Section 01)',
    defaultSection: '01',
  },
  {
    value: 'sec_01_floor_plan',
    label: '01 — Built-Up Area & Floor Plan Drawing (Section 01)',
    defaultSection: '01',
  },
  {
    value: 'sec_02_exec_summary',
    label: '02 — Executive Summary Key Plan / Drawing (Section 02)',
    defaultSection: '02',
  },
  {
    value: 'arch_ent_0_photo',
    label: '03 — General Observations: Mall Front Entrance (Site Photograph)',
    defaultSection: '03',
  },
  {
    value: 'arch_ent_1_photo',
    label: '03 — General Observations: Mall Side Entrance (Site Photograph)',
    defaultSection: '03',
  },
  {
    value: 'arch_ent_2_photo',
    label: '03 — General Observations: Mall Service Entrance (Site Photograph)',
    defaultSection: '03',
  },
  {
    value: 'arch_ent_all_drawing',
    label: '03 — General Observations: Mall Building Key Floor Plan Drawing',
    defaultSection: '03',
  },
  {
    value: 'fire_circle_0',
    label: '03 — Fire Circle Check: Staircase Fire Distance Diagram - First Level',
    defaultSection: '03',
  },
  {
    value: 'fire_circle_1',
    label: '03 — Fire Circle Check: Staircase Fire Distance Diagram - Second Level',
    defaultSection: '03',
  },
  {
    value: 'fire_circle_2',
    label: '03 — Fire Circle Check: Staircase Fire Distance Diagram - Third Level',
    defaultSection: '03',
  },
  {
    value: 'fire_circle_3',
    label: '03 — Fire Circle Check: Staircase Fire Distance Diagram - Fourth Level',
    defaultSection: '03',
  },
  {
    value: 'fire_circle_4',
    label: '03 — Fire Circle Check: Staircase Fire Distance Diagram - Fifth Level',
    defaultSection: '03',
  },
  {
    value: 'arch_obs_photo_external',
    label: '03 — General Observations Photo Grid: External Development (After Toilet Fitment)',
    defaultSection: '03',
  },
  {
    value: 'arch_obs_photo_energy',
    label: '03 — General Observations Photo Grid: Energy Centre & DG Room (After Toilet Fitment)',
    defaultSection: '03',
  },
  {
    value: 'arch_obs_photo_land_parcel',
    label: '03 — General Observations Photo Grid: Land Parcel for Hotel & Banquet Hall',
    defaultSection: '03',
  },
  {
    value: 'arch_obs_photo_mall_levels',
    label: '03 — General Observations Photo Grid: Mall Building (Levels 01–05 & Terrace)',
    defaultSection: '03',
  },
  {
    value: 'sec_03_architecture',
    label: '03 — Architecture & Structure Layout Drawing (Section 03)',
    defaultSection: '03',
  },
  {
    value: 'sec_04_electrical',
    label: '04 — MEP: Electrical SLD & Substation Drawing (Section 04)',
    defaultSection: '04',
  },
  {
    value: 'sec_04_hvac',
    label: '04 — MEP: HVAC Chiller Plant & AHU Drawing (Section 04)',
    defaultSection: '04',
  },
  {
    value: 'sec_04_fire',
    label: '04 — MEP: Fire Fighting & Escape Route Drawing (Section 04)',
    defaultSection: '04',
  },
  {
    value: 'sec_04_plumbing',
    label: '04 — MEP: Plumbing / WTP / STP Schematic Drawing (Section 04)',
    defaultSection: '04',
  },
  {
    value: 'sec_05_cost',
    label: '05 — Cost Assessment Supporting Drawing (Section 05)',
    defaultSection: '05',
  },
  {
    value: 'custom',
    label: 'Custom Place (Write Name of Place Where Drawing Should Be Placed)',
    defaultSection: '01',
  },
  {
    value: 'vault_only',
    label: 'Document Vault Only (No Slide Placement)',
    defaultSection: '01',
  },
];

interface DocumentManagerProps {
  documents: CategorizedDocument[];
  onUpdateDocuments: (updated: CategorizedDocument[]) => void;
  onSpecialSectionUpload?: (target: string, dataUrl: string) => boolean;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  documents,
  onUpdateDocuments,
  onSpecialSectionUpload,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('Approved Drawings');
  const [placementTarget, setPlacementTarget] = useState<string>('site_layout');
  const [customPlaceName, setCustomPlaceName] = useState<string>('');
  const [targetSection, setTargetSection] = useState<string>('01');
  const [evidenceNotes, setEvidenceNotes] = useState('');

  const availableCategories: DocumentCategory[] = [
    'Approved Drawings',
    'Sanction Plans',
    'Structural Drawings',
    'MEP Drawings',
    'Completion Certificate',
    'Occupancy Certificate',
    'Fire NOC',
    'Electrical Safety NOC',
    'Lift Certificates',
    'AMC Contracts',
    'Warranty Documents',
    'Testing Reports',
    'Asset Registers',
    'Environmental Documents',
    'Water/Sewer Approvals',
    'Other',
  ];

  const handlePlacementChange = (val: string) => {
    setPlacementTarget(val);
    const matched = DRAWING_PLACEMENT_OPTIONS.find((o) => o.value === val);
    if (matched) {
      setTargetSection(matched.defaultSection);
    }
  };

  const resolvePlacementLabel = (target: string, customName: string): string => {
    const trimmedCustom = customName.trim();
    if (trimmedCustom) {
      return trimmedCustom;
    }
    const matched = DRAWING_PLACEMENT_OPTIONS.find((o) => o.value === target);
    return matched ? matched.label : 'Site Layout & General Observations';
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const manualLabel = customPlaceName.trim();
    const resolvedDisplayPlace = resolvePlacementLabel(placementTarget, customPlaceName);
    const effectiveTarget =
      manualLabel.toLowerCase().includes('site layout')
        ? 'site_layout'
        : placementTarget;

    Promise.all(
      fileArray.map(
        (file, idx) =>
          new Promise<CategorizedDocument>((resolve) => {
            const createDoc = (fileUrl?: string): CategorizedDocument => ({
              id: `doc-${Date.now()}-${idx}`,
              category: selectedCategory,
              fileName: file.name,
              fileSize: `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`,
              uploadDate: new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
              status: 'Verified',
              extractedFactsCount: 12,
              evidenceNotes:
                evidenceNotes ||
                `Placed at: ${resolvedDisplayPlace}`,
              fileUrl: fileUrl || '',
              placementTarget: effectiveTarget,
              placementLabel: manualLabel, // Only store what the user manually wrote!
              targetSection: targetSection || '01',
            });

            if (file.type.startsWith('image/')) {
              const reader = new FileReader();
              reader.onload = (loadEvt) => {
                const dataUrl = (loadEvt.target?.result as string) || '';
                resolve(createDoc(dataUrl));
              };
              reader.onerror = () => resolve(createDoc(''));
              reader.readAsDataURL(file);
            } else {
              resolve(createDoc(''));
            }
          })
      )
    ).then((newDocs) => {
      const regularDocs: CategorizedDocument[] = [];
      newDocs.forEach((doc) => {
        if (
          doc.fileUrl &&
          onSpecialSectionUpload &&
          onSpecialSectionUpload(doc.placementTarget || '', doc.fileUrl)
        ) {
          // Routed directly to Section 03 Entrance or Fire Circle Check cards below
        } else {
          regularDocs.push(doc);
        }
      });
      if (regularDocs.length > 0) {
        const updatedDocs = [...documents, ...regularDocs];
        onUpdateDocuments(updatedDocs);
      }
      setCustomPlaceName('');
      setEvidenceNotes('');
      e.target.value = '';
    });
  };

  const handleUpdateDocPlacement = (
    docId: string,
    newTarget: string,
    newCustomLabel?: string,
    newSection?: string
  ) => {
    const matched = DRAWING_PLACEMENT_OPTIONS.find((o) => o.value === newTarget);
    const updated = documents.map((d) => {
      if (d.id !== docId) return d;
      const nextSection = newSection || matched?.defaultSection || d.targetSection || '01';
      const nextLabel =
        newCustomLabel !== undefined ? newCustomLabel : d.placementLabel || '';
      const effectiveTarget =
        (nextLabel || '').toLowerCase().includes('site layout') && newTarget === 'custom'
          ? 'site_layout'
          : newTarget;
      return {
        ...d,
        placementTarget: effectiveTarget,
        placementLabel: nextLabel,
        targetSection: nextSection,
      };
    });
    onUpdateDocuments(updated);
  };

  const handleDelete = (id: string) => {
    onUpdateDocuments(documents.filter((d) => d.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-base font-bold text-[#1B2A4A] flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#C8962E]" />
            <span>Project Drawings, Site Layouts & Document Placement Manager</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select where a drawing/image is required from the dropdown or write the name of the place where it should be placed. Uploaded drawings automatically appear in their designated report sections. No fake images are shown if a section has no uploaded drawing.
          </p>
        </div>
      </div>

      {/* Upload & Placement Configuration Card */}
      <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-[#C8962E] transition-colors">
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-[#C8962E] flex items-center justify-center flex-none shadow-inner">
              <FileUp className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">
                Choose Where Drawing Is Required & Upload Image / Drawing
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a target section/slide from the dropdown OR write a custom place name below, then upload the drawing (PNG, JPG, WEBP, SVG, PDF).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {/* 1. Dropdown: Where Drawings Are Required */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#1B2A4A] mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#C8962E]" />
                <span>Where Drawing / Image Is Required (Dropdown)</span>
              </label>
              <select
                value={placementTarget}
                onChange={(e) => handlePlacementChange(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-bold focus:outline-none focus:border-[#C8962E] shadow-2xs"
              >
                {DRAWING_PLACEMENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="text-slate-900 bg-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Text Input: Write Custom Name of the Place Where It Should Be Placed */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#1B2A4A] mb-1 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-[#C8962E]" />
                <span>Or Write Name of Place Where Drawing Should Be Placed</span>
              </label>
              <input
                type="text"
                value={customPlaceName}
                onChange={(e) => setCustomPlaceName(e.target.value)}
                placeholder="e.g. Site Layout, Ground Floor Plan, Basement Ramp..."
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400 shadow-2xs"
              />
            </div>

            {/* 3. Target Report Section (when Custom Place is used or to override section) */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
                Target Report Section for Placement
              </label>
              <select
                value={targetSection}
                onChange={(e) => setTargetSection(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-bold focus:outline-none focus:border-[#C8962E]"
              >
                <option value="01">Section 01 — Project Brief, Site Layout & Scope</option>
                <option value="02">Section 02 — Executive Summary</option>
                <option value="03">Section 03 — Architecture & Structure</option>
                <option value="04">Section 04 — MEP Building Services</option>
                <option value="05">Section 05 — Cost Assessment</option>
              </select>
            </div>

            {/* 4. Document Category */}
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-700 mb-1">
                Drawing / Document Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as DocumentCategory)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-bold focus:outline-none focus:border-[#C8962E]"
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c} className="text-slate-900 bg-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
            <div className="text-[11px] text-slate-600 text-left">
              Target Place:{' '}
              <strong className="text-[#1B2A4A]">
                {resolvePlacementLabel(placementTarget, customPlaceName)}
              </strong>{' '}
              <span className="text-slate-400">(Section {targetSection})</span>
            </div>

            <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#43637d] hover:bg-[#344e63] text-white font-bold text-xs rounded-lg cursor-pointer shadow transition-all border border-[#43637d] shrink-0">
              <FileUp className="w-4 h-4 text-amber-300" />
              <span>Upload Drawing / Image to Selected Place</span>
              <input
                type="file"
                accept="image/*,.pdf,.dwg,.dxf"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Uploaded Drawings & Documents Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-[#1B2A4A] text-white px-5 py-3 flex items-center justify-between border-b-2 border-[#C8962E]">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#C8962E]" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              Uploaded Drawings & Assigned Report Places ({documents.length} Uploaded)
            </h4>
          </div>
          <span className="text-[11px] text-amber-200 font-mono">
            Zero Fake Images • Client Uploaded Only
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {documents.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs space-y-1">
              <p className="font-bold text-slate-700">
                No drawings or images uploaded yet.
              </p>
              <p className="text-[11px] text-slate-400">
                Until you upload a drawing above, report slides (including Site Layout & General Observations) will cleanly render without any fake or placeholder images.
              </p>
            </div>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className="p-4 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-start space-x-3.5 max-w-full md:max-w-[55%]">
                  {doc.fileUrl && doc.fileUrl.startsWith('data:image/') ? (
                    <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-300 bg-slate-100 flex-none shadow-2xs">
                      <img
                        src={doc.fileUrl}
                        alt={doc.fileName}
                        className="w-full h-full object-contain bg-white"
                      />
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700 flex-none mt-0.5">
                      <FileText className="w-5 h-5 text-[#1B2A4A]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 truncate">{doc.fileName}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                        {doc.category}
                      </span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Placed in Report</span>
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-1">
                      Placed at:{' '}
                      <strong className="text-[#1B2A4A]">
                        {doc.placementLabel || 'Site Layout & General Observations'}
                      </strong>{' '}
                      (Section {doc.targetSection || '01'}) • Size: {doc.fileSize || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Inline Re-assignment of Place in Report */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={doc.placementTarget || 'site_layout'}
                    onChange={(e) =>
                      handleUpdateDocPlacement(doc.id, e.target.value)
                    }
                    className="text-[11px] p-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-bold focus:outline-none focus:border-[#C8962E]"
                    title="Change where this drawing is placed in the report"
                  >
                    {DRAWING_PLACEMENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={doc.placementLabel || ''}
                    onChange={(e) =>
                      handleUpdateDocPlacement(
                        doc.id,
                        doc.placementTarget || 'custom',
                        e.target.value
                      )
                    }
                    placeholder="Custom place name..."
                    className="text-[11px] p-1.5 w-44 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-none focus:border-[#C8962E]"
                    title="Write custom name of place where drawing should be placed"
                  />

                  <button
                    type="button"
                    onClick={() => handleDelete(doc.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors cursor-pointer"
                    title="Delete drawing from report"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
