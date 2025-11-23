# RecetApp - Quick Start Guide

## Instalación Rápida

```bash
# 1. Instalar dependencias
pnpm install

# 2. Iniciar desarrollo
pnpm dev

# 3. Abrir navegador
# http://localhost:3000
```

¡Eso es todo! La app debería estar corriendo.

---

## Comandos Esenciales

### Desarrollo
```bash
pnpm dev          # Inicia servidor dev en http://localhost:3000
```

### Build & Producción
```bash
pnpm build        # Construye para producción
cd app
pnpm start        # Inicia servidor producción
```

### Calidad de Código
```bash
pnpm lint         # ESLint
pnpm format       # Prettier
pnpm type-check   # TypeScript
```

---

## Probar PWA (Instalación)

```bash
# 1. Build de producción
pnpm build

# 2. Iniciar servidor
cd app
pnpm start

# 3. Abrir Chrome/Edge
# http://localhost:3000

# 4. Haz clic en el icono de instalación en la barra de URLs
```

**Nota**: PWA solo funciona en modo producción, no en desarrollo.

---

## Estructura de Archivos Clave

```
RecetApp/
├── app/src/app/page.tsx              # Página principal
├── app/src/components/               # Componentes React
├── app/src/hooks/useRecipes.ts       # Hook de recetas
├── helper/constants/recipes.constants.ts  # 10 recetas
├── helper/types/recipe.types.ts      # Tipos TypeScript
└── app/public/manifest.json          # Config PWA
```

---

## Testing Manual

1. ✅ Abrir app
2. ✅ Click en "¿Qué como hoy?"
3. ✅ Verificar que aparece una receta
4. ✅ Click en "Quiero otra cosa"
5. ✅ Verificar que cambia la receta
6. ✅ Probar en móvil (responsive)
7. ✅ Probar instalación PWA

---

## Troubleshooting

### Error: "Module not found: helper"
```bash
pnpm install
```

### Puerto 3000 ocupado
```bash
# Editar app/.env.local
PORT=3001
```

### Service Worker no funciona
- Solo funciona en producción
- Ejecuta `pnpm build` primero

---

## Próximos Pasos

1. 📖 Lee `PROJECT_SUMMARY.md` para visión completa
2. 📋 Revisa `TODO.md` para pendientes
3. 🎨 Genera iconos siguiendo `ASSETS.md`
4. 🚀 Deploy siguiendo `INSTALL.md`

---

## Contacto Rápido

- Instalación completa: `INSTALL.md`
- Resumen del proyecto: `PROJECT_SUMMARY.md`
- Lista de tareas: `TODO.md`
- Generar assets: `ASSETS.md`
- Historial: `CHANGELOG.md`

---

**¿Listo para cocinar?** 🍳
