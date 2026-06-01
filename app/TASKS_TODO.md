# TODO - Phase 2 & 3 Implementation Tasks

## 🎯 Phase 2: UI Implementation (Frontend Layer)

### Authentication Pages
- [ ] Create SignUp page component
  - [ ] Email input field
  - [ ] Password input (min 6 chars)
  - [ ] Username input (min 3 chars)
  - [ ] Role selector radio buttons (Seller/Buyer)
  - [ ] Sign up button
  - [ ] Link to sign in
  - [ ] Call useAuth().signUp() on submit
  - [ ] Show loading state
  - [ ] Show error messages
  - [ ] Redirect to dashboard on success

- [ ] Create SignIn page component
  - [ ] Email input field
  - [ ] Password input field
  - [ ] Sign in button
  - [ ] Link to sign up
  - [ ] Call useAuth().signIn() on submit
  - [ ] Show loading state
  - [ ] Show error messages
  - [ ] Redirect to dashboard on success

- [ ] Create SignOut functionality
  - [ ] Add logout button to navbar
  - [ ] Call useAuth().signOut()
  - [ ] Redirect to home page

- [ ] Protect routes with auth guard
  - [ ] Check isAuthenticated before rendering
  - [ ] Redirect to login if not authenticated
  - [ ] Create ProtectedRoute component

- [ ] Sync auth state on app load
  - [ ] Call useAuth().checkStatus() in App.tsx
  - [ ] Load user session from localStorage
  - [ ] Restore authentication state

### Store Management (Seller Flow)
- [ ] Create store creation page
  - [ ] Form with store name field
  - [ ] Description field (optional)
  - [ ] Category multi-select
  - [ ] Submit button
  - [ ] Call useStores().createStore() on submit
  - [ ] Show loading state
  - [ ] Show success/error messages
  - [ ] Redirect to dashboard

- [ ] Update seller dashboard
  - [ ] Fetch seller's store with getUserStore()
  - [ ] Display store name and description
  - [ ] Show store categories
  - [ ] If no store: show "Create Store" button
  - [ ] If store exists: show products list

### Product Management
- [ ] Connect ProductForm to real service
  - [ ] Get storeId from seller context
  - [ ] Call createProduct(storeId, productData)
  - [ ] Remove local-only operations
  - [ ] Handle success/error

- [ ] Create product edit functionality
  - [ ] Pre-populate form with product data
  - [ ] Call updateProductData() on submit
  - [ ] Show success/error messages

- [ ] Create product delete functionality
  - [ ] Add delete button to product card
  - [ ] Show confirmation dialog
  - [ ] Call deleteProduct() on confirm
  - [ ] Update product list

- [ ] Add image upload to ProductForm
  - [ ] File input for image
  - [ ] Call uploadProductImage() on file select
  - [ ] Show upload progress
  - [ ] Use returned URL when saving product
  - [ ] Display preview

---

## 🎯 Phase 3: Marketplace Integration

### Home/Marketplace Page
- [ ] Fetch products from real database
  - [ ] Call useProducts().fetchProducts() on mount
  - [ ] Show loading state while fetching
  - [ ] Handle errors gracefully

- [ ] Display products list
  - [ ] Remove hardcoded DEMO_PRODUCTS import
  - [ ] Use useProducts().getFilteredProducts()
  - [ ] Map products to ProductCard components
  - [ ] Keep existing UI styling

- [ ] Implement search functionality
  - [ ] Add search input field
  - [ ] Call searchProducts() on input change
  - [ ] Filter products as user types
  - [ ] Show search results

- [ ] Implement category filters
  - [ ] Display category buttons
  - [ ] Highlight active category
  - [ ] Call filterByCategory() on click
  - [ ] Show products from selected category

- [ ] Implement sorting
  - [ ] Sort by price (ascending/descending)
  - [ ] Sort by newest first
  - [ ] Sort by popular/views

### Product Detail Page
- [ ] Fetch product from database
  - [ ] Get productId from URL params
  - [ ] Call getProductById(id)
  - [ ] Display product information

- [ ] Display product details
  - [ ] Product title and description
  - [ ] Price and stock status
  - [ ] Product image (from image_url)
  - [ ] Category badge

- [ ] Display seller information
  - [ ] Get store data with getStoreById()
  - [ ] Show store name and categories
  - [ ] Link to store page

- [ ] Add to cart (if implementing)
  - [ ] Add to cart button
  - [ ] Store in cart state/localStorage
  - [ ] Show confirmation

### Seller Dashboard
- [ ] Show seller's store information
  - [ ] Store name and description
  - [ ] Store categories
  - [ ] Edit store button

- [ ] List seller's products
  - [ ] Fetch with useProducts().getProducts(storeId)
  - [ ] Show product cards with data
  - [ ] Edit button for each product
  - [ ] Delete button for each product

- [ ] Show seller statistics
  - [ ] Total products count
  - [ ] Total views count
  - [ ] Recent sales/orders (if implementing)

- [ ] Add "Create Product" button
  - [ ] Link to product form
  - [ ] Pre-fill with seller's store ID

### Buyer Features
- [ ] Browse marketplace
  - [ ] See all products
  - [ ] Search and filter
  - [ ] View product details

- [ ] View seller stores
  - [ ] See store information
  - [ ] View all products from store
  - [ ] Contact seller (future)

---

## 🎯 Phase 4: Data Cleanup

### Remove Fake Data
- [ ] Delete DEMO_PRODUCTS from constants.ts
- [ ] Delete DEMO_ACTIVITIES from constants.ts
- [ ] Keep CATEGORIES (reference data)
- [ ] Remove mock user from authStore defaults
- [ ] Search codebase for hardcoded test data
- [ ] Remove any remaining fake fixtures

### Verify No Fake Data
- [ ] grep for "demo" in src/
- [ ] grep for "fake" in src/
- [ ] grep for "mock" in src/
- [ ] Run app - marketplace should be empty
- [ ] Verify no console errors

### Testing
- [ ] Test complete signup flow
- [ ] Test complete signin flow
- [ ] Test seller create store flow
- [ ] Test seller create product flow
- [ ] Test buyer browse products flow
- [ ] Test image upload
- [ ] Test search
- [ ] Test filtering
- [ ] Test error scenarios

---

## 🎯 Bonus Features (Future)

### User Profiles
- [ ] View user profile
- [ ] Edit profile information
- [ ] Change password
- [ ] Delete account

### Reviews & Ratings
- [ ] Add review form to product page
- [ ] Display product reviews
- [ ] Show average rating
- [ ] Filter by rating

### Messaging/Chat
- [ ] Send message to seller
- [ ] Receive messages
- [ ] Message history
- [ ] Notifications

### Orders & Payments
- [ ] Create order on purchase
- [ ] Track order status
- [ ] Payment processing
- [ ] Invoice generation

### Analytics
- [ ] Seller dashboard stats
- [ ] Product performance metrics
- [ ] Sales reports
- [ ] Customer analytics

---

## 📋 Quality Assurance

### Code Quality
- [ ] Run linter on all new code
- [ ] Check TypeScript no-errors
- [ ] Review for TODOs and FIXMEs
- [ ] Check for console.logs in production

### Testing
- [ ] Manual testing on Chrome
- [ ] Manual testing on Firefox
- [ ] Manual testing on mobile
- [ ] Test all error states
- [ ] Test all loading states

### Performance
- [ ] Check bundle size
- [ ] Verify image optimization
- [ ] Check database query performance
- [ ] Monitor API response times

### Security
- [ ] No hardcoded secrets
- [ ] No sensitive data in localStorage
- [ ] Validate all user inputs
- [ ] Check CORS policies
- [ ] Verify RLS policies work

### Documentation
- [ ] Update README with new features
- [ ] Document new components
- [ ] Document new pages
- [ ] Update architecture diagram if needed

---

## 🚀 Deployment Checklist

- [ ] All tests passing
- [ ] No console errors
- [ ] No console warnings
- [ ] Environment variables configured
- [ ] Supabase database backed up
- [ ] Storage bucket policies secured
- [ ] Build succeeds without errors
- [ ] Production environment set up
- [ ] Error tracking configured (Sentry/etc)
- [ ] Monitoring set up
- [ ] Database indexes optimized

---

## 📊 Progress Tracking

As you complete items, mark them with [x]

**Phase 2 Progress:** 0/40+ tasks
**Phase 3 Progress:** 0/20+ tasks  
**Phase 4 Progress:** 0/10+ tasks
**Bonus Progress:** 0/15+ tasks

---

## 📞 When You Get Stuck

1. Check DEVELOPER_GUIDE.md for code examples
2. Review service implementations in src/lib/
3. Check hook implementations in src/hooks/
4. Look at existing component patterns
5. Consult Supabase documentation
6. Search GitHub issues for similar problems

---

## 🎯 Key Milestones

- [ ] **M1**: Auth flow working (Phase 2)
- [ ] **M2**: Store creation working (Phase 2)
- [ ] **M3**: Product upload working (Phase 2)
- [ ] **M4**: Marketplace showing real products (Phase 3)
- [ ] **M5**: Seller dashboard integrated (Phase 3)
- [ ] **M6**: All fake data removed (Phase 4)
- [ ] **M7**: Production deployment ready (Phase 4)

---

## 💡 Tips for Success

1. **Test as you go** - Don't wait until Phase 4
2. **Keep components dumb** - Use hooks for logic
3. **Handle errors** - Show user-friendly messages
4. **Show loading states** - Don't leave users hanging
5. **Use TypeScript** - Let it guide your implementation
6. **Reference the guides** - They have examples
7. **Commit often** - Small, focused commits

---

## 📝 Notes

- All components should use hooks, not services directly
- Keep existing component styling and structure
- Add features incrementally, test after each
- Don't skip error handling
- Maintain TypeScript type safety
- Update documentation as you add features

---

## Quick Reference

**To start Phase 2:**
1. Read BACKEND_CHECKLIST.md
2. Reference DEVELOPER_GUIDE.md
3. Create Auth pages first
4. Test with real Supabase project
5. Move to store creation

**Common Patterns:**

Auth in component:
```tsx
const { signIn } = useAuth()
```

Fetch data:
```tsx
const { products, fetchProducts } = useProducts()
```

Handle errors:
```tsx
const { error } = await createProduct(...)
if (error) // show error
```

---

**Last Updated:** May 20, 2026
**Status:** Phase 1 Complete, Phase 2 Ready to Start
**Estimated Duration:** 2-3 weeks depending on scope
