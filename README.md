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

1. Conserva en la hoja enlazada las pestañas `perfiles`, `eventos`, `admins`, `actividades`, `youtube` y `astrochaza`. Encabezados: `perfiles` → `nombre`, `correo`; `admins` → `correo`; `actividades` → `titulo`, `descripcion`, `imagen`, `duracion`; `youtube` → `id`, `titulo`, `descripcion`, `fecha`, `categoria`, `tipo`, `miniatura`, `enlace`; `astrochaza` → `nombre`, `precio`, `imagen`, `descripcion` y, opcionalmente, `visible` (vacío o `Sí` muestra el producto; `No` lo oculta; la columna se crea automáticamente al usar el botón de visibilidad). La columna `enlace` de YouTube se genera como vínculo a cada video. En `eventos` conserva sus columnas habituales, incluida `categorias` e `imagen`; Apps Script crea y sincroniza la pestaña `calendario` con los eventos próximos. Las columnas de hora final, lugar y categorías se agregan automáticamente a `calendario` si faltan.
2. En la hoja enlazada, abre **Extensiones → Apps Script**. Activa la opción para mostrar `appsscript.json` en la configuración del proyecto y reemplaza el código por `google-apps-script.gs` y el manifiesto por `appsscript.json`.
3. En la configuración del proyecto de Apps Script, confirma el proyecto de Google Cloud asociado y habilita **YouTube Data API v3** en ese mismo proyecto. No se requiere agregar un servicio avanzado de YouTube; el script usa la API REST con autorización OAuth. El manifiesto solicita permisos de lectura y escritura para crear eventos en Google Calendar.
4. Recarga la hoja y ejecuta **Cúmulo → Configurar actualización desde la hoja**. Autoriza los permisos con una cuenta que pueda editar los videos del canal. Esto agrega la columna `descripcion` si falta y crea el activador que envía a YouTube los cambios hechos en las columnas `titulo` y `descripcion`. El lápiz del sitio también actualiza esos campos en YouTube.
5. En el editor de Apps Script, ejecuta `authorizeMailApp`, `authorizeCalendarAccess` y `authorizeDriveAccess` una vez cada una y acepta los permisos solicitados. Después, en **Implementar → Administrar implementaciones**, edita la implementación web existente, selecciona **Nueva versión** y confirma. Debe ejecutarse como tú y permitir acceso a **Cualquier persona**; la cuenta de ejecución debe poder editar los videos del canal, leer, crear y editar eventos en el calendario y modificar las cuatro carpetas de imágenes.
6. Pega la URL `/exec` en `CONFIG.profile.appsScriptUrl` en `js/main.js`. El enlace al pasaporte virtual se configura en `CONFIG.profile.passportUrl`.
7. Para importar o actualizar todos los videos del canal en la pestaña `youtube`, ejecuta `sincronizarYouTube` desde el editor de Apps Script o usa el menú **Cúmulo → Sincronizar videos de YouTube** en la hoja. Se actualizan títulos, descripciones, fechas, tipo, miniatura, enlace y las categorías según las tres playlist del canal (`Conferencias`, `Astrolecturas`, `Divulgación`). Para actualizarla automáticamente cada 6 horas, usa **Cúmulo → Activar actualización automática de YouTube** (o ejecuta `programarSincronizacionYouTube` una vez).

El inicio de sesión del perfil conserva el nombre y correo, pero no verifica la titularidad del correo. Para activar **modo edición** o agregar eventos, además se requiere que el correo esté en la pestaña `admins` y confirmar un código de un solo uso enviado por correo. El código expira a los 10 minutos; el acceso temporal se mantiene en el navegador mientras dure la sesión.

Al activar el modo edición aparecen botones de lápiz sobre servicios, grabaciones, productos y eventos. En la hoja de vida, **Agregar una actividad** crea una ficha; en la pestaña de próximos eventos, **Agregar nuevo evento** crea un evento en Google Calendar. Las imágenes al crear fichas son opcionales. Puedes subir formatos de imagen comunes y el sitio los convierte a WebP antes de guardarlos en Drive y actualizar la columna `imagen`; se admiten archivos de hasta 10 MB. Los nombres se generan como `AAAA-MM-DD_nombre.webp` para eventos y afiches, y `palabra-clave.webp` para productos y servicios. Las imágenes quedan visibles para cualquiera con el enlace para que el sitio pueda mostrarlas. Para ordenar los archivos ya existentes y reemplazar los enlaces antiguos de eventos, actividades y productos por vínculos de Drive, ejecuta manualmente `migrarImagenesDriveExistentes` una vez; la función no renombra la carpeta de afiches. Si el reporte indica archivos faltantes o errores, corrige esos casos desde el Drive y vuelve a ejecutarla. En las grabaciones, el lápiz permite cambiar título y descripción —que también se actualizan en YouTube—, categoría y miniatura; la fecha y el formato no se pueden cambiar. La miniatura debe ser un enlace HTTPS público y directo a un archivo JPEG o PNG de máximo 2 MB; Apps Script guarda el enlace en la hoja y sube la imagen al canal mediante YouTube Data API. En las fichas de productos aparece además un botón de visibilidad para ocultarlos o mostrarlos; los productos ocultos solo se ven en modo edición y no pueden agregarse al carrito. Debajo de las descripciones aparecen botones para crear servicios, actividades y productos; no se ofrece crear grabaciones de YouTube. Las categorías de eventos válidas incluyen las categorías externas y las del semillero. Las operaciones de escritura se validan en Apps Script.

## Edición de contenido

- **Navegación y contacto:** las vistas están en `index.html` con el atributo `data-view`. Las pestañas se cambian desde la navegación; el gesto lateral del móvil no cambia de vista. En móvil, hoja de vida, próximos eventos y grabaciones ofrecen iconos para alternar listado (inicial) y miniaturas; en escritorio se mantienen las fichas en columnas adaptables. En la vista de miniaturas de grabaciones se muestran la imagen, la fecha y el tipo. Al abrir un próximo evento aparece un diálogo con las opciones **Registra tu asistencia** e **Inscríbete a este evento**; el botón de asistencia ya no aparece en Inicio. El menú del perfil conserva el enlace **Pasaporte virtual** y los controles administrativos, sin accesos a asistencia o inscripción. Los botones de contacto y redes se generan desde `CONFIG.links` en `js/main.js`. El **Canal de Cúmulo @cumulobogota** se configura en `CONFIG.links.canal.url`. El botón flotante de WhatsApp usa `https://wa.me/573332503218`.
- **Actividades, videos y Astrochaza:** el sitio lee y guarda estas fichas en sus pestañas de Google Sheets. El título y la descripción de cada sección están en `index.html`; las opciones del feed de YouTube también se configuran allí mediante atributos `data-youtube-*`.
- **Hoja de vida:** las fichas vienen de la pestaña `eventos`, se pueden filtrar por ciudad, año y categoría, y cada tarjeta abre `evento.html?id=...`. El enlace de Canva está en `CONFIG.cv.canvaUrl`.
- **Eventos y página de detalle:** la hoja de vida y la página de detalle usan la pestaña `eventos` con las columnas `nombre`, `fecha`, `lugar`, `descripcion`, `categorias` e `imagen`. **Agregar una actividad** crea una ficha de trayectoria en esa hoja. Al editarla, las categorías se eligen mediante casillas de la lista permitida. Los próximos eventos se generan desde el Google Calendar configurado en `GOOGLE_CALENDAR_ID`; **Agregar nuevo evento** en esa pestaña crea un evento directamente en Calendar. En modo edición también se pueden cambiar título, fecha, horas, lugar, afiche y categorías de un próximo evento. Cada consulta sincroniza título, fecha, horas, lugar, categorías, descripción, inscripción y afiche en la pestaña `calendario`, identificados por el ID de Calendar. Si existe la antigua pestaña `eventosProximos`, Apps Script la renombra a `calendario` automáticamente cuando esta última no existe. En la descripción de cada evento puedes añadir enlaces en líneas separadas como `Inscripción: https://...` y `Afiche: https://...`; las categorías se guardan como `Categorías: ...`. Sin etiquetas, el script reconoce enlaces de imagen como afiches y usa el primer otro enlace como inscripción. Si falta un enlace de inscripción, la ficha dirige al formulario general. El texto “Consulta nuestra programación” aparece a la izquierda de los iconos de vista. También puedes ejecutar `sincronizarEventosCalendario` manualmente. Las categorías disponibles incluyen `Festival`, `Conferencias`, `Talleres`, `Eventos astronómicos`, `Visitas a colegios`, `Visitas a universidades`, `Domo planetario`, `Actividades del semillero`, `Astrolecturas`, `Capacitaciones`, `Astrocine` y `Juegos y concursos`.
- **YouTube y grabaciones:** la pestaña `youtube` necesita `id`, `titulo`, `descripcion`, `fecha`, `categoria`, `tipo`, `miniatura` y `enlace`. Apps Script agrega `descripcion` y `enlace` si faltan; genera un vínculo clicable `https://www.youtube.com/watch?v=...` para cada video. Los cambios en `titulo` y `descripcion` se envían a YouTube mediante el activador instalable; al guardar una miniatura desde la página, Apps Script también sube la imagen a YouTube y conserva su enlace en `miniatura`. La fecha y el formato se muestran, pero no se editan. Si falla la API, revisa el aviso de la hoja y el registro de ejecuciones. Si `miniatura` está vacía, el sitio arma la URL con el identificador del video. El feed, el canal y el límite de videos se configuran en `index.html`; si falla el feed RSS, se conserva el listado de la hoja.
- **Calendario:** el endpoint de Apps Script consulta los próximos 365 días del calendario indicado en `GOOGLE_CALENDAR_ID`. Los enlaces de inscripción y afiche se detectan en la descripción; la cuenta que ejecuta Apps Script necesita permiso para leer y crear eventos en el calendario.
- **Imágenes:** reemplaza los archivos de `assets/img/` conservando los mismos nombres, o actualiza la columna `imagen` directamente en Google Sheets. El logo del sitio es `assets/img/logo.webp`.
