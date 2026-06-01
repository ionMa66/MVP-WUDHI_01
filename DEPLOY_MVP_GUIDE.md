# 🚀 WUDHI MVP - GUÍA DE DEPLOY

## Estado del Proyecto
- ✅ Build exitoso (`npm run build`)
- ✅ Landing page estable con estados limpios
- ✅ Marketplace funcional
- ✅ Dashboard seller MVP operativo
- ✅ Autenticación con Supabase configurada

---

## 📋 CHECKLIST DE DEPLOY

### 1. Validar Supabase Setup

#### Base de datos - Tablas necesarias
```sql
-- Ya deben existir en Supabase
- profiles (users)
- stores (seller tiendas)
- products (catálogo)
```

#### Row Level Security (RLS) mínimo
```sql
-- profiles: readable by all, writable by owner
-- stores: readable by all, writable by owner
-- products: readable by all, writable by owner
```

✅ **Acción**: Verificar que todas las tablas existen en Supabase
- [ ] Ir a https://app.supabase.com → Tu proyecto
- [ ] SQL Editor
- [ ] Verificar que existen: profiles, stores, products


### 2. Variables de Entorno

```bash
# Necesario para Render deployment
VITE_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

✅ **Acción**: Copiar desde Supabase
- [ ] Ir a Supabase Settings → API
- [ ] Copiar Project URL
- [ ] Copiar Anon Key (public)
- [ ] Guardar en Render environment variables


### 3. Configurar Render para SPA

Render necesita saber que es una Single Page App (SPA):

#### Usando Render Web Service:
1. **Build Command**: `npm install && npm run build`
2. **Start Command**: `npm run preview` O usar servidor estático
3. **Publish Directory**: `dist`

#### Más seguro - Usar Node.js + servidor estático:
```bash
# En package.json, agregar:
{
  "scripts": {
    "start": "npm run build && node server.js"
  }
}
```

Crear `server.js`:
```javascript
import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'dist')));

// SPA fallback - importante para React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Wudhi running on port ${PORT}`);
});
```

✅ **Acción Recomendada**: Usar Node.js server (más confiable)
- [ ] Crear `server.js` en raíz del proyecto
- [ ] Agregar `"start": "npm run build && node server.js"` a package.json
- [ ] Testear localmente: `npm start`


### 4. Deploy en Render.com

#### Paso 1: Crear cuenta y conectar GitHub
1. Ir a https://render.com
2. Sign up con GitHub
3. Autorizar acceso a tus repos

#### Paso 2: Crear nuevo Web Service
1. Click "New +" → Web Service
2. Conectar repo (W-inc o como se llame)
3. Configurar:
   - **Name**: `wudhi-marketplace`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Publish Directory**: `dist`
   - **Node Version**: `20.x` (recomendado)

#### Paso 3: Environment Variables
En Render dashboard:
1. Environment → Add Environment Variable
2. Agregar variables:
   ```
   VITE_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
   ```

⚠️ **Importante**: Variable names deben empezar con `VITE_PUBLIC_` para que sean accesibles en el cliente

#### Paso 4: Deploy
1. Click "Create Web Service"
2. Render automáticamente deployará desde main branch
3. Esperar ~5-10 minutos
4. URL pública se mostrará en dashboard (ej: `https://wudhi-marketplace.onrender.com`)

✅ **Acción**:
- [ ] Crear Web Service en Render
- [ ] Configurar variables de entorno
- [ ] Deploy automático


### 5. Validar Deploy

#### Después que Render termine:
1. Ir a URL pública (ej: `https://wudhi-marketplace.onrender.com`)
2. Validar que cargan:
   - [ ] Home/Landing (sin parpadeos)
   - [ ] Marketplace
   - [ ] Sign up / Sign in (funciona Supabase auth)
   - [ ] Crear tienda (seller flow)
   - [ ] Dashboard (si logueado como seller)

#### Test completo:
```bash
1. [ ] Abrir en navegador privado/incógnito
2. [ ] Sign up nuevo usuario
3. [ ] Verificar email (si está habilitado)
4. [ ] Seleccionar rol "seller"
5. [ ] Crear tienda
6. [ ] Crear producto
7. [ ] Logout
8. [ ] Loguearse como buyer
9. [ ] Ver marketplace
10. [ ] Búsqueda funciona
```

✅ **Resultado esperado**: Todas las funciones básicas operativas sin errores


### 6. Monitoreo Post-Deploy

#### En Render Dashboard:
- [ ] Revisar Logs si hay errores
- [ ] Asegurar que app reinicia correctamente
- [ ] Monitor uptime/status

#### Bugs comunes:
- **"Cannot GET /"** → SPA fallback no configurado (revisar server.js)
- **Supabase error 401** → Variables de entorno incorrectas
- **Blank page** → Build falló, revisar Logs en Render
- **"Module not found"** → Falta instalar dependencias (npm install)


---

## 📊 RESUMEN RÁPIDO

| Componente | Estado | Deploy |
|-----------|--------|--------|
| Landing | ✅ Estable | Render SPA |
| Marketplace | ✅ Funcional | Render SPA |
| Dashboard | ✅ MVP | Render SPA |
| Auth | ✅ Supabase | Credenciales env vars |
| Database | ✅ Postgres | Supabase hosted |
| File Storage | ✅ Ready | Supabase Storage |

---

## 🎯 PRÓXIMAS FASES (NO INCLUIDAS EN MVP)

Congeladas para este MVP:
- ❌ Analytics
- ❌ Órdenes/Checkout
- ❌ Pagos
- ❌ Admin dashboard
- ❌ Reviews/ratings
- ❌ Mensajería

**Estas fases se implementarán en versiones futuras sin tocar arquitectura actual.**

---

## ✅ DEPLOY EXITOSO SIGNIFICA

🟢 App funciona en producción  
🟢 Landing atractiva y responsive  
🟢 Marketplace con búsqueda  
🟢 Sellers pueden crear tienda + productos  
🟢 Buyers pueden ver catálogo  
🟢 Auth con Supabase funcional  
🟢 URL pública accesible 24/7  

---

**Contacto de soporte en Render**: Ir a https://render.com/support si hay issues de deploy
