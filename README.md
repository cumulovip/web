# Cúmulo Sede Bogotá — sitio web oficial

Sitio estático listo para GitHub Pages, construido con HTML, CSS y JavaScript sin dependencias de compilación. Todas las rutas son relativas, por lo que funciona en `https://cumulovip.github.io/web/`.

La navegación funciona por vistas: solo se muestra una sección a la vez (inicio, portafolio de servicios, hoja de vida, calendario, actividades y charlas, astrochaza y contacto) y la sección activa se conserva en el hash de la URL, por ejemplo `#hoja-de-vida`.

## Estructura

```text
index.html
evento.html
css/        variables.css · base.css · components.css · sections.css
js/         main.js · portfolio.js · youtube.js · calendar.js · astrochaza.js · evento.js
data/       actividades.json · hoja-de-vida.json · eventos-realizados.json
            charlas-youtube.json · astrochaza.json · espectra.json
assets/img/ logo.png · actividades/ · astrochaza/ · eventos/
```

## Publicar en GitHub Pages

1. Sube los cambios a la rama `main`.
2. En GitHub ve a **Settings → Pages**.
3. Selecciona **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
4. Guarda y espera unos minutos; el sitio quedará en `https://cumulovip.github.io/web/`.

Para probarlo localmente usa un servidor HTTP (los `fetch` de JSON no funcionan con `file://`):

```powershell
python -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Edición de contenido

- **Navegación y contacto:** las vistas están en `index.html` con el atributo `data-view`. Los botones de contacto y redes se generan desde `CONFIG.links` en `js/main.js`. El **Canal de Cúmulo @cumulobogota** se configura en `CONFIG.links.canal.url`. El botón flotante de WhatsApp usa `https://wa.me/573332503218`.
- **Actividades, videos y Astrochaza:** edita los archivos en `data/`. El sitio valida cada JSON al cargarlo y muestra un aviso con opción de reintentar si hay errores.
- **Hoja de vida:** `data/hoja-de-vida.json` contiene la configuración mínima (título, descripción, enlace de Canva y rutas de datos). Las fichas se generan con los eventos de `data/eventos-realizados.json`, permiten filtrar por ciudad, año y categoría, y cada tarjeta abre `evento.html?id=...`.
- **Eventos y página de detalle:** edita `data/eventos-realizados.json` para cambiar `nombre`, fecha, ciudad, lugar, categoría, imagen, orden, `enHojaDeVida`, `descripcion`, `carpetaDrive` o `fotos`. La página de detalle es de solo lectura: muestra la descripción grande, un carrusel con las imágenes de `fotos` y el botón a la carpeta de Google Drive cuando `carpetaDrive` tiene una URL. Si defines `googleDriveApiKey` en la raíz del JSON, el carrusel también puede listar automáticamente las imágenes de la carpeta de Drive.
- **eSPECTRA:** las ediciones y enlaces se configuran en `data/espectra.json` y se muestran dentro de la vista de hoja de vida.
- **YouTube y actividades y charlas:** `data/charlas-youtube.json` incluye el listado base del canal (39 videos) y la configuración del feed: `channelId`, `feedUrl`, `feedProxyUrl`, `feedFallbackUrl` y `maxVideos`. Con `maxVideos: 0` no hay límite; el sitio intenta leer el feed RSS directamente y, si el navegador bloquea CORS, prueba los proxies configurables (por defecto AllOrigins y rss2json). Si el feed falla, se mantiene el listado base completo. Puedes reemplazar los proxies por otros que acepten `{url}` o por la URL de un JSON/XML propio.
- **Calendario:** la URL del embed y el enlace de respaldo están en `CONFIG.calendar` dentro de `js/main.js`.
- **Imágenes:** reemplaza los archivos de `assets/img/` conservando los mismos nombres, o actualiza las rutas en los JSON. El logo del sitio es `assets/img/logo.png`.
