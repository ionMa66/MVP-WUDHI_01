import { useCallback } from 'react';
import { useProductStore } from '@/store/productStore';

export type ProductScope = 'global' | 'owner' | 'store';

export const useProducts = (scope: ProductScope = 'global') => {
  const store = useProductStore();

  const products =
    scope === 'global' ? store.globalProducts : scope === 'owner' ? store.ownerProducts : store.storeProducts;

  const loading =
    scope === 'global' ? store.globalLoading : scope === 'owner' ? store.ownerLoading : store.storeLoading;

  const fetchProducts = useCallback(async () => {
    await store.loadProducts();
  }, [store]);

  const createProduct = useCallback(
    async (productData: any) => {
      return await store.addProduct(productData);
    },
    [store]
  );

  const updateProductData = useCallback(
    async (id: string, updates: any) => {
      await store.updateProduct(id, updates);
    },
    [store]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      await store.removeProduct(id);
    },
    [store]
  );

  const searchProducts = useCallback(
    (query: string) => {
      store.setSearchQuery(query);
    },
    [store]
  );

  const filterByCategory = useCallback(
    (category: string | null) => {
      store.setSelectedCategory(category);
    },
    [store]
  );

  const getProduct =
    scope === 'global' ? store.getGlobalProduct : scope === 'owner' ? store.getOwnerProduct : store.getStoreProduct;

  return {
    products,
    loading,
    fetchProducts,
    createProduct,
    updateProductData,
    deleteProduct,
    getProduct,
    getFilteredProducts: store.getFilteredProducts,
    searchProducts,
    filterByCategory,
  };
};
