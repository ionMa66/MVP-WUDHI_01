import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useProductStore } from '@/store';
import { Search, Store, AlertTriangle, Filter, X } from 'lucide-react';
import type { Product } from '@/types';

export function MarketplacePage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => !!state.user);
  const { state } = useProductStore();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 999999,
    sort: 'none' as 'asc' | 'desc' | 'none'
  });

  // Debounce search input to reduce renders and improve UX
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(handler);
  }, [search]);

  // Helper: group products by sellerId into stores-like structure
  const groupByStore = (products: Product[]) => {
    const map = new Map<string, { sellerId: string; sellerName: string; products: Product[] }>();
    for (const p of products) {
      const key = p.sellerId || 'unknown';
      const entry = map.get(key);
      if (entry) {
        entry.products.push(p);
      } else {
        map.set(key, { sellerId: key, sellerName: p.sellerName || 'Tienda', products: [p] });
      }
    }
    return Array.from(map.values());
  };

  // Helper: get unique categories from products
  const getCategories = (products: Product[]) => {
    const normalize = (c?: string | null) => (c ? c.toString().trim().toLowerCase() : '');
    const cats = new Set(products.map((p) => normalize(p.category)).filter(Boolean));
    return Array.from(cats).sort();
  };

  // Render based on AsyncState
  switch (state.status) {
    case 'loading':
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6d28d9]"></div>
            </div>
            <p className="text-gray-700 font-medium">Cargando marketplace...</p>
            <p className="text-sm text-gray-500 mt-1">Trayendo los mejores productos</p>
          </div>
        </div>
      );

    case 'error':
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
          <div className="text-center max-w-sm">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-red-100 p-4">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Hubo un problema</h2>
            <p className="text-gray-600 text-sm mb-6">
              {state.error || 'No pudimos cargar el marketplace. Por favor intenta de nuevo.'}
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
        <div className="min-h-screen bg-gray-50">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-3">🛍️ Wudhi Marketplace</h1>
              <p className="text-lg text-gray-600">Aún no hay productos publicados, pero pronto habrá.</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <div className="mb-4 flex justify-center">
                <div className="rounded-full bg-gray-100 p-4">
                  <Store className="h-8 w-8 text-gray-400" />
                </div>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Marketplace vacío</h2>
              <p className="text-gray-600 mb-6 max-w-sm mx-auto">
                Sé el primero en crear una tienda y publicar productos en Wudhi.
              </p>
              {isAuthenticated ? (
                <button
                  onClick={() => navigate('/seller/store-setup')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#6d28d9] text-white rounded-lg hover:bg-[#5b21b6] transition-colors font-semibold"
                >
                  ✨ Crear tu tienda
                </button>
              ) : (
                <button
                  onClick={() => navigate('/signup')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#6d28d9] text-white rounded-lg hover:bg-[#5b21b6] transition-colors font-semibold"
                >
                  Empieza como vendedor
                </button>
              )}
            </div>
          </main>
        </div>
      );

    case 'ready': {
      const products = state.data ?? [];
      const categories = getCategories(products);

      // 🔍 FILTER BY SEARCH (in memory) — use debouncedSearch for performance
      const filteredBySearch = products.filter((p) =>
        p.name.toLowerCase().includes(debouncedSearch.toLowerCase())
      );

      // 🏷️ FILTER BY CATEGORY (in memory)
      const filteredByCategory =
        selectedCategory === 'all'
          ? filteredBySearch
          : filteredBySearch.filter((p) => p.category === selectedCategory);

      // 💰 FILTER BY PRICE RANGE (in memory)
      const filteredByPrice = filteredByCategory.filter(
        (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice
      );

      // ↕️ SORT (in memory)
      let filtered = [...filteredByPrice];
      if (filters.sort === 'asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (filters.sort === 'desc') {
        filtered.sort((a, b) => b.price - a.price);
      }
      const stores = groupByStore(filtered);

      return (
        <div className="min-h-screen bg-gray-50">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            {/* Header */}
            <div className="mb-10">
              <h1 className="text-4xl font-bold text-gray-900 mb-3">🛍️ Wudhi Marketplace</h1>
              <p className="text-lg text-gray-600">
                {filtered.length > 0
                  ? `${filtered.length} ${filtered.length === 1 ? 'producto' : 'productos'} de ${stores.length} ${stores.length === 1 ? 'tienda' : 'tiendas'}`
                  : 'No hay resultados que coincidan con tu búsqueda'}
              </p>
            </div>

            {/* Search Bar */}
            <div className="mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100 transition-all"
                />
              </div>
              <div className="mt-2 flex items-center justify-between">
                {search ? (
                  <p className="text-xs text-gray-500">
                    Buscando: <span className="font-medium">"{search}"</span>
                  </p>
                ) : (
                  <div />
                )}

                <p className="text-xs text-gray-500">
                  <span className="font-medium">{filtered.length}</span> productos encontrados
                </p>
              </div>
            </div>

            {/* Categories Filter */}
            {categories.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700">Filtrar por categoría</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-4 py-2 rounded-full font-medium text-sm transition-all ${
                      selectedCategory === 'all'
                        ? 'bg-[#6d28d9] text-white shadow-lg'
                        : 'bg-white border border-gray-300 text-gray-700 hover:border-[#6d28d9] hover:text-[#6d28d9]'
                    }`}
                  >
                    Todos
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full font-medium text-sm transition-all ${
                        selectedCategory === cat
                          ? 'bg-[#6d28d9] text-white shadow-lg'
                          : 'bg-white border border-gray-300 text-gray-700 hover:border-[#6d28d9] hover:text-[#6d28d9]'
                      }`}
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price and Sort Filters */}
            <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Min Price */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Precio mínimo
                </label>
                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, minPrice: Math.max(0, Number(e.target.value)) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Max Price */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Precio máximo
                </label>
                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, maxPrice: Math.max(0, Number(e.target.value)) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ordenar por
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters({ ...filters, sort: e.target.value as 'asc' | 'desc' | 'none' })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6d28d9] focus:ring-2 focus:ring-violet-100"
                >
                  <option value="none">Sin orden</option>
                  <option value="asc">Precio menor</option>
                  <option value="desc">Precio mayor</option>
                </select>
              </div>
            </div>

            {/* Clear Filters Button */}
            {(search || selectedCategory !== 'all' || filters.minPrice > 0 || filters.maxPrice < 999999 || filters.sort !== 'none') && (
              <div className="mb-6 flex justify-end">
                <button
                  onClick={() => {
                    setSearch('');
                    setDebouncedSearch('');
                    setSelectedCategory('all');
                    setFilters({ minPrice: 0, maxPrice: 999999, sort: 'none' });
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  ✕ Limpiar filtros
                </button>
              </div>
            )}

            {stores.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="mb-4 flex justify-center">
                  <div className="rounded-full bg-gray-100 p-3">
                    <X className="h-6 w-6 text-gray-400" />
                  </div>
                </div>
                <p className="text-gray-500 text-lg mb-2">📦 No hay tiendas que coincidan</p>
                <p className="text-gray-600 text-sm">
                  {search || selectedCategory !== 'all'
                    ? (
                      <>
                        <strong>No se encontraron productos.</strong> Intenta con otra búsqueda o categoría.
                      </>
                    ) : (
                      'Sé el primero en crear una tienda'
                    )}
                </p>
              </div>
            ) : (
              <>
                {/* Stores Section */}
                <div className="mb-16">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    🏪 Tiendas
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {stores.length}
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stores.map((s) => (
                      <div
                        key={s.sellerId}
                        onClick={() => navigate(`/store/${s.sellerId}`)}
                        className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer overflow-hidden group"
                      >
                        <div className="p-6 border-b border-gray-200">
                          <h3 className="font-bold text-lg text-gray-900 group-hover:text-[#6d28d9] transition">
                            {s.sellerName}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {s.products.length} {s.products.length === 1 ? 'producto' : 'productos'}
                          </p>
                        </div>

                        {s.products.length > 0 && (
                          <div className="p-4 bg-gray-50">
                            <div className="grid grid-cols-2 gap-2">
                              {s.products.slice(0, 4).map((product) => (
                                <div key={product.id} className="relative overflow-hidden rounded-md bg-gray-200 h-24">
                                  <img
                                    src={product.image || '/placeholder.png'}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="p-4">
                          <button className="w-full py-2 bg-[#6d28d9] text-white rounded-lg hover:bg-[#5b21b6] transition font-medium text-sm">
                            Ver tienda
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Products Section */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    📦 Todos los productos
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {filtered.length}
                    </span>
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filtered.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => navigate(`/product/${product.id}`)}
                        className="group bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden cursor-pointer"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
                          <img
                            src={product.image || '/placeholder.png'}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                          {product.stock === 0 && (
                            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                              <span className="text-white font-bold text-sm">Agotado</span>
                            </div>
                          )}
                        </div>

                        <div className="p-3">
                          <p className="text-xs text-gray-500 mb-1">{product.sellerName}</p>
                          <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm mb-1">
                            {product.name}
                          </h3>
                          <p className="text-lg font-bold text-[#6d28d9]">
                            ${product.price.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      );
    }

    default:
      return null;
  }
}
