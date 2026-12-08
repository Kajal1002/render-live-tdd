'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { sampleShipraMallReport } from '@/lib/sample-data';
import { FullTDDReport } from '@/lib/types';
import { DocumentAutoFillScreen } from '@/components/autofill/DocumentAutoFillScreen';
import { ArrowLeft, Play, Edit3, Sparkles } from 'lucide-react';

export default function AutoFillPage() {
  const router = useRouter();
  const [report, setReport] = useState<FullTDDReport>(sampleShipraMallReport);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      localStorage.removeItem('tdd_active_report');
    } catch (e) {
      console.warn('Could not clear localStorage', e);
    }
    setIsLoaded(true);
  }, []);

  const handleApplyReport = (updatedReport: FullTDDReport, targetView?: 'wizard' | 'presentation') => {
    try {
      sessionStorage.setItem('tdd_handoff_report', JSON.stringify(updatedReport));
    } catch (e) {
      console.error('Failed to pass report to main studio via sessionStorage', e);
    }
    const view = targetView === 'presentation' ? 'presentation' : 'wizard';
    router.push(`/?view=${view}`);
  };

  const handleBackToWizard = () => {
    router.push('/?view=wizard');
  };

  if (!isLoaded) {
    return (
      <div className="h-screen w-screen bg-slate-950 text-slate-100 flex items-center justify-center font-sans">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span>Loading Auto-Fill Environment...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-[#1B2A4A] border-b-2 border-[#C8962E] px-6 py-3 flex items-center justify-between shadow-xl flex-none z-30 font-sans">
        <div className="flex items-center space-x-4">
          <div className="bg-white px-2.5 py-1 rounded-md shadow-sm flex items-center">
            <img src="/vva-logo.png" alt="VVA Design Studio" className="h-6 object-contain" />
          </div>
          <div className="h-7 w-px bg-slate-700 hidden sm:block" />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Dedicated AI Intake Page
              </span>
              <h1 className="font-semibold text-sm text-white tracking-tight leading-tight">
                Document Auto-Fill & Client Verification
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Target Project: <span className="text-slate-200 font-semibold">{report.metadata.projectName || 'TDD Report'}</span>
            </p>
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/?view=wizard"
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-300" />
            <span>Go to Input Wizard</span>
          </Link>

          <Link
            href="/?view=presentation"
            className="px-3.5 py-1.5 rounded-lg bg-[#C8962E] hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md"
          >
            <Play className="w-3.5 h-3.5" />
            <span>A4 Studio</span>
          </Link>
        </div>
      </header>

      {/* Main Full Page Auto-Fill Content */}
      <main className="flex-1 overflow-auto bg-slate-950">
        <DocumentAutoFillScreen
          currentReport={report}
          onApplyReport={handleApplyReport}
          onBackToWizard={handleBackToWizard}
        />
      </main>
    </div>
  );
}
