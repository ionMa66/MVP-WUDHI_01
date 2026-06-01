# PHASE 4 — MULTI-USER ISOLATION TEST SCENARIOS

## OBJECTIVE

Verify that data isolation is working correctly across multiple user accounts.

---

## TEST SETUP

### Prerequisites
- ✅ App running (`npm run dev`)
- ✅ Supabase connected
- ✅ At least 2 seller accounts created
- ✅ Each seller has created a store
- ✅ Each seller has created 2-3 products

### Test Accounts

| Account | Role | Store | Products |
|---------|------|-------|----------|
| Maria | seller | "Maria's Shop" | 3 products |
| Matias | seller | "Matias Store" | 5 products |
| Buyer | buyer | N/A | N/A |

---

## TEST SCENARIO 1: DASHBOARD ISOLATION

### Maria's Dashboard
**User**: Maria (maria@test.com)

1. Login as Maria
2. Navigate to `/dashboard`
3. **Expected**: 
   - ✅ "Mis Productos" section shows 3 products
   - ✅ All products belong to "Maria's Shop"
   - ✅ NO products from "Matias Store" visible
   - ✅ Console logs: `[loadProductsByOwner] Loaded 3 products for owner`
   - ✅ Console logs: `[SellerDashboard] Store validated: { storeId: maria-store-id, userId: maria-id }`

### Matias's Dashboard
**User**: Matias (matias@test.com)

1. Logout from Maria's account
2. Login as Matias
3. Navigate to `/dashboard`
4. **Expected**:
   - ✅ "Mis Productos" section shows 5 products
   - ✅ All products belong to "Matias Store"
   - ✅ NO products from "Maria's Shop" visible
   - ✅ Console logs: `[loadProductsByOwner] Loaded 5 products for owner`
   - ✅ Console logs: `[SellerDashboard] Store validated: { storeId: matias-store-id, userId: matias-id }`

### Failure Indicators
❌ If Maria's dashboard shows:
- Products from Matias's store
- Product count > 3
- Console error about store ownership mismatch

---

## TEST SCENARIO 2: MARKETPLACE GLOBAL VIEW

### Buyer's Marketplace
**User**: Buyer (buyer@test.com)

1. Login as Buyer
2. Navigate to `/marketplace`
3. **Expected**:
   - ✅ ALL products visible (8+ products from all stores)
   - ✅ Both "Maria's Shop" and "Matias Store" appear
   - ✅ Products searchable and filterable
   - ✅ Can click on any product to view details

### Seller's Marketplace
**User**: Maria or Matias

1. Login as seller
2. Navigate to `/marketplace`
3. **Expected**:
   - ✅ ALL products visible (including competitors')
   - ✅ Can see competitor store details
   - ✅ Can browse and search normally

### Failure Indicators
❌ If Marketplace shows:
- Only current user's products
- Filtered products
- Error loading products

---

## TEST SCENARIO 3: STORE PAGE ACCESS

### Store Page: Maria's Shop
**User**: Anyone (authenticated)

1. Navigate to `/store/maria-store-id`
2. **Expected**:
   - ✅ Shows "Maria's Shop" details
   - ✅ Shows 3 products from Maria's shop only
   - ✅ Shows products sorted by creation date

### Store Page: Matias Store
**User**: Anyone (authenticated)

1. Navigate to `/store/matias-store-id`
2. **Expected**:
   - ✅ Shows "Matias Store" details
   - ✅ Shows 5 products from Matias's store only
   - ✅ Shows products sorted by creation date

### Failure Indicators
❌ If Store Page shows:
- Products from other stores
- Duplicate products
- Products from other stores mixed in

---

## TEST SCENARIO 4: CREATE PRODUCT ISOLATION

### Maria Creates New Product

1. Login as Maria
2. In dashboard, click "Add Product"
3. Fill form:
   - Name: "Maria's New Product"
   - Price: $50
   - Description: "Test product"
4. Submit
5. **Expected**:
   - ✅ Product appears in dashboard
   - ✅ Product is associated with "Maria's Shop"
   - ✅ Product does NOT appear in Matias's dashboard
   - ✅ Console logs: `[createProduct] Creating product for store: maria-store-id`

### Maria Logs Out, Matias Logs In

1. Logout Maria
2. Login as Matias
3. Navigate to `/dashboard`
4. **Expected**:
   - ✅ Dashboard shows 5 products (NOT 6)
   - ✅ "Maria's New Product" is NOT visible
   - ✅ Console logs: `[loadProductsByOwner] Loaded 5 products for owner`

### Matias Goes to Marketplace

1. Navigate to `/marketplace`
2. Search for "Maria's New Product"
3. **Expected**:
   - ✅ Product IS visible in marketplace
   - ✅ Can see it belongs to "Maria's Shop"
   - ✅ Can click and view details

---

## TEST SCENARIO 5: VALIDATION CHECKS

### Browser Console (Dashboard)

When navigating to dashboard, you should see:
```
✅ [SellerDashboard] Store validated: { storeId: ..., userId: ... }
📊 [SellerDashboard] Loading products for owner: {userId}
🔒 [loadProductsByOwner] Loading products for store: {userId}
✅ [loadProductsByOwner] Loaded X products for owner
```

### Database Integrity Check (if accessible)

Run in Supabase SQL editor:
```sql
-- Check that all products have valid store_id
SELECT COUNT(*) as products_without_store 
FROM products 
WHERE store_id IS NULL;
-- ✅ Expected: 0

-- Check that all stores have owner_id
SELECT COUNT(*) as stores_without_owner 
FROM stores 
WHERE owner_id IS NULL;
-- ✅ Expected: 0

-- Check product counts by owner
SELECT 
  s.owner_id,
  s.name as store_name,
  COUNT(p.id) as product_count
FROM stores s
LEFT JOIN products p ON p.store_id = s.id
GROUP BY s.owner_id, s.name;
-- ✅ Expected: Maria=3, Matias=5 (or actual counts)
```

---

## FAILURE SCENARIOS TO WATCH FOR

### 🚨 Critical: Dashboard Shows Wrong Products

**Symptom**: Maria's dashboard shows Matias's products

**Root Cause**: `getProducts()` being used instead of `getProductsByOwner()`

**Check**:
- Is SellerDashboardPage calling `loadProductsByOwner(user.id)`?
- Does productStore have `loadProductsByOwner` method?
- Does productService export `getProductsByOwner`?

**Fix**:
```ts
// ✅ Correct (dashboard)
const result = await productService.getProductsByOwner(user.id);

// ❌ Wrong (don't do this)
const result = await productService.getProducts();
```

### 🚨 Critical: Store Ownership Validation Fails

**Symptom**: Console shows error about store ownership mismatch

**Root Cause**: `store.owner_id !== user.id`

**Possible Causes**:
- User logged in with different account but old store cached
- Store data not loaded yet when dashboard initializes
- Store ownership field corrupted in DB

**Check**:
- Is authStore correctly fetching user's store?
- Is store data validated before loading dashboard?

**Fix**:
```ts
// ✅ Correct
if (store.owner_id !== user.id) {
  console.error('Store ownership mismatch');
  return; // Don't load products
}
```

### 🚨 Critical: Marketplace Shows Only User's Products

**Symptom**: Marketplace is filtered, not showing all products

**Root Cause**: Accidental change to getProducts() or marketplace code

**Check**:
- Is MarketplacePage using `useProductStore().products` (which loads ALL)?
- Is there an accidental filter applied?
- Is productStore still loading with `loadProducts()` (global)?

**Fix**:
```ts
// ✅ Correct (app init)
const { loadProducts } = useProductStore();
// Load ALL products for marketplace
await loadProducts();

// ✅ Correct (dashboard)
await loadProductsByOwner(user.id);
```

---

## SIGN-OFF CHECKLIST

- [ ] Maria's dashboard shows 3 products only
- [ ] Matias's dashboard shows 5 products only
- [ ] Marketplace shows all 8+ products
- [ ] Store pages show correct products
- [ ] New products isolated to creator's dashboard
- [ ] Console logs show correct ownership messages
- [ ] No cross-store data leaks detected
- [ ] Database integrity verified

---

## NEXT STEPS

If all tests pass:
- ✅ PHASE 4 COMPLETE: Data isolation verified
- Document findings in PHASE_4_COMPLETION.md
- Begin PHASE 5 (if scheduled)

If any test fails:
- 🔧 Debug specific scenario
- Check console logs for clues
- Review code changes for logic errors
- Verify database schema matches expected structure
