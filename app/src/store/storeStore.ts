import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Store, StoreContract } from '@/domain/schemas';
import { normalizeStores } from '@/domain/validators';

type StoreStoreState = StoreContract<Store[]>;

export const useStoreStore = create<StoreStoreState>((set) => ({
  state: { status: 'loading' },

  init: async () => {
    try {
      set({ state: { status: 'loading' } });

      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        set({ state: { status: 'error', error: error.message } });
        return;
      }

      if (!data || data.length === 0) {
        set({ state: { status: 'empty' } });
        return;
      }

      const normalizedStores = normalizeStores(data);
      set({ state: { status: 'ready', data: normalizedStores } });
    } catch (err: any) {
      set({
        state: {
          status: 'error',
          error: err?.message ?? 'Unknown error',
        },
      });
    }
  },
}));
