(() => {
  "use strict";

  const { fetchEvents, fetchEventMedia, escapeHTML, normalizeImageSrc, renderState, renderSkeletons } = window.Cumulo;
  const DEFAULT_EVENT_MEDIA = "https://lh3.googleusercontent.com/d/1dX2T2NyLnEv31Z8qy-MePC7NTslU2Gzm=w1600";

  const getEventTitle = (event) => event.nombre || "";
  const normalizeCategory = (value) => String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const isSemilleroEvent = (event) => (
    normalizeCategory(event && event.categoria) === normalizeCategory("Actividades del semillero") ||
    (Array.isArray(event && event.categorias) &&
      event.categorias.some((category) => normalizeCategory(category) === normalizeCategory("Actividades del semillero")))
  );

  const EVENT_MONTHS = {
    enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
    julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11
  };
  const EVENT_MONTH_NAMES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const EVENT_WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  const formatFullEventDate = (year, monthIndex, day) => {
    const date = new Date(year, monthIndex, day);
    if (date.getFullYear() !== year || date.getMonth() !== monthIndex || date.getDate() !== day) return "";
    return `${EVENT_WEEKDAYS[date.getDay()]} ${day} de ${EVENT_MONTH_NAMES[monthIndex]} de ${year}`;
  };

  const formatEventDate = (value) => {
    const text = String(value || "").trim();
    if (!text) return "";
    const ymd = /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s].*)?$/.exec(text);
    if (ymd) {
      const formatted = formatFullEventDate(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
      if (formatted) return formatted;
    }
    const dmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(text);
    if (dmy) {
      let day = Number(dmy[1]);
      let month = Number(dmy[2]);
      const year = Number(dmy[3]);
      if (month > 12 && day <= 12) {
        const swap = day;
        day = month;
        month = swap;
      }
      const formatted = formatFullEventDate(year, month - 1, day);
      if (formatted) return formatted;
    }
    const spanishDate = /^(\d{1,2})\s+de\s+([a-záéíóúü]+)\s+de\s+(\d{4})$/i.exec(text);
    if (spanishDate) {
      const month = EVENT_MONTHS[spanishDate[2].toLowerCase()];
      if (month !== undefined) {
        const formatted = formatFullEventDate(Number(spanishDate[3]), month, Number(spanishDate[1]));
        if (formatted) return formatted;
      }
    }
    return text;
  };

  const normalizeExternalUrl = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    try {
      const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const url = new URL(withProtocol);
      return /^https?:$/.test(url.protocol) ? url.href : "";
    } catch (error) {
      return "";
    }
  };

  const isSafePhotoUrl = (value) => {
    const trimmed = String(value || "").trim();
    return /^https:\/\//i.test(trimmed) || /^(?:\/|assets\/)/i.test(trimmed);
  };

  const toDriveImageUrl = (value) => normalizeImageSrc(value);

  const normalizePhotos = (event) => {
    const rawPhotos = event.fotos;
    const rawList = Array.isArray(rawPhotos) ? rawPhotos : [rawPhotos];
    const source = [];
    rawList.forEach((item) => {
      if (typeof item !== "string") {
        if (item) source.push(item);
        return;
      }
      const text = item.trim();
      if (!text) return;
      const urls = text.match(/https?:\/\/[^\s;,]+/gi);
      if (urls && urls.length) {
        urls.forEach((url) => source.push(url));
      } else {
        text.split(/[;\n]+/).map((value) => value.trim()).filter(Boolean).forEach((value) => source.push(value));
      }
    });
    return source
      .map((item) => {
        if (typeof item === "string") {
          const url = toDriveImageUrl(item);
          return isSafePhotoUrl(url) ? { url, alt: "" } : null;
        }
        if (item && typeof item.url === "string") {
          const url = toDriveImageUrl(item.url);
          return isSafePhotoUrl(url) ? { url, alt: typeof item.alt === "string" ? item.alt : "" } : null;
        }
        return null;
      })
      .filter(Boolean);
  };

  const extractDriveFolderId = (value) => {
    const match = String(value || "").match(/\/folders\/([a-zA-Z0-9_-]+)/);
    return match ? match[1] : "";
  };

  const loadDrivePhotos = async (data, event) => {
    const apiKey = String(data.googleDriveApiKey || "").trim();
    const folderId = extractDriveFolderId(event.carpetaDrive);
    if (!apiKey || !folderId) return [];
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
      key: apiKey,
      fields: "files(id,name)",
      pageSize: "50",
      orderBy: "name"
    });
    try {
      const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, { cache: "no-store" });
      if (!response.ok) return [];
      const payload = await response.json();
      return (Array.isArray(payload.files) ? payload.files : [])
        .filter((file) => file && file.id)
        .map((file) => ({
          url: `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w1600`,
          alt: typeof file.name === "string" ? file.name : ""
        }));
    } catch (error) {
      return [];
    }
  };

  const renderCarousel = (root, event, photos) => {
    if (!root) return;
    if (!photos.length) {
      root.innerHTML = '<p class="event-gallery__empty">Aún no hay imágenes adicionales para este evento.</p>';
      return;
    }
    const title = getEventTitle(event);
    const slides = photos.map((photo, index) => `
      <figure class="event-carousel__slide" role="group" aria-roledescription="diapositiva" aria-label="${index + 1} de ${photos.length}">
        <img src="${escapeHTML(photo.url)}" data-image-source="${escapeHTML(photo.url)}" alt="${escapeHTML(photo.alt || `Imagen ${index + 1} de ${title}`)}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer" onerror="window.Cumulo.handleImageError(this)">
      </figure>
    `).join("");
    const dots = photos.map((photo, index) => `
      <button class="event-carousel__dot${index === 0 ? " is-active" : ""}" type="button" data-slide="${index}" aria-label="Ir a la imagen ${index + 1}" aria-pressed="${index === 0}"></button>
    `).join("");
    const hasMultiple = photos.length > 1;
    root.innerHTML = `
      <div class="event-carousel" data-event-carousel-widget aria-roledescription="carrusel" aria-label="Más imágenes de ${escapeHTML(title)}">
        <div class="event-carousel__viewport">
          <div class="event-carousel__track" data-event-carousel-track>${slides}</div>
        </div>
        ${hasMultiple ? `
          <div class="event-carousel__controls">
            <button class="event-carousel__btn" type="button" data-event-carousel-prev aria-label="Imagen anterior">‹</button>
            <span class="event-carousel__counter" data-event-carousel-counter aria-live="polite">1 / ${photos.length}</span>
            <button class="event-carousel__btn" type="button" data-event-carousel-next aria-label="Imagen siguiente">›</button>
          </div>
          <div class="event-carousel__dots" role="group" aria-label="Seleccionar imagen">${dots}</div>
        ` : ""}
      </div>
    `;

    if (!hasMultiple) return;

    const widget = root.querySelector("[data-event-carousel-widget]");
    const track = root.querySelector("[data-event-carousel-track]");
    const counter = root.querySelector("[data-event-carousel-counter]");
    const prevButton = root.querySelector("[data-event-carousel-prev]");
    const nextButton = root.querySelector("[data-event-carousel-next]");
    const dotButtons = Array.from(root.querySelectorAll(".event-carousel__dot"));
    let current = 0;

    const goTo = (index) => {
      current = (index + photos.length) % photos.length;
      if (track) track.style.transform = `translateX(-${current * 100}%)`;
      if (counter) counter.textContent = `${current + 1} / ${photos.length}`;
      dotButtons.forEach((dot, dotIndex) => {
        const active = dotIndex === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });
    };

    if (prevButton) prevButton.addEventListener("click", () => goTo(current - 1));
    if (nextButton) nextButton.addEventListener("click", () => goTo(current + 1));
    dotButtons.forEach((dot, index) => dot.addEventListener("click", () => goTo(index)));
    if (widget) {
      widget.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key === "ArrowLeft") {
          keyEvent.preventDefault();
          goTo(current - 1);
        } else if (keyEvent.key === "ArrowRight") {
          keyEvent.preventDefault();
          goTo(current + 1);
        }
      });
    }
  };

  const setupMediaTabs = (container) => {
    const tabs = Array.from(container.querySelectorAll("[data-event-media-tab]"));
    if (!tabs.length) return;
    const photosPanel = container.querySelector("[data-event-photos]");
    const posterPanel = container.querySelector("[data-event-poster]");
    const selectTab = (name) => {
      tabs.forEach((tab) => {
        const active = tab.dataset.eventMediaTab === name;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      if (photosPanel) photosPanel.hidden = name !== "fotos";
      if (posterPanel) posterPanel.hidden = name !== "afiches";
    };
    const initialTab = tabs.find((tab) => tab.classList.contains("is-active")) || tabs[0];
    selectTab(initialTab.dataset.eventMediaTab);
    tabs.forEach((tab) => tab.addEventListener("click", () => selectTab(tab.dataset.eventMediaTab)));
  };

  const buildMediaMarkup = (event, photos, poster) => {
    const hasPoster = Boolean(poster && poster.url);
    const hasPhotos = photos.length > 0;
    if (!hasPoster && !hasPhotos) {
      return `
        <div class="event-detail__media event-detail__media--external event-detail__media--poster-only event-detail__media--fallback">
          <div class="event-detail__media-panel event-detail__media-panel--poster">
            <img src="${DEFAULT_EVENT_MEDIA}" data-image-source="${DEFAULT_EVENT_MEDIA}" alt="Imagen predeterminada de ${escapeHTML(getEventTitle(event))}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="window.Cumulo.handleImageError(this)">
          </div>
        </div>
      `;
    }
    const showTabs = hasPoster && hasPhotos;
    const activeTab = hasPhotos ? "fotos" : "afiches";
    const posterOnlyClass = hasPoster && !hasPhotos ? " event-detail__media--poster-only" : "";
    const tabsMarkup = showTabs
      ? `
        <div class="event-detail__media-tabs" role="tablist" aria-label="Contenido visual del evento">
          <button class="event-detail__media-tab is-active" type="button" role="tab" data-event-media-tab="fotos" aria-selected="true">Fotografías</button>
          <button class="event-detail__media-tab" type="button" role="tab" data-event-media-tab="afiches" aria-selected="false">Afiches</button>
        </div>
      `
      : "";
    const photosPanel = hasPhotos || !hasPoster
      ? `
        <div class="event-detail__media-panel" data-event-photos>
          <div data-event-carousel></div>
        </div>
      `
      : "";
    const posterPanel = hasPoster
      ? `
        <div class="event-detail__media-panel event-detail__media-panel--poster" data-event-poster role="tabpanel"${activeTab === "afiches" ? "" : " hidden"}>
          <img src="${escapeHTML(poster.url)}" data-image-source="${escapeHTML(poster.url)}" alt="Afiche de ${escapeHTML(getEventTitle(event))}" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="window.Cumulo.handleImageError(this)">
        </div>
      `
      : "";
    return `
      <div class="event-detail__media event-detail__media--external${posterOnlyClass}">
        ${tabsMarkup}
        ${photosPanel}
        ${posterPanel}
      </div>
    `;
  };

  const renderEvent = (event, photos, driveUrl, container, updateTitle = true, poster = null) => {
    if (!container) return;
    const title = getEventTitle(event);
    const dateText = formatEventDate(event.fechaTexto || "");
    const city = String(event.ciudad || "").trim();
    const place = String(event.lugar || "").trim();
    const metaMarkup = [
      dateText ? `<span class="event-detail__date">${escapeHTML(dateText)}</span>` : "",
      city ? `<span class="event-detail__place">${escapeHTML(city)}</span>` : "",
      place ? `<span class="event-detail__place">${escapeHTML(place)}</span>` : ""
    ].filter(Boolean).join("");
    const isSemillero = isSemilleroEvent(event);
    if (updateTitle) document.title = `${title} | Cúmulo Bogotá`;
    const mediaMarkup = buildMediaMarkup(event, photos, poster);
    container.innerHTML = `
      <article class="event-detail__card${isSemillero ? " event-detail__card--semillero" : ""}">
        ${mediaMarkup}
        <div class="event-detail__body">
          <h1 class="event-detail__title">${escapeHTML(title)}</h1>
          <div class="event-detail__meta">
            ${metaMarkup}
          </div>
          ${event.descripcion ? `<p class="event-detail__description">${escapeHTML(event.descripcion)}</p>` : ""}
        </div>
      </article>
    `;
    renderCarousel(container.querySelector("[data-event-carousel]"), event, photos);
    setupMediaTabs(container);
  };

  const renderSemilleroGallery = (container, event, photos, driveUrl) => {
    const existing = container.querySelector(".event-detail__gallery");
    if (!photos.length) {
      if (existing) existing.remove();
      return;
    }
    if (!existing) {
      container.insertAdjacentHTML("beforeend", `
        <section class="event-detail__section event-detail__gallery" aria-label="Imágenes de este evento">
          <div class="event-detail__section-head">
            <h2 class="event-detail__section-title">Imágenes de este evento</h2>
            ${driveUrl ? `<a class="btn btn--ghost btn--sm" href="${escapeHTML(driveUrl)}" target="_blank" rel="noopener noreferrer">Abrir carpeta de Google Drive</a>` : ""}
          </div>
          <div data-event-carousel></div>
        </section>
      `);
    }
    renderCarousel(container.querySelector("[data-event-carousel]"), event, photos);
  };

  const renderEventInto = async (container, event, data = null, isActive = () => true, updateTitle = false) => {
    if (!container || !event) return;
    const driveUrl = normalizeExternalUrl(event.carpetaDrive);
    const posterUrl = normalizeImageSrc(event.afiche || event.imagen || "");
    const poster = posterUrl ? { url: posterUrl, alt: "" } : null;
    const photos = normalizePhotos(event).filter((photo) => !poster || photo.url !== poster.url);
    renderEvent(event, photos, driveUrl, container, updateTitle, poster);
    if (typeof fetchEventMedia !== "function") return;
    try {
      const media = await fetchEventMedia({
        nombre: getEventTitle(event),
        fechaTexto: event.fechaTexto || "",
        categoria: event.categoria || "",
        subcategoria: event.subcategoria || ""
      });
      if (!isActive() || !container.isConnected) return;
      const nextPosterUrl = normalizeImageSrc(media.afiche || posterUrl);
      const drivePhotos = Array.isArray(media.fotos) ? media.fotos : [];
      const mergedPhotos = photos.slice();
      const seen = new Set(mergedPhotos.map((photo) => photo.url));
      normalizePhotos({ fotos: drivePhotos }).forEach((photo) => {
        if (seen.has(photo.url)) return;
        seen.add(photo.url);
        mergedPhotos.push(photo);
      });
      const nextPhotos = mergedPhotos.filter((photo) => !nextPosterUrl || photo.url !== nextPosterUrl);
      const posterChanged = nextPosterUrl !== posterUrl;
      const photosChanged = nextPhotos.length !== photos.length ||
        nextPhotos.some((photo, index) => !photos[index] || photo.url !== photos[index].url);
      if (!posterChanged && !photosChanged) return;
      renderEvent(
        event,
        nextPhotos,
        driveUrl,
        container,
        updateTitle,
        nextPosterUrl ? { url: nextPosterUrl, alt: "" } : null
      );
    } catch (error) {
      console.warn("No se pudieron cargar las imágenes de Drive del evento:", error && error.message ? error.message : error);
    }
  };

  const initEventDetail = () => {
    const container = document.getElementById("eventDetail");
    if (!container) return;
    const params = new URLSearchParams(window.location.search);
    const eventId = params.get("id");

    const showNotFound = (message) => {
      document.title = "Evento no encontrado | Cúmulo Bogotá";
      renderState(container, {
        type: "error",
        title: "No se encontró el evento",
        message,
        actionLabel: "Volver a la hoja de vida",
        onAction: () => { window.location.href = "index.html#hoja-de-vida"; }
      });
    };

    const load = async () => {
      renderSkeletons(container, 2);
      if (!eventId) {
        showNotFound("La dirección no incluye el identificador de un evento.");
        return;
      }
      try {
        const data = await fetchEvents();
        const event = data.eventos.find((item) => item.nombre === eventId);
        if (!event) {
          showNotFound("El evento solicitado no existe o fue movido.");
          return;
        }
        await renderEventInto(container, event, data, () => container.isConnected, true);
      } catch (error) {
        renderState(container, {
          type: "error",
          title: "No se pudo cargar el evento",
          message: error.message,
          actionLabel: "Reintentar",
          onAction: load
        });
      }
    };

    load();
  };

  window.CumuloEventDetail = {
    renderEvent: (container, event, data = null, isActive = () => true) => (
      renderEventInto(container, event, data, isActive, false)
    ),
    normalizePhotos,
    normalizeExternalUrl,
    isSemilleroEvent
  };

  if (document.getElementById("eventDetail")) initEventDetail();
})();
