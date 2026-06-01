/**
 * DATA VALIDATORS & NORMALIZERS
 *
 * Anti-corruption layer: Todo dato de Supabase DEBE pasar por aquí
 * Garantiza que los datos cumplen los contratos definidos en schemas.ts
 *
 * Principio: "Supabase raw → Validator → Normalized → Store → UI"
 */

import type { User, Product, Store } from './schemas';

// ============================================
// 🔵 PRODUCT NORMALIZER
// ============================================

/**
 * Normaliza un producto cru de Supabase al contrato Product
 * Valida tipos, convierte campos, maneja valores faltantes
 */
export function normalizeProduct(raw: any): Product {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid product data');
  }

  return {
    id: String(raw.id),
    name: String(raw.title || raw.name || 'Sin nombre'),
    description: String(raw.description || ''),
    price: Number(raw.price ?? 0),
    category: String(raw.category || 'general'),
    stock: Number(raw.stock ?? 0),
    image: raw.image_url ? String(raw.image_url) : undefined,
    sellerId: String(raw.store_id || ''),
    sellerName: String(raw.stores?.name || raw.sellerName || 'Tienda Desconocida'),
    createdAt: String(raw.created_at || new Date().toISOString()),
    updatedAt: String(raw.updated_at || raw.created_at || new Date().toISOString()),
  };
}

/**
 * Normaliza un array de productos
 */
export function normalizeProducts(raw: any[]): Product[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    try {
      return normalizeProduct(item);
    } catch (err) {
      console.error('[normalizeProducts] Error normalizing product:', err, item);
      return null;
    }
  }).filter((p): p is Product => p !== null);
}

// ============================================
// 🔵 STORE NORMALIZER
// ============================================

/**
 * Normaliza una tienda cruda de Supabase al contrato Store
 */
export function normalizeStore(raw: any): Store {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid store data');
  }

  return {
    id: String(raw.id),
    owner_id: String(raw.owner_id || ''),
    name: String(raw.name || 'Sin nombre'),
    description: raw.description ? String(raw.description) : undefined,
    category: raw.category ? String(raw.category) : undefined,
    logo_url: raw.logo_url ? String(raw.logo_url) : undefined,
    created_at: String(raw.created_at || new Date().toISOString()),
    updated_at: String(raw.updated_at || raw.created_at || new Date().toISOString()),
  };
}

/**
 * Normaliza un array de tiendas
 */
export function normalizeStores(raw: any[]): Store[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    try {
      return normalizeStore(item);
    } catch (err) {
      console.error('[normalizeStores] Error normalizing store:', err, item);
      return null;
    }
  }).filter((s): s is Store => s !== null);
}

// ============================================
// 🔵 USER NORMALIZER
// ============================================

/**
 * Normaliza un usuario crudo de Supabase al contrato User
 */
export function normalizeUser(raw: any): User {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid user data');
  }

  const role = (raw.role === 'seller' || raw.role === 'customer') ? raw.role : 'customer';

  return {
    id: String(raw.id),
    email: String(raw.email || ''),
    name: String(raw.name || raw.user_metadata?.name || 'Usuario'),
    role: role as 'customer' | 'seller',
    avatar: raw.user_metadata?.avatar ? String(raw.user_metadata.avatar) : undefined,
    createdAt: String(raw.created_at || new Date().toISOString()),
    updatedAt: String(raw.updated_at || raw.created_at || new Date().toISOString()),
  };
}

// ============================================
// 🔵 VALIDATION FUNCTIONS
// ============================================

/**
 * Valida que un producto cumple el contrato
 */
export function validateProduct(product: Product): boolean {
  return (
    Boolean(product.id) &&
    Boolean(product.name) &&
    typeof product.price === 'number' &&
    product.price >= 0 &&
    Boolean(product.sellerId) &&
    Boolean(product.createdAt)
  );
}

/**
 * Valida que una tienda cumple el contrato
 */
export function validateStore(store: Store): boolean {
  return (
    Boolean(store.id) &&
    Boolean(store.owner_id) &&
    Boolean(store.name) &&
    Boolean(store.created_at)
  );
}

/**
 * Valida que un usuario cumple el contrato
 */
export function validateUser(user: User): boolean {
  return (
    Boolean(user.id) &&
    Boolean(user.email) &&
    (user.role === 'customer' || user.role === 'seller') &&
    Boolean(user.createdAt)
  );
}

// ============================================
// 🔵 SAFETY FUNCTIONS (Return null instead of throw)
// ============================================

/**
 * Intenta normalizar, retorna null si falla
 */
export function tryNormalizeProduct(raw: any): Product | null {
  try {
    const product = normalizeProduct(raw);
    if (validateProduct(product)) {
      return product;
    }
    console.warn('[tryNormalizeProduct] Product validation failed:', raw);
    return null;
  } catch (err) {
    console.error('[tryNormalizeProduct] Error:', err, raw);
    return null;
  }
}

export function tryNormalizeStore(raw: any): Store | null {
  try {
    const store = normalizeStore(raw);
    if (validateStore(store)) {
      return store;
    }
    console.warn('[tryNormalizeStore] Store validation failed:', raw);
    return null;
  } catch (err) {
    console.error('[tryNormalizeStore] Error:', err, raw);
    return null;
  }
}

export function tryNormalizeUser(raw: any): User | null {
  try {
    const user = normalizeUser(raw);
    if (validateUser(user)) {
      return user;
    }
    console.warn('[tryNormalizeUser] User validation failed:', raw);
    return null;
  } catch (err) {
    console.error('[tryNormalizeUser] Error:', err, raw);
    return null;
  }
}
