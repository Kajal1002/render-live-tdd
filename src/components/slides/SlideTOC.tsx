import React from 'react';
import { SlideShell } from './SlideShell';
import { ProjectMetadata } from '@/lib/types';
import {
  Building2,
  ShieldCheck,
  Layers,
  Cpu,
  Calculator,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';

export interface ActiveSectionInfo {
  sectionIndex: number;
  sectionNum: string;
  key: string;
  title: string;
  subtitle: string;
  summaryPoints: string[];
  iconType: string;
}

export function getActiveSections(selectedSections: string[] = []): ActiveSectionInfo[] {
  const sec = selectedSections || [];
  const definitions: Array<{
    key: string;
    title: string;
    subtitle: string;
    iconType: string;
    getPoints: (s: string[]) => string[];
  }> = [
    {
      key: 'brief_scope',
      title: 'Project Brief & Scope of Work',
      subtitle: 'Executive Assignment Context & Site Connectivity',
      iconType: 'building',
      getPoints: (s) => {
        const pts: string[] = [];
        if (s.includes('01_brief_scope')) {
          pts.push('Executive Assignment Context & Physical Specs');
          pts.push('Built-Up Area (BUA) Floor Schedule');
        }
        if (s.includes('01_connectivity')) {
          pts.push('Road & Metro Transit Connectivity');
        }
        if (s.includes('01_timeline')) {
          pts.push('Historical Satellite Timeline (Google Imagery)');
        }
        return pts;
      },
    },
    {
      key: 'exec_summary',
      title: 'Executive Summary',
      subtitle: 'Critical Engineering Audit & Risk Matrix',
      iconType: 'shield',
      getPoints: (s) => {
        if (!s.includes('02_exec_summary')) return [];
        return [
          'Civil & Architectural Critical Findings',
          'MEP & Life Safety Findings',
          'Risk Severity Ratings (High / Med / Low)',
          'Statutory NOC Approvals Ledger',
        ];
      },
    },
    {
      key: 'architecture',
      title: 'Architecture & Structure',
      subtitle: 'Civil Defect Register & Accessibility Audit',
      iconType: 'layers',
      getPoints: (s) => {
        const pts: string[] = [];
        if (s.includes('03_architecture')) {
          pts.push('Photographic Defect Register');
          pts.push('Settlement & Waterproofing Snags');
          pts.push('Defect Rectification & Action Plan');
        }
        if (s.includes('03_accessibility')) {
          pts.push('Universal Accessibility (NBC 2016)');
        }
        return pts;
      },
    },
    {
      key: 'mep',
      title: 'MEP Services',
      subtitle: 'Electrical, HVAC, Fire & Vertical Transportation',
      iconType: 'cpu',
      getPoints: (s) => {
        const pts: string[] = [];
        if (s.includes('04_mep_electrical')) {
          pts.push('HT/LT Substations & Power Quality');
        }
        if (s.includes('04_mep_hvac')) {
          pts.push('HVAC Water-Cooled Chillers & AHUs');
        }
        if (s.includes('04_mep_fire')) {
          pts.push('Fire Hydrants, Sprinklers & Alarms');
        }
        if (s.includes('04_mep_lifts')) {
          pts.push('Elevator & Escalator Safety Audit');
        }
        if (s.includes('04_amc_records')) {
          pts.push('AMC Maintenance Contracts & Compliance');
        }
        if (s.includes('04_building_compliance')) {
          pts.push('Building Compliance & Statutory Approvals Matrix');
        }
        return pts;
      },
    },
    {
      key: 'cost_assessment',
      title: 'Cost Assessment',
      subtitle: 'CAPEX Budget & Defect Rectification Schedule',
      iconType: 'calculator',
      getPoints: (s) => {
        if (!s.includes('05_cost_assessment')) return [];
        return [
          'Immediate High-Risk Rectifications',
          '1–3 Year Planned Maintenance CAPEX',
          'Trade-Wise Cost Breakdown (INR)',
          'Budget Projections & Tender Estimates',
        ];
      },
    },
    {
      key: 'abbreviations',
      title: 'Abbreviations',
      subtitle: 'Technical Terminology & Engineering Standards',
      iconType: 'book',
      getPoints: (s) => {
        if (!s.includes('06_abbreviations')) return [];
        return [
          'Civil & Statutory Acronyms',
          'MEP & HVAC Engineering Terms',
          'NBC 2016, ASHRAE & IS Norms',
          'Standard Engineering Terminology',
        ];
      },
    },
  ];

  const active: ActiveSectionInfo[] = [];
  let counter = 1;

  definitions.forEach((def) => {
    const pts = def.getPoints(sec);
    if (pts.length > 0) {
      active.push({
        sectionIndex: counter,
        sectionNum: counter < 10 ? `0${counter}` : `${counter}`,
        key: def.key,
        title: def.title,
        subtitle: def.subtitle,
        summaryPoints: pts,
        iconType: def.iconType,
      });
      counter++;
    }
  });

  return active;
}

interface SlideTOCProps {
  pageNumber?: number;
  totalPages?: number;
  selectedSections: string[];
  metadata?: ProjectMetadata;
}

export const SlideTOC: React.FC<SlideTOCProps> = ({
  pageNumber,
  totalPages,
  selectedSections,
  metadata,
}) => {
  const activeSections = getActiveSections(selectedSections);
  const hasCustomBanner = Boolean(
    metadata?.tocPhotoUrl && !metadata.tocPhotoUrl.includes('/sample-media/')
  );

  const cols = activeSections.length <= 6 ? 3 : 4;
  const sectionRows: ActiveSectionInfo[][] = [];
  for (let i = 0; i < activeSections.length; i += cols) {
    sectionRows.push(activeSections.slice(i, i + cols));
  }

  return (
    <SlideShell
      sectionTitle="Contents"
      slideSubtitle="Table of Contents"
      pageNumber={pageNumber}
      totalPages={totalPages}
      hideHeader={true}
    >
      <div className="flex flex-col h-full bg-white font-sans">
        {/* Top Visual Banner (Clean, full-width, zero overlaid badges/text) */}
        {hasCustomBanner ? (
          <div className="w-full h-[380px] overflow-hidden flex-none border-b-[3px] border-[#C8962E] shadow-xs">
            <img
              src={metadata?.tocPhotoUrl}
              alt="Contents Banner"
              className="w-full h-full object-cover"
              crossOrigin="anonymous"
            />
          </div>
        ) : (
          <div className="w-full h-[270px] bg-gradient-to-r from-[#162338] via-[#1B2A4A] to-[#43637D] relative overflow-hidden flex-none border-b-4 border-[#C8962E]">
            <div
              className="absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage: 'radial-gradient(#ffffff 1.2px, transparent 1.2px)',
                backgroundSize: '22px 22px',
              }}
            />
          </div>
        )}

        {/* Clean Minimal Contents Body */}
        <div className="flex-1 px-10 pt-14 pb-10 flex flex-col justify-start">
          <div className="mb-12">
            <h2 className="font-heading text-[46px] font-light tracking-tight text-[#1B2A4A] leading-none">
              Contents
            </h2>
            <div className="w-18 h-[3px] bg-[#C8962E] mt-3.5" />
          </div>

          <div className="flex flex-col">
            {sectionRows.map((row, rowIdx) => (
              <React.Fragment key={rowIdx}>
                {rowIdx > 0 && (
                  <div className="w-full border-t border-[#1B2A4A]/25 my-12" />
                )}
                <div
                  className={`grid ${
                    cols === 3 ? 'grid-cols-3 gap-x-12' : 'grid-cols-4 gap-x-8'
                  } items-start`}
                >
                  {row.map((sec) => (
                    <div key={sec.key} className="flex flex-col items-start">
                      <span className="font-heading text-[42px] font-bold text-[#1B2A4A] leading-none tracking-tight">
                        {sec.sectionNum}
                      </span>
                      <div className="w-8 h-[2.5px] bg-[#C8962E] mt-3 mb-3.5" />
                      <h3 className="font-sans text-[17px] font-medium text-[#1B2A4A] leading-snug">
                        {sec.title}
                      </h3>
                    </div>
                  ))}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </SlideShell>
  );
};
