import { memo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Image, Store } from 'lucide-react';
import type { Product } from '@/types';
import { getCategoryColor } from '@/lib/constants';

interface ProductCardProps {
  product: Product;
}

const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleClick = () => {
    navigate(`/product/${product.id}`);
  };

  const showImage = product.image && product.image.trim() !== '' && !imageError;

  return (
    <div
      onClick={handleClick}
      className="group bg-white rounded-xl shadow-wudhi-sm overflow-hidden cursor-pointer hover-lift transition-all duration-250"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        {showImage ? (
          <img
            src={product.image}
            alt={product.name}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover transition-transform duration-250 group-hover:scale-[1.03] ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <Image className="h-10 w-10 text-gray-300" />
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-2 left-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider rounded-md border ${getCategoryColor(
              product.category
            )}`}
          >
            {product.category}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug mb-1">
          {product.name}
        </h3>
        <p className="text-base font-bold text-[#6d28d9] mb-1">
          ${product.price.toLocaleString()}
        </p>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Store className="h-3 w-3" />
          <span>{product.sellerName}</span>
        </div>
      </div>
    </div>
  );
});

export default ProductCard;
