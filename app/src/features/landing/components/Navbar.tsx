import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Search, Heart, User, Menu, X, Store, LogOut, LayoutDashboard, Home } from 'lucide-react';
import { useAuthStore, useProductStore, useUIStore } from '@/store';

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuthStore();
  const { searchQuery, setSearchQuery, clearSearch } = useProductStore();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
    },
    [setSearchQuery]
  );

  const handleLogoClick = () => {
    clearSearch();
    if (isAuthenticated) {
      // Navigate to marketplace for authenticated users
      navigate('/marketplace');
    } else {
      navigate('/');
    }
    closeMobileMenu();
  };

  const handleHomeClick = () => {
    clearSearch();
    navigate('/marketplace');
    closeMobileMenu();
  };

  const handleLogin = () => {
    navigate('/onboarding', {});
    closeMobileMenu();
  };

  const handleLogout = async () => {
    const result = await logout();
    if (!result.error) {
      clearSearch();
      navigate('/');
    } else {
      console.error('Logout failed:', result.error);
    }
    closeMobileMenu();
  };

  const handleDashboard = () => {
    navigate('/dashboard');
    closeMobileMenu();
  };

  // Show navbar on all pages except onboarding (we'll add it back to onboarding later)
  // For now: navbar helps users navigate, even on onboarding

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white shadow-wudhi-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={handleLogoClick}
              className="flex-shrink-0 text-[#6d28d9] font-extrabold text-xl tracking-tight hover:opacity-80 transition-opacity"
            >
              WUDHI
            </button>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div
                className={`relative w-full transition-all duration-200 ${
                  isSearchFocused ? 'ring-2 ring-violet-200' : ''
                }`}
              >
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  value={searchQuery}
                  onChange={handleSearch}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-[10px] text-sm bg-gray-50 focus:bg-white focus:border-[#6d28d9] focus:outline-none transition-all duration-150 placeholder:text-gray-400"
                />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Search icon mobile */}
              <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Search className="h-5 w-5 text-gray-600" />
              </button>

              {isAuthenticated ? (
                <>
                  {/* Home button (🏠) */}
                  <button
                    onClick={handleHomeClick}
                    className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    title="Ir al inicio"
                  >
                    <Home className="h-5 w-5 text-gray-600" />
                  </button>

                  <button className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
                    <Heart className="h-5 w-5 text-gray-600" />
                  </button>

                  <button
                    onClick={handleDashboard}
                    className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    title="Dashboard"
                  >
                    <LayoutDashboard className="h-5 w-5 text-gray-600" />
                  </button>

                  <button
                    onClick={handleLogout}
                    className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm text-gray-600"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden lg:inline">Salir</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleLogin}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#6d28d9] text-white text-sm font-medium rounded-[10px] hover:bg-[#5b21b6] transition-all duration-150 shadow-wudhi-primary hover:shadow-lg"
                >
                  <User className="h-4 w-4" />
                  Ingresar
                </button>
              )}

              {/* Mobile menu button */}
              <button
                onClick={toggleMobileMenu}
                className="sm:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5 text-gray-600" />
                ) : (
                  <Menu className="h-5 w-5 text-gray-600" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden pb-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={handleSearch}
                className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-[10px] text-sm bg-gray-50 focus:bg-white focus:border-[#6d28d9] focus:outline-none placeholder:text-gray-400"
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          <div
            className="absolute inset-0 bg-black/40 animate-modal-backdrop"
            onClick={closeMobileMenu}
          />
          <div className="absolute right-0 top-0 h-full w-72 bg-white shadow-wudhi-lg animate-slide-up">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <span className="font-bold text-[#6d28d9]">WUDHI</span>
              <button onClick={closeMobileMenu} className="p-2 rounded-lg hover:bg-gray-100">
                <X className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            <div className="p-4 space-y-2">
              {isAuthenticated ? (
                <>
                  <button
                    onClick={handleHomeClick}
                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
                  >
                    <Home className="h-5 w-5 text-[#6d28d9]" />
                    <span className="text-sm font-medium text-gray-700">Inicio</span>
                  </button>
                  <button
                    onClick={handleDashboard}
                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
                  >
                    <LayoutDashboard className="h-5 w-5 text-[#6d28d9]" />
                    <span className="text-sm font-medium text-gray-700">Dashboard</span>
                  </button>
                  <button className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors text-left">
                    <Heart className="h-5 w-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Favoritos</span>
                  </button>
                  <button className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-gray-50 transition-colors text-left">
                    <Store className="h-5 w-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Mi Tienda</span>
                  </button>
                  <div className="border-t border-gray-100 pt-2 mt-2">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut className="h-5 w-5 text-red-500" />
                      <span className="text-sm font-medium text-red-600">Cerrar sesión</span>
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={handleLogin}
                  className="flex items-center gap-3 w-full px-3 py-3 rounded-xl bg-[#6d28d9] text-white transition-colors text-left"
                >
                  <User className="h-5 w-5" />
                  <span className="text-sm font-medium">Ingresar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
