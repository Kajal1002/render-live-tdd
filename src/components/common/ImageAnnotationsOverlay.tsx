'use client';

import React from 'react';
import { ImageAnnotation } from '@/lib/types';

interface ImageAnnotationsOverlayProps {
  annotations?: ImageAnnotation[];
  show?: boolean;
  className?: string;
  strokeScale?: number;
}

export const ImageAnnotationsOverlay: React.FC<ImageAnnotationsOverlayProps> = ({
  annotations = [],
  show = true,
  className = '',
  strokeScale = 1,
}) => {
  if (!show || !annotations || annotations.length === 0) return null;

  // Collect unique colors for markers
  const uniqueColors = Array.from(
    new Set(annotations.map((a) => a.color || '#ED1B34'))
  );

  return (
    <svg
      className={`absolute inset-0 w-full h-full pointer-events-none z-10 ${className}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <defs>
        {uniqueColors.map((col, idx) => {
          const markerId = `lux-arrow-marker-${col.replace('#', '')}-${idx}`;
          return (
            <marker
              key={markerId}
              id={markerId}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={col} />
            </marker>
          );
        })}
      </defs>

      {annotations.map((ann, idx) => {
        const color = ann.color || '#ED1B34';
        const colorIdx = uniqueColors.indexOf(color);
        const markerId = `lux-arrow-marker-${color.replace('#', '')}-${colorIdx >= 0 ? colorIdx : 0}`;
        const baseWidth = ann.strokeWidth || 3.5;
        // In 0-100 viewBox, a stroke of 0.5 to 0.8 represents ~3px
        const svgStroke = Math.max(0.25, (baseWidth * 0.16) * strokeScale);

        switch (ann.type) {
          case 'circle': {
            const w = ann.width ?? 12;
            const h = ann.height ?? 12;
            const cx = ann.x + w / 2;
            const cy = ann.y + h / 2;
            const rx = Math.max(0.5, w / 2);
            const ry = Math.max(0.5, h / 2);
            return (
              <ellipse
                key={ann.id || `ann-circle-${idx}`}
                cx={cx}
                cy={cy}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={color}
                strokeWidth={svgStroke}
              />
            );
          }

          case 'arrow': {
            const x1 = ann.x;
            const y1 = ann.y;
            const x2 = ann.endX ?? ann.x;
            const y2 = ann.endY ?? ann.y;
            return (
              <line
                key={ann.id || `ann-arrow-${idx}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={color}
                strokeWidth={svgStroke}
                markerEnd={`url(#${markerId})`}
                strokeLinecap="round"
              />
            );
          }

          case 'rectangle': {
            const w = Math.max(1, ann.width ?? 10);
            const h = Math.max(1, ann.height ?? 10);
            return (
              <rect
                key={ann.id || `ann-rect-${idx}`}
                x={ann.x}
                y={ann.y}
                width={w}
                height={h}
                fill="none"
                stroke={color}
                strokeWidth={svgStroke}
                rx={0.5}
              />
            );
          }

          case 'pen': {
            if (!ann.points || ann.points.length < 2) return null;
            const d = ann.points.reduce((acc, pt, pIdx) => {
              return pIdx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
            }, '');
            return (
              <path
                key={ann.id || `ann-pen-${idx}`}
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={svgStroke}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          }

          case 'text': {
            if (!ann.text) return null;
            return (
              <text
                key={ann.id || `ann-text-${idx}`}
                x={ann.x}
                y={ann.y}
                fill={color}
                fontSize={Math.max(2, (ann.strokeWidth || 3.5) * 0.9)}
                fontWeight="bold"
                textAnchor="start"
                dominantBaseline="hanging"
                className="select-none font-sans"
              >
                {ann.text}
              </text>
            );
          }

          default:
            return null;
        }
      })}
    </svg>
  );
};
