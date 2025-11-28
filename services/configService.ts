
export const PROMPT_KEYS = {
  ANALYSIS: 'gemini_prompt_analysis',
  STAGE: 'gemini_prompt_stage',
  VIRTUAL_STAGING: 'gemini_prompt_virtual_staging',
  DESCRIPTION: 'gemini_prompt_description',
  DESCRIPTION_REFINE: 'gemini_prompt_description_refine',
  REFINE: 'gemini_prompt_refine'
};

export const UI_KEYS = {
  APP_NAME: 'ui_app_name',
  HERO_TITLE: 'ui_hero_title',
  HERO_SUBTITLE: 'ui_hero_subtitle',
  PRICE_MONTHLY: 'ui_price_monthly',
  DAILY_LIMIT: 'ui_daily_limit'
};

// Default Prompts
const DEFAULT_ANALYSIS_PROMPT = `
Analyze this real estate photo.
1. Identify the Room Type (Kitchen, Living Room, Bedroom, Bathroom, Dining Room, Laundry, Exterior, Garage, Entryway, Loft, Other).
2. Identify which of these specific appliances are visible in the photo: Refrigerator, Stove, Dishwasher, Washing Machine, Dryer.

Return JSON.
`;

const DEFAULT_STAGE_PROMPT = `
Gemini Image Prompt: Real Estate Vacancy Transformation (Image-to-Image)

INSTRUCTION: Based on the source image provided, execute a high-fidelity, photorealistic transformation to render the property (interior or exterior) into a pristine, fully vacant, and professionally prepared state. Crucially, maintain the original composition, lighting, and camera angle perfectly.

I. Interior Condition (Vacate, Clean, Neutralize)
Vacate All Contents: Remove all furniture, decorative items, personal belongings, and fixtures that are not built-in.
{{APPLIANCE_INSTRUCTION}}
Deep Cleaning: Floors, countertops, and windows must appear spotless.
Repair: Eliminate small holes or scuffs. Neutralize wall colors to off-white if they are bright/distracting.

II. Technical Fidelity
Style: Professional real estate photography, 8K resolution.
Structure: CRITICAL: DO NOT ALTER ANY STRUCTURAL ELEMENTS. Walls, windows, doors, ceilings, beams, and flooring material MUST remain exactly as they are in the original image.

Negative Prompts:
Artifacts, blurry, low resolution, signatures, distorted proportions, people, pets, structural changes, changing walls, changing windows.
`;

const DEFAULT_VIRTUAL_STAGING_PROMPT = `
Gemini Image Prompt: Virtual Home Staging

INSTRUCTION: Use the provided empty room image as a base. Add virtual furniture and decor to create a welcoming, lived-in atmosphere.
Style: {{STYLE}}
Room Type: {{ROOM_TYPE}}

Requirements:
1. Furniture Placement: Place furniture realistically respecting perspective and scale.
2. Lighting: Match lighting direction and temperature.
3. Design: Use furniture matching the '{{STYLE}}' aesthetic.
4. Preservation: CRITICAL: DO NOT ALTER ANY STRUCTURAL ELEMENTS. Walls, windows, doors, ceilings, beams, and flooring material MUST remain exactly as they are in the original image.

Negative Prompts:
Distorted furniture, floating objects, cartoonish rendering, changing structural elements, changing walls, changing windows.
`;

const DEFAULT_DESCRIPTION_PROMPT = `
Act as a professional real estate copywriter.
Analyze this image of a {{ROOM_TYPE}}.
Write a captivating, sales-oriented description suitable for an MLS listing.
- Focus on the atmosphere, light, and key features visible in the image.
- Tone: Inviting, Luxurious, Professional.
- Length: 2-3 sentences (approx 50 words).
- Do not invent features not seen (like "nearby schools"), focus on the visual evidence.
`;

const DEFAULT_DESCRIPTION_REFINE_PROMPT = `
Act as a professional real estate copywriter.
Current Description: "{{CURRENT_DESCRIPTION}}"
User Instruction: "{{INSTRUCTION}}"

Rewrite the description to incorporate the user's request while maintaining a professional real estate tone.
Keep it concise.
`;

const DEFAULT_REFINE_PROMPT = `
Gemini Image Prompt: Image Refinement / Magic Edit

INSTRUCTION: {{INSTRUCTION}}

{{MASK_INSTRUCTION}}

Maintain the original style, lighting, and camera angle. High fidelity, photorealistic.
CRITICAL: DO NOT ALTER ANY STRUCTURAL ELEMENTS (Walls, windows, doors, flooring).
`;

const UI_DEFAULTS = {
  APP_NAME: 'ListStage',
  HERO_TITLE: 'Sell the dream. <span class="text-indigo-600">Delete the mess.</span>',
  HERO_SUBTITLE: 'Transform property photography with enterprise-grade AI. Instantly remove clutter and stage empty rooms with photorealistic precision.',
  PRICE_MONTHLY: '9.00',
  DAILY_LIMIT: '15'
};

// --- Prompt Management ---

export const getAnalysisPrompt = () => localStorage.getItem(PROMPT_KEYS.ANALYSIS) || DEFAULT_ANALYSIS_PROMPT;
export const getStagePrompt = () => localStorage.getItem(PROMPT_KEYS.STAGE) || DEFAULT_STAGE_PROMPT;
export const getVirtualStagingPrompt = () => localStorage.getItem(PROMPT_KEYS.VIRTUAL_STAGING) || DEFAULT_VIRTUAL_STAGING_PROMPT;
export const getDescriptionPrompt = () => localStorage.getItem(PROMPT_KEYS.DESCRIPTION) || DEFAULT_DESCRIPTION_PROMPT;
export const getDescriptionRefinePrompt = () => localStorage.getItem(PROMPT_KEYS.DESCRIPTION_REFINE) || DEFAULT_DESCRIPTION_REFINE_PROMPT;
export const getRefinePrompt = () => localStorage.getItem(PROMPT_KEYS.REFINE) || DEFAULT_REFINE_PROMPT;

export const savePrompt = (key: string, value: string) => {
  localStorage.setItem(key, value);
};

export const resetPrompts = () => {
  localStorage.removeItem(PROMPT_KEYS.ANALYSIS);
  localStorage.removeItem(PROMPT_KEYS.STAGE);
  localStorage.removeItem(PROMPT_KEYS.VIRTUAL_STAGING);
  localStorage.removeItem(PROMPT_KEYS.DESCRIPTION);
  localStorage.removeItem(PROMPT_KEYS.DESCRIPTION_REFINE);
  localStorage.removeItem(PROMPT_KEYS.REFINE);
};

// --- UI Configuration Management ---

export interface AppConfig {
  appName: string;
  heroTitle: string;
  heroSubtitle: string;
  priceMonthly: string;
  dailyLimit: number;
}

export const getAppConfig = (): AppConfig => {
  const dailyLimitStr = localStorage.getItem(UI_KEYS.DAILY_LIMIT) || UI_DEFAULTS.DAILY_LIMIT;
  
  return {
    appName: localStorage.getItem(UI_KEYS.APP_NAME) || UI_DEFAULTS.APP_NAME,
    heroTitle: localStorage.getItem(UI_KEYS.HERO_TITLE) || UI_DEFAULTS.HERO_TITLE,
    heroSubtitle: localStorage.getItem(UI_KEYS.HERO_SUBTITLE) || UI_DEFAULTS.HERO_SUBTITLE,
    priceMonthly: localStorage.getItem(UI_KEYS.PRICE_MONTHLY) || UI_DEFAULTS.PRICE_MONTHLY,
    dailyLimit: parseInt(dailyLimitStr, 10)
  };
};

export const saveAppConfig = (config: Partial<AppConfig>) => {
  if (config.appName !== undefined) localStorage.setItem(UI_KEYS.APP_NAME, config.appName);
  if (config.heroTitle !== undefined) localStorage.setItem(UI_KEYS.HERO_TITLE, config.heroTitle);
  if (config.heroSubtitle !== undefined) localStorage.setItem(UI_KEYS.HERO_SUBTITLE, config.heroSubtitle);
  if (config.priceMonthly !== undefined) localStorage.setItem(UI_KEYS.PRICE_MONTHLY, config.priceMonthly);
  if (config.dailyLimit !== undefined) localStorage.setItem(UI_KEYS.DAILY_LIMIT, config.dailyLimit.toString());
};

export const resetAppConfig = () => {
  localStorage.removeItem(UI_KEYS.APP_NAME);
  localStorage.removeItem(UI_KEYS.HERO_TITLE);
  localStorage.removeItem(UI_KEYS.HERO_SUBTITLE);
  localStorage.removeItem(UI_KEYS.PRICE_MONTHLY);
  localStorage.removeItem(UI_KEYS.DAILY_LIMIT);
};

// --- Usage Tracking ---

const USAGE_KEY = 'liststage_daily_usage';

interface UsageData {
  date: string;
  count: number;
}

export const getUsage = (): UsageData => {
  const today = new Date().toISOString().split('T')[0];
  const stored = localStorage.getItem(USAGE_KEY);
  
  if (stored) {
    const data: UsageData = JSON.parse(stored);
    if (data.date === today) {
      return data;
    }
  }
  
  return { date: today, count: 0 };
};

export const incrementUsage = () => {
  const current = getUsage();
  const updated = { ...current, count: current.count + 1 };
  localStorage.setItem(USAGE_KEY, JSON.stringify(updated));
  return updated.count;
};

export const checkUsageLimit = (isPro: boolean): boolean => {
  if (isPro) return true;
  const { count } = getUsage();
  const { dailyLimit } = getAppConfig();
  return count < dailyLimit;
};

export const getRemainingFreeImages = (): number => {
  const { count } = getUsage();
  const { dailyLimit } = getAppConfig();
  return Math.max(0, dailyLimit - count);
};
