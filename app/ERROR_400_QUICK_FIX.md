# ⚡ DIAGNÓSTICO RÁPIDO - ERROR 400 ESPECÍFICO

## Estado Actual

```
✅ Schema de BD: OK (profiles, stores, products)
✅ Código de app: OK (signup/login está bien)
❌ Auth 400 error: BLOQUEADO
```

## Error 400 = Supabase rechaza credenciales

**Causas más probables:**
1. Email/Password auth NO está habilitado en Supabase
2. ANON_KEY expiró o es inválida
3. Supabase project está en "free tier" con limitaciones

---

## 🔧 VERIFICACIÓN EN SUPABASE

### PASO 1: Email/Password Provider

**En Supabase dashboard:**
1. Left sidebar: `Authentication`
2. Click tab: `Providers`
3. Busca `Email`

**¿Qué debería ver?**
```
Email                [Toggle switch - debe estar VERDE/ON]
```

**Si está GRIS (deshabilitado):**
- Click en el toggle para encenderlo
- Guardar cambios
- Esperar 30 segundos

**Si no ves Email en la lista:**
- Scroll down
- O busca con Ctrl+F

---

### PASO 2: Verificar ANON_KEY válida

**En Supabase dashboard:**
1. Left sidebar: `Settings`
2. Click: `API`
3. Section: `Project API Keys`

**Ves 3 claves:**
- `Service Role` (NO usar aquí)
- `anon (public)` ← **ESTA**
- `realtime` (NO usar aquí)

**Copia `anon (public)` key**

**En tu `.env.local`:**
```
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

**¿Coincide con Supabase?**
- ✅ Sí → OK
- ❌ No → Actualiza
- ❌ La tuya está vacía → Cópiala YA

---

### PASO 3: Guardar y reiniciar

```bash
# En terminal (carpeta del proyecto)

# 1. Guarda .env.local cambios
# (asume que ya lo hiciste)

# 2. Mata npm
Ctrl+C

# 3. Limpia node_modules cache
rm -r node_modules/.vite

# 4. Reinicia
npm run dev

# 5. Abre http://localhost:5173
# 6. Signup página
# 7. Intenta signup
```

---

## 🧪 TEST DIRECTO EN CONSOLE

**Si aún hay error 400:**

Abre DevTools → Console → Pega:

```javascript
const testEmail = 'test' + Date.now() + '@example.com';
const testPass = 'Test123!@#Password';

console.log('Testing signup with:', testEmail);

fetch('https://cyisfqabhcaodvyobmjg.supabase.co/auth/v1/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5aXNmcWFiaGNhb2R2eW9ibWpnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNzc2ODksImV4cCI6MjA5NDg1MzY4OX0.wJk6iaPt186e8JltEW0x5JPaF0IAyd9R4P7wNlsp-8k',
  },
  body: JSON.stringify({
    email: testEmail,
    password: testPass,
  })
})
.then(r => {
  console.log('Status:', r.status);
  return r.json();
})
.then(d => {
  console.log('Response:', d);
  if (d.user) {
    console.log('✅ SUCCESS: User created:', d.user.id);
  } else if (d.error) {
    console.error('❌ ERROR:', d.error.message || d.error);
  }
})
.catch(e => console.error('Network error:', e));
```

**Qué esperar:**
- ✅ `Status: 200` + `"✅ SUCCESS"` → Auth funciona
- ❌ `Status: 400` + error → Email/Password auth está deshabilitado
- ❌ `Status: 400` + "Too many requests" → Rate limit (espera 1 min)

---

## 📋 CHECKLIST DE VERIFICACIÓN

```
EN SUPABASE DASHBOARD:

[ ] Settings → API → Tienes ANON_KEY visible?
[ ] ANON_KEY copiada y pegada en .env.local?
[ ] Authentication → Providers → Email está HABILITADO (verde)?
[ ] El proyecto Status es ACTIVE (no Paused o Deleted)?

EN TU APP:

[ ] .env.local guardado
[ ] Terminal: Ctrl+C (mataste npm)
[ ] Terminal: npm run dev
[ ] DevTools Console: Corriste test de fetch?

TEST RESULT:

[ ] Fetch test retorna 200 OK?
[ ] Signup página funciona?
[ ] Puedes crear usuario?
```

---

## 🚨 SI TODAVÍA NO FUNCIONA

Reporta exactamente qué ves:

```
1. En DevTools Console (fetch test):
   - ¿Qué Status code?
   - ¿Qué error message?

2. En ANON_KEY:
   - ¿Empieza con: eyJhbGciOi...?
   - ¿Tiene más de 200 caracteres?

3. En Supabase Authentication:
   - ¿Ves Email en Providers?
   - ¿Está de color VERDE?
   - ¿O está GRIS?

4. En proyecto Supabase:
   - ¿Status es ACTIVE?
   - ¿O dice Paused/Deleted?
```

Basado en eso, sabemos qué arreglar.

---

## 📝 PRÓXIMO PASO

1. **Verifica Email/Password está habilitado**
2. **Verifica ANON_KEY coincide**
3. **Reinicia npm run dev**
4. **Prueba fetch en console**
5. **Reporta resultado exacto**

