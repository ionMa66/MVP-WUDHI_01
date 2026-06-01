import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';

export interface ProductResponse {
  data: any;
  error: any;
}

/**
 * PHASE 4: OWNERSHIP & DATA ISOLATION
 * 
 * Query Ownership Map:
 * 
 * ✅ GLOBAL QUERIES (Marketplace can use):
 *   - getProducts() → All products from all stores (global marketplace)
 *   - getProductsByStore(storeId) → All products for a specific store (public store page)
 * 
 * 🔒 PRIVATE QUERIES (Dashboard ONLY):
 *   - getProductsByOwner(ownerId) → Products from stores owned by user (private dashboard)
 * 
 * ⚠️  RULE: Dashboard MUST NEVER use getProducts()
 *     Dashboard MUST ALWAYS use getProductsByOwner(user.id)
 */

/**
 * Create a new product
 */
export async function createProduct(storeId: string, productData: any): Promise<ProductResponse> {
  try {
    if (!storeId) {
      console.error('storeId is required to create a product');
      return { data: null, error: new Error('storeId is required') };
    }

    // Log the payload for debugging (requested)
    console.log('CREATE PRODUCT PAYLOAD:', productData);

    try {
      const res = await supabase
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

      console.log('Supabase insert response:', res);

      const { data, error } = res as any;

      if (error) {
        console.error('Error creating product:', error);
        return { data: null, error };
      }

      return { data, error: null };
    } catch (e) {
      console.error('Supabase insert threw:', e);
      return { data: null, error: e };
    }
  } catch (err) {
    console.error('Create product error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get all products with store information (JOIN)
 * ✅ FIXED: Now includes store name
 */
export async function getProducts(): Promise<ProductResponse> {
  try {
    console.log('📦 [productService] ENTER getProducts — issuing supabase query');

    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        stores:store_id(id, name, owner_id, description)
      `)
      .order('created_at', { ascending: false });

    console.log('📦 [productService] EXIT getProducts — error=%o — rows=%d', error, data?.length ?? 0);

    if (error) {
      console.error('❌ [getProducts] Error fetching products:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('❌ [getProducts] Exception:', err);
    return { data: null, error: err };
  }
}

/**
 * Get products from a specific store
 * ✅ NEW: Filter by store_id
 */
export async function getProductsByStore(storeId: string): Promise<ProductResponse> {
  try {
    console.log('📦 [getProductsByStore] Fetching products for store:', storeId);
    
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        stores:store_id(id, name, owner_id, description)
      `)
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ [getProductsByStore] Error:', error);
      return { data: null, error };
    }

    console.log('✅ [getProductsByStore] Fetched', data?.length || 0, 'products for store', storeId);
    return { data, error: null };
  } catch (err) {
    console.error('❌ [getProductsByStore] Exception:', err);
    return { data: null, error: err };
  }
}

/**
 * Get a single product
 */
export async function getProduct(id: string): Promise<ProductResponse> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching product:', error);
      return { data: null, error };
    }

    return { data: data || null, error: null };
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
      .maybeSingle();

    if (error) {
      console.error('Error updating product:', error);
      return { data: null, error };
    }

    return { data: data || null, error: null };
  } catch (err) {
    console.error('Update product error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get products by owner (PRIVATE - dashboard only)
 * ✅ FIX: Use 2-query approach for proper filtering
 * 1. Get store IDs owned by the user
 * 2. Filter products by those store IDs
 * 
 * Note: Cannot use .eq('stores.owner_id', ownerId) directly in Supabase
 * because PostgREST doesn't filter on joined relationship fields correctly
 */
export async function getProductsByOwner(ownerId: string): Promise<ProductResponse> {
  try {
    // Step 1: Get all store IDs owned by this user
    const { data: stores, error: storesError } = await supabase
      .from('stores')
      .select('id')
      .eq('owner_id', ownerId);

    if (storesError) {
      return { data: null, error: storesError };
    }

    // Step 2: Get products only from those stores
    const storeIds = stores?.map((s: any) => s.id) || [];

    let query = supabase
      .from('products')
      .select(`
        *,
        stores:store_id(id, name, owner_id, description)
      `)
      .order('created_at', { ascending: false });

    // Only filter by store_id if owner has stores
    if (storeIds.length > 0) {
      query = query.in('store_id', storeIds);
    } else {
      // If no stores, return empty result explicitly
      return { data: [], error: null };
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(id: string): Promise<ProductResponse> {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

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



// Named export: Service object for convenience
export const productService = {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getProductsByStore,
  getProductsByOwner,
};