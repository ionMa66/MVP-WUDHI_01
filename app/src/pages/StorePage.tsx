import { useParams, useNavigate } from 'react-router';
import { useStoreStore, useProductStore } from '@/store';
import { ArrowLeft } from 'lucide-react';
import ProductGrid from '@/features/products/components/ProductGrid';
import type { Store } from '@/types';

export function StorePage() {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();
  const { state: storesState } = useStoreStore();
  const { state: productsState } = useProductStore();

  // Find store from centralized state
  const store: Store | undefined =
    storesState.status === 'ready'
      ? storesState.data.find((s) => s.id === storeId)
      : undefined;

  // Get products filtered by this store
  const storeProducts =
    productsState.status === 'ready'
      ? productsState.data.filter((p) => p.sellerId === storeId)
      : [];

  // Render based on combined AsyncState
  const isLoading =
    storesState.status === 'loading' || productsState.status === 'loading';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center py-12">
          <div className="animate-spin">⏳ Cargando tienda...</div>
        </div>
      </div>
    );
  }

  if (storesState.status === 'error' || productsState.status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-red-600 mb-4">
              ❌{' '}
              {storesState.status === 'error'
                ? storesState.error
                : productsState.status === 'error'
                  ? productsState.error
                  : 'Error desconocido'}
            </p>
            <button
              onClick={() => navigate('/marketplace')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              ← Volver al Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-red-600 mb-4">❌ Tienda no encontrada</p>
            <button
              onClick={() => navigate('/marketplace')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              ← Volver al Marketplace
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/marketplace')}
          className="mb-6 text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al Marketplace
        </button>

        {/* Store Header */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{store.name}</h1>
          <p className="text-gray-600">{store.description}</p>
          <div className="mt-4 flex gap-4 text-sm text-gray-500">
            <span>📦 {storeProducts.length} productos</span>
          </div>
        </div>

        {/* Products Section */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Productos de {store.name}
            </h2>
          </div>
          <ProductGrid
            products={storeProducts}
            emptyMessage={`${store.name} aún no tiene productos`}
          />
        </section>
      </main>
    </div>
  );
}
