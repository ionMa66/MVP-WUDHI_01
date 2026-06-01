# WUDHI – Marketplace MVP

## 📌 Descripción del proyecto

WUDHI es un marketplace funcional desarrollado como MVP académico, diseñado para simular una plataforma real de comercio digital con separación de roles, autenticación, gestión de tienda y publicación de productos.

El objetivo del proyecto no es únicamente visual, sino estructural: construir un sistema completo con flujo de negocio realista, persistencia de datos y despliegue en producción.

---

## 🚀 Link en producción

🔗https://wudhi-p6a8.onrender.com

---

## 🧠 Problema que resuelve

El proyecto simula un ecosistema donde:

- Usuarios pueden registrarse como **vendedores o compradores**
- Los vendedores pueden crear una tienda digital
- Los vendedores pueden publicar productos
- Los compradores pueden explorar un marketplace global

Esto modela un flujo real de e-commerce moderno.

---

## 🏗️ Arquitectura general

### Frontend
- React + Vite
- TypeScript
- Estado global con stores
- Routing por roles

### Backend / Servicios
- Supabase (Backend as a Service)
  - Authentication
  - Database (PostgreSQL)
  - Storage (imágenes de productos)

### Deploy
- Render (Static Site)
- Build de producción con Vite (`dist`)

---

## 🔐 Sistema de autenticación y roles

El sistema maneja dos roles principales:

### 👤 seller
- Puede crear una tienda
- Puede publicar productos
- Accede a dashboard de gestión

### 👤 customer
- Accede al marketplace
- Visualiza productos globales

El sistema asegura separación de acceso mediante rutas protegidas.

---

## 🏪 Flujo funcional del vendedor

1. Registro como seller
2. Creación de tienda
3. Acceso a dashboard
4. Creación de productos
5. Publicación en marketplace global

---

## 🛒 Marketplace

- Vista global de productos
- Sin restricciones por usuario
- Consumo directo desde base de datos
- Actualización en tiempo real tras creación

---

## 📊 Estado del proyecto (MVP)

✔ Autenticación completa  
✔ Roles diferenciados  
✔ Creación de tiendas  
✔ Creación de productos  
✔ Dashboard por ownership  
✔ Marketplace global funcional  
✔ Deploy en producción  

---

## 🧱 Decisiones técnicas importantes

- Se eligió Supabase para reducir complejidad de backend y permitir enfoque en arquitectura frontend.
- Se usa Vite por performance en build y desarrollo.
- Se implementa separación clara entre lógica de negocio y UI.
- Se priorizó flujo funcional sobre features superficiales.

---

## ⚠️ Limitaciones conocidas

- No incluye sistema de pagos real
- No incluye validación avanzada de inventario
- No incluye sistema de envíos
- Backend limitado a Supabase (no microservicios)

Estas decisiones fueron intencionales para mantener el alcance como MVP funcional.

---

## 🎯 Valor académico

Este proyecto demuestra:

- Diseño de arquitectura full-stack moderna
- Manejo de estado global en frontend
- Implementación de roles y control de acceso
- Integración con backend cloud (Supabase)
- Deploy en entorno real de producción

---

## 👨‍💻 Autor

WUDHI Project – MVP académico de marketplace funcional
