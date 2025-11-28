
import { AspectRatio, ListingDetails, OverlaySettings, QualityAnalysis } from "../types";

const MAX_IMAGE_DIMENSION = 1536; // Optimized for speed/cost balance
const JPEG_QUALITY = 0.80; // Slightly reduced to ensure efficient payload transfer

// --- Helpers ---

export const cleanBase64 = (dataUrl: string) => dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
export const getMimeType = (dataUrl: string) => (dataUrl.match(/data:([^;]+);base64,/) || [])[1] || 'image/jpeg';

// --- Layer 1: Deterministic Gatekeeper (Signal Processing) ---

export const analyzeImageQuality = async (dataUrl: string): Promise<QualityAnalysis> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      // Downsample for speed - we don't need full res for histograms
      const analysisWidth = 500;
      const scale = analysisWidth / img.width;
      canvas.width = analysisWidth;
      canvas.height = img.height * scale;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error("Canvas context failed"));
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      let totalBrightness = 0;
      let minBrightness = 255;
      let maxBrightness = 0;
      
      // Loop through pixels (RGBA)
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Perceived brightness (Luma)
        const brightness = (0.299 * r + 0.587 * g + 0.114 * b);
        totalBrightness += brightness;
        
        if (brightness < minBrightness) minBrightness = brightness;
        if (brightness > maxBrightness) maxBrightness = brightness;
      }
      
      const avgBrightness = totalBrightness / (data.length / 4);
      const contrast = maxBrightness - minBrightness; // Simple dynamic range
      
      const issues: string[] = [];
      if (avgBrightness < 50) issues.push("Underexposed (Too Dark)");
      if (avgBrightness > 220) issues.push("Overexposed (Washed Out)");
      if (contrast < 40) issues.push("Low Contrast (Flat)");
      
      // Score calculation (0-100) based on ideal brightness range (128)
      const distFromIdeal = Math.abs(128 - avgBrightness);
      const score = Math.max(0, 100 - (distFromIdeal * 0.8) - (issues.length * 10));

      resolve({
        passed: issues.length === 0,
        score: Math.round(score),
        brightness: Math.round(avgBrightness),
        contrast: Math.round(contrast),
        issues
      });
    };
    img.onerror = () => reject(new Error("Failed to load image for analysis"));
    img.src = dataUrl;
  });
};

// --- Image Processing Functions ---

export const resizeAndOptimizeImage = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => { img.src = e.target?.result as string; };
    reader.onerror = () => reject(new Error("File read error"));

    img.onload = () => {
      let { width, height } = img;
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        const ratio = width / height;
        if (width > height) {
          width = MAX_IMAGE_DIMENSION;
          height = Math.round(width / ratio);
        } else {
          height = MAX_IMAGE_DIMENSION;
          width = Math.round(height * ratio);
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error("Canvas context error")); return; }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
    };
    reader.readAsDataURL(file);
  });
};

export const cropImage = async (base64Data: string, ratio: AspectRatio): Promise<string> => {
  if (ratio === 'original') return base64Data;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error("Canvas error"));

      let targetW = img.width, targetH = img.height;
      const currentRatio = img.width / img.height;
      
      let desiredRatio = currentRatio;
      switch (ratio) {
        case '1:1': desiredRatio = 1; break;
        case '4:3': desiredRatio = 4/3; break;
        case '16:9': desiredRatio = 16/9; break;
        case '3:4': desiredRatio = 3/4; break;
        case '9:16': desiredRatio = 9/16; break;
      }

      if (currentRatio > desiredRatio) {
        targetW = img.height * desiredRatio;
      } else {
        targetH = img.width / desiredRatio;
      }

      canvas.width = targetW;
      canvas.height = targetH;
      
      // Center crop
      const x = (img.width - targetW) / 2;
      const y = (img.height - targetH) / 2;

      ctx.drawImage(img, x, y, targetW, targetH, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
    };
    img.onerror = reject;
    img.src = base64Data;
  });
};

export const matchImageDimensions = async (sourceUrl: string, targetUrl: string, ratio: AspectRatio = 'original'): Promise<string> => {
  return new Promise((resolve, reject) => {
    const targetImg = new Image();
    targetImg.onload = () => {
      let width = targetImg.width;
      let height = targetImg.height;
      
      // If a crop was applied, calculate what the dimensions of the cropped original would be
      if (ratio !== 'original') {
         const currentRatio = width / height;
         let desiredRatio = currentRatio;
         switch (ratio) {
            case '1:1': desiredRatio = 1; break;
            case '4:3': desiredRatio = 4/3; break;
            case '16:9': desiredRatio = 16/9; break;
            case '3:4': desiredRatio = 3/4; break;
            case '9:16': desiredRatio = 9/16; break;
         }
         
         if (currentRatio > desiredRatio) {
            width = height * desiredRatio;
         } else {
            height = width / desiredRatio;
         }
      }

      const sourceImg = new Image();
      sourceImg.crossOrigin = "Anonymous";
      sourceImg.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error("Canvas error"));

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        // Draw source to fill target dimensions
        ctx.drawImage(sourceImg, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
      };
      sourceImg.onerror = reject;
      sourceImg.src = sourceUrl;
    };
    targetImg.onerror = reject;
    targetImg.src = targetUrl;
  });
};

export const addWatermark = async (dataUrl: string, style: 'large' | 'small'): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(dataUrl);

      ctx.drawImage(img, 0, 0);
      const text = "ListStage.com";
      const isLarge = style === 'large';
      
      const fontSize = Math.max(12, Math.floor(img.width * (isLarge ? 0.03 : 0.015)));
      ctx.font = `900 ${fontSize}px sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      
      const x = img.width - (img.width * 0.05);
      const y = img.height - (img.height * 0.05);

      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(text, x + 2, y + 2);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(text, x, y);
      
      resolve(canvas.toDataURL('image/jpeg', 0.95));
    };
    img.src = dataUrl;
  });
};

export const generateMarketingOverlay = async (
  base64Image: string, 
  details: ListingDetails,
  settings: OverlaySettings
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = canvas.width = img.width;
      const h = canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error("Canvas error"));

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Define the card/bar dimensions
      // Use a bottom bar style
      const barHeight = Math.max(h * 0.15, 120); // At least 15% height or 120px
      const barY = h - barHeight;

      // Draw Background
      ctx.save();
      ctx.globalAlpha = settings.opacity;
      ctx.fillStyle = settings.backgroundColor; // Usually black/dark for contrast
      ctx.fillRect(0, barY, w, barHeight);
      ctx.restore();
      
      // Text Settings
      ctx.fillStyle = settings.textColor;
      ctx.textBaseline = 'middle';
      
      const padding = w * 0.03;
      const centerY = barY + (barHeight / 2);

      // Font Sizes relative to image width
      const fontBase = w * 0.015; 
      const fontLarge = `bold ${fontBase * 1.8}px 'Inter', sans-serif`;
      const fontMed = `${fontBase * 1.2}px 'Inter', sans-serif`;
      const fontSmall = `${fontBase * 0.9}px 'Inter', sans-serif`;

      // Column 1: Agency & Agent
      const col1X = padding;
      
      // Agency Name (Large)
      ctx.font = fontLarge;
      const agencyText = details.agency || "Agency Name";
      ctx.fillText(agencyText, col1X, centerY - (barHeight * 0.15));
      
      // Agent Name
      ctx.font = fontMed;
      const agentText = details.agentName || "Agent Name";
      ctx.fillText(agentText, col1X, centerY + (barHeight * 0.15));

      // Column 2: Contact Info
      const col2X = w * 0.4;
      ctx.font = fontSmall;
      
      const phone = details.phone ? `P: ${details.phone}` : "";
      const email = details.email ? `E: ${details.email}` : "";
      const socials = details.socials ? `@${details.socials}` : "";

      let contactLineY = centerY - (barHeight * 0.2);
      if (phone) { ctx.fillText(phone, col2X, contactLineY); contactLineY += (fontBase * 1.5); }
      if (email) { ctx.fillText(email, col2X, contactLineY); contactLineY += (fontBase * 1.5); }
      if (socials) { ctx.fillText(socials, col2X, contactLineY); }

      // Column 3: Price & Note
      const col3X = w * 0.75;
      
      if (details.price) {
          ctx.font = fontLarge;
          ctx.textAlign = 'right';
          ctx.fillText(details.price, w - padding, centerY - (barHeight * 0.15));
      }

      if (details.note) {
          ctx.font = fontSmall;
          ctx.textAlign = 'right';
          ctx.fillText(details.note, w - padding, centerY + (barHeight * 0.2));
      }

      resolve(canvas.toDataURL('image/jpeg', 0.95));
    };
    img.src = base64Image;
  });
};
