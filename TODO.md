# TODO - Pendientes para MVP v1.0

## Estado Actual: CORE IMPLEMENTADO ✅

El núcleo de la aplicación está funcional. Lo siguiente es para mejorar y completar el MVP.

---

## Pendientes Críticos (Antes de Producción)

### 1. Iconos PWA
- [ ] Generar icon-192x192.png
- [ ] Generar icon-512x512.png
- [ ] Generar favicon.ico (reemplazar placeholder actual)
- [ ] Generar apple-touch-icon.png

**Herramientas sugeridas**:
- [Favicon Generator](https://realfavicongenerator.net/)
- [PWA Asset Generator](https://github.com/elegantapp/pwa-asset-generator)

### 2. Testing Básico
- [ ] Probar instalación PWA en Android
- [ ] Probar instalación PWA en iOS
- [ ] Probar funcionamiento offline
- [ ] Verificar que todas las recetas se muestren correctamente
- [ ] Probar en diferentes tamaños de pantalla

### 3. Integración de Publicidad
- [ ] Decidir proveedor de ads (Google AdSense, AdMob para PWA, etc.)
- [ ] Reemplazar placeholder de publicidad con código real
- [ ] Configurar ads responsivos
- [ ] Testing de visualización de ads

### 4. Optimizaciones
- [ ] Optimizar imágenes si se agregan
- [ ] Verificar performance con Lighthouse
- [ ] Asegurar score PWA > 90
- [ ] Testing de accesibilidad (A11y)

---

## Mejoras Opcionales (Nice to Have)

### UX/UI
- [ ] Agregar animaciones sutiles al cambiar recetas
- [ ] Mejorar transiciones entre estados
- [ ] Agregar toast notifications (opcional)
- [ ] Dark mode automático según preferencias del sistema

### Funcionalidad
- [ ] Analytics básicos (Google Analytics o similar)
- [ ] Botón para compartir receta en redes sociales
- [ ] Opción de imprimir receta
- [ ] Contador de veces que se mostró cada receta (localStorage)

### SEO
- [ ] Generar sitemap.xml
- [ ] Mejorar meta tags para redes sociales (Open Graph, Twitter Cards)
- [ ] Agregar structured data (Schema.org) para recetas

---

## Pasos para Deploy

### Opción 1: Vercel (Recomendado para Next.js)
1. [ ] Crear cuenta en Vercel
2. [ ] Conectar repositorio Git
3. [ ] Configurar variables de entorno (si las hay)
4. [ ] Deploy automático

### Opción 2: Netlify
1. [ ] Crear cuenta en Netlify
2. [ ] Conectar repositorio
3. [ ] Configurar build command: `pnpm build`
4. [ ] Deploy

### Opción 3: Self-hosted
1. [ ] Configurar servidor (VPS, etc.)
2. [ ] Instalar Node.js y pnpm
3. [ ] Configurar proceso PM2 o similar
4. [ ] Configurar Nginx como reverse proxy
5. [ ] Configurar SSL con Let's Encrypt

---

## Post-MVP (Versión 2.0 - Según PRD)

- [ ] Backend con Node.js + Express + PostgreSQL
- [ ] Login con Google
- [ ] Sistema de favoritos sincronizado
- [ ] Panel de administración de recetas
- [ ] Más de 10 recetas desde base de datos
- [ ] Categorías y filtros

---

## Versión 3.0 (Según PRD)

- [ ] Modelo freemium (Free + Premium)
- [ ] Integración con IA para recetas personalizadas
- [ ] Sistema de suscripciones
- [ ] Recetas basadas en ingredientes disponibles
- [ ] Planes semanales de comidas

---

## Comandos Útiles

```bash
# Instalar dependencias
pnpm install

# Desarrollo
pnpm dev

# Build producción
pnpm build

# Verificar tipos
pnpm type-check

# Linting
pnpm lint

# Testing (cuando se implementen)
pnpm test
```

---

**Última actualización**: 2025-11-20
**Versión actual**: 1.0.0-beta
