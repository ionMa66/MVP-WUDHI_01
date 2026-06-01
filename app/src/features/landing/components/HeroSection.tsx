import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, Search } from 'lucide-react';
import { useAuthStore, useProductStore } from '@/store';

export default function HeroSection() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { searchQuery, setSearchQuery } = useProductStore();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalSearch(value);
    setSearchQuery(value);
  };

  const handleCTA = () => {
    if (isAuthenticated) {
      navigate('/dashboard', {});
    } else {
      navigate('/onboarding', {});
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white to-gray-50">
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(109, 40, 217, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(109, 40, 217, 0.05) 0%, transparent 50%)`,
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="text-center max-w-3xl mx-auto">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 bg-violet-100 rounded-full border border-violet-200">
            <span className="text-xs font-medium text-[#6d28d9]">✨ Marketplace de confianza</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700">
            Tu tienda, tus reglas
          </h1>
          
          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
            Crea tu catálogo de productos en minutos. Conecta con compradores de verdad. Vende sin complicaciones.
          </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto mb-8">
            <div
              className={`relative transition-all duration-200 ${
                isFocused ? 'ring-2 ring-violet-300 shadow-lg' : 'shadow-wudhi-md'
              }`}
            >
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Busca productos, tiendas..."
                value={localSearch}
                onChange={handleSearch}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="block w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-lg text-base bg-white focus:outline-none focus:border-[#6d28d9] transition-all duration-150 placeholder:text-gray-500"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {localSearch ? `Buscando: "${localSearch}"` : 'Explora miles de productos'}
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleCTA}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#6d28d9] text-white font-semibold rounded-lg hover:bg-[#5b21b6] transition-all duration-150 shadow-lg hover:shadow-xl text-base"
            >
              {isAuthenticated ? 'Ir al Dashboard' : 'Empieza a vender'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/marketplace')}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all duration-150 bg-white text-base"
            >
              🛍️ Ver marketplace
            </button>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-lg">🔒</span>
              <span>Transacciones seguras</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">⚡</span>
              <span>Setup en minutos</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">📈</span>
              <span>Crece sin límites</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
