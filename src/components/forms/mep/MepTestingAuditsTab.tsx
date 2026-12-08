'use client';

import React, { useState } from 'react';
import {
  MEPElectricalSectionData,
  MepTestingAuditsData,
  MepEarthPitItem,
  MepEarthResistanceData,
  MepLuxTestItem,
  MepLuxScheduleItem,
  MepLuxLevelTestingData,
  ImageAnnotation,
} from '@/lib/types';
import { defaultMepEarthResistanceData } from '@/lib/mep-earth-data';
import { defaultMepLuxLevelTestingData, defaultEastAtriumAnnotations } from '@/lib/mep-lux-data';
import {
  CheckCircle2,
  Plus,
  Trash2,
  Sun,
  Shield,
  Upload,
  RefreshCw,
  Search,
  Image as ImageIcon,
  Pencil,
  MoveUpRight,
  Circle,
  Sparkles,
} from 'lucide-react';
import { ImageAnnotationsOverlay } from '@/components/common/ImageAnnotationsOverlay';
import { ImageAnnotationEditorModal } from '@/components/common/ImageAnnotationEditorModal';

interface MepTestingAuditsTabProps {
  current: MEPElectricalSectionData;
  update: (patch: Partial<MEPElectricalSectionData>) => void;
  handleImageUpload: (file: File, onSuccess: (url: string) => void) => void;
}

export const MepTestingAuditsTab: React.FC<MepTestingAuditsTabProps> = ({
  current,
  update,
  handleImageUpload,
}) => {
  // Annotation Editor Modal State
  const [activeAnnotationTarget, setActiveAnnotationTarget] = useState<{
    target: 'eastAtrium' | 'slide137Top' | 'slide137Bottom' | 'slide138Top';
    imageUrl: string;
    title: string;
    initialAnnotations?: ImageAnnotation[];
    defaultPresetAnnotations?: ImageAnnotation[];
  } | null>(null);

  const earthData: MepEarthResistanceData =
    current.earthResistance || { items: [] };
  const pits = earthData.items || [];

  const tests: MepTestingAuditsData = current.testingAudits || {
    earthTestIntro: earthData.introParagraph1 || '',
    earthPits: pits,
    luxTestIntro: '',
    luxReadings: [],
  };
  const luxList = tests.luxReadings || [];

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const updateEarth = (patch: Partial<MepEarthResistanceData>) => {
    const nextEarth: MepEarthResistanceData = { ...earthData, ...patch };
    update({
      earthResistance: nextEarth,
      testingAudits: {
        ...tests,
        earthTestIntro: nextEarth.introParagraph1 || tests.earthTestIntro,
        earthPits: nextEarth.items || tests.earthPits,
      },
    });
  };

  const updateTests = (patch: Partial<MepTestingAuditsData>) => {
    update({ testingAudits: { ...tests, ...patch } });
  };

  const filteredPits = pits.filter((p) => {
    const q = searchTerm.toLowerCase();
    const loc = (p.location || '').toLowerCase();
    const det = (p.earthPitDetail || p.pitDetail || '').toLowerCase();
    const sr = String(p.srNo ?? p.slNo ?? '');
    return loc.includes(q) || det.includes(q) || sr.includes(q);
  });

  const totalPages = Math.ceil(filteredPits.length / itemsPerPage) || 1;
  const paginatedPits = filteredPits.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Lux Level Testing (Slides 132-138)
  const luxData: MepLuxLevelTestingData =
    current.luxLevelTesting || { items: [] };
  const luxItems = luxData.items || [];

  const [luxSearchTerm, setLuxSearchTerm] = useState('');
  const [luxCurrentPage, setLuxCurrentPage] = useState(1);
  const luxItemsPerPage = 10;

  const updateLux = (patch: Partial<MepLuxLevelTestingData>) => {
    const nextLux: MepLuxLevelTestingData = { ...luxData, ...patch };
    update({ luxLevelTesting: nextLux });
  };

  const filteredLuxItems = luxItems.filter((item) => {
    const q = luxSearchTerm.toLowerCase();
    const loc = (item.location || '').toLowerCase();
    const rem = (item.remark || '').toLowerCase();
    const rec = (item.recommended || '').toLowerCase();
    const sr = String(item.srNo ?? '');
    return loc.includes(q) || rem.includes(q) || rec.includes(q) || sr.includes(q);
  });

  const totalLuxPages = Math.ceil(filteredLuxItems.length / luxItemsPerPage) || 1;
  const paginatedLuxItems = filteredLuxItems.slice(
    (luxCurrentPage - 1) * luxItemsPerPage,
    luxCurrentPage * luxItemsPerPage
  );

  return (
    <div className="space-y-6">
      {/* 1. Earth Resistance Testing (Slides 125-131, IS 3043:1993 Standard) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#43637D]" />
              <span>Earth Resistance Testing: Fall of Potential Method (Slides 125–131)</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Tested per IS 3043:1993. Total {pits.length} test pit records spanning Slides 125 to 131.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all Earth Pit records to the 44 reference items from the report format?')) {
                  updateEarth({
                    introTitle: defaultMepEarthResistanceData.introTitle,
                    introParagraph1: defaultMepEarthResistanceData.introParagraph1,
                    introParagraph2: defaultMepEarthResistanceData.introParagraph2,
                    introParagraph3: defaultMepEarthResistanceData.introParagraph3,
                    diagramUrl: defaultMepEarthResistanceData.diagramUrl,
                    items: defaultMepEarthResistanceData.items,
                  });
                }
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-all border border-slate-300"
              title="Reset to 44 reference test items from PPT"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset 44 Reference Pits</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextSr = pits.length + 1;
                const newPit: MepEarthPitItem = {
                  id: `ep-${Date.now()}`,
                  srNo: nextSr,
                  slNo: nextSr,
                  pitTag: `EP-${String(nextSr).padStart(2, '0')}`,
                  photoUrl: `/reference-assets/mep/earth-pits/pit_${Math.min(nextSr, 44)}.png`,
                  reportImageUrl: `/reference-assets/mep/earth-pits/pit_${Math.min(nextSr, 44)}.png`,
                  location: 'DG Room Back side',
                  earthPitDetail: 'Body Earthing Pit',
                  pitDetail: 'Body Earthing Pit',
                  measuredResistance: 0.5,
                  measuredOhms: 0.5,
                  allowableLimitOhms: 2.0,
                  status: 'Pass',
                  remark: 'Within recommended limit',
                  conditionRemark: 'Within recommended limit',
                };
                updateEarth({ items: [...pits, newPit] });
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Earth Pit Record</span>
            </button>
          </div>
        </div>

        {/* Methodology Narrative & Diagram Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/70 p-4 rounded-lg border border-slate-200">
          <div className="md:col-span-2 space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Intro Card Title
              </label>
              <input
                type="text"
                value={earthData.introTitle || 'Earth Resistance Test:'}
                onChange={(e) => updateEarth({ introTitle: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 text-xs font-bold text-[#1B365D] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Methodology Narrative — Paragraph 1
              </label>
              <textarea
                rows={2}
                value={earthData.introParagraph1 || ''}
                onChange={(e) => updateEarth({ introParagraph1: e.target.value })}
                placeholder="Earth Resistance test is done to measure the resistance between a grounding electrode and the earth..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Methodology Narrative — Paragraph 2
              </label>
              <textarea
                rows={2}
                value={earthData.introParagraph2 || ''}
                onChange={(e) => updateEarth({ introParagraph2: e.target.value })}
                placeholder="Fall of potential measurement uses two stakes and the electrode under test to prove the correct installation..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Methodology Narrative — Paragraph 3
              </label>
              <textarea
                rows={2}
                value={earthData.introParagraph3 || ''}
                onChange={(e) => updateEarth({ introParagraph3: e.target.value })}
                placeholder="Two earth stakes are placed in the soil in a direct line–line them up away from the earth electrode..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
              />
            </div>
          </div>

          {/* Diagram Preview and Upload */}
          <div className="space-y-2 flex flex-col justify-between">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Fall of Potential Diagram
              </label>
              <div className="relative border border-slate-300 rounded-lg p-2 bg-white flex flex-col items-center justify-center min-h-[160px] shadow-2xs">
                <img
                  src={earthData.diagramUrl || '/reference-assets/mep/earth-pits/earth_test_diagram.jpg'}
                  alt="Diagram Preview"
                  className="max-h-[140px] w-auto object-contain rounded"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                value={earthData.diagramUrl || ''}
                onChange={(e) => updateEarth({ diagramUrl: e.target.value })}
                placeholder="/reference-assets/mep/earth-pits/earth_test_diagram.jpg"
                className="w-full p-1.5 rounded border border-slate-300 text-[11px] text-slate-700 bg-white"
              />
              <label className="w-full py-1.5 px-2 bg-[#43637D] hover:bg-[#355167] text-white text-xs font-bold rounded flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Diagram Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      handleImageUpload(f, (url) => updateEarth({ diagramUrl: url }));
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Filter / Search & Pagination Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search by location, detail, or SL No..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#43637D]"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span>Showing {filteredPits.length} of {pits.length} test pits</span>
            {totalPages > 1 && (
              <div className="flex items-center gap-1 ml-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2 py-1 border border-slate-200 rounded bg-white disabled:opacity-40 cursor-pointer font-bold"
                >
                  &lt;
                </button>
                <span className="px-1 text-slate-700 font-bold">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2 py-1 border border-slate-200 rounded bg-white disabled:opacity-40 cursor-pointer font-bold"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Earth Pits Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-2xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#43637D] text-white font-bold">
                <th className="py-2.5 px-2 text-center w-14">SL. NO.</th>
                <th className="py-2.5 px-3 w-44">REFERENCE / PHOTO</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">EARTH PIT DETAIL</th>
                <th className="py-2.5 px-3 text-center w-36">MEASURED RESISTANCE (Ω)</th>
                <th className="py-2.5 px-3 text-center w-48">Remark</th>
                <th className="py-2.5 px-2 text-center w-12">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedPits.map((pit, pIdx) => {
                const globalIdx = pits.findIndex((p) => p.id === pit.id);
                const sr = pit.srNo ?? pit.slNo ?? globalIdx + 1;
                const photo =
                  pit.photoUrl ||
                  pit.reportImageUrl ||
                  `/reference-assets/mep/earth-pits/pit_${sr}.png`;

                return (
                  <tr
                    key={pit.id || globalIdx}
                    className={pIdx % 2 === 0 ? 'bg-white hover:bg-slate-50/70' : 'bg-slate-50/60 hover:bg-slate-100/60'}
                  >
                    {/* SL. NO. */}
                    <td className="py-2 px-2 text-center font-bold text-slate-800">
                      <input
                        type="number"
                        value={sr}
                        onChange={(e) => {
                          const next = [...pits];
                          const val = parseInt(e.target.value) || 1;
                          next[globalIdx] = { ...next[globalIdx], srNo: val, slNo: val };
                          updateEarth({ items: next });
                        }}
                        className="w-12 p-1 text-center font-bold rounded border border-slate-200 text-xs bg-white"
                      />
                    </td>

                    {/* REFERENCE / PHOTO */}
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-10 shrink-0 rounded border border-slate-300 bg-slate-100 overflow-hidden shadow-2xs">
                          <img
                            src={photo}
                            alt={`Pit ${sr}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            type="text"
                            value={photo}
                            onChange={(e) => {
                              const next = [...pits];
                              next[globalIdx] = {
                                ...next[globalIdx],
                                photoUrl: e.target.value,
                                reportImageUrl: e.target.value,
                              };
                              updateEarth({ items: next });
                            }}
                            className="w-full p-1 rounded border border-slate-200 text-[11px] text-slate-700 bg-white"
                            placeholder="/reference-assets/..."
                          />
                          <label className="inline-flex items-center gap-1 text-[10.5px] text-[#43637D] font-bold hover:underline cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  handleImageUpload(f, (url) => {
                                    const next = [...pits];
                                    next[globalIdx] = {
                                      ...next[globalIdx],
                                      photoUrl: url,
                                      reportImageUrl: url,
                                    };
                                    updateEarth({ items: next });
                                  });
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={pit.location || ''}
                        onChange={(e) => {
                          const next = [...pits];
                          next[globalIdx] = { ...next[globalIdx], location: e.target.value };
                          updateEarth({ items: next });
                        }}
                        className="w-full p-1.5 rounded border border-slate-200 text-xs font-medium text-slate-800 bg-white"
                        placeholder="Location..."
                      />
                    </td>

                    {/* EARTH PIT DETAIL */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={pit.earthPitDetail || pit.pitDetail || ''}
                        onChange={(e) => {
                          const next = [...pits];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            earthPitDetail: e.target.value,
                            pitDetail: e.target.value,
                          };
                          updateEarth({ items: next });
                        }}
                        className="w-full p-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-900 bg-white"
                        placeholder="Earth pit detail..."
                      />
                    </td>

                    {/* MEASURED RESISTANCE (ohm) */}
                    <td className="py-2 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          step="0.01"
                          value={pit.measuredResistance ?? pit.measuredOhms ?? 0}
                          onChange={(e) => {
                            const next = [...pits];
                            const val = parseFloat(e.target.value) || 0;
                            next[globalIdx] = {
                              ...next[globalIdx],
                              measuredResistance: val,
                              measuredOhms: val,
                            };
                            updateEarth({ items: next });
                          }}
                          className="w-20 p-1.5 rounded border border-slate-200 text-xs text-center font-mono font-black text-slate-900 bg-white"
                        />
                        <span className="text-[11px] font-bold text-slate-500">Ω</span>
                      </div>
                    </td>

                    {/* Remark */}
                    <td className="py-2 px-3 text-center">
                      <input
                        type="text"
                        value={pit.remark || pit.conditionRemark || 'Within recommended limit'}
                        onChange={(e) => {
                          const next = [...pits];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            remark: e.target.value,
                            conditionRemark: e.target.value,
                          };
                          updateEarth({ items: next });
                        }}
                        className="w-full p-1.5 rounded border border-slate-200 text-xs font-bold text-emerald-800 bg-emerald-50/50 text-center"
                      />
                    </td>

                    {/* Actions */}
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          const next = pits.filter((_, i) => i !== globalIdx);
                          updateEarth({ items: next });
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer transition-all"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Lux Level Testing Suite (Slides 132-138, NBC 2016 Part 8 / IS 3646) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-heading text-sm font-bold text-[#1B2A4A] flex items-center gap-2">
              <Sun className="w-4 h-4 text-[#43637D]" />
              <span>Lux Level Testing Suite: Illuminance Survey & Evidence (Slides 132–138)</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Illuminance measurements taken with digital lux meter across {luxItems.length} locations, plus photographic evidence on Slides 136, 137, and 138.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset all Lux Level testing data and photos to the 20 reference items and evidence from the report format?'
                  )
                ) {
                  updateLux(defaultMepLuxLevelTestingData);
                }
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-all border border-slate-300"
              title="Reset to reference lux survey from PPT"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset 20 Reference Records</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextSr = luxItems.length + 1;
                const newItem: MepLuxScheduleItem = {
                  id: `lux-${Date.now()}`,
                  srNo: nextSr,
                  photoUrl: `/reference-assets/mep/lux/items/lux_${Math.min(nextSr, 20)}.png`,
                  location: 'Retail Corridor',
                  luxLevel: 100,
                  recommended: '100-150-200',
                  remark: 'Adequate lux level',
                };
                updateLux({ items: [...luxItems, newItem] });
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Lux Record</span>
            </button>
          </div>
        </div>

        {/* Slide 132: Methodology Narrative & Digital Lux Meter Instrument */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/70 p-4 rounded-lg border border-slate-200">
          <div className="md:col-span-2 space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Slide 132: Intro Card Title
              </label>
              <input
                type="text"
                value={luxData.introTitle || 'Lux Level Testing:'}
                onChange={(e) => updateLux({ introTitle: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 text-xs font-bold text-[#1B365D] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Methodology Narrative — Paragraph 1
              </label>
              <textarea
                rows={2}
                value={luxData.introParagraph1 || ''}
                onChange={(e) => updateLux({ introParagraph1: e.target.value })}
                placeholder="Lux is simply the unit of measure used to describe the number of lumens falling on a square foot..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Methodology Narrative — Paragraph 2
              </label>
              <textarea
                rows={2}
                value={luxData.introParagraph2 || ''}
                onChange={(e) => updateLux({ introParagraph2: e.target.value })}
                placeholder="We use a light meter (also called an illuminance meter or lux meter) to measure the amount of light..."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Methodology Narrative — Paragraph 3
              </label>
              <textarea
                rows={2}
                value={luxData.introParagraph3 || ''}
                onChange={(e) => updateLux({ introParagraph3: e.target.value })}
                placeholder="Measurement of light is taken during night at around 8:00pm at following areas."
                className="w-full p-2 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
              />
            </div>
          </div>

          {/* Lux Meter Preview and Upload */}
          <div className="space-y-2 flex flex-col justify-between">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Digital Lux Meter Instrument Photo
              </label>
              <div className="relative border border-slate-300 rounded-lg p-2 bg-white flex flex-col items-center justify-center min-h-[160px] shadow-2xs">
                <img
                  src={luxData.luxMeterPhotoUrl || '/reference-assets/mep/lux/slide_132_img_1.png'}
                  alt="Lux Meter Preview"
                  className="max-h-[140px] w-auto object-contain rounded"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                value={luxData.luxMeterPhotoUrl || ''}
                onChange={(e) => updateLux({ luxMeterPhotoUrl: e.target.value })}
                placeholder="/reference-assets/mep/lux/slide_132_img_1.png"
                className="w-full p-1.5 rounded border border-slate-300 text-[11px] text-slate-700 bg-white"
              />
              <label className="w-full py-1.5 px-2 bg-[#43637D] hover:bg-[#355167] text-white text-xs font-bold rounded flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Meter Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      handleImageUpload(f, (url) => updateLux({ luxMeterPhotoUrl: url }));
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Filter / Search & Pagination Bar for Lux Schedule */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search by location, remark, or SL No..."
              value={luxSearchTerm}
              onChange={(e) => {
                setLuxSearchTerm(e.target.value);
                setLuxCurrentPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#43637D]"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span>Showing {filteredLuxItems.length} of {luxItems.length} lux records</span>
            {totalLuxPages > 1 && (
              <div className="flex items-center gap-1 ml-2">
                <button
                  type="button"
                  disabled={luxCurrentPage === 1}
                  onClick={() => setLuxCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2 py-1 border border-slate-200 rounded bg-white disabled:opacity-40 cursor-pointer font-bold"
                >
                  &lt;
                </button>
                <span className="px-1 text-slate-700 font-bold">
                  {luxCurrentPage} / {totalLuxPages}
                </span>
                <button
                  type="button"
                  disabled={luxCurrentPage === totalLuxPages}
                  onClick={() => setLuxCurrentPage((p) => Math.min(totalLuxPages, p + 1))}
                  className="px-2 py-1 border border-slate-200 rounded bg-white disabled:opacity-40 cursor-pointer font-bold"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Lux Schedule Table (Slides 132 to 136) */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-2xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#43637D] text-white font-bold">
                <th className="py-2.5 px-2 text-center w-14">SL. NO.</th>
                <th className="py-2.5 px-3 w-44">REFERENCE / PHOTO</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3 text-center w-28">Lux level</th>
                <th className="py-2.5 px-3 text-center w-36">Recommended</th>
                <th className="py-2.5 px-3 text-center w-52">Remark</th>
                <th className="py-2.5 px-2 text-center w-12">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedLuxItems.map((item, pIdx) => {
                const globalIdx = luxItems.findIndex((it) => it.id === item.id);
                const sr = item.srNo ?? globalIdx + 1;
                const photo =
                  item.photoUrl ||
                  `/reference-assets/mep/lux/items/lux_${sr}.png`;

                return (
                  <tr
                    key={item.id || globalIdx}
                    className={globalIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70 hover:bg-slate-100/60'}
                  >
                    {/* SL. NO. */}
                    <td className="py-2 px-2 text-center align-middle">
                      <input
                        type="number"
                        value={item.srNo ?? ''}
                        onChange={(e) => {
                          const next = [...luxItems];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            srNo: parseInt(e.target.value) || 0,
                          };
                          updateLux({ items: next });
                        }}
                        className="w-10 p-1 rounded border border-slate-300 text-center font-bold text-slate-800 text-xs bg-white"
                      />
                    </td>

                    {/* REFERENCE / PHOTO */}
                    <td className="py-2 px-3 align-middle">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-12 shrink-0 border border-slate-300 rounded overflow-hidden bg-slate-900/5 flex items-center justify-center">
                          <img
                            src={photo}
                            alt={`Lux item ${sr}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                '/reference-assets/mep/slide_68_img_1.png';
                            }}
                          />
                        </div>

                        <div className="flex-1 space-y-1">
                          <input
                            type="text"
                            value={item.photoUrl || ''}
                            onChange={(e) => {
                              const next = [...luxItems];
                              next[globalIdx] = {
                                ...next[globalIdx],
                                photoUrl: e.target.value,
                              };
                              updateLux({ items: next });
                            }}
                            placeholder="/reference-assets/mep/lux/..."
                            className="w-full p-1 rounded border border-slate-300 text-[10px] text-slate-600 bg-white"
                          />
                          <label className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold rounded border border-slate-300 cursor-pointer transition-all">
                            <Upload className="w-2.5 h-2.5" />
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  handleImageUpload(f, (url) => {
                                    const next = [...luxItems];
                                    next[globalIdx] = {
                                      ...next[globalIdx],
                                      photoUrl: url,
                                    };
                                    updateLux({ items: next });
                                  });
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="py-2 px-3 align-middle">
                      <input
                        type="text"
                        value={item.location || ''}
                        onChange={(e) => {
                          const next = [...luxItems];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            location: e.target.value,
                          };
                          updateLux({ items: next });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
                      />
                    </td>

                    {/* Lux level */}
                    <td className="py-2 px-3 text-center align-middle">
                      <input
                        type="number"
                        value={item.luxLevel ?? ''}
                        onChange={(e) => {
                          const next = [...luxItems];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            luxLevel: parseInt(e.target.value) || 0,
                          };
                          updateLux({ items: next });
                        }}
                        className="w-16 p-1.5 rounded border border-slate-300 text-center font-bold text-slate-800 text-xs bg-white"
                      />
                    </td>

                    {/* Recommended */}
                    <td className="py-2 px-3 text-center align-middle">
                      <input
                        type="text"
                        value={item.recommended || ''}
                        onChange={(e) => {
                          const next = [...luxItems];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            recommended: e.target.value,
                          };
                          updateLux({ items: next });
                        }}
                        className="w-28 p-1.5 rounded border border-slate-300 text-center font-medium text-slate-800 text-xs bg-white"
                      />
                    </td>

                    {/* Remark */}
                    <td className="py-2 px-3 align-middle">
                      <textarea
                        rows={2}
                        value={item.remark || ''}
                        onChange={(e) => {
                          const next = [...luxItems];
                          next[globalIdx] = {
                            ...next[globalIdx],
                            remark: e.target.value,
                          };
                          updateLux({ items: next });
                        }}
                        className="w-full p-1.5 rounded border border-slate-300 text-xs text-slate-700 bg-white"
                      />
                    </td>

                    {/* Actions */}
                    <td className="py-2 px-2 text-center align-middle">
                      <button
                        type="button"
                        onClick={() => {
                          const next = luxItems.filter((_, i) => i !== globalIdx);
                          updateLux({ items: next });
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer transition-all"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Photographic Evidence Configuration (Slides 136, 137, 138) */}
        <div className="space-y-4 pt-3 border-t border-slate-200">
          <h5 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1B2A4A] flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-[#43637D]" />
            <span>Photographic Evidence Slides (Slides 136, 137, 138)</span>
          </h5>

          {/* Slide 136: East Atrium Photographic Evidence */}
          <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h6 className="text-xs font-bold text-[#1B365D]">Slide 136: East Atrium Evidence Card</h6>
                <span className="text-[11px] font-medium text-slate-500">NBC 2016 Part 8 / Illuminance Audit</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setActiveAnnotationTarget({
                    target: 'eastAtrium',
                    imageUrl: luxData.eastAtriumPhotoUrl || '/reference-assets/mep/lux/slide_136_img_2.jpg',
                    title: 'Slide 136: East Atrium Photo Annotation (Shapes & Arrows)',
                    initialAnnotations:
                      luxData.eastAtriumAnnotations && luxData.eastAtriumAnnotations.length > 0
                        ? luxData.eastAtriumAnnotations
                        : defaultEastAtriumAnnotations,
                    defaultPresetAnnotations: defaultEastAtriumAnnotations,
                  })
                }
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Annotate Photo (Draw Shapes & Arrows)</span>
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-black/25 text-[10px] font-mono">
                  {(luxData.eastAtriumAnnotations && luxData.eastAtriumAnnotations.length > 0
                    ? luxData.eastAtriumAnnotations
                    : defaultEastAtriumAnnotations
                  ).length} marks
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
              {/* Photo Preview Box with live Vector Annotations */}
              <div className="relative w-full h-36 border border-slate-300 rounded overflow-hidden bg-slate-900/5 flex items-center justify-center shadow-2xs group">
                <img
                  src={luxData.eastAtriumPhotoUrl || '/reference-assets/mep/lux/slide_136_img_2.jpg'}
                  alt="East Atrium"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                  }}
                />
                {luxData.showEastAtriumAnnotations !== false && (
                  <ImageAnnotationsOverlay
                    annotations={
                      luxData.eastAtriumAnnotations && luxData.eastAtriumAnnotations.length > 0
                        ? luxData.eastAtriumAnnotations
                        : defaultEastAtriumAnnotations
                    }
                  />
                )}
                {/* Click to open annotator overlay button */}
                <button
                  type="button"
                  onClick={() =>
                    setActiveAnnotationTarget({
                      target: 'eastAtrium',
                      imageUrl: luxData.eastAtriumPhotoUrl || '/reference-assets/mep/lux/slide_136_img_2.jpg',
                      title: 'Slide 136: East Atrium Photo Annotation (Shapes & Arrows)',
                      initialAnnotations:
                        luxData.eastAtriumAnnotations && luxData.eastAtriumAnnotations.length > 0
                          ? luxData.eastAtriumAnnotations
                          : defaultEastAtriumAnnotations,
                      defaultPresetAnnotations: defaultEastAtriumAnnotations,
                    })
                  }
                  className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 text-white text-xs font-bold transition-opacity cursor-pointer z-20 backdrop-blur-2xs"
                >
                  <Pencil className="w-4 h-4 text-amber-300" />
                  <span>Click to Edit Shapes & Arrows</span>
                </button>
              </div>

              {/* Configuration Controls */}
              <div className="md:col-span-2 space-y-2.5">
                {/* Defect Callout Annotations Checkbox Toggle */}
                <label className="flex items-start gap-2.5 cursor-pointer bg-red-50 hover:bg-red-100/70 p-2.5 rounded-lg border border-red-200 transition-colors">
                  <input
                    type="checkbox"
                    checked={luxData.showEastAtriumAnnotations !== false}
                    onChange={(e) => updateLux({ showEastAtriumAnnotations: e.target.checked })}
                    className="w-4 h-4 mt-0.5 rounded text-red-600 focus:ring-red-500 cursor-pointer"
                  />
                  <div className="flex-1">
                    <span className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block animate-pulse"></span>
                      Show Defect Callout Annotations (Shapes & Arrows on Faulty Fixtures)
                    </span>
                    <p className="text-[11px] text-red-700 mt-0.5 leading-snug">
                      Toggle to display or hide the interactive circles and pointer arrows overlaid on this photo.
                    </p>
                  </div>
                </label>

                {/* Caption Text Input */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Caption Text (Rendered as normal text below image)
                  </label>
                  <input
                    type="text"
                    value={luxData.eastAtriumCaption || 'LED lights of East atrium are out of order'}
                    onChange={(e) => updateLux({ eastAtriumCaption: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 text-xs font-bold text-slate-900 bg-white"
                  />
                </div>

                {/* Photo URL & Upload */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={luxData.eastAtriumPhotoUrl || ''}
                    onChange={(e) => updateLux({ eastAtriumPhotoUrl: e.target.value })}
                    placeholder="/reference-assets/mep/lux/slide_136_img_2.jpg"
                    className="flex-1 p-1.5 rounded border border-slate-300 text-xs text-slate-700 bg-white"
                  />
                  <label className="px-3 py-1.5 bg-[#43637D] hover:bg-[#355167] text-white text-xs font-bold rounded flex items-center gap-1 cursor-pointer transition-all">
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => updateLux({ eastAtriumPhotoUrl: url }));
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAnnotationTarget({
                        target: 'eastAtrium',
                        imageUrl: luxData.eastAtriumPhotoUrl || '/reference-assets/mep/lux/slide_136_img_2.jpg',
                        title: 'Slide 136: East Atrium Photo Annotation (Shapes & Arrows)',
                        initialAnnotations:
                          luxData.eastAtriumAnnotations && luxData.eastAtriumAnnotations.length > 0
                            ? luxData.eastAtriumAnnotations
                            : defaultEastAtriumAnnotations,
                        defaultPresetAnnotations: defaultEastAtriumAnnotations,
                      })
                    }
                    className="px-2.5 py-1 text-[11px] font-bold rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3 text-red-600" />
                    <span>Open Shape & Arrow Editor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateLux({
                        eastAtriumPhotoUrl: '/reference-assets/mep/lux/slide_136_img_2.jpg',
                        showEastAtriumAnnotations: true,
                        eastAtriumAnnotations: defaultEastAtriumAnnotations,
                      })
                    }
                    className="px-2.5 py-1 text-[11px] font-semibold rounded bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    Reset to 3 Reference Circles & Arrows
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateLux({
                        eastAtriumPhotoUrl: '/reference-assets/mep/lux/slide_136_annotated.jpg',
                        showEastAtriumAnnotations: false,
                      })
                    }
                    className="px-2.5 py-1 text-[11px] font-semibold rounded bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    Use Pre-Annotated Photo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Slide 137: West Atrium & Front of Mall */}
          <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-200 space-y-4">
            <h6 className="text-xs font-bold text-[#1B365D]">Slide 137: Atrium & Mall Facade Evidence</h6>
            
            {/* Top: West Atrium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center border-b border-slate-200 pb-3">
              <div className="relative w-full h-24 border border-slate-300 rounded overflow-hidden bg-slate-900/5 flex items-center justify-center group shadow-2xs">
                <img
                  src={luxData.slide137TopPhotoUrl || '/reference-assets/mep/lux/slide_137_img_1.jpg'}
                  alt="West Atrium"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                  }}
                />
                {luxData.slide137TopAnnotations && luxData.slide137TopAnnotations.length > 0 && (
                  <ImageAnnotationsOverlay annotations={luxData.slide137TopAnnotations} />
                )}
                <button
                  type="button"
                  onClick={() =>
                    setActiveAnnotationTarget({
                      target: 'slide137Top',
                      imageUrl: luxData.slide137TopPhotoUrl || '/reference-assets/mep/lux/slide_137_img_1.jpg',
                      title: 'Slide 137: West Atrium Photo Annotation (Shapes & Arrows)',
                      initialAnnotations: luxData.slide137TopAnnotations || [],
                    })
                  }
                  className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 text-white text-[11px] font-bold transition-opacity cursor-pointer z-20 backdrop-blur-2xs"
                >
                  <Pencil className="w-3.5 h-3.5 text-amber-300" />
                  <span>Annotate</span>
                </button>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Top Photo Caption (West Atrium)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAnnotationTarget({
                        target: 'slide137Top',
                        imageUrl: luxData.slide137TopPhotoUrl || '/reference-assets/mep/lux/slide_137_img_1.jpg',
                        title: 'Slide 137: West Atrium Photo Annotation (Shapes & Arrows)',
                        initialAnnotations: luxData.slide137TopAnnotations || [],
                      })
                    }
                    className="text-[11px] font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>
                      {luxData.slide137TopAnnotations?.length
                        ? `${luxData.slide137TopAnnotations.length} Marks`
                        : 'Add Marks / Arrows'}
                    </span>
                  </button>
                </div>
                <input
                  type="text"
                  value={luxData.slide137TopCaption || 'West Atrium is well lit'}
                  onChange={(e) => updateLux({ slide137TopCaption: e.target.value })}
                  className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={luxData.slide137TopPhotoUrl || ''}
                    onChange={(e) => updateLux({ slide137TopPhotoUrl: e.target.value })}
                    className="flex-1 p-1 rounded border border-slate-300 text-xs text-slate-700 bg-white"
                  />
                  <label className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => updateLux({ slide137TopPhotoUrl: url }));
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Bottom: Front of Mall */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <div className="relative w-full h-24 border border-slate-300 rounded overflow-hidden bg-slate-900/5 flex items-center justify-center group shadow-2xs">
                <img
                  src={luxData.slide137BottomPhotoUrl || '/reference-assets/mep/lux/slide_137_img_2.jpg'}
                  alt="Front of Mall"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                  }}
                />
                {luxData.slide137BottomAnnotations && luxData.slide137BottomAnnotations.length > 0 && (
                  <ImageAnnotationsOverlay annotations={luxData.slide137BottomAnnotations} />
                )}
                <button
                  type="button"
                  onClick={() =>
                    setActiveAnnotationTarget({
                      target: 'slide137Bottom',
                      imageUrl: luxData.slide137BottomPhotoUrl || '/reference-assets/mep/lux/slide_137_img_2.jpg',
                      title: 'Slide 137: Front of Mall Photo Annotation (Shapes & Arrows)',
                      initialAnnotations: luxData.slide137BottomAnnotations || [],
                    })
                  }
                  className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 text-white text-[11px] font-bold transition-opacity cursor-pointer z-20 backdrop-blur-2xs"
                >
                  <Pencil className="w-3.5 h-3.5 text-amber-300" />
                  <span>Annotate</span>
                </button>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Bottom Photo Caption (Front of Mall)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAnnotationTarget({
                        target: 'slide137Bottom',
                        imageUrl: luxData.slide137BottomPhotoUrl || '/reference-assets/mep/lux/slide_137_img_2.jpg',
                        title: 'Slide 137: Front of Mall Photo Annotation (Shapes & Arrows)',
                        initialAnnotations: luxData.slide137BottomAnnotations || [],
                      })
                    }
                    className="text-[11px] font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>
                      {luxData.slide137BottomAnnotations?.length
                        ? `${luxData.slide137BottomAnnotations.length} Marks`
                        : 'Add Marks / Arrows'}
                    </span>
                  </button>
                </div>
                <input
                  type="text"
                  value={
                    luxData.slide137BottomCaption ||
                    'Light is uneven at front side of mall, Some areas are having high lux and some are dark.'
                  }
                  onChange={(e) => updateLux({ slide137BottomCaption: e.target.value })}
                  className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={luxData.slide137BottomPhotoUrl || ''}
                    onChange={(e) => updateLux({ slide137BottomPhotoUrl: e.target.value })}
                    className="flex-1 p-1 rounded border border-slate-300 text-xs text-slate-700 bg-white"
                  />
                  <label className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => updateLux({ slide137BottomPhotoUrl: url }));
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Slide 138: Staircases & External Pole Lights */}
          <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-200 space-y-4">
            <h6 className="text-xs font-bold text-[#1B365D]">
              Slide 138: Staircases & External Pole Lights Evidence
            </h6>

            {/* Top: Staircases */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center border-b border-slate-200 pb-3">
              <div className="relative w-full h-24 border border-slate-300 rounded overflow-hidden bg-slate-900/5 flex items-center justify-center group shadow-2xs">
                <img
                  src={luxData.slide138TopPhotoUrl || '/reference-assets/mep/lux/slide_138_img_1.jpg'}
                  alt="Staircases"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                  }}
                />
                {luxData.slide138TopAnnotations && luxData.slide138TopAnnotations.length > 0 && (
                  <ImageAnnotationsOverlay annotations={luxData.slide138TopAnnotations} />
                )}
                <button
                  type="button"
                  onClick={() =>
                    setActiveAnnotationTarget({
                      target: 'slide138Top',
                      imageUrl: luxData.slide138TopPhotoUrl || '/reference-assets/mep/lux/slide_138_img_1.jpg',
                      title: 'Slide 138: Entrance Staircase Photo Annotation (Shapes & Arrows)',
                      initialAnnotations: luxData.slide138TopAnnotations || [],
                    })
                  }
                  className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 text-white text-[11px] font-bold transition-opacity cursor-pointer z-20 backdrop-blur-2xs"
                >
                  <Pencil className="w-3.5 h-3.5 text-amber-300" />
                  <span>Annotate</span>
                </button>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Top Photo Caption (Entrance Staircase)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAnnotationTarget({
                        target: 'slide138Top',
                        imageUrl: luxData.slide138TopPhotoUrl || '/reference-assets/mep/lux/slide_138_img_1.jpg',
                        title: 'Slide 138: Entrance Staircase Photo Annotation (Shapes & Arrows)',
                        initialAnnotations: luxData.slide138TopAnnotations || [],
                      })
                    }
                    className="text-[11px] font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>
                      {luxData.slide138TopAnnotations?.length
                        ? `${luxData.slide138TopAnnotations.length} Marks`
                        : 'Add Marks / Arrows'}
                    </span>
                  </button>
                </div>
                <input
                  type="text"
                  value={
                    luxData.slide138TopCaption ||
                    'Lux levels are less at entrance staircases to the East atrium'
                  }
                  onChange={(e) => updateLux({ slide138TopCaption: e.target.value })}
                  className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={luxData.slide138TopPhotoUrl || ''}
                    onChange={(e) => updateLux({ slide138TopPhotoUrl: e.target.value })}
                    className="flex-1 p-1 rounded border border-slate-300 text-xs text-slate-700 bg-white"
                  />
                  <label className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) => updateLux({ slide138TopPhotoUrl: url }));
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Bottom: 2 External Pole Lights Photos */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Left Pole Light */}
                <div className="p-2 border border-slate-200 rounded bg-white space-y-2">
                  <span className="text-[11px] font-bold text-slate-700">Pole Light Photo (Left)</span>
                  <div className="w-full h-24 border border-slate-200 rounded overflow-hidden bg-slate-900/5">
                    <img
                      src={luxData.slide138BottomLeftPhotoUrl || '/reference-assets/mep/lux/slide_138_img_2.jpg'}
                      alt="Pole lights left"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={luxData.slide138BottomLeftPhotoUrl || ''}
                      onChange={(e) => updateLux({ slide138BottomLeftPhotoUrl: e.target.value })}
                      className="flex-1 p-1 rounded border border-slate-300 text-[10px] text-slate-700 bg-white"
                    />
                    <label className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-[10px] font-bold rounded cursor-pointer">
                      <Upload className="w-2.5 h-2.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) =>
                              updateLux({ slide138BottomLeftPhotoUrl: url })
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Right Pole Light */}
                <div className="p-2 border border-slate-200 rounded bg-white space-y-2">
                  <span className="text-[11px] font-bold text-slate-700">Pole Light Photo (Right)</span>
                  <div className="w-full h-24 border border-slate-200 rounded overflow-hidden bg-slate-900/5">
                    <img
                      src={luxData.slide138BottomRightPhotoUrl || '/reference-assets/mep/lux/slide_138_img_3.jpg'}
                      alt="Pole lights right"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/reference-assets/mep/slide_68_img_1.png';
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={luxData.slide138BottomRightPhotoUrl || ''}
                      onChange={(e) => updateLux({ slide138BottomRightPhotoUrl: e.target.value })}
                      className="flex-1 p-1 rounded border border-slate-300 text-[10px] text-slate-700 bg-white"
                    />
                    <label className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-[10px] font-bold rounded cursor-pointer">
                      <Upload className="w-2.5 h-2.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleImageUpload(f, (url) =>
                              updateLux({ slide138BottomRightPhotoUrl: url })
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Shared Caption (External Pole Lights)
                </label>
                <input
                  type="text"
                  value={
                    luxData.slide138BottomCaption ||
                    'Most of the Pole lights at external areas are out of order.'
                  }
                  onChange={(e) => updateLux({ slide138BottomCaption: e.target.value })}
                  className="w-full p-1.5 rounded border border-slate-300 text-xs font-bold text-slate-800 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Photo Annotation & Markup Modal */}
      {activeAnnotationTarget && (
        <ImageAnnotationEditorModal
          isOpen={!!activeAnnotationTarget}
          onClose={() => setActiveAnnotationTarget(null)}
          imageUrl={activeAnnotationTarget.imageUrl}
          imageTitle={activeAnnotationTarget.title}
          initialAnnotations={activeAnnotationTarget.initialAnnotations}
          defaultPresetAnnotations={activeAnnotationTarget.defaultPresetAnnotations}
          onSave={(saved) => {
            if (activeAnnotationTarget.target === 'eastAtrium') {
              updateLux({
                eastAtriumAnnotations: saved,
                showEastAtriumAnnotations: true,
              });
            } else if (activeAnnotationTarget.target === 'slide137Top') {
              updateLux({ slide137TopAnnotations: saved });
            } else if (activeAnnotationTarget.target === 'slide137Bottom') {
              updateLux({ slide137BottomAnnotations: saved });
            } else if (activeAnnotationTarget.target === 'slide138Top') {
              updateLux({ slide138TopAnnotations: saved });
            }
            setActiveAnnotationTarget(null);
          }}
        />
      )}
    </div>
  );
};
