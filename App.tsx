
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { StudioView } from './components/StudioView';
import { AdminPanel } from './components/AdminPanel';
import { SubscriptionModal } from './components/SubscriptionModal';
import { LandingPage } from './components/LandingPage';
import { AddressModal } from './components/AddressModal';
import { WalkthroughModal } from './components/WalkthroughModal';
import * as Gemini from './services/geminiService';
import * as ImageService from './services/imageService';
import * as Exif from './services/exifService';
import * as Config from './services/configService';
import * as Storage from './services/storageService';
import * as PdfService from './services/pdfService';
import { ImageJob, ChatMessage, SubscriptionTier, JobMode, Notification } from './types';
import { Loader2, XCircle, CheckCircle, Info } from 'lucide-react';

// Extend window for CDN libraries
declare global {
  interface Window {
    JSZip: any;
    saveAs: any;
  }
}

type ViewType = 'workbench' | 'vacant' | 'staged' | 'studio';

// Toast Component
const Toaster: React.FC<{ notifications: Notification[], onClose: (id: string) => void }> = ({ notifications, onClose }) => (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {notifications.map(n => (
            <div key={n.id} className={`pointer-events-auto flex items-center gap-3 p-4 rounded-xl shadow-lg border animate-in slide-in-from-right-full transition-all max-w-sm ${
                n.type === 'success' ? 'bg-white border-green-200 text-green-800' :
                n.type === 'error' ? 'bg-white border-red-200 text-red-800' :
                'bg-white border-slate-200 text-slate-800'
            }`}>
                {n.type === 'success' && <CheckCircle className="w-5 h-5 text-green-500" />}
                {n.type === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
                {n.type === 'info' && <Info className="w-5 h-5 text-indigo-500" />}
                <p className="text-sm font-medium">{n.message}</p>
                <button onClick={() => onClose(n.id)} className="ml-auto opacity-50 hover:opacity-100"><XCircle className="w-4 h-4" /></button>
            </div>
        ))}
    </div>
);

const App: React.FC = () => {
  // --- Core State ---
  const [jobs, setJobs] = useState<ImageJob[]>([]);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [studioInitialTool, setStudioInitialTool] = useState<'settings' | 'chat' | 'description' | 'overlay' | null>(null);
  const [activeView, setActiveView] = useState<ViewType>('workbench');
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>(SubscriptionTier.FREE);
  const [isLoadingStorage, setIsLoadingStorage] = useState(true);
  const [usageCount, setUsageCount] = useState(0);
  const [dashboardUploadMode, setDashboardUploadMode] = useState<JobMode | null>(null);
  
  // --- Notifications ---
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = Math.random().toString(36);
      setNotifications(prev => [...prev, { id, message, type }]);
      setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 5000);
  }, []);
  
  // --- Upload Flow State ---
  const [pendingUploadFiles, setPendingUploadFiles] = useState<{files: File[], mode: JobMode} | null>(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  
  // --- UI State ---
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const [config] = useState(Config.getAppConfig());

  const activeJob = useMemo(() => jobs.find(j => j.id === activeJobId), [jobs, activeJobId]);
  
  // Filter Jobs based on View
  const displayedJobs = useMemo(() => {
    return jobs.filter(job => {
      // All Photos (Workbench): Show everything so users don't "lose" their files
      if (activeView === 'workbench') {
        return true;
      }
      // Vacant Ready: Specifically jobs in DECLUTTER mode (pending, processed, or completed)
      if (activeView === 'vacant') {
        return job.mode === 'DECLUTTER';
      }
      // Staged & Market & Video: Jobs that have moved to downstream stages
      if (activeView === 'staged') {
        return (job.mode === 'STAGING' || job.mode === 'MARKETING' || job.mode === 'BROCHURE' || job.mode === 'VIDEO');
      }
      return false;
    });
  }, [jobs, activeView]);

  // Tier Logic
  const isPaid = subscriptionTier !== SubscriptionTier.FREE; // Basic or Pro (Unlocks Bulk, Removes Watermark)
  const isPro = subscriptionTier === SubscriptionTier.PRO;   // Pro Only (Unlocks AI Suite: Magic Edit, Desc, Overlays)
  
  const remainingFree = Config.getRemainingFreeImages();

  // --- Initialization ---
  useEffect(() => {
    Storage.getAllJobs().then(saved => {
        setJobs(saved);
        setIsLoadingStorage(false);
    });
    setUsageCount(Config.getUsage().count);
  }, []);

  // --- Job Management (Atomic) ---
  const updateJob = useCallback((id: string, updates: Partial<ImageJob>) => {
    setJobs(prev => {
        const next = prev.map(j => {
            if (j.id !== id) return j;
            const updated = { ...j, ...updates };
            Storage.saveJob(updated);
            return updated;
        });
        return next;
    });
  }, []);

  const deleteJob = useCallback((id: string) => {
      setJobs(prev => prev.filter(j => j.id !== id));
      Storage.deleteJobFromStorage(id);
      if (activeJobId === id) setActiveJobId(null);
      notify("Photo deleted", "info");
  }, [activeJobId, notify]);

  // --- Workflow Transition: Promote Vacancy to Staging ---
  const handlePromoteToStaging = useCallback((ids: string | string[]) => {
      const idArray = Array.isArray(ids) ? ids : [ids];
      const targetJobs = jobs.filter(j => idArray.includes(j.id) && j.resultUrl); // Must have a result to promote

      if (targetJobs.length === 0) return;

      setJobs(prev => {
          const next = prev.map(j => {
              if (idArray.includes(j.id) && j.resultUrl) {
                  // Seamless promotion: Result -> Preview, Mode -> Staging
                  const updated: ImageJob = { 
                      ...j,
                      mode: 'STAGING',
                      previewUrl: j.resultUrl, // The clean image becomes the new source
                      resultUrl: null,           // Clear result to prepare for furniture
                      rawResultUrl: null,
                      history: [],               // Reset history for the new stage
                      historyIndex: -1,
                      status: 'PENDING',         // Ready to generate
                      chatHistory: [],           // Clear chat for new context
                      description: null          // Reset desc
                  };
                  Storage.saveJob(updated);
                  return updated;
              }
              return j;
          });
          return next;
      });

      // If single promotion, open studio
      if (typeof ids === 'string') {
          setActiveJobId(ids);
          setStudioInitialTool('settings');
          setActiveView('studio');
      } else {
          // Bulk
          notify(`Moved ${targetJobs.length} photos to Staging queue.`, "success");
          setActiveView('staged'); // Auto navigate to staged view
      }
  }, [jobs, notify]);

  // --- Workflow Transition: Promote Staging to Marketing ---
  const handlePromoteToMarketing = useCallback((id: string) => {
      const job = jobs.find(j => j.id === id);
      if (!job || !job.resultUrl) return;

      // Marketing mode just enables overlays/desc, it keeps the image result
      updateJob(id, {
          mode: 'MARKETING',
          status: 'COMPLETED'
      });
      setActiveJobId(id);
      setStudioInitialTool('description');
      setActiveView('studio');
  }, [jobs, updateJob]);

  const handleAddressUpdate = async (jobIds: string[], newAddress: string) => {
      // Optimistic update
      setJobs(prev => prev.map(j => jobIds.includes(j.id) ? { ...j, address: newAddress, listingDetails: { ...j.listingDetails, address: newAddress }, brochureSettings: { ...j.brochureSettings, title: newAddress || "Property Showcase" } } : j));
      
      // Fetch real GPS
      const coords = await Exif.getCoordinatesFromAddress(newAddress);
      
      setJobs(prev => {
          const next = prev.map(j => {
              if (jobIds.includes(j.id)) {
                 const updated = { 
                     ...j, 
                     address: newAddress, 
                     location: coords || j.location,
                     listingDetails: { ...j.listingDetails, address: newAddress },
                     brochureSettings: { ...j.brochureSettings, title: newAddress || "Property Showcase" }
                 };
                 Storage.saveJob(updated);
                 return updated;
              }
              return j;
          });
          return next;
      });
      notify("Address updated", "success");
  };

  // --- Bulk Actions ---
  const handleBulkDownload = async () => {
      // Get all selected jobs that have a result
      const selected = jobs.filter(j => j.isSelected && j.resultUrl);
      if (selected.length === 0) return;

      // Check for required libraries (loaded via CDN in index.html)
      if (!window.JSZip || !window.saveAs) {
          notify("Download libraries not ready. Refreshing...", "error");
          window.location.reload();
          return;
      }

      notify("Preparing download...", "info");

      const zip = new window.JSZip();
      const counters: Record<string, number> = {};
      let descriptionContent = `LISTING EXPORT\nGenerated by ListStage AI\nDate: ${new Date().toLocaleDateString()}\n\n================================================\n\n`;

      try {
          // Collect all descriptions for summary
          const allDescriptions = selected.map(j => j.description).filter(d => d) as string[];
          
          if (allDescriptions.length > 0) {
              const summary = await Gemini.generatePropertySummary(allDescriptions);
              descriptionContent += `PROPERTY SUMMARY:\n${summary}\n\n================================================\n\n`;
          }

          for (const job of selected) {
              // 1. Standardized Naming: "RoomType Index"
              const type = job.roomType || 'Image';
              if (!counters[type]) counters[type] = 0;
              counters[type]++;
              
              const fileNameBase = `${type} ${counters[type]}`;

              // 2. Prepare Image Data
              // If Marketing mode, download BOTH Clean and Marketing versions
              const imagesToSave = [];
              
              if (job.mode === 'MARKETING') {
                  // Clean Version (Pre-overlay)
                  // Use previewUrl which holds the Staged/Clean state in Marketing mode
                  imagesToSave.push({
                      url: job.previewUrl,
                      name: `${fileNameBase}_Clean.jpg`
                  });
                  // Marketing Version (With Overlay)
                  imagesToSave.push({
                      url: job.resultUrl!,
                      name: `${fileNameBase}_Marketing.jpg`
                  });
              } else {
                  // Standard Result
                  imagesToSave.push({
                      url: job.resultUrl!,
                      name: `${fileNameBase}.jpg`
                  });
              }

              for (const img of imagesToSave) {
                  // Ensure dimensions match original to avoid black bars
                  let dataUrl = await ImageService.matchImageDimensions(img.url, job.previewUrl, job.targetRatio);

                  if (!isPaid) {
                      // Apply watermark if free tier
                      dataUrl = await ImageService.addWatermark(dataUrl, 'large');
                  }
                  
                  // Remove Data URL prefix to get raw base64
                  const base64Data = dataUrl.split(',')[1];
                  zip.file(img.name, base64Data, { base64: true });
              }

              // 3. Build Description Text
              descriptionContent += `FILE: ${fileNameBase}\n`;
              descriptionContent += `ORIGINAL: ${job.fileName}\n`;
              descriptionContent += `DESCRIPTION:\n${job.description || "(No description generated)"}\n`;
              
              // Enriched Data
              if (job.listingDetails.neighborhoodVibe) {
                  descriptionContent += `\nLOCATION VIBE: ${job.listingDetails.neighborhoodVibe}\n`;
              }
              if (job.listingDetails.nearbyAmenities && job.listingDetails.nearbyAmenities.length > 0) {
                  descriptionContent += `\nNEARBY AMENITIES:\n${job.listingDetails.nearbyAmenities.map(a => `- ${a}`).join('\n')}\n`;
              }
              if (job.listingDetails.groundingSources && job.listingDetails.groundingSources.length > 0) {
                  descriptionContent += `\nSOURCES:\n${job.listingDetails.groundingSources.map(s => s.title).join(', ')}\n`;
              }

              descriptionContent += `\n------------------------------------------------\n\n`;
          }

          // Add the text file to the zip
          zip.file("listing_details.txt", descriptionContent);

          // Generate and trigger download
          const content = await zip.generateAsync({ type: "blob" });
          window.saveAs(content, `ListStage_Export_${new Date().toISOString().slice(0,10)}.zip`);
          notify("Download started!", "success");

      } catch (error) {
          console.error("Bulk download failed", error);
          notify("Download failed.", "error");
      }
  };

  const handleGenerateFullPdf = async () => {
    const selected = jobs.filter(j => j.isSelected && j.resultUrl);
    if (selected.length === 0) {
        notify("Select at least one finished photo.", "error");
        return;
    }

    notify("Generating PDF presentation...", "info");

    // Ensure we have a master description for the property
    // Filter out null or empty descriptions to avoid AI issues
    const validDescriptions = selected
        .map(j => j.description)
        .filter(d => d && d.trim().length > 10) as string[];

    let masterSummary = "";
    
    // If no descriptions generated yet, use a fallback or try to generate one
    if (validDescriptions.length > 0) {
        try {
            masterSummary = await Gemini.generatePropertySummary(validDescriptions);
        } catch (e) { 
            console.warn("Summary generation failed", e);
            masterSummary = "Beautifully renovated property featuring modern amenities and spacious living areas.";
        }
    } else {
        masterSummary = "A stunning collection of staged interiors showcasing the potential of this property.";
    }

    // Use the first job's location details as the "Master" details for the PDF cover
    const masterJob = selected[0];
    
    await PdfService.generateFullListingPresentation(
        selected,
        masterSummary,
        masterJob.listingDetails,
        config
    );
    notify("PDF Generated!", "success");
  };

  // --- Core Logic: Process Job ---
  const processJob = useCallback(async (job: ImageJob) => {
    if (job.status === 'PROCESSING') return;
    if (!Config.checkUsageLimit(isPaid)) {
        setIsSubModalOpen(true);
        return;
    }
    
    // Increment usage if Free tier
    if (!isPaid) setUsageCount(Config.incrementUsage());
    
    updateJob(job.id, { status: 'PROCESSING', error: null });

    try {
        let rawResult = '';
        
        // 1. Prep Image (Standard)
        const cropped = await ImageService.cropImage(job.previewUrl, job.targetRatio);
        const cleanSource = ImageService.cleanBase64(cropped);

        // 2. Generate
        const mode = job.mode as string;
        if (mode === 'STAGING') {
            const res = await Gemini.generateVirtualStaging(cleanSource, 'image/jpeg', job.stagingStyle, job.roomType);
            rawResult = res.imageData;
        } else if (mode === 'DECLUTTER') {
            const res = await Gemini.stageRoomImage(cleanSource, 'image/jpeg', job.settings);
            rawResult = res.imageData;
        } else if (mode === 'MARKETING') {
            // Marketing overlay generation via ImageService
            const baseImage = job.resultUrl || job.previewUrl;
            const settings = job.overlaySettings || { fontSize: 3, textColor: '#ffffff', backgroundColor: '#000000', opacity: 0.8, position: 'bottom', padding: 5 };
            rawResult = await ImageService.generateMarketingOverlay(baseImage, job.listingDetails, settings);
        } else if (mode === 'VIDEO') {
            // Veo Generation
            // Use resultUrl if exists (staging result), else preview
            const videoSource = job.resultUrl || job.previewUrl;
            const videoUrl = await Gemini.generateRealEstateVideo(videoSource, job.videoSettings);
            
            updateJob(job.id, { 
                status: 'COMPLETED',
                videoUrl: videoUrl
            });
            // Stop here for video, as resultUrl logic below assumes image
            return;
        } else if (mode === 'BROCHURE') {
             rawResult = job.resultUrl || job.previewUrl; 
        }

        // 3. Success State (Image)
        const newHistory = [{ 
            resultUrl: rawResult, 
            rawResultUrl: rawResult, 
            chatHistory: [{ role: 'model', text: 'Generation complete.' } as ChatMessage] 
        }];

        updateJob(job.id, {
            status: 'COMPLETED',
            resultUrl: rawResult,
            rawResultUrl: rawResult,
            chatHistory: newHistory[0].chatHistory,
            history: newHistory,
            historyIndex: 0,
            fileName: `${job.fileName} (Processed)`
        });

        // 4. Auto-Description (Async) - Integral Part (For All Users)
        if (job.mode !== 'MARKETING' && job.mode !== 'BROCHURE' && job.mode !== 'VIDEO') {
            const base64 = rawResult.includes(',') ? rawResult.split(',')[1] : rawResult;
            Gemini.generateListingDescription(base64, job.roomType)
                .then(desc => {
                    updateJob(job.id, { description: desc });
                })
                .catch(err => {
                    console.error("Auto-description failed", err);
                    updateJob(job.id, { description: "Description generation failed. Please retry in the Assistant tab." });
                });
        }

    } catch (e: any) {
        console.error(e);
        updateJob(job.id, { status: 'ERROR', error: e.message || "Generation Failed" });
        notify(`Failed to process ${job.fileName}: ${e.message}`, "error");
    }
  }, [isPaid, updateJob, notify]);

  // --- Handlers ---
  
  // 1. Initial file selection (opens address modal)
  const handleImagesSelected = async (files: File[], mode: JobMode = 'DECLUTTER') => {
    const quota = await Storage.checkStorageQuota();
    if (quota.isFull) {
        notify("Storage full! Please delete some old photos.", "error");
        return;
    }
    
    // Stash files and open modal
    setPendingUploadFiles({ files, mode });
    setIsAddressModalOpen(true);
  };

  // 2. Finalize Upload (called by AddressModal)
  const finalizeUpload = async (address: string | null, location: { lat: number; lng: number } | null) => {
    setIsAddressModalOpen(false);
    if (!pendingUploadFiles) return;

    const { files, mode } = pendingUploadFiles;

    // Deselect old
    setJobs(prev => prev.map(j => ({ ...j, isSelected: false })));
    
    // Ensure we are in Workbench mode to see new uploads
    setActiveView('workbench');
    setDashboardUploadMode(null); // Close upload UI

    const newJobs: ImageJob[] = [];
    
    for (const file of files) {
        const id = Math.random().toString(36).substring(7);
        const skeleton: ImageJob = {
            id, createdAt: Date.now(), file, fileName: file.name, previewUrl: '', status: 'ANALYZING',
            resultUrl: null, rawResultUrl: null, error: null, mode, settings: { fridge:false, stove:false, dishwasher:false, washer:false, dryer:false },
            stagingStyle: 'Modern', chatHistory: [], description: null, descriptionChatHistory: [],
            socialCaption: null, hashtags: null,
            // Initialize new Listing Details fields
            listingDetails: { 
                agency: '', 
                agentName: '', 
                phone: '', 
                email: '', 
                socials: '', 
                price: '', 
                note: '', 
                address: address || '', 
                description: '' 
            },
            overlaySettings: { fontSize: 3, textColor: '#ffffff', backgroundColor: '#000000', opacity: 0.8, position: 'bottom', padding: 5 },
            // Default Brochure Settings
            brochureSettings: {
                title: address || 'Property Showcase',
                subtitle: 'Presented by ListStage',
                accentColor: '#4F46E5', // Indigo-600
                showMap: true,
                showBeforeImage: true,
                showAgentCard: true,
                layoutStyle: 'Modern'
            },
            // Video Settings
            videoSettings: {
                prompt: 'Cinematic slow pan of this luxury room, real estate video style',
                resolution: '720p',
                aspectRatio: '16:9'
            },
            roomType: 'Other', targetRatio: 'original', isSelected: true, isFinalized: false,
            location: location, address: address, maskUrl: null, history: [], historyIndex: -1
        };
        newJobs.push(skeleton);
    }

    setJobs(prev => [...newJobs, ...prev]);
    newJobs.forEach(j => Storage.saveJob(j));
    if (newJobs.length === 1) {
        setActiveJobId(newJobs[0].id);
        setActiveView('studio');
    }

    notify(`Uploading ${newJobs.length} photos...`, "info");

    // Process Background Tasks (Resize, GPS, Analyze, Preliminary Description)
    for (const job of newJobs) {
        try {
            const [gps, optimized] = await Promise.all([
                Exif.getGpsFromImage(job.file),
                ImageService.resizeAndOptimizeImage(job.file)
            ]);

            // If user provided a verified location, stick with that. 
            // If they skipped (address is null) but image has GPS, use GPS.
            let finalLocation = location;
            let finalAddress = address;

            if (!finalLocation && gps) {
                finalLocation = gps;
                // Reverse geocode if we haven't already
                if (!finalAddress) {
                    finalAddress = await Exif.getAddressFromCoordinates(gps.lat, gps.lng);
                }
            }

            // Fallback name if address available
            let name = job.fileName.split('.')[0];
            if (finalAddress && !finalAddress.match(/^[\d.,\s-]+$/)) {
                 name = finalAddress.split(',')[0];
            }

            updateJob(job.id, { 
                previewUrl: optimized, 
                location: finalLocation, 
                address: finalAddress, 
                listingDetails: { ...job.listingDetails, address: finalAddress || '' }, 
                brochureSettings: { ...job.brochureSettings, title: finalAddress || "Property Showcase" },
                fileName: name 
            });
            
            // Analyze using Gemini (but passing clean base64)
            const cleanData = ImageService.cleanBase64(optimized);
            const analysis = await Gemini.analyzeImageContent(cleanData, 'image/jpeg');
            
            updateJob(job.id, { 
                status: 'PENDING', 
                roomType: analysis.roomType, 
                settings: analysis.settings,
                fileName: finalAddress && !name.includes(analysis.roomType) ? `${name} - ${analysis.roomType}` : job.fileName
            });

            // Integral Write-up: Generate preliminary description immediately for all users
            Gemini.generateListingDescription(cleanData, analysis.roomType).then(desc => {
                updateJob(job.id, { description: desc });
            });

        } catch (e) {
            updateJob(job.id, { status: 'ERROR', error: "Analysis Failed" });
        }
    }
    
    // Clear pending state
    setPendingUploadFiles(null);
  };

  const handleChatRefine = async (text: string, id: string, isDesc = false) => {
    const job = jobs.find(j => j.id === id);
    if (!job) return;

    // Description Refinement
    if (isDesc && job.description) {
        updateJob(id, { status: 'PROCESSING' });
        try {
            const newDesc = await Gemini.refineListingDescription(job.description, text);
            const newChat = [...job.descriptionChatHistory, { role: 'user', text }, { role: 'model', text: 'Updated.' }];
            updateJob(id, { description: newDesc, descriptionChatHistory: newChat as ChatMessage[], status: 'COMPLETED' });
        } catch (e) { updateJob(id, { status: 'COMPLETED' }); notify("Refinement failed", "error"); }
        return;
    }

    // Image Refinement
    if (!isDesc) {
        updateJob(id, { status: 'PROCESSING' });
        
        // Optimistic Chat Update
        const updatedChat = [...(job.chatHistory || []), { role: 'user', text } as ChatMessage];
        updateJob(id, { chatHistory: updatedChat });

        try {
            // Use result if available (iteration), else preview
            const sourceImage = job.resultUrl || job.previewUrl;
            
            // Pass to Gemini Service
            const newImage = await Gemini.refineImageWithChat(sourceImage, text);
            
            const modelMsg = { role: 'model', text: 'Here is the updated version.' } as ChatMessage;
            const finalChat = [...updatedChat, modelMsg];
            
            // Add to undo stack
            const newHistoryItem = {
                resultUrl: newImage,
                rawResultUrl: newImage,
                chatHistory: finalChat
            };

            updateJob(id, {
                status: 'COMPLETED',
                resultUrl: newImage,
                rawResultUrl: newImage,
                chatHistory: finalChat,
                history: [...(job.history || []), newHistoryItem],
                historyIndex: (job.history?.length || 0) + 1
            });

        } catch (e: any) {
            console.error(e);
            const errorMsg = { role: 'model', text: "Sorry, I couldn't apply that edit. Please try again." } as ChatMessage;
            updateJob(id, { 
                status: 'COMPLETED', 
                error: e.message || "Refinement Failed",
                chatHistory: [...updatedChat, errorMsg]
            });
            notify(e.message || "Refinement failed", "error");
        }
    }
  };

  const handleBulkGenerate = async () => {
      // Scroll to top to show activity
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const selected = displayedJobs.filter(j => j.isSelected);
      
      // Separate "Actions" based on state
      const readyToVacate = selected.filter(j => j.mode === 'DECLUTTER' && j.status === 'PENDING');
      const readyToStage = selected.filter(j => j.mode === 'STAGING' && j.status === 'PENDING');
      const completedVacancy = selected.filter(j => j.mode === 'DECLUTTER' && j.status === 'COMPLETED' && j.resultUrl);
      const readyForVideo = selected.filter(j => (j.mode as string) === 'VIDEO' && j.status === 'PENDING');

      // Priority 1: Promotion (Move Vacant to Staging)
      if (completedVacancy.length > 0 && readyToVacate.length === 0 && readyToStage.length === 0 && readyForVideo.length === 0) {
          handlePromoteToStaging(completedVacancy.map(j => j.id));
          return;
      }

      // Priority 2: Generation (Vacate, Stage, or Video)
      const toProcess = [...readyToVacate, ...readyToStage, ...readyForVideo];
      
      if (!toProcess.length) return;
      
      notify(`Starting generation for ${toProcess.length} items...`, "info");

      // Concurrent Batch Processing (Size 3)
      const batchSize = 3;
      for (let i = 0; i < toProcess.length; i += batchSize) {
          const batch = toProcess.slice(i, i + batchSize);
          await Promise.all(batch.map(job => processJob(job)));
      }
      
      notify("Bulk generation complete!", "success");
  };

  const handleCreateWalkthrough = async () => {
      const selected = displayedJobs.filter(j => j.isSelected);
      if (selected.length === 0) return;

      // Ensure jobs have a result image to use as base for video
      const validJobs = selected.filter(j => j.resultUrl || j.previewUrl);
      if (validJobs.length === 0) {
          notify("No valid images selected for video generation.", "error");
          return;
      }

      // Bulk Update to Video Mode
      setJobs(prev => {
          const next = prev.map(j => {
              if (j.isSelected) {
                  const updated: ImageJob = {
                      ...j,
                      mode: 'VIDEO',
                      status: 'PENDING',
                      // Keep resultURL if exists, as it will be the source
                  };
                  Storage.saveJob(updated);
                  return updated;
              }
              return j;
          });
          return next;
      });

      notify("Jobs queued for Walkthrough generation. Starting batch...", "info");
      
      // We must wait a tick for state to update before calling bulk generate
      // Or we can manually trigger the next step. 
      // Re-triggering bulk generate will pick up the new VIDEO/PENDING jobs.
      setTimeout(handleBulkGenerate, 100);
  };

  const getWalkthroughVideos = () => {
      return displayedJobs
        .filter(j => j.isSelected && j.videoUrl)
        .map(j => ({ url: j.videoUrl!, title: j.fileName }));
  };

  // --- Views ---
  if (isLoadingStorage) return <div className="h-screen w-full flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin w-8 h-8 text-indigo-600" /></div>;
  if (isAdminOpen) return <AdminPanel onClose={() => setIsAdminOpen(false)} />;

  return (
    <div className="flex flex-col min-h-screen relative z-10 text-slate-900 font-sans">
      <Toaster notifications={notifications} onClose={(id) => setNotifications(p => p.filter(n => n.id !== id))} />
      
      <div className="flex flex-grow relative">
        <Sidebar 
            activeView={activeView} subscriptionTier={subscriptionTier} usageCount={usageCount} dailyLimit={config.dailyLimit}
            onNavigate={setActiveView} 
            onUploadClick={() => { setActiveView('workbench'); setDashboardUploadMode('DECLUTTER'); }} 
            onUpgradeClick={() => setIsSubModalOpen(true)}
            onFilesSelected={(files) => handleImagesSelected(files, 'DECLUTTER')}
        />

        <main className={`flex-grow transition-all duration-300 ${activeView !== 'studio' ? 'ml-0 md:ml-20' : ''}`}>
            {activeView !== 'studio' && (
                // If in Workbench and no jobs, show landing. Otherwise show Dashboard with filtered list.
                activeView === 'workbench' && jobs.length === 0 ? (
                    <LandingPage 
                        config={config} 
                        isBasicOrPro={isPaid} 
                        remainingFree={remainingFree} 
                        onImagesSelected={(files) => handleImagesSelected(files, 'DECLUTTER')} 
                    />
                ) : (
                    <Dashboard 
                        jobs={displayedJobs} 
                        viewType={activeView as any}
                        isPro={isPaid} 
                        uploadMode={dashboardUploadMode}
                        onSetUploadMode={setDashboardUploadMode}
                        onOpenJob={(id, tool) => { 
                            setActiveJobId(id); 
                            setStudioInitialTool(tool || null);
                            setActiveView('studio'); 
                        }}
                        onUpload={(files) => handleImagesSelected(files, 'DECLUTTER')} 
                        onDelete={deleteJob} 
                        onUpdateJob={updateJob}
                        onPromoteToStaging={(id) => handlePromoteToStaging(id)}
                        onUpdateAddress={handleAddressUpdate}
                        onToggleSelection={id => updateJob(id, { isSelected: !jobs.find(j=>j.id===id)?.isSelected })}
                        onSelectAll={(val) => setJobs(prev => prev.map(j => ({ ...j, isSelected: val })))}
                        onBulkUpdate={(upd) => setJobs(prev => { const n = prev.map(j => j.isSelected ? {...j, ...upd} : j); n.forEach(j => j.isSelected && Storage.saveJob(j)); return n; })}
                        onBulkGenerate={handleBulkGenerate}
                        onBulkDelete={() => { 
                            jobs.filter(j => j.isSelected).forEach(j => Storage.deleteJobFromStorage(j.id));
                            setJobs(p => p.filter(j => !j.isSelected)); 
                            notify("Selected photos deleted", "info");
                        }}
                        onBulkDownload={handleBulkDownload}
                        onGeneratePresentation={handleGenerateFullPdf}
                        onGenerateWalkthrough={handleCreateWalkthrough}
                        onPlayWalkthrough={() => setIsWalkthroughOpen(true)}
                        notify={notify}
                    />
                )
            )}
            
            {activeView === 'studio' && activeJob && (
                <StudioView 
                    job={activeJob} 
                    subscriptionTier={subscriptionTier}
                    initialTool={studioInitialTool}
                    onClose={() => setActiveView('workbench')} 
                    onUpdate={updateJob} onProcess={processJob}
                    onFinalize={(id) => { 
                        const targetJob = jobs.find(j => j.id === id);
                        updateJob(id, { isFinalized: true });
                        if (targetJob?.mode === 'STAGING') {
                            setActiveView('staged');
                        } else {
                            setActiveView('vacant'); 
                        }
                        notify("Saved!", "success");
                    }} 
                    onChatRefine={handleChatRefine}
                    onUpgrade={() => setIsSubModalOpen(true)}
                    onUndo={(id) => {
                        const j = jobs.find(x => x.id === id);
                        if (j && j.historyIndex > 0) {
                            const prev = j.history[j.historyIndex - 1];
                            updateJob(id, { historyIndex: j.historyIndex - 1, resultUrl: prev.resultUrl, rawResultUrl: prev.rawResultUrl, chatHistory: prev.chatHistory });
                        }
                    }}
                    onRedo={(id) => {
                        const j = jobs.find(x => x.id === id);
                        if (j && j.historyIndex < j.history.length - 1) {
                            const next = j.history[j.historyIndex + 1];
                            updateJob(id, { historyIndex: j.historyIndex + 1, resultUrl: next.resultUrl, rawResultUrl: next.rawResultUrl, chatHistory: next.chatHistory });
                        }
                    }}
                    onPromoteToStaging={() => handlePromoteToStaging(activeJob.id)}
                    onApplyOverlay={(job) => handlePromoteToMarketing(job.id)}
                    onDownload={async (job) => {
                        if (job.mode === 'BROCHURE') {
                             PdfService.generatePropertyBrochure(job, config);
                        } else {
                            // Ensure clean download without black bars
                            let url = await ImageService.matchImageDimensions(job.resultUrl!, job.previewUrl, job.targetRatio);

                            if (!isPaid) url = await ImageService.addWatermark(url, 'large');
                            const a = document.createElement('a'); a.href = url; a.download = `${job.fileName}.jpg`; a.click();
                        }
                        notify("Downloaded!", "success");
                    }}
                    notify={notify}
                />
            )}
        </main>
      </div>

      <SubscriptionModal 
        isOpen={isSubModalOpen} 
        onClose={() => setIsSubModalOpen(false)} 
        onSubscribe={t => { setSubscriptionTier(t); setIsSubModalOpen(false); notify("Subscribed successfully!", "success"); }} 
        price={config.priceMonthly} 
        limit={config.dailyLimit} 
      />

      <AddressModal 
        isOpen={isAddressModalOpen}
        onConfirm={finalizeUpload}
        onSkip={() => finalizeUpload(null, null)}
        onClose={() => { setIsAddressModalOpen(false); setPendingUploadFiles(null); }}
      />

      {isWalkthroughOpen && (
          <WalkthroughModal 
            videos={getWalkthroughVideos()} 
            onClose={() => setIsWalkthroughOpen(false)} 
          />
      )}
    </div>
  );
};

export default App;
