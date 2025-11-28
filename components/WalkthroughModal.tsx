
import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Pause, Maximize2, Film } from 'lucide-react';

interface WalkthroughModalProps {
  videos: { url: string; title: string }[];
  onClose: () => void;
}

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({ videos, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentVideo = videos[currentIndex];

  useEffect(() => {
    if (videoRef.current) {
        videoRef.current.load();
        if (isPlaying) videoRef.current.play();
    }
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < videos.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Loop or stop? Let's loop for seamless feeling
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else {
        setCurrentIndex(videos.length - 1);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in duration-500">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20 bg-gradient-to-b from-black/80 to-transparent">
        <div>
            <h2 className="text-white font-display font-bold text-2xl tracking-tight flex items-center gap-3">
                <Film className="w-6 h-6 text-indigo-500" /> Virtual Walkthrough
            </h2>
            <p className="text-white/60 text-sm mt-1">
                {currentVideo?.title} • {currentIndex + 1} of {videos.length}
            </p>
        </div>
        <button 
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors backdrop-blur-sm"
        >
            <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Player */}
      <div className="flex-grow relative flex items-center justify-center bg-black">
        {currentVideo ? (
            <video
                ref={videoRef}
                src={currentVideo.url}
                className="max-h-full max-w-full w-full h-full object-contain"
                autoPlay={isPlaying}
                onEnded={handleNext}
                onClick={togglePlay}
            />
        ) : (
            <div className="text-white">No videos loaded.</div>
        )}

        {/* Navigation Overlays (Hover) */}
        <button 
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-4 text-white/50 hover:text-white hover:bg-black/40 rounded-full transition-all"
        >
            <ChevronLeft className="w-8 h-8" />
        </button>
        <button 
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-4 text-white/50 hover:text-white hover:bg-black/40 rounded-full transition-all"
        >
            <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      {/* Footer / Scrubber */}
      <div className="h-24 bg-gradient-to-t from-black/90 to-transparent p-6 z-20 flex flex-col justify-end">
         <div className="flex items-center gap-4 justify-center">
             <button onClick={togglePlay} className="p-3 bg-white text-black rounded-full hover:scale-105 transition-transform">
                 {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
             </button>
         </div>
         
         {/* Timeline dots */}
         <div className="flex justify-center gap-2 mt-4">
             {videos.map((_, idx) => (
                 <button 
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-1 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-indigo-500' : 'w-2 bg-white/30 hover:bg-white/60'}`}
                 />
             ))}
         </div>
      </div>
    </div>
  );
};
