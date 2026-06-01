# 🔴 LOS 3 ERRORES EXPLICADOS

## Error 1: 404 Not Found
```
cyisfqabhcaodvyobmjg.supabase.co/auth/v1/token
```

**¿Qué significa?**
- El endpoint `/auth/v1/token` de Supabase NO responde
- Causa: Proyecto Supabase no existe, está pausado, o fue eliminado

**¿Cómo se arregla?**
1. Verifica en https://app.supabase.com que el proyecto existe
2. Si no existe → Crear nuevo proyecto
3. Actualiza .env.local con nueva URL y ANON_KEY

---

## Error 2: 400 Bad Request
```
cyisfqabhcaodvyobmjg.supabase.co/auth/v1/token?grant_type=password
```

**¿Qué significa?**
- Supabase rechaza las credenciales de login
- Causa: La ANON_KEY en .env.local es inválida o incorrecta

**¿Cómo se arregla?**
1. Abre Supabase dashboard → Settings → API
2. Copia **exactamente** la "anon (public)" key
3. Actualiza en .env.local: `VITE_SUPABASE_ANON_KEY=...`
4. Reinicia: `npm run dev`

---

## Error 3: "No store found. Cannot create product."
```
ProductModal.tsx:56 No store found. Cannot create product.
```

**¿Qué significa?**
- El usuario intentó crear producto pero `authStore.store === null`
- Causa RAÍZ: Los errores 404 y 400 impiden que el usuario se autentique

**¿Por qué?**
```
Intenta signup
  ↓
404/400 bloquearon auth
  ↓
authStore nunca se llenó con user
  ↓
authStore.fetchStore() nunca corrió
  ↓
authStore.store = null
  ↓
ProductModal rechaza crear producto
```

**¿Cómo se arregla?**
- Arregla los errores 404 y 400 primero
- Una vez que auth funcione, el store se cargará
- Luego podrás crear productos

---

## 📋 LA CADENA COMPLETA

```
SIGNUP FALLA (404/400)
   ↓
User no está autenticado
   ↓
authStore.user = null
   ↓
authStore.store no se puede obtener
   ↓
authStore.store = null
   ↓
ProductModal ve "No store found"
   ↓
❌ No puedes crear productos
```

---

## ✅ FLUJO CUANDO FUNCIONA

```
SIGNUP EXITOSO
   ↓
authStore.user = { id, email, ... }
   ↓
authStore.fetchStore(user.id)
   ↓
authStore.store = { id, owner_id, ... }
   ↓
Dashboard muestra ProductModal sin error
   ↓
Click "Nuevo Producto" → Funciona
   ↓
✅ Producto creado
```

---

## 🎯 QUÉ REVISAR YA

### Opción A: Proyecto bien configurado
Si en Supabase ves:
- ✅ Usuarios en Authentication → Users
- ✅ Tablas en SQL: profiles, stores, products
- ✅ Policies en Authentication → Policies

→ El problema está en el código de la app
→ Necesito revisar auth.service.ts y authStore.ts

### Opción B: Proyecto NO configurado
Si en Supabase:
- ❌ Proyecto no existe
- ❌ Tablas no existen
- ❌ Policies no existen

→ Sigue QUICK_DIAGNOSIS.md para crear todo

---

## 📍 PRÓXIMO PASO

**Dime si:**
1. ¿El proyecto Supabase existe en app.supabase.com?
2. ¿Las tablas existen? (ejecuta SQL en QUICK_DIAGNOSIS.md)
3. ¿Las policies existen?

Basado en tu respuesta, sabemos si arreglamos Supabase o la app.
