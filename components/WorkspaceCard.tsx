import React from 'react';
import { 
  Loader2, CheckCircle2, Trash2, MessageSquare, Settings2, 
  ChevronDown, Sparkles, RotateCcw, Wand2, HelpCircle, MousePointerClick, Download, FileText, LayoutTemplate, CreditCard, MapPin, Tag, Briefcase, ArrowUpToLine, ArrowDownToLine, Sun, Moon, Lock, Eraser, Sofa, ArrowRightCircle, ArrowRight
} from 'lucide-react';
import { ImageJob, RoomType, SubscriptionTier, ListingDetails, OverlaySettings } from '../types';
import { ComparisonSlider } from './ComparisonSlider';
import { StatusBadge, ScanningOverlay } from './UIAtoms';
import { AspectRatioSelector } from './AspectRatioSelector';
import { StagingStyleSelector } from './StagingStyleSelector';
import { ApplianceSelector } from './ApplianceSelector';
import { ChatPanel } from './ChatPanel';

interface WorkspaceCardProps {
  job: ImageJob;
  cardMode: 'config' | 'chat' | 'description' | 'overlay';
  subscriptionTier: SubscriptionTier;
  onToggleSelection: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleCardMode: (id: string, mode?: 'config' | 'chat' | 'description' | 'overlay') => void;
  onUpdate: (id: string, updates: Partial<ImageJob>) => void;
  onProcess: (job: ImageJob) => void;
  onFinalize: (id: string) => void;
  onChatRefine: (text: string, jobId: string, isDescription?: boolean) => void;
  onDownload: (job: ImageJob) => void;
  onApplyOverlay?: (job: ImageJob) => void;
}

export const WorkspaceCard: React.FC<WorkspaceCardProps> = ({
  job, cardMode, subscriptionTier, onToggleSelection, onDelete, onToggleCardMode, onUpdate, onProcess, onFinalize, onChatRefine, onDownload, onApplyOverlay
}) => {
    const isPro = subscriptionTier === SubscriptionTier.PRO;
    const isPaid = subscriptionTier !== SubscriptionTier.FREE; 
    const isMarketing = job.mode === 'MARKETING';

    // Stage switching logic
    const handleStageChange = (stage: 'clean' | 'furnish' | 'market') => {
        if (stage === 'clean') {
            onUpdate(job.id, { mode: 'DECLUTTER' });
        } else if (stage === 'furnish') {
            onUpdate(job.id, { mode: 'STAGING' });
        } else if (stage === 'market') {
            onUpdate(job.id, { mode: 'MARKETING' });
        }
    };

    const handlePromoteResult = () => {
        if (job.resultUrl) {
            // Instant promotion
            onUpdate(job.id, { 
                previewUrl: job.resultUrl, 
                resultUrl: null, 
                history: [], 
                historyIndex: -1 
            });
        }
    };

    return (
    <div className={`bg-white rounded-xl border transition-all duration-300 overflow-hidden ${job.isSelected ? 'ring-2 ring-indigo-600 border-transparent shadow-lg' : 'border-slate-200 shadow-sm hover:shadow-md'}`}>
        <div className="flex flex-col lg:flex-row h-auto lg:h-[650px]">
            {/* Left: Image Area */}
            <div className="w-full lg:flex-1 relative bg-slate-50 h-[350px] lg:h-full flex flex-col border-b lg:border-b-0 lg:border-r border-slate-100">
                 {/* Content Container */}
                 <div className="flex-1 w-full overflow-hidden flex items-center justify-center p-4">
                     <div className="relative inline-block max-w-full max-h-full flex items-center justify-center">
                         {job.resultUrl ? (
                            <ComparisonSlider beforeImage={job.previewUrl} afterImage={job.resultUrl} isIntrinsic={true} />
                         ) : (
                            job.previewUrl ? (
                                <img 
                                    src={job.previewUrl} 
                                    alt="Preview" 
                                    className="max-w-full max-h-full object-contain rounded shadow-sm" 
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full min-h-[200px] w-full"><Loader2 className="animate-spin text-slate-300 w-8 h-8"/></div>
                            )
                         )}

                         {/* Watermark */}
                         {job.resultUrl && !isPaid && (
                            <div 
                                className="absolute bottom-[5%] right-[5%] text-white/80 font-black pointer-events-none select-none z-10"
                                style={{ 
                                    fontSize: 'clamp(12px, 3cqw, 24px)', 
                                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                    opacity: 0.7
                                }}
                            >
                                ListStage.com
                            </div>
                         )}
                         
                         {/* Scan Effect */}
                         {job.status === 'ANALYZING' && <ScanningOverlay label="Analyzing..." color="blue" />}
                         {job.status === 'PROCESSING' && <ScanningOverlay label={job.mode === 'MARKETING' ? "Applying..." : "Generating..."} color="indigo" />}
                     </div>

                     {/* Selection Checkbox */}
                     <div className="absolute top-0 left-0 z-30">
                        <div className="relative">
                            <input 
                            type="checkbox" 
                            checked={job.isSelected}
                            onChange={() => onToggleSelection(job.id)}
                            disabled={job.status === 'PROCESSING'}
                            className="peer appearance-none w-5 h-5 rounded bg-white border border-slate-300 checked:bg-indigo-600 checked:border-indigo-600 cursor-pointer shadow-sm m-3"
                            />
                            <CheckCircle2 className="w-3 h-3 text-white absolute top-4 left-4 pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                     </div>
                     
                     {/* Status Badge */}
                     <div className="absolute top-3 right-3 z-30">
                         <StatusBadge status={job.status} error={job.error} />
                     </div>

                     {/* Promote Result Button (Chaining) */}
                     {job.resultUrl && job.status === 'COMPLETED' && (
                        <button 
                            onClick={handlePromoteResult}
                            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg hover:scale-105 transition-all z-30 flex items-center gap-2 backdrop-blur"
                            title="Use this result as the input for the next stage"
                        >
                            <ArrowRightCircle className="w-4 h-4 text-indigo-400" />
                            Use as Input for Next Stage
                        </button>
                     )}
                </div>

                {/* Filename Footer */}
                <div className="w-full bg-white border-t border-slate-100 px-4 py-3 flex justify-between items-center text-slate-700 z-20 relative flex-shrink-0">
                     <div className="flex-1 min-w-0 mr-4">
                        <button 
                            onClick={() => onDownload(job)}
                            className="text-xs font-semibold truncate flex items-center gap-2 text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                            title="Download Image"
                        >
                            <Download className="w-3.5 h-3.5 flex-shrink-0" />
                            {job.fileName}
                        </button>
                     </div>
                     <div className="flex gap-2 flex-shrink-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded">{job.roomType}</span>
                        {job.mode === 'MARKETING' && <span className="text-[10px] font-bold uppercase tracking-wider bg-violet-100 text-violet-600 px-2 py-0.5 rounded flex items-center gap-1"><LayoutTemplate className="w-3 h-3"/> Marketing</span>}
                     </div>
                </div>
            </div>

            {/* Right: Config/Chat/Description/Overlay Panel */}
            <div className="w-full lg:w-[380px] flex flex-col bg-white h-[600px] lg:h-full z-10">
                {/* Tabs Header */}
                <div className="flex border-b border-slate-100 flex-shrink-0 bg-slate-50/50 overflow-x-auto custom-scrollbar">
                    <button 
                        onClick={() => onToggleCardMode(job.id, 'config')}
                        className={`flex-1 min-w-[80px] py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center justify-center gap-2 ${cardMode === 'config' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:bg-slate-100'}`}
                    >
                        <Settings2 className="w-3.5 h-3.5" /> Settings
                    </button>
                    <button 
                        onClick={() => onToggleCardMode(job.id, 'description')}
                        className={`relative flex-1 min-w-[80px] py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center justify-center gap-2 ${cardMode === 'description' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:bg-slate-100'}`}
                    >
                        <FileText className="w-3.5 h-3.5" /> 
                        Desc.
                        {!isPro && <Lock className="w-3 h-3 text-slate-400 ml-1" />}
                    </button>
                </div>

                {cardMode === 'config' && (
                    <div className="flex-grow flex flex-col overflow-y-auto custom-scrollbar p-5 gap-5">
                        
                        {/* WORKFLOW STAGES */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">Workflow Stage</label>
                            <div className="grid grid-cols-3 gap-2">
                                <button 
                                    onClick={() => handleStageChange('clean')}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${job.mode === 'DECLUTTER' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
                                >
                                    <Eraser className="w-5 h-5" />
                                    <span className="text-xs font-bold">1. Clean</span>
                                </button>
                                <button 
                                    onClick={() => handleStageChange('furnish')}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${job.mode === 'STAGING' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
                                >
                                    <Sofa className="w-5 h-5" />
                                    <span className="text-xs font-bold">2. Furnish</span>
                                </button>
                                <button 
                                    onClick={() => handleStageChange('market')}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${job.mode === 'MARKETING' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
                                >
                                    <LayoutTemplate className="w-5 h-5" />
                                    <span className="text-xs font-bold">3. Market</span>
                                </button>
                            </div>
                        </div>

                        <div className="space-y-5 border-t border-slate-100 pt-5">
                            {job.mode !== 'MARKETING' && (
                            <>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Room Type</label>
                                    <div className="relative group">
                                        <select 
                                            value={job.roomType}
                                            onChange={(e) => onUpdate(job.id, { roomType: e.target.value as RoomType })}
                                            disabled={job.status === 'PROCESSING'}
                                            className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2.5 pl-3 pr-10 rounded-lg text-sm font-medium focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer transition-all"
                                        >
                                        {['Kitchen', 'Living Room', 'Bedroom', 'Bathroom', 'Dining Room', 'Laundry', 'Exterior', 'Garage', 'Entryway', 'Loft', 'Other'].map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Output Format</label>
                                    <AspectRatioSelector 
                                        value={job.targetRatio}
                                        onChange={(ratio) => onUpdate(job.id, { targetRatio: ratio })}
                                        disabled={job.status === 'PROCESSING'}
                                    />
                                </div>

                                {job.mode === 'DECLUTTER' && (
                                    <div className="pt-4 border-t border-slate-100">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                Keep Appliances
                                            </label>
                                        </div>
                                        <ApplianceSelector 
                                            settings={job.settings} 
                                            onChange={(newSettings) => onUpdate(job.id, { settings: newSettings })}
                                            disabled={job.status === 'PROCESSING'}
                                        />
                                    </div>
                                )}

                                {job.mode === 'STAGING' && (
                                    <div className="pt-4 border-t border-slate-100">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                Furniture Style
                                            </label>
                                        </div>
                                        <StagingStyleSelector 
                                            value={job.stagingStyle}
                                            onChange={(style) => onUpdate(job.id, { stagingStyle: style })}
                                            disabled={job.status === 'PROCESSING'}
                                        />
                                    </div>
                                )}
                            </>
                            )}
                            
                            {job.mode === 'MARKETING' && (
                                <div className="pt-4 border-t border-slate-100 text-center">
                                    <p className="text-sm text-slate-500 mb-3">
                                        Open full Studio View to access the Overlay Editor.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Pro Feature Tabs (Hidden if Pro) */}
                {cardMode === 'description' && !isPro ? (
                    <div className="flex-grow flex items-center justify-center p-6 text-center bg-slate-50">
                         <div>
                            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Lock className="w-6 h-6 text-indigo-600" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">Unlock Pro Features</h3>
                            <p className="text-sm text-slate-500 mb-6">Upgrade to access AI Descriptions and Overlays.</p>
                         </div>
                    </div>
                ) : (
                    <>
                    {cardMode === 'description' && (
                        <div className="flex-grow overflow-hidden flex flex-col bg-slate-50">
                            <div className="p-4 bg-white border-b border-slate-100">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Listing Description</label>
                                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 leading-relaxed italic">
                                    "{job.description || "Generate description..."}"
                                </div>
                            </div>
                            <div className="flex-grow overflow-hidden flex flex-col">
                                 <div className="bg-indigo-50/80 backdrop-blur border-b border-indigo-100 p-2 flex gap-2 items-center justify-center">
                                    <FileText className="w-3 h-3 text-indigo-600" />
                                    <p className="text-[10px] text-indigo-900 font-medium">
                                        Chat below to refine this write-up.
                                    </p>
                                </div>
                                <ChatPanel 
                                    messages={job.descriptionChatHistory || []} 
                                    onSendMessage={(txt) => onChatRefine(txt, job.id, true)} 
                                    isProcessing={job.status === 'PROCESSING'}
                                    placeholder="E.g. 'Make it shorter', 'Mention the view'..."
                                />
                            </div>
                        </div>
                    )}
                    </>
                )}
                
                {/* Actions Footer */}
                {cardMode !== 'overlay' && (
                    <div className="p-4 border-t border-slate-100 bg-white flex-shrink-0">
                         {job.status === 'PROCESSING' ? (
                            <button disabled className="w-full flex justify-center items-center gap-2 text-indigo-600 bg-indigo-50 px-4 py-3 rounded-lg text-sm font-semibold opacity-80 cursor-wait">
                                <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                            </button>
                         ) : (
                            !isMarketing ? (
                                <button
                                    onClick={() => onProcess(job)}
                                    className="next-step-glow w-full flex justify-center items-center gap-2 text-white bg-slate-900 px-4 py-3 rounded-lg font-semibold text-sm hover:bg-slate-800 transition-all shadow-sm"
                                >
                                    <Sparkles className="w-4 h-4 text-indigo-300" /> 
                                    <span>
                                        {job.resultUrl 
                                            ? (job.mode === 'DECLUTTER' ? 'Redo Vacancy' : 'Regenerate Staging')
                                            : (job.mode === 'DECLUTTER' ? 'Vacate Room' : 'Virtual Stage')
                                        }
                                    </span>
                                </button>
                            ) : (
                                <div className="text-center text-xs text-slate-500 font-medium py-2 bg-slate-50 rounded-lg border border-slate-100">
                                    Open Studio View to edit overlay
                                </div>
                            )
                         )}
                    </div>
                )}
            </div>
        </div>
    </div>
    );
};