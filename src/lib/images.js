import { supabase } from './supabase';

// Images live in the public "media" bucket, inside a folder named after the
// owner's user id (see supabase/migrations/20261129120000_image_uploads.sql).
const BUCKET = 'media';

export const MAX_PROJECT_IMAGES = 6;
// Phone photos are often 5-12 MB. We accept up to 20 MB from the picker and
// shrink them on the device before uploading, so the upload itself is small.
const MAX_INPUT_BYTES = 20 * 1024 * 1024;
// Must match file_size_limit on the bucket.
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/heic,image/heif';

const PRESETS = {
  project: { maxSide: 1600, quality: 0.8, folder: 'projects' },
  avatar: { maxSide: 400, quality: 0.85, folder: 'avatar' },
  service: { maxSide: 1200, quality: 0.78, folder: 'services' },
};

/** Error with a user-facing (English, translatable) message. */
export class ImageError extends Error {}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, release: () => URL.revokeObjectURL(url) });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageError('This image format is not supported. Please choose a JPG or PNG photo.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new ImageError('Could not prepare this image. Please try another one.'))),
      'image/jpeg',
      quality,
    );
  });
}

/**
 * Resize a photo so its longest side is at most maxSide pixels and re-encode
 * it as JPEG. Browsers apply the EXIF rotation when drawing, so phone photos
 * keep the right orientation, and the re-encode drops the EXIF data (GPS
 * location included).
 */
export async function compressImage(file, { maxSide, quality }) {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    throw new ImageError('Please choose an image file (JPG, PNG or WebP).');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageError('This image is too large (20 MB max).');
  }

  const { img, release } = await loadImage(file);
  try {
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    // JPEG has no transparency: put transparent PNGs on white, not black.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let blob = await canvasToBlob(canvas, quality);
    // Very detailed images can still be big: lower the quality once.
    if (blob.size > MAX_UPLOAD_BYTES) blob = await canvasToBlob(canvas, 0.6);
    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new ImageError('Could not prepare this image. Please try another one.');
    }
    return blob;
  } finally {
    release();
  }
}

function randomName() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Compress and upload an image for the signed-in user.
 * kind: 'project' or 'avatar'. Returns the public URL.
 */
export async function uploadImage(file, kind, userId) {
  const preset = PRESETS[kind];
  if (!preset) throw new Error(`Unknown image kind: ${kind}`);
  if (!userId) throw new Error('Not signed in');

  const blob = await compressImage(file, preset);
  const path = `${userId}/${preset.folder}/${randomName()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: 'image/jpeg',
    // File names are never reused, so browsers can keep them for a year.
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    console.error(error);
    throw new ImageError('Upload failed. Check your connection and try again.');
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** The storage path of one of our public media URLs, or null. */
export function mediaPathFromUrl(url) {
  if (typeof url !== 'string') return null;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

/**
 * Delete uploaded images by URL. Best effort: a failure only leaves an unused
 * file behind, so it is logged and never shown to the user.
 */
export async function deleteImages(urls) {
  const paths = (urls || []).map(mediaPathFromUrl).filter(Boolean);
  if (!paths.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) console.warn('Could not delete images', error);
}
