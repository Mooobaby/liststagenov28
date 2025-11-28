

export interface ApplianceSettings {
  fridge: boolean;
  stove: boolean;
  dishwasher: boolean;
  washer: boolean;
  dryer: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean; // New: Mark if this response used Thinking models
}

export type JobStatus = 'PENDING' | 'ANALYZING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';

export type RoomType = 'Kitchen' | 'Living Room' | 'Bedroom' | 'Bathroom' | 'Dining Room' | 'Laundry' | 'Exterior' | 'Garage' | 'Entryway' | 'Loft' | 'Other';

export type AspectRatio = 'original' | '1:1' | '4:3' | '3:4' | '16:9' | '9:16';

export type JobMode = 'DECLUTTER' | 'STAGING' | 'MARKETING' | 'BROCHURE' | 'VIDEO';

export type StagingStyle = 'Modern' | 'Scandinavian' | 'Farmhouse' | 'Industrial' | 'Luxury' | 'Bohemian' | 'Minimalist';

export interface OverlaySettings {
  fontSize: number;
  textColor: string;
  backgroundColor: string;
  opacity: number;
  position: 'top' | 'bottom' | 'center';
  padding: number;
}

export interface BrochureSettings {
  title: string;
  subtitle: string;
  accentColor: string;
  showMap: boolean;
  showBeforeImage: boolean;
  showAgentCard: boolean;
  layoutStyle: 'Classic' | 'Modern' | 'Minimal';
}

export interface VideoSettings {
  prompt: string;
  resolution: '720p' | '1080p';
  aspectRatio: '16:9' | '9:16';
}

export interface ListingDetails {
  agency: string;
  agentName: string;
  phone: string;
  email: string;
  socials: string;
  price: string;
  note: string;
  address: string;
  description?: string;
  
  // AI Enriched Data
  neighborhoodVibe?: string;
  nearbyAmenities?: string[];
  groundingSources?: { title: string; uri: string }[];
  
  // SEO & Schema
  seoKeywords?: string[];
  schemaMarkup?: string;
  voiceSnippet?: string;
}

// Layer 1: Deterministic Metrics
export interface QualityAnalysis {
  passed: boolean;
  score: number; // 0-100
  brightness: number; // 0-255
  contrast: number;
  issues: string[];
}

// Layer 2: RESO Standard Data
export interface ResoAnalysis {
  roomType: string;
  flooring: string[];
  features: string[];
  lighting: string;
  renovationNeeded: boolean;
  greenVerification: boolean;
}

export interface ImageHistoryItem {
  resultUrl: string | null;
  rawResultUrl: string | null;
  chatHistory: ChatMessage[];
}

export interface ImageJob {
  id: string;
  createdAt: number;
  file: File;
  fileName: string;
  previewUrl: string;
  status: JobStatus;
  resultUrl: string | null;
  rawResultUrl: string | null;
  videoUrl?: string | null; // New: Store generated video URL
  error: string | null;
  
  // Settings
  mode: JobMode;
  settings: ApplianceSettings;
  stagingStyle: StagingStyle;
  
  chatHistory: ChatMessage[];
  
  // Description / Write-up
  description: string | null;
  descriptionChatHistory: ChatMessage[];
  
  // Social Media
  socialCaption: string | null;
  hashtags: string | null;

  // Marketing Overlay
  listingDetails: ListingDetails;
  overlaySettings: OverlaySettings;

  // Brochure Settings
  brochureSettings: BrochureSettings;

  // Video Settings
  videoSettings: VideoSettings;

  // Pipeline Data
  qualityAnalysis?: QualityAnalysis;
  resoAnalysis?: ResoAnalysis;

  roomType: RoomType;
  targetRatio: AspectRatio;
  isSelected: boolean;
  isFinalized: boolean;
  location: { lat: number; lng: number } | null;
  address: string | null;
  maskUrl: string | null;
  
  // History Management
  history: ImageHistoryItem[];
  historyIndex: number;
}

export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  EDITOR = 'EDITOR',
}

export enum SubscriptionTier {
  FREE = 'FREE',
  BASIC = 'BASIC',
  PRO = 'PRO'
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
