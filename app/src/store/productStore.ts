import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/domain/schemas';
import type { AsyncState } from './types';
import { normalizeProducts } from '@/domain/validators';
import { productService } from '@/lib/productService';

interface ProductStore {
  state: AsyncState<Product[]>;
  globalProducts: Product[];
  ownerProducts: Product[];
  storeProducts: Product[];
  globalLoading: boolean;
  ownerLoading: boolean;
  storeLoading: boolean;
  searchQuery: string;
  selectedCategory: string | null;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Product | null>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  getGlobalProduct: (id: string) => Product | undefined;
  getOwnerProduct: (id: string) => Product | undefined;
  getStoreProduct: (id: string) => Product | undefined;
  getFilteredProducts: (scope?: 'global' | 'owner' | 'store') => Product[];
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  clearSearch: () => void;
  init: () => Promise<void>;
  loadProducts: () => Promise<void>;
  loadProductsByOwner: (ownerId: string) => Promise<void>;
  loadProductsByStore: (storeId: string) => Promise<void>;
}

export const useProductStore = create<ProductStore>()(
  persist(
    (set, get) => ({
      // New AsyncState to represent global products lifecycle
      state: { status: 'loading' },
      globalProducts: [],
      ownerProducts: [],
      storeProducts: [],
      globalLoading: false,
      ownerLoading: false,
      storeLoading: false,
      searchQuery: '',
      selectedCategory: null,

      loadProducts: async () => {
        console.log('🔁 [productStore] ENTER loadProducts — before set globalLoading, globalProducts.length=', get().globalProducts.length);
        // Signal async state loading
        set({ state: { status: 'loading' }, globalLoading: true });
        console.log('🔁 [productStore] loadProducts start — globalLoading set true — globalProducts.length=', get().globalProducts.length);
        try {
          console.log('🔁 [productStore] Calling productService.getProducts()...');
          const result = await productService.getProducts();
          console.log('🔁 [productStore] getProducts RESPONSE — error=%o — rows=%d', result.error, result.data?.length ?? 0);
          if (!result.error && result.data) {
            const normalized = normalizeProducts(result.data);
            // Update AsyncState and legacy arrays for compatibility
            set({
              state: normalized.length === 0 ? { status: 'empty' } : { status: 'ready', data: normalized },
              globalProducts: normalized,
            });
            console.log('✅ [loadProducts] Normalized', normalized.length, 'products');
          }
        } finally {
          console.log('🔁 [productStore] EXIT loadProducts — setting globalLoading false — final globalProducts.length=', get().globalProducts.length);
          set({ globalLoading: false });
        }
      },

      loadProductsByOwner: async (ownerId: string) => {
        set({ ownerLoading: true });
        try {
          console.log('🔒 [loadProductsByOwner] Loading products for owner:', ownerId);
          const result = await productService.getProductsByOwner(ownerId);
          if (!result.error && result.data) {
            const normalized = normalizeProducts(result.data);
            set({ ownerProducts: normalized });
            console.log('✅ [loadProductsByOwner] Loaded', normalized.length, 'products for owner');
          }
        } finally {
          set({ ownerLoading: false });
        }
      },

      loadProductsByStore: async (storeId: string) => {
        set({ storeLoading: true });
        try {
          console.log('🏪 [loadProductsByStore] Loading products for store:', storeId);
          const result = await productService.getProductsByStore(storeId);
          if (!result.error && result.data) {
            const normalized = normalizeProducts(result.data);
            set({ storeProducts: normalized });
            console.log('✅ [loadProductsByStore] Loaded', normalized.length, 'products for store');
          }
        } finally {
          set({ storeLoading: false });
        }
      },

      addProduct: async (productData: any) => {
        try {
          // FIX5: Extract storeId from productData (note: frontend uses sellerId)
          const storeId = productData.sellerId;
          if (!storeId) {
            console.error('❌ [productStore.addProduct] storeId is required to create a product');
            throw new Error('ID de tienda no encontrado');
          }

          console.log('🔄 [productStore.addProduct] Calling productService.createProduct...', { storeId, productName: productData.name });
          const result = await productService.createProduct(storeId, productData);
          
          if (result.error) {
            console.error('❌ [productStore.addProduct] Service returned error:', result.error);
            throw new Error(result.error.message || 'Error del servicio al crear producto');
          }

          if (!result.data) {
            console.error('❌ [productStore.addProduct] Service returned no data');
            throw new Error('No se recibieron datos del servidor');
          }

          const newProduct: Product = {
            ...productData,
            id: result.data.id,
            createdAt: result.data.created_at,
            updatedAt: result.data.created_at,
          };

          set((state) => {
            const updates: any = {
              globalProducts: [newProduct, ...state.globalProducts],
              ownerProducts: [newProduct, ...state.ownerProducts],
              storeProducts: [newProduct, ...state.storeProducts],
            };

            if (state.state.status === 'empty') {
              updates.state = { status: 'ready', data: [newProduct] };
            } else if (state.state.status === 'ready') {
              updates.state = { status: 'ready', data: [newProduct, ...state.state.data] };
            }

            return updates;
          });

          console.log('✅ [productStore.addProduct] Product created successfully:', newProduct.id);
          return newProduct;

        } catch (error) {
          console.error('❌ [productStore.addProduct] Error adding product:', error);
          throw error; // Propagar error para que ProductModal lo maneje
        }
      },

      updateProduct: async (id, updates) => {
        try {
          await productService.updateProduct(id, updates);
          set((state) => {
            const updatedProduct = (p: Product) =>
              p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p;
            return {
              globalProducts: state.globalProducts.map(updatedProduct),
              ownerProducts: state.ownerProducts.map(updatedProduct),
              storeProducts: state.storeProducts.map(updatedProduct),
            };
          });
        } catch (err) {
          console.error('Error updating product:', err);
        }
      },

      removeProduct: async (id) => {
        try {
          await productService.deleteProduct(id);
          set((state) => {
            const filterById = (p: Product) => p.id !== id;
            return {
              globalProducts: state.globalProducts.filter(filterById),
              ownerProducts: state.ownerProducts.filter(filterById),
              storeProducts: state.storeProducts.filter(filterById),
            };
          });
        } catch (err) {
          console.error('Error deleting product:', err);
        }
      },

      getGlobalProduct: (id) => {
        return get().globalProducts.find((p) => p.id === id);
      },

      getOwnerProduct: (id) => {
        return get().ownerProducts.find((p) => p.id === id);
      },

      getStoreProduct: (id) => {
        return get().storeProducts.find((p) => p.id === id);
      },

      getFilteredProducts: (scope) => {
        const { globalProducts, ownerProducts, storeProducts, searchQuery, selectedCategory } = get();

        const source =
          scope === 'global'
            ? globalProducts
            : scope === 'owner'
            ? ownerProducts
            : storeProducts;

        return source.filter((p) => {
          const matchesSearch =
            !searchQuery ||
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.sellerName.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory = !selectedCategory || p.category === selectedCategory;
          return matchesSearch && matchesCategory;
        });
      },

      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      init: async () => {
        await get().loadProducts();
      },

      clearSearch: () => set({ searchQuery: '', selectedCategory: null }),
    }),
    {
      name: 'wudhi-products',
      partialize: (state) => ({
        // Only persist UI state, NOT products themselves (they come from Supabase)
        searchQuery: state.searchQuery,
        selectedCategory: state.selectedCategory,
      }),
    }
  )
);
