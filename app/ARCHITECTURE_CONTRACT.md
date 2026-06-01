# 🔵 WUDHI — ARCHITECTURE CONTRACT (PRODUCTION-GRADE)

## ⚙️ 1. PRINCIPIOS INVIOLABLES

### 1.1 The Golden Rule
> **La UI nunca puede crear estado, solo consumirlo**

- ❌ `useState` para datos globales
- ❌ `useEffect` para fetch
- ❌ Derivación de estado en componentes
- ✅ Consumir store state directamente
- ✅ Acciones síncronas (setSearchQuery, logout)
- ✅ Effects solo para guards/redirects

### 1.2 Data Flow (Unidireccional)
```
Supabase ─→ Service Layer ─→ Store ─→ Hook ─→ Component Render
                    ↑_________________________________|
                            (nunca hacia atrás)
```

---

## 🏗️ 2. ARQUITECTURA EN 3 CAPAS

### LAYER 1: DATA LAYER (Stores)
**Responsabilidad:** Único orígenes de verdad por dominio

| Store | Domain | State Type | Init? |
|-------|--------|-----------|-------|
| authStore | Session + User + Roles | Traditional + AsyncState-ish | Yes ✅ |
| productStore | Global Products | AsyncState<Product[]> | Yes ✅ |
| storeStore | All Stores | AsyncState<Store[]> | Yes ✅ |

**Regla:** 
- Habla SOLO con Supabase via services/
- NO lógica de UI
- NO routing logic
- AsyncState transitions: loading → ready/empty/error

### LAYER 2: ORCHESTRATION LAYER (App.tsx)
**Responsabilidad:** Sincronización de bootstrap

```typescript
useEffect(() => {
  await authStore.init()         // 1️⃣  Session check
  await productStore.init()      // 2️⃣  Global data
  await storeStore.init()        // 3️⃣  Metadata
  // appReady = true
})
```

**Regla:**
- ❌ Nada más
- ❌ No fetch de datos
- ❌ No lógica condicional
- ✅ Solo await para init(), check appReady

### LAYER 3: PRESENTATION LAYER (Pages/Components)
**Responsabilidad:** Render puro basado en estado

```typescript
const { state } = useStore()
switch(state.status) {
  case 'loading': return <Spinner />
  case 'error': return <Error message={state.error} />
  case 'empty': return <EmptyState />
  case 'ready': return <Render data={state.data} />
}
```

**Regla:**
- ❌ Derivación: `data?.length === 0`
- ❌ Inferencia: `if (!data) return ...`
- ❌ Flags combinados: `loading || !data`
- ✅ Explícito: `state.status`
- ✅ Determinista: nunca ambiguo

---

## 🎯 3. ASYNCSTATE CONTRACT

### 3.1 Definition (Discriminated Union)
```typescript
type AsyncState<T> = 
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'empty' }
  | { status: 'error'; error: string }
```

### 3.2 Transitions (REQUIRED)
Cada store.init() DEBE transicionar:

```
loading ──┬─→ ready (si data.length > 0)
          ├─→ empty (si data.length === 0)
          └─→ error (si error)
```

### 3.3 Render Guarantee
```typescript
// Compilador FUERZA todos los casos:
switch(state.status) {
  case 'loading': ...  // Obligatorio
  case 'ready': ...    // Obligatorio
  case 'empty': ...    // Obligatorio
  case 'error': ...    // Obligatorio
}
```

---

## 🚫 4. ANTI-PATTERNS (PROHIBIDOS)

### ❌ Pattern 1: useEffect con Fetch
```typescript
// ❌ PROHIBIDO
useEffect(() => {
  const { data } = await supabase.from('products').select('*')
  setProducts(data)
}, [])
```

**Razón:** Data fetching es responsabilidad del store, no del componente.

**Fix:** `const { state } = useProductStore()`

---

### ❌ Pattern 2: Derived Truth en UI
```typescript
// ❌ PROHIBIDO
const isLoading = !data || loading
const isEmpty = data?.length === 0
if (isEmpty) return <Empty />
```

**Razón:** Lógica booleana oculta estados inválidos.

**Fix:**
```typescript
switch(state.status) {
  case 'empty': return <Empty />
}
```

---

### ❌ Pattern 3: Múltiples Flags
```typescript
// ❌ PROHIBIDO
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)
const [data, setData] = useState(null)
// Permite: loading=true && error=true (imposible)
```

**Razón:** Estados mutuamente exclusivos permiten combinaciones inválidas.

**Fix:** `state: AsyncState<T>` fuerza estados válidos.

---

### ❌ Pattern 4: useEffect para Redirects
```typescript
// ❌ PROHIBIDO (si hay lógica de negocio)
useEffect(() => {
  if (user?.role === 'seller' && store?.id) {
    navigate('/dashboard')
  }
}, [user?.role, store?.id])
```

**Razón:** Efectos secundarios ocultos en componentes.

**Fix:** 
```typescript
// ✅ OK como guard simple
if (isAuthenticated && user?.role === 'seller') {
  return <Navigate to="/dashboard" replace />
}
```

---

### ❌ Pattern 5: Sincronización Manual entre Stores
```typescript
// ❌ PROHIBIDO
useEffect(() => {
  if (products.loaded && stores.loaded) {
    setMarketplaceReady(true)
  }
}, [products.loaded, stores.loaded])
```

**Razón:** App.tsx orquesta la sincronización.

**Fix:** `appReady = initialized && productsInitialized && storesInitialized`

---

## ✅ 5. PATRONES CORRECTOS (OBLIGATORIOS)

### ✅ Pattern 1: Pure Components
```typescript
export function ProductCard({ product }: { product: Product }) {
  return (
    <div>
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={() => navigate(`/product/${product.id}`)}>
        Ver
      </button>
    </div>
  )
}
```

**Regla:** Input props, output JSX. Nada más.

---

### ✅ Pattern 2: AsyncState Switch Render
```typescript
export function ProductList() {
  const { state } = useProductStore()

  return (
    <div>
      {state.status === 'loading' && <Spinner />}
      {state.status === 'error' && <Error msg={state.error} />}
      {state.status === 'empty' && <EmptyState />}
      {state.status === 'ready' && (
        <div>
          {state.data.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}
```

**Regla:** Explícito, seguro de tipos, sin ambigüedad.

---

### ✅ Pattern 3: Store Actions
```typescript
export const useUIStore = create(set => ({
  searchQuery: '',
  setSearchQuery: (q: string) => set({ searchQuery: q }),
}))

// En componente:
const { searchQuery, setSearchQuery } = useUIStore()
<input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
```

**Regla:** Acciones síncronas son OK. Son efectos locales.

---

### ✅ Pattern 4: Guard Effects (Rare)
```typescript
if (!appReady) return null  // ✅ OK: gate


if (!initialized) return null  // ✅ OK: guard


if (!isAuthenticated) return <Navigate to="/" />  // ✅ OK: redirect
```

**Regla:** Solo para guards simples, no lógica de negocio.

---

## 🔐 6. ENFORCEMENT (ESLint Rules)

### Rule 1: No useEffect with Fetch
```javascript
// eslint-disable-next-line no-restricted-syntax
// Pattern: useEffect(() => { ... fetch(...) ... })
"no-restricted-syntax": [
  "error",
  {
    "selector": "CallExpression[callee.name='useEffect'] CallExpression[callee.name='fetch']",
    "message": "Fetch belongs in stores, not components"
  }
]
```

---

### Rule 2: No useState for Global Data
```javascript
// eslint-disable-next-line no-restricted-syntax
// Pattern: useState(...data...)
// Check: if name contains 'products', 'stores', 'items' → error
"no-restricted-syntax": [
  "error",
  {
    "selector": "CallExpression[callee.name='useState']",
    "message": "Global data is in stores. Use useXxxStore() instead"
  }
]
```

---

### Rule 3: Mandatory switch(state.status)
```javascript
// Check: if using AsyncState and rendering, must have switch
// Suggested: Use exhaustive check
"@typescript-eslint/switch-exhaustiveness-check": "error"
```

---

## 📊 7. APP READY CONTRACT

```typescript
// ATOMIC definition
const appReady = 
  authStore.initialized && 
  productStore.initialized && 
  storeStore.initialized

// Usage in App.tsx
if (!appReady) {
  return <Spinner />  // Prevent premature renders
}

// Routes render ONLY if appReady = true
<Routes>
  <Route path="/" element={<LandingPage />} />
  ...
</Routes>
```

**Invariants:**
- ❌ Never render routes before appReady
- ❌ Never render routes before all stores initialized
- ✅ All stores initialized in sequence: auth → products → stores

---

## 🧪 8. TESTING GUARANTEES

### Determinism
```typescript
// Given: store.init() returns state.status = 'ready'
// Then: UI renders data without flicker
// And: No race conditions from async operations
```

### Consistency
```typescript
// Given: Multiple pages open at same time
// Then: All see identical productStore.state
// And: No sync issues between pages
```

### Scalability
```typescript
// Given: 10K products loaded
// Then: UI performance unaffected
// And: Switch-based render is O(1) on status
```

---

## 📝 9. CHECKLIST PARA NUEVAS FEATURES

Cuando agregues una nueva feature:

- [ ] ¿Necesita datos globales? → Crear store con AsyncState
- [ ] ¿La página es pure view? → Switch(state.status) render
- [ ] ¿Hay useEffect con fetch? → ❌ Mover a store.init()
- [ ] ¿Hay useState para datos? → ❌ Usar store state
- [ ] ¿Hay lógica de negocio en componente? → ❌ Mover a store action
- [ ] ¿Compila sin TS errors? → ✅ Merge

---

## 🎯 10. RESULTADO FINAL

Con este contrato logras:

✅ **Determinismo:** Estado explícito, render predecible  
✅ **Escalabilidad:** Crece sin romper arquitectura  
✅ **Mantenibilidad:** Reglas claras, fácil onboarding  
✅ **Testability:** Pure functions, inputs/outputs definidos  
✅ **Performance:** No race conditions, renders optimizados  
✅ **Debugging:** Estado centralizado, fácil de inspeccionar  

**Conclusion:** Wudhi es un sistema estructurado, no "React app con hooks desordenados."

---

## 📞 PREGUNTAS FRECENTES

**Q: ¿Puedo usar useEffect para X?**  
A: Solo si es un guard simple (redirect, gate). Si trae datos, va en store.

**Q: ¿Puedo tener useState local?**  
A: Sí, para UI local (form inputs, toggles). NO para datos globales.

**Q: ¿Qué pasa si un store.init() falla?**  
A: state.status = 'error', initialized = true. UI lo maneja en switch.

**Q: ¿Cómo debuggeo estado?**  
A: Redux DevTools + Zustand middleware. Ver store state en inspector.

**Q: ¿Puedo agregar otro store?**  
A: Sí, seguir patrón: state: AsyncState<T>, init(), initialized flag.

---

**Version:** 1.0  
**Date:** May 31, 2026  
**Status:** FROZEN ❄️ (No más cambios estructurales)
