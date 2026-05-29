# Govoid — WordPress Block Theme

Tema FSE minimalista para [govoid.es](https://govoid.es), blog de noticias geek en español (tecnología, videojuegos, ciencia ficción).

## Requisitos

- WordPress 6.4+
- PHP 8.0+

## Instalación

1. Copia la carpeta `govoid/` en `wp-content/themes/`
2. En el panel de WordPress: **Apariencia → Temas → Activar Govoid**
3. (Opcional) Descargar y colocar las fuentes self-hosted en `assets/fonts/` (ver abajo)
4. Configura el menú de navegación en **Apariencia → Menus** o en el editor FSE

## Fuentes Self-Hosted

El tema usa:
- **Newsreader** (cuerpo, serif) — Google Fonts / OFL
- **JetBrains Mono** (UI, monospace) — JetBrains / Apache 2.0

Descarga los archivos `.woff2` y colócalos en `assets/fonts/`:

```
assets/fonts/
  Newsreader-Regular.woff2
  Newsreader-Italic.woff2
  Newsreader-SemiBold.woff2
  Newsreader-SemiBoldItalic.woff2
  JetBrainsMono-Regular.woff2
  JetBrainsMono-Medium.woff2
```

Fuentes disponibles en:
- https://fonts.google.com/specimen/Newsreader
- https://www.jetbrains.com/lp/mono/

## Diseño

### Paleta de colores
| Token | Dark | Light |
|-------|------|-------|
| background | `#0d0d0f` | `#fafaf7` |
| foreground | `#e8e6e3` | `#1a1a1c` |
| accent | `#39d353` | `#39d353` |
| muted | `#6b6b70` | `#5a5a60` |

### Tipografía
- **Cuerpo**: Newsreader, 18px base, line-height 1.7, máx. 70ch
- **UI/Headings**: JetBrains Mono, peso 400/500

## Guiños Geek

| Feature | Descripción |
|---------|-------------|
| Cursor parpadeante | `_` animado tras el título del sitio (CSS) |
| Categorías como paths | `> tech/`, `> games/`, `> scifi/` en mono |
| Tiempo de lectura | `~5 min` calculado desde el contenido |
| 404 terminal | Mensaje estilo terminal con prompt verde |
| CRT scanlines | Toggle con `Alt+C` o añade clase `crt-on` al body |
| Dark/light toggle | Botón en header, preferencia guardada en localStorage |

## Estructura de Archivos

```
govoid/
├── style.css                # Header del tema + estilos globales
├── theme.json               # Tokens de diseño FSE
├── functions.php            # Setup, enqueue, patrones
├── README.md                # Este archivo
│
├── templates/
│   ├── index.html           # Feed de entradas
│   ├── single.html          # Vista de artículo
│   ├── archive.html         # Archivos (categoría, fecha, tag)
│   ├── 404.html             # Página no encontrada (terminal)
│   ├── search.html          # Resultados de búsqueda
│   └── page.html            # Páginas estáticas
│
├── parts/
│   ├── header.html          # Cabecera sticky con toggle
│   └── footer.html          # Pie con ASCII art y RSS
│
├── patterns/
│   ├── post-feed-item.php   # Elemento del feed
│   ├── post-header.php      # Cabecera de artículo
│   └── footer-ascii.php     # Firma ASCII
│
└── assets/
    ├── fonts/               # Fuentes self-hosted (.woff2)
    └── js/
        └── theme.js         # Toggle dark/light + scroll animations
```

## Personalización

### Cambiar colores
Edita los valores en `theme.json` → `settings.color.palette`

### Desactivar CRT scanlines por defecto
En `style.css`, la clase `body.crt-on::before` controla el overlay. Se activa con `Alt+C` en el navegador.

### Generar .pot
```bash
wp i18n make-pot . languages/govoid.pot --domain=govoid
```

## Licencia

GNU General Public License v2 o posterior.
