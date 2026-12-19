import { API_BASE_URL } from '../data/storage';

/**
 * Compresses and converts a local image File to a base64 Data URL
 * suitable for safe localStorage persistence or server upload.
 */
export interface ProcessedImageResult {
  dataUrl: string;
  originalSizeKB: number;
  finalSizeKB: number;
  width: number;
  height: number;
}

export type ImageUploadCategory = 'profile' | 'projects';

export interface UploadedImageResult {
  url: string;
  path: string | null;
  savedToDisk: boolean;
  originalSizeKB: number;
  finalSizeKB: number;
  width: number;
  height: number;
}

export function processImageFile(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<ProcessedImageResult> {
  const { maxWidth = 1000, maxHeight = 1000, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, or GIF).'));
      return;
    }

    const originalSizeKB = Math.round(file.size / 1024);
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Image file is larger than 10 MB. Please choose a smaller image.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image processing.'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Prefer WebP when supported for compact storage
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        const finalSizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({
          dataUrl,
          originalSizeKB,
          finalSizeKB,
          width,
          height,
        });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToFolder(
  file: File,
  options: {
    category: ImageUploadCategory;
    name?: string;
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
  }
): Promise<UploadedImageResult> {
  const { category, name, maxWidth, maxHeight, quality } = options;
  const processed = await processImageFile(file, { maxWidth, maxHeight, quality });

  try {
    const res = await fetch(`${API_BASE_URL}/api/upload-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category,
        dataUrl: processed.dataUrl,
        name: name || file.name,
      }),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { detail?: string };
      throw new Error(errBody.detail || `Image upload failed with status ${res.status}`);
    }

    const json = (await res.json()) as { url: string; path?: string };
    return {
      url: json.url,
      path: json.path ?? null,
      savedToDisk: true,
      originalSizeKB: processed.originalSizeKB,
      finalSizeKB: processed.finalSizeKB,
      width: processed.width,
      height: processed.height,
    };
  } catch (err) {
    // If the API server is unreachable (offline mode), fall back to Data URL
    if (err instanceof TypeError) {
      return {
        url: processed.dataUrl,
        path: null,
        savedToDisk: false,
        originalSizeKB: processed.originalSizeKB,
        finalSizeKB: processed.finalSizeKB,
        width: processed.width,
        height: processed.height,
      };
    }
    throw err;
  }
}

export function processResumeFile(file: File): Promise<{ dataUrl: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowed.includes(file.type) && !file.name.toLowerCase().endsWith('.pdf')) {
      reject(new Error('Please upload a PDF or Word document.'));
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      reject(
        new Error(
          'Resume file exceeds 2.5 MB localStorage limit. Host it on Google Drive or GitHub and paste the URL instead.'
        )
      );
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read resume file.'));
    reader.onload = () => {
      resolve({
        dataUrl: reader.result as string,
        fileName: file.name,
      });
    };
    reader.readAsDataURL(file);
  });
}

export function getStorageUsageKB(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    return Math.round((raw.length * 2) / 1024);
  } catch {
    return 0;
  }
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
