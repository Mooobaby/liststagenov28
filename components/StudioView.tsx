
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Undo2, Redo2, CheckCircle2, 
  Download, Sparkles, FileText, ChevronDown,
  Loader2, History, MapPin, Lock, Eraser, Sofa, LayoutTemplate, ArrowRight, AlignLeft, Phone, Mail, Instagram, DollarSign, User, Building2, MessageSquare, Settings2, X, FileBadge, Package, BookOpen, Palette, ToggleLeft, ToggleRight, ExternalLink, RotateCcw, ArrowRightCircle, ChevronRight, Check, Hash, Copy, Share2, Image as ImageIcon, ChevronUp, Globe, Video, Mic, Play, Brain, ScanLine, Scale, Ruler, Sun
} from 'lucide-react';
import { ImageJob, RoomType, SubscriptionTier, ImageHistoryItem, JobMode, BrochureSettings } from '../types';
import { ComparisonSlider } from './ComparisonSlider';
import { ScanningOverlay, StatusBadge } from './UIAtoms';
import { ChatPanel } from './ChatPanel';
import { AspectRatioSelector } from './AspectRatioSelector';
import { StagingStyleSelector } from './StagingStyleSelector';
import { ApplianceSelector } from './ApplianceSelector';
import { getAppConfig } from '../services/configService';
import { generatePropertyBrochure } from '../services/pdfService';
import * as ImageService from '../services/imageService';
import { enrichListingData, generateSocialPost, generateHashtags, generateRealEstateVideo, askComplexQuery, transcribeAudioNote, analyzeResoStandard, generateSeoMarketing } from '../services/geminiService';
import { LocationMap } from './LocationMap';

interface StudioViewProps {
  job: ImageJob;
  subscriptionTier: SubscriptionTier;
  initialTool: 'settings' | 'chat' | 'description' | 'overlay' | null;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<ImageJob>) => void;
  onProcess: (job: ImageJob) => void;
  onFinalize: (id: string) => void;
  onChatRefine: (text: string, jobId: string, isDescription?: boolean) => void;
  onDownload: (job: ImageJob) => void;
  onUndo: (id: string) => void;
  onRedo: (id: string) => void;
  onApplyOverlay: (job: ImageJob) => void;
  onPromoteToStaging: (id: string) => void;
  onUpgrade?: () => void;
  notify?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

// Inline Component for Magic Refine Input
const RefineInput = ({ onSend, isProcessing }: { onSend: (text: string) => void, isProcessing: boolean }) => {
  const [text, setText] = useState('');
  return (
    <div className="mt-6 pt-6 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-2">
        <label className="text-[10px] font-bold text-indigo-900 uppercase tracking-widest mb-2 flex items-center gap-2">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            Magic Refine
        </label>
        <div className="relative">
            <input 
                type="text" 
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => { if(e.key === 'Enter' && text.trim()) { onSend(text); setText(''); } }}
                placeholder="E.g. Make the floor lighter..." 
                className="w-full pl-3 pr-10 py-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all placeholder:text-indigo-300 text-indigo-900"
            />
            <button 
                onClick={() => { if(text.trim()) { onSend(text); setText(''); } }}
                disabled={!text.trim() || isProcessing}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:bg-slate-300 transition-colors"
            >
                <ArrowRight className="w-3 h-3" />
            </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
            Describe a change to edit the result. This will create a new version.
        </p>
    </div>
  );
};

// Audio Recorder Component
const AudioRecorder = ({ onTranscription }: { onTranscription: (text: string) => void }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];

            recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
            recorder.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setIsProcessing(true);
                try {
                    const text = await transcribeAudioNote(blob);
                    onTranscription(text);
                } catch (e) {
                    console.error(e);
                    alert("Audio transcription failed.");
                } finally {
                    setIsProcessing(false);
                }
            };

            recorder.start();
            setIsRecording(true);
        } catch (e) {
            alert("Microphone access denied.");
        }
    };

    const stopRecording = () => {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
    };

    return (
        <button 
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            className={`p-2 rounded-full transition-all ${isRecording ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
            title="Record Voice Note"
        >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRecording ? <div className="w-4 h-4 bg-red-600 rounded-sm" /> : <Mic className="w-4 h-4" />)}
        </button>
    );
};

// Helper for Toggles
const ToggleRow = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: (val: boolean) => void }) => (
    <div 
        onClick={() => onChange(!checked)}
        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${checked ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-slate-200 hover:border-indigo-200'}`}
    >
        <span className={`text-xs font-medium ${checked ? 'text-indigo-900' : 'text-slate-600'}`}>{label}</span>
        <div className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-indigo-600' : 'bg-slate-300'}`}>
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform shadow-sm ${checked ? 'left-6' : 'left-1'}`} />
        </div>
    </div>
);

export const StudioView: React.FC<StudioViewProps> = ({
  job,
  subscriptionTier,
  initialTool,
  onClose,
  onUpdate,
  onProcess,
  onFinalize,
  onChatRefine,
  onDownload,
  onUndo,
  onRedo,
  onApplyOverlay,
  onPromoteToStaging,
  onUpgrade,
  notify
}) => {
  const [activeTab, setActiveTab] = useState<'DECLUTTER' | 'STAGING' | 'MARKETING' | 'VIDEO' | 'BROCHURE' | 'CHAT' | 'HISTORY'>('DECLUTTER');
  const [marketingSubTab, setMarketingSubTab] = useState<'copy' | 'deep' | 'social' | 'overlay' | 'location'>('copy');
  const [imageScale, setImageScale] = useState(1);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isEnriching, setIsEnriching] = useState(false);
  const [isDeepAnalyzing, setIsDeepAnalyzing] = useState(false);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState(false);
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [isMobileSettingsOpen, setIsMobileSettingsOpen] = useState(false);
  const [thinkingMode, setThinkingMode] = useState(false);
  
  const isPro = subscriptionTier === SubscriptionTier.PRO;

  useEffect(() => {
    if (initialTool === 'chat') setActiveTab('CHAT');
    else if (job.mode === 'DECLUTTER' && activeTab !== 'CHAT' && activeTab !== 'HISTORY') setActiveTab('DECLUTTER');
    else if (job.mode === 'STAGING' && activeTab !== 'CHAT' && activeTab !== 'HISTORY') setActiveTab('STAGING');
    else if (job.mode === 'MARKETING' && activeTab !== 'CHAT' && activeTab !== 'HISTORY') setActiveTab('MARKETING');
    else if (job.mode === 'VIDEO' && activeTab !== 'CHAT' && activeTab !== 'HISTORY') setActiveTab('VIDEO');
    else if (job.mode === 'BROCHURE' && activeTab !== 'CHAT' && activeTab !== 'HISTORY') setActiveTab('BROCHURE');
    
    if (initialTool === 'description') setMarketingSubTab('copy');
    if (initialTool === 'overlay') setMarketingSubTab('overlay');
  }, [job.mode, initialTool]);

  // Run Layer 1 Analysis on Load if not done
  useEffect(() => {
      if (!job.qualityAnalysis && job.previewUrl) {
          ImageService.analyzeImageQuality(job.previewUrl).then(qa => {
              onUpdate(job.id, { qualityAnalysis: qa });
          });
      }
  }, [job.previewUrl, job.qualityAnalysis]);

  const handleModeSwitch = (mode: JobMode) => {
     if (mode === job.mode) {
         setActiveTab(mode);
         setIsMobileSettingsOpen(true); 
         return;
     }
     
     if (mode === 'VIDEO' || mode === 'BROCHURE') {
         setActiveTab(mode);
         onUpdate(job.id, { mode });
         setIsMobileSettingsOpen(true);
         return;
     }

     // Simple mode switching for main pipeline
     setActiveTab(mode);
     onUpdate(job.id, { mode });
     setIsMobileSettingsOpen(true);
  };

  const handleGenerateVideo = async () => {
      if (!job.resultUrl) return;
      setIsVideoGenerating(true);
      notify?.("Generating video... This may take up to 60s.", "info");
      try {
          // Default prompt if none
          const prompt = job.videoSettings?.prompt || "Cinematic slow pan of this luxury room, real estate video style, high quality, smooth motion";
          const url = await generateRealEstateVideo(job.resultUrl, {
              ...job.videoSettings,
              prompt
          });
          onUpdate(job.id, { videoUrl: url });
          notify?.("Video generation complete!", "success");
      } catch (e) {
          console.error(e);
          notify?.("Video generation failed. Check API key permissions.", "error");
      } finally {
          setIsVideoGenerating(false);
      }
  };

  const handleDeepAnalysis = async () => {
      setIsDeepAnalyzing(true);
      notify?.("Analyzing with Gemini 3 Pro...", "info");
      try {
          const img = job.resultUrl || job.previewUrl;
          const resoData = await analyzeResoStandard(img);
          onUpdate(job.id, { resoAnalysis: resoData });
          
          // If we have an address, auto-gen SEO description
          if (job.address) {
              const seoData = await generateSeoMarketing(img, resoData, job.address);
              onUpdate(job.id, { 
                  listingDetails: { ...job.listingDetails, ...seoData }
              });
          }
          notify?.("Analysis complete!", "success");
      } catch (e) {
          console.error(e);
          notify?.("Deep analysis failed.", "error");
      } finally {
          setIsDeepAnalyzing(false);
      }
  };

  const handleThinkingChat = async (text: string) => {
      // If thinking mode is on, route to Thinking Model (Gemini 3 Pro)
      if (thinkingMode) {
          onUpdate(job.id, { status: 'PROCESSING', chatHistory: [...(job.chatHistory || []), { role: 'user', text, isThinking: true }] });
          try {
              const response = await askComplexQuery(text, `Room: ${job.roomType}. Style: ${job.stagingStyle}. Address: ${job.address}`);
              onUpdate(job.id, { 
                  status: 'COMPLETED',
                  chatHistory: [...(job.chatHistory || []), { role: 'user', text, isThinking: true }, { role: 'model', text: response, isThinking: true }] 
              });
          } catch (e) {
              onUpdate(job.id, { status: 'ERROR' });
              notify?.("Thinking model request failed.", "error");
          }
      } else {
          // Standard chat
          onChatRefine(text, job.id, false);
      }
  };

  // Timeline Components
  const TimelineItem = ({ mode, label, icon: Icon, isCompleted, isActive }: { mode: JobMode, label: string, icon: any, isCompleted: boolean, isActive: boolean }) => (
      <div className="relative flex flex-col items-center group flex-1 md:flex-none">
          <button onClick={() => handleModeSwitch(mode)} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 z-10 md:mx-auto ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 md:scale-110' : isCompleted ? 'bg-white border-2 border-indigo-600 text-indigo-600' : 'bg-white border border-slate-200 text-slate-300 hover:border-indigo-200 hover:text-slate-500'}`}>
              {isCompleted && !isActive ? <Check className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
          </button>
          <span className={`hidden md:block absolute left-14 top-2.5 text-xs font-bold whitespace-nowrap transition-all duration-300 ${isActive ? 'text-indigo-900 translate-x-0 opacity-100' : 'text-slate-400 -translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0'}`}>{label}</span>
          <span className="md:hidden text-[9px] font-bold mt-1 text-slate-500">{label.split('.')[1]}</span>
      </div>
  );

  const isReadyToStage = job.mode === 'DECLUTTER' && !!job.resultUrl && job.status === 'COMPLETED';

  return (
    <div className="fixed inset-0 bg-slate-50 z-[60] flex flex-col md:flex-row animate-in fade-in duration-300 font-sans">
      {/* Mobile Header */}
      <div className="md:hidden h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 z-30">
            <button onClick={onClose} className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg"><ArrowLeft className="w-5 h-5" /></button>
            <span className="text-sm font-bold text-slate-900 truncate max-w-[150px]">{job.fileName}</span>
            <button onClick={() => setShowExportMenu(true)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg font-bold text-xs">Export</button>
      </div>

      {/* Desktop Left Sidebar (Timeline) */}
      <nav className="hidden md:flex w-20 bg-white border-r border-slate-200 flex-col items-center py-6 z-30 shadow-[4px_0_24px_rgba(0,0,0,0.02)] h-full flex-shrink-0 justify-between relative order-1">
         <div className="w-full flex justify-center mb-6"><button onClick={onClose} className="p-3 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors"><ArrowLeft className="w-5 h-5" /></button></div>
         <div className="flex flex-col items-center gap-1 relative flex-grow">
             <div className="absolute top-5 bottom-5 left-1/2 -translate-x-1/2 w-0.5 bg-slate-100 z-0"></div>
             <TimelineItem mode="DECLUTTER" label="1. Clean" icon={Eraser} isActive={activeTab === 'DECLUTTER'} isCompleted={!!job.resultUrl} />
             <div className="h-6"></div>
             <TimelineItem mode="STAGING" label="2. Furnish" icon={Sofa} isActive={activeTab === 'STAGING'} isCompleted={job.mode === 'STAGING' && !!job.resultUrl} />
             <div className="h-6"></div>
             <TimelineItem mode="MARKETING" label="3. Market" icon={LayoutTemplate} isActive={activeTab === 'MARKETING'} isCompleted={false} />
             <div className="h-6"></div>
             <TimelineItem mode="VIDEO" label="4. Motion" icon={Video} isActive={activeTab === 'VIDEO'} isCompleted={!!job.videoUrl} />
             <div className="h-6"></div>
             <TimelineItem mode="BROCHURE" label="5. Brochure" icon={BookOpen} isActive={activeTab === 'BROCHURE'} isCompleted={false} />
         </div>
         <div className="flex flex-col gap-4 pb-safe items-center w-full pt-4 bg-white z-10">
             <button onClick={() => setActiveTab('CHAT')} className={`p-3 rounded-xl transition-all ${activeTab === 'CHAT' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-indigo-500'}`}><MessageSquare className="w-5 h-5" /></button>
             <div className="w-8 h-px bg-slate-100"></div>
             <button onClick={() => setShowExportMenu(!showExportMenu)} className="p-3 rounded-xl hover:bg-slate-50 text-slate-400"><Download className="w-5 h-5" /></button>
         </div>
      </nav>

      {/* Control Drawer */}
      <aside className={`bg-white z-40 flex flex-col transition-transform duration-300 shadow-2xl md:shadow-none md:relative md:w-[340px] md:h-full md:border-r md:border-slate-200 md:translate-y-0 md:order-2 fixed bottom-0 left-0 right-0 rounded-t-3xl md:rounded-none max-h-[80vh] overflow-hidden ${isMobileSettingsOpen ? 'translate-y-0' : 'translate-y-[calc(100%-60px)] md:translate-y-0'}`}>
          <div className="h-14 border-b border-slate-100 flex items-center px-6 flex-shrink-0 justify-between bg-white hidden md:flex">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  {activeTab === 'DECLUTTER' && <><Eraser className="w-4 h-4 text-indigo-600"/> Declutter Settings</>}
                  {activeTab === 'STAGING' && <><Sofa className="w-4 h-4 text-indigo-600"/> Staging Style</>}
                  {activeTab === 'MARKETING' && <><LayoutTemplate className="w-4 h-4 text-indigo-600"/> Marketing Suite</>}
                  {activeTab === 'VIDEO' && <><Video className="w-4 h-4 text-indigo-600"/> Motion Studio</>}
                  {activeTab === 'BROCHURE' && <><BookOpen className="w-4 h-4 text-indigo-600"/> Brochure Settings</>}
                  {activeTab === 'CHAT' && <><Brain className="w-4 h-4 text-indigo-600"/> AI Assistant</>}
              </h3>
          </div>

          <div className="flex-grow overflow-y-auto custom-scrollbar p-6 bg-white">
              {activeTab === 'DECLUTTER' && (
                  <div className="space-y-8">
                      {/* Technical Gatekeeper Badge (Layer 1) */}
                      {job.qualityAnalysis && (
                          <div className={`p-3 rounded-xl border ${job.qualityAnalysis.passed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                              <div className="flex justify-between items-center mb-2">
                                  <span className={`text-xs font-bold uppercase ${job.qualityAnalysis.passed ? 'text-green-700' : 'text-red-700'}`}>Technical Check</span>
                                  <span className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">Score: {job.qualityAnalysis.score}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600">
                                  <div className="flex items-center gap-1"><Sun className="w-3 h-3"/> Bright: {job.qualityAnalysis.brightness}</div>
                                  <div className="flex items-center gap-1"><Scale className="w-3 h-3"/> Contrast: {job.qualityAnalysis.contrast}</div>
                              </div>
                              {job.qualityAnalysis.issues.length > 0 && (
                                  <div className="mt-2 pt-2 border-t border-black/5 text-[10px] text-red-600 font-medium">
                                      Warning: {job.qualityAnalysis.issues.join(', ')}
                                  </div>
                              )}
                          </div>
                      )}

                      <div><Label text="Room Type" /><select value={job.roomType} onChange={(e) => onUpdate(job.id, { roomType: e.target.value as RoomType })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-sm font-medium outline-none">{['Kitchen', 'Living Room', 'Bedroom', 'Bathroom', 'Dining Room', 'Laundry', 'Exterior', 'Garage', 'Entryway', 'Loft', 'Other'].map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                      <div><Label text="Preserve Items" /><ApplianceSelector settings={job.settings} onChange={(s: any) => onUpdate(job.id, { settings: s })} /></div>
                      {job.resultUrl && <RefineInput onSend={(txt) => onChatRefine(txt, job.id, false)} isProcessing={job.status === 'PROCESSING'} />}
                  </div>
              )}

              {activeTab === 'STAGING' && (
                  <div className="space-y-8">
                        <div><Label text="Interior Style" /><StagingStyleSelector value={job.stagingStyle} onChange={(s: any) => onUpdate(job.id, { stagingStyle: s })} /></div>
                        {job.resultUrl && <RefineInput onSend={(txt) => onChatRefine(txt, job.id, false)} isProcessing={job.status === 'PROCESSING'} />}
                  </div>
              )}

              {activeTab === 'MARKETING' && (
                  <div className="flex flex-col h-full">
                      <div className="flex bg-slate-100 p-1 rounded-lg mb-6 flex-shrink-0 overflow-x-auto">
                          <button onClick={() => setMarketingSubTab('copy')} className={`flex-1 min-w-[50px] py-1.5 text-xs font-bold rounded-md ${marketingSubTab === 'copy' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>Copy</button>
                          <button onClick={() => setMarketingSubTab('deep')} className={`flex-1 min-w-[50px] py-1.5 text-xs font-bold rounded-md ${marketingSubTab === 'deep' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>Deep</button>
                          <button onClick={() => setMarketingSubTab('social')} className={`flex-1 min-w-[50px] py-1.5 text-xs font-bold rounded-md ${marketingSubTab === 'social' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>Social</button>
                          <button onClick={() => setMarketingSubTab('overlay')} className={`flex-1 min-w-[50px] py-1.5 text-xs font-bold rounded-md ${marketingSubTab === 'overlay' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>Card</button>
                          <button onClick={() => setMarketingSubTab('location')} className={`flex-1 min-w-[50px] py-1.5 text-xs font-bold rounded-md ${marketingSubTab === 'location' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}>Map</button>
                      </div>
                      {marketingSubTab === 'copy' && (
                          <div className="space-y-4">
                              <div className="flex items-center justify-between"><Label text="MLS Description" /><AudioRecorder onTranscription={(txt) => onUpdate(job.id, { description: (job.description || '') + ' ' + txt })} /></div>
                              <textarea className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 min-h-[150px]" value={job.description || ''} onChange={(e) => onUpdate(job.id, { description: e.target.value })} placeholder="AI generated description will appear here..." />
                          </div>
                      )}
                      {marketingSubTab === 'deep' && (
                          <div className="space-y-4">
                              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                  <p className="text-xs text-indigo-900 leading-relaxed">
                                      Use <strong>Gemini 3.0 Pro</strong> to perform a deep RESO standard analysis and generate SEO-optimized JSON-LD schema.
                                  </p>
                              </div>
                              <button onClick={handleDeepAnalysis} disabled={isDeepAnalyzing} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/10">
                                  {isDeepAnalyzing ? <Loader2 className="w-4 h-4 animate-spin"/> : <ScanLine className="w-4 h-4"/>} Run Deep Analysis
                              </button>
                              
                              {job.resoAnalysis && (
                                  <div className="space-y-2 text-xs border-t border-slate-100 pt-4">
                                      <Label text="RESO Data Extraction" />
                                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                          <div className="flex justify-between py-1 border-b border-slate-200">
                                              <span className="text-slate-500">Type</span>
                                              <span className="font-bold text-slate-900">{job.resoAnalysis.roomType}</span>
                                          </div>
                                          <div className="flex justify-between py-1 border-b border-slate-200">
                                              <span className="text-slate-500">Floors</span>
                                              <span className="font-bold text-slate-900">{job.resoAnalysis.flooring?.join(', ')}</span>
                                          </div>
                                          <div className="py-1">
                                              <span className="text-slate-500 block mb-1">Features</span>
                                              <div className="flex flex-wrap gap-1">
                                                  {job.resoAnalysis.features?.map(f => <span key={f} className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-[10px]">{f}</span>)}
                                              </div>
                                          </div>
                                      </div>
                                  </div>
                              )}
                          </div>
                      )}
                      {marketingSubTab === 'location' && (
                          <div className="space-y-6">
                              <button onClick={() => { setIsEnriching(true); enrichListingData(job.address!).then(d => { onUpdate(job.id, { listingDetails: { ...job.listingDetails, ...d } }); setIsEnriching(false); }); }} disabled={!job.address || isEnriching} className="w-full py-2.5 bg-white border border-indigo-200 text-indigo-700 rounded-xl font-bold text-xs flex items-center justify-center gap-2">{isEnriching ? <Loader2 className="w-4 h-4 animate-spin"/> : <Globe className="w-4 h-4"/>} Research Neighborhood</button>
                              {job.listingDetails.neighborhoodVibe && <textarea readOnly className="w-full p-3 bg-slate-50 border-none rounded-xl text-xs" value={job.listingDetails.neighborhoodVibe} />}
                          </div>
                      )}
                  </div>
              )}

              {activeTab === 'VIDEO' && (
                  <div className="space-y-6">
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100"><p className="text-xs text-indigo-900">Generate a cinematic video tour using Google Veo.</p></div>
                      <div><Label text="Motion Prompt" /><textarea value={job.videoSettings?.prompt || ''} onChange={(e) => onUpdate(job.id, { videoSettings: { ...job.videoSettings, prompt: e.target.value } })} placeholder="Cinematic slow pan..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs h-24" /></div>
                      <button onClick={handleGenerateVideo} disabled={isVideoGenerating || !job.resultUrl} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/10">{isVideoGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Video className="w-4 h-4"/>} Generate Video</button>
                  </div>
              )}

              {activeTab === 'BROCHURE' && (
                  <div className="space-y-6">
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                          <p className="text-xs text-indigo-900 leading-relaxed">
                              Configure your PDF brochure. This generated document will be saved to your device.
                          </p>
                      </div>

                      <div>
                          <Label text="Header Info" />
                          <div className="space-y-3">
                              <input 
                                  type="text" 
                                  value={job.brochureSettings.title} 
                                  onChange={(e) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, title: e.target.value } })} 
                                  placeholder="Brochure Title" 
                                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                              />
                              <input 
                                  type="text" 
                                  value={job.brochureSettings.subtitle} 
                                  onChange={(e) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, subtitle: e.target.value } })} 
                                  placeholder="Subtitle" 
                                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                              />
                          </div>
                      </div>

                      <div>
                          <Label text="Appearance" />
                          <div className="space-y-3">
                              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                                  <span className="text-xs font-medium text-slate-700">Accent Color</span>
                                  <div className="flex items-center gap-2">
                                      <div className="w-6 h-6 rounded-full border border-slate-200 shadow-sm" style={{ backgroundColor: job.brochureSettings.accentColor }}></div>
                                      <input 
                                          type="color" 
                                          value={job.brochureSettings.accentColor} 
                                          onChange={(e) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, accentColor: e.target.value } })} 
                                          className="w-8 h-8 opacity-0 absolute right-8 cursor-pointer"
                                      />
                                  </div>
                              </div>
                              
                              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                                  <span className="text-xs font-medium text-slate-700">Layout Style</span>
                                  <select 
                                      value={job.brochureSettings.layoutStyle}
                                      onChange={(e) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, layoutStyle: e.target.value as any } })}
                                      className="bg-white border border-slate-200 text-xs rounded-lg px-2 py-1 outline-none text-slate-700 font-medium"
                                  >
                                      <option value="Modern">Modern</option>
                                      <option value="Classic">Classic</option>
                                      <option value="Minimal">Minimal</option>
                                  </select>
                              </div>
                          </div>
                      </div>

                      <div>
                          <Label text="Sections" />
                          <div className="space-y-2">
                              <ToggleRow label="Show Location Map" checked={job.brochureSettings.showMap} onChange={(v) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, showMap: v } })} />
                              <ToggleRow label="Show Before Image" checked={job.brochureSettings.showBeforeImage} onChange={(v) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, showBeforeImage: v } })} />
                              <ToggleRow label="Show Agent Card" checked={job.brochureSettings.showAgentCard} onChange={(v) => onUpdate(job.id, { brochureSettings: { ...job.brochureSettings, showAgentCard: v } })} />
                          </div>
                      </div>

                      <div className="pt-4">
                        <button 
                            onClick={() => onDownload(job)}
                            className="w-full py-3.5 rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95"
                        >
                            <Download className="w-4 h-4" /> Download PDF
                        </button>
                      </div>
                  </div>
              )}

              {activeTab === 'CHAT' && (
                  <div className="flex flex-col h-full">
                      <div className="flex items-center justify-between mb-4 px-2">
                          <Label text="Consultant Mode" />
                          <button onClick={() => setThinkingMode(!thinkingMode)} className={`w-10 h-5 rounded-full transition-colors relative ${thinkingMode ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                              <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-transform ${thinkingMode ? 'left-6' : 'left-1'}`} />
                          </button>
                      </div>
                      {thinkingMode && <div className="bg-amber-50 p-3 rounded-lg mb-4 text-[10px] text-amber-800 font-medium flex gap-2"><Brain className="w-3 h-3"/> Deep Thinking (Gemini 3 Pro) enabled.</div>}
                      <ChatPanel messages={job.chatHistory || []} onSendMessage={handleThinkingChat} isProcessing={job.status === 'PROCESSING'} placeholder={thinkingMode ? "Ask a complex market question..." : "Refine the image..."} />
                  </div>
              )}
          </div>

          {/* Drawer Footer (Generate Button) */}
          {activeTab !== 'MARKETING' && activeTab !== 'VIDEO' && activeTab !== 'BROCHURE' && activeTab !== 'CHAT' && (
              <div className="p-6 border-t border-slate-100 bg-white pb-safe md:pb-6 flex flex-col gap-2">
                  {/* Primary Generation Button */}
                  <button onClick={() => onProcess(job)} disabled={job.status === 'PROCESSING'} className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all ${job.status === 'PROCESSING' ? 'bg-slate-100 text-slate-400 cursor-wait' : (job.resultUrl ? 'bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50' : 'next-step-glow bg-indigo-600 text-white hover:bg-indigo-700')}`}>
                        {job.status === 'PROCESSING' ? <><Loader2 className="w-4 h-4 animate-spin"/> Processing...</> : (job.resultUrl ? <><RotateCcw className="w-4 h-4"/> Regenerate</> : <><Sparkles className="w-4 h-4 text-indigo-200"/> {job.mode === 'STAGING' ? 'Stage Room' : 'Vacate Room'}</>)}
                  </button>

                  {/* Move to Next Stage (Visible if done) */}
                  {isReadyToStage && (
                      <button 
                        onClick={() => onPromoteToStaging(job.id)}
                        className="w-full py-3.5 rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2 transition-all bg-green-600 text-white hover:bg-green-700 animate-float-up"
                      >
                          <ArrowRightCircle className="w-4 h-4" /> Move to Staging
                      </button>
                  )}
              </div>
          )}
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 relative overflow-hidden bg-slate-50/50 flex items-center justify-center p-6 md:p-10 order-2 md:order-3 pb-32 md:pb-10">
            <button onClick={() => setIsMobileSettingsOpen(!isMobileSettingsOpen)} className="md:hidden absolute bottom-24 right-6 z-40 bg-white p-3 rounded-full shadow-xl border border-slate-100 text-indigo-600">{isMobileSettingsOpen ? <ChevronDown className="w-6 h-6"/> : <Settings2 className="w-6 h-6"/>}</button>
            
            {activeTab === 'VIDEO' && job.videoUrl ? (
                <div className="relative shadow-2xl rounded-lg overflow-hidden bg-black flex items-center justify-center w-full max-w-4xl aspect-video">
                    <video src={job.videoUrl} controls className="w-full h-full" autoPlay loop />
                </div>
            ) : activeTab === 'BROCHURE' ? (
                <div className="relative shadow-2xl rounded-sm bg-white overflow-hidden flex flex-col items-center justify-center" style={{ width: 'auto', height: '100%', aspectRatio: '210/297' }}>
                     <div className="w-full h-full overflow-y-auto custom-scrollbar bg-white relative"><div className="p-8 text-center"><h1 className="text-2xl font-bold">{job.brochureSettings.title}</h1><img src={job.resultUrl || job.previewUrl} className="mt-4 w-full" /></div></div>
                </div>
            ) : (
                <div className="relative shadow-2xl rounded-lg overflow-hidden bg-white ring-1 ring-black/5 flex items-center justify-center" style={{ transform: `scale(${imageScale})`, width: '100%', height: '100%' }}>
                    {job.status === 'PROCESSING' && <ScanningOverlay color="indigo" label="Processing..." />}
                    {job.resultUrl ? <ComparisonSlider beforeImage={job.previewUrl} afterImage={job.resultUrl} isIntrinsic={true} /> : <img src={job.previewUrl} className="block w-auto h-auto object-contain" style={{ maxWidth: '100%', maxHeight: '100%' }} />}
                </div>
            )}
      </main>
    </div>
  );
};

const Label = ({ text }: { text: string }) => <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">{text}</label>;
