/**
 * Image handling utilities
 * - Normalize/resize with EXIF orientation
 * - toDataURL with HEIC fallback
 * - Downscale for LLM input (max 1600px)
 * - Keep originals for storage
 */

export interface ProcessedImage {
  original: string; // dataURL of original
  resized: string; // dataURL of downscaled version for LLM
  width: number;
  height: number;
  mime: string;
  name: string;
}

/**
 * Process an image file: create original dataURL and downscaled version
 */
export async function processImage(file: File): Promise<ProcessedImage> {
  const originalDataURL = await fileToDataURL(file);
  const { dataURL: resizedDataURL, width, height } = await resizeImage(file, 1600);

  return {
    original: originalDataURL,
    resized: resizedDataURL,
    width,
    height,
    mime: file.type || 'image/jpeg',
    name: file.name
  };
}

/**
 * Convert File to DataURL
 * Handles HEIC by keeping original if canvas fails
 */
export async function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Resize image to max dimension while preserving aspect ratio
 * Respects EXIF orientation
 */
export async function resizeImage(
  file: File,
  maxDimension: number
): Promise<{ dataURL: string; width: number; height: number }> {
  try {
    // Try createImageBitmap first (best for HEIC support)
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;

    // Calculate new dimensions
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const newWidth = Math.round(width * scale);
    const newHeight = Math.round(height * scale);

    // Draw to canvas
    const canvas = document.createElement('canvas');
    canvas.width = newWidth;
    canvas.height = newHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Cannot get canvas context');
    }

    ctx.drawImage(bitmap, 0, 0, newWidth, newHeight);
    bitmap.close();

    const dataURL = canvas.toDataURL('image/jpeg', 0.9);
    return { dataURL, width: newWidth, height: newHeight };
  } catch (error) {
    // Fallback to FileReader + Image
    console.warn('createImageBitmap failed, falling back to Image', error);
    return resizeWithImage(file, maxDimension);
  }
}

/**
 * Fallback resize using Image element
 */
async function resizeWithImage(
  file: File,
  maxDimension: number
): Promise<{ dataURL: string; width: number; height: number }> {
  const dataURL = await fileToDataURL(file);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;

      // Calculate new dimensions
      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const newWidth = Math.round(width * scale);
      const newHeight = Math.round(height * scale);

      // Draw to canvas
      const canvas = document.createElement('canvas');
      canvas.width = newWidth;
      canvas.height = newHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Cannot get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, newWidth, newHeight);
      const resizedDataURL = canvas.toDataURL('image/jpeg', 0.9);

      resolve({ dataURL: resizedDataURL, width: newWidth, height: newHeight });
    };
    img.onerror = () => {
      // If Image fails, return original dataURL
      console.warn('Image load failed, returning original');
      resolve({ dataURL, width: 0, height: 0 });
    };
    img.src = dataURL;
  });
}

/**
 * Handle paste event for images
 */
export function handlePaste(
  e: ClipboardEvent,
  onImage: (file: File) => void
): boolean {
  const items = e.clipboardData?.items;
  if (!items) return false;

  for (const item of Array.from(items)) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        onImage(file);
        return true;
      }
    }
  }

  return false;
}

/**
 * Revoke object URL to free memory
 */
export function revokeObjectURL(url: string) {
  if (url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}
