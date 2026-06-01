import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  MessageCircle,
  Store,
  Package,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Image,
} from 'lucide-react';
import { useProductStore, useActivityStore } from '@/store';
import { productService } from '@/services/product.service';
import type { Product } from '@/types';
import { getCategoryColor } from '@/lib/constants';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getGlobalProduct, getOwnerProduct, getStoreProduct } = useProductStore();
  const { addActivity } = useActivityStore();
  const [fallbackProduct, setFallbackProduct] = useState<Product | null>(null);

  const product = id
    ? getGlobalProduct(id) ?? getOwnerProduct(id) ?? getStoreProduct(id) ?? fallbackProduct
    : undefined;

  // If not found locally, fetch from backend once
  useEffect(() => {
    let mounted = true;
    const fetchFallback = async () => {
      if (!id) return;
      // Only fetch if not present in any local domain
      if (getGlobalProduct(id) || getOwnerProduct(id) || getStoreProduct(id) || fallbackProduct) return;
      try {
        const res = await productService.getProduct(id);
        if (!mounted) return;
        if (!res.error && res.data) {
          const p: any = res.data;
          const mapped: Product = {
            id: p.id,
            name: p.title || p.name,
            description: p.description,
            price: p.price,
            category: p.category,
            stock: p.stock,
            image: p.image_url || p.image,
            sellerId: p.store_id || p.sellerId,
            sellerName: p.stores?.name || p.sellerName || 'Tienda',
            createdAt: p.created_at,
            updatedAt: p.updated_at || p.created_at,
          };
          setFallbackProduct(mapped);
        }
      } catch (err) {
        // ignore
      }
    };
    fetchFallback();
    return () => {
      mounted = false;
    };
  }, [id, getGlobalProduct, getOwnerProduct, getStoreProduct, fallbackProduct]);

  // Log view activity
  useEffect(() => {
    if (product) {
      addActivity({
        type: 'product_viewed',
        description: `Vista en producto "${product.name}"`,
        productId: product.id,
        productName: product.name,
      });
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <Package className="h-8 w-8 text-gray-400" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Producto no encontrado</h2>
        <p className="text-sm text-gray-500 mb-4">El producto que buscas no existe o fue eliminado.</p>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6d28d9] text-white text-sm font-medium rounded-[10px] hover:bg-[#5b21b6] transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </button>
      </div>
    );
  }

  const getStockStatus = () => {
    if (product.stock === 0) {
      return {
        label: 'Agotado',
        icon: XCircle,
        color: 'text-red-600 bg-red-50 border-red-200',
      };
    }
    if (product.stock <= 5) {
      return {
        label: `Solo ${product.stock} unidades`,
        icon: AlertTriangle,
        color: 'text-amber-600 bg-amber-50 border-amber-200',
      };
    }
    return {
      label: 'En stock',
      icon: CheckCircle,
      color: 'text-green-600 bg-green-50 border-green-200',
    };
  };

  const stockStatus = getStockStatus();
  const StockIcon = stockStatus.icon;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
      {/* Breadcrumb */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#6d28d9] transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
          {product.image && product.image.trim() !== '' ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-400">
              <Image className="h-16 w-16 mb-2" />
              <span className="text-sm">Sin imagen</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          {/* Category */}
          <span
            className={`inline-flex items-center px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider rounded-md border ${getCategoryColor(
              product.category
            )}`}
          >
            {product.category}
          </span>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
            {product.name}
          </h1>

          {/* Price */}
          <p className="text-3xl sm:text-4xl font-extrabold text-[#6d28d9]">
            ${product.price.toLocaleString()}
          </p>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>

          {/* Stock */}
          <div
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${stockStatus.color}`}
          >
            <StockIcon className="h-4 w-4" />
            <span className="text-sm font-medium">{stockStatus.label}</span>
          </div>

          {/* Seller */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-10 h-10 rounded-full bg-violet-50 flex items-center justify-center">
              <Store className="h-5 w-5 text-[#6d28d9]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{product.sellerName}</p>
              <p className="text-xs text-gray-500">Vendedor verificado</p>
            </div>
          </div>

          {/* CTA */}
          <button className="w-full py-3.5 bg-[#6d28d9] text-white font-medium rounded-[10px] hover:bg-[#5b21b6] transition-all duration-150 shadow-wudhi-primary hover:shadow-lg flex items-center justify-center gap-2 text-sm">
            <MessageCircle className="h-5 w-5" />
            Contactar vendedor
          </button>
        </div>
      </div>
    </div>
  );
}
