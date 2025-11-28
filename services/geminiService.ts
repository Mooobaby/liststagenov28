
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ApplianceSettings, RoomType, StagingStyle, VideoSettings, ResoAnalysis, ListingDetails } from "../types";
import { 
  getAnalysisPrompt, 
  getStagePrompt, 
  getVirtualStagingPrompt, 
  getDescriptionPrompt, 
  getDescriptionRefinePrompt, 
  getRefinePrompt
} from "./configService";
import { cleanBase64, getMimeType } from "./imageService";

// --- Config & Helpers ---

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key missing. Check environment variables.");
  return new GoogleGenAI({ apiKey });
};

// Smart API Call Wrapper with Fallback
async function makeApiCall<T>(
  operation: (model: string) => Promise<T>, 
  primaryModel: string,
  fallbackModel: string | null = null,
  retries = 2, 
  delayMs = 1000
): Promise<T> {
  try {
    return await operation(primaryModel);
  } catch (error: any) {
    const status = error?.status || error?.response?.status;
    const msg = (error?.message || JSON.stringify(error)).toLowerCase();
    
    // Check for Model Not Found (404) or Server Error (500)
    const isModelError = status === 404 || msg.includes('not found') || msg.includes('unsupported');
    const isServerError = status === 500 || msg.includes('internal error') || msg.includes('overloaded');
    const isQuota = status === 429 || msg.includes('quota');

    // If it's a model availability issue and we have a fallback, try that immediately
    if ((isModelError || isServerError) && fallbackModel) {
      console.warn(`Primary model ${primaryModel} failed (${status}). Falling back to ${fallbackModel}.`);
      return operation(fallbackModel);
    }

    if ((isServerError || isQuota) && retries > 0) {
      console.warn(`Gemini API Error (${status}) on ${primaryModel}. Retrying in ${delayMs}ms...`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
      return makeApiCall(operation, primaryModel, fallbackModel, retries - 1, delayMs * 2.5);
    }
    
    throw error;
  }
}

const extractImageFromResponse = (res: GenerateContentResponse): string => {
  const parts = res.candidates?.[0]?.content?.parts;
  if (!parts || parts.length === 0) throw new Error("No content generated.");
  
  for (const part of parts) {
    if (part.inlineData && part.inlineData.data) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  const textPart = parts.find(p => p.text);
  if (textPart) console.warn("AI returned text:", textPart.text);
  throw new Error("No image found in response.");
};

// --- LAYER 2: COGNITIVE PERCEPTION (RESO Deep Analysis) ---

export const analyzeResoStandard = async (base64: string): Promise<ResoAnalysis> => {
  const ai = getAiClient();
  
  return makeApiCall(async (modelName) => {
    // If falling back to 1.5-pro, remove thinkingConfig as it's not supported
    const isV3 = modelName.includes('gemini-3');
    const config: any = {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          roomType: { type: Type.STRING, description: "Primary function of the room per RESO definitions." },
          flooring: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Visible flooring types." },
          features: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Architectural features." },
          lighting: { type: Type.STRING, description: "Description of lighting." },
          renovationNeeded: { type: Type.BOOLEAN, description: "Visual assessment if renovation appears necessary." },
          greenVerification: { type: Type.BOOLEAN, description: "Visible green building verification." }
        }
      }
    };
    
    if (isV3) {
      config.thinkingConfig = { thinkingBudget: 8000 };
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { inlineData: { data: cleanBase64(base64), mimeType: 'image/jpeg' } },
          { text: "Analyze this room strictly according to the RESO (Real Estate Standards Organization) Data Dictionary definitions." }
        ]
      },
      config
    }) as GenerateContentResponse;

    try {
      return JSON.parse(response.text || "{}") as ResoAnalysis;
    } catch {
      throw new Error("Failed to parse RESO analysis.");
    }
  }, 'gemini-3-pro-preview', 'gemini-1.5-pro');
};

// --- LAYER 3: GENERATIVE SYNTHESIS (SEO Marketing Agent) ---

export const generateSeoMarketing = async (
  base64: string, 
  resoData: ResoAnalysis, 
  address: string
): Promise<Partial<ListingDetails>> => {
  const ai = getAiClient();
  const prompt = `
    Act as a top-tier Real Estate Copywriter and SEO Specialist.
    Context: ${JSON.stringify(resoData)}
    Address: ${address}
    
    Task:
    1. Write a compelling MLS Description (250 words).
    2. Create a conversational "Voice Search Snippet" answering "Tell me about this home".
    3. Generate 5 high-value SEO keywords.
    4. Create a valid JSON-LD schema snippet for a RealEstateListing.
  `;

  return makeApiCall(async (modelName) => {
    const isV3 = modelName.includes('gemini-3');
    const config: any = {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          voiceSnippet: { type: Type.STRING },
          seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          schemaMarkup: { type: Type.STRING, description: "Stringified JSON-LD object" }
        }
      }
    };

    if (isV3) {
      config.thinkingConfig = { thinkingBudget: 4000 };
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { inlineData: { data: cleanBase64(base64), mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
      config
    }) as GenerateContentResponse;

    return JSON.parse(response.text || "{}");
  }, 'gemini-3-pro-preview', 'gemini-1.5-pro');
};

// --- VEO VIDEO GENERATION ---

export const generateRealEstateVideo = async (base64Image: string, settings: VideoSettings) => {
  const ai = getAiClient();
  const cleanData = cleanBase64(base64Image);
  const mimeType = getMimeType(base64Image);

  // Veo does not have a clear fallback, so we just use standard retry logic
  return makeApiCall(async (modelName) => {
    let operation = await ai.models.generateVideos({
      model: modelName,
      prompt: (settings.prompt || "Cinematic slow pan of this luxury room, real estate video style, high quality, smooth motion") + ". CRITICAL: Maintain original structural elements exactly.",
      image: {
        imageBytes: cleanData,
        mimeType: mimeType as any, 
      },
      config: {
        numberOfVideos: 1,
        resolution: settings.resolution || '720p',
        aspectRatio: settings.aspectRatio || '16:9'
      }
    });

    // Polling loop for video completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed: No URI returned.");

    return `${downloadLink}&key=${process.env.API_KEY}`; 
  }, 'veo-3.1-fast-generate-preview');
};

// --- AUDIO TRANSCRIPTION ---

export const transcribeAudioNote = async (audioBlob: Blob): Promise<string> => {
  const ai = getAiClient();
  const reader = new FileReader();
  const base64Audio = await new Promise<string>((resolve) => {
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(audioBlob);
  });

  return makeApiCall(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          { inlineData: { mimeType: audioBlob.type || 'audio/webm', data: base64Audio } },
          { text: "Transcribe this real estate audio note accurately. Format it as a clean list of features if applicable." }
        ]
      }
    }) as GenerateContentResponse;
    return response.text || "Transcription failed.";
  }, 'gemini-2.5-flash');
};

// --- THINKING MODE ---

export const askComplexQuery = async (query: string, context?: string) => {
  const ai = getAiClient();
  const prompt = `
    Context: Real Estate Professional Assistant.
    Data: ${context || "General Real Estate Query"}
    User Query: ${query}
    Provide a deep, reasoned analysis. Consider market trends, architectural integrity, and ROI.
  `;

  return makeApiCall(async (modelName) => {
    const isV3 = modelName.includes('gemini-3');
    const config: any = {};
    if (isV3) config.thinkingConfig = { thinkingBudget: 16000 };

    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] },
      config
    }) as GenerateContentResponse;

    return response.text || "I couldn't complete the analysis.";
  }, 'gemini-3-pro-preview', 'gemini-1.5-pro');
};

// --- STANDARD IMAGE & TEXT ---

export const analyzeImageContent = async (base64: string, mime: string) => {
  const ai = getAiClient();
  return makeApiCall(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ inlineData: { data: base64, mimeType: mime } }, { text: getAnalysisPrompt() }] },
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roomType: { type: Type.STRING, enum: ['Kitchen', 'Living Room', 'Bedroom', 'Bathroom', 'Dining Room', 'Laundry', 'Exterior', 'Garage', 'Entryway', 'Loft', 'Other'] },
            detectedAppliances: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }) as GenerateContentResponse;
    
    try {
      const data = JSON.parse(response.text || "{}");
      const apps = data.detectedAppliances || [];
      return {
        roomType: (data.roomType as RoomType) || 'Other',
        settings: {
          fridge: apps.includes('refrigerator'),
          stove: apps.includes('stove'),
          dishwasher: apps.includes('dishwasher'),
          washer: apps.includes('washing_machine'),
          dryer: apps.includes('dryer')
        }
      };
    } catch { return { roomType: 'Other' as RoomType, settings: { fridge: false, stove: false, dishwasher: false, washer: false, dryer: false } }; }
  }, 'gemini-2.5-flash');
};

export const stageRoomImage = async (base64: string, mime: string, settings: ApplianceSettings) => {
  const ai = getAiClient();
  const keep = Object.entries(settings).filter(([_, v]) => v).map(([k]) => k).join(', ');
  const prompt = getStagePrompt().replace('{{APPLIANCE_INSTRUCTION}}', keep ? `Keep: ${keep}` : 'Remove all appliances.');

  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ inlineData: { data: base64, mimeType: mime } }, { text: prompt }] },
    }) as GenerateContentResponse;
    return { imageData: extractImageFromResponse(res), prompt };
  }, 'gemini-2.5-flash-image');
};

export const generateVirtualStaging = async (base64: string, mime: string, style: StagingStyle, room: RoomType) => {
  const ai = getAiClient();
  const prompt = getVirtualStagingPrompt().replace('{{STYLE}}', style).replace('{{ROOM_TYPE}}', room);
  
  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ inlineData: { data: base64, mimeType: mime } }, { text: prompt }] },
    }) as GenerateContentResponse;
    return { imageData: extractImageFromResponse(res), prompt };
  }, 'gemini-2.5-flash-image');
};

export const refineImageWithChat = async (base64Image: string, instruction: string) => {
  const ai = getAiClient();
  const cleanData = cleanBase64(base64Image);
  const mimeType = getMimeType(base64Image);
  const prompt = getRefinePrompt().replace('{{INSTRUCTION}}', instruction).replace('{{MASK_INSTRUCTION}}', ''); 

  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ inlineData: { data: cleanData, mimeType } }, { text: prompt }] },
    }) as GenerateContentResponse;
    return extractImageFromResponse(res);
  }, 'gemini-2.5-flash-image');
};

export const generateListingDescription = async (base64: string, roomType: string) => {
  const ai = getAiClient();
  const prompt = getDescriptionPrompt().replace('{{ROOM_TYPE}}', roomType);
  
  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ inlineData: { data: cleanBase64(base64), mimeType: getMimeType(base64) } }, { text: prompt }] }
    }) as GenerateContentResponse;
    return res.text || "Description generation failed.";
  }, 'gemini-2.5-flash');
};

export const refineListingDescription = async (current: string, instruction: string) => {
  const ai = getAiClient();
  const prompt = getDescriptionRefinePrompt().replace('{{CURRENT_DESCRIPTION}}', current).replace('{{INSTRUCTION}}', instruction);
  
  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] }
    }) as GenerateContentResponse;
    return res.text || current;
  }, 'gemini-2.5-flash');
};

export const generatePropertySummary = async (roomDescriptions: string[]) => {
  const ai = getAiClient();
  const joinedDescriptions = roomDescriptions.join('\n\n');
  const prompt = `
    Act as a professional real estate copywriter.
    I have individual descriptions for several rooms:
    ${joinedDescriptions}
    Task: Write a cohesive property listing summary (150-200 words). Highlight flow and lifestyle.
  `;
  
  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [{ text: prompt }] }
    }) as GenerateContentResponse;
    return res.text || "Summary generation failed.";
  }, 'gemini-2.5-flash');
};

export const generateSocialPost = async (roomType: string, style: string) => {
    const ai = getAiClient();
    const prompt = `Write a short, catchy Instagram caption for a ${style} ${roomType}. Use emojis.`;
    return makeApiCall(async (modelName) => {
        const res = await ai.models.generateContent({
            model: modelName,
            contents: { parts: [{ text: prompt }] }
        }) as GenerateContentResponse;
        return res.text || "Check out this amazing property! 🏡✨";
    }, 'gemini-2.5-flash');
};

export const generateHashtags = async (roomType: string, city: string = 'RealEstate') => {
    const ai = getAiClient();
    const prompt = `Generate 10 relevant hashtags for a ${roomType} in ${city}.`;
    return makeApiCall(async (modelName) => {
        const res = await ai.models.generateContent({
            model: modelName,
            contents: { parts: [{ text: prompt }] }
        }) as GenerateContentResponse;
        return res.text || "#RealEstate #HomeForSale";
    }, 'gemini-2.5-flash');
};

export const enrichListingData = async (address: string) => {
  const ai = getAiClient();
  const prompt = `
    Research location: "${address}".
    Return EXACT format:
    VIBE: [text]
    AMENITIES:
    - [text]
  `;

  return makeApiCall(async (modelName) => {
    const res = await ai.models.generateContent({
        model: modelName,
        contents: { parts: [{ text: prompt }] },
        config: { tools: [{ googleSearch: {} }, { googleMaps: {} }] }
    }) as GenerateContentResponse;

    const text = res.text || "";
    const vibeMatch = text.match(/VIBE:\s*(.*)(?=\nAMENITIES:)/s);
    const vibe = vibeMatch ? vibeMatch[1].trim() : "";
    const amenitiesMatch = text.match(/AMENITIES:\s*([\s\S]*)/);
    const amenitiesRaw = amenitiesMatch ? amenitiesMatch[1].trim() : "";
    const amenities = amenitiesRaw.split('\n').map(l => l.replace(/^-\s*/, '').trim()).filter(l => l.length > 0).slice(0, 5);

    const sources: { title: string; uri: string }[] = [];
    if (res.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        res.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
            if (chunk.web?.uri && chunk.web?.title) {
                sources.push({ title: chunk.web.title, uri: chunk.web.uri });
            }
        });
    }

    return { neighborhoodVibe: vibe, nearbyAmenities: amenities, groundingSources: sources };
  }, 'gemini-2.5-flash');
};
