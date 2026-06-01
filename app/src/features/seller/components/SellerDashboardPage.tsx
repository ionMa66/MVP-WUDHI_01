import { useEffect } from 'react';
import { Package } from 'lucide-react';
import SellerHeader from './SellerHeader';
import QuickActions from './QuickActions';
import ProductGrid from '@/features/products/components/ProductGrid';
import ActivityFeed from './ActivityFeed';
import { useProductStore, useAuthStore } from '@/store';

export default function SellerDashboardPage() {
  const { ownerProducts, ownerLoading, loadProductsByOwner } = useProductStore();
  const { user, store } = useAuthStore();

  // FIX4: Validate ownership/store relationship before loading products
  useEffect(() => {
    if (!user?.id) {
      return;
    }

    if (!store?.id) {
      return;
    }

    // Validate store ownership
    if (store.owner_id !== user.id) {
      return;
    }

    loadProductsByOwner(user.id);
  }, [user?.id, store?.id, store?.owner_id, loadProductsByOwner]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Seller Header */}
      <SellerHeader />

      {/* Quick Actions */}
      <QuickActions />

      {/* Products Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Package className="h-5 w-5 text-[#6d28d9]" />
          <h3 className="text-lg font-semibold text-gray-900">Mis Productos</h3>
          <span className="text-sm text-gray-500 ml-auto">
            {ownerLoading ? '⏳' : ownerProducts.length} productos
          </span>
        </div>
        <ProductGrid
          products={ownerProducts}
          showAddCard={true}
          emptyMessage="Aún no tienes productos. ¡Crea el primero!"
        />
      </section>

      {/* Activity Feed */}
      <section>
        <ActivityFeed />
      </section>
    </div>
  );
}
