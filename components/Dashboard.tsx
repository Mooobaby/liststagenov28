
import React, { useState, useMemo, useRef } from 'react';
import { ImageJob, JobMode, RoomType } from '../types';
import { Plus, Search, Layers, Sofa, X, Download, MapPin, Trash2, Sparkles, CheckSquare, MoreHorizontal, Image as ImageIcon, ArrowRight, Loader2, Wand2, Edit2, ArrowRightCircle, FileBadge, Video, PlayCircle } from 'lucide-react';
import { StatusBadge } from './UIAtoms';
import { ImageUpload } from './ImageUpload';
import { LocationMap } from './LocationMap';
import { processUploadedFiles } from '../services/fileProcessingService';

interface DashboardProps {
  jobs: ImageJob[];
  viewType: 'workbench' | 'vacant' | 'staged';
  onOpenJob: (id: string, tool?: 'settings' | 'chat' | 'description' | 'overlay') => void;
  onUpload: (files: File[], mode: JobMode) => void;
  onDelete: (id: string) => void;
  isPro: boolean;
  uploadMode: JobMode | null;
  onSetUploadMode: (mode: JobMode | null) => void;
  onToggleSelection?: (id: string) => void;
  onSelectAll?: (select: boolean) => void;
  onBulkUpdate?: (updates: Partial<ImageJob>) => void;
  onBulkGenerate?: () => void;
  onBulkDelete?: () => void;
  onBulkDownload?: () => void;
  onGeneratePresentation?: () => void;
  onGenerateWalkthrough?: () => void;
  onPlayWalkthrough?: () => void;
  onUpdateJob?: (id: string, updates: Partial<ImageJob>) => void;
  onUpdateAddress?: (ids: string[], address: string) => void;
  onPromoteToStaging?: (id: string) => void;
  notify?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
    jobs, viewType, onOpenJob, onUpload, onDelete, isPro,
    uploadMode, onSetUploadMode,
    onToggleSelection, onSelectAll, onBulkUpdate, onBulkGenerate, onBulkDelete, onBulkDownload, onGeneratePresentation, onGenerateWalkthrough, onPlayWalkthrough, onUpdateJob, onUpdateAddress, onPromoteToStaging,
    notify
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingAddressGroup, setEditingAddressGroup] = useState<string | null>(null);
  const [tempAddress, setTempAddress] = useState('');
  
  // Hidden file input ref for direct button access
  const directFileInputRef = useRef<HTMLInputElement>(null);

  const selectedJobs = jobs.filter(j => j.isSelected);
  const selectedCount = selectedJobs.length;
  const allSelected = jobs.length > 0 && selectedCount === jobs.length;

  const filteredJobs = useMemo(() => jobs.filter(j => {
      const term = searchQuery.toLowerCase();
      return (j.fileName.toLowerCase().includes(term) || j.roomType.toLowerCase().includes(term) || (j.address && j.address.toLowerCase().includes(term)));
  }), [jobs, searchQuery]);

  const { sortedGroups, unlocated } = useMemo(() => {
      const groups: Record<string, { address: string, location: {lat: number, lng: number} | null, jobs: ImageJob[] }> = {};
      const unlocated: ImageJob[] = [];

      filteredJobs.forEach(job => {
          if (job.address && job.location) {
              if (!groups[job.address]) {
                  groups[job.address] = { address: job.address, location: job.location, jobs: [] };
              }
              groups[job.address].jobs.push(job);
          } else {
              unlocated.push(job);
          }
      });

      const sortedGroups = Object.values(groups).sort((a, b) => a.address.localeCompare(b.address));
      return { sortedGroups, unlocated };
  }, [filteredJobs]);

  const bulkActionLabel = useMemo(() => {
      if (selectedCount === 0) return 'Generate';
      
      const allDeclutter = selectedJobs.every(j => j.mode === 'DECLUTTER');
      const allStaging = selectedJobs.every(j => j.mode === 'STAGING');
      const allCompleted = selectedJobs.every(j => j.status === 'COMPLETED' && j.resultUrl);
      const allPending = selectedJobs.every(j => j.status === 'PENDING' || j.status === 'ERROR' || j.status === 'ANALYZING');
      const allVideo = selectedJobs.every(j => j.mode === 'VIDEO');

      // 1. Ready to Vacate
      if (allDeclutter && allPending) return `Vacate (${selectedCount})`;
      
      // 2. Vacancy Complete -> Move to Staging
      if (allDeclutter && allCompleted) return `Move to Staging`;

      // 3. Ready to Stage
      if (allStaging && allPending) return `Stage (${selectedCount})`;

      // 4. Video pending
      if (allVideo && allPending) return `Generate Videos (${selectedCount})`;

      return `Generate (${selectedCount})`;
  }, [selectedJobs, selectedCount]);

  // Check if we can create a walkthrough (mix of images ready for video gen)
  const canCreateWalkthrough = selectedJobs.length > 0 && selectedJobs.every(j => j.resultUrl || j.previewUrl);
  // Check if we can PLAY a walkthrough (all selected are completed videos)
  const canPlayWalkthrough = selectedJobs.length > 0 && selectedJobs.every(j => j.videoUrl);

  const handleSaveAddress = (oldAddress: string, jobIds: string[]) => {
      if (onUpdateAddress && tempAddress.trim() !== oldAddress) {
          onUpdateAddress(jobIds, tempAddress);
      }
      setEditingAddressGroup(null);
  };

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          try {
              let finalImages = await processUploadedFiles(e.target.files);
              if (finalImages.length > 0) {
                  if (!isPro && finalImages.length > 1) {
                      finalImages = [finalImages[0]];
                  }
                  onUpload(finalImages, 'DECLUTTER');
              }
          } catch (error) {
              console.error("Direct upload failed", error);
              notify?.("Failed to process files.", "error");
          }
      }
      // Reset
      if (directFileInputRef.current) directFileInputRef.current.value = '';
  };

  // --- Upload Mode View ---
  if (uploadMode) {
      return (
          <div className="max-w-5xl mx-auto pt-safe px-6 animate-fade-in-up min-h-screen flex flex-col">
              <div className="flex items-center justify-between mb-8 pt-12">
                  <div>
                    <h2 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Add Photos</h2>
                    <p className="text-slate-500 mt-1">Import photos to automatically clean and vacate them.</p>
                  </div>
                  <button onClick={() => onSetUploadMode(null)} className="p-3 hover:bg-slate-100 rounded-full transition-colors group">
                    <X className="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors"/>
                  </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-sm flex-grow mb-12 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                  
                  <div className="w-full max-w-2xl text-center mb-10 relative z-10">
                       <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wide mb-6">
                            <Sparkles className="w-3.5 h-3.5" /> Virtual Vacancy Mode
                       </div>
                       <h3 className="text-2xl font-bold text-slate-900 mb-3">Drag & Drop or Click to Upload</h3>
                       <p className="text-slate-500">We'll automatically detect room types and remove clutter.</p>
                  </div>
                  
                  <div className="relative z-10 w-full max-w-xl">
                    <ImageUpload onImagesSelected={(f) => { onUpload(f, 'DECLUTTER'); }} allowMultiple={isPro} />
                  </div>
              </div>
          </div>
      );
  }

  const getHeaderTitle = () => {
      if (viewType === 'workbench') return 'Workbench';
      if (viewType === 'vacant') return 'Vacant Photos';
      if (viewType === 'staged') return 'Staged Photos';
      return 'All Photos';
  };

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1800px] mx-auto relative min-h-screen flex flex-col pt-safe px-4 md:px-8 2xl:px-12 transition-all">
      
      {/* Hidden File Input for Direct Upload Button */}
      <input 
          type="file" 
          ref={directFileInputRef} 
          className="hidden" 
          onChange={handleDirectUpload} 
          multiple={isPro}
          accept="image/jpeg,image/png,image/webp,.zip,application/zip,application/x-zip-compressed"
      />

      {/* Header Toolbar */}
      <div className="sticky top-4 z-40 mb-8">
          <div className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-2xl px-6 py-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
             
             {/* Left: Title / Selection */}
             <div className="flex items-center gap-6 flex-wrap lg:flex-nowrap w-full">
                 {selectedCount > 0 ? (
                    <div className="flex items-center gap-2 lg:gap-4 bg-slate-900 text-white px-5 py-2.5 rounded-xl shadow-lg animate-in fade-in zoom-in-95 w-full lg:w-auto overflow-x-auto">
                        <button onClick={() => onSelectAll?.(!allSelected)} className="hover:text-indigo-300 transition-colors flex-shrink-0">
                            {allSelected ? <CheckSquare className="w-5 h-5" /> : <div className="w-5 h-5 border-2 border-white/40 rounded bg-transparent"></div>}
                        </button>
                        <span className="font-bold text-sm whitespace-nowrap">{selectedCount} Selected</span>
                        <div className="w-px h-4 bg-white/20 mx-2 flex-shrink-0"></div>
                        
                        {/* Integrated Bulk Actions in Header */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <button 
                                onClick={onBulkGenerate} 
                                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold transition-colors"
                            >
                                <Sparkles className="w-3.5 h-3.5" /> {bulkActionLabel}
                            </button>
                            
                            {/* Walkthrough Actions */}
                            {canPlayWalkthrough && (
                                <button onClick={onPlayWalkthrough} className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded-lg text-xs font-bold transition-colors">
                                    <PlayCircle className="w-3.5 h-3.5" /> Play Walkthrough
                                </button>
                            )}
                            {!canPlayWalkthrough && canCreateWalkthrough && (
                                <button onClick={onGenerateWalkthrough} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors" title="Create Video Walkthrough">
                                    <Video className="w-4 h-4" />
                                </button>
                            )}

                            <button onClick={onBulkDownload} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors" title="Download Selected">
                                <Download className="w-4 h-4" />
                            </button>
                            <button onClick={onGeneratePresentation} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors" title="Create Listing Presentation">
                                <FileBadge className="w-4 h-4" />
                            </button>
                            <button onClick={onBulkDelete} className="p-1.5 hover:bg-red-500/50 rounded-lg transition-colors" title="Delete Selected">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="w-px h-4 bg-white/20 mx-2 flex-shrink-0"></div>
                        <button onClick={() => onSelectAll?.(false)} className="text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap">Clear</button>
                    </div>
                 ) : (
                     <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-3">
                            {getHeaderTitle()} 
                        </h1>
                        <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
                        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider hidden sm:block">{filteredJobs.length} Photos</span>
                    </div>
                 )}
             </div>

             {/* Right: Controls */}
             <div className="flex items-center gap-3 w-full lg:w-auto flex-wrap md:flex-nowrap">
                 {selectedCount === 0 && (
                     <>
                        <div className="relative group w-full lg:w-auto">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Search..." 
                                value={searchQuery} 
                                onChange={(e) => setSearchQuery(e.target.value)} 
                                className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none w-full lg:w-64 transition-all shadow-sm" 
                            />
                        </div>
                        {/* Direct Upload Button triggering hidden input */}
                        <button onClick={() => directFileInputRef.current?.click()} className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 whitespace-nowrap flex-shrink-0 flex-grow md:flex-grow-0 justify-center">
                            <Plus className="w-4 h-4" /> <span className="inline">Add Photos</span>
                        </button>
                     </>
                 )}
             </div>
          </div>
      </div>

      {/* Content Area */}
      <div className="pb-32 space-y-12 px-2 md:px-0">
         
         {/* Empty State */}
         {filteredJobs.length === 0 && (
             <div className="flex flex-col items-center justify-center py-24 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200 mx-4 md:mx-0">
                 <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                    <ImageIcon className="w-8 h-8 text-slate-300" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 mb-2">No photos found</h3>
                 <p className="text-slate-500 max-w-sm mx-auto mb-8">Get started by uploading your property photos. We'll organize them by address automatically.</p>
                 <button onClick={() => directFileInputRef.current?.click()} className="text-indigo-600 font-bold hover:underline">
                     Upload Photos
                 </button>
             </div>
         )}

         {/* Address Groups */}
         {sortedGroups.map(group => (
            <div key={group.address} className="animate-in fade-in duration-500">
                <div className="flex flex-col xl:flex-row gap-8 items-start">
                    
                    {/* Sticky Location Header */}
                    <div className="w-full xl:w-72 flex-shrink-0 xl:sticky xl:top-32 z-0">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group/map transition-all hover:shadow-md">
                            {/* Map Area */}
                            <div className="h-32 w-full relative bg-slate-100">
                                 <LocationMap lat={group.location!.lat} lng={group.location!.lng} />
                            </div>
                            
                            {/* Address Info */}
                            <div className="p-5">
                                {editingAddressGroup === group.address ? (
                                    <div className="space-y-3">
                                        <input 
                                            type="text" 
                                            value={tempAddress} 
                                            onChange={(e) => setTempAddress(e.target.value)}
                                            className="w-full p-2 text-sm bg-slate-50 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                                            autoFocus
                                        />
                                        <div className="flex gap-2">
                                            <button onClick={() => handleSaveAddress(group.address, group.jobs.map(j => j.id))} className="flex-1 bg-indigo-600 text-white text-xs py-2 rounded-lg font-bold hover:bg-indigo-700">Save</button>
                                            <button onClick={() => setEditingAddressGroup(null)} className="flex-1 bg-white border border-slate-200 text-slate-600 text-xs py-2 rounded-lg font-bold hover:bg-slate-50">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="flex justify-between items-start gap-2 group/edit">
                                            <h2 className="font-bold text-slate-900 text-base leading-snug">{group.address}</h2>
                                            <button onClick={() => { setEditingAddressGroup(group.address); setTempAddress(group.address); }} className="opacity-0 group-hover/edit:opacity-100 text-slate-400 hover:text-indigo-600 transition-all"><Edit2 className="w-3.5 h-3.5"/></button>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2 text-xs text-slate-500 font-medium">
                                            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{group.jobs.length} Photos</span>
                                            <span>•</span>
                                            <span>{group.location?.lat.toFixed(3)}, {group.location?.lng.toFixed(3)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Photo Grid - Responsive */}
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 w-full">
                        {group.jobs.map(job => (
                            <JobCard 
                                key={job.id} 
                                job={job} 
                                onOpenJob={onOpenJob} 
                                onToggleSelection={onToggleSelection} 
                                onDelete={onDelete} 
                                onUpdateJob={onUpdateJob}
                                onPromoteToStaging={onPromoteToStaging}
                            />
                        ))}
                    </div>
                </div>
            </div>
         ))}

         {/* Uncategorized Photos */}
         {unlocated.length > 0 && (
             <div className={sortedGroups.length > 0 ? "pt-12 border-t border-slate-200" : ""}>
                 {sortedGroups.length > 0 && (
                     <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2 px-4 md:px-0">
                         <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                         Other Photos
                     </h2>
                 )}
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                     {unlocated.map(job => (
                         <JobCard 
                            key={job.id} 
                            job={job} 
                            onOpenJob={onOpenJob} 
                            onToggleSelection={onToggleSelection} 
                            onDelete={onDelete} 
                            onUpdateJob={onUpdateJob}
                            onPromoteToStaging={onPromoteToStaging}
                        />
                     ))}
                 </div>
             </div>
         )}
      </div>
    </div>
  );
};

// --- Redesigned Job Card ---
const JobCard: React.FC<{ 
    job: ImageJob, 
    onOpenJob: (id: string, tool?: 'settings' | 'chat' | 'description' | 'overlay') => void, 
    onToggleSelection?: (id: string) => void, 
    onDelete: (id: string) => void, 
    onUpdateJob?: (id: string, updates: Partial<ImageJob>) => void,
    onPromoteToStaging?: (id: string) => void
}> = ({ job, onOpenJob, onToggleSelection, onDelete, onUpdateJob, onPromoteToStaging }) => {
    const isLoading = !job.previewUrl && !job.resultUrl;
    const isProcessing = job.status === 'PROCESSING' || job.status === 'ANALYZING';
    const displayImage = job.resultUrl || job.previewUrl;
    const isReadyForStaging = job.mode === 'DECLUTTER' && job.status === 'COMPLETED' && job.resultUrl;
    const hasVideo = !!job.videoUrl;

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        const link = document.createElement('a');
        link.href = hasVideo ? job.videoUrl! : displayImage!;
        link.download = `${job.fileName}.${hasVideo ? 'mp4' : 'jpg'}`;
        link.click();
    };

    return (
        <div 
            className={`
                group relative bg-white rounded-2xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1 border border-slate-200
                ${job.isSelected ? 'bg-indigo-50/30 ring-2 ring-indigo-500 ring-offset-2 ring-offset-white' : ''}
            `}
            onClick={() => onOpenJob(job.id)}
        >
            {/* Image Area (Clickable) */}
            <div className="aspect-[4/3] relative overflow-hidden bg-slate-100 cursor-pointer">
                {!isLoading ? (
                    hasVideo ? (
                        <video 
                            src={job.videoUrl!} 
                            className="w-full h-full object-cover" 
                            muted 
                            loop 
                            onMouseOver={e => e.currentTarget.play()} 
                            onMouseOut={e => e.currentTarget.pause()} 
                        />
                    ) : (
                        <img 
                            src={displayImage} 
                            alt={job.fileName} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            loading="lazy"
                        />
                    )
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Loader2 className="w-6 h-6 text-slate-300 animate-spin" />
                    </div>
                )}

                {/* Selection Checkbox (Top Left) */}
                <button 
                    onClick={(e) => { e.stopPropagation(); onToggleSelection?.(job.id); }}
                    className={`absolute top-3 left-3 z-20 transition-all duration-200 rounded-md shadow-sm ${job.isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100'}`}
                >
                    {job.isSelected ? (
                        <div className="w-6 h-6 bg-indigo-600 rounded-md flex items-center justify-center text-white">
                            <CheckSquare className="w-4 h-4" />
                        </div>
                    ) : (
                        <div className="w-6 h-6 bg-white/90 hover:bg-white rounded-md border border-slate-300"></div>
                    )}
                </button>

                {/* Processing Overlay */}
                {isProcessing && (
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-white">
                        <Loader2 className="w-8 h-8 animate-spin mb-2" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Processing</span>
                    </div>
                )}

                {/* Video Indicator */}
                {hasVideo && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
                        <div className="w-12 h-12 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center">
                            <PlayCircle className="w-6 h-6 text-white" />
                        </div>
                    </div>
                )}

                {/* Type Badge (Bottom Left of Image) */}
                <div className="absolute bottom-3 left-3 z-10">
                    <span className="bg-black/50 backdrop-blur-md text-white text-[10px] font-bold uppercase px-2 py-1 rounded-lg border border-white/10">
                        {job.roomType}
                    </span>
                </div>

                {/* Vacant Ready Overlay Action - Floating CTA style for dashboard */}
                {isReadyForStaging && !isProcessing && (
                     <div className="absolute inset-0 bg-indigo-900/10 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[1px] p-4">
                          <button 
                            onClick={(e) => { e.stopPropagation(); onPromoteToStaging?.(job.id); }}
                            className="bg-white text-indigo-600 px-5 py-2.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2 hover:scale-105 transition-transform animate-float-up ring-1 ring-indigo-100"
                          >
                              Stage Now <ArrowRight className="w-3.5 h-3.5" /> 
                          </button>
                     </div>
                )}
            </div>

            {/* Card Actions & Info (Always Visible) */}
            <div className="p-4 bg-white flex flex-col gap-3">
                <div className="flex justify-between items-start gap-2">
                     <h3 className="font-bold text-sm text-slate-900 truncate flex-1" title={job.fileName}>{job.fileName}</h3>
                     <StatusBadge status={job.status} error={null} />
                </div>
                
                {/* Quick Actions Toolbar */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                    <button 
                        onClick={(e) => { e.stopPropagation(); onOpenJob(job.id); }}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 text-xs font-bold transition-colors col-span-1"
                    >
                        <Wand2 className="w-3.5 h-3.5" /> Studio
                    </button>
                    <button 
                        onClick={handleDownload}
                        className="flex items-center justify-center py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
                        title="Download"
                    >
                        <Download className="w-3.5 h-3.5" />
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(job.id); }}
                        className="flex items-center justify-center py-2 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
                        title="Delete"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
