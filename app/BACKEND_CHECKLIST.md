# Wudhi - Phase 2-3 Implementation Checklist

## ✅ Phase 1: Backend Foundation (COMPLETE)
- [x] Install Supabase @supabase/supabase-js
- [x] Create Supabase client (src/lib/supabase.ts)
- [x] Setup environment variables template
- [x] Create Auth Service (authService.ts)
- [x] Create Product Service (productService.ts)
- [x] Create Store Service (storeService.ts)
- [x] Create Storage Service (storageService.ts)
- [x] Update Auth Store with real auth
- [x] Update Product Store with real products
- [x] Create custom hooks (useAuth, useProducts, useStores, useStorage)
- [x] Add validation schemas
- [x] Write comprehensive documentation

**Documentation Created:**
- SUPABASE_SETUP.md - SQL setup guide
- IMPLEMENTATION_PROGRESS.md - Architecture overview
- DEVELOPER_GUIDE.md - Quick reference
- BACKEND_CHECKLIST.md - This file

---

## ⏳ Phase 2: Database & Authentication

### Database Setup (First - BLOCKING ALL OTHERS)
- [ ] Create Supabase account & project
- [ ] Get NEXT_PUBLIC_SUPABASE_URL from Settings → API
- [ ] Get NEXT_PUBLIC_SUPABASE_ANON_KEY from Settings → API
- [ ] Create .env.local with credentials
- [ ] Copy & paste SQL from SUPABASE_SETUP.md into SQL Editor
  - [ ] Run: Create profiles table
  - [ ] Run: Create stores table
  - [ ] Run: Create products table
- [ ] Create "products" storage bucket (make it public)
- [ ] Setup storage policies (from SUPABASE_SETUP.md)

### Authentication UI
- [ ] Create SignUp form component
  - [ ] Email field with validation
  - [ ] Password field (min 6 chars)
  - [ ] Username field (min 3 chars)
  - [ ] Role selector (Seller / Buyer)
  - [ ] Call useAuth().signUp() on submit
- [ ] Create SignIn form component
  - [ ] Email field
  - [ ] Password field
  - [ ] Call useAuth().signIn() on submit
- [ ] Create SignOut button
  - [ ] Call useAuth().signOut() on click
- [ ] Add auth state checking on app load
  - [ ] Call useAuth().checkStatus() in App.tsx useEffect
- [ ] Create auth guard for protected pages
  - [ ] Check isAuthenticated before rendering

---

## ⏳ Phase 3: Seller Onboarding Flow

### Store Creation Flow
- [ ] Create "Create Store" page/modal
  - [ ] Use useStores() hook
  - [ ] Form fields:
    - Store name (required)
    - Description (optional)
    - Categories multi-select
  - [ ] Call createStore(userId, storeData) on submit
  - [ ] Redirect to dashboard after success
- [ ] Update seller dashboard
  - [ ] Fetch store data with getUserStore()
  - [ ] Display store name, description, categories
  - [ ] Show "Store not created" if no store
  - [ ] Add "Create Store" button if no store

### Product Management UI
- [ ] Update ProductForm to use real service
  - [ ] Get storeId from seller context
  - [ ] Call createProduct(storeId, productData) instead of fake
  - [ ] Handle image upload with useStorage()
  - [ ] Show upload progress
- [ ] Create Product Edit form
  - [ ] Pre-populate with current product data
  - [ ] Call updateProductData() on submit
- [ ] Create Product Delete confirmation
  - [ ] Call deleteProduct() on confirm
- [ ] Update Product Grid in dashboard
  - [ ] Show seller's products only
  - [ ] Add edit button per product
  - [ ] Add delete button per product

---

## ⏳ Phase 4: Buyer Marketplace

### Home/Marketplace Page
- [ ] Update Home page / Marketplace
  - [ ] Call useProducts().fetchProducts() on mount
  - [ ] Remove DEMO_PRODUCTS hardcoding
  - [ ] Render useProducts().getFilteredProducts()
- [ ] Search functionality
  - [ ] Add search input
  - [ ] Call searchProducts() on change
- [ ] Category filters
  - [ ] Add category buttons
  - [ ] Call filterByCategory() on click
- [ ] Product card integration
  - [ ] Ensure ProductCard receives correct props
  - [ ] Test with real DB data

### Product Detail Page
- [ ] Get product from DB with getProductById()
- [ ] Display product info (title, description, price, stock)
- [ ] Display seller info
  - [ ] Fetch store data with getStoreById()
  - [ ] Show store name, categories
- [ ] Show image from image_url
- [ ] Add to cart (if implementing carts)

---

## ⏳ Phase 5: Data Cleanup

### Remove Fake Data
- [ ] Delete DEMO_PRODUCTS from constants.ts
- [ ] Delete DEMO_ACTIVITIES from constants.ts
- [ ] Keep CATEGORIES (reference data)
- [ ] Update onboardingStore if using fake data
- [ ] Update activityStore if using fake activities
- [ ] Search codebase for hardcoded test data
- [ ] Remove any mock user fixtures

### Verify No Fake Data
- [ ] grep for "demo" in entire src/
- [ ] grep for "fake" in entire src/
- [ ] grep for "mock" in entire src/
- [ ] Ensure DEMO_PRODUCTS import removed everywhere
- [ ] Run app - should show empty marketplace until products created

---

## 🔄 Integration Checklist

### For Each Component Using Real Data:
- [ ] Imports correct hook (useAuth, useProducts, etc.)
- [ ] Never imports service directly
- [ ] Calls hook in component
- [ ] Handles loading state
- [ ] Handles error state
- [ ] Updates when hook data changes
- [ ] Doesn't duplicate service logic

### Example Pattern:
```tsx
import { useProducts } from '@/hooks/useProducts'

export function ProductList() {
  const { products, loading, fetchProducts } = useProducts()
  
  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])
  
  if (loading) return <Spinner />
  
  return (
    <div>
      {products.map(p => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
```

---

## 🧪 Testing Checklist

### Auth Testing
- [ ] Can sign up as seller
- [ ] Can sign up as buyer
- [ ] Can sign in with created account
- [ ] Session persists after page reload
- [ ] Can sign out
- [ ] Redirects to login when not authenticated

### Store Testing
- [ ] Seller can create store after signup
- [ ] Store data saved to DB
- [ ] Store appears in seller dashboard
- [ ] Can update store info

### Product Testing
- [ ] Seller can create product
- [ ] Product appears in seller dashboard
- [ ] Can upload image for product
- [ ] Product appears on marketplace
- [ ] Buyer can see product
- [ ] Search finds product
- [ ] Category filter shows product
- [ ] Can delete product
- [ ] Product removed from marketplace

### Database Testing
- [ ] Supabase SQL queries working
- [ ] Policies allow seller operations
- [ ] Policies allow buyer reads
- [ ] Image storage working

---

## 📦 Deployment Checklist

### Before Deploying to Production:
- [ ] All environment variables set in production
- [ ] Database backups enabled in Supabase
- [ ] Row Level Security (RLS) policies tested
- [ ] Storage bucket policies locked down
- [ ] Error handling robust (no unhandled promises)
- [ ] Loading states working
- [ ] Error messages user-friendly
- [ ] No console errors
- [ ] No hardcoded test data
- [ ] Images loading correctly

---

## 🚨 Blocking Issues (Must Resolve First)

### Before Phase 2 starts:
1. **Supabase Project Created** - Can't proceed without this
2. **Environment Variables Set** - App won't start without .env.local
3. **SQL Tables Created** - Services will fail without schema
4. **Storage Bucket Created** - Image uploads will fail

### Before Phase 3 starts:
1. **Auth Flow Working** - Can't create stores without users
2. **Database Tests Passing** - Ensure RLS policies work

### Before Phase 4 starts:
1. **Marketplace Page Exists** - Component to display products
2. **Product Data Flows** - Database reading working

---

## 📝 Notes

- Always work in order (don't skip phases)
- Test each phase before moving to next
- Check error messages in browser console
- Use DEVELOPER_GUIDE.md when stuck
- Keep architecture pattern: component → hook → store → service → supabase
- Never call services directly from components

---

## 🎯 Success Criteria for MVP Complete

✅ **MVP is Complete when:**
1. Users can sign up (seller or buyer)
2. Sellers can create stores
3. Sellers can upload products with images
4. Products appear on marketplace
5. Buyers can view all products
6. Search and filtering work
7. No fake data hardcoded
8. All data persists in database
9. Sessions persist across page reload
10. No errors in console

---

## 📞 Quick Links

- SUPABASE_SETUP.md - Database setup guide
- DEVELOPER_GUIDE.md - Code reference
- IMPLEMENTATION_PROGRESS.md - What's implemented
- Supabase Dashboard - https://supabase.com/dashboard
- Supabase Docs - https://supabase.com/docs

---

**Last Updated:** 2024
**Phase 1 Status:** ✅ COMPLETE
**Next Phase:** Phase 2 - Database & Authentication UI
