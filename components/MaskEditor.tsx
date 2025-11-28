import React, { useRef, useEffect, useState } from 'react';
import { Eraser, Brush, Trash2, Undo2 } from 'lucide-react';

interface MaskEditorProps {
  imageUrl: string;
  maskUrl: string | null;
  onChange: (maskDataUrl: string | null) => void;
}

export const MaskEditor: React.FC<MaskEditorProps> = ({ imageUrl, maskUrl, onChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  
  // Tool State
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(30);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  
  // History State
  const [history, setHistory] = useState<ImageData[]>([]);
  const [step, setStep] = useState(-1);
  const initializedRef = useRef(false);

  // Initialize Canvas & Load Mask (Run once on mount)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || initializedRef.current) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctxRef.current = ctx;

    if (maskUrl) {
      const img = new Image();
      img.onload = () => {
        // Resize canvas to match mask/image
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        // Save initial state
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setHistory([data]);
        setStep(0);
        initializedRef.current = true;
      };
      img.src = maskUrl;
    }
  }, []); // Dependencies empty to treat maskUrl as initial value only

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const canvas = canvasRef.current;
    
    // Only resize if not already initialized by maskUrl
    if (canvas && !initializedRef.current) {
      if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        // No history to restore since we are fresh
      }
    }
  };

  const saveHistory = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Slice history if we undid, then push new state
    const newHistory = history.slice(0, step + 1);
    newHistory.push(data);
    
    setHistory(newHistory);
    setStep(newHistory.length - 1);
  };

  const undo = () => {
    if (step > 0) {
      const newStep = step - 1;
      const data = history[newStep];
      if (data && ctxRef.current) {
        ctxRef.current.putImageData(data, 0, 0);
        setStep(newStep);
        saveMask();
      }
    } else if (step === 0) {
        // If step is 0, we restore that state (could be blank or initial mask)
        const data = history[0];
        if (data && ctxRef.current) {
            ctxRef.current.putImageData(data, 0, 0);
            setStep(0);
            saveMask();
        }
    }
  };

  const getCanvasCoordinates = (clientX: number, clientY: number) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!ctx || !canvas) return;
    
    // Ensure we have an initial history state if empty (blank canvas)
    if (history.length === 0) {
        const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setHistory([initialData]);
        setStep(0);
    }

    setIsDrawing(true);
    
    const { x, y } = getCanvasCoordinates(clientX, clientY);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize * (canvas.width / canvas.clientWidth); 
    
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
    }
  };

  const draw = (clientX: number, clientY: number) => {
    if (!isDrawing || !ctxRef.current) return;
    const { x, y } = getCanvasCoordinates(clientX, clientY);
    ctxRef.current.lineTo(x, y);
    ctxRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    ctxRef.current?.closePath();
    saveHistory(); // Save to local undo stack
    saveMask();    // Emit to parent
  };

  const saveMask = () => {
    if (canvasRef.current) {
      onChange(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearMask = () => {
    if (!ctxRef.current || !canvasRef.current) return;
    ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    saveHistory();
    onChange(null);
  };

  return (
    <div className="flex flex-col gap-3 w-full h-full">
      <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-lg border border-slate-200 shadow-sm z-10">
        
        {/* Undo Button */}
        <button
          onClick={undo}
          disabled={step <= 0}
          className={`p-2 rounded-md transition-colors border border-slate-200 ${step > 0 ? 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50' : 'text-slate-300 cursor-not-allowed bg-slate-50'}`}
          title="Undo Stroke"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setTool('brush')}
            className={`p-2 rounded-md transition-colors ${tool === 'brush' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-indigo-500'}`}
            title="Mask Brush"
          >
            <Brush className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-2 rounded-md transition-colors ${tool === 'eraser' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-indigo-500'}`}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-2 border-l border-r border-slate-200">
          <span className="text-xs font-medium text-slate-500">Size</span>
          <input
            type="range"
            min="10"
            max="200"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-24 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        <button
          onClick={clearMask}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors ml-auto sm:ml-0"
        >
          <Trash2 className="w-3 h-3" /> Clear
        </button>
      </div>

      <div 
        className="relative flex-grow bg-slate-100 rounded-xl overflow-hidden cursor-crosshair border border-slate-200 flex items-center justify-center"
        ref={containerRef}
      >
        <div className="relative inline-block max-w-full max-h-[calc(100vh-18rem)]">
            <img 
                src={imageUrl} 
                alt="Canvas Base" 
                className="block w-auto h-auto max-w-full max-h-full pointer-events-none select-none"
                onLoad={handleImageLoad}
            />
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full touch-none"
                onMouseDown={(e) => startDrawing(e.clientX, e.clientY)}
                onMouseMove={(e) => draw(e.clientX, e.clientY)}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={(e) => startDrawing(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchMove={(e) => draw(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchEnd={stopDrawing}
            />
        </div>
      </div>
    </div>
  );
};