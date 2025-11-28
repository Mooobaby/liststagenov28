import React from 'react';
import { AspectRatio } from '../types';
import { Square, RectangleHorizontal, RectangleVertical, Image as ImageIcon } from 'lucide-react';

interface AspectRatioSelectorProps {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
  disabled?: boolean;
}

export const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ value, onChange, disabled }) => {
  const options: { value: AspectRatio; label: string; icon: React.ElementType }[] = [
    { value: 'original', label: 'Original', icon: ImageIcon },
    { value: '1:1', label: 'Square', icon: Square },
    { value: '4:3', label: '4:3', icon: RectangleHorizontal },
    { value: '16:9', label: '16:9', icon: RectangleHorizontal },
    { value: '3:4', label: '3:4', icon: RectangleVertical },
    { value: '9:16', label: '9:16', icon: RectangleVertical },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const Icon = option.icon;
        const isSelected = value === option.value;
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            disabled={disabled}
            className={`
              flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all border
              ${isSelected 
                ? 'bg-slate-800 text-white border-slate-800' 
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
            title={option.label}
          >
            <Icon className={`w-3.5 h-3.5 ${option.value === '9:16' || option.value === '3:4' ? '' : 'rotate-0'}`} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
