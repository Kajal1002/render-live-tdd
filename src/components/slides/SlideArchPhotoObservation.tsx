'use client';

import React from 'react';
import { Camera } from 'lucide-react';
import { SlideShell } from './SlideShell';
import { ArchPhotoObservationPage, ArchPhotoGridItem } from '@/lib/types';

interface SlideArchPhotoObservationProps {
  page: ArchPhotoObservationPage;
  pageNumber?: number;
  pageIndex?: number;
  totalPages?: number;
}

export function SlideArchPhotoObservation({
  page,
  pageNumber,
  totalPages,
}: SlideArchPhotoObservationProps) {
  const items = page.items || [];
  const totalItems = items.length;

  // Dynamically structure rows based on the REAL amount of images from the uploaded file
  const rows: ArchPhotoGridItem[][] = [];
  if (totalItems === 0) {
    // empty
  } else if (totalItems === 1) {
    rows.push(items);
  } else if (totalItems === 2) {
    // 2 images: 2 stacked rows on portrait page for large, crisp, uncompressed photos
    rows.push([items[0]]);
    rows.push([items[1]]);
  } else if (totalItems === 3) {
    // 3 images: 2 on top row, 1 centered on bottom row (prevents extreme tall vertical distortion)
    rows.push(items.slice(0, 2));
    rows.push(items.slice(2, 3));
  } else if (totalItems === 4) {
    // 4 images: 2x2 grid
    rows.push(items.slice(0, 2));
    rows.push(items.slice(2, 4));
  } else if (totalItems === 5) {
    // 5 images: 3 on top row, 2 centered on bottom row
    rows.push(items.slice(0, 3));
    rows.push(items.slice(3, 5));
  } else if (totalItems === 6) {
    // 6 images: 3x2 grid
    rows.push(items.slice(0, 3));
    rows.push(items.slice(3, 6));
  } else if (totalItems === 7) {
    rows.push(items.slice(0, 3));
    rows.push(items.slice(3, 5));
    rows.push(items.slice(5, 7));
  } else if (totalItems === 8) {
    rows.push(items.slice(0, 4));
    rows.push(items.slice(4, 8));
  } else {
    const c = page.gridCols || 3;
    for (let i = 0; i < totalItems; i += c) {
      rows.push(items.slice(i, i + c));
    }
  }

  const numRows = Math.max(rows.length, 1);
  const isTextOnly = items.length > 0 && items.every((it) => !it.imageUrl);

  return (
    <SlideShell
      sectionTitle="ARCHITECTURE & STRUCTURE"
      sectionNumber="03"
      slideSubtitle={page.heading}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full w-full pt-0.5 pb-1 select-none overflow-hidden">
        {/* Heading matching Reference PPTX */}
        <div className="mb-2 shrink-0 flex items-center justify-between">
          <h3 className="font-heading text-[16px] font-bold text-[#43637D] uppercase tracking-tight">
            {page.heading.endsWith(':') ? page.heading : `${page.heading}:`}
          </h3>
        </div>

        {/* Content: Executive Text Analysis Cards or Photo Grid Rows */}
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 text-slate-400 text-sm font-medium">
            No observation photographs uploaded for this page yet. Use Step 6 (Drawings &amp; Images) in the Input Wizard to upload images.
          </div>
        ) : isTextOnly ? (
          <div className="flex-1 flex flex-col justify-start gap-3.5 p-6 bg-slate-50 border border-slate-200/90 rounded-lg overflow-y-auto">
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="flex items-start gap-4 bg-white p-4 rounded-md border border-slate-200 shadow-xs"
              >
                <span className="shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-[#43637D] text-white font-bold text-xs shadow-xs">
                  {idx + 1}
                </span>
                <p className="text-[13.5px] leading-relaxed font-medium text-slate-800 pt-0.5">
                  {item.caption}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="flex-1 grid gap-y-2.5 w-full min-h-0"
            style={{
              gridTemplateRows: `repeat(${numRows}, minmax(0, 1fr))`,
            }}
          >
            {rows.map((rowItems, rIdx) => {
              // Group consecutive items in this row that share a spanned caption
              const groups: { items: ArchPhotoGridItem[]; sharedCaption: string | null }[] = [];
              let i = 0;
              while (i < rowItems.length) {
                const current = rowItems[i];
                const next = i + 1 < rowItems.length ? rowItems[i + 1] : null;
                if (
                  next &&
                  current.caption &&
                  current.caption.trim() !== '' &&
                  current.caption.trim() === next.caption.trim() &&
                  (current.spanTwoColumnsCaption || next.spanTwoColumnsCaption)
                ) {
                  const groupItems = [current, next];
                  let j = i + 2;
                  while (
                    j < rowItems.length &&
                    rowItems[j].caption?.trim() === current.caption.trim()
                  ) {
                    groupItems.push(rowItems[j]);
                    j++;
                  }
                  groups.push({
                    items: groupItems,
                    sharedCaption: current.caption,
                  });
                  i = j;
                } else {
                  groups.push({
                    items: [current],
                    sharedCaption: null,
                  });
                  i++;
                }
              }

              const rowColCount = rowItems.length;
              const isCenteredSingleInThree = rowColCount === 1 && totalItems === 3;
              const isSingleInTwo = rowColCount === 1 && totalItems === 2;
              const isOnlyOneImage = totalItems === 1;
              const isCenteredPairInFive = rowColCount === 2 && totalItems === 5;
              const isDrawingOrPlan =
                isOnlyOneImage ||
                /(?:Plan|Diagram|Layout|Elevation|Drawing|Allotment)/i.test(page.heading || '') ||
                /(?:Plan|Diagram|Layout|Elevation|Drawing)/i.test(page.category || '');

              return (
                <div
                  key={`row-${rIdx}`}
                  className={`grid gap-x-3.5 min-h-0 w-full ${
                    isOnlyOneImage
                      ? 'w-full h-full mx-auto my-auto flex-1'
                      : isCenteredSingleInThree
                      ? 'max-w-[calc(50%-7px)] mx-auto'
                      : isSingleInTwo
                      ? 'max-w-[700px] mx-auto'
                      : isCenteredPairInFive
                      ? 'max-w-[calc(66.666%-9px)] mx-auto'
                      : ''
                  }`}
                  style={{
                    gridTemplateColumns: `repeat(${rowColCount}, minmax(0, 1fr))`,
                  }}
                >
                  {groups.map((grp, gIdx) => {
                    const spanCount = grp.items.length;
                    if (grp.sharedCaption !== null && spanCount > 1) {
                      return (
                        <div
                          key={`grp-${rIdx}-${gIdx}`}
                          className="flex flex-col min-h-0 h-full"
                          style={{
                            gridColumn: `span ${spanCount} / span ${spanCount}`,
                          }}
                        >
                          <div
                            className="flex-1 grid gap-x-3.5 min-h-0 w-full"
                            style={{
                              gridTemplateColumns: `repeat(${spanCount}, minmax(0, 1fr))`,
                            }}
                          >
                            {grp.items.map((item) => (
                              <div
                                key={item.id}
                                className="relative w-full h-full min-h-0 overflow-hidden bg-white border border-slate-200/80 rounded-xs flex items-center justify-center"
                              >
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.caption || 'Observation Photo'}
                                    className={`w-full h-full ${isDrawingOrPlan ? 'object-contain bg-white' : 'object-cover'}`}
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                      const fb = e.currentTarget.parentElement?.querySelector('.img-fallback');
                                      if (fb) (fb as HTMLElement).style.display = 'flex';
                                    }}
                                  />
                                ) : null}
                                <div
                                  className="img-fallback w-full h-full flex flex-col items-center justify-center text-slate-400 p-3 text-center bg-slate-50"
                                  style={{ display: item.imageUrl ? 'none' : 'flex' }}
                                >
                                  <Camera className="w-7 h-7 text-slate-300 mb-1" />
                                  <span className="text-[11px] font-medium text-slate-500">Observation Photographic Evidence</span>
                                  <span className="text-[9.5px] text-slate-400 mt-0.5 line-clamp-2 max-w-[90%]">{item.caption || 'Field Survey Photo'}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                          {/* Spanned Grey Caption Bar */}
                          <div className="mt-1.5 bg-[#d9d9d9] px-3 py-1.5 text-[12px] leading-snug font-medium text-[#111827] text-center shrink-0 min-h-[28px] flex items-center justify-center whitespace-pre-line rounded-xs">
                            {grp.sharedCaption}
                          </div>
                        </div>
                      );
                    }

                    const item = grp.items[0];
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col min-h-0 h-full"
                      >
                        <div className="flex-1 relative w-full min-h-0 overflow-hidden bg-white border border-slate-200/80 rounded-xs flex items-center justify-center">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.caption || 'Observation Photo'}
                              className={`w-full h-full ${isDrawingOrPlan ? 'object-contain bg-white' : 'object-cover'}`}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const fb = e.currentTarget.parentElement?.querySelector('.img-fallback');
                                if (fb) (fb as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="img-fallback w-full h-full flex flex-col items-center justify-center text-slate-400 p-3 text-center bg-slate-50"
                            style={{ display: item.imageUrl ? 'none' : 'flex' }}
                          >
                            <Camera className="w-7 h-7 text-slate-300 mb-1" />
                            <span className="text-[11px] font-medium text-slate-500">Observation Photographic Evidence</span>
                            <span className="text-[9.5px] text-slate-400 mt-0.5 line-clamp-2 max-w-[90%]">{item.caption || 'Field Survey Photo'}</span>
                          </div>
                        </div>
                        {/* Individual Grey Caption Bar with observation written below the image */}
                        <div className="mt-1.5 bg-[#d9d9d9] px-3 py-1.5 text-[12px] leading-snug font-medium text-[#111827] text-left shrink-0 min-h-[28px] flex items-center whitespace-pre-line rounded-xs">
                          {item.caption || '—'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SlideShell>
  );
}
