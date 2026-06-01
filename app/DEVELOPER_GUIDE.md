# Wudhi Backend Quick Reference

## 🚀 Getting Started

### 1. Prerequisites
```bash
# Install dependencies (in app/)
npm install

# Add to .env.local
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### 2. Supabase Setup
- Create account at supabase.com
- Create new project
- Run all SQL from `SUPABASE_SETUP.md` in SQL editor
- Create "products" storage bucket

### 3. Start Development
```bash
npm run dev
```

---

## 📚 Service Layer Reference

### Authentication
```typescript
import { useAuth } from '@/hooks/useAuth'

const { isAuthenticated, user, profile, loading, signIn, signUp, signOut } = useAuth()

// Sign up
await signUp(email, password, username, 'seller') // or 'buyer'

// Sign in
await signIn(email, password)

// Sign out
await signOut()
```

### Products
```typescript
import { useProducts } from '@/hooks/useProducts'

const { 
  products, 
  loading, 
  fetchProducts, 
  createProduct, 
  updateProductData, 
  deleteProduct,
  getFilteredProducts,
  searchProducts,
  filterByCategory
} = useProducts()

// Load all products from DB
await fetchProducts()

// Create product
await createProduct(storeId, {
  name: 'Product Name',
  description: 'Description',
  price: 99.99,
  stock: 10,
  category: 'electronica'
})

// Search
searchProducts('iPhone')

// Filter by category
filterByCategory('moda')

// Get filtered (search + category applied)
const filtered = getFilteredProducts()
```

### Stores
```typescript
import { useStores } from '@/hooks/useStores'

const {
  createStore,
  getUserStore,
  getStoreById,
  updateStore,
  deleteStore,
  getAllStores
} = useStores()

// Create store
const { data: store, error } = await createStore(userId, {
  name: 'Mi Tienda',
  description: 'Store description',
  categories: ['electronica', 'moda']
})

// Get seller's store
const { data: store, error } = await getUserStore(userId)

// Get all stores
const { data: stores, error } = await getAllStores()
```

### File Upload
```typescript
import { useStorage } from '@/hooks/useStorage'

const { uploadProductImage, deleteProductImage, getPublicUrl } = useStorage()

// Upload image
const { url, error } = await uploadProductImage(file, productId)

// Use URL in product
if (url) {
  await createProduct(storeId, {
    ...productData,
    image_url: url
  })
}
```

---

## 🏗️ Architecture Pattern

Always follow this pattern:

```
✅ CORRECT:
Component → useAuth() → authStore → authService → supabase

❌ WRONG:
Component → supabase (direct)
Component → authService (direct)
```

---

## 🗂️ File Locations

| What | Where |
|------|-------|
| Supabase client | `src/lib/supabase.ts` |
| Auth logic | `src/lib/authService.ts` |
| Product logic | `src/lib/productService.ts` |
| Store logic | `src/lib/storeService.ts` |
| Upload logic | `src/lib/storageService.ts` |
| Auth state | `src/store/authStore.ts` |
| Product state | `src/store/productStore.ts` |
| Auth hook | `src/hooks/useAuth.ts` |
| Product hook | `src/hooks/useProducts.ts` |
| Store hook | `src/hooks/useStores.ts` |
| Upload hook | `src/hooks/useStorage.ts` |

---

## 📋 Database Schema Quick View

### profiles
```sql
id (UUID) → from auth.users
username (text, unique)
email (text)
role ('seller' | 'buyer')
```

### stores
```sql
id (UUID)
owner_id (UUID) → profiles.id
name (text)
description (text)
categories (text[])
```

### products
```sql
id (UUID)
store_id (UUID) → stores.id
title (text)
description (text)
price (numeric)
stock (integer)
image_url (text)
category (text)
```

---

## 🔍 Debugging Tips

### Check Auth Status
```typescript
import { useAuth } from '@/hooks/useAuth'

export function DebugAuth() {
  const { user, profile, isAuthenticated } = useAuth()
  
  useEffect(() => {
    console.log('Auth state:', { user, profile, isAuthenticated })
  }, [user, profile, isAuthenticated])
  
  return null
}
```

### Check Products Loading
```typescript
import { useProducts } from '@/hooks/useProducts'

export function DebugProducts() {
  const { products, loading } = useProducts()
  
  useEffect(() => {
    console.log('Products:', { products, loading })
  }, [products, loading])
  
  return null
}
```

### View Services Directly
```typescript
import { authService } from '@/lib/authService'

// Test in browser console
const user = await authService.getCurrentUser()
console.log(user)
```

---

## 🐛 Common Issues

### "Missing environment variables"
→ Check `.env.local` has both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY

### "Cannot read property 'id' of undefined"
→ User not authenticated. Check auth flow in signup/login pages

### "Database error: permission denied"
→ Supabase policies not set. Run SQL from `SUPABASE_SETUP.md`

### "Storage bucket not found"
→ Create "products" bucket in Supabase Storage panel (must be public)

### "Image upload returns null"
→ Bucket name must be "products" (exact match)

---

## ✅ Checklist for New Features

When adding a feature:

1. ✅ Create service in `src/lib/` if accessing DB
2. ✅ Add state to Zustand store if persisting
3. ✅ Create hook in `src/hooks/` if public API
4. ✅ Use hook in component (never service directly)
5. ✅ Add types to `src/types/index.ts`
6. ✅ Add validation schema to `src/lib/schemas.ts`

---

## 📱 Example: Complete Auth Flow

```typescript
// 1. Component uses hook
import { useAuth } from '@/hooks/useAuth'

function LoginForm() {
  const { signIn, loading } = useAuth()
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = await signIn(email, password)
    if (!error) {
      // Success!
    }
  }
  
  return <form onSubmit={handleSubmit}>...</form>
}

// 2. Hook delegates to store
export const useAuth = () => {
  const { login } = useAuthStore()
  
  const signIn = async (email, password) => {
    return await login(email, password)
  }
  
  return { signIn }
}

// 3. Store delegates to service
login: async (email, password) => {
  const result = await authService.signIn(email, password)
  // update state
}

// 4. Service calls Supabase
export const authService = {
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword(...)
    return { user: data.user, error }
  }
}
```

---

## 🚀 Ready for Next Phase

Once environment is set up:

1. ⏳ Build seller onboarding (create store)
2. ⏳ Build product upload form
3. ⏳ Connect ProductForm to createProduct()
4. ⏳ Load real products on home page
5. ⏳ Display seller's store in dashboard
