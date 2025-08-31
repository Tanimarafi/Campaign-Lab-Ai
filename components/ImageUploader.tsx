import React, { useState, useRef } from 'react';
import type { UploadStatus } from '../types';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  id: string;
  label: string;
  onImageUpload: (file: File | null) => void;
  status: UploadStatus;
}

const statusClasses = {
  idle: 'border-border-light dark:border-glass-border-dark hover:border-accent/70 hover:shadow-accent-glow',
  loading: 'border-accent/70 animate-pulse',
  valid: 'border-green',
  invalid: 'border-red',
};

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageUpload, status }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    updatePreviewAndUpload(file);
  };
  
  const updatePreviewAndUpload = (file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
    onImageUpload(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0] || null;
    if (fileInputRef.current && e.dataTransfer.files) {
        fileInputRef.current.files = e.dataTransfer.files;
    }
    updatePreviewAndUpload(file);
  };


  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-text-light-muted dark:text-text-dark-muted mb-2">
        {label}
      </label>
      <label
        htmlFor={id}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative flex justify-center items-center w-full h-48 px-4 transition-all duration-300 bg-panel-light/50 dark:bg-glass-bg-dark border ${statusClasses[status]} rounded-2xl appearance-none cursor-pointer`}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="object-contain h-full w-full rounded-lg" />
        ) : (
          <span className="flex flex-col items-center space-y-2">
            <UploadIcon className="w-8 h-8 text-text-light-muted dark:text-text-dark-muted" />
            <span className="font-medium text-text-light-muted dark:text-text-dark-muted">
              Drop file or <span className="text-accent font-semibold">browse</span>
            </span>
          </span>
        )}
        <input
          id={id}
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
        />
      </label>
    </div>
  );
};