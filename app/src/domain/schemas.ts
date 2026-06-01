/**
 * DOMAIN SCHEMAS & CONTRACTS
 *
 * Este archivo define los contratos de datos para TODOS los dominios en Wudhi.
 * Cada tipo aquí representa la ÚNICA fuente de verdad para su dominio.
 * Ningún dato puede "aparecer mal formado" si cumple estos contratos.
 *
 * Principio: "Si no está en el contrato, no existe en el sistema"
 */

// ============================================
// 🔵 STATE MACHINE (Universal pattern)
// ============================================

/**
 * AsyncState: Discriminated union para cualquier estado asíncrono
 * Garantiza que NO existan combinaciones inválidas de estado
 *
 * Transiciones válidas:
 * loading → ready (si data.length > 0)
 * loading → empty (si data.length === 0)
 * loading → error (si error)
 */
export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'empty' }
  | { status: 'error'; error: string };

// ============================================
// 🔵 AUTH DOMAIN
// ============================================

export type User = {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'seller';
  avatar?: string;
  storeName?: string;
  storeCategory?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  store: Store | null;
  initialized: boolean;
};

// ============================================
// 🔵 PRODUCT DOMAIN
// ============================================

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image?: string;
  sellerId: string; // store_id en Supabase
  sellerName: string;
  createdAt: string;
  updatedAt: string;
};

export type ProductState = {
  state: AsyncState<Product[]>;
};

export type StoreContract<T> = {
  state: AsyncState<T>;
  init: () => Promise<void>;
};

// ============================================
// 🔵 STORE DOMAIN
// ============================================

export type Store = {
  id: string;
  owner_id: string;
  name: string;
  description?: string;
  category?: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
};

export type StoreState = {
  state: AsyncState<Store[]>;
};

// ============================================
// 🔵 CATEGORY DOMAIN
// ============================================

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
};

// ============================================
// 🔵 ACTIVITY DOMAIN (for future logging)
// ============================================

export type Activity = {
  id: string;
  type: 'product_created' | 'product_updated' | 'product_deleted' | 'product_viewed' | 'sale';
  description: string;
  productId?: string;
  productName?: string;
  timestamp: string;
};

// ============================================
// 🔵 VALIDATION TYPE GUARDS
// ============================================

/**
 * Type guards to validate runtime data matches contracts
 */

export function isUser(data: unknown): data is User {
  return (
    data !== null &&
    typeof data === 'object' &&
    'id' in data &&
    'email' in data &&
    'role' in data &&
    ((data as User).role === 'customer' || (data as User).role === 'seller')
  );
}

export function isProduct(data: unknown): data is Product {
  return (
    data !== null &&
    typeof data === 'object' &&
    'id' in data &&
    'name' in data &&
    'price' in data &&
    'sellerId' in data &&
    typeof (data as Product).price === 'number'
  );
}

export function isStore(data: unknown): data is Store {
  return (
    data !== null &&
    typeof data === 'object' &&
    'id' in data &&
    'owner_id' in data &&
    'name' in data
  );
}

export function isAsyncState<T>(data: unknown): data is AsyncState<T> {
  if (data === null || typeof data !== 'object') return false;
  const state = data as AsyncState<T>;
  return (
    state.status === 'loading' ||
    state.status === 'empty' ||
    (state.status === 'ready' && 'data' in state) ||
    (state.status === 'error' && 'error' in state)
  );
}
