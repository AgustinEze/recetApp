# Guía de Instalación - RecetApp MVP

## Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** v20 o superior ([Descargar](https://nodejs.org/))
- **pnpm** v8 o superior

### Instalar pnpm

Si no tienes pnpm instalado, ejecuta:

```bash
npm install -g pnpm
```

## Instalación

### 1. Instalar dependencias

Desde la raíz del proyecto:

```bash
pnpm install
```

Este comando instalará todas las dependencias de todos los workspaces (app y helper).

### 2. Configurar variables de entorno (opcional)

Copia el archivo de ejemplo y ajusta si es necesario:

```bash
cd app
cp .env.example .env.local
```

Por defecto la app funciona sin necesidad de configurar variables de entorno.

## Desarrollo

### Iniciar servidor de desarrollo

Desde la raíz del proyecto:

```bash
pnpm dev
```

Esto iniciará el servidor de desarrollo de Next.js en `http://localhost:3000`

La aplicación se recargará automáticamente cuando hagas cambios.

### Comandos disponibles

Desde la raíz del proyecto:

```bash
# Desarrollo
pnpm dev                 # Inicia servidor de desarrollo

# Build
pnpm build              # Construye todos los packages para producción

# Linting y formateo
pnpm lint               # Ejecuta ESLint en todos los packages
pnpm format             # Formatea código con Prettier

# Type checking
pnpm type-check         # Verifica tipos TypeScript

# Testing (cuando se implementen)
pnpm test               # Ejecuta tests
```

### Comandos específicos de la app

Desde la carpeta `app/`:

```bash
cd app

# Desarrollo
pnpm dev                # Inicia servidor de desarrollo

# Build
pnpm build              # Build de producción
pnpm start              # Inicia servidor de producción

# Calidad de código
pnpm lint               # ESLint
pnpm format             # Prettier
pnpm type-check         # TypeScript
```

## Build de Producción

### 1. Construir el proyecto

```bash
pnpm build
```

### 2. Iniciar en modo producción

```bash
cd app
pnpm start
```

La aplicación estará disponible en `http://localhost:3000`

## PWA - Probar instalación

Para probar la funcionalidad PWA:

1. Ejecuta el build de producción:
   ```bash
   pnpm build
   cd app
   pnpm start
   ```

2. Abre Chrome o Edge en `http://localhost:3000`

3. Haz clic en el icono de instalación en la barra de direcciones

4. La app se instalará como una aplicación nativa

**Nota**: El PWA solo funciona en modo producción, no en desarrollo.

## Estructura de Archivos Importante

```
RecetApp/
├── app/                    # Aplicación Next.js
│   ├── src/
│   │   ├── app/           # Pages (App Router)
│   │   ├── components/    # Componentes React
│   │   ├── hooks/         # Custom hooks
│   │   └── lib/           # Utilidades
│   ├── public/            # Assets estáticos
│   │   └── manifest.json  # PWA manifest
│   └── package.json
├── helper/                # Tipos y constantes compartidas
│   ├── types/            # TypeScript types
│   └── constants/        # Recetas y constantes
└── package.json          # Root package
```

## Troubleshooting

### Error: "Module not found: Can't resolve 'helper'"

Ejecuta:
```bash
pnpm install
```

### Error con el Service Worker en desarrollo

El Service Worker de PWA está deshabilitado en modo desarrollo. Para probarlo:
```bash
pnpm build
cd app
pnpm start
```

### Port 3000 ya está en uso

Puedes cambiar el puerto agregando en `app/.env.local`:
```bash
PORT=3001
```

## Próximos Pasos

Una vez instalado y funcionando:

1. Abre `http://localhost:3000`
2. Haz clic en "¿Qué como hoy?"
3. Explora las recetas
4. Prueba el botón "Quiero otra cosa"

## Soporte

Para reportar problemas o sugerencias, revisa el CHANGELOG.md o abre un issue en el repositorio del proyecto.
