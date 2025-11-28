
import React from 'react';
import { Edit3, MapPin, Trash2, Undo2, Download } from 'lucide-react';
import { ImageJob, SubscriptionTier } from '../types';

interface GalleryCardProps {
  job: ImageJob;
  subscriptionTier: SubscriptionTier;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveToWorkspace: (id: string) => void;
  onShowMap: (location: { lat: number; lng: number }) => void;
  onDownload: (job: ImageJob) => void;
}

export const GalleryCard: React.FC<GalleryCardProps> = ({ job, subscriptionTier, onEdit, onDelete, onMoveToWorkspace, onShowMap, onDownload }) => {
  const isPro = subscriptionTier === SubscriptionTier.PRO;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col group">
        <div className="aspect-[4/3] relative bg-slate-100 overflow-hidden">
            <img src={job.resultUrl!} alt="Result" className="w-full h-full object-cover" />
            
            {/* Visual Watermark Overlay (Not Burned In) */}
            {!isPro && (
                <div 
                    className="absolute bottom-[5%] right-[5%] text-white/80 font-black pointer-events-none select-none z-10"
                    style={{ 
                        fontSize: 'clamp(12px, 6cqw, 24px)', 
                        textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                        opacity: 0.7
                    }}
                >
                    ListStage.com
                </div>
            )}

            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-3 backdrop-blur-[1px]">
                 <button 
                    onClick={() => onEdit(job.id)}
                    className="bg-white text-slate-900 px-4 py-2 rounded-lg text-xs font-bold shadow-lg hover:bg-slate-50 transition-colors flex items-center gap-2 border border-slate-200"
                >
                    <Edit3 className="w-3 h-3" /> Edit
                </button>
            </div>

            {/* Tags */}
            <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                 <span className="bg-white/90 text-slate-800 text-[10px] font-bold px-2 py-1 rounded shadow-sm border border-slate-100">{job.roomType}</span>
                 {job.location && (
                    <button onClick={(e) => { e.stopPropagation(); onShowMap(job.location!); }} className="bg-white/90 text-slate-800 p-1 rounded shadow-sm hover:bg-white transition-colors mt-1 border border-slate-100">
                        <MapPin className="w-3 h-3" />
                    </button>
                 )}
            </div>
        </div>

        <div className="p-4 flex flex-col gap-3 flex-grow">
            <div className="flex justify-between items-start">
                <div>
                    <h4 className="text-sm font-bold text-slate-900 truncate w-40" title={job.fileName}>{job.fileName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">{job.mode === 'STAGING' ? `Staged • ${job.stagingStyle}` : 'Decluttered'}</p>
                </div>
                <button onClick={() => onDelete(job.id)} className="text-slate-400 hover:text-red-600 transition-colors p-1 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
            
            <div className="mt-auto grid grid-cols-2 gap-2">
                <button 
                    onClick={() => onMoveToWorkspace(job.id)}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white text-slate-700 rounded-lg hover:bg-slate-50 text-xs font-semibold transition-colors border border-slate-200"
                    title="Move back to workspace"
                >
                    <Undo2 className="w-3 h-3" /> Edit
                </button>
                <button 
                    onClick={() => onDownload(job)}
                    className="flex items-center justify-center gap-2 bg-slate-900 text-white py-2 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                    <Download className="w-3 h-3" /> Download
                </button>
            </div>
        </div>
    </div>
  );
};
