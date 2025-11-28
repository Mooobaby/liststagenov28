
import React from 'react';
import { StagingStyle } from '../types';
import { Armchair, Warehouse, Leaf, Gem, Zap, BoxSelect, CheckCircle2 } from 'lucide-react';

interface StagingStyleSelectorProps {
  value: StagingStyle;
  onChange: (style: StagingStyle) => void;
  disabled?: boolean;
}

export const StagingStyleSelector: React.FC<StagingStyleSelectorProps> = ({ value, onChange, disabled }) => {
  const styles: { value: StagingStyle; label: string; icon: React.ElementType; desc: string }[] = [
    { value: 'Modern', label: 'Modern', icon: Zap, desc: 'Sleek lines, neutral colors, minimalism.' },
    { value: 'Scandinavian', label: 'Scandinavian', icon: Leaf, desc: 'Cozy, functional, light woods.' },
    { value: 'Farmhouse', label: 'Farmhouse', icon: Warehouse, desc: 'Rustic warmth, traditional charm.' },
    { value: 'Industrial', label: 'Industrial', icon: BoxSelect, desc: 'Raw textures, metal accents.' },
    { value: 'Luxury', label: 'Luxury', icon: Gem, desc: 'Elegant, high-end finishes.' },
    { value: 'Minimalist', label: 'Minimalist', icon: Armchair, desc: 'Clean, uncluttered, essential.' },
  ];

  return (
    <div className="space-y-2">
      {styles.map((style) => {
        const Icon = style.icon;
        const isSelected = value === style.value;
        
        return (
          <button
            key={style.value}
            onClick={() => onChange(style.value)}
            disabled={disabled}
            className={`
              w-full flex items-center p-3 rounded-lg border text-left transition-all group
              ${isSelected 
                ? 'bg-indigo-50 border-indigo-500 shadow-sm ring-1 ring-indigo-500' 
                : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-indigo-300'}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className={`p-2 rounded-full mr-3 ${isSelected ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
               <Icon className="w-5 h-5" />
            </div>
            <div className="flex-grow">
                <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{style.label}</span>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
                </div>
                <span className="text-xs text-slate-500 block mt-0.5">{style.desc}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
