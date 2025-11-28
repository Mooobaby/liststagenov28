import React from 'react';
import { CheckCircle2, AlertCircle, Info, Loader2, Sparkles, Layers, Sofa } from 'lucide-react';
import { JobStatus } from '../types';

// --- Loading Overlay (Artsy w/ Branding) ---
export const ScanningOverlay: React.FC<{ label?: string, color?: 'indigo' | 'blue' }> = () => {
  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center bg-black/30 backdrop-blur-[3px] transition-all duration-500">
      <div className="flex gap-3 mb-5">
         <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] animate-bounce [animation-delay:-0.3s]"></div>
         <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] animate-bounce [animation-delay:-0.15s]"></div>
         <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] animate-bounce"></div>
      </div>
      <div className="text-center transform -translate-y-1">
          <h3 className="text-white font-black text-2xl tracking-tight drop-shadow-xl mb-1">ListStage.com</h3>
          <p className="text-indigo-200 text-[10px] font-bold tracking-[0.4em] uppercase animate-pulse">Loading</p>
      </div>
    </div>
  );
};

// --- Status Badge ---
export const StatusBadge: React.FC<{ status: JobStatus, error: string | null }> = ({ status, error }) => {
  switch (status) {
    case 'PENDING':
      return <span className="px-2.5 py-0.5 bg-white text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded border border-slate-200 shadow-sm">Ready</span>;
    case 'ANALYZING':
      return <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider rounded border border-blue-200 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Analyzing</span>;
    case 'PROCESSING':
      return <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded border border-indigo-200 flex items-center gap-1"><Sparkles className="w-3 h-3"/> Processing</span>;
    case 'COMPLETED':
      return <span className="px-2.5 py-0.5 bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-wider rounded border border-green-200 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Done</span>;
    case 'ERROR':
      return (
        <div className="group relative">
           <span className="px-2.5 py-0.5 bg-red-50 text-red-700 text-[10px] font-bold uppercase tracking-wider rounded cursor-help flex items-center gap-1 border border-red-200">
             Error <AlertCircle className="w-3 h-3"/>
           </span>
           {error && (
             <div className="absolute top-full right-0 mt-2 w-64 bg-slate-800 text-white text-xs p-3 rounded shadow-xl z-50 hidden group-hover:block">
               {error}
             </div>
           )}
        </div>
      );
  }
};

// --- Feature Card ---
export const FeatureCard: React.FC<{ icon: any, title: string, desc: string, color: string }> = ({ icon: Icon, title, desc, color }) => {
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-left group hover:shadow-md transition-all duration-200 cursor-default">
            <div className={`w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-slate-900 group-hover:text-white transition-colors`}>
                <Icon className="w-5 h-5 text-slate-900 group-hover:text-white" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">{title}</h2>
            <p className="text-slate-500 leading-relaxed text-sm font-medium">{desc}</p>
        </div>
    );
};