# RecetApp 🍳

**¿Qué como hoy?** - Tu asistente personal de recetas rápidas.

> **Estado**: ✅ Funcionando | **Versión**: 1.0.0-beta | **Última verificación**: 2025-11-20

## 📱 Sobre el Proyecto

RecetApp es una PWA (Progressive Web App) que resuelve la pregunta diaria: "¿Qué como hoy?". Con un solo toque, obtienes una receta simple y rápida. Si no te convence, simplemente pide otra.

### MVP v1.0 - Free

- ✅ PWA instalable (Android, iOS, Web)
- ✅ 10 recetas rápidas incluidas
- ✅ Funcionamiento 100% offline
- ✅ Sin registro requerido
- ✅ Interfaz simple e intuitiva

## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **UI Components**: shadcn/ui
- **PWA**: next-pwa

### Gestión
- **Package Manager**: pnpm (monorepo)
- **Testing**: Jest + React Testing Library
- **Linting**: ESLint + Prettier

## 📁 Estructura del Proyecto

```
RecetApp/
├── app/                    # Next.js PWA
│   ├── src/
│   │   ├── app/           # App Router
│   │   ├── components/    # Atomic Design
│   │   ├── hooks/         # Custom hooks
│   │   └── lib/           # Utilities
│   └── public/            # Assets + PWA files
├── helper/                # Tipos y constantes compartidas
│   ├── types/
│   └── constants/
└── CHANGELOG.md           # Historial de cambios
```

## 🛠️ Instalación y Desarrollo

### Prerrequisitos
- Node.js 20+
- pnpm 8+

### Instalación

```bash
# Instalar dependencias
pnpm install

# Modo desarrollo
pnpm dev

# Build producción
pnpm build

# Tests
pnpm test

# Linting
pnpm lint
```

## 📋 Roadmap

- **v1.0** (Actual): MVP Free con recetas locales
- **v2.0** (Planeado): Login con Google + recetas desde DB
- **v3.0** (Planeado): Modelo freemium + IA personalizada

## 📄 Licencia

MIT

---

**Desarrollado con ❤️ para resolver el dilema diario de qué cocinar**
