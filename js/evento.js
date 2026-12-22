(() => {
  "use strict";

  const { CONFIG, fetchJSON, escapeHTML, renderState, renderSkeletons } = window.Cumulo;

  const FALLBACK_EVENT_IMAGE = "assets/img/eventos/charla.png";
  const STORAGE_PREFIX = "cumulo-evento-";

  const isEventsData = (data) => Boolean(
    data && Array.isArray(data.eventos) && data.eventos.length > 0 &&
    data.eventos.every((item) => item && item.id && item.titulo && item.fecha && item.categoria)
  );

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

  const storageKey = (id) => `${STORAGE_PREFIX}${id}`;

  const readSavedState = (event) => {
    const fallback = {
      textoExtra: event.textoExtra || "",
      fotos: Array.isArray(event.fotos) ? event.fotos.slice() : []
    };
    try {
      const raw = window.localStorage.getItem(storageKey(event.id));
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        textoExtra: typeof parsed.textoExtra === "string" ? parsed.textoExtra : fallback.textoExtra,
        fotos: Array.isArray(parsed.fotos) ? parsed.fotos.filter((item) => typeof item === "string") : fallback.fotos
      };
    } catch (error) {
      return fallback;
    }
  };

  const writeSavedState = (event, state) => {
    try {
      window.localStorage.setItem(storageKey(event.id), JSON.stringify({
        textoExtra: state.textoExtra,
        fotos: state.fotos
      }));
      return true;
    } catch (error) {
      return false;
    }
  };

  const isSafePhotoUrl = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return false;
    if (/^javascript:/i.test(trimmed)) return false;
    return /^(https?:\/\/|assets\/|\.{0,2}\/)/i.test(trimmed);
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
        renderEvent(event);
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

    const renderEvent = (event) => {
      document.title = `${event.titulo} | Cúmulo Sede Bogotá`;
      const state = readSavedState(event);
      const dateText = event.fechaTexto || formatEventDate(event.fecha);
      const place = [event.lugar, event.ciudad].filter(Boolean).join(" · ");

      container.innerHTML = `
        <article class="event-detail__card">
          <div class="event-detail__media">
            <img src="${escapeHTML(event.imagen || FALLBACK_EVENT_IMAGE)}" alt="${escapeHTML(event.titulo)}" width="1400" height="900" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
          </div>
          <div class="event-detail__body">
            <div class="event-detail__meta">
              <span class="badge badge--yellow">${escapeHTML(event.categoria)}</span>
              <span>${escapeHTML(dateText)}</span>
            </div>
            <h1 class="event-detail__title">${escapeHTML(event.titulo)}</h1>
            ${place ? `<p class="event-detail__place">${escapeHTML(place)}</p>` : ""}
            ${event.descripcion ? `<p class="event-detail__description">${escapeHTML(event.descripcion)}</p>` : ""}

            <section class="event-detail__section" aria-labelledby="event-extra-title">
              <h2 class="event-detail__section-title" id="event-extra-title">Información adicional</h2>
              <p class="event-detail__hint">Puedes ampliar la información de este evento. El texto se guarda en este navegador.</p>
              <label class="sr-only" for="eventExtraText">Texto adicional del evento</label>
              <textarea class="event-detail__textarea" id="eventExtraText" rows="6" placeholder="Escribe aquí más detalles, anécdotas, participantes o resultados del evento…">${escapeHTML(state.textoExtra)}</textarea>
              <div class="event-detail__actions">
                <button class="btn btn--primary btn--sm" type="button" id="eventSaveText">Guardar texto</button>
                <span class="event-detail__status" id="eventTextStatus" role="status"></span>
              </div>
            </section>

            <section class="event-detail__section" aria-labelledby="event-gallery-title">
              <h2 class="event-detail__section-title" id="event-gallery-title">Galería de fotografías</h2>
              <p class="event-detail__hint">Agrega más fotografías por URL o desde tu dispositivo. Las fotografías se guardan en este navegador.</p>
              <div class="event-gallery" id="eventGallery" aria-live="polite"></div>
              <form class="photo-form" id="photoForm">
                <div class="photo-form__row">
                  <label class="photo-form__label" for="photoUrl">Agregar por URL</label>
                  <input class="input" type="url" id="photoUrl" placeholder="https://ejemplo.com/fotografia.jpg" autocomplete="off">
                </div>
                <div class="photo-form__row">
                  <label class="photo-form__label" for="photoFile">O selecciona un archivo</label>
                  <input class="input input--file" type="file" id="photoFile" accept="image/*">
                </div>
                <div class="photo-form__actions">
                  <button class="btn btn--primary btn--sm" type="submit">Agregar fotografía</button>
                  <span class="event-detail__status" id="photoStatus" role="status"></span>
                </div>
              </form>
            </section>
          </div>
        </article>
      `;

      const gallery = document.getElementById("eventGallery");
      const textArea = document.getElementById("eventExtraText");
      const saveTextButton = document.getElementById("eventSaveText");
      const textStatus = document.getElementById("eventTextStatus");
      const photoForm = document.getElementById("photoForm");
      const photoUrl = document.getElementById("photoUrl");
      const photoFile = document.getElementById("photoFile");
      const photoStatus = document.getElementById("photoStatus");

      const setStatus = (element, message, type = "") => {
        if (!element) return;
        element.textContent = message;
        element.className = `event-detail__status${type ? ` is-${type}` : ""}`;
      };

      const persist = () => {
        const ok = writeSavedState(event, state);
        if (!ok) {
          setStatus(photoStatus, "No se pudo guardar en este navegador. Puede que el almacenamiento esté lleno o bloqueado.", "error");
        }
        return ok;
      };

      const renderGallery = () => {
        if (!state.fotos.length) {
          gallery.innerHTML = '<p class="event-gallery__empty">Aún no hay fotografías adicionales para este evento.</p>';
          return;
        }
        const fragment = document.createDocumentFragment();
        state.fotos.forEach((photo, index) => {
          const item = document.createElement("figure");
          item.className = "event-gallery__item";
          item.innerHTML = `
            <img src="${escapeHTML(photo)}" alt="Fotografía ${index + 1} de ${escapeHTML(event.titulo)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
            <button class="event-gallery__remove" type="button" data-photo-index="${index}" aria-label="Eliminar fotografía ${index + 1}">Eliminar</button>
          `;
          item.querySelector(".event-gallery__remove").addEventListener("click", () => {
            state.fotos.splice(index, 1);
            persist();
            renderGallery();
            setStatus(photoStatus, "Fotografía eliminada.", "success");
          });
          fragment.appendChild(item);
        });
        gallery.replaceChildren(fragment);
      };

      const saveText = (message = "Texto guardado en este navegador.") => {
        state.textoExtra = textArea.value;
        const ok = writeSavedState(event, state);
        setStatus(textStatus, ok ? message : "No se pudo guardar el texto en este navegador.", ok ? "success" : "error");
      };

      saveTextButton.addEventListener("click", () => saveText());
      textArea.addEventListener("input", () => {
        state.textoExtra = textArea.value;
        window.clearTimeout(textArea._saveTimer);
        textArea._saveTimer = window.setTimeout(() => {
          const ok = writeSavedState(event, state);
          setStatus(textStatus, ok ? "Guardado automáticamente." : "No se pudo guardar el texto en este navegador.", ok ? "success" : "error");
        }, 500);
      });

      photoForm.addEventListener("submit", (submitEvent) => {
        submitEvent.preventDefault();
        const url = photoUrl.value.trim();
        const file = photoFile.files && photoFile.files[0];
        if (!url && !file) {
          setStatus(photoStatus, "Escribe una URL o selecciona un archivo de imagen.", "error");
          return;
        }
        if (url) {
          if (!isSafePhotoUrl(url)) {
            setStatus(photoStatus, "La URL debe comenzar con http://, https:// o una ruta relativa válida.", "error");
            return;
          }
          state.fotos.push(url);
          const ok = persist();
          photoUrl.value = "";
          renderGallery();
          setStatus(photoStatus, ok ? "Fotografía agregada." : "Fotografía agregada, pero no se pudo guardar en este navegador.", ok ? "success" : "error");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== "string") {
            setStatus(photoStatus, "No se pudo leer el archivo seleccionado.", "error");
            return;
          }
          state.fotos.push(reader.result);
          const ok = persist();
          photoFile.value = "";
          renderGallery();
          setStatus(photoStatus, ok ? "Fotografía agregada desde tu dispositivo." : "Fotografía agregada, pero no se pudo guardar en este navegador.", ok ? "success" : "error");
        };
        reader.onerror = () => {
          setStatus(photoStatus, "No se pudo leer el archivo seleccionado.", "error");
        };
        reader.readAsDataURL(file);
      });

      renderGallery();
    };

    load();
  };

  initEventDetail();
})();
