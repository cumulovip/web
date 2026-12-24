# Cúmulo Bogotá — sitio web oficial

Sitio estático listo para GitHub Pages, construido con HTML, CSS y JavaScript sin dependencias de compilación. Todas las rutas son relativas, por lo que funciona en `https://cumulovip.github.io/web/`.

La navegación funciona por vistas: solo se muestra una sección a la vez (inicio, portafolio de servicios, hoja de vida, calendario, grabaciones, astrochaza y contacto) y la sección activa se conserva en el hash de la URL, por ejemplo `#hoja-de-vida`.

## Estructura

```text
index.html
evento.html
css/        variables.css · base.css · components.css · sections.css
js/         main.js · profile.js · portfolio.js · youtube.js · calendar.js · astrochaza.js · evento.js
data/       actividades.json · hoja-de-vida.json
            youtube.json · astrochaza.json · admins.json
assets/img/ logo.webp · actividades/ · astrochaza/ · eventos/
google-apps-script.gs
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

## Perfiles y Google Sheets

1. Abre la hoja de cálculo de perfiles, ve a **Extensiones → Apps Script** y reemplaza el código por `google-apps-script.gs`. El script usa la pestaña `perfiles` con encabezados `nombre` y `correo`, y la pestaña `eventos` con encabezados `nombre`, `fecha`, `lugar`, `descripcion`, `categorias` e `imagen`.
2. En **Implementar → Administrar implementaciones**, edita la implementación web existente, selecciona **Nueva versión** y confirma. Debe ejecutarse como tú y permitir acceso a **Cualquier persona**. Así conservas la URL `/exec` configurada en el sitio.
3. Pega esa URL en `CONFIG.profile.appsScriptUrl` en `js/main.js`. El enlace al pasaporte virtual se configura en `CONFIG.profile.passportUrl`.

El registro solo solicita nombre de usuario y correo. La lectura de eventos usa JSONP (`action=events`) y la hoja de vida y `evento.html` se alimentan directamente de la pestaña `eventos`. El guardado se verifica consultando los eventos después del envío para funcionar desde GitHub Pages sin cabeceras CORS personalizadas. El acceso solo pide el correo y no comprueba que quien lo ingresa sea su titular.

La lista `data/admins.json` controla qué perfiles ven la opción **Agregar evento**. Al pulsarla se abre un formulario con fecha, nombre, una o varias categorías, lugar y descripción; el evento se guarda en la pestaña `eventos` con las categorías separadas por coma y la imagen genérica `assets/img/eventos/charla.webp`. Las únicas categorías válidas son `Festival`, `Conferencias`, `Talleres`, `Eventos astronómicos`, `Visitas a colegios`, `Visitas a universidades` y `Domo planetario`. Para convertir las categorías antiguas de la hoja a estas siete, ejecuta una vez la función `migrarCategoriasEventos` desde el editor de Apps Script. Esto solo oculta o muestra la opción en el sitio: limita también los permisos de edición de la hoja desde Google Sheets, ya que el correo de la sesión del sitio no verifica la identidad de Google.

## Edición de contenido

- **Navegación y contacto:** las vistas están en `index.html` con el atributo `data-view`. Los botones de contacto y redes se generan desde `CONFIG.links` en `js/main.js`. El **Canal de Cúmulo @cumulobogota** se configura en `CONFIG.links.canal.url`. El botón flotante de WhatsApp usa `https://wa.me/573332503218`.
- **Actividades, videos y Astrochaza:** edita los archivos en `data/`. El sitio valida cada JSON al cargarlo y muestra un aviso con opción de reintentar si hay errores.
- **Hoja de vida:** `data/hoja-de-vida.json` contiene la configuración mínima (título, descripción, enlace de Canva y rutas de datos). Las fichas se generan con los eventos de la pestaña `eventos` de Google Sheets, permiten filtrar por ciudad, año y categoría, y cada tarjeta abre `evento.html?id=...`.
- **Eventos y página de detalle:** agrega o edita filas en la pestaña `eventos` de Google Sheets (`nombre`, `fecha`, `lugar`, `descripcion`, `categorias`, `imagen`) o usa **Agregar evento** desde la web. En `categorias` puedes escribir varias categorías separadas por coma usando solo las siete válidas. La página de detalle es de solo lectura y muestra la fecha, el lugar, las categorías y la descripción del evento.
- **YouTube y grabaciones:** `data/youtube.json` incluye el listado base del canal (39 videos) y la configuración del feed: `channelId`, `feedUrl`, `feedProxyUrl`, `feedFallbackUrl` y `maxVideos`. Las categorías disponibles son `Conferencias`, `Astrolecturas` y `Divulgación`. Con `maxVideos: 0` no hay límite; el sitio intenta leer el feed RSS directamente y, si el navegador bloquea CORS, prueba los proxies configurables (por defecto AllOrigins y rss2json). Si el feed falla, se mantiene el listado base completo. Puedes reemplazar los proxies por otros que acepten `{url}` o por la URL de un JSON/XML propio.
- **Calendario:** la URL del embed y el enlace de respaldo están en `CONFIG.calendar` dentro de `js/main.js`.
- **Imágenes:** reemplaza los archivos de `assets/img/` conservando los mismos nombres, o actualiza las rutas en los JSON. El logo del sitio es `assets/img/logo.webp`.
