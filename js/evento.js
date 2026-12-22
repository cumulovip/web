(() => {
  "use strict";

  const { CONFIG, fetchJSON, escapeHTML, renderState, renderSkeletons } = window.Cumulo;

  const FALLBACK_EVENT_IMAGE = "assets/img/eventos/charla.png";

  const isEventsData = (data) => Boolean(
    data && Array.isArray(data.eventos) && data.eventos.length > 0 &&
    data.eventos.every((item) => item && item.id && (item.nombre || item.titulo) && item.fecha && item.categoria)
  );

  const getEventTitle = (event) => event.nombre || event.titulo || "";

  const formatEventDate = (iso) => {
    const parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso || "";
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!year || !month || !day) return iso;
    return new Date(year, month - 1, day).toLocaleDateString("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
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
    if (!trimmed || /^javascript:/i.test(trimmed)) return false;
    return /^(https?:\/\/|assets\/|\.{0,2}\/)/i.test(trimmed);
  };

  const toDriveImageUrl = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "";
    const match = trimmed.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^#]*id=)([a-zA-Z0-9_-]+)/);
    if (match) return `https://drive.google.com/thumbnail?id=${encodeURIComponent(match[1])}&sz=w1600`;
    return trimmed;
  };

  const normalizePhotos = (event) => {
    const source = Array.isArray(event.fotos) ? event.fotos : [];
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
        <img src="${escapeHTML(photo.url)}" alt="${escapeHTML(photo.alt || `Imagen ${index + 1} de ${title}`)}" loading="${index === 0 ? "eager" : "lazy"}" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
      </figure>
    `).join("");
    const dots = photos.map((photo, index) => `
      <button class="event-carousel__dot${index === 0 ? " is-active" : ""}" type="button" data-slide="${index}" aria-label="Ir a la imagen ${index + 1}" aria-pressed="${index === 0}"></button>
    `).join("");
    const hasMultiple = photos.length > 1;
    root.innerHTML = `
      <div class="event-carousel" id="eventCarouselWidget" aria-roledescription="carrusel" aria-label="Más imágenes de ${escapeHTML(title)}">
        <div class="event-carousel__viewport">
          <div class="event-carousel__track" id="eventCarouselTrack">${slides}</div>
        </div>
        ${hasMultiple ? `
          <div class="event-carousel__controls">
            <button class="event-carousel__btn" type="button" id="eventCarouselPrev" aria-label="Imagen anterior">←</button>
            <span class="event-carousel__counter" id="eventCarouselCounter" aria-live="polite">1 / ${photos.length}</span>
            <button class="event-carousel__btn" type="button" id="eventCarouselNext" aria-label="Imagen siguiente">→</button>
          </div>
          <div class="event-carousel__dots" role="group" aria-label="Seleccionar imagen">${dots}</div>
        ` : ""}
      </div>
    `;

    if (!hasMultiple) return;

    const widget = document.getElementById("eventCarouselWidget");
    const track = document.getElementById("eventCarouselTrack");
    const counter = document.getElementById("eventCarouselCounter");
    const prevButton = document.getElementById("eventCarouselPrev");
    const nextButton = document.getElementById("eventCarouselNext");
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

  const renderEvent = (event, photos, driveUrl) => {
    const container = document.getElementById("eventDetail");
    if (!container) return;
    const title = getEventTitle(event);
    const dateText = event.fechaTexto || formatEventDate(event.fecha);
    const place = event.lugar || event.ciudad || "";
    const tags = [event.ciudad, event.anio ? String(event.anio) : "", event.categoria].filter(Boolean);
    document.title = `${title} | Cúmulo Sede Bogotá`;
    container.innerHTML = `
      <article class="event-detail__card">
        <div class="event-detail__media">
          <img src="${escapeHTML(event.imagen || FALLBACK_EVENT_IMAGE)}" alt="${escapeHTML(title)}" width="1400" height="900" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
        </div>
        <div class="event-detail__body">
          <div class="event-detail__meta">
            <span>${escapeHTML(dateText)}</span>
          </div>
          <h1 class="event-detail__title">${escapeHTML(title)}</h1>
          ${place ? `<p class="event-detail__place">${escapeHTML(place)}</p>` : ""}
          ${tags.length ? `<div class="event-detail__tags" aria-label="Etiquetas del evento">${tags.map((tag) => `<span class="event-tag">${escapeHTML(tag)}</span>`).join("")}</div>` : ""}
          ${event.descripcion ? `<p class="event-detail__description">${escapeHTML(event.descripcion)}</p>` : ""}
          <section class="event-detail__section" aria-labelledby="event-gallery-title">
            <div class="event-detail__section-head">
              <h2 class="event-detail__section-title" id="event-gallery-title">Más imágenes</h2>
              ${driveUrl ? `<a class="btn btn--ghost btn--sm" href="${escapeHTML(driveUrl)}" target="_blank" rel="noopener noreferrer">Abrir carpeta de Google Drive</a>` : ""}
            </div>
            <div id="eventCarousel"></div>
          </section>
        </div>
      </article>
    `;
    renderCarousel(document.getElementById("eventCarousel"), event, photos);
  };

  const initEventDetail = () => {
    const container = document.getElementById("eventDetail");
    if (!container) return;
    const params = new URLSearchParams(window.location.search);
    const eventId = params.get("id");

    const showNotFound = (message) => {
      document.title = "Evento no encontrado | Cúmulo Sede Bogotá";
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
        const data = await fetchJSON(CONFIG.data.eventos, isEventsData);
        const event = data.eventos.find((item) => item.id === eventId);
        if (!event) {
          showNotFound("El evento solicitado no existe o fue movido.");
          return;
        }
        const driveUrl = normalizeExternalUrl(event.carpetaDrive);
        const photos = normalizePhotos(event);
        renderEvent(event, photos, driveUrl);
        const drivePhotos = await loadDrivePhotos(data, event);
        if (drivePhotos.length) {
          const seen = new Set(photos.map((photo) => photo.url));
          const merged = photos.concat(drivePhotos.filter((photo) => !seen.has(photo.url)));
          renderCarousel(document.getElementById("eventCarousel"), event, merged);
        }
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

  initEventDetail();
})();
