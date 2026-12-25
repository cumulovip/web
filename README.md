# Cúmulo Bogotá — sitio web oficial

Sitio estático listo para GitHub Pages, construido con HTML, CSS y JavaScript sin dependencias de compilación. Todas las rutas son relativas, por lo que funciona en `https://cumulovip.github.io/web/`.

La navegación funciona por vistas: solo se muestra una sección a la vez (inicio, portafolio de servicios, hoja de vida, calendario, grabaciones, astrochaza y contacto) y la sección activa se conserva en el hash de la URL, por ejemplo `#hoja-de-vida`.

## Estructura

```text
index.html
evento.html
css/        variables.css · base.css · components.css · sections.css
js/         main.js · profile.js · admin-editor.js · portfolio.js · youtube.js · calendar.js · astrochaza.js · evento.js
data/       hero-images.json · libros de la librería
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

1. Conserva en la hoja enlazada las pestañas `perfiles`, `eventos`, `admins`, `actividades`, `youtube` y `astrochaza`. Encabezados: `perfiles` → `nombre`, `correo`; `admins` → `correo`; `actividades` → `titulo`, `descripcion`, `imagen`, `duracion`; `youtube` → `id`, `titulo`, `fecha`, `categoria`, `tipo`, `miniatura`; `astrochaza` → `nombre`, `precio`, `imagen`, `descripcion` y, opcionalmente, `visible` (vacío o `Sí` muestra el producto; `No` lo oculta; la columna se crea automáticamente al usar el botón de visibilidad). En `eventos` conserva sus columnas habituales, incluida `categorias` e `imagen`.
2. En la hoja enlazada, abre **Extensiones → Apps Script** y reemplaza el código por `google-apps-script.gs`.
3. En el editor de Apps Script, ejecuta `authorizeMailApp` una vez y acepta el permiso de envío de correo. Después, en **Implementar → Administrar implementaciones**, edita la implementación web existente, selecciona **Nueva versión** y confirma. Debe ejecutarse como tú y permitir acceso a **Cualquier persona**.
4. Pega la URL `/exec` en `CONFIG.profile.appsScriptUrl` en `js/main.js`. El enlace al pasaporte virtual se configura en `CONFIG.profile.passportUrl`.
5. Para importar o actualizar todos los videos del canal en la pestaña `youtube`, ejecuta `sincronizarYouTube` desde el editor de Apps Script o usa el menú **Cúmulo → Sincronizar videos de YouTube** en la hoja. Se actualizan títulos, fechas, tipo, miniatura y las categorías según las tres playlist del canal (`Conferencias`, `Astrolecturas`, `Divulgación`). Para actualizarla automáticamente cada 6 horas, usa **Cúmulo → Activar actualización automática de YouTube** (o ejecuta `programarSincronizacionYouTube` una vez).

El inicio de sesión del perfil conserva el nombre y correo, pero no verifica la titularidad del correo. Para activar **modo edición** o agregar eventos, además se requiere que el correo esté en la pestaña `admins` y confirmar un código de un solo uso enviado por correo. El código expira a los 10 minutos; el acceso temporal se mantiene en el navegador mientras dure la sesión.

Al activar el modo edición aparecen botones de lápiz sobre servicios, grabaciones, productos y eventos. Solo se editan metadatos; imágenes, identificadores de video y enlaces no son editables desde el sitio. En las fichas de productos aparece además un botón de visibilidad para ocultarlos o mostrarlos; los productos ocultos solo se ven en modo edición y no pueden agregarse al carrito. La nota para editar videos desde el canal de YouTube solo se muestra en modo edición. Debajo de las descripciones aparecen botones para crear servicios, eventos y productos; no se ofrece crear grabaciones de YouTube. Las fichas nuevas reciben una imagen inicial que después se puede reemplazar directamente en su hoja. Las categorías de eventos válidas incluyen las categorías externas y las del semillero. Las operaciones de escritura se validan en Apps Script.

## Edición de contenido

- **Navegación y contacto:** las vistas están en `index.html` con el atributo `data-view`. Los botones de contacto y redes se generan desde `CONFIG.links` en `js/main.js`. El **Canal de Cúmulo @cumulobogota** se configura en `CONFIG.links.canal.url`. El botón flotante de WhatsApp usa `https://wa.me/573332503218`.
- **Actividades, videos y Astrochaza:** el sitio lee y guarda estas fichas en sus pestañas de Google Sheets. El título y la descripción de cada sección están en `index.html`; las opciones del feed de YouTube también se configuran allí mediante atributos `data-youtube-*`.
- **Hoja de vida:** las fichas vienen de la pestaña `eventos`, se pueden filtrar por ciudad, año y categoría, y cada tarjeta abre `evento.html?id=...`. El enlace de Canva está en `CONFIG.cv.canvaUrl`.
- **Eventos y página de detalle:** conserva la pestaña `eventos` con las columnas `nombre`, `fecha`, `lugar`, `descripcion`, `categorias` e `imagen`. Agrega eventos con el botón bajo la descripción de la hoja de vida o edita sus fichas con el lápiz. Las categorías incluyen `Festival`, `Conferencias`, `Talleres`, `Eventos astronómicos`, `Visitas a colegios`, `Visitas a universidades`, `Domo planetario`, `Actividades del semillero`, `Astrolecturas`, `Capacitaciones`, `Astrocine` y `Juegos y concursos`.
- **YouTube y grabaciones:** la pestaña `youtube` necesita `id`, `titulo`, `fecha`, `categoria`, `tipo` y, opcionalmente, `miniatura`. Si `miniatura` está vacía, el sitio arma la URL con el identificador del video. El feed, el canal y el límite de videos se configuran en `index.html`; si falla el feed RSS, se conserva el listado de la hoja.
- **Calendario:** la URL del embed y el enlace de respaldo están en `CONFIG.calendar` dentro de `js/main.js`.
- **Imágenes:** reemplaza los archivos de `assets/img/` conservando los mismos nombres, o actualiza la columna `imagen` directamente en Google Sheets. El logo del sitio es `assets/img/logo.webp`.
