import { Routes, Route, Navigate } from 'react-router';
import { useEffect } from 'react';
import { useAuthStore, useProductStore, useStoreStore } from '@/store';
import AppLayout from '@/app/layout';
import LandingPage from '@/features/landing/components/LandingPage';
import OnboardingPage from '@/features/onboarding/components/OnboardingPage';
import SellerDashboardPage from '@/features/seller/components/SellerDashboardPage';
import StoreSetupPage from '@/features/seller/StoreSetupPage';
import ProductDetailPage from '@/features/products/components/ProductDetailPage';
import ProductModal from '@/features/products/components/ProductModal';
import SignInPage from '@/pages/SignInPage';
import SignUpPage from '@/pages/SignUpPage';
import ProfilePage from '@/pages/ProfilePage';
import DebugPage from '@/pages/DebugPage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { StorePage } from '@/pages/StorePage';
import ProtectedSellerRoute from '@/app/ProtectedSellerRoute';

/**
 * Route wrapper for pages that require authentication
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { initialized, isAuthenticated } = useAuthStore();

  if (!initialized) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}

/**
 * Route wrapper for pages that should redirect authenticated users
 */
function GuestRoute({ children }: { children: React.ReactNode }) {
  const { initialized, isAuthenticated } = useAuthStore();

  if (!initialized) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  const { initialized, init } = useAuthStore();
  const { state: productState, init: initProducts } = useProductStore();
  const { state: storeState, init: initStores } = useStoreStore();

  const appReady =
    initialized &&
    productState.status !== 'loading' &&
    storeState.status !== 'loading';

  // App only orchestrates initialization. Stores own state and fetch logic.
  useEffect(() => {
    let isMounted = true;

    const initializeApp = async () => {
      try {
        await init();
        if (!isMounted) return;

        await initProducts();
        if (!isMounted) return;

        await initStores();
        if (!isMounted) return;
      } catch (error) {
        console.error('🚨 [App] Initialization failed', error);
      }
    };

    initializeApp();

    return () => {
      isMounted = false;
    };
  }, [init, initProducts, initStores]);

  if (!appReady) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center">
            <div className="animate-spin mb-4">
              <div className="inline-block text-4xl">⏳</div>
            </div>
            <p className="text-gray-600 font-medium">Inicializando Wudhi...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <>
      <AppLayout>
        <Routes>
          {/* HOME: LandingPage handles all redirect logic internally */}
          <Route path="/" element={<LandingPage />} />

          {/* AUTH ROUTES */}
          <Route
            path="/signin"
            element={
              <GuestRoute>
                <SignInPage />
              </GuestRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <GuestRoute>
                <SignUpPage />
              </GuestRoute>
            }
          />

          {/* PROFILE (all authenticated users) */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* STORE SETUP (sellers without store) */}
          <Route
            path="/seller/store-setup"
            element={
              <ProtectedSellerRoute requireStore={false}>
                <StoreSetupPage />
              </ProtectedSellerRoute>
            }
          />

          {/* ONBOARDING (only for sellers after signup) */}
          <Route
            path="/onboarding"
            element={
              <ProtectedSellerRoute>
                <OnboardingPage />
              </ProtectedSellerRoute>
            }
          />

          {/* SELLER ROUTES (protected) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedSellerRoute>
                <SellerDashboardPage />
              </ProtectedSellerRoute>
            }
          />

          {/* BUYER MARKETPLACE (accessible to all authenticated users) */}
          <Route
            path="/marketplace"
            element={
              <ProtectedRoute>
                <MarketplacePage />
              </ProtectedRoute>
            }
          />

          {/* INDIVIDUAL STORE PAGE */}
          <Route
            path="/store/:storeId"
            element={
              <ProtectedRoute>
                <StorePage />
              </ProtectedRoute>
            }
          />

          {/* PRODUCT DETAIL (accessible to all authenticated users) */}
          <Route
            path="/product/:id"
            element={
              <ProtectedRoute>
                <ProductDetailPage />
              </ProtectedRoute>
            }
          />

          {/* DEBUG PAGE (accessible to everyone for diagnostics) */}
          <Route path="/debug/system" element={<DebugPage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>

      {/* Global Product Modal - renders on top of everything */}
      <ProductModal />
    </>
  );
}
