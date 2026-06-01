# 🔍 PHASE 1 DIAGNOSIS — APPLICATION CORE STABILITY

**Estado Actual:** ⚠️ INESTABLE
**Objetivo:** Eliminar freezes, loops infinitos y race conditions
**Fecha:** 2026-05-26

---

## 🚨 PROBLEMAS CRÍTICOS IDENTIFICADOS

### 1. APP.TSX — USEEFFECT DEPENDENCY LOOP
**Archivo:** [src/App.tsx](src/App.tsx#L47-L62)
**Severidad:** CRÍTICA

**Problema:**
```tsx
useEffect(() => {
  const initializeApp = async () => {
    await checkAuthStatus();
    initAuthListener();
    await loadProducts();
  };
  
  initializeApp();
}, [initAuthListener, checkAuthStatus, loadProducts]); // ← PROBLEMA
```

**¿Por qué es problema?**
- `initAuthListener`, `checkAuthStatus`, `loadProducts` son funciones de zustand
- Estas funciones se recrean en cada render si no tienen estabilidad
- Si se recrean → dependencies cambian → useEffect se ejecuta de nuevo
- Result: **Infinite loop de inicialización**

**Impacto:**
- ⚠️ Freezes during app boot
- ⚠️ Múltiples product loads simultáneas
- ⚠️ Racing conditions en auth state
- ⚠️ Marketplace loading infinito

**Solución:**
- Envolver funciones de zustand con `useCallback` O
- Usar referencias estables en dependencies
- Agregar `initialized` guard global

---

### 2. DOUBLE-MOUNT FETCHES
**Archivos Afectados:**
- [src/App.tsx](src/App.tsx#L55) — `loadProducts()` 
- [src/pages/MarketplacePage.tsx](src/pages/MarketplacePage.tsx#L20) — `loadMarketplaceData()`
- [src/store/authStore.ts](src/store/authStore.ts#L154) — `fetchStore()`

**Severidad:** ALTA

**Problema:**
```
App monta → loadProducts() se ejecuta
  ↓
MarketplacePage monta → loadMarketplaceData() se ejecuta AGAIN
  ↓
productStore.loadProducts() también se llama en otra parte
  ↓
Result: 2-3 fetches simultáneas del mismo dato
```

**Impacto:**
- ⚠️ Supabase rate limiting
- ⚠️ Network congestion
- ⚠️ Stale data conflicts
- ⚠️ State inconsistency

**Solución:**
- Cargar productos UNA VEZ en App.tsx
- MarketplacePage solo re-usa datos del productStore
- No refetches en pages, solo consumo de store

---

### 3. LANDING PAGE REDIRECT LOOP
**Archivo:** [src/features/landing/components/LandingPage.tsx](src/features/landing/components/LandingPage.tsx#L17-L41)
**Severidad:** ALTA

**Problema:**
```tsx
useEffect(() => {
  if (!isAuthenticated) return;
  
  if (user?.role === 'seller') {
    if (store?.id) {
      navigate('/dashboard', { replace: true });
    } else {
      navigate('/seller/store-setup', { replace: true });
    }
  } else {
    navigate('/marketplace', { replace: true });
  }
}, [isAuthenticated, user, store, navigate]); // ← MUCHAS DEPENDENCIAS
```

**¿Por qué es problema?**
- Si `store` se carga asincronamente DESPUÉS de `user`
- Primero: `user` cambia → redirect a `/seller/store-setup`
- Después: `store` se carga → redirect a `/dashboard`
- Result: **Múltiples redirects, UI flashing**

**Impacto:**
- ⚠️ UX confusa (flashing pages)
- ⚠️ Redirect race conditions
- ⚠️ User no sabe dónde navega

**Solución:**
- Esperar a que `isInitialized === true` antes de cualquier redirect
- Centralizar redirect logic en App.tsx
- LandingPage solo renderiza si NO autenticado

---

### 4. AUTH STORE INITIALIZATION NOT ATOMIC
**Archivo:** [src/store/authStore.ts](src/store/authStore.ts#L100-L160)
**Severidad:** ALTA

**Problema:**
```
checkAuthStatus() → set user
  ↓ (async gap)
fetchStore() → set store
  ↓ (during this gap, components render with incomplete state)
```

**¿Por qué es problema?**
- Auth cargado pero store no → Seller sin store access
- Store cargado pero auth no → User confusion
- No hay "ready" signal que indique "app fully initialized"

**Impacto:**
- ⚠️ Sellers ven pantalla vacía while store loads
- ⚠️ ProtectedSellerRoute doesn't know when to allow access
- ⚠️ Race conditions en dashboard load

**Solución:**
- Crear `initialized` flag en authStore
- Set `initialized = true` SOLO cuando todo está listo
- App espera a `initialized` antes de renderizar

---

### 5. NO GLOBAL INITIALIZATION GUARD
**Archivo:** [src/App.tsx](src/App.tsx)
**Severidad:** ALTA

**Problema:**
```tsx
// App.tsx NO tiene:
const { initialized } = useAuthStore();

if (!initialized) {
  return <LoadingScreen />; // ← FALTA ESTO
}

// Result: Components render while auth is being checked
```

**Impacto:**
- ⚠️ Components access `useAuthStore` before it's ready
- ⚠️ Race conditions en routing
- ⚠️ Undefined `user` in protected routes

**Solución:**
- Add `initialized` state to authStore
- Show loading screen until `initialized = true`
- Guarantees all state is ready before routing

---

### 6. LOADING STATES NOT CENTRALIZED
**Archivos Afectados:**
- [src/store/authStore.ts](src/store/authStore.ts) — `authStore.loading`
- [src/store/productStore.ts](src/store/productStore.ts) — `productStore.loading`
- [src/pages/MarketplacePage.tsx](src/pages/MarketplacePage.tsx#L25) — local `loading` state

**Severidad:** MEDIA

**Problema:**
- Cada store/page tiene su propio `loading` state
- No hay "global app loading" state
- Result: UI doesn't know when app is truly ready

**Impacto:**
- ⚠️ User sees "Loading" in multiple places
- ⚠️ Inconsistent loading indicators
- ⚠️ Can't determine "app is ready" globally

**Solución:**
- Create `appInitializing` in authStore
- Track: auth checking, store loading, products loading
- Single source of truth for app state

---

### 7. MARKETPLACE INFINITE LOADING
**Archivo:** [src/pages/MarketplacePage.tsx](src/pages/MarketplacePage.tsx#L20-L60)
**Severidad:** ALTA

**Problema:**
```tsx
useEffect(() => {
  loadMarketplaceData();
}, []); // Empty deps = runs once ✓

// BUT:
// If productStore.loadProducts() also fires from App.tsx
// AND MarketplacePage refetches its own data
// Result: Race condition on stale data
```

**Impacto:**
- ⚠️ Marketplace might show "Loading" while productStore loads
- ⚠️ MarketplacePage doesn't use productStore data
- ⚠️ Duplicate fetches

**Solución:**
- MarketplacePage ONLY consumes productStore data
- Remove local `loadMarketplaceData()` call
- Use `storeService.getAllStores()` + `productStore.products` + `productStore.loading`

---

## 📋 ARCHITECTURE ISSUES

### Issue A: No "Initialized" Signal
- **Current:** Components render while state loads
- **Needed:** Global `initialized` flag
- **Impact:** Prevents race conditions globally

### Issue B: Async State Not Atomic
- **Current:** user loads → then store loads (separate async ops)
- **Needed:** checkAuthStatus + fetchStore in ONE transaction
- **Impact:** Guarantees consistent state

### Issue C: Multiple Sources of Truth
- **Current:** productStore + MarketplacePage both fetch products
- **Current:** authStore + LandingPage have redirect logic
- **Needed:** Single source per concern
- **Impact:** Eliminates data conflicts

### Issue D: No Dependency Stabilization
- **Current:** zustand functions recreate on every render
- **Needed:** useCallback wrapping in hooks
- **Impact:** Prevents infinite loops

---

## ✅ PHASE 1 FIXES (IN ORDER)

### Fix #1: Stabilize App.tsx useEffect [CRITICAL]
- Wrap zustand functions with `useCallback`
- Add `initialized` guard to App.tsx
- Show loading screen while initializing

### Fix #2: Create Global Initialization Flow
- Add `initialized` + `appInitializing` to authStore
- Combine checkAuthStatus + fetchStore atomically
- Only set initialized when ALL ready

### Fix #3: Remove Double-Mount Fetches
- App.tsx calls `loadProducts()` ONCE
- MarketplacePage doesn't refetch
- Only consume store data

### Fix #4: Fix Landing Page Redirect Logic
- Wait for `initialized = true`
- Move redirect logic to landing page ONLY
- Add proper sequencing checks

### Fix #5: Centralize Loading States
- Track `authStore.loading` + `authStore.appInitializing`
- App.tsx respects these flags
- Single loading indicator

### Fix #6: Marketplace Stable Load
- Remove local state from MarketplacePage
- Use productStore data + loading state
- Guarantee stable "marketplace loaded" state

### Fix #7: Test Initialization Flow
- App boots → loading
- Auth checks → not loading
- Products load → not loading
- Marketplace renders stable
- Navigations work without flashing

---

## 🎯 SUCCESS CRITERIA FOR PHASE 1

- ✅ App boots without freezes
- ✅ No infinite loops in console
- ✅ Navigation is smooth (no flashing)
- ✅ Marketplace loads once, stays stable
- ✅ Products load once globally
- ✅ Marketplace never shows "Loading" infinitely
- ✅ Seller can navigate: login → dashboard → marketplace
- ✅ Buyer can navigate: login → marketplace
- ✅ No double-fetch warnings in network tab

---

## 📊 EXPECTED NETWORK FLOW (AFTER FIXES)

```
App mounts
  ↓
checkAuthStatus() ← 1 call
fetchStore() (if seller) ← 1 call
loadProducts() ← 1 call
  ↓
initialized = true
  ↓
LandingPage redirects (or pages render)
  ↓
User sees marketplace/dashboard
  ↓
NO MORE FETCHES (data persisted)
```

**Current Flow (BROKEN):**
```
App mounts
  ↓
checkAuthStatus() → LOOP
loadProducts() → LOOP
  ↓
MarketplacePage mounts
  ↓
loadMarketplaceData() → AGAIN
  ↓
storeService.getAllStores() → AGAIN
  ↓
4+ simultaneous requests
  ↓
Race conditions
```

---

## 🔄 IMPLEMENTATION SEQUENCE

1. **authStore.ts** — Add `initialized` + `appInitializing` flags
2. **authStore.ts** — Wrap functions with `useCallback`
3. **App.tsx** — Add initialization guard + loading screen
4. **App.tsx** — Fix useEffect dependencies
5. **LandingPage.tsx** — Move redirect logic, wait for initialized
6. **MarketplacePage.tsx** — Remove local fetching, use store
7. **Test full flow** — Boot app, navigate, verify stability

---

## ⏱️ ESTIMATED TIME

- Code changes: 30 minutes
- Testing: 30 minutes
- Verification: 30 minutes
- **Total: ~1.5 hours**

---

## 🚀 NEXT STEPS

1. Review this diagnosis
2. Approve fixes sequence
3. Execute fixes one by one
4. Test after each fix
5. Verify against success criteria
6. Move to Phase 2 (AUTH & SESSION STABILITY)

