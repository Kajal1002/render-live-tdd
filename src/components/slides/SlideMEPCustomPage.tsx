'use client';

import React from 'react';
import { SlideShell } from './SlideShell';
import { DynamicMepPage, MepPageBlock, MepImageGridLayout, MepPhotoItem } from '@/lib/types';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Info,
  Table as TableIcon,
  Image as ImageIcon,
  Activity,
} from 'lucide-react';

interface SlideMEPCustomPageProps {
  page: DynamicMepPage;
  sectionNumber?: string;
  pageNumber?: number;
  totalPages?: number;
}

export const SlideMEPCustomPage: React.FC<SlideMEPCustomPageProps> = ({
  page,
  sectionNumber = '04',
  pageNumber,
  totalPages,
}) => {
  const blocks = page.blocks || [];

  return (
    <SlideShell
      sectionNumber={sectionNumber}
      sectionTitle="MEP Services"
      slideSubtitle={page.subtitle ? `${page.title} — ${page.subtitle}` : page.title}
      pageNumber={pageNumber}
      totalPages={totalPages}
    >
      <div className="flex flex-col h-full space-y-3.5 font-sans select-none overflow-hidden justify-between">
        {blocks.map((block, idx) => (
          <MepBlockRenderer
            key={block.id || idx}
            block={block}
            blockCount={blocks.length}
            pageLayout={page.imageGridLayout}
          />
        ))}

        {blocks.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50/60">
            <FileText className="w-10 h-10 text-slate-400 mb-2" />
            <h4 className="font-heading text-base font-bold text-slate-700">Empty MEP Consultant Page</h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Add images with descriptions, tables, graphs, paragraphs, or bullet points in the MEP Wizard.
            </p>
          </div>
        )}
      </div>
    </SlideShell>
  );
};

// Renders image blocks supporting customizable grid layouts
const renderImageBlock = (block: MepPageBlock, pageLayout?: MepImageGridLayout) => {
  const photos: MepPhotoItem[] =
    block.photos && block.photos.length > 0
      ? block.photos
      : block.imageUrl
      ? [
          {
            id: 'photo-1',
            imageUrl: block.imageUrl,
            caption: block.imageCaption || '',
            description: block.imageDescription || '',
            badge: block.badge,
          },
        ]
      : [];

  const effectiveGrid: MepImageGridLayout =
    block.gridLayout ||
    pageLayout ||
    (block.type === 'photo_grid'
      ? (photos.length > 2 ? '4_col_grid' : '2_col')
      : (photos.length > 1 ? '2_col' : '1_col_split'));

  const title = block.title;
  const badge = block.badge || photos[0]?.badge;

  // 1 Image: Split (Photo on Left, Description on Right)
  if (effectiveGrid === '1_col_split') {
    const p = photos[0] || { imageUrl: '', caption: '', description: '' };
    return (
      <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5 flex-none">
        {title && (
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {title}
              </h3>
            </div>
            {badge && (
              <span className="text-[11px] font-bold text-[#43637d] bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
                {badge}
              </span>
            )}
          </div>
        )}
        <div className="grid grid-cols-12 gap-4 items-center">
          {p.imageUrl && (
            <div className="col-span-5 h-[175px] max-h-[175px] bg-slate-900 rounded-lg overflow-hidden border border-slate-300 shadow-2xs flex-none">
              <img src={p.imageUrl} alt={p.caption || title || 'Site Photograph'} className="w-full h-full object-cover" />
            </div>
          )}
          <div className={p.imageUrl ? 'col-span-7 space-y-2' : 'col-span-12 space-y-2'}>
            {p.caption && (
              <p className="font-heading text-[13.5px] font-bold text-slate-900 leading-snug">
                {p.caption}
              </p>
            )}
            {p.description && (
              <p className="text-[12.8px] sm:text-[13px] leading-[1.68] text-slate-700 whitespace-pre-line font-normal">
                {p.description}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 1 Image: Full Width Banner (Description Below)
  if (effectiveGrid === '1_col_full') {
    const p = photos[0] || { imageUrl: '', caption: '', description: '' };
    return (
      <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5 flex-none">
        {title && (
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {title}
              </h3>
            </div>
            {badge && (
              <span className="text-[11px] font-bold text-[#43637d] bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
                {badge}
              </span>
            )}
          </div>
        )}
        {p.imageUrl && (
          <div className="w-full h-[215px] max-h-[215px] bg-slate-900 rounded-lg overflow-hidden border border-slate-300 shadow-2xs">
            <img src={p.imageUrl} alt={p.caption || 'Site Photograph'} className="w-full h-full object-cover" />
          </div>
        )}
        {(p.caption || p.description) && (
          <div className="space-y-1 pt-0.5">
            {p.caption && (
              <p className="font-heading text-[13.5px] font-bold text-slate-900 leading-snug">
                {p.caption}
              </p>
            )}
            {p.description && (
              <p className="text-[12.8px] sm:text-[13px] leading-[1.68] text-slate-700 whitespace-pre-line font-normal">
                {p.description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  // Multi-photo grids: 2_col, 3_col, 4_col_grid, 4_col_row
  let gridColsClass = 'grid-cols-2';
  let imgHeightClass = 'h-32';
  if (effectiveGrid === '3_col') {
    gridColsClass = 'grid-cols-3';
    imgHeightClass = 'h-28';
  } else if (effectiveGrid === '4_col_row') {
    gridColsClass = 'grid-cols-4';
    imgHeightClass = 'h-24';
  } else if (effectiveGrid === '4_col_grid') {
    gridColsClass = 'grid-cols-2';
    imgHeightClass = 'h-28';
  }

  return (
    <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5 flex-none">
      {title && (
        <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
            <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
              {title}
            </h3>
          </div>
          {badge && (
            <span className="text-[11px] font-bold text-[#43637d] bg-[#43637d]/10 px-2.5 py-0.5 rounded border border-[#43637d]/30">
              {badge}
            </span>
          )}
        </div>
      )}

      <div className={`grid ${gridColsClass} gap-3`}>
        {photos.map((p, pIdx) => (
          <div key={p.id || pIdx} className="bg-slate-50/80 rounded-lg border border-slate-200 p-2.5 space-y-2 flex flex-col justify-between">
            <div className={`${imgHeightClass} bg-slate-900 rounded-md overflow-hidden border border-slate-300 shadow-2xs relative`}>
              <img src={p.imageUrl} alt={p.caption} className="w-full h-full object-cover" />
              {p.badge && (
                <span className="absolute top-1 right-1 text-[9.5px] font-bold bg-[#1B2A4A]/85 text-white px-1.5 py-0.5 rounded shadow">
                  {p.badge}
                </span>
              )}
            </div>
            <div className="space-y-1">
              <p className="font-heading text-[12.5px] font-bold text-slate-900 leading-tight">
                {p.caption}
              </p>
              {p.description && (
                <p className="text-[11.5px] text-slate-600 leading-relaxed font-normal">
                  {p.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Renders individual block types
const MepBlockRenderer: React.FC<{
  block: MepPageBlock;
  blockCount: number;
  pageLayout?: MepImageGridLayout;
}> = ({ block, blockCount, pageLayout }) => {
  switch (block.type) {
    case 'paragraph':
      return (
        <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex-none">
          {block.title && (
            <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {block.title}
              </h3>
            </div>
          )}
          {block.text && (
            <p className="text-[13px] sm:text-[13.5px] leading-[1.7] text-slate-800 font-normal whitespace-pre-line">
              {block.text}
            </p>
          )}
          {block.highlightText && (
            <div
              className={`border-l-4 py-2 px-3.5 rounded-md border-t border-r border-b text-[13px] font-bold leading-snug ${
                block.highlightType === 'warning'
                  ? 'border-red-600 bg-red-50/95 text-red-700 border-red-200'
                  : block.highlightType === 'success'
                  ? 'border-emerald-600 bg-emerald-50/95 text-emerald-800 border-emerald-200'
                  : 'border-[#43637d] bg-slate-50/95 text-[#43637d] border-slate-200'
              }`}
            >
              {block.highlightText}
            </div>
          )}
        </div>
      );

    case 'bullet_points':
      return (
        <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex-none">
          {block.title && (
            <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {block.title}
              </h3>
            </div>
          )}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="text-[13px] sm:text-[13.5px] text-slate-800 space-y-2 pl-2 font-normal leading-relaxed">
              {block.bullets.map((b, bIdx) => (
                <li key={bIdx} className="flex items-start space-x-2.5">
                  <span className="font-bold text-[#C8962E] text-base shrink-0 leading-snug">•</span>
                  <span className="font-medium text-slate-800">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      );

    case 'image':
    case 'photo_grid':
      return renderImageBlock(block, pageLayout);

    case 'table':
      const headers = block.tableHeaders || ['System / Item', 'Specification', 'Capacity / Rating', 'Status'];
      const rows = block.tableRows || [];
      return (
        <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2 flex-none">
          {block.title && (
            <div className="flex items-center gap-2 border-b border-slate-100 pb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {block.title}
              </h3>
            </div>
          )}

          <div className="overflow-hidden border border-slate-300 rounded-lg shadow-2xs bg-white">
            <table className="w-full text-left border-collapse text-[12px] sm:text-[12.5px]">
              <thead>
                <tr className="bg-[#43637d] text-white font-extrabold border-b-2 border-[#C8962E]">
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="py-2.5 px-3 border-r border-slate-300/40 last:border-r-0">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2 px-3 border-r last:border-r-0 border-slate-200 ${
                          cIdx === 0 ? 'font-bold text-slate-900' : 'font-medium text-slate-800'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {block.tableNote && (
            <p className="text-[11.5px] text-slate-600 italic leading-relaxed pt-0.5">
              {block.tableNote}
            </p>
          )}
        </div>
      );

    case 'graph_image':
      return (
        <div className="p-4 sm:p-4.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5 flex-none">
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8962E] shrink-0" />
              <h3 className="font-heading text-[15.5px] font-extrabold text-[#43637d] tracking-tight">
                {block.title || 'Technical Waveform / Graph Analysis'}
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">Site Measurement</span>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center">
            {block.graphImageUrl && (
              <div className="col-span-6 h-36 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 shadow-2xs flex items-center justify-center">
                <img src={block.graphImageUrl} alt={block.graphTitle || 'Graph'} className="w-full h-full object-contain" />
              </div>
            )}
            <div className={block.graphImageUrl ? 'col-span-6 space-y-2' : 'col-span-12 space-y-2'}>
              {block.graphTitle && (
                <p className="font-heading text-[13.5px] font-bold text-slate-900">{block.graphTitle}</p>
              )}
              {block.graphDescription && (
                <p className="text-[12px] text-slate-700 leading-relaxed">{block.graphDescription}</p>
              )}
              {block.graphMetrics && block.graphMetrics.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {block.graphMetrics.map((m, mIdx) => (
                    <span key={mIdx} className="bg-slate-100 border border-slate-300 text-slate-800 text-[11px] px-2 py-0.5 rounded font-mono">
                      <span className="text-slate-500 font-sans">{m.label}: </span>
                      <strong className="text-[#43637d]">{m.value}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
};
