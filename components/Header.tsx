import React from 'react';
import { Crown, Zap, Star } from 'lucide-react';
import { SubscriptionTier } from '../types';

interface HeaderProps {
  tier: SubscriptionTier;
  onToggleLogin: () => void;
  appName: string;
}

export const Header: React.FC<HeaderProps> = ({ tier, onToggleLogin, appName }) => {
  const getTierBadge = () => {
    switch (tier) {
      case SubscriptionTier.PRO:
        return (
          <button 
            onClick={onToggleLogin}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-all bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
          >
            <Crown className="w-3.5 h-3.5 text-white" />
            Pro Plan
          </button>
        );
      case SubscriptionTier.BASIC:
        return (
          <button 
            onClick={onToggleLogin}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-all bg-slate-100 text-slate-900 border border-slate-200 hover:bg-slate-200"
          >
            <Star className="w-3.5 h-3.5 text-slate-600" />
            Basic Plan
          </button>
        );
      default:
        return (
          <button 
            onClick={onToggleLogin}
            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-all bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
          >
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            Upgrade
          </button>
        );
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.location.reload()}>
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            {appName.charAt(0)}
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">{appName}</span>
        </div>
        
        <div className="flex items-center gap-4">
          {getTierBadge()}
        </div>
      </div>
    </header>
  );
};