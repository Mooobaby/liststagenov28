import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ComparisonSliderProps {
  beforeImage: string;
  afterImage: string;
  isIntrinsic?: boolean; // If true, sizes based on image aspect ratio. If false, fills container.
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ beforeImage, afterImage, isIntrinsic = false }) => {
  const [isResizing, setIsResizing] = useState(false);
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setPosition(percentage);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsResizing(true);
    updatePosition(e.clientX);
  }, [updatePosition]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsResizing(true);
    updatePosition(e.touches[0].clientX);
  }, [updatePosition]);

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      e.preventDefault(); // Prevent selection
      updatePosition(e.clientX);
    };

    const handleGlobalMouseUp = () => {
      setIsResizing(false);
    };

    const handleGlobalTouchMove = (e: TouchEvent) => {
      if (!isResizing) return;
      updatePosition(e.touches[0].clientX);
    };

    const handleGlobalTouchEnd = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);
      window.addEventListener('touchmove', handleGlobalTouchMove);
      window.addEventListener('touchend', handleGlobalTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchmove', handleGlobalTouchMove);
      window.removeEventListener('touchend', handleGlobalTouchEnd);
    };
  }, [isResizing, updatePosition]);

  return (
    <div 
        ref={containerRef}
        className={`relative overflow-hidden select-none group cursor-ew-resize ${isIntrinsic ? 'inline-block max-w-full' : 'w-full h-full'}`}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
    >
      {/* Base Image (After/Result) */}
      <img
        src={afterImage}
        alt="After"
        className={`block ${isIntrinsic ? 'max-w-full max-h-[75vh] w-auto h-auto' : 'w-full h-full object-cover'}`}
        draggable={false}
      />

      {/* Overlay Image (Before/Original) - Clipped */}
      <div 
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt="Before"
          className={`block ${isIntrinsic ? 'max-w-full max-h-[75vh] w-auto h-auto' : 'w-full h-full object-cover'}`}
          draggable={false}
        />
      </div>

      {/* Handle Line */}
      <div 
        className="absolute top-0 bottom-0 w-0.5 bg-white cursor-ew-resize shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10"
        style={{ left: `${position}%` }}
      >
         {/* Handle Circle */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-indigo-600 transform transition-transform hover:scale-110 active:scale-95 border border-indigo-50">
            <div className="flex gap-0.5">
                <ChevronLeft className="w-3 h-3" />
                <ChevronRight className="w-3 h-3" />
            </div>
         </div>
      </div>

      {/* Labels (Fade out on interaction) */}
      <div 
        className={`absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-full pointer-events-none transition-opacity duration-300 shadow-sm border border-white/10 ${isResizing ? 'opacity-0' : 'opacity-100'}`}
      >
        Original
      </div>
      <div 
        className={`absolute top-4 right-4 bg-indigo-600/80 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-full pointer-events-none transition-opacity duration-300 shadow-sm border border-white/10 ${isResizing ? 'opacity-0' : 'opacity-100'}`}
      >
        Result
      </div>

      {/* Hint (Only shows initially or on hover if not resizing) */}
      <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 text-white/90 text-xs font-bold pointer-events-none transition-opacity duration-500 drop-shadow-md ${isResizing ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}`}>
        Drag to compare
      </div>
    </div>
  );
};