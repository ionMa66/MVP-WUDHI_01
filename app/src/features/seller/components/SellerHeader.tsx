import { Store, Package, Eye, TrendingUp } from 'lucide-react';
import { useAuthStore, useOnboardingStore, useProductStore } from '@/store';
import { getCategoryColor } from '@/lib/constants';

export default function SellerHeader() {
  const { user, store } = useAuthStore();
  const { sellerName, sellerCategory } = useOnboardingStore();
  const { ownerProducts } = useProductStore();

  const storeName = store?.name || sellerName || user?.storeName || 'Mi Tienda';
  const category = sellerCategory || user?.storeCategory || 'general';
  const totalProducts = ownerProducts.length;
  // FIX6: Remove fake stats - use real numbers
  const totalViews = 0; // Will be populated by analytics later
  const totalSales = 0; // Will be populated by order system later

  const stats = [
    { label: 'Productos', value: totalProducts, icon: Package },
    { label: 'Vistas', value: totalViews, icon: Eye },
    { label: 'Ventas', value: totalSales, icon: TrendingUp },
  ];

  return (
    <div className="bg-white rounded-xl shadow-wudhi-sm p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Avatar + Info */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-violet-50 flex items-center justify-center flex-shrink-0">
            <Store className="h-7 w-7 text-[#6d28d9]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{storeName}</h2>
            <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider rounded-md border ${getCategoryColor(category)}`}>
              {category}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 sm:ml-auto">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex-1 sm:flex-none bg-gray-50 rounded-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-wudhi-sm">
                  <Icon className="h-4 w-4 text-[#6d28d9]" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 leading-none">{stat.value}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-1">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
