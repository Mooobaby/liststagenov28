
import React, { useState } from 'react';
import { MapPin, Loader2, CheckCircle2, X, Search, AlertCircle, ArrowRight } from 'lucide-react';
import { validateAddress } from '../services/exifService';

interface AddressModalProps {
  isOpen: boolean;
  onConfirm: (address: string, location: { lat: number, lng: number } | null) => void;
  onSkip: () => void;
  onClose: () => void;
}

export const AddressModal: React.FC<AddressModalProps> = ({ isOpen, onConfirm, onSkip, onClose }) => {
  const [input, setInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFallback, setShowFallback] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsVerifying(true);
    setError(null);
    setShowFallback(false);

    const result = await validateAddress(input);
    
    setIsVerifying(false);

    if (result.success && result.formattedAddress && result.location) {
        onConfirm(result.formattedAddress, result.location);
    } else {
        setError(result.error || "Verification failed.");
        // If it's a "Not Found" or API error, allow user to force the input
        setShowFallback(true);
    }
  };

  const handleForceUse = () => {
      // Use the input as-is, without coords
      onConfirm(input, null);
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        
        {/* Backdrop */}
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}></div>
        
        {/* Modal Card */}
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300 z-10 my-8">
          <div className="p-8">
              <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mb-6 border border-indigo-100 mx-auto sm:mx-0">
                  <MapPin className="w-6 h-6 text-indigo-600" />
              </div>

              <h2 className="text-2xl font-display font-bold text-slate-900 mb-2 text-center sm:text-left">Where is this property?</h2>
              <p className="text-slate-500 text-sm mb-6 text-center sm:text-left">
                  Enter the street address to organize your photos and enable location-based AI features like map generation.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                      <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                      <input 
                          type="text" 
                          value={input}
                          onChange={(e) => { setInput(e.target.value); setError(null); setShowFallback(false); }}
                          placeholder="123 Main St, New York, NY"
                          className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 transition-all ${error ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500'}`}
                          autoFocus
                      />
                  </div>

                  {error && (
                      <div className="text-red-600 text-xs font-bold flex items-center gap-1.5 animate-in slide-in-from-top-1 bg-red-50 p-3 rounded-lg border border-red-100">
                          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {error}
                      </div>
                  )}

                  <button 
                      type="submit" 
                      disabled={isVerifying || !input.trim()}
                      className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20"
                  >
                      {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      {isVerifying ? 'Verifying...' : 'Confirm Address'}
                  </button>

                  {/* Fallback button if verification fails */}
                  {showFallback && (
                    <button
                        type="button"
                        onClick={handleForceUse}
                        className="w-full py-3 bg-white text-slate-700 border-2 border-slate-200 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2 animate-in fade-in"
                    >
                        Use "{input}" Anyway <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
              </form>

              <div className="mt-6 flex items-center gap-4">
                  <div className="h-px flex-1 bg-slate-100"></div>
                  <span className="text-xs text-slate-400 font-medium">or</span>
                  <div className="h-px flex-1 bg-slate-100"></div>
              </div>

              <button 
                  onClick={onSkip}
                  className="w-full mt-4 py-2 text-slate-400 hover:text-slate-600 text-sm font-medium transition-colors"
              >
                  Skip & Use GPS Metadata
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};
