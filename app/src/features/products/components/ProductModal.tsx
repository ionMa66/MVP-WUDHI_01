import { useState, useMemo } from 'react';
import { X } from 'lucide-react';
import { useUIStore, useProductStore, useAuthStore, useOnboardingStore, useActivityStore } from '@/store';
import type { ProductFormData } from '@/lib/validations/schemas';
import ProductForm from './ProductForm';

export default function ProductModal() {
  const { isProductModalOpen, editingProductId, closeProductModal } = useUIStore();
  const { addProduct, updateProduct, getOwnerProduct } = useProductStore();
  const { user, store } = useAuthStore();
  const { sellerName } = useOnboardingStore();
  const { addActivity } = useActivityStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const editingProduct = useMemo(() => {
    if (!editingProductId) return null;
    return getOwnerProduct(editingProductId);
  }, [editingProductId, getOwnerProduct]);

  const isEditing = !!editingProduct;

  const defaultValues = useMemo(() => {
    if (!editingProduct) return undefined;
    return {
      name: editingProduct.name,
      description: editingProduct.description,
      price: editingProduct.price,
      category: editingProduct.category,
      stock: editingProduct.stock,
      image: editingProduct.image || '',
    };
  }, [editingProduct]);

  const handleSubmit = async (data: ProductFormData) => {
    setModalError(null);
    console.log('📝 [ProductModal] Submitting product...', { storeId: store?.id, productName: data.name });
    
    // CRITICAL: Validate store exists BEFORE attempting to create
    if (!store?.id) {
      const storeError = 'No tienes una tienda creada aún. Por favor, crea tu tienda antes de añadir productos.';
      console.error('🚨 [ProductModal] NO STORE FOUND - cannot create product');
      setModalError(storeError);
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate small delay for UX
      await new Promise((resolve) => setTimeout(resolve, 300));

      const storeName = sellerName || user?.storeName || 'Mi Tienda';

      if (isEditing && editingProduct) {
        console.log('✏️ [ProductModal] Updating product...', editingProduct.id);
        await updateProduct(editingProduct.id, {
          ...data,
          updatedAt: new Date().toISOString(),
        });
        addActivity({
          type: 'product_updated',
          description: `Producto "${data.name}" actualizado`,
          productId: editingProduct.id,
          productName: data.name,
        });
        console.log('✅ [ProductModal] Product updated successfully');
      } else {
        console.log('📦 [ProductModal] Creating new product with store_id:', store.id);
        
        const newProduct = await addProduct({
          ...data,
          sellerId: store.id,
          sellerName: storeName,
        });
        
        if (!newProduct) {
          throw new Error('Falla en la creación del producto. Por favor intenta de nuevo.');
        }

        console.log('✅ [ProductModal] Product created successfully', newProduct.id);
        addActivity({
          type: 'product_created',
          description: `Producto "${data.name}" creado`,
          productId: newProduct.id,
          productName: data.name,
        });
      }

      // Success: close modal
      console.log('✅ [ProductModal] Operation successful, closing modal...');
      closeProductModal();

    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo procesar el producto';
      console.error('❌ [ProductModal] Error in handleSubmit:', message);
      setModalError(message);
    } finally {
      // CRITICAL: Always reset loading state
      setIsSubmitting(false);
      console.log('🔚 [ProductModal] Loading state reset, setIsSubmitting(false)');
    }
  };

  if (!isProductModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-modal-backdrop"
        onClick={closeProductModal}
      />

      {/* Content */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-modal-content">
        {/* Header */}
        <div className="flex items-start justify-between px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {isEditing ? '✏️ Editar Producto' : '📝 Crear Producto'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {isEditing ? 'Actualiza los detalles de tu producto' : 'Añade un nuevo producto a tu tienda'}
            </p>
          </div>
          <button
            onClick={closeProductModal}
            className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="px-8 py-6">
          {modalError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <strong className="font-semibold">Error al subir imagen o crear producto:</strong>
              <div>{modalError}</div>
              <div className="mt-1 text-xs text-red-600">Comprueba que el bucket <code className="font-mono">products</code> existe y tiene acceso público.</div>
            </div>
          )}
          <ProductForm
            onSubmit={handleSubmit}
            defaultValues={defaultValues}
            isSubmitting={isSubmitting}
            onUploadError={setModalError}
          />
        </div>
      </div>
    </div>
  );
}
