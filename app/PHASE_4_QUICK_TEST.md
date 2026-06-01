# PHASE 4 — QUICK START TEST

**⏱️ Expected time**: 5-10 minutes to verify the critical fix

---

## WHAT WAS FIXED

❌ **BEFORE**: Dashboard showed products from ALL stores (bug: "Maria saw Matias's products")
✅ **AFTER**: Dashboard shows ONLY current user's products

---

## QUICK VERIFICATION

### Step 1: Login as Maria (First Seller)
1. Go to app and login as **maria@example.com**
2. Wait for redirect to `/dashboard`
3. Look at **"Mis Productos"** section

**✅ EXPECTED**: See 2-3 products (Maria's products only)  
**❌ IF ERROR**: See 5+ products (would be showing all)

### Step 2: Open Browser Console
1. Press `F12` to open Developer Tools
2. Go to **Console** tab
3. Look for these logs:
```
✅ [SellerDashboard] Store validated: { storeId: ..., userId: ... }
📊 [SellerDashboard] Loading products for owner: {userId}
🔒 [loadProductsByOwner] Loading products for store: {userId}
✅ [loadProductsByOwner] Loaded X products for owner
```

**✅ EXPECTED**: See all 4 logs  
**❌ IF ERROR**: See errors about store mismatch

### Step 3: Logout and Login as Matias (Second Seller)
1. Logout Maria
2. Login as **matias@example.com**
3. Look at **"Mis Productos"** section

**✅ EXPECTED**: See 3-5 products (Matias's products only)  
**❌ IF ERROR**: See Maria's products

### Step 4: Check Marketplace (as anyone)
1. Login as Buyer
2. Go to `/marketplace`

**✅ EXPECTED**: See ALL products (from both Maria and Matias)  
**❌ IF ERROR**: See only current user's products

---

## IF SOMETHING IS WRONG

### Error: Dashboard shows too many products
**Diagnosis**: Dashboard is still using global `getProducts()`

**Check**:
```ts
// Open: src/features/seller/components/SellerDashboardPage.tsx
// Should see: loadProductsByOwner(user.id)
// If you see: loadProducts() ← WRONG
```

### Error: Console shows "Store ownership mismatch"
**Diagnosis**: `store.owner_id` doesn't match `user.id`

**Check**:
- Is the store loaded correctly?
- Is it the user's own store?

### Error: Marketplace shows only current user's products
**Diagnosis**: Marketplace is accidentally using `loadProductsByOwner()`

**Check**:
```ts
// Open: src/pages/MarketplacePage.tsx
// Should see: useProductStore() with ALL products
// Should NOT see: loadProductsByOwner()
```

---

## WHAT TO LOOK FOR

### Console Success Indicators ✅
```
✅ [SellerDashboard] Store validated: { storeId: uuid, userId: uuid }
```

### Console Error Indicators 🚨
```
⚠️ [SellerDashboard] User not authenticated
⚠️ [SellerDashboard] Store not found for user: uuid
🚨 [SellerDashboard] Store ownership mismatch: {...}
```

---

## SUMMARY

If all 4 steps pass: ✅ **PHASE 4 IS WORKING**

If any step fails: 🔧 **CHECK DIAGNOSTICS ABOVE**

---

**Next**: Full test scenarios in `PHASE_4_TEST_SCENARIOS.md`
