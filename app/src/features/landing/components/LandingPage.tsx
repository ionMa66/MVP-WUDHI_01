import { Navigate } from 'react-router';
import { useAuthStore } from '@/store';
import { useProductStore } from '@/store';
import HeroSection from './HeroSection';
import CategoryGrid from './CategoryGrid';
import ProductGrid from '@/features/products/components/ProductGrid';
import { useState } from 'react';

export default function LandingPage() {
  const { isAuthenticated, user, store } = useAuthStore();
  const { state } = useProductStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const normalize = (c?: string | null) => (c ? c.toString().trim().toLowerCase() : 'sin-categoria');

  // App gate already handles global loading and initialization.

  // Synchronous redirects based on auth state (no useEffect)
  if (isAuthenticated) {
    if (user?.role === 'seller') {
      return store?.id ? <Navigate to="/dashboard" replace /> : <Navigate to="/seller/store-setup" replace />;
    }
    return <Navigate to="/marketplace" replace />;
  }

  // Render purely from productStore.state using switch pattern
  switch (state.status) {
    case 'loading':
      return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6d28d9]"></div>
            </div>
            <p className="text-gray-700 font-medium">Inicializando catálogo...</p>
            <p className="text-sm text-gray-500 mt-1">Esto toma solo unos segundos</p>
          </div>
        </div>
      );

    case 'error':
      return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          <div className="text-center max-w-sm">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-red-100 p-4">
                <div className="text-3xl">⚠️</div>
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Hubo un problema
            </h2>
            <p className="text-gray-600 text-sm mb-6">
              {state.error || 'No pudimos cargar el catálogo. Por favor intenta de nuevo.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#6d28d9] text-white rounded-lg hover:bg-[#5b21b6] transition-colors font-medium text-sm"
            >
              🔄 Reintentar
            </button>
          </div>
        </div>
      );

    case 'empty':
      return (
        <div className="animate-fade-in">
          <HeroSection />

          <div className="py-12 sm:py-16 border-t border-gray-200 bg-white">
            <CategoryGrid />
          </div>

          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Productos destacados</h2>
                <p className="text-sm text-gray-500 mt-1">Sin productos aún — ¡pero pronto!</p>
              </div>
              <span className="text-sm font-semibold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                0
              </span>
            </div>

            <ProductGrid products={[]} emptyMessage="🚀 Sé el primero en publicar un producto en Wudhi" />
          </section>
        </div>
      );

    case 'ready': {
      const products = state.data || [];
      const filteredProducts = selectedCategory
        ? products.filter((p) => normalize(p.category) === normalize(selectedCategory))
        : products;
      return (
        <div className="animate-fade-in">
          <HeroSection />

          <div className="py-12 sm:py-16 border-t border-gray-200 bg-white">
            <CategoryGrid selectedCategory={selectedCategory} onCategoryClick={setSelectedCategory} />
          </div>

          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Productos destacados</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Explora nuestro catálogo de {products.length} {products.length === 1 ? 'producto' : 'productos'}
                </p>
              </div>
              <span className="text-sm font-semibold text-[#6d28d9] bg-violet-100 px-3 py-1 rounded-full">
                {products.length}
              </span>
            </div>

            <ProductGrid 
              products={filteredProducts} 
              emptyMessage="📦 No hay productos disponibles en este momento" 
            />
          </section>
        </div>
      );
    }

    default:
      return null;
  }
}
