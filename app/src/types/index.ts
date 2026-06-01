export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image?: string;
  sellerId: string;
  sellerName: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  storeName: string;
  storeCategory: string;
  role?: 'customer' | 'seller' | 'admin';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  description?: string;
  category?: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  type: 'product_created' | 'product_updated' | 'product_deleted' | 'product_viewed' | 'sale';
  description: string;
  productId?: string;
  productName?: string;
  timestamp: string;
}
