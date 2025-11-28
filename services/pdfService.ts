
import { ImageJob, ListingDetails } from "../types";
import { AppConfig } from "./configService";
import { getCoordinatesFromAddress } from "./exifService";

// Declare global jsPDF from CDN
declare global {
  interface Window {
    jspdf: any;
  }
}

// --- Design System Constants (Matching Website Tailwind Config) ---
const THEME = {
  colors: {
    slate950: [2, 6, 23],
    slate900: [15, 23, 42],
    slate800: [30, 41, 59],
    slate700: [51, 65, 85],
    slate600: [71, 85, 105],
    slate500: [100, 116, 139],
    slate400: [148, 163, 184],
    slate200: [226, 232, 240],
    slate100: [241, 245, 249],
    slate50: [248, 250, 252],
    indigo600: [79, 70, 229],
    indigo500: [99, 102, 241],
    indigo50: [238, 242, 255],
    white: [255, 255, 255]
  },
  fonts: {
    display: "helvetica", // Proxy for Plus Jakarta Sans
    body: "helvetica"     // Proxy for Inter
  }
};

// Helper: Convert Hex to RGB array
const hexToRgb = (hex: string): number[] => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : THEME.colors.indigo600; // Default fallback
};

// Helper: Fetch image and convert to Base64
const getImageData = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error("Failed to load image for PDF", e);
    return null;
  }
};

// Helper: Get Google Static Map URL
const getStaticMapUrl = (lat: number, lng: number): string | null => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    // High-DPI map (scale=2)
    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=600x300&maptype=roadmap&markers=color:0x4f46e5%7C${lat},${lng}&key=${apiKey}`;
};

// --- PDF Generators ---

export const generatePropertyBrochure = async (job: ImageJob, appConfig: AppConfig): Promise<void> => {
    if (!window.jspdf) {
        alert("PDF generation library not loaded. Please refresh.");
        return;
    }
    await createPdfDocument([job], job.brochureSettings.title, job.brochureSettings.subtitle, true);
};


export const generateFullListingPresentation = async (
    jobs: ImageJob[], 
    summaryDescription: string, 
    details: ListingDetails, 
    appConfig: AppConfig
): Promise<void> => {
    if (!window.jspdf) {
        alert("PDF generation library not loaded.");
        return;
    }
    
    // Sort jobs: Exterior first, then others
    const sortedJobs = [...jobs].sort((a, b) => {
        if (a.roomType === 'Exterior') return -1;
        if (b.roomType === 'Exterior') return 1;
        return 0;
    });

    await createPdfDocument(sortedJobs, details.address, "Listing Presentation", false, summaryDescription, details);
};


// Internal builder function
const createPdfDocument = async (
    jobs: ImageJob[], 
    title: string, 
    subtitle: string, 
    isSingleBrochure: boolean,
    summary?: string,
    masterDetails?: ListingDetails
) => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = width - (margin * 2);

  // Use user accent color or default Indigo
  const accentColor = isSingleBrochure ? hexToRgb(jobs[0].brochureSettings.accentColor) : THEME.colors.indigo600;

  // --- Helpers ---
  const setFill = (color: number[]) => doc.setFillColor(color[0], color[1], color[2]);
  const setText = (color: number[]) => doc.setTextColor(color[0], color[1], color[2]);
  const setDraw = (color: number[]) => doc.setDrawColor(color[0], color[1], color[2]);

  // Draw a "Badge" (Rounded Rect simulation)
  const drawBadge = (text: string, x: number, y: number, bgColor: number[], textColor: number[]) => {
      doc.setFontSize(8);
      const textWidth = doc.getTextWidth(text);
      const paddingX = 4;
      const paddingY = 2;
      setFill(bgColor);
      doc.roundedRect(x, y, textWidth + (paddingX * 2), 6, 1, 1, 'F');
      setText(textColor);
      doc.text(text, x + paddingX, y + 4.2);
      return textWidth + (paddingX * 2);
  };

  const drawFooter = (page: number, total: number) => {
      setDraw(THEME.colors.slate200);
      doc.line(margin, height - 15, width - margin, height - 15);
      doc.setFontSize(8);
      setText(THEME.colors.slate400);
      doc.text(`ListStage AI • ${new Date().toLocaleDateString()}`, margin, height - 10);
      doc.text(`${page} / ${total}`, width - margin, height - 10, { align: 'right' });
  };

  // --- PREPARE DATA ---
  
  // Resolve Map Image
  let mapImage: string | null = null;
  const showMap = isSingleBrochure ? jobs[0].brochureSettings.showMap : true; 
  
  if (showMap) {
      let lat, lng;
      // 1. Try Job GPS
      if (jobs[0].location) {
          lat = jobs[0].location.lat;
          lng = jobs[0].location.lng;
      } 
      // 2. Try Address Geocoding
      else if (jobs[0].address || masterDetails?.address) {
          const addr = jobs[0].address || masterDetails?.address;
          if (addr) {
              const coords = await getCoordinatesFromAddress(addr);
              if (coords) {
                  lat = coords.lat;
                  lng = coords.lng;
              }
          }
      }

      if (lat && lng) {
          const mapUrl = getStaticMapUrl(lat, lng);
          if (mapUrl) {
              mapImage = await getImageData(mapUrl);
          }
      }
  }

  // --- PAGE 1: HERO COVER (Dark Mode Style) ---
  if (!isSingleBrochure) {
      // Full dark background like landing page hero
      setFill(THEME.colors.slate950);
      doc.rect(0, 0, width, height, 'F');

      // Accent Glow (Simulated with a lighter rect at top)
      setFill(THEME.colors.slate900);
      doc.rect(0, 0, width, height * 0.6, 'F');

      // Hero Image (First Job)
      const coverJob = jobs[0];
      const heroImage = coverJob.resultUrl || coverJob.previewUrl;
      
      if (heroImage) {
           // Image Container
           const imgHeight = height * 0.45;
           doc.addImage(heroImage, 'JPEG', 0, 0, width, imgHeight);
      }

      // Content Block - "Card" floating over
      let cursorY = height * 0.5;
      
      // Badge
      drawBadge("PREMIUM LISTING", margin, cursorY, accentColor, THEME.colors.white);
      cursorY += 15;

      // Title
      setText(THEME.colors.white);
      doc.setFont(THEME.fonts.display, "bold");
      doc.setFontSize(36);
      const titleLines = doc.splitTextToSize(title || "Property Listing", contentWidth);
      doc.text(titleLines, margin, cursorY);
      
      cursorY += (titleLines.length * 12) + 5;
      
      // Subtitle
      doc.setFontSize(14);
      setText(THEME.colors.slate400);
      doc.text(subtitle || "Prepared for Review", margin, cursorY);
      
      // Divider
      cursorY += 20;
      setDraw(THEME.colors.slate800);
      doc.setLineWidth(0.5);
      doc.line(margin, cursorY, width - margin, cursorY);
      
      // Agent Details (Bottom Section)
      if (masterDetails) {
          cursorY += 15;
          
          doc.setFontSize(10);
          doc.setFont(THEME.fonts.body, "bold");
          setText(accentColor);
          doc.text("PRESENTED BY", margin, cursorY);
          cursorY += 8;

          doc.setFontSize(18);
          setText(THEME.colors.white);
          doc.text(masterDetails.agentName || "Listing Agent", margin, cursorY);
          
          cursorY += 8;
          doc.setFontSize(11);
          setText(THEME.colors.slate400);
          doc.setFont(THEME.fonts.body, "normal");
          doc.text(masterDetails.agency || "", margin, cursorY);

          // Contact Grid
          cursorY += 15;
          doc.setFontSize(9);
          const contactY = cursorY;
          
          if(masterDetails.phone) {
              doc.text(`P: ${masterDetails.phone}`, margin, contactY);
          }
          if(masterDetails.email) {
              doc.text(`E: ${masterDetails.email}`, margin + 60, contactY);
          }
      }
      doc.addPage();
  }

  // --- PAGE 2: SUMMARY (Light Mode - Bento Style) ---
  if (!isSingleBrochure && summary) {
      // Header
      setFill(THEME.colors.slate50);
      doc.rect(0, 0, width, 40, 'F');
      
      setText(THEME.colors.slate900);
      doc.setFont(THEME.fonts.display, "bold");
      doc.setFontSize(22);
      doc.text("Property Overview", margin, 25);

      let cursorY = 55;

      // Summary Card
      setDraw(THEME.colors.slate200);
      setFill(THEME.colors.white);
      doc.roundedRect(margin, cursorY, contentWidth, 60, 3, 3, 'FD'); // Bento Box
      
      cursorY += 10;
      setText(THEME.colors.slate900);
      doc.setFontSize(14);
      doc.setFont(THEME.fonts.display, "bold");
      doc.text("About this Home", margin + 8, cursorY);
      
      cursorY += 8;
      setText(THEME.colors.slate500);
      doc.setFont(THEME.fonts.body, "normal");
      doc.setFontSize(10);
      const summaryLines = doc.splitTextToSize(summary, contentWidth - 16);
      doc.text(summaryLines, margin + 8, cursorY, { lineHeightFactor: 1.6 });

      cursorY += (summaryLines.length * 6) + 55;

      // Location/Amenities Card
      const hasAmenities = masterDetails?.nearbyAmenities && masterDetails.nearbyAmenities.length > 0;
      const amenitiesHeight = hasAmenities ? 80 : 0;
      const mapHeight = mapImage ? 80 : 0;
      const combinedHeight = Math.max(amenitiesHeight, mapHeight);

      if (hasAmenities || mapImage) {
          // Check for page break if needed, though unlikely on Page 2
          
          if (hasAmenities && !mapImage) {
              // Full width Amenities
              doc.roundedRect(margin, cursorY, contentWidth, amenitiesHeight, 3, 3, 'FD');
              renderAmenities(doc, margin + 8, cursorY + 12, accentColor, masterDetails?.nearbyAmenities, masterDetails?.neighborhoodVibe);
          } else if (!hasAmenities && mapImage) {
              // Full width Map
              doc.roundedRect(margin, cursorY, contentWidth, mapHeight, 3, 3, 'FD');
              doc.addImage(mapImage, 'PNG', margin, cursorY, contentWidth, mapHeight);
              // Map Label
              drawBadge("LOCATION", margin + 5, cursorY + 5, THEME.colors.white, THEME.colors.slate900);
          } else if (hasAmenities && mapImage) {
              // Split View
              const colWidth = (contentWidth - 5) / 2;
              
              // Left: Amenities
              doc.roundedRect(margin, cursorY, colWidth, combinedHeight, 3, 3, 'FD');
              renderAmenities(doc, margin + 8, cursorY + 12, accentColor, masterDetails?.nearbyAmenities, masterDetails?.neighborhoodVibe, colWidth - 16);

              // Right: Map
              const mapX = margin + colWidth + 5;
              doc.roundedRect(mapX, cursorY, colWidth, combinedHeight, 3, 3, 'FD');
              // Clip/Draw image
              doc.addImage(mapImage, 'PNG', mapX, cursorY, colWidth, combinedHeight);
              drawBadge("LOCATION", mapX + 5, cursorY + 5, THEME.colors.white, THEME.colors.slate900);
          }
      }
      
      doc.addPage();
  }

  // --- IMAGE PAGES ---
  for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i];
      
      // Page Background
      setFill(THEME.colors.white);
      doc.rect(0, 0, width, height, 'F');

      // Modern Header with Tag
      const headerTitle = isSingleBrochure ? job.brochureSettings.title : job.roomType.toUpperCase();
      const headerSub = isSingleBrochure ? job.brochureSettings.subtitle : job.fileName;

      setText(THEME.colors.slate900);
      doc.setFont(THEME.fonts.display, "bold");
      doc.setFontSize(18);
      doc.text(headerTitle, margin, 25);
      
      setText(THEME.colors.slate400);
      doc.setFont(THEME.fonts.body, "normal");
      doc.setFontSize(10);
      doc.text(headerSub, margin, 32);

      // Divider
      setDraw(THEME.colors.slate100);
      doc.setLineWidth(0.5);
      doc.line(margin, 38, width - margin, 38);

      let yCursor = 50;
      const imageToUse = job.resultUrl || job.previewUrl;
      
      if (imageToUse) {
          const imgProps = doc.getImageProperties(imageToUse);
          const imgRatio = imgProps.width / imgProps.height;
          const imgHeight = Math.min(contentWidth / imgRatio, 150);
          const imgWidth = imgHeight * imgRatio;
          const xPos = margin + ((contentWidth - imgWidth) / 2);
          
          // Shadow Effect
          setFill(THEME.colors.slate100);
          doc.rect(xPos + 2, yCursor + 2, imgWidth, imgHeight, 'F');

          doc.addImage(imageToUse, 'JPEG', xPos, yCursor, imgWidth, imgHeight);
          
          // Overlay Badge
          if (job.mode === 'STAGING') {
              drawBadge(`VIRTUALLY STAGED: ${job.stagingStyle.toUpperCase()}`, xPos + 5, yCursor + 5, THEME.colors.white, THEME.colors.slate900);
          }
          
          yCursor += imgHeight + 15;
      }

      // Description Card
      if (job.description) {
          setText(THEME.colors.slate800);
          doc.setFont(THEME.fonts.body, "normal");
          doc.setFontSize(11);
          const descLines = doc.splitTextToSize(job.description, contentWidth);
          doc.text(descLines, margin, yCursor, { lineHeightFactor: 1.5 });
          yCursor += (descLines.length * 6) + 15;
      } else {
          yCursor += 10;
      }

      // Location Intelligence (Card Style) - Only show here for Single Brochures
      const details = job.listingDetails;
      const hasLocData = details.neighborhoodVibe || (details.nearbyAmenities && details.nearbyAmenities.length > 0);
      
      if (isSingleBrochure && (hasLocData || mapImage)) {
          
          // Determine Card Height
          let cardHeight = 50;
          if (mapImage) cardHeight += 70; // Add space for map
          
          if (yCursor + cardHeight > height - 20) {
              doc.addPage();
              yCursor = 30;
          }

          // Container
          setDraw(THEME.colors.slate200);
          setFill(THEME.colors.slate50);
          doc.roundedRect(margin, yCursor, contentWidth, cardHeight, 2, 2, 'FD');

          let innerY = yCursor + 10;
          
          setText(accentColor);
          doc.setFontSize(9);
          doc.setFont(THEME.fonts.display, "bold");
          doc.text("LOCATION INTELLIGENCE", margin + 5, innerY);
          innerY += 8;

          if (details.neighborhoodVibe) {
              doc.setFont(THEME.fonts.body, "italic");
              doc.setFontSize(10);
              setText(THEME.colors.slate600);
              const vibeLines = doc.splitTextToSize(details.neighborhoodVibe, contentWidth - 10);
              doc.text(vibeLines, margin + 5, innerY);
              innerY += (vibeLines.length * 5) + 5;
          }

          if (details.groundingSources && details.groundingSources.length > 0) {
              doc.setFontSize(8);
              setText(THEME.colors.slate400);
              doc.setFont(THEME.fonts.body, "normal");
              doc.text("Verified by Google Search & Maps", margin + 5, innerY);
              innerY += 8;
          }

          // Insert Map if available
          if (mapImage) {
              doc.addImage(mapImage, 'PNG', margin + 5, innerY + 5, contentWidth - 10, 60);
          }
      }

      if (i < jobs.length - 1) doc.addPage();
  }
  
  // Apply Footers
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      drawFooter(i, totalPages);
  }

  const filename = isSingleBrochure ? (jobs[0].fileName || 'Brochure') : (title || 'Listing_Presentation');
  doc.save(`${filename}.pdf`);
};

// Helper to render amenities text block
const renderAmenities = (doc: any, x: number, y: number, accentColor: number[], amenities: string[] = [], vibe?: string, width?: number) => {
    const setText = (color: number[]) => doc.setTextColor(color[0], color[1], color[2]);
    const setFill = (color: number[]) => doc.setFillColor(color[0], color[1], color[2]);

    setText(accentColor);
    doc.setFontSize(10);
    doc.setFont(THEME.fonts.body, "bold");
    doc.text("LOCATION HIGHLIGHTS", x, y);
    
    let listY = y + 10;
    setText(THEME.colors.slate700);
    doc.setFontSize(11);
    doc.setFont(THEME.fonts.body, "normal");
    
    amenities.slice(0, 5).forEach(am => {
       // Bullet
       setFill(accentColor);
       doc.circle(x + 2, listY - 1, 1, 'F');
       doc.text(am, x + 7, listY);
       listY += 10;
    });
    
    if (vibe && width) {
        listY += 5;
        setFill(THEME.colors.indigo50);
        doc.roundedRect(x, listY, width, 20, 2, 2, 'F');
        setText(THEME.colors.indigo600);
        doc.setFontSize(10);
        doc.setFont(THEME.fonts.body, "italic");
        doc.text(`"${vibe}"`, x + 4, listY + 8);
    }
};
