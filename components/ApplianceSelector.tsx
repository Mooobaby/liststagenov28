
import React from 'react';
import { ApplianceSettings } from '../types';
import { Check, Refrigerator, Heater, Disc, Waves, Wind } from 'lucide-react';

interface ApplianceSelectorProps {
  settings: ApplianceSettings;
  onChange: (settings: ApplianceSettings) => void;
  disabled?: boolean;
}

export const ApplianceSelector: React.FC<ApplianceSelectorProps> = ({ settings, onChange, disabled }) => {
  const toggleItem = (key: keyof ApplianceSettings) => {
    if (disabled) return;
    onChange({ ...settings, [key]: !settings[key] });
  };

  const items = [
    { key: 'fridge', label: 'Refrigerator', icon: Refrigerator },
    { key: 'stove', label: 'Stove / Oven', icon: Heater },
    { key: 'dishwasher', label: 'Dishwasher', icon: Disc },
    { key: 'washer', label: 'Washing Machine', icon: Waves },
    { key: 'dryer', label: 'Dryer', icon: Wind },
  ] as const;

  return (
    <div className="space-y-2">
      {items.map((item) => {
        const isSelected = settings[item.key];
        const Icon = item.icon;
        return (
          <div 
            key={item.key}
            onClick={() => toggleItem(item.key)}
            className={`
              flex items-center p-3 rounded-lg border cursor-pointer transition-all
              ${isSelected 
                ? 'bg-indigo-50 border-indigo-500 shadow-sm' 
                : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50'}
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <div className={`
              w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors
              ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}
            `}>
              {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
            </div>
            
            <Icon className={`w-5 h-5 mr-3 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
            
            <span className={`text-sm font-medium ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
