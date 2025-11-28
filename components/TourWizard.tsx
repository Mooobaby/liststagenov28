
import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Sparkles, Eraser, Sofa, MessageSquare, LayoutGrid, Crown, FileText } from 'lucide-react';

interface TourWizardProps {
  onClose: () => void;
}

export const TourWizard: React.FC<TourWizardProps> = ({ onClose }) => {
  const [step, setStep] = useState(0);
  
  // Animation states
  const [showFurniture, setShowFurniture] = useState(false);
  const [showTools, setShowTools] = useState(false);

  useEffect(() => {
    // Reset animation states on step change
    setShowFurniture(false);
    setShowTools(false);

    if (step === 1) { // Stage Step
        const timer = setTimeout(() => setShowFurniture(true), 800);
        return () => clearTimeout(timer);
    }
    if (step === 2) { // Full Suite Step
        const timer = setTimeout(() => setShowTools(true), 500);
        return () => clearTimeout(timer);
    }
  }, [step]);

  const steps = [
    {
      id: 'clean',
      title: "Step 1: Instant Vacancy",
      desc: "Occupied listing? Select 'Declutter Mode'. Our AI instantly removes furniture, boxes, and mess to create a blank canvas.",
      color: "blue",
      renderVisual: () => (
        <div className="relative w-full h-full bg-slate-100 overflow-hidden flex items-center justify-center">
            {/* Room Background */}
            <div className="absolute inset-0 bg-slate-200 grid grid-cols-12 grid-rows-6 gap-1 opacity-20">
                {/* Perspective grid lines simulation */}
                {Array.from({ length: 72 }).map((_, i) => <div key={i} className="border-[0.5px] border-slate-400" />)}
            </div>

            {/* Messy Objects */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-64 h-48">
                     {/* Box 1 */}
                     <div className="absolute bottom-0 left-4 w-12 h-12 bg-amber-700/40 border border-amber-800 rounded animate-[fadeOut_2s_ease-in-out_infinite]"></div>
                     {/* Box 2 */}
                     <div className="absolute bottom-0 right-8 w-16 h-16 bg-amber-800/40 border border-amber-900 rounded animate-[fadeOut_2s_ease-in-out_1s_infinite]"></div>
                     {/* Old Sofa */}
                     <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-20 bg-slate-600/40 rounded-t-lg border border-slate-700 animate-[fadeOut_2s_ease-in-out_0.5s_infinite]"></div>
                </div>
            </div>

            {/* Scanner Effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/0 via-blue-500/10 to-blue-500/0 animate-[scan-line_2s_linear_infinite] z-10 border-b-2 border-blue-400/50"></div>

            {/* Label */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-2">
                <Eraser className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-700">Auto-Declutter</span>
            </div>
        </div>
      )
    },
    {
      id: 'stage',
      title: "Step 2: 1-Click Staging",
      desc: "Switch to 'Staging Mode'. Choose a style (Modern, Luxury, etc.) and let AI furnish the room photorealistically.",
      color: "indigo",
      renderVisual: () => (
        <div className="relative w-full h-full bg-slate-50 overflow-hidden flex items-center justify-center">
             {/* Empty Room (Base) */}
             <div className="absolute inset-0 bg-slate-200 flex items-end justify-center">
                 <div className="w-3/4 h-1/4 bg-slate-300 skew-x-12 opacity-50"></div>
             </div>

             {/* Furniture Popping In */}
             <div className={`transition-all duration-700 transform ${showFurniture ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-4'}`}>
                 <div className="relative w-64 h-40 flex items-end justify-center">
                     {/* Sofa */}
                     <div className="w-48 h-24 bg-indigo-600 rounded-t-xl shadow-xl flex items-center justify-center">
                        <div className="w-40 h-16 bg-indigo-500 rounded-t-lg"></div>
                     </div>
                     {/* Lamp */}
                     <div className="absolute bottom-0 -right-4 w-4 h-32 bg-yellow-900 rounded-full flex flex-col items-center">
                         <div className="w-12 h-10 bg-yellow-100/80 -mt-8 rounded-t-full shadow-lg"></div>
                     </div>
                     {/* Plant */}
                     <div className="absolute bottom-0 -left-8 w-12 h-20 flex flex-col items-center justify-end">
                         <div className="w-8 h-8 bg-green-700 rounded-full"></div>
                         <div className="w-1 h-12 bg-green-800"></div>
                         <div className="w-10 h-10 bg-amber-700 rounded-b-lg"></div>
                     </div>
                 </div>
             </div>

             {/* Style Badge */}
             <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-2">
                <Sofa className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-700">Modern Style</span>
             </div>
        </div>
      )
    },
    {
      id: 'full',
      title: "Step 3: Marketing Command",
      desc: "Finish the listing. Generate MLS descriptions, apply price overlays, or use Magic Edit to change specific details.",
      color: "violet",
      renderVisual: () => (
        <div className="relative w-full h-full bg-slate-900 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 opacity-40">
                <div className="w-full h-full bg-gradient-to-br from-indigo-900 to-slate-900"></div>
            </div>
            
            {/* UI Elements Popping In */}
            <div className="absolute inset-0 p-6">
                {/* Magic Edit Chat */}
                <div className={`absolute top-8 right-8 bg-white p-3 rounded-xl rounded-tr-none shadow-lg w-48 transition-all duration-500 delay-100 ${showTools ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}>
                    <div className="flex gap-2 items-center text-xs font-bold text-violet-600 mb-1">
                        <MessageSquare className="w-3 h-3" /> Magic Edit
                    </div>
                    <div className="h-2 w-3/4 bg-slate-100 rounded mb-1"></div>
                    <div className="h-2 w-1/2 bg-slate-100 rounded"></div>
                </div>

                {/* Overlay Card */}
                <div className={`absolute bottom-8 left-8 bg-white p-3 rounded-xl shadow-lg w-48 transition-all duration-500 delay-300 ${showTools ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                    <div className="flex gap-2 items-center text-xs font-bold text-indigo-600 mb-2">
                        <LayoutGrid className="w-3 h-3" /> Marketing Overlay
                    </div>
                    <div className="flex justify-between items-end">
                        <div className="space-y-1">
                            <div className="h-3 w-12 bg-slate-800 rounded"></div>
                            <div className="h-2 w-20 bg-slate-400 rounded"></div>
                        </div>
                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                            <Crown className="w-4 h-4 text-indigo-600" />
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className={`absolute top-8 left-8 bg-green-100 border border-green-200 text-green-800 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm transition-all duration-500 delay-500 ${showTools ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
                    <FileText className="w-3 h-3 inline mr-1" /> Description Ready
                </div>
            </div>
        </div>
      )
    }
  ];

  const currentStep = steps[step];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  // Keyboard nav
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'ArrowRight') handleNext();
          if (e.key === 'ArrowLeft') handlePrev();
          if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [step]);

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-500" onClick={onClose} />
        
        <style>{`
            @keyframes fadeOut {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.2; transform: scale(0.95); }
            }
        `}</style>

        {/* Wizard Card */}
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 flex flex-col max-h-[90vh] z-10">
            
            {/* Header / Visual Stage */}
            <div className="h-56 relative overflow-hidden bg-slate-100 border-b border-slate-100 group flex-shrink-0">
                {currentStep.renderVisual()}
                
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-white/50 hover:bg-white text-slate-600 rounded-full transition-colors backdrop-blur-sm z-50 opacity-0 group-hover:opacity-100"
                    title="Skip Tour"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Text Content */}
            <div className="p-8 flex-grow overflow-y-auto">
                <div className="flex items-center gap-2 mb-4">
                    <div className={`w-8 h-8 rounded-full bg-${currentStep.color}-100 flex items-center justify-center text-${currentStep.color}-600 font-bold text-sm`}>
                        {step + 1}
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider text-${currentStep.color}-600`}>
                        {step === 0 ? 'Clean' : step === 1 ? 'Stage' : 'Market'}
                    </span>
                </div>
                
                <h2 className="text-2xl font-bold text-slate-900 mb-3 transition-all duration-300">{currentStep.title}</h2>
                <p className="text-slate-500 leading-relaxed text-sm min-h-[60px] transition-all duration-300">
                    {currentStep.desc}
                </p>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center justify-between flex-shrink-0">
                {/* Dots */}
                <div className="flex gap-1.5">
                    {steps.map((_, idx) => (
                        <div 
                            key={idx}
                            className={`h-1.5 rounded-full transition-all duration-300 ${idx === step ? `bg-${currentStep.color}-600 w-6` : 'bg-slate-300 w-1.5'}`}
                        />
                    ))}
                </div>

                <div className="flex gap-3">
                    {step > 0 && (
                        <button 
                            onClick={handlePrev}
                            className="px-4 py-2 text-slate-500 font-bold text-sm hover:text-slate-800 transition-colors hover:bg-slate-100 rounded-lg"
                        >
                            Back
                        </button>
                    )}
                    <button 
                        onClick={handleNext}
                        className={`next-step-glow flex items-center gap-2 px-6 py-2.5 rounded-lg text-white font-bold text-sm shadow-lg shadow-${currentStep.color}-500/30 hover:scale-105 active:scale-95 transition-all duration-200 bg-${currentStep.color}-600 hover:bg-${currentStep.color}-700`}
                    >
                        {step === steps.length - 1 ? 'Start Creating' : 'Next Step'}
                        {step < steps.length - 1 && <ChevronRight className="w-4 h-4" />}
                        {step === steps.length - 1 && <Sparkles className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
