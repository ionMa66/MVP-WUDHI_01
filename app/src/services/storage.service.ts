import { supabase } from '@/lib/supabase';

export interface StorageResponse {
  data?: { path: string };
  error?: any;
}

/**
 * Upload product image to storage
 */
export async function uploadProductImage(file: File, path: string): Promise<StorageResponse> {
  try {
    if (!file) {
      return { error: new Error('File is required') };
    }

    console.log('UPLOAD FILE:', file);
    console.log('UPLOAD PATH:', path);

    const result = await supabase
      .storage
      .from('Products')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true,
      });

    console.log('UPLOAD RESULT:', result);

    const { data, error } = result;
    if (error) {
      console.error('Error uploading image:', error);
      return { error };
    }

    return { data, error: undefined };
  } catch (err) {
    console.error('Upload image error:', err);
    return { error: err };
  }
}

/**
 * Delete product image from storage
 */
export async function deleteProductImage(path: string): Promise<StorageResponse> {
  try {
    if (!path) {
      return { error: new Error('Path is required') };
    }

    const { error } = await supabase
      .storage
      .from('Products')
      .remove([path]);

    if (error) {
      console.error('Error deleting image:', error);
      return { error };
    }

    return { error: undefined };
  } catch (err) {
    console.error('Delete image error:', err);
    return { error: err };
  }
}

/**
 * Get signed URL for product image
 */
export async function getProductImageUrl(path: string): Promise<string | null> {
  try {
    const { data } = supabase.storage.from('Products').getPublicUrl(path);
    return data?.publicUrl || null;
  } catch (err) {
    console.error('Get image URL error:', err);
    return null;
  }
}

// Named export: Service object for convenience
export const storageService = {
  uploadProductImage,
  deleteProductImage,
  getProductImageUrl,
};