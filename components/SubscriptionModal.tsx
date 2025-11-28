
import React, { useState } from 'react';
import { CheckCircle2, X, Loader2, Crown, Star, Zap } from 'lucide-react';
import { SubscriptionTier } from '../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: (tier: SubscriptionTier) => void;
  price: string;
  limit: number;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, onSubscribe, price, limit }) => {
  const [loadingTier, setLoadingTier] = useState<SubscriptionTier | null>(null);

  if (!isOpen) return null;

  const handleSubscribe = (tier: SubscriptionTier) => {
    setLoadingTier(tier);
    setTimeout(() => {
      setLoadingTier(null);
      onSubscribe(tier);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
        
        {/* Modal Content */}
        <div className="relative bg-slate-50 rounded-3xl shadow-2xl max-w-6xl w-full overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col my-8 border border-slate-200 z-10">
          <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-white hover:bg-slate-100 rounded-full transition-colors z-10 shadow-sm"
          >
              <X className="w-5 h-5 text-slate-500" />
          </button>

          <div className="text-center pt-10 pb-6 px-6">
            <h2 className="text-3xl font-bold text-slate-900 mb-2 font-display tracking-tight">Invest in Your Workflow</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Choose the toolstack used by top 1% producers. Cancel anytime.</p>
          </div>

          <div className="p-6 md:p-8 grid md:grid-cols-3 gap-4">
            
            {/* FREE TIER */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-slate-300 transition-all flex flex-col">
              <div className="mb-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold mb-4 uppercase tracking-wider">
                      Trial
                  </div>
                  <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-slate-900">Free</span>
                  </div>
                  <p className="text-slate-500 text-sm mt-2">Test drive the tech.</p>
              </div>
              <div className="space-y-4 mb-8 flex-grow">
                  <FeatureRow text="1 Image at a time" />
                  <FeatureRow text="Watermarked Exports" />
                  <FeatureRow text="Basic Declutter & Stage" />
                  <FeatureRow text="Bulk Uploading" disabled />
                  <FeatureRow text="AI Magic Edit" disabled />
                  <FeatureRow text="Marketing Suite" disabled />
              </div>
              <button 
                onClick={onClose}
                className="w-full py-3 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-bold transition-all"
              >
                Stay on Trial
              </button>
            </div>

            {/* BASIC TIER */}
            <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 hover:border-indigo-300 transition-all flex flex-col relative shadow-sm">
              <div className="mb-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-4 uppercase tracking-wider">
                      <Star className="w-3 h-3" /> Agent Essential
                  </div>
                  <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-slate-900">$9</span>
                      <span className="text-slate-500 font-medium">/mo</span>
                  </div>
                  <p className="text-slate-500 text-sm mt-2">For the solo producer.</p>
              </div>
              <div className="space-y-4 mb-8 flex-grow">
                  <FeatureRow text="Bulk Uploading (Zips)" highlight />
                  <FeatureRow text="No Watermark" highlight />
                  <FeatureRow text="Priority Processing" />
                  <FeatureRow text="Unlimited Basic Edits" />
                  <FeatureRow text="AI Magic Edit" disabled />
                  <FeatureRow text="Marketing Suite" disabled />
              </div>
              <button 
                onClick={() => handleSubscribe(SubscriptionTier.BASIC)}
                disabled={!!loadingTier}
                className="w-full py-3 bg-slate-900 text-white hover:bg-slate-800 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                {loadingTier === SubscriptionTier.BASIC ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Select Agent Plan'}
              </button>
            </div>

            {/* PRO TIER */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 hover:shadow-2xl transition-all flex flex-col relative overflow-hidden group">
              <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                  BEST VALUE
              </div>
              <div className="mb-6 relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold mb-4 border border-indigo-500/30 uppercase tracking-wider">
                      <Crown className="w-3 h-3" /> Brokerage Suite
                  </div>
                  <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-white">$29</span>
                      <span className="text-slate-400 font-medium">/mo</span>
                  </div>
                  <p className="text-indigo-200 text-sm mt-2">The unfair advantage.</p>
              </div>
              <div className="space-y-4 mb-8 flex-grow relative z-10">
                  <FeatureRow text="Everything in Agent" darkTheme />
                  <FeatureRow text="Magic Edit (Chat Refine)" darkTheme highlight />
                  <FeatureRow text="AI Listing Descriptions" darkTheme highlight />
                  <FeatureRow text="Marketing Overlays" darkTheme highlight />
                  <FeatureRow text="Commercial License" darkTheme />
              </div>
              <button 
                onClick={() => handleSubscribe(SubscriptionTier.PRO)}
                disabled={!!loadingTier}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-900/50 transition-all flex items-center justify-center gap-2 relative z-10"
              >
                {loadingTier === SubscriptionTier.PRO ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Get The Advantage'}
              </button>

              {/* Background Effects */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none group-hover:bg-indigo-600/20 transition-colors"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-600/10 rounded-full blur-3xl -ml-12 -mb-12 pointer-events-none group-hover:bg-violet-600/20 transition-colors"></div>
            </div>
          </div>
          
          <div className="p-4 bg-white text-center text-xs text-slate-400 border-t border-slate-200">
              Secure payment processing. Cancel anytime from your dashboard.
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureRow = ({ text, disabled, highlight, darkTheme }: { text: string, disabled?: boolean, highlight?: boolean, darkTheme?: boolean }) => (
  <div className={`flex items-center gap-3 ${disabled ? 'opacity-50' : ''}`}>
    {disabled ? (
        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${darkTheme ? 'bg-slate-800' : 'bg-slate-100'}`}>
            <X className={`w-3 h-3 ${darkTheme ? 'text-slate-600' : 'text-slate-400'}`} />
        </div>
    ) : (
        <CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${highlight ? 'text-indigo-500' : darkTheme ? 'text-green-400' : 'text-green-600'}`} />
    )}
    <span className={`text-sm font-medium ${highlight ? (darkTheme ? 'text-white' : 'text-slate-900 font-bold') : (darkTheme ? 'text-slate-300' : 'text-slate-600')} ${disabled ? 'line-through' : ''}`}>{text}</span>
  </div>
);
