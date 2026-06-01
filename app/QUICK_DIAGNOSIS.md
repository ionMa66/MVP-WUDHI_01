# ⚡ DIAGNÓSTICO RÁPIDO - 3 PASOS

## Error Que Ves
```
❌ 404 Not Found
❌ 400 Bad Request  
❌ No store found. Cannot create product.
```

---

## PASO 1: ¿Existe el proyecto Supabase?

**Abre esta URL en el navegador:**
```
https://app.supabase.com/projects
```

**Busca:** `cyisfqabhcaodvyobmjg`

- ✅ **Lo ves en la lista** → Proyecto existe, ir al PASO 2
- ❌ **NO lo ves** → Proyecto fue ELIMINADO o NUNCA SE CREÓ
  - Solución: Crear nuevo proyecto y actualizar .env.local

---

## PASO 2: ¿Las tablas existen?

**En Supabase dashboard:**
1. Click al proyecto
2. Left sidebar → "SQL Editor"
3. Click "New Query"
4. Pega:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

**Ejecuta (Ctrl+Enter)**

**Resultado esperado:**
```
✅ profiles
✅ products
✅ stores
```

- ✅ **Ves las 3 tablas** → Ir al PASO 3
- ❌ **Ves 0-2 tablas** → Falta crear tablas
  - Solución: Ejecutar SQL de SUPABASE_SETUP.md

---

## PASO 3: ¿Las políticas RLS están OK?

**En Supabase dashboard:**
1. Left sidebar → "Authentication"
2. Tab → "Policies"
3. Busca estas políticas:

**Para `profiles` table:**
- [ ] "Users can read their own profile"
- [ ] "Users can update their own profile"
- [ ] "Users can insert their own profile" (CRÍTICA)

**Para `stores` table:**
- [ ] "Anyone can read stores"
- [ ] "Sellers can create their own store"

**Para `products` table:**
- [ ] "Anyone can read products"
- [ ] "Sellers can create products in their store"

**Resultado:**
- ✅ **Ves todas las políticas** → Supabase está bien configurado
- ❌ **Falta alguna** → Crear faltantes
  - Solución: Ejecutar SQL de SUPABASE_SETUP.md

---

## SI FALTA CREAR POLÍTICAS

**Para `profiles` INSERT (CRÍTICO para signup):**

1. Authentication → Policies
2. Click "profiles" table
3. Click "+ New Policy"
4. Nombre: "Users can create own profile"
5. Tipo: "INSERT"
6. Expression:
```sql
auth.uid() = id
```
7. Save

**Para `stores` INSERT:**

1. Click "+ New Policy"
2. Nombre: "Sellers can create their own store"
3. Tipo: "INSERT"
4. Expression:
```sql
auth.uid() = owner_id
```
5. Save

**Para `products` INSERT:**

1. Click "+ New Policy"
2. Nombre: "Sellers can create products in their store"
3. Tipo: "INSERT"
4. Expression:
```sql
EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = store_id
  AND stores.owner_id = auth.uid()
)
```
5. Save

---

## RESUMEN RÁPIDO

```
❌ 404 + 400   → Proyecto no existe
❌ Tablas no existen → Crear SQL
❌ Políticas falta → Crear políticas
✅ Todo existe → Problema en app code
```

---

## SIGUIENTE

Después de verificar los 3 pasos:
1. Guarda cambios en Supabase
2. En terminal: `npm run dev`
3. Intenta signup nuevamente
4. Si aún hay errores, reporta exact error message

