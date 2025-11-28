# ListStage - Project Documentation

## Overview
ListStage is an AI-powered virtual staging and decluttering application built for real estate professionals. It leverages the Google Gemini API to transform property photos—removing clutter, staging empty rooms, and generating marketing descriptions.

## Technical Stack
- **Frontend**: React 19, TailwindCSS, Vite ecosystem.
- **AI**: Google GenAI SDK (`@google/genai`).
- **Storage**: IndexedDB (Client-side persistence).
- **Maps**: Google Maps API (Geocoding & Embeds).
- **Utils**: `exif-js` (GPS extraction), `jszip` (Batch upload), `file-saver`.

## Project Structure

### Core
- `App.tsx`: Main application controller. Manages global state (jobs, view modes) and routing between Dashboard, Studio, and Landing pages.
- `types.ts`: TypeScript definitions for the domain model (`ImageJob`, `JobStatus`, `RoomType`, etc.).
- `index.html`: Entry point, includes global styles and script tags for CDN dependencies.

### Services
- **`geminiService.ts`**: The AI bridge. Wraps `@google/genai` client.
  - **Models**: Uses `gemini-2.5-flash` for text/analysis and `gemini-2.5-flash-image` for image generation.
  - **Key Functions**: `analyzeImageContent`, `stageRoomImage`, `generateVirtualStaging`, `refineImageWithChat`.
  - **Resilience**: Implements exponential backoff for API rate limits.
- **`imageService.ts`**: Handles client-side image manipulation.
  - **Functions**: `resizeAndOptimizeImage` (Canvas resizing), `cropImage`, `addWatermark`, `generateMarketingOverlay`.
  - **Optimization**: Ensures images meet AI model input requirements (max 1536px) efficiently.
- **`storageService.ts`**: IndexedDB wrapper for persistent local storage of large image blobs and application state.
- **`configService.ts`**: Manages dynamic configuration (prompts, pricing limits) stored in `localStorage`.
- **`exifService.ts`**: Extracts GPS coordinates from images to group listings by address via Google Maps Geocoding.

### Components
- **Views**:
  - `Dashboard.tsx`: The main gallery. Groups jobs by address using a grid layout.
  - `StudioView.tsx`: The primary workspace. Features a left navigation rail and a right configuration drawer.
  - `EditorView.tsx`: Full-screen editor for masking and specific refinement.
  - `LandingPage.tsx`: Marketing front-page for users with no active jobs.
- **UI Elements**:
  - `WorkspaceCard.tsx`: Individual job card in the Studio/Dashboard.
  - `ComparisonSlider.tsx`: Before/After image slider.
  - `ChatPanel.tsx`: Interface for conversational AI refinement.
  - `MaskEditor.tsx`: Canvas-based tool for creating binary masks for in-painting.
  - `Sidebar.tsx`: Main navigation component.

## Key Features & Workflows

### 1. Image Ingestion
- Supports single or bulk (ZIP) uploads.
- **Auto-Analysis**: Upon upload, `analyzeImageContent` determines the room type (e.g., Kitchen, Bedroom) and detects appliances to populate the "Keep Appliances" list.
- **Geocoding**: Extracts GPS data to auto-group photos by physical property address.

### 2. Decluttering (Virtual Vacancy)
- **Mode**: `DECLUTTER`
- **Logic**: Uses `gemini-2.5-flash-image`.
- **Prompting**: Dynamically builds prompts based on the `ApplianceSettings` (e.g., "Remove all furniture but keep the stainless steel fridge").

### 3. Virtual Staging
- **Mode**: `STAGING`
- **Logic**: Uses `gemini-2.5-flash-image`.
- **Styles**: Supports presets like Modern, Scandinavian, Industrial, etc.
- **Prompting**: Injects room type and style into a template prompt.

### 4. Magic Edit & Refinement
- Allows users to refine results via chat (e.g., "Change the rug to blue").
- Uses a history stack (`ImageJob.history`) to support Undo/Redo.
- Supports **Masking** to limit AI changes to specific areas.

### 5. Marketing Generation
- **Mode**: `MARKETING`
- **Description**: Auto-generates MLS listing descriptions based on the visual content using `gemini-2.5-flash`.
- **Overlays**: Generates branded images with listing details (Price, Agent Name) using HTML5 Canvas composition via `imageService.ts`.

## Configuration
- **Admin Panel**: Accessible (default password: `clubmax`) to modify system prompts and pricing logic.
- **Dev Tools**: A floating `DevPromptPanel` allows developers to inject prompt overrides in real-time without code changes.

## AI Implementation Details
- **Client**: Initialized via `process.env.API_KEY`.
- **Rate Limiting**: `geminiService.ts` implements robust exponential backoff for `429` (Too Many Requests) and `503` (Service Unavailable) errors.
- **Context**: Chat history is maintained in the `ImageJob` object to provide context for refinement requests.