const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB raw limit before compression
const MAX_DIMENSION = 1280;

export interface SanitizedImageResult {
  dataUrl: string;
  originalName: string;
  width: number;
  height: number;
  exifStripped: boolean;
}

/**
 * Validates image file type/size and re-encodes through an HTML5 Canvas
 * to resize oversized photos and strip EXIF metadata (GPS/device tags).
 */
export async function sanitizeAndCompressImage(file: File): Promise<SanitizedImageResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image file.');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Image exceeds the 8 MB upload limit.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    element.src = rawDataUrl;
  });

  let targetWidth = img.naturalWidth || 800;
  let targetHeight = img.naturalHeight || 600;

  if (targetWidth > MAX_DIMENSION || targetHeight > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / targetWidth, MAX_DIMENSION / targetHeight);
    targetWidth = Math.round(targetWidth * ratio);
    targetHeight = Math.round(targetHeight * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image sanitization.');
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  // Re-encoding via canvas drops all embedded EXIF headers
  const compressedUrl = canvas.toDataURL('image/jpeg', 0.82);

  return {
    dataUrl: compressedUrl,
    originalName: file.name,
    width: targetWidth,
    height: targetHeight,
    exifStripped: true,
  };
}
