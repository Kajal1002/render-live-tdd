import React, { useState } from 'react';
import { CustomSlide, CustomSlideLayout } from '@/lib/types';
import { Plus, X, Image as ImageIcon, Table as TableIcon, Columns, FileText, Layout } from 'lucide-react';

interface AddPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSlide: (slide: CustomSlide) => void;
  currentSlideCount: number;
}

export const AddPageModal: React.FC<AddPageModalProps> = ({
  isOpen,
  onClose,
  onAddSlide,
  currentSlideCount,
}) => {
  const [layout, setLayout] = useState<CustomSlideLayout>('observation');
  const [title, setTitle] = useState('');
  const [sectionNumber, setSectionNumber] = useState('03');
  const [subtitle, setSubtitle] = useState('');
  const [text, setText] = useState('');
  const [badgeText, setBadgeText] = useState('Medium Risk');
  const [photoUrl, setPhotoUrl] = useState('/sample-media/site-photo-1.jpg');
  const [beforePhotoUrl, setBeforePhotoUrl] = useState('/sample-media/site-photo-1.jpg');
  const [afterPhotoUrl, setAfterPhotoUrl] = useState('/sample-media/site-photo-2.jpg');

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'single' | 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      if (target === 'single') setPhotoUrl(url);
      else if (target === 'before') setBeforePhotoUrl(url);
      else if (target === 'after') setAfterPhotoUrl(url);
    }
  };

  const handleSave = () => {
    const newSlide: CustomSlide = {
      id: `custom-slide-${Date.now()}`,
      title: title || 'Custom Observation / Finding',
      sectionNumber: sectionNumber || '03',
      subtitle: subtitle || 'Site Inspection Finding',
      layout,
      content: {
        text: text || 'Engineering observation recorded on site.',
        photos: [photoUrl],
        beforePhoto: beforePhotoUrl,
        afterPhoto: afterPhotoUrl,
        badgeText,
        tableHeaders: ['System / Asset', 'Condition', 'Recommended Action', 'Priority'],
        tableRows: [
          ['Civil Masonry Wall', 'Crack along expansion joint', 'Inject epoxy grout seal', 'High'],
          ['Storm Water Drain', 'Debris accumulation', 'Pressure jet clearing', 'Medium'],
        ],
      },
      sortOrder: currentSlideCount + 1,
    };

    onAddSlide(newSlide);
    onClose();
  };

  const templates = [
    { id: 'observation', label: 'Photo & Defect Observation', icon: ImageIcon, desc: 'Real photo with finding, recommendation & risk badge' },
    { id: 'before_after', label: 'Before & After Slider', icon: Columns, desc: 'Interactive comparison between initial defect and rectification' },
    { id: 'full_image', label: 'Full Bleed Drawing / Photo', icon: Layout, desc: 'Single high-res drawing, CAD floor plan or aerial map' },
    { id: 'table', label: 'Custom Checklist / Table', icon: TableIcon, desc: 'Multi-column technical specifications or contractor quotes' },
    { id: 'text_note', label: 'Executive Notes & Scope', icon: FileText, desc: 'Narrative paragraphs, statutory notes or disclaimers' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-[#1B2A4A] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C8962E]">
          <div className="flex items-center space-x-2">
            <Plus className="w-5 h-5 text-[#C8962E]" />
            <h3 className="font-heading font-bold text-base">Add New Custom Slide</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-5 font-sans">
          {/* Template Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
              1. Select Page Template
            </label>
            <div className="grid grid-cols-2 gap-3">
              {templates.map((tpl) => {
                const Icon = tpl.icon;
                const isSelected = layout === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setLayout(tpl.id as CustomSlideLayout)}
                    className={`p-3 rounded-lg border text-left flex items-start space-x-3 transition-all ${
                      isSelected
                        ? 'border-[#C8962E] bg-amber-50/50 shadow-sm ring-1 ring-[#C8962E]'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mt-0.5 ${isSelected ? 'text-[#C8962E]' : 'text-slate-500'}`} />
                    <div>
                      <div className={`text-xs font-bold ${isSelected ? 'text-[#1B2A4A]' : 'text-slate-800'}`}>
                        {tpl.label}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {tpl.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slide Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Section Number
              </label>
              <input
                type="text"
                value={sectionNumber}
                onChange={(e) => setSectionNumber(e.target.value)}
                placeholder="e.g. 03"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Risk Rating / Badge
              </label>
              <select
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-bold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E]"
              >
                <option value="High Risk" className="text-slate-900 bg-white">High Risk</option>
                <option value="Medium Risk" className="text-slate-900 bg-white">Medium Risk</option>
                <option value="Low Risk" className="text-slate-900 bg-white">Low Risk</option>
                <option value="Statutory Non-Compliance" className="text-slate-900 bg-white">Statutory Non-Compliance</option>
                <option value="General Observation" className="text-slate-900 bg-white">General Observation</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Page Title & Header
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Water Treatment Plant — Pipe Corrosion Defect"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Engineering Findings / Description
            </label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe the condition, defect, recommendation or notes..."
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-medium text-slate-900 bg-white focus:outline-none focus:border-[#C8962E] placeholder:text-slate-400 leading-relaxed"
            />
          </div>

          {/* Photo Upload Section */}
          {layout !== 'table' && layout !== 'text_note' && (
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                📸 Upload Real Site Photos (No Fake/AI Images)
              </label>
              {layout === 'before_after' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-600 font-semibold block mb-1">1. Before Inspection Photo:</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'before')}
                      className="text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#43637d] file:text-white hover:file:bg-[#344e63]"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-600 font-semibold block mb-1">2. After / Rectified Photo:</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'after')}
                      className="text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#43637d] file:text-white hover:file:bg-[#344e63]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'single')}
                    className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#43637d] file:text-white hover:file:bg-[#344e63]"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">High-resolution JPEG or PNG taken on-site.</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-end space-x-3 font-sans">
          <button
            onClick={onClose}
            className="px-4 py-2 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 text-[12.5px] font-semibold text-slate-900 bg-[#C8962E] hover:bg-amber-400 rounded-lg shadow transition-colors"
          >
            Insert Slide into Report
          </button>
        </div>
      </div>
    </div>
  );
};
