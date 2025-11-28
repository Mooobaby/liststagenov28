
import React, { useRef, useState } from 'react';
import { Camera, UploadCloud, Image as ImageIcon, Layers, Loader2, FileArchive, AlertCircle } from 'lucide-react';
import { processUploadedFiles } from '../services/fileProcessingService';

interface ImageUploadProps {
  onImagesSelected: (files: File[]) => void;
  allowMultiple: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImagesSelected, allowMultiple }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcess(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcess(e.target.files);
    }
  };

  const validateAndProcess = async (fileList: FileList) => {
    setIsProcessing(true);
    setUploadError(null);
    try {
      let finalImages = await processUploadedFiles(fileList);
      
      if (finalImages.length === 0) {
        setUploadError('No valid images found. Please upload JPG, PNG, or WEBP files.');
        setIsProcessing(false);
        return;
      }

      if (!allowMultiple && finalImages.length > 1) {
        finalImages = [finalImages[0]];
      }

      onImagesSelected(finalImages);
      
      // Reset inputs
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    } catch (error) {
      console.error("Upload processing error", error);
      setUploadError("An unexpected error occurred while processing files.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`relative border rounded-xl p-10 transition-all duration-200 ease-out ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            <p className="text-slate-600 font-medium text-sm">Processing files...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-6">
            <div className={`p-4 rounded-xl ${isDragging ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
              {allowMultiple ? <Layers className="w-8 h-8" /> : <UploadCloud className="w-8 h-8" />}
            </div>
            
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-xl font-bold text-slate-900">
                {allowMultiple ? "Upload photos or zip" : "Upload a photo"}
              </h3>
              <p className="text-slate-500 text-sm font-medium">
                Drag & drop or click to browse.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center pt-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="neon-pulse flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-all shadow-sm"
              >
                {allowMultiple ? <FileArchive className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                <span>Browse Files</span>
              </button>
              
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>Camera</span>
              </button>
            </div>
            
            {uploadError && (
                <div className="flex items-center gap-2 text-red-600 text-sm font-medium bg-red-50 px-4 py-2 rounded-lg animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-4 h-4" />
                    {uploadError}
                </div>
            )}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.zip,application/zip,application/x-zip-compressed"
          multiple={allowMultiple}
          onChange={handleFileChange}
          className="hidden"
        />
        
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};
