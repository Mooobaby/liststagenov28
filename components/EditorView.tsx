
import React, { useState } from 'react';
import { ArrowLeft, Undo2, Redo2, Paintbrush, CheckCircle2, X } from 'lucide-react';
import { ImageJob } from '../types';
import { ComparisonSlider } from './ComparisonSlider';
import { ScanningOverlay } from './UIAtoms';
import { MaskEditor } from './MaskEditor';
import { ChatPanel } from './ChatPanel';

interface EditorViewProps {
  job: ImageJob;
  isMaskingMode: boolean;
  onToggleMaskingMode: () => void;
  onClose: () => void;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  onFinalize: (id: string) => void;
  onUpdateMask: (id: string, mask: string | null) => void;
  onChatRefine: (text: string, jobId: string) => void;
}

export const EditorView: React.FC<EditorViewProps> = ({
  job, isMaskingMode, onToggleMaskingMode, onClose, onUndo, onRedo, onFinalize, onUpdateMask, onChatRefine
}) => {
    return (
        <div className="max-w-8xl mx-auto w-full h-[calc(100vh-6rem)] flex flex-col gap-4 animate-in fade-in duration-300 p-4">
        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <button onClick={onClose} className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-semibold text-sm px-4 py-2 hover:bg-slate-50 rounded-md transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back
            </button>
            
            <div className="flex items-center gap-2">
                <div className="flex bg-slate-50 border border-slate-100 rounded-md p-1">
                    <button 
                        onClick={() => onUndo(job.id)} 
                        disabled={job.historyIndex <= 0}
                        className="p-2 text-slate-500 hover:text-indigo-600 disabled:opacity-30 hover:bg-white rounded-md transition-all"
                        title="Undo previous action"
                    >
                        <Undo2 className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => onRedo(job.id)}
                        disabled={job.historyIndex >= job.history.length - 1}
                        className="p-2 text-slate-500 hover:text-indigo-600 disabled:opacity-30 hover:bg-white rounded-md transition-all"
                        title="Redo previous action"
                    >
                        <Redo2 className="w-4 h-4" />
                    </button>
                </div>
                <div className="w-px h-6 bg-slate-200 mx-2" />
                <button 
                    onClick={onToggleMaskingMode}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-all ${isMaskingMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                    title="Use a brush to select specific areas to edit"
                >
                    <Paintbrush className="w-4 h-4" /> Mask
                </button>
                <button 
                onClick={() => { onFinalize(job.id); onClose(); }}
                className="neon-pulse flex items-center gap-2 px-5 py-2 rounded-md text-sm font-semibold bg-green-600 text-white hover:bg-green-700 ml-2 shadow-sm"
                title="Save changes and return to gallery"
                >
                    <CheckCircle2 className="w-4 h-4" /> Finish
                </button>
            </div>
        </div>

        <div className="flex-grow flex flex-col lg:flex-row gap-4 overflow-hidden h-full">
            <div className="flex-grow bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center border border-slate-200">
                {/* Wrapper specifically for image/editor content to constrain overlay */}
                <div className="relative inline-block max-w-full max-h-full flex items-center justify-center">
                    
                    {/* Overlay Scanner for Editor if processing - Inside wrapper */}
                    {job.status === 'PROCESSING' && <ScanningOverlay label="Refining..." color="indigo" />}
                    
                    {isMaskingMode ? (
                        <MaskEditor 
                        imageUrl={job.resultUrl || job.previewUrl} 
                        maskUrl={job.maskUrl} 
                        onChange={(mask) => onUpdateMask(job.id, mask)}
                        />
                    ) : (
                        job.previewUrl && job.resultUrl ? (
                            <ComparisonSlider beforeImage={job.previewUrl} afterImage={job.resultUrl} isIntrinsic={true} />
                        ) : (
                            <img src={job.resultUrl || job.previewUrl} className="max-w-full max-h-[calc(100vh-16rem)] object-contain" alt="Workspace" />
                        )
                    )}
                </div>
            </div>
            
            <div className="w-full lg:w-[360px] flex flex-col gap-4 h-full flex-shrink-0">
                <ChatPanel 
                    messages={job.chatHistory} 
                    onSendMessage={(txt) => onChatRefine(txt, job.id)} 
                    isProcessing={job.status === 'PROCESSING'}
                />
            </div>
        </div>
        </div>
    );
};
