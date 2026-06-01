import type { Product } from '@/types';
import ProductCard from './ProductCard';
import AddProductCard from './AddProductCard';

interface ProductGridProps {
  products: Product[];
  showAddCard?: boolean;
  emptyMessage?: string;
}

export default function ProductGrid({
  products,
  showAddCard = false,
  emptyMessage = 'No hay productos',
}: ProductGridProps) {
  if (products.length === 0 && !showAddCard) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
      {showAddCard && <AddProductCard />}
    </div>
  );
}
