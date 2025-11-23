# Changelog

Todos los cambios notables del proyecto RecetApp serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

### Agregado - 2025-11-20
- Estructura base del monorepo con pnpm workspace
- Configuración inicial del proyecto (package.json, tsconfig, eslint, prettier)
- CHANGELOG.md para tracking de cambios
- README.md con documentación del proyecto
- .gitignore configurado para Node.js y Next.js

#### Helper Package
- Tipos TypeScript para Recipe y RecipeFilters
- Constantes con 10 recetas iniciales del MVP
- Recetas incluidas:
  1. Pasta con Salsa de Tomate
  2. Ensalada César Simple
  3. Tortilla de Papas
  4. Arroz Frito con Vegetales
  5. Pollo al Limón
  6. Tostadas con Palta y Huevo
  7. Sopa de Fideos Rápida
  8. Quesadillas de Queso
  9. Wok de Vegetales
  10. Omelette de Jamón y Queso

#### App Next.js PWA
- Configuración de Next.js 14 con App Router
- Configuración de PWA con @next/pwa
- Tailwind CSS configurado con tema personalizado
- Manifest.json para instalación PWA
- Service Worker automático (next-pwa)

#### Componentes UI (Atomic Design)
- **Atoms**: Button, Card (con CardHeader, CardTitle, CardContent)
- **Molecules**: RecipeCard, EmptyState
- Componentes totalmente tipados con TypeScript
- Diseño responsive y accesible

#### Pantalla Principal
- Dashboard con branding de RecetApp
- Botón principal "¿Qué como hoy?"
- Sistema de recetas aleatorias con hook useRecipes
- Botón "Quiero otra cosa" para cambiar receta
- EmptyState para estado inicial
- RecipeCard mostrando título, tiempo, ingredientes e instrucciones
- Espacio reservado para publicidad (placeholder)
- Footer con versión

#### Hooks y Utilidades
- useRecipes: Hook para gestión de recetas aleatorias
- utils.ts: Funciones helper para clases CSS y selección aleatoria

#### Documentación Completa
- README.md: Descripción general del proyecto
- INSTALL.md: Guía completa de instalación y desarrollo
- QUICK_START.md: Guía rápida para empezar
- PROJECT_SUMMARY.md: Resumen técnico completo del proyecto
- TODO.md: Lista de pendientes para producción
- ASSETS.md: Guía para generar iconos PWA
- CHANGELOG.md: Este archivo de historial

### Corregido
- Fix: Cambio de `@next/pwa` a `next-pwa` (package correcto que está en npm)

### Estado del MVP
✅ **CORE IMPLEMENTADO** - Listo para desarrollo y testing
- Todas las funcionalidades principales están operativas
- Falta generar iconos PWA (ver ASSETS.md)
- Falta integrar publicidad real
- Pendiente testing en dispositivos reales
- Pendiente deploy a producción

---

## [1.0.0] - MVP Free (Planeado)

### Características del MVP
- App PWA instalable en Android, iOS y web
- Pantalla principal con botón "¿Qué como hoy?"
- Sistema de recetas aleatorias (10 recetas locales)
- Botón "Quiero otra cosa" para cambiar receta
- Diseño responsive con Tailwind CSS
- Funcionamiento 100% offline
- Espacio reservado para publicidad

### Técnico
- Next.js 14 con App Router
- TypeScript en todo el proyecto
- PWA con service worker
- Almacenamiento local de datos
- Componentes con Atomic Design
- shadcn/ui como librería de componentes

---

## Versiones Futuras (Roadmap)

### [2.0.0] - Login + Recetas Reales (Planeado)
- Login con Google
- Sincronización de favoritos
- Recetas desde base de datos
- Panel de administración

### [3.0.0] - Premium + IA (Planeado)
- Modelo freemium
- IA para recetas personalizadas
- Planes semanales
- Recetas basadas en ingredientes disponibles
