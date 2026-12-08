'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Circle,
  MoveUpRight,
  Square,
  Pencil,
  Type,
  MousePointer,
  Trash2,
  Undo2,
  RotateCcw,
  Check,
  X,
  Target,
} from 'lucide-react';
import { AnnotationShapeType, ImageAnnotation } from '@/lib/types';

interface ImageAnnotationEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageTitle?: string;
  initialAnnotations?: ImageAnnotation[];
  defaultPresetAnnotations?: ImageAnnotation[];
  onSave: (annotations: ImageAnnotation[]) => void;
}

const COLOR_PRESETS = [
  { label: 'Reference Red', value: '#ED1B34' },
  { label: 'Warning Amber', value: '#F59E0B' },
  { label: 'Signal Green', value: '#10B981' },
  { label: 'Technical Blue', value: '#2563EB' },
  { label: 'Crisp White', value: '#FFFFFF' },
];

const STROKE_WIDTHS = [
  { label: 'Thin', value: 2 },
  { label: 'Medium', value: 3.5 },
  { label: 'Thick', value: 5.5 },
];

export const ImageAnnotationEditorModal: React.FC<ImageAnnotationEditorModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  imageTitle = 'Photo Annotation Studio',
  initialAnnotations = [],
  defaultPresetAnnotations = [],
  onSave,
}) => {
  const [annotations, setAnnotations] = useState<ImageAnnotation[]>([]);
  const [history, setHistory] = useState<ImageAnnotation[][]>([]);
  const [tool, setTool] = useState<AnnotationShapeType | 'select'>('circle');
  const [color, setColor] = useState<string>('#ED1B34');
  const [strokeWidth, setStrokeWidth] = useState<number>(3.5);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Drawing state
  const [isInteracting, setIsInteracting] = useState(false);
  const [interactionMode, setInteractionMode] = useState<'drawing' | 'moving' | 'reaim-arrow-start' | 'reaim-arrow-end' | null>(null);
  const [currentDraft, setCurrentDraft] = useState<ImageAnnotation | null>(null);
  const [dragStartCoords, setDragStartCoords] = useState<{ x: number; y: number } | null>(null);
  const [initialItemState, setInitialItemState] = useState<ImageAnnotation | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync initial annotations when opened
  useEffect(() => {
    if (isOpen) {
      const initial =
        initialAnnotations && initialAnnotations.length > 0
          ? JSON.parse(JSON.stringify(initialAnnotations))
          : defaultPresetAnnotations.length > 0
          ? JSON.parse(JSON.stringify(defaultPresetAnnotations))
          : [];
      setAnnotations(initial);
      setHistory([initial]);
      setSelectedId(null);
      setTool('circle');
    }
  }, [isOpen, initialAnnotations, defaultPresetAnnotations]);

  // Convert client pointer event into percentage coordinates (0-100)
  const getPercentageCoords = useCallback((e: React.PointerEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(0, Math.min(100, Math.round(rawX * 100) / 100)),
      y: Math.max(0, Math.min(100, Math.round(rawY * 100) / 100)),
    };
  }, []);

  const pushHistory = (newAnnotations: ImageAnnotation[]) => {
    setHistory((prev) => [...prev.slice(-15), newAnnotations]);
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const nextHistory = history.slice(0, -1);
      const prevAnnotations = nextHistory[nextHistory.length - 1];
      setHistory(nextHistory);
      setAnnotations(prevAnnotations);
      setSelectedId(null);
    } else if (history.length === 1 && annotations.length > 0) {
      setAnnotations([]);
      setHistory([[]]);
      setSelectedId(null);
    }
  };

  const handleClearAll = () => {
    if (annotations.length === 0) return;
    pushHistory([]);
    setAnnotations([]);
    setSelectedId(null);
  };

  const handleLoadDefaults = () => {
    if (defaultPresetAnnotations.length > 0) {
      const fresh = JSON.parse(JSON.stringify(defaultPresetAnnotations));
      pushHistory(fresh);
      setAnnotations(fresh);
      setSelectedId(null);
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedId) return;
    const filtered = annotations.filter((a) => a.id !== selectedId);
    pushHistory(filtered);
    setAnnotations(filtered);
    setSelectedId(null);
  };

  // Keyboard shortcut listener for Delete/Backspace/Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId && !(e.target instanceof HTMLInputElement)) {
          handleDeleteSelected();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedId, annotations]);

  // Pointer Down handler
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return; // only primary click
    const coords = getPercentageCoords(e);

    // If tool is 'select', check if we clicked on an existing annotation or control handle
    if (tool === 'select') {
      if (selectedId) {
        const selected = annotations.find((a) => a.id === selectedId);
        if (selected && selected.type === 'arrow') {
          // Check proximity to arrow start or end point
          const distStart = Math.hypot(coords.x - selected.x, coords.y - selected.y);
          const distEnd = Math.hypot(coords.x - (selected.endX ?? selected.x), coords.y - (selected.endY ?? selected.y));
          if (distEnd < 4) {
            setIsInteracting(true);
            setInteractionMode('reaim-arrow-end');
            setDragStartCoords(coords);
            setInitialItemState({ ...selected });
            return;
          }
          if (distStart < 4) {
            setIsInteracting(true);
            setInteractionMode('reaim-arrow-start');
            setDragStartCoords(coords);
            setInitialItemState({ ...selected });
            return;
          }
        }
      }

      // Find topmost annotation clicked
      const clicked = [...annotations].reverse().find((ann) => {
        if (ann.type === 'circle' || ann.type === 'rectangle') {
          const w = ann.width ?? 10;
          const h = ann.height ?? 10;
          return (
            coords.x >= ann.x - 2 &&
            coords.x <= ann.x + w + 2 &&
            coords.y >= ann.y - 2 &&
            coords.y <= ann.y + h + 2
          );
        } else if (ann.type === 'arrow') {
          const x1 = ann.x;
          const y1 = ann.y;
          const x2 = ann.endX ?? ann.x;
          const y2 = ann.endY ?? ann.y;
          // Distance from point to line segment
          const l2 = Math.hypot(x2 - x1, y2 - y1) ** 2;
          if (l2 === 0) return Math.hypot(coords.x - x1, coords.y - y1) < 4;
          let t = ((coords.x - x1) * (x2 - x1) + (coords.y - y1) * (y2 - y1)) / l2;
          t = Math.max(0, Math.min(1, t));
          const px = x1 + t * (x2 - x1);
          const py = y1 + t * (y2 - y1);
          return Math.hypot(coords.x - px, coords.y - py) < 4;
        }
        return false;
      });

      if (clicked) {
        setSelectedId(clicked.id);
        setIsInteracting(true);
        setInteractionMode('moving');
        setDragStartCoords(coords);
        setInitialItemState({ ...clicked });
      } else {
        setSelectedId(null);
      }
      return;
    }

    // Otherwise, we are drawing a new shape/arrow
    const newId = `ann-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setIsInteracting(true);
    setInteractionMode('drawing');
    setDragStartCoords(coords);

    if (tool === 'circle') {
      setCurrentDraft({
        id: newId,
        type: 'circle',
        x: coords.x,
        y: coords.y,
        width: 0,
        height: 0,
        color,
        strokeWidth,
      });
    } else if (tool === 'arrow') {
      setCurrentDraft({
        id: newId,
        type: 'arrow',
        x: coords.x,
        y: coords.y,
        endX: coords.x,
        endY: coords.y,
        color,
        strokeWidth,
      });
    } else if (tool === 'rectangle') {
      setCurrentDraft({
        id: newId,
        type: 'rectangle',
        x: coords.x,
        y: coords.y,
        width: 0,
        height: 0,
        color,
        strokeWidth,
      });
    } else if (tool === 'pen') {
      setCurrentDraft({
        id: newId,
        type: 'pen',
        x: coords.x,
        y: coords.y,
        points: [coords],
        color,
        strokeWidth,
      });
    } else if (tool === 'text') {
      const label = window.prompt('Enter label text:', 'Defect');
      if (label && label.trim()) {
        const textAnn: ImageAnnotation = {
          id: newId,
          type: 'text',
          x: coords.x,
          y: coords.y,
          text: label.trim(),
          color,
          strokeWidth,
        };
        const updated = [...annotations, textAnn];
        setAnnotations(updated);
        pushHistory(updated);
        setSelectedId(newId);
        setTool('select');
      }
      setIsInteracting(false);
      setInteractionMode(null);
    }
  };

  // Pointer Move handler
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isInteracting) return;
    const coords = getPercentageCoords(e);

    if (interactionMode === 'drawing' && currentDraft && dragStartCoords) {
      if (currentDraft.type === 'circle' || currentDraft.type === 'rectangle') {
        const minX = Math.min(dragStartCoords.x, coords.x);
        const minY = Math.min(dragStartCoords.y, coords.y);
        const w = Math.abs(coords.x - dragStartCoords.x);
        const h = Math.abs(coords.y - dragStartCoords.y);
        setCurrentDraft({
          ...currentDraft,
          x: minX,
          y: minY,
          width: w,
          height: h,
        });
      } else if (currentDraft.type === 'arrow') {
        setCurrentDraft({
          ...currentDraft,
          endX: coords.x,
          endY: coords.y,
        });
      } else if (currentDraft.type === 'pen') {
        const pts = currentDraft.points ? [...currentDraft.points, coords] : [coords];
        setCurrentDraft({
          ...currentDraft,
          points: pts,
        });
      }
    } else if (interactionMode === 'moving' && selectedId && initialItemState && dragStartCoords) {
      const dx = coords.x - dragStartCoords.x;
      const dy = coords.y - dragStartCoords.y;

      setAnnotations((prev) =>
        prev.map((a) => {
          if (a.id !== selectedId) return a;
          if (a.type === 'arrow') {
            const startX = Math.max(0, Math.min(100, (initialItemState.x ?? 0) + dx));
            const startY = Math.max(0, Math.min(100, (initialItemState.y ?? 0) + dy));
            const endX = Math.max(0, Math.min(100, (initialItemState.endX ?? 0) + dx));
            const endY = Math.max(0, Math.min(100, (initialItemState.endY ?? 0) + dy));
            return { ...a, x: startX, y: startY, endX, endY };
          }
          const nextX = Math.max(0, Math.min(100 - (a.width ?? 5), (initialItemState.x ?? 0) + dx));
          const nextY = Math.max(0, Math.min(100 - (a.height ?? 5), (initialItemState.y ?? 0) + dy));
          return { ...a, x: nextX, y: nextY };
        })
      );
    } else if (interactionMode === 'reaim-arrow-end' && selectedId) {
      setAnnotations((prev) =>
        prev.map((a) => (a.id === selectedId ? { ...a, endX: coords.x, endY: coords.y } : a))
      );
    } else if (interactionMode === 'reaim-arrow-start' && selectedId) {
      setAnnotations((prev) =>
        prev.map((a) => (a.id === selectedId ? { ...a, x: coords.x, y: coords.y } : a))
      );
    }
  };

  // Pointer Up handler
  const handlePointerUp = () => {
    if (!isInteracting) return;

    if (interactionMode === 'drawing' && currentDraft) {
      let isValid = false;
      if (currentDraft.type === 'circle' || currentDraft.type === 'rectangle') {
        isValid = (currentDraft.width ?? 0) > 1.5 && (currentDraft.height ?? 0) > 1.5;
      } else if (currentDraft.type === 'arrow') {
        const len = Math.hypot(
          (currentDraft.endX ?? 0) - currentDraft.x,
          (currentDraft.endY ?? 0) - currentDraft.y
        );
        isValid = len > 2;
      } else if (currentDraft.type === 'pen') {
        isValid = (currentDraft.points?.length ?? 0) > 2;
      }

      if (isValid) {
        const next = [...annotations, currentDraft];
        setAnnotations(next);
        pushHistory(next);
        setSelectedId(currentDraft.id);
        setTool('select');
      }
      setCurrentDraft(null);
    } else if (
      interactionMode === 'moving' ||
      interactionMode === 'reaim-arrow-start' ||
      interactionMode === 'reaim-arrow-end'
    ) {
      pushHistory(annotations);
    }

    setIsInteracting(false);
    setInteractionMode(null);
    setDragStartCoords(null);
    setInitialItemState(null);
  };

  // Save changes
  const handleSaveAndApply = () => {
    onSave(annotations);
    onClose();
  };

  if (!isOpen) return null;

  // Selected item reference for property inspection
  const selectedItem = selectedId ? annotations.find((a) => a.id === selectedId) : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex flex-col items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#1B365D] text-white px-5 py-3 flex items-center justify-between border-b border-[#2C4875] flex-none">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-300">
              <Pencil className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm sm:text-base leading-tight">
                {imageTitle}
              </h3>
              <p className="text-[11px] text-slate-200">
                Interactive markup studio: choose shapes, circles, and pointer arrows to mark defect areas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 text-slate-100 font-semibold">
              {annotations.length} mark{annotations.length === 1 ? '' : 's'} placed
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-white/20 text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 flex-none">
          {/* Tool Selector */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setTool('select');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tool === 'select'
                  ? 'bg-[#1B365D] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Select, move, or adjust placed marks"
            >
              <MousePointer className="w-3.5 h-3.5" />
              <span>Select</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTool('circle');
                setSelectedId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tool === 'circle'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Draw circle / oval around defect"
            >
              <Circle className="w-3.5 h-3.5" />
              <span>Circle</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTool('arrow');
                setSelectedId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tool === 'arrow'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Draw pointer arrow pointing towards defect"
            >
              <MoveUpRight className="w-3.5 h-3.5" />
              <span>Arrow</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTool('rectangle');
                setSelectedId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tool === 'rectangle'
                  ? 'bg-[#1B365D] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Draw rectangle frame"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Box</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTool('pen');
                setSelectedId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tool === 'pen'
                  ? 'bg-[#1B365D] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Freehand sketch"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Pen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTool('text');
                setSelectedId(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tool === 'text'
                  ? 'bg-[#1B365D] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Add text note"
            >
              <Type className="w-3.5 h-3.5" />
              <span>Text</span>
            </button>
          </div>

          {/* Color & Stroke Controls */}
          <div className="flex items-center gap-3">
            {/* Color Swatches */}
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
              {COLOR_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => {
                    setColor(p.value);
                    if (selectedId) {
                      setAnnotations((prev) =>
                        prev.map((a) => (a.id === selectedId ? { ...a, color: p.value } : a))
                      );
                      pushHistory(
                        annotations.map((a) => (a.id === selectedId ? { ...a, color: p.value } : a))
                      );
                    }
                  }}
                  className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                    color === p.value
                      ? 'scale-110 shadow-xs border-slate-900 ring-2 ring-slate-400'
                      : 'border-slate-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: p.value }}
                  title={p.label}
                />
              ))}
            </div>

            {/* Stroke Thickness */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
              {STROKE_WIDTHS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => {
                    setStrokeWidth(s.value);
                    if (selectedId) {
                      setAnnotations((prev) =>
                        prev.map((a) => (a.id === selectedId ? { ...a, strokeWidth: s.value } : a))
                      );
                      pushHistory(
                        annotations.map((a) =>
                          a.id === selectedId ? { ...a, strokeWidth: s.value } : a
                        )
                      );
                    }
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                    strokeWidth === s.value
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons: Undo, Delete, Load Reference Defaults, Clear */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={annotations.length === 0}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Undo last action"
            >
              <Undo2 className="w-4 h-4" />
            </button>

            {selectedId && (
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer transition-colors"
                title="Delete selected mark"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}

            {defaultPresetAnnotations.length > 0 && (
              <button
                type="button"
                onClick={handleLoadDefaults}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold cursor-pointer transition-colors"
                title="Reset to reference 3 red circles and pointer arrows"
              >
                <Target className="w-3.5 h-3.5 text-blue-600" />
                <span>Load Reference Marks</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClearAll}
              disabled={annotations.length === 0}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Clear all marks from photo"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 bg-slate-900/95 overflow-hidden flex items-center justify-center p-3 select-none relative">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative max-w-full max-h-full aspect-4/3 flex items-center justify-center shadow-2xl rounded overflow-hidden touch-none ${
              tool === 'select' ? 'cursor-default' : 'cursor-crosshair'
            }`}
            style={{ width: '800px', height: '600px', maxHeight: '100%' }}
          >
            {/* Base Image */}
            <img
              src={imageUrl}
              alt="Annotation Target"
              className="w-full h-full object-contain pointer-events-none select-none"
              draggable={false}
            />

            {/* SVG Interaction & Annotation Layer */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                {COLOR_PRESETS.map((col) => {
                  const mId = `editor-arrow-${col.value.replace('#', '')}`;
                  return (
                    <marker
                      key={mId}
                      id={mId}
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={col.value} />
                    </marker>
                  );
                })}
              </defs>

              {/* Placed Annotations */}
              {annotations.map((ann) => {
                const isSelected = ann.id === selectedId;
                const strokeCol = ann.color || '#ED1B34';
                const strokeW = (ann.strokeWidth || 3.5) * 0.16;
                const markerId = `editor-arrow-${strokeCol.replace('#', '')}`;

                return (
                  <g key={ann.id}>
                    {ann.type === 'circle' && (
                      <>
                        <ellipse
                          cx={ann.x + (ann.width ?? 10) / 2}
                          cy={ann.y + (ann.height ?? 10) / 2}
                          rx={Math.max(0.5, (ann.width ?? 10) / 2)}
                          ry={Math.max(0.5, (ann.height ?? 10) / 2)}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={strokeW}
                        />
                        {isSelected && (
                          <rect
                            x={ann.x - 0.8}
                            y={ann.y - 0.8}
                            width={(ann.width ?? 10) + 1.6}
                            height={(ann.height ?? 10) + 1.6}
                            fill="none"
                            stroke="#3B82F6"
                            strokeWidth={0.35}
                            strokeDasharray="1,1"
                          />
                        )}
                      </>
                    )}

                    {ann.type === 'arrow' && (
                      <>
                        <line
                          x1={ann.x}
                          y1={ann.y}
                          x2={ann.endX ?? ann.x}
                          y2={ann.endY ?? ann.y}
                          stroke={strokeCol}
                          strokeWidth={strokeW}
                          markerEnd={`url(#${markerId})`}
                          strokeLinecap="round"
                        />
                        {isSelected && (
                          <>
                            {/* Start Handle (Aim start) */}
                            <circle
                              cx={ann.x}
                              cy={ann.y}
                              r={1.4}
                              fill="#3B82F6"
                              stroke="#FFFFFF"
                              strokeWidth={0.4}
                            />
                            {/* End Handle (Aim target) */}
                            <circle
                              cx={ann.endX ?? ann.x}
                              cy={ann.endY ?? ann.y}
                              r={1.6}
                              fill="#EF4444"
                              stroke="#FFFFFF"
                              strokeWidth={0.4}
                            />
                          </>
                        )}
                      </>
                    )}

                    {ann.type === 'rectangle' && (
                      <>
                        <rect
                          x={ann.x}
                          y={ann.y}
                          width={ann.width ?? 10}
                          height={ann.height ?? 10}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={strokeW}
                          rx={0.5}
                        />
                        {isSelected && (
                          <rect
                            x={ann.x - 0.8}
                            y={ann.y - 0.8}
                            width={(ann.width ?? 10) + 1.6}
                            height={(ann.height ?? 10) + 1.6}
                            fill="none"
                            stroke="#3B82F6"
                            strokeWidth={0.35}
                            strokeDasharray="1,1"
                          />
                        )}
                      </>
                    )}

                    {ann.type === 'pen' && ann.points && (
                      <path
                        d={ann.points.reduce(
                          (acc, p, idx) => (idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
                          ''
                        )}
                        fill="none"
                        stroke={strokeCol}
                        strokeWidth={strokeW}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {ann.type === 'text' && ann.text && (
                      <text
                        x={ann.x}
                        y={ann.y}
                        fill={strokeCol}
                        fontSize={Math.max(2.5, (ann.strokeWidth || 3.5) * 0.9)}
                        fontWeight="bold"
                        dominantBaseline="hanging"
                        className="select-none font-sans"
                      >
                        {ann.text}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Temporary In-Progress Draft */}
              {currentDraft && (
                <g>
                  {currentDraft.type === 'circle' && (
                    <ellipse
                      cx={currentDraft.x + (currentDraft.width ?? 0) / 2}
                      cy={currentDraft.y + (currentDraft.height ?? 0) / 2}
                      rx={(currentDraft.width ?? 0) / 2}
                      ry={(currentDraft.height ?? 0) / 2}
                      fill="none"
                      stroke={currentDraft.color || color}
                      strokeWidth={(currentDraft.strokeWidth || strokeWidth) * 0.16}
                      strokeDasharray="2,1"
                    />
                  )}
                  {currentDraft.type === 'arrow' && (
                    <line
                      x1={currentDraft.x}
                      y1={currentDraft.y}
                      x2={currentDraft.endX ?? currentDraft.x}
                      y2={currentDraft.endY ?? currentDraft.y}
                      stroke={currentDraft.color || color}
                      strokeWidth={(currentDraft.strokeWidth || strokeWidth) * 0.16}
                      markerEnd={`url(#editor-arrow-${(currentDraft.color || color).replace('#', '')})`}
                      strokeLinecap="round"
                    />
                  )}
                  {currentDraft.type === 'rectangle' && (
                    <rect
                      x={currentDraft.x}
                      y={currentDraft.y}
                      width={currentDraft.width ?? 0}
                      height={currentDraft.height ?? 0}
                      fill="none"
                      stroke={currentDraft.color || color}
                      strokeWidth={(currentDraft.strokeWidth || strokeWidth) * 0.16}
                      strokeDasharray="2,1"
                    />
                  )}
                  {currentDraft.type === 'pen' && currentDraft.points && (
                    <path
                      d={currentDraft.points.reduce(
                        (acc, p, idx) => (idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
                        ''
                      )}
                      fill="none"
                      stroke={currentDraft.color || color}
                      strokeWidth={(currentDraft.strokeWidth || strokeWidth) * 0.16}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between flex-none">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Guide:</span>
            <span>
              {tool === 'circle' && 'Click and drag on the photo to draw an oval/circle.'}
              {tool === 'arrow' && 'Click and drag from tail to head to point an arrow at the defect.'}
              {tool === 'rectangle' && 'Click and drag to frame an area with a box.'}
              {tool === 'select' && 'Click any placed mark to move it or drag arrow endpoints.'}
              {tool === 'pen' && 'Click and drag to sketch freehand marks.'}
              {tool === 'text' && 'Click anywhere to place a label text tag.'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAndApply}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save & Apply Annotations</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
