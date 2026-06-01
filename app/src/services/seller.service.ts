import { supabase } from '@/lib/supabase';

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
 * Get user's store (alias for getStore)
 */
export async function getUserStore(userId: string): Promise<StoreResponse> {
  return getStore(userId);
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

    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .eq('owner_id', userId)
      .maybeSingle(); // Changed from .single() to .maybeSingle() to handle 0 or 1 rows

    if (error) {
      console.error('Error fetching store:', error);
      return { data: null, error };
    }

    // data will be null if no store exists, which is OK (not an error)
    return { data: data || null, error: null };
  } catch (err) {
    console.error('Get store error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get store by ID
 */
export async function getStoreById(id: string): Promise<StoreResponse> {
  try {
    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching store:', error);
      return { data: null, error };
    }

    return { data: data || null, error: null };
  } catch (err) {
    console.error('Get store by id error:', err);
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
      .maybeSingle();

    if (error) {
      console.error('Error updating store:', error);
      return { data: null, error };
    }

    return { data: data || null, error: null };
  } catch (err) {
    console.error('Update store error:', err);
    return { data: null, error: err };
  }
}

/**
 * Delete a store
 */
export async function deleteStore(id: string): Promise<StoreResponse> {
  try {
    const { error } = await supabase
      .from('stores')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting store:', error);
      return { data: null, error };
    }

    return { data: null, error: null };
  } catch (err) {
    console.error('Delete store error:', err);
    return { data: null, error: err };
  }
}

/**
 * Get all stores
 */
export async function getAllStores(): Promise<StoreResponse> {
  try {
    console.log('🏬 [storeService] ENTER getAllStores — issuing supabase query');
    const queryStart = Date.now();
    const queryStartIso = new Date(queryStart).toISOString();

    const { data, error } = await supabase
      .from('stores')
      .select('*')
      .order('created_at', { ascending: false });

    const queryEnd = Date.now();
    const queryEndIso = new Date(queryEnd).toISOString();
    const queryDuration = queryEnd - queryStart;
    console.log(
      '🏬 [storeService] getAllStores query complete — start=%s end=%s durationMs=%d',
      queryStartIso,
      queryEndIso,
      queryDuration,
    );
    console.log('🏬 [storeService] EXIT getAllStores — error=%o — rows=%d', error, data?.length ?? 0);

    if (error) {
      console.error('Error fetching stores:', error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error('Get all stores error:', err);
    return { data: null, error: err };
  }
}

// Named export: Service object for convenience
export const storeService = {
  createStore,
  getUserStore,
  getStore,
  getStoreById,
  updateStore,
  deleteStore,
  getAllStores,
};