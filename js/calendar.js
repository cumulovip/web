(() => {
  "use strict";

  const { fetchUpcomingEvents, createCalendarEvent, uploadContentImage, renderState, observeReveals } = window.Cumulo;
  const FALLBACK_POSTER = "assets/img/eventos/charla.webp";
  const DEFAULT_REGISTRATION_URL = "https://forms.gle/qg525rknDjcXKZFbA";
  const ATTENDANCE_URL = "https://forms.gle/e2Yremz1zDkMmZvq9";
  const grid = document.getElementById("upcomingEventsGrid");
  const createEventButton = document.getElementById("createCalendarEventButton");

  if (!grid) return;

  const signupDialog = document.createElement("dialog");
  signupDialog.className = "profile-dialog profile-dialog--event";
  signupDialog.setAttribute("aria-labelledby", "upcomingEventDialogTitle");
  signupDialog.setAttribute("aria-describedby", "upcomingEventDialogDescription");
  signupDialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
          <h2 class="profile-dialog__title" id="upcomingEventDialogTitle"></h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-upcoming-event-close>×</button>
      </header>
      <p class="profile-dialog__intro" id="upcomingEventDialogDescription" data-upcoming-event-description hidden></p>
      <p class="profile-dialog__intro" data-upcoming-event-date></p>
      <div class="profile-dialog__choices">
        <a class="btn btn--primary btn--block" data-upcoming-event-attendance>Registra tu asistencia</a>
        <a class="btn btn--brand btn--block" data-upcoming-event-registration>Inscríbete a este evento</a>
      </div>
    </div>
  `;
  document.body.appendChild(signupDialog);
  const signupDialogTitle = signupDialog.querySelector("#upcomingEventDialogTitle");
  const signupDialogDescription = signupDialog.querySelector("[data-upcoming-event-description]");
  const signupDialogDate = signupDialog.querySelector("[data-upcoming-event-date]");
  const attendanceLink = signupDialog.querySelector("[data-upcoming-event-attendance]");
  const registrationLink = signupDialog.querySelector("[data-upcoming-event-registration]");
  const getRegistrationUrl = (value) => {
    const url = String(value || "").trim();
    return /^https?:\/\//i.test(url) ? url : DEFAULT_REGISTRATION_URL;
  };

  signupDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if ((target && target.closest("[data-upcoming-event-close]")) || event.target === signupDialog) {
      signupDialog.close();
    }
  });
  signupDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    signupDialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !signupDialog.open) return;
    event.preventDefault();
    signupDialog.close();
  });

  const createEventDialog = document.createElement("dialog");
  createEventDialog.className = "profile-dialog profile-dialog--event";
  createEventDialog.setAttribute("aria-labelledby", "calendarEventCreateTitle");
  createEventDialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
          <h2 class="profile-dialog__title" id="calendarEventCreateTitle">Agregar nuevo evento</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-calendar-event-close>×</button>
      </header>
      <form class="profile-form" data-calendar-event-form>
        <label class="profile-form__field">Título
          <input name="title" type="text" maxlength="180" required>
        </label>
        <label class="profile-form__field">Fecha
          <input name="date" type="date" required>
        </label>
        <div class="profile-form__row">
          <label class="profile-form__field">Hora de inicio
            <input name="startTime" type="time">
          </label>
          <label class="profile-form__field">Hora de finalización
            <input name="endTime" type="time">
          </label>
        </div>
        <p class="profile-dialog__intro">Deja ambas horas vacías para crear un evento de todo el día.</p>
        <label class="profile-form__field">Descripción
          <textarea name="description" maxlength="2000"></textarea>
        </label>
        <label class="profile-form__field">Enlace de inscripción
          <input name="registrationUrl" type="url">
        </label>
        <label class="profile-form__field">Subir imagen
          <input name="poster" type="file" accept="image/*">
        </label>
        <p class="profile-dialog__status" data-calendar-event-status role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar evento</button>
      </form>
    </div>
  `;
  document.body.appendChild(createEventDialog);
  const createEventForm = createEventDialog.querySelector("[data-calendar-event-form]");
  const createEventStatus = createEventDialog.querySelector("[data-calendar-event-status]");
  const createEventSubmit = createEventForm.querySelector('[type="submit"]');
  const setCreateEventStatus = (message) => {
    createEventStatus.textContent = message;
    createEventStatus.hidden = !message;
  };

  createEventButton?.addEventListener("click", () => {
    if (!window.CumuloAdmin || !window.CumuloAdmin.enabled) return;
    createEventForm.reset();
    setCreateEventStatus("");
    createEventSubmit.disabled = false;
    createEventSubmit.textContent = "Guardar evento";
    const dateInput = createEventForm.querySelector('[name="date"]');
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = today;
    dateInput.value = today;
    if (!createEventDialog.open) createEventDialog.showModal();
    createEventForm.querySelector('[name="title"]').focus();
  });

  createEventDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if ((target && target.closest("[data-calendar-event-close]")) || event.target === createEventDialog) {
      createEventDialog.close();
    }
  });
  createEventDialog.addEventListener("close", () => {
    if (createEventButton && !createEventButton.hidden) createEventButton.focus();
  });
  createEventForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!window.CumuloAdmin || !window.CumuloAdmin.enabled) return;
    const formData = new FormData(createEventForm);
    const values = {
      title: String(formData.get("title") || "").trim(),
      date: String(formData.get("date") || "").trim(),
      startTime: String(formData.get("startTime") || "").trim(),
      endTime: String(formData.get("endTime") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      registrationUrl: String(formData.get("registrationUrl") || "").trim()
    };
    if (Boolean(values.startTime) !== Boolean(values.endTime)) {
      setCreateEventStatus("Completa ambas horas o déjalas vacías para un evento de todo el día.");
      return;
    }

    const posterValue = formData.get("poster");
    const posterFile = posterValue instanceof File && posterValue.name ? posterValue : null;
    createEventSubmit.disabled = true;
    createEventSubmit.textContent = "Guardando…";
    setCreateEventStatus("");
    let eventCreated = false;
    try {
      const token = sessionStorage.getItem("cumulo-admin-token") || "";
      const result = await createCalendarEvent({ values, token });
      if (!result || result.ok !== true || !result.eventId) {
        throw new Error(result && result.error ? result.error : "Apps Script no confirmó la creación del evento.");
      }
      eventCreated = true;
      if (posterFile) {
        const imageResult = await uploadContentImage({
          sheet: "calendario",
          eventId: result.eventId,
          file: posterFile,
          token
        });
        if (!imageResult || imageResult.ok !== true) {
          throw new Error(imageResult && imageResult.error ? imageResult.error : "Apps Script no confirmó la imagen.");
        }
      }
      createEventDialog.close();
      window.dispatchEvent(new CustomEvent("cumulo:content-updated", {
        detail: { sheet: "calendario" }
      }));
    } catch (error) {
      if (eventCreated) {
        setCreateEventStatus(`El evento se creó, pero no se pudo subir la imagen: ${error.message || "error desconocido"}`);
        createEventSubmit.textContent = "Evento creado";
        window.dispatchEvent(new CustomEvent("cumulo:content-updated", {
          detail: { sheet: "calendario" }
        }));
      } else {
        setCreateEventStatus(error.message || "No se pudo crear el evento.");
        createEventSubmit.disabled = false;
        createEventSubmit.textContent = "Guardar evento";
      }
    }
  });

  const formatEventDate = (event) => {
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    const options = event.allDay
      ? { day: "numeric", month: "long", year: "numeric", timeZone: "America/Bogota" }
      : { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" };
    return new Intl.DateTimeFormat("es-CO", options).format(date);
  };

  const openSignupDialog = (event) => {
    if (typeof signupDialog.showModal !== "function") return false;
    signupDialogTitle.textContent = String(event.title || "");
    signupDialogDescription.textContent = String(event.description || "");
    signupDialogDescription.hidden = !signupDialogDescription.textContent;
    signupDialogDate.textContent = formatEventDate(event);
    attendanceLink.href = ATTENDANCE_URL;
    attendanceLink.target = "_blank";
    attendanceLink.rel = "noopener noreferrer";
    registrationLink.href = getRegistrationUrl(
      event.registrationUrl || grid.dataset.registrationUrl || DEFAULT_REGISTRATION_URL
    );
    registrationLink.target = "_blank";
    registrationLink.rel = "noopener noreferrer";
    signupDialog.showModal();
    return true;
  };

  const createEventCard = (event, index) => {
    const card = document.createElement("article");
    const link = document.createElement("a");
    const media = document.createElement("div");
    const image = document.createElement("img");
    const body = document.createElement("div");
    const title = document.createElement("h3");
    const date = document.createElement("p");
    const description = document.createElement("p");

    card.className = "event-card event-card--upcoming";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    link.className = "event-card__link";
    link.href = getRegistrationUrl(
      event.registrationUrl || grid.dataset.registrationUrl || DEFAULT_REGISTRATION_URL
    );
    link.setAttribute("aria-label", `Ver opciones para ${event.title}`);
    link.addEventListener("click", (clickEvent) => {
      if (openSignupDialog(event)) clickEvent.preventDefault();
    });

    media.className = "event-card__media";
    image.alt = `Afiche de ${event.title}`;
    image.loading = "lazy";
    image.width = 1200;
    image.height = 800;
    image.addEventListener("error", () => {
      image.src = FALLBACK_POSTER;
      image.onerror = null;
    }, { once: true });
    if (event.posterUrl) {
      image.src = event.posterUrl;
      media.appendChild(image);
    }

    body.className = "event-card__body";
    title.className = "event-card__title";
    title.textContent = event.title;
    date.className = "event-card__date";
    date.textContent = formatEventDate(event);
    description.className = "event-card__desc";
    description.textContent = event.description || "";

    body.append(title, date);
    if (description.textContent) body.appendChild(description);
    if (event.posterUrl) link.appendChild(media);
    link.appendChild(body);
    card.appendChild(link);
    if (event.eventId) {
      window.CumuloAdmin.registerCard(card, {
        sheet: "calendario",
        identity: event.eventId,
        eventId: event.eventId,
        values: {
          eventId: event.eventId,
          title: event.title,
          posterUrl: event.posterUrl,
          eventDate: event.eventDate,
          startTime: event.allDay ? "" : event.startTime,
          endTime: event.allDay ? "" : event.endTime,
          location: event.location,
          categories: event.categories
        }
      });
    }
    return card;
  };

  const load = async () => {
    grid.setAttribute("aria-busy", "true");
    renderState(grid, { type: "loading", message: "Cargando próximos eventos…" });
    try {
      const events = await fetchUpcomingEvents();
      if (!events.length) {
        renderState(grid, {
          title: "No hay próximos eventos publicados",
          message: "Cuando agreguemos actividades al Google Calendar, aparecerán aquí."
        });
        return;
      }
      const fragment = document.createDocumentFragment();
      events.forEach((event, index) => {
        const safeEvent = {
          ...event,
          title: String(event.title || "").trim(),
          description: String(event.description || "").trim(),
          startTime: String(event.startTime || ""),
          endTime: String(event.endTime || ""),
          eventDate: String(event.eventDate || ""),
          posterUrl: String(event.posterUrl || ""),
          registrationUrl: String(event.registrationUrl || ""),
          location: String(event.location || ""),
          categories: Array.isArray(event.categories) ? event.categories : []
        };
        if (safeEvent.title) fragment.appendChild(createEventCard(safeEvent, index));
      });
      if (!fragment.childNodes.length) {
        renderState(grid, {
          title: "No hay próximos eventos publicados",
          message: "Cuando agreguemos actividades al Google Calendar, aparecerán aquí."
        });
        return;
      }
      grid.replaceChildren(fragment);
      observeReveals(grid);
    } catch (error) {
      renderState(grid, {
        type: "error",
        title: "No se pudieron cargar los próximos eventos",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: load
      });
    } finally {
      grid.setAttribute("aria-busy", "false");
    }
  };

  window.addEventListener("cumulo:content-updated", (event) => {
    if (event.detail && event.detail.sheet === "calendario") load();
  });

  load();
})();
