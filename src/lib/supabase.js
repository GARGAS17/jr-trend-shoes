import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);

/**
 * Elimina tildes/diacríticos y pasa a minúsculas para que todas las búsquedas
 * y agrupaciones ignoren tildes y mayúsculas.
 */
export function normalizeText(str = '') {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo convertir la imagen a base64'));
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.readAsDataURL(blob);
  });
}

function canvasToBlobAsync(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Comprime fotos (ej. enviadas por WhatsApp) usando Canvas a WebP
 * y devuelve { blob, base64, mimeType }.
 */
export function compressShoeImage(file, maxWidth = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo cargar la imagen seleccionada'));
    };

    img.onload = async () => {
      try {
        URL.revokeObjectURL(objectUrl);

        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > maxWidth || height > maxWidth) {
          const ratio = Math.min(maxWidth / width, maxWidth / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Contexto 2D no disponible');
        }

        ctx.fillStyle = '#F5F5F7';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let blob = await canvasToBlobAsync(canvas, 'image/webp', quality);
        if (!blob || blob.type !== 'image/webp') {
          blob = await canvasToBlobAsync(canvas, 'image/jpeg', quality);
        }
        if (!blob) {
          throw new Error('No se pudo generar el archivo comprimido');
        }

        const mimeType = blob.type || 'image/webp';
        const base64 = await blobToBase64(blob);
        resolve({ blob, base64, mimeType });
      } catch (err) {
        reject(err);
      }
    };

    img.src = objectUrl;
  });
}

/**
 * Sube el blob comprimido al bucket público `shoe-images` de Supabase Storage
 * y retorna la URL pública lista para guardar en variants[].imageUrl.
 */
export async function uploadShoeImage(blob, prefix = 'shoe') {
  const safePrefix =
    normalizeText(prefix)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'shoe';

  const ext = blob?.type === 'image/jpeg' ? 'jpg' : 'webp';
  const filePath = `${safePrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('shoe-images')
    .upload(filePath, blob, {
      contentType: blob?.type || 'image/webp',
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from('shoe-images').getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('No se pudo obtener la URL pública de la imagen');
  }
  return data.publicUrl;
}
