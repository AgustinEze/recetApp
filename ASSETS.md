# Generación de Assets - RecetApp

## Iconos PWA Necesarios

Para que la PWA funcione correctamente necesitas generar los siguientes archivos en `app/public/`:

### Archivos Requeridos:
- `icon-192x192.png` - Icono pequeño para PWA
- `icon-512x512.png` - Icono grande para PWA
- `favicon.ico` - Favicon para navegadores
- `apple-touch-icon.png` - Icono para iOS (180x180px)

## Método 1: Herramienta Online (Recomendado)

### Opción A: RealFaviconGenerator

1. Ve a https://realfavicongenerator.net/
2. Sube el archivo `app/public/icon.svg` como base
3. Ajusta configuraciones:
   - **iOS**: Genera apple-touch-icon.png
   - **Android Chrome**: Genera icon-192x192.png y icon-512x512.png
   - **Classic favicon**: Genera favicon.ico
4. Descarga el paquete ZIP
5. Copia los archivos a `app/public/`

### Opción B: PWA Asset Generator

1. Visita https://www.pwabuilder.com/imageGenerator
2. Sube `app/public/icon.svg`
3. Selecciona "Generate PWA Icons"
4. Descarga y coloca en `app/public/`

## Método 2: Usando ImageMagick (Línea de comandos)

Si tienes ImageMagick instalado:

```bash
cd app/public

# Desde icon.svg generar PNG de diferentes tamaños
magick icon.svg -resize 192x192 icon-192x192.png
magick icon.svg -resize 512x512 icon-512x512.png
magick icon.svg -resize 180x180 apple-touch-icon.png
magick icon.svg -resize 32x32 favicon.ico
```

## Método 3: Usando Sharp (Node.js)

Crea un script temporal `generate-icons.js` en la raíz:

```javascript
const sharp = require('sharp');
const fs = require('fs');

const sizes = [
  { size: 192, name: 'icon-192x192.png' },
  { size: 512, name: 'icon-512x512.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 32, name: 'favicon-32x32.png' }
];

const svgBuffer = fs.readFileSync('app/public/icon.svg');

sizes.forEach(({ size, name }) => {
  sharp(svgBuffer)
    .resize(size, size)
    .png()
    .toFile(`app/public/${name}`)
    .then(() => console.log(`✅ Generated ${name}`))
    .catch(err => console.error(`❌ Error generating ${name}:`, err));
});
```

Luego ejecuta:

```bash
npm install sharp
node generate-icons.js
rm generate-icons.js  # Eliminar después de usar
```

## Diseño Sugerido para el Icono

El archivo `app/public/icon.svg` ya incluye un diseño básico con:
- Fondo naranja (#f0701d) - Color primario de RecetApp
- Gorro de chef blanco en el centro
- Diseño minimalista y reconocible

Puedes modificar este SVG o crear uno nuevo manteniendo:
- Proporciones 1:1 (cuadrado)
- Diseño simple y reconocible en tamaños pequeños
- Buen contraste de colores
- Bordes redondeados para el fondo (border-radius: 20% aprox)

## Verificación

Una vez generados los iconos, verifica que existan:

```bash
cd app/public
ls -la *.png *.ico
```

Deberías ver:
- icon-192x192.png
- icon-512x512.png
- apple-touch-icon.png
- favicon.ico (o favicon-32x32.png)

## Testing de Iconos

### En Desarrollo:
1. Ejecuta `pnpm build && cd app && pnpm start`
2. Abre DevTools → Application → Manifest
3. Verifica que los iconos se carguen correctamente

### En Producción:
1. Deploy la app
2. Abre en Chrome/Edge
3. Intenta instalar la PWA
4. Verifica que el icono se vea bien en:
   - Menú de instalación
   - App instalada
   - Lista de aplicaciones del sistema

### En iOS:
1. Abre Safari
2. Toca "Compartir" → "Añadir a pantalla de inicio"
3. Verifica que aparezca `apple-touch-icon.png`

## Troubleshooting

### Los iconos no aparecen en manifest
- Limpia caché del navegador (Ctrl+Shift+R)
- Verifica que los archivos estén en `app/public/`
- Rebuild la app: `pnpm build`

### Iconos pixelados
- Asegúrate de generar desde SVG (vectorial)
- O usa PNG de alta resolución (al menos el doble del tamaño requerido)

### Favicon no se actualiza
- Los favicons son muy cacheados por los navegadores
- Prueba en modo incógnito
- Agrega `?v=2` al final del enlace: `<link rel="icon" href="/favicon.ico?v=2">`

---

**Nota**: El archivo `app/src/app/favicon.ico` actual es un placeholder y debe ser reemplazado.
