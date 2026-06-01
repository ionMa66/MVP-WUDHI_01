import { useCallback } from 'react';

export const useStorage = () => {
  const uploadProductImage = useCallback(async (_file: File, _productId: string) => {
    // TODO: Implement image upload
    return null;
  }, []);

  const deleteProductImage = useCallback(async (_filePath: string) => {
    // TODO: Implement image deletion
    return null;
  }, []);

  const getProductImageUrl = useCallback((_filePath: string) => {
    // TODO: Implement image URL retrieval
    return null;
  }, []);

  return {
    uploadProductImage,
    deleteProductImage,
    getProductImageUrl,
  };
};
