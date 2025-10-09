/**
 * ImagePreview component
 * Shows thumbnail with remove button
 * Manages object URL lifecycle
 */

import { useEffect, useState } from 'react';
import { Icon } from './Icon';

interface ImagePreviewProps {
  file: File | null;
  dataURL?: string;
  onRemove: () => void;
  className?: string;
}

export function ImagePreview({ file, dataURL, onRemove, className = '' }: ImagePreviewProps) {
  const [objectURL, setObjectURL] = useState<string | null>(null);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setObjectURL(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setObjectURL(null);
    }
  }, [file]);

  const imageSource = objectURL || dataURL;

  if (!imageSource) {
    return null;
  }

  return (
    <div className={`relative w-full rounded-xl border border-gray-300 dark:border-gray-700 overflow-hidden ${className}`}>
      <img
        src={imageSource}
        alt="Preview"
        className="block w-full object-contain"
        style={{ imageOrientation: 'from-image' }}
      />
      <button
        onClick={onRemove}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-red-500/90 hover:bg-red-600/90 text-white grid place-items-center shadow-lg transition-colors"
        aria-label="Remove image"
      >
        <Icon name="mdi:close" className="w-6 h-6" />
      </button>
    </div>
  );
}
