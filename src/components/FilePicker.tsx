/**
 * FilePicker component
 * Supports file input, drag & drop, and paste
 * Mobile-first with capture hint
 */

import { useRef, useState, useEffect } from 'react';
import { Icon } from './Icon';

interface FilePickerProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  capture?: boolean;
  className?: string;
}

export function FilePicker({
  onFileSelect,
  accept = 'image/*',
  capture = true,
  className = ''
}: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    }
  };

  const handlePaste = (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          onFileSelect(file);
          e.preventDefault();
          break;
        }
      }
    }
  };

  useEffect(() => {
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, []);

  return (
    <div
      className={`relative ${className}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        capture={capture ? 'environment' : undefined}
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        onClick={() => inputRef.current?.click()}
        className={`w-full tap-target py-8 px-4 border-2 border-dashed rounded-lg transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          <Icon name="mdi:image-plus" className="w-12 h-12 text-gray-400 dark:text-gray-600" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Tap to select, drag & drop, or paste
          </span>
        </div>
      </button>
    </div>
  );
}
