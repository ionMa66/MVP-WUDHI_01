import { Navigate, useLocation } from 'react-router';
import { useAuthStore } from '@/store';

interface ProtectedSellerRouteProps {
  children: React.ReactNode;
  requireStore?: boolean;
}

/**
 * Route protection for seller-only pages
 * - Non-authenticated → signin
 * - Buyer → marketplace
 * - Seller without store (by default) → store-setup
 * - Seller with store → allow access
 */
export default function ProtectedSellerRoute({ 
  children, 
  requireStore = true 
}: ProtectedSellerRouteProps) {
  const { initialized, isAuthenticated, user, store } = useAuthStore();
  const location = useLocation();

  if (!initialized) {
    return null;
  }

  const role = user?.role;

  console.log('🔐 [ProtectedSellerRoute] Checking access...', {
    isAuthenticated,
    userRole: role,
    hasStore: !!store?.id,
    path: location.pathname,
  });

  // Not authenticated → signin
  if (!isAuthenticated) {
    console.log('🔐 [ProtectedSellerRoute] NOT AUTHENTICATED → redirect /signin');
    return <Navigate to="/signin" replace />;
  }

  // Not a seller → marketplace
  if (role !== 'seller') {
    console.log(`🔐 [ProtectedSellerRoute] NOT SELLER (role="${role}") → redirect /marketplace`);
    return <Navigate to="/marketplace" replace />;
  }

  // Seller without store (unless on store-setup page)
  if (requireStore && !store?.id && !location.pathname.includes('/seller/store-setup')) {
    console.log('🔐 [ProtectedSellerRoute] SELLER WITHOUT STORE → redirect /seller/store-setup');
    return <Navigate to="/seller/store-setup" replace />;
  }

  // All checks passed → allow access
  console.log('🔐 [ProtectedSellerRoute] OK - seller access granted');
  return <>{children}</>;
}
