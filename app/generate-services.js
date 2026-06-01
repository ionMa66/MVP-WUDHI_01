const fs = require('fs');
const path = require('path');

const authService = `import { supabase } from '@/lib/supabase';

export interface AuthResponse {
  user: any;
  profile?: any;
  error: Error | null;
}

export interface SignUpData {
  email: string;
  password: string;
  username: string;
  role: 'customer' | 'seller' | 'admin';
}

/**
 * Create new user account and profile
 */
export async function signUp(
  email: string,
  password: string,
  username: string,
  role: 'customer' | 'seller' | 'admin'
): Promise<AuthResponse> {
  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          role,
        },
      },
    });

    if (authError) {
      return { user: null, error: authError };
    }

    if (!authData.user) {
      return { user: null, error: new Error('User creation returned no user') };
    }

    // Create profile record
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          username,
          email,
          role,
          avatar_url: null,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (profileError) {
      console.error('Error creating profile:', profileError);
      return { user: authData.user, profile: null, error: profileError };
    }

    return {
      user: authData.user,
      profile: profileData,
      error: null,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Sign up failed');
    console.error('Sign up error:', error);
    return { user: null, error };
  }
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return { user: null, error: authError };
    }

    if (!authData.user) {
      return { user: null, error: new Error('Sign in returned no user') };
    }

    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
    }

    return {
      user: authData.user,
      profile: profile || null,
      error: null,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Sign in failed');
    console.error('Sign in error:', error);
    return { user: null, error };
  }
}

/**
 * Sign out current user
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { error };
    }
    return { error: null };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Sign out failed');
    console.error('Sign out error:', error);
    return { error };
  }
}

/**
 * Get current user session and profile
 */
export async function getCurrentUser(): Promise<AuthResponse> {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      return { user: null, error: sessionError };
    }

    if (!sessionData.session?.user) {
      return { user: null, error: null };
    }

    // Fetch profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sessionData.session.user.id)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
    }

    return {
      user: sessionData.session.user,
      profile: profile || null,
      error: null,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Failed to get current user');
    console.error('Get current user error:', error);
    return { user: null, error };
  }
}

/**
 * Subscribe to auth state changes
 * Calls callback whenever auth state changes
 */
export function onAuthStateChange(callback: (user: any | null, profile: any | null) => void) {
  const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      // Fetch profile when user changes
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      callback(session.user, profile || null);
    } else {
      callback(null, null);
    }
  });

  // Return unsubscribe function
  return data?.subscription?.unsubscribe || (() => {});
}
`;

const productService = `import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';

export interface ProductResponse {
  data: any;
  error: any;
}

/**
 * Create a new product
 */
export async function createProduct(storeId: string, productData: any): Promise<ProductResponse> {
  try {
    if (!storeId) {
      console.error('storeId is required to create a product');
      return { data: null, error: new Error('storeId is required') };
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          store_id: storeId,
          title: productData.name,
          description: productData.description,
          price: productData.price,
          category: productData.category,
          stock: productData.stock || 0,
          image_url: productData.image,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating product:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Create product error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get all products
 */
export async function getProducts(): Promise<ProductResponse> {
  try {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Get products error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get a single product
 */
export async function getProduct(id: string): Promise<ProductResponse> {
  try {
    const { data, error } = await supabase.from('products').select('*').eq('id', id).single();

    if (error) {
      console.error('Error fetching product:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Get product error:', err);
    return { data: null, error: err };
  }
}

/**
 * Update a product
 */
export async function updateProduct(id: string, updates: Partial<Product>): Promise<ProductResponse> {
  try {
    const { data, error } = await supabase
      .from('products')
      .update({
        title: updates.name,
        description: updates.description,
        price: updates.price,
        category: updates.category,
        stock: updates.stock,
        image_url: updates.image,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating product:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Update product error:', err);
    return { data: null, error: err };
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(id: string): Promise<ProductResponse> {
  try {
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      console.error('Error deleting product:', error);
      return { data: null, error };
    }

    return { data: null, error: null };
  } catch (err) {
    console.error('Delete product error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get products by store
 */
export async function getProductsByStore(storeId: string): Promise<ProductResponse> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching store products:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Get store products error:', err);
    return { data: null, error: err };
  }
}
`;

const sellerService = `import { supabase } from '@/lib/supabase';

export interface StoreResponse {
  data: any;
  error: any;
}

/**
 * Create a store for a user
 */
export async function createStore(userId: string, storeData: any): Promise<StoreResponse> {
  try {
    if (!userId) {
      console.error('userId is required to create a store');
      return { data: null, error: new Error('userId is required') };
    }

    const { data, error } = await supabase
      .from('stores')
      .insert([
        {
          owner_id: userId,
          name: storeData.name,
          description: storeData.description,
          category: storeData.category,
          logo_url: storeData.logoUrl,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating store:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Create store error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get user's store
 */
export async function getStore(userId: string): Promise<StoreResponse> {
  try {
    if (!userId) {
      console.error('userId is required to fetch a store');
      return { data: null, error: new Error('userId is required') };
    }

    const { data, error } = await supabase.from('stores').select('*').eq('owner_id', userId).single();

    if (error) {
      console.error('Error fetching store:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Get store error:', err);
    return { data: null, error: err };
  }
}

/**
 * Update store info
 */
export async function updateStore(storeId: string, updates: any): Promise<StoreResponse> {
  try {
    const { data, error } = await supabase
      .from('stores')
      .update({
        name: updates.name,
        description: updates.description,
        category: updates.category,
        logo_url: updates.logoUrl,
      })
      .eq('id', storeId)
      .select()
      .single();

    if (error) {
      console.error('Error updating store:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Update store error:', err);
    return { data: null, error: err };
  }
}
`;

const storageService = `import { supabase } from '@/lib/supabase';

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

    const { data, error } = await supabase.storage.from('products').upload(path, file, {
      cacheControl: '3600',
      upsert: true,
    });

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

    const { error } = await supabase.storage.from('products').remove([path]);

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
    const { data } = supabase.storage.from('products').getPublicUrl(path);
    return data?.publicUrl || null;
  } catch (err) {
    console.error('Get image URL error:', err);
    return null;
  }
}
`;

// Write all files
const basePath = path.join(__dirname, '..', 'src', 'services');
fs.writeFileSync(path.join(basePath, 'auth.service.ts'), authService, 'utf8');
fs.writeFileSync(path.join(basePath, 'product.service.ts'), productService, 'utf8');
fs.writeFileSync(path.join(basePath, 'seller.service.ts'), sellerService, 'utf8');
fs.writeFileSync(path.join(basePath, 'storage.service.ts'), storageService, 'utf8');

console.log('✓ All services created successfully');
