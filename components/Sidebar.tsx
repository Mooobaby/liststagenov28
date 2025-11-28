
import React, { useRef } from 'react';
import { Crown, Plus, Hammer, Eraser, Sofa, Settings, LayoutDashboard, Sparkles, ImagePlus } from 'lucide-react';
import { SubscriptionTier } from '../types';
import { processUploadedFiles } from '../services/fileProcessingService';

interface SidebarProps {
  activeView: 'workbench' | 'vacant' | 'staged' | 'studio';
  subscriptionTier: SubscriptionTier;
  usageCount: number;
  dailyLimit: number;
  onNavigate: (view: 'workbench' | 'vacant' | 'staged') => void;
  onUploadClick: () => void;
  onUpgradeClick: () => void;
  onFilesSelected?: (files: File[]) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  subscriptionTier,
  usageCount,
  dailyLimit,
  onNavigate,
  onUploadClick,
  onUpgradeClick,
  onFilesSelected
}) => {
  const isPro = subscriptionTier === SubscriptionTier.PRO;
  const percentage = Math.min(100, (usageCount / dailyLimit) * 100);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0 && onFilesSelected) {
          try {
              // Limit to 1 file if not Pro, though App.tsx handles strict enforcement, good to be safe
              const rawFiles = e.target.files;
              const files = await processUploadedFiles(rawFiles);
              
              if (files.length > 0) {
                  onFilesSelected(files);
              }
          } catch (err) {
              console.error("Sidebar upload error", err);
          }
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerUpload = () => {
      fileInputRef.current?.click();
  };

  const NavItem = ({ view, icon: Icon, label }: { view: 'workbench' | 'vacant' | 'staged', icon: any, label: string }) => (
    <button 
      onClick={() => onNavigate(view)}
      className={`
        group/item relative w-full flex items-center h-12 rounded-xl transition-all duration-200 mb-1 overflow-hidden
        ${activeView === view 
          ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' 
          : 'text-slate-500 hover:bg-white/50 hover:text-slate-900'}
      `}
    >
      {/* Icon Container - Strictly Fixed Width for Alignment */}
      <div className="w-[calc(5rem-2rem)] h-12 flex items-center justify-center flex-shrink-0">
        <Icon className={`w-5 h-5 transition-transform duration-300 ${activeView === view ? 'scale-110' : 'group-hover/item:scale-110'}`} />
      </div>
      
      {/* Label Container - Expands/Reveals */}
      <div className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-x-2 group-hover:translate-x-0 pl-2 font-medium text-sm">
        {label}
      </div>

      {/* Active Indicator */}
      {activeView === view && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 rounded-r-full" />
      )}
    </button>
  );

  return (
    <>
      {/* Hidden File Input */}
      <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/jpeg,image/png,image/webp,.zip,application/zip,application/x-zip-compressed" 
          multiple={isPro}
          onChange={handleFileChange}
      />

      {/* Desktop Sidebar - Fixed Width Container that Expands */}
      <aside className="hidden md:flex fixed left-4 top-4 bottom-4 z-[60] flex-col transition-[width] duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] w-20 hover:w-72 group">
        
        {/* Glass Panel Background */}
        <div className="absolute inset-0 glass rounded-2xl shadow-layered border border-white/50 -z-10" />

        {/* Logo Area */}
        <div className="h-20 flex items-center px-4 flex-shrink-0 overflow-hidden">
          <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
             <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">
               L
             </div>
          </div>
          <span className="ml-3 font-display font-bold text-xl tracking-tight text-slate-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap delay-75">
            ListStage
          </span>
        </div>

        {/* Navigation Content */}
        <div className="flex-grow flex flex-col gap-2 px-4 py-2 overflow-hidden">
           
           {/* Primary Action */}
           <button 
              onClick={triggerUpload}
              className="relative w-full h-12 bg-slate-900 hover:bg-slate-800 text-white rounded-xl flex items-center overflow-hidden transition-all shadow-lg shadow-slate-900/20 group/btn mb-6"
           >
              <div className="w-[calc(5rem-2rem)] h-12 flex items-center justify-center flex-shrink-0">
                <ImagePlus className="w-5 h-5 text-white group-hover/btn:scale-110 transition-transform duration-300" />
              </div>
              <span className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-bold text-sm pl-2">
                Add Photos
              </span>
           </button>

           {/* Nav Links */}
           <NavItem view="workbench" icon={LayoutDashboard} label="All Photos" />
           <NavItem view="vacant" icon={Eraser} label="Vacant Ready" />
           <NavItem view="staged" icon={Sofa} label="Staged & Market" />

        </div>

        {/* Footer / Usage */}
        <div className="p-4 mt-auto overflow-hidden">
           <div className={`
              relative bg-slate-50 rounded-xl border border-slate-100 transition-all duration-300 overflow-hidden
              ${isPro ? 'h-14 hover:bg-slate-100 cursor-pointer' : 'h-14 group-hover:h-auto'}
           `} onClick={isPro ? undefined : onUpgradeClick}>
              
              {/* Collapsed State Icon */}
              <div className="absolute top-0 left-0 w-[calc(5rem-2rem)] h-14 flex items-center justify-center z-10">
                 {isPro ? (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700">
                        <Crown className="w-4 h-4" />
                    </div>
                 ) : (
                    <div className="relative w-8 h-8">
                         <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-200" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                            <path className={`${percentage > 90 ? 'text-red-500' : 'text-indigo-600'} transition-all duration-1000`} strokeDasharray={`${percentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-slate-700">
                            {Math.round(percentage)}%
                        </div>
                    </div>
                 )}
              </div>

              {/* Expanded Content */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pl-[calc(5rem-1rem)] pr-4 py-3">
                  <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
                          {isPro ? 'Pro Plan' : 'Free Plan'}
                      </span>
                  </div>
                  {!isPro && (
                      <>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${percentage}%` }} />
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium whitespace-nowrap flex justify-between">
                          <span>{usageCount} / {dailyLimit} credits</span>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUpgradeClick(); }}
                        className="mt-3 w-full py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded shadow-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                      >
                          <Sparkles className="w-3 h-3 text-indigo-300" /> Upgrade Now
                      </button>
                      </>
                  )}
                  {isPro && (
                      <p className="text-[10px] text-slate-500 whitespace-nowrap">Unlimited Access</p>
                  )}
              </div>
           </div>
        </div>

      </aside>

      {/* Mobile Bottom Navigation */}
      {activeView !== 'studio' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/50 z-[60] pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
            <div className="flex justify-around items-center h-16 px-2">
                 <button onClick={() => onNavigate('workbench')} className={`flex-1 flex flex-col items-center gap-1 p-1 ${activeView === 'workbench' ? 'text-indigo-600' : 'text-slate-400'}`}>
                    <LayoutDashboard className="w-5 h-5" />
                    <span className="text-[10px] font-bold">All Photos</span>
                 </button>
                 
                 <button onClick={() => onNavigate('vacant')} className={`flex-1 flex flex-col items-center gap-1 p-1 ${activeView === 'vacant' ? 'text-indigo-600' : 'text-slate-400'}`}>
                    <Eraser className="w-5 h-5" />
                    <span className="text-[10px] font-bold">Vacant</span>
                 </button>

                 <div className="relative -top-6">
                    <button onClick={triggerUpload} className="w-14 h-14 bg-slate-900 text-white rounded-2xl shadow-xl shadow-indigo-900/20 flex items-center justify-center transform transition-transform active:scale-95 border-4 border-white ring-1 ring-black/5">
                        <Plus className="w-6 h-6" />
                    </button>
                 </div>

                 <button onClick={() => onNavigate('staged')} className={`flex-1 flex flex-col items-center gap-1 p-1 ${activeView === 'staged' ? 'text-indigo-600' : 'text-slate-400'}`}>
                    <Sofa className="w-5 h-5" />
                    <span className="text-[10px] font-bold">Staged</span>
                 </button>
                 
                 <button onClick={onUpgradeClick} className={`flex-1 flex flex-col items-center gap-1 p-1 ${!isPro ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {isPro ? <Settings className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                    <span className="text-[10px] font-bold">{isPro ? 'Plan' : 'Upgrade'}</span>
                 </button>
            </div>
        </div>
      )}
    </>
  );
};
