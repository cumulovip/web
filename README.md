# Cúmulo Sede Bogotá — sitio web oficial

Sitio estático listo para GitHub Pages, construido con HTML, CSS y JavaScript sin dependencias de compilación. Todas las rutas son relativas, por lo que funciona en `https://cumulovip.github.io/web/`.

## Estructura

```text
index.html
css/        variables.css · base.css · components.css · sections.css
js/         main.js · portfolio.js · youtube.js · calendar.js · astrochaza.js
data/       actividades.json · hoja-de-vida.json · eventos-realizados.json
            charlas-youtube.json · astrochaza.json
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

- **Actividades, hoja de vida, eventos, videos y Astrochaza:** edita los archivos en `data/`. El sitio valida cada JSON al cargarlo y muestra un aviso con opción de reintentar si hay errores.
- **Hoja de vida:** además de editar `data/hoja-de-vida.json`, puedes usar el botón **Editar estructura** del sitio para modificar el JSON, aplicar los cambios en el navegador y descargar una copia.
- **Contactos y redes:** todos los botones se generan desde `CONFIG.links` en `js/main.js`. El **Canal de Cúmulo @cumulobogota** se configura en `CONFIG.links.canal.url`.
- **Calendario:** la URL del embed y el enlace de respaldo están en `CONFIG.calendar` dentro de `js/main.js`.
- **Imágenes:** reemplaza los archivos de `assets/img/` conservando los mismos nombres, o actualiza las rutas en los JSON. El logo del sitio es `assets/img/logo.png`.
