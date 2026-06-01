# 🚀 E2E Test Scenario - Professional Marketplace

## Ready for Testing ✅

All marketplace infrastructure is now complete and ready for the 3-user E2E test scenario.

---

## 📋 Test Scenario

### Test 1: Seller A Creates Store + Products
**Steps**:
1. Sign up as "Seller A" with email `seller.a@test.com`
2. Choose role: **Seller**
3. Complete profile
4. Create store: "Tienda A" (category: Electronics, with logo)
5. Create 3 products:
   - Product A1: "Laptop" - $999 - 5 stock
   - Product A2: "Mouse" - $25 - 20 stock
   - Product A3: "Keyboard" - $75 - 10 stock
6. Verify products appear in dashboard

**Expected Result**: ✅
- Store "Tienda A" appears in marketplace
- 3 products visible in store page and marketplace all products grid

---

### Test 2: Seller B Creates Store + Products (Competitor)
**Steps**:
1. Sign up as "Seller B" with email `seller.b@test.com`
2. Choose role: **Seller**
3. Complete profile
4. Create store: "Tienda B" (category: Accessories, with logo)
5. Create 2 products:
   - Product B1: "USB Hub" - $35 - 15 stock
   - Product B2: "Monitor Stand" - $45 - 8 stock
6. Verify products appear in dashboard

**Expected Result**: ✅
- Store "Tienda B" appears in marketplace (separate from A)
- 2 products visible in store page and marketplace
- Total 5 products now visible in marketplace all products grid

---

### Test 3: Buyer Lifecycle
**Steps**:

#### 3A: Sign up as Buyer
1. Sign up as "Buyer User" with email `buyer@test.com`
2. Choose role: **Buyer**
3. Complete profile
4. Should redirect to marketplace (not seller dashboard)

**Expected Result**: ✅
- Buyer sees marketplace with "Tienda A" and "Tienda B"
- All 5 products visible
- Can navigate between stores

#### 3B: Buyer Browses
1. Click "Tienda A" card → see 3 products only
2. Back button → return to marketplace
3. Search for "Laptop" → find Product A1
4. Click "Tienda B" card → see 2 products only
5. View all products → see 5 total

**Expected Result**: ✅
- Store filtering works (only that store's products shown)
- Search functionality works
- Navigation is smooth
- Product counts accurate

#### 3C: Buyer Converts to Seller
1. From marketplace/profile → "Empezar a vender" or similar
2. Choose to convert role to **Seller**
3. Redirect to store creation flow
4. Create store: "Tienda Buyer" (category: Fashion)
5. Add products:
   - Product C1: "T-Shirt" - $20 - 30 stock
   - Product C2: "Jeans" - $50 - 12 stock

**Expected Result**: ✅
- Role updated from buyer → seller
- New store created (NOT new account)
- 2 products added
- Redirected to seller dashboard
- Can see own products in marketplace

---

### Test 4: Final Marketplace State
**Steps**:
1. Buyer (now seller) logs out
2. Buyer logs back in with buyer account
3. Navigate to marketplace

**Expected Result**: ✅
- 3 stores visible: "Tienda A", "Tienda B", "Tienda Buyer"
- 7 total products visible (3 + 2 + 2)
- Each store shows correct product count
- All products properly attributed to stores
- Can click each store and see ONLY that store's products

---

## 🔍 Verification Points

### Database State Should Show:
```
stores table:
- id: [uuid], owner_id: seller.a, name: "Tienda A"
- id: [uuid], owner_id: seller.b, name: "Tienda B"
- id: [uuid], owner_id: buyer, name: "Tienda Buyer"

products table:
- 3 products with store_id → Tienda A
- 2 products with store_id → Tienda B
- 2 products with store_id → Tienda Buyer
(Total: 7 products)

profiles table:
- seller.a: role = "seller"
- seller.b: role = "seller"
- buyer: role = "seller" (updated from "buyer")
```

### UI Should Display:
✅ Marketplace lists all 3 stores
✅ All products grid shows 7 products
✅ Each store page shows only its products
✅ Search filters products correctly
✅ Navigation between stores works
✅ Home icon (🏠) visible in navbar
✅ Logo redirects to marketplace

---

## 🧪 Testing Commands

### Start Dev Server:
```bash
cd app
npm run dev
```

### Debug Page (Check System State):
```
Visit: http://localhost:5173/debug/system
```

Shows:
- Current auth user
- Profile info
- Store info
- All products with their relationships
- Session state
- Errors

---

## 📊 Success Criteria

**E2E Test PASSED if**:
1. ✅ Seller A can create store + 3 products
2. ✅ Seller B can create competing store + 2 products
3. ✅ Buyer can see ALL products from BOTH stores
4. ✅ Buyer can filter by store (see only that store's products)
5. ✅ Buyer converts to seller using same account
6. ✅ New seller can add products immediately
7. ✅ Final marketplace shows 3 stores + 7 total products
8. ✅ All data persists on refresh
9. ✅ Navigation works smoothly
10. ✅ No console errors about "No store found" or missing products

---

## 🚨 Common Issues to Watch For

| Issue | Expected | What to Check |
|-------|----------|---------------|
| Products show null seller_name | Should show store name | Product service JOIN query |
| Buyer sees seller dashboard | Should see marketplace | LandingPage redirect logic |
| Store doesn't appear in list | Should appear immediately | getAllStores() returning data |
| Can't click store card | Should navigate to `/store/:id` | Route defined in App.tsx |
| No home icon visible | Should see 🏠 in navbar | Navbar updated with Home button |
| Search doesn't work | Should filter products | Search query filtering logic |
| Wrong number of products shown | Should show exact count | Product mapping in productStore.ts |

---

## 📈 Expected Timeline

- **Test Prep**: 5 min (setup accounts)
- **Seller A**: 5 min (create store + products)
- **Seller B**: 5 min (create store + products)
- **Buyer Browse**: 10 min (test all features)
- **Buyer Convert**: 10 min (switch to seller, add products)
- **Final Verification**: 5 min (check all data)

**Total**: ~40 minutes

---

## 🎯 After E2E Test

Once E2E test passes, next steps would be:
1. **Cart Functionality** - Add products to cart
2. **Order System** - Checkout and order creation
3. **Ratings & Reviews** - Product and seller reviews
4. **Order Tracking** - Buyer and seller perspectives
5. **Advanced Analytics** - Seller dashboard metrics

---

**Status**: 🟢 Ready for E2E Testing
