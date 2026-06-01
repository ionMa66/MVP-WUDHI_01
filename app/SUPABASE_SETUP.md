# Supabase Setup Guide for Wudhi

This file contains all the SQL you need to run in your Supabase project to set up the database schema.

## Step 1: Create Tables

Copy and paste each SQL block into your Supabase SQL Editor:

### Table 1: profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('seller', 'buyer')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own profile"
  ON profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = id);
```

### Table 2: stores
```sql
CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  categories TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read stores"
  ON stores
  FOR SELECT
  USING (true);

CREATE POLICY "Sellers can create their own store"
  ON stores
  FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Sellers can update their own store"
  ON stores
  FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Sellers can delete their own store"
  ON stores
  FOR DELETE
  USING (auth.uid() = owner_id);

CREATE INDEX idx_stores_owner_id ON stores(owner_id);
```

### Table 3: products
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC NOT NULL,
  stock INTEGER NOT NULL,
  image_url TEXT,
  category TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read products"
  ON products
  FOR SELECT
  USING (true);

CREATE POLICY "Sellers can create products in their store"
  ON products
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM stores
      WHERE stores.id = store_id
      AND stores.owner_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can update their own products"
  ON products
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM stores
      WHERE stores.id = store_id
      AND stores.owner_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can delete their own products"
  ON products
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM stores
      WHERE stores.id = store_id
      AND stores.owner_id = auth.uid()
    )
  );

CREATE INDEX idx_products_store_id ON products(store_id);
CREATE INDEX idx_products_category ON products(category);
```

## Step 2: Create Storage Bucket

1. Go to Storage in Supabase dashboard
2. Click "Create a new bucket"
3. Name it: `products`
4. Uncheck "Private bucket"
5. Click Create

## Step 3: Configure Storage Policies

Copy and paste into SQL Editor:

```sql
-- Storage policies for products bucket
CREATE POLICY "Anyone can read product images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'products');

CREATE POLICY "Authenticated users can upload product images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'products'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update their own product images"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'products'
    AND auth.uid() = owner
  );

CREATE POLICY "Users can delete their own product images"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'products'
    AND auth.uid() = owner
  );
```

## Step 4: Environment Variables

Create `.env.local` in your app directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Get these values from:
- Supabase Dashboard → Settings → API
- Copy "Project URL" and "anon" key

## Step 5: Verify Setup

1. Run `npm install` to install @supabase/supabase-js
2. Run `npm run dev` to start development server
3. Test authentication with signup/signin

---

## What's Installed

✅ **Supabase Client** - `src/lib/supabase.ts`
✅ **Auth Service** - `src/lib/authService.ts`  
✅ **Product Service** - `src/lib/productService.ts`  
✅ **Store Service** - `src/lib/storeService.ts`  
✅ **Storage Service** - `src/lib/storageService.ts`  
✅ **Updated Auth Store** - `src/store/authStore.ts`  
✅ **Updated Product Store** - `src/store/productStore.ts`  

## Next Steps

1. ✅ Setup Supabase (this file)
2. ⏳ Create seller onboarding flow
3. ⏳ Create product upload forms
4. ⏳ Update home page to fetch real products
5. ⏳ Connect components to services
