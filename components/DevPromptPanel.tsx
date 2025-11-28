
import React, { useState, useEffect } from 'react';
import { Terminal, X, Save, RotateCcw, MessageSquare } from 'lucide-react';
import {
  getStagePrompt,
  getRefinePrompt,
  getAnalysisPrompt,
  savePrompt,
  resetPrompts,
  PROMPT_KEYS
} from '../services/configService';

export const DevPromptPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'stage' | 'refine' | 'analysis'>('stage');
  const [stagePrompt, setStagePrompt] = useState('');
  const [refinePrompt, setRefinePrompt] = useState('');
  const [analysisPrompt, setAnalysisPrompt] = useState('');
  const [isDirty, setIsDirty] = useState(false);

  // Load prompts when panel opens
  useEffect(() => {
    if (isOpen) {
      loadPrompts();
    }
  }, [isOpen]);

  const loadPrompts = () => {
    setStagePrompt(getStagePrompt());
    setRefinePrompt(getRefinePrompt());
    setAnalysisPrompt(getAnalysisPrompt());
    setIsDirty(false);
  };

  const handleSave = () => {
    savePrompt(PROMPT_KEYS.STAGE, stagePrompt);
    savePrompt(PROMPT_KEYS.REFINE, refinePrompt);
    savePrompt(PROMPT_KEYS.ANALYSIS, analysisPrompt);
    setIsDirty(false);
    // Visual feedback
    const btn = document.getElementById('dev-save-btn');
    if (btn) {
        const originalText = btn.innerText;
        btn.innerText = 'Saved!';
        setTimeout(() => btn.innerText = originalText, 1000);
    }
  };

  const handleReset = () => {
    if(confirm("Reset all prompts to hardcoded defaults?")) {
        resetPrompts();
        loadPrompts();
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-50 bg-black/80 backdrop-blur text-green-400 p-4 rounded-full shadow-2xl border border-green-900/50 hover:scale-110 hover:bg-black transition-all duration-200 group"
        title="Open Dev Prompt Editor"
      >
        <Terminal className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity pointer-events-none">
            Edit Prompts
        </span>
      </button>

      {/* Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[90]" onClick={() => setIsOpen(false)} />
      )}

      {/* Slide-in Panel */}
      <div className={`fixed inset-y-0 right-0 w-full md:w-[600px] max-w-full bg-slate-900 text-slate-200 shadow-2xl z-[100] transform transition-transform duration-300 ease-in-out flex flex-col border-l border-slate-800 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
         
         {/* Header */}
         <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-green-900/20 rounded-lg">
                    <Terminal className="w-5 h-5 text-green-400" />
                </div>
                <div>
                    <h2 className="font-bold text-white text-sm">Prompt Injection</h2>
                    <p className="text-[10px] text-slate-400 font-mono">Live Override System</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button 
                    onClick={handleReset}
                    className="p-2 hover:bg-red-900/20 text-slate-500 hover:text-red-400 rounded-lg transition-colors"
                    title="Reset to Defaults"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>
                <button 
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
         </div>

         {/* Tabs */}
         <div className="flex border-b border-slate-800 bg-slate-900/50">
            <button 
                onClick={() => setActiveTab('stage')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'stage' ? 'border-green-500 text-green-400 bg-green-900/10' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
            >
                Main Stage
            </button>
            <button 
                onClick={() => setActiveTab('refine')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'refine' ? 'border-indigo-500 text-indigo-400 bg-indigo-900/10' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
            >
                Chat Refine
            </button>
            <button 
                onClick={() => setActiveTab('analysis')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeTab === 'analysis' ? 'border-orange-500 text-orange-400 bg-orange-900/10' : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
            >
                Analysis
            </button>
         </div>

         {/* Editor Area */}
         <div className="flex-grow flex flex-col p-4 relative bg-slate-900 overflow-hidden">
            <div className="absolute top-4 right-6 text-[10px] text-slate-500 font-mono z-10">
                {activeTab === 'stage' && "{{APPLIANCE_INSTRUCTION}} will be injected"}
                {activeTab === 'refine' && "{{INSTRUCTION}} & {{MASK_INSTRUCTION}} will be injected"}
            </div>
            
            <textarea 
                value={activeTab === 'stage' ? stagePrompt : activeTab === 'refine' ? refinePrompt : analysisPrompt}
                onChange={(e) => {
                    setIsDirty(true);
                    if (activeTab === 'stage') setStagePrompt(e.target.value);
                    else if (activeTab === 'refine') setRefinePrompt(e.target.value);
                    else setAnalysisPrompt(e.target.value);
                }}
                className="flex-grow w-full bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-700 resize-none leading-relaxed custom-scrollbar"
                spellCheck={false}
            />
         </div>

         {/* Footer */}
         <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center flex-shrink-0">
            <div className="text-xs text-slate-500 flex items-center gap-2">
                {isDirty && <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />}
                {isDirty ? 'Unsaved changes' : 'System ready'}
            </div>
            <button 
                id="dev-save-btn"
                onClick={handleSave}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-green-900/20 active:scale-95"
            >
                <Save className="w-4 h-4" />
                Apply Changes
            </button>
         </div>
      </div>
    </>
  );
}
