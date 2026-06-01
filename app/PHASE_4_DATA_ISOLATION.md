# PHASE 4 — OWNERSHIP & DATA ISOLATION

**Status**: 🚀 IN PROGRESS

---

## PROBLEM STATEMENT

**"Maria ve productos de Matias"**

El dashboard estaba cargando TODOS los productos del marketplace sin filtrar por ownership.

### Root Cause
- `productStore.loadProducts()` → `getProducts()` (GLOBAL)
- `SellerDashboardPage` → `useProductStore()` (no filters)
- Result: Dashboard mostrando productos de todas las tiendas

---

## SOLUTION ARCHITECTURE

### Queries Ownership Map

#### ✅ GLOBAL QUERIES (Public)
```ts
getProducts() 
  ↳ Returns: ALL products from ALL stores
  ↳ Use case: Marketplace homepage
  ↳ Filters: NONE (intentional)

getProductsByStore(storeId)
  ↳ Returns: Products from specific store
  ↳ Use case: Public store page
  ↳ Filters: store_id = :storeId (public)
```

#### 🔒 PRIVATE QUERIES (Owner Only)
```ts
getProductsByOwner(ownerId)
  ↳ Returns: Products from stores owned by user
  ↳ Use case: Seller dashboard (MUST USE THIS)
  ↳ Filters: stores.owner_id = :ownerId (private)
```

---

## IMPLEMENTATION CHECKLIST

- [x] FIX 1: Auditar todas las queries de productos
  - Identificadas 2 funciones: `getProducts()` (GLOBAL) vs `getProductsByStore()` (store-specific)
  - Problema: Dashboard usando `getProducts()` sin filtro

- [x] FIX 2: Separar marketplace vs dashboard queries
  - Agregada: `getProductsByOwner(ownerId)` en product.service.ts
  - Agregada: `loadProductsByOwner()` en productStore
  - Agregada: `loadProductsByStore()` en productStore (para consistency)
  - Actualizado: SellerDashboardPage para usar `loadProductsByOwner(user.id)`

- [x] FIX 3: Documentación de Query Ownership
  - Agregado comentario de mapeo en product.service.ts
  - Regla clara: Dashboard NUNCA usa `getProducts()`

- [x] FIX 4: Validación de Ownership/Store Relationship
  - Agregada validación en SellerDashboardPage:
    - Verifica `user?.id` existe
    - Verifica `store?.id` existe
    - Verifica `store.owner_id === user.id`

- [ ] FIX 5: Multi-user isolation test

---

## DATABASE REQUIREMENTS

### Productos Table
```sql
CREATE TABLE products (
  id uuid PRIMARY KEY,
  store_id uuid NOT NULL (FK → stores.id),
  title text NOT NULL,
  description text,
  price numeric NOT NULL,
  category text,
  stock integer DEFAULT 0,
  image_url text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);
```

### Stores Table
```sql
CREATE TABLE stores (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL (FK → users.id),  -- CRITICAL
  name text NOT NULL,
  description text,
  category text,
  logo_url text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);
```

**CRITICAL**: Every product MUST have `store_id`, and every store MUST have `owner_id`.

---

## DATA ISOLATION RULES

### Rule 1: Marketplace Public
✅ Can query ALL products
```ts
const result = await getProducts();
// Returns products from ALL stores
```

### Rule 2: Dashboard Private
✅ Can ONLY query products from OWN stores
```ts
const result = await getProductsByOwner(user.id);
// Returns products from user's stores ONLY
```

❌ FORBIDDEN in dashboard:
```ts
const result = await getProducts();  // ← NEVER DO THIS
```

### Rule 3: Store Page Public
✅ Can query specific store's products
```ts
const result = await getProductsByStore(storeId);
// Returns products from specific store
```

---

## SUCCESS CRITERIA

- ✅ Maria ONLY sees her own products in dashboard
- ✅ Matias ONLY sees his own products in dashboard
- ✅ Marketplace still shows all products
- ✅ Dashboard NEVER uses `getProducts()`
- ✅ Store/product ownership validated on load
- ✅ No cross-store data leaks

---

## TESTING SCENARIOS

### User: Maria (seller with 3 products)
```
Dashboard loads:
  ✅ Sees 3 products (hers only)
  ✅ Cannot see Matias's products

Marketplace loads:
  ✅ Sees all products (from all sellers)
```

### User: Matias (seller with 5 products)
```
Dashboard loads:
  ✅ Sees 5 products (hers only)
  ✅ Cannot see Maria's products

Marketplace loads:
  ✅ Sees all products (from all sellers)
```

### User: Buyer
```
Dashboard: N/A (buyers have no dashboard)
Marketplace: ✅ Sees all products
Store page: ✅ Sees specific store products
```

---

## FILES MODIFIED

1. `src/services/product.service.ts`
   - Added: `getProductsByOwner(ownerId)`
   - Added: Ownership documentation header

2. `src/lib/productService.ts`
   - Updated: Export `getProductsByOwner`

3. `src/store/productStore.ts`
   - Added: `loadProductsByOwner(ownerId)`
   - Added: `loadProductsByStore(storeId)`

4. `src/features/seller/components/SellerDashboardPage.tsx`
   - Updated: Uses `loadProductsByOwner(user.id)`
   - Added: Store ownership validation

---

## NEXT PHASE

FIX 5: Multi-user isolation test
- Test with 2+ seller accounts
- Verify no cross-contamination
- Test edge cases (no store, deleted products, etc.)
