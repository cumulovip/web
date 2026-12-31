(() => {
  "use strict";

  const {
    fetchUpcomingEvents,
    createCalendarEvent,
    uploadContentImage,
    submitRegistration,
    normalizeImageSrc,
    getImageCandidates,
    submitAttendance,
    renderState,
    observeReveals,
    escapeHTML,
    getCurrentProfile
  } = window.Cumulo;
  const grid = document.getElementById("upcomingEventsGrid");
  const createEventButton = document.getElementById("createCalendarEventButton");
  const DEFAULT_EVENT_POSTER = "assets/img/afiche-default.svg";

  if (!grid) return;

  const signupDialog = document.createElement("dialog");
  signupDialog.className = "profile-dialog profile-dialog--event";
  signupDialog.setAttribute("aria-labelledby", "upcomingEventDialogTitle");
  signupDialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
          <h2 class="profile-dialog__title" id="upcomingEventDialogTitle"></h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-upcoming-event-close>×</button>
      </header>
      <form class="profile-form" data-upcoming-event-registration-form hidden>
        <p class="profile-dialog__intro">Completa tus datos para inscribirte en esta actividad.</p>
        <label class="profile-form__field">Nombre completo
          <input name="nombre" type="text" autocomplete="name" maxlength="120" required>
        </label>
        <label class="profile-form__field">Correo electrónico
          <input name="correo" type="email" autocomplete="email" maxlength="254" required>
        </label>
        <label class="profile-form__field">Teléfono
          <input name="telefono" type="tel" inputmode="tel" autocomplete="tel" minlength="7" maxlength="30" required>
        </label>
        <label class="profile-form__field">Actividad
          <input name="actividad" type="text" readonly tabindex="-1" aria-readonly="true">
        </label>
        <label class="profile-form__field">Fecha
          <input name="fecha" type="text" readonly tabindex="-1" aria-readonly="true">
        </label>
        <div class="profile-form__terms">
          <p class="profile-form__terms-title">Términos y condiciones</p>
          <ol>
            <li>Esta es una actividad organizada por Cúmulo y esta inscripción es un compromiso de asistencia.</li>
            <li>Antes de confirmar verifica que tienes este día disponible.</li>
            <li>Si no asistes a esta actividad, se te restarán <strong>500 puntos</strong> y quedarás <strong>bloqueado</strong> para la siguiente actividad de Cúmulo.</li>
            <li>Si no asistes o cancelas más de 3 veces por semestre, serás eliminado del Semillero.</li>
            <li>En caso de que no puedas asistir debes avisar al menos 24 horas antes al WhatsApp 3332503218. Si no avisas, será considerado como una inasistencia.</li>
            <li>Si quieres invitar a alguien, debe también llenar el formulario. No se dejará participar a personas que no llenen el formulario. Cada evento tiene cupos limitados.</li>
          </ol>
        </div>
        <label class="profile-check">
          <input name="terminos" type="checkbox" required>
          <span>Acepto los términos y condiciones</span>
        </label>
        <p class="profile-dialog__status" data-upcoming-event-registration-status role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Enviar inscripción</button>
      </form>
      <form class="profile-form" data-upcoming-event-attendance-form hidden>
        <p class="profile-dialog__intro">Registra tu asistencia mientras el evento está en curso.</p>
        <label class="profile-form__field">Correo electrónico
          <input name="correo" type="email" autocomplete="email" maxlength="254" required>
        </label>
        <label class="profile-form__field">Fecha
          <input name="fecha" type="text" readonly tabindex="-1" aria-readonly="true">
        </label>
        <label class="profile-form__field">Actividad
          <input name="actividad" type="text" readonly tabindex="-1" aria-readonly="true">
        </label>
        <label class="profile-form__field">Palabra clave
          <input name="palabraClave" type="text" maxlength="120" autocomplete="off" autocapitalize="none" spellcheck="false" required>
        </label>
        <label class="profile-form__field">¿Qué te pareció la charla?
          <textarea name="opiniones" maxlength="1500" required></textarea>
          <small class="profile-form__hint">Si crees que algo puede mejorar puedes escribirlo aquí.</small>
        </label>
        <label class="profile-form__field">Escribe algo que hayas aprendido hoy
          <textarea name="aprendizajes" maxlength="1500" required></textarea>
        </label>
        <p class="profile-dialog__status" data-upcoming-event-attendance-status role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Registrar asistencia</button>
      </form>
    </div>
  `;
  document.body.appendChild(signupDialog);

  const calendarPromptDialog = document.createElement("dialog");
  calendarPromptDialog.className = "profile-dialog profile-dialog--calendar-prompt";
  calendarPromptDialog.setAttribute("aria-labelledby", "calendarPromptTitle");
  calendarPromptDialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Inscripción registrada</p>
          <h2 class="profile-dialog__title" id="calendarPromptTitle">¿Agregar este evento a tu Google Calendar?</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-calendar-prompt-close>×</button>
      </header>
      <div class="calendar-prompt__body">
        <p class="profile-dialog__intro" data-calendar-prompt-message></p>
        <a class="btn btn--primary btn--block" data-calendar-prompt-link href="#" target="_blank" rel="noopener noreferrer">Añadir a Google Calendar</a>
        <button class="profile-form__back" type="button" data-calendar-prompt-close>Ahora no</button>
      </div>
    </div>
  `;
  document.body.appendChild(calendarPromptDialog);
  const calendarPromptMessage = calendarPromptDialog.querySelector("[data-calendar-prompt-message]");
  const calendarPromptLink = calendarPromptDialog.querySelector("[data-calendar-prompt-link]");
  const closeCalendarPrompt = () => {
    if (calendarPromptDialog.open) calendarPromptDialog.close();
  };
  calendarPromptDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if ((target && target.closest("[data-calendar-prompt-close]")) || event.target === calendarPromptDialog) {
      closeCalendarPrompt();
    }
  });
  calendarPromptDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeCalendarPrompt();
  });
  calendarPromptLink.addEventListener("click", () => closeCalendarPrompt());

  const openCalendarPrompt = (event) => {
    if (!event) return;
    const url = getGoogleCalendarEventUrl(event);
    if (!url || url === "#") return;
    calendarPromptMessage.textContent = `Tu inscripción a “${event.title}” quedó registrada. Puedes añadir este evento a tu Google Calendar.`;
    calendarPromptLink.href = url;
    if (typeof calendarPromptDialog.showModal === "function" && !calendarPromptDialog.open) {
      calendarPromptDialog.showModal();
    }
  };

  const signupPanel = signupDialog.querySelector(".profile-dialog__panel");
  const signupDialogTitle = signupDialog.querySelector("#upcomingEventDialogTitle");
  const registrationForm = signupDialog.querySelector("[data-upcoming-event-registration-form]");
  const attendanceForm = signupDialog.querySelector("[data-upcoming-event-attendance-form]");
  const registrationStatus = signupDialog.querySelector("[data-upcoming-event-registration-status]");
  const attendanceStatus = signupDialog.querySelector("[data-upcoming-event-attendance-status]");
  const registrationEmailInput = registrationForm.querySelector('[name="correo"]');
  const registrationEmailField = registrationEmailInput.closest("label");
  const registrationSubmit = registrationForm.querySelector('[type="submit"]');
  const attendanceEmailInput = attendanceForm.querySelector('[name="correo"]');
  const attendanceEmailField = attendanceEmailInput.closest("label");
  const attendanceSubmit = attendanceForm.querySelector('[type="submit"]');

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
          <textarea name="description" maxlength="2000" required></textarea>
        </label>
        <label class="profile-form__field">Categoría
          <select name="categoria" required></select>
        </label>
        <label class="profile-form__field">Subcategoría
          <select name="subcategoria" required disabled></select>
        </label>
        <fieldset class="profile-form__field profile-form__categories">
          <legend>Etiquetas</legend>
          <div class="profile-form__checks" data-calendar-event-tags></div>
        </fieldset>
        <label class="profile-form__field">Ciudad
          <input name="ciudad" type="text" maxlength="120" required>
        </label>
        <label class="profile-form__field">Lugar
          <input name="lugar" type="text" maxlength="200" required>
        </label>
        <label class="profile-form__field">Cupos disponibles (opcional)
          <input name="cupos" type="number" min="1" step="1" inputmode="numeric" placeholder="Sin límite">
        </label>
        <label class="profile-form__field">Palabra clave para la asistencia
          <input name="palabraClave" type="text" maxlength="120" autocomplete="off" autocapitalize="none" spellcheck="false" required>
        </label>
        <label class="btn btn--ghost btn--sm file-upload">
          <input name="poster" type="file" accept="image/*">
          <span data-file-upload-label data-default-label="Subir imagen">Subir imagen</span>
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
  const createEventCategory = createEventForm.querySelector('[name="categoria"]');
  const createEventSubcategory = createEventForm.querySelector('[name="subcategoria"]');
  const createEventTags = createEventForm.querySelector("[data-calendar-event-tags]");
  const eventCategoryOptions = typeof window.Cumulo.getEventTypeOptions === "function"
    ? window.Cumulo.getEventTypeOptions()
    : [];
  const eventTagOptions = typeof window.Cumulo.getEventTagOptions === "function"
    ? window.Cumulo.getEventTagOptions()
    : [];
  createEventCategory.innerHTML = `<option value="" disabled selected>Selecciona una categoría</option>` +
    eventCategoryOptions.map((category) => (
      `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`
    )).join("");
  const updateCreateEventSubcategories = () => {
    const options = typeof window.Cumulo.getEventSubcategoryOptions === "function"
      ? window.Cumulo.getEventSubcategoryOptions(createEventCategory.value)
      : [];
    createEventSubcategory.innerHTML = `<option value="" disabled selected>Selecciona una subcategoría</option>` +
      options.map((option) => (
        `<option value="${escapeHTML(option.label)}">${escapeHTML(option.label)}</option>`
      )).join("");
    createEventSubcategory.disabled = !options.length;
    if (!options.length) createEventSubcategory.value = "";
  };
  createEventCategory.addEventListener("change", updateCreateEventSubcategories);
  updateCreateEventSubcategories();
  createEventTags.innerHTML = eventTagOptions.map((tag) => `
    <label class="profile-check">
      <input type="checkbox" name="etiquetas" value="${escapeHTML(tag)}">
      <span>${escapeHTML(tag)}</span>
    </label>
  `).join("");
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
    updateCreateEventSubcategories();
    if (!createEventDialog.open) createEventDialog.showModal();
    createEventForm.querySelector('[name="title"]').focus();
  });

  createEventDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest("[data-calendar-event-close]")) {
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
      categoria: String(formData.get("categoria") || "").trim(),
      subcategoria: String(formData.get("subcategoria") || "").trim(),
      etiquetas: formData.getAll("etiquetas").map((tag) => String(tag).trim()).filter(Boolean),
      ciudad: String(formData.get("ciudad") || "").trim(),
      lugar: String(formData.get("lugar") || "").trim(),
      cupos: String(formData.get("cupos") || "").trim(),
      palabraClave: String(formData.get("palabraClave") || "").trim()
    };
    const allowedSubcategories = typeof window.Cumulo.getEventSubcategoryOptions === "function"
      ? window.Cumulo.getEventSubcategoryOptions(values.categoria).map((option) => option.label)
      : [];
    if (!eventCategoryOptions.includes(values.categoria) || !allowedSubcategories.includes(values.subcategoria)) {
      setCreateEventStatus("Selecciona una categoría y una subcategoría válidas.");
      return;
    }
    if (!values.ciudad || !values.lugar) {
      setCreateEventStatus("Completa la ciudad y el lugar del evento.");
      return;
    }
    if (!values.palabraClave) {
      setCreateEventStatus("Ingresa una palabra clave para registrar la asistencia.");
      return;
    }
    if (values.etiquetas.some((tag) => !eventTagOptions.includes(tag))) {
      setCreateEventStatus("Selecciona únicamente las etiquetas disponibles.");
      return;
    }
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

  const BOGOTA_TIME_ZONE = "America/Bogota";

  const formatEventDate = (event) => {
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    const dateLabel = new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: BOGOTA_TIME_ZONE
    }).format(date);
    if (event.allDay) return dateLabel;
    const timeLabel = new Intl.DateTimeFormat("es-CO", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: BOGOTA_TIME_ZONE
    }).format(date);
    return `${dateLabel} a las ${timeLabel}`;
  };

  const formatEventSchedule = (event) => {
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    const dateLabel = new Intl.DateTimeFormat("es-CO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: BOGOTA_TIME_ZONE
    }).format(date).replace(/,\s*/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    const capitalizedDateLabel = dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);
    if (event.allDay) return `${capitalizedDateLabel} - Todo el día`;
    const timeLabel = new Intl.DateTimeFormat("es-CO", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: BOGOTA_TIME_ZONE
    }).format(date)
      .replace(/\s+/g, " ")
      .replace(/\b([ap])\.\s*m\.?/i, "$1.m.")
      .toLowerCase();
    return `${capitalizedDateLabel} - ${timeLabel}`;
  };

  const formatEventDateOnly = (event) => {
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Bogota"
    }).format(date);
  };

  const getGoogleCalendarEventUrl = (event) => {
    if (!event || !event.title) return "#";
    let dates = "";
    if (event.allDay) {
      const dateIso = event.eventDateIso || event.eventDate || (event.startTime ? getBogotaDateIso(new Date(event.startTime)) : "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return "#";
      const parts = dateIso.split("-").map(Number);
      const nextDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1));
      const startDate = dateIso.replace(/-/g, "");
      const endDate = `${nextDate.getUTCFullYear()}${String(nextDate.getUTCMonth() + 1).padStart(2, "0")}${String(nextDate.getUTCDate()).padStart(2, "0")}`;
      dates = `${startDate}/${endDate}`;
    } else {
      const start = new Date(event.startTime);
      const end = new Date(event.endTime);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "#";
      const formatDate = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
      dates = `${formatDate(start)}/${formatDate(end)}`;
    }
    const location = [event.ciudad, event.lugar].filter(Boolean).join(", ");
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: event.title || "",
      dates,
      details: event.description || "",
      location
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const getBogotaDateIso = (dateValue) => {
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: BOGOTA_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date).reduce((result, part) => {
      if (part.type !== "literal") result[part.type] = part.value;
      return result;
    }, {});
    return parts.year && parts.month && parts.day
      ? `${parts.year}-${parts.month}-${parts.day}`
      : "";
  };

  const getEventDateIso = (event) => {
    const provided = String(event.eventDate || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(provided)) return provided;
    return getBogotaDateIso(event.startTime);
  };

  const getEventAttendanceEndAt = (event, eventDate) => {
    const date = eventDate || getEventDateIso(event);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
    return new Date(`${date}T23:59:59.999-05:00`).getTime();
  };

  const getEventEndAt = (event) => {
    if (event.allDay) return getEventAttendanceEndAt(event, getEventDateIso(event));
    const endAt = new Date(event.endTime || "").getTime();
    if (Number.isFinite(endAt)) return endAt;
    return getEventAttendanceEndAt(event, getEventDateIso(event));
  };

  const getRegistrationAvailability = (event) => {
    const endAt = getEventEndAt(event);
    if (Number.isFinite(endAt) && Date.now() >= endAt) {
      return {
        allowed: false,
        message: "El evento ya finalizó. Las inscripciones están cerradas."
      };
    }
    return { allowed: true, message: "" };
  };

  const normalizeAvailableSpots = (value) => {
    if (value === null || value === undefined || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? Math.floor(number) : null;
  };

  const formatAvailableSpots = (count) => {
    if (!Number.isFinite(count)) return "Sin límite de cupos";
    return `Cupos disponibles: ${Math.max(0, Math.floor(count))}`;
  };

  let currentEvent = null;
  let signupSessionId = 0;
  let attendanceWindowTimer = null;
  let registrationSubmitted = false;
  let registrationPending = false;
  let attendanceSubmitted = false;
  let attendancePending = false;

  const setFormStatus = (element, message, type = "error") => {
    element.textContent = message;
    element.dataset.type = type;
    element.hidden = !message;
  };

  const syncRegistrationAvailability = () => {
    if (!currentEvent || registrationForm.hidden || registrationSubmitted || registrationPending) return;
    const availability = getRegistrationAvailability(currentEvent);
    const isFull = currentEvent.cuposDisponibles === 0;
    if (availability.allowed && !isFull) return;
    setFormStatus(
      registrationStatus,
      availability.allowed ? "No quedan cupos disponibles para este evento." : availability.message,
      "error"
    );
    registrationSubmit.disabled = true;
    registrationSubmit.textContent = "Inscripciones cerradas";
  };

  const showDialogView = (view) => {
    const views = {
      registration: registrationForm,
      attendance: attendanceForm
    };
    const activeView = views[view] ? view : "registration";
    Object.entries(views).forEach(([name, element]) => {
      element.hidden = name !== activeView;
    });
    signupPanel.scrollTop = 0;
  };

  const clearAttendanceWindowTimer = () => {
    if (attendanceWindowTimer === null) return;
    window.clearTimeout(attendanceWindowTimer);
    attendanceWindowTimer = null;
  };

  const resetSignupForms = () => {
    clearAttendanceWindowTimer();
    registrationPending = false;
    attendancePending = false;
    registrationForm.reset();
    attendanceForm.reset();
    setFormStatus(registrationStatus, "");
    setFormStatus(attendanceStatus, "");
    registrationSubmit.disabled = false;
    registrationSubmit.textContent = "Enviar inscripción";
    attendanceSubmit.disabled = false;
    attendanceSubmit.textContent = "Registrar asistencia";
  };

  const populateEventFields = (form) => {
    if (!currentEvent) return;
    const activityInput = form.querySelector('[name="actividad"]');
    const dateInput = form.querySelector('[name="fecha"]');
    if (activityInput) activityInput.value = currentEvent.title;
    if (dateInput) dateInput.value = formatEventDateOnly(currentEvent);
  };

  const getAttendanceAvailability = (event) => {
    const start = new Date(event.startTime).getTime();
    const eventDate = getEventDateIso(event);
    const endOfDay = getEventAttendanceEndAt(event, eventDate);
    if (Number.isNaN(start) || !eventDate || Number.isNaN(endOfDay)) {
      return {
        allowed: false,
        message: "No se pudo verificar la fecha del evento. El formulario de asistencia no está disponible."
      };
    }
    if (getBogotaDateIso(new Date()) !== eventDate) {
      return {
        allowed: false,
        message: "El registro de asistencia solo está disponible el mismo día del evento."
      };
    }
    const now = Date.now();
    if (now < start) {
      return {
        allowed: false,
        message: "El evento aún no ha comenzado. El registro de asistencia estará disponible desde la hora de inicio."
      };
    }
    if (now > endOfDay) {
      return {
        allowed: false,
        message: "El día del evento terminó. El registro de asistencia ya no está disponible."
      };
    }
    return { allowed: true, message: "" };
  };

  const hideAttendanceForAvailability = (message) => {
    clearAttendanceWindowTimer();
    attendancePending = false;
    attendanceSubmit.disabled = true;
    attendanceSubmit.textContent = "Registro cerrado";
    setFormStatus(attendanceStatus, message, "error");
  };

  const scheduleAttendanceWindowCheck = (overrideDelay) => {
    clearAttendanceWindowTimer();
    if (!currentEvent || attendanceForm.hidden) return;
    let delay = overrideDelay;
    if (typeof delay !== "number") {
      const endOfDay = getEventAttendanceEndAt(currentEvent, currentEvent.eventDateIso);
      if (Number.isNaN(endOfDay)) return;
      delay = Math.max(0, endOfDay - Date.now()) + 50;
    }
    attendanceWindowTimer = window.setTimeout(() => {
      attendanceWindowTimer = null;
      if (!currentEvent || attendanceForm.hidden) return;
      const availability = getAttendanceAvailability(currentEvent);
      if (availability.allowed) {
        scheduleAttendanceWindowCheck();
        return;
      }
      if (attendancePending) {
        scheduleAttendanceWindowCheck(500);
        return;
      }
      hideAttendanceForAvailability(availability.message);
    }, Math.min(delay, 2147483000));
  };

  const openRegistrationForm = () => {
    if (!currentEvent) return;
    clearAttendanceWindowTimer();
    const availability = getRegistrationAvailability(currentEvent);
    const isFull = currentEvent.cuposDisponibles === 0;
    if (!availability.allowed || isFull) {
      setFormStatus(
        registrationStatus,
        availability.allowed ? "No quedan cupos disponibles para este evento." : availability.message,
        "error"
      );
      registrationSubmit.disabled = true;
      registrationSubmit.textContent = "Inscripciones cerradas";
      showDialogView("registration");
      return;
    }
    const profile = typeof getCurrentProfile === "function" ? getCurrentProfile() : null;
    const email = String(profile && profile.email || "").trim();
    registrationEmailField.hidden = Boolean(email);
    registrationEmailInput.readOnly = Boolean(email);
    registrationEmailInput.required = !email;
    if (email) registrationEmailInput.value = email;
    const nameInput = registrationForm.querySelector('[name="nombre"]');
    const profileFullName = String(profile && (profile.fullName || profile.nombre_completo || profile.nombreCompleto) || "").trim();
    if (nameInput) {
      if (profileFullName) {
        nameInput.value = profileFullName;
        nameInput.readOnly = true;
        nameInput.tabIndex = -1;
        nameInput.setAttribute("aria-readonly", "true");
      } else {
        nameInput.readOnly = false;
        nameInput.removeAttribute("aria-readonly");
        nameInput.tabIndex = 0;
      }
    }
    const phoneInput = registrationForm.querySelector('[name="telefono"]');
    const profilePhone = String(profile && (profile.phone || profile.telefono) || "").trim();
    if (phoneInput) {
      phoneInput.value = profilePhone;
      phoneInput.readOnly = true;
      phoneInput.tabIndex = -1;
      phoneInput.setAttribute("aria-readonly", "true");
      phoneInput.placeholder = profilePhone ? "" : "Agrégalo desde tu perfil";
    }
    populateEventFields(registrationForm);
    if (registrationSubmitted) {
      setFormStatus(registrationStatus, "Tu inscripción ya quedó registrada.", "success");
      registrationSubmit.disabled = true;
      registrationSubmit.textContent = "Inscripción enviada";
    } else if (registrationPending) {
      setFormStatus(registrationStatus, "Enviando tu inscripción…", "info");
      registrationSubmit.disabled = true;
      registrationSubmit.textContent = "Enviando…";
    } else {
      setFormStatus(registrationStatus, "");
      registrationSubmit.disabled = false;
      registrationSubmit.textContent = "Enviar inscripción";
    }
    showDialogView("registration");
    if (!registrationSubmitted && !registrationPending) {
      const focusTarget = nameInput && !nameInput.readOnly
        ? nameInput
        : registrationForm.querySelector('[name="terminos"]');
      if (focusTarget) focusTarget.focus();
    }
  };

  const openAttendanceForm = () => {
    if (!currentEvent) return;
    clearAttendanceWindowTimer();
    populateEventFields(attendanceForm);
    const availability = getAttendanceAvailability(currentEvent);
    if (!availability.allowed) {
      setFormStatus(attendanceStatus, availability.message, "error");
      attendanceSubmit.disabled = true;
      attendanceSubmit.textContent = "Registro cerrado";
      showDialogView("attendance");
      return;
    }
    const profile = typeof getCurrentProfile === "function" ? getCurrentProfile() : null;
    const email = String(profile && profile.email || "").trim();
    attendanceEmailField.hidden = Boolean(email);
    attendanceEmailInput.readOnly = Boolean(email);
    attendanceEmailInput.required = !email;
    attendanceEmailInput.value = email;
    if (attendanceSubmitted) {
      setFormStatus(attendanceStatus, "Tu asistencia ya quedó registrada.", "success");
      attendanceSubmit.disabled = true;
      attendanceSubmit.textContent = "Asistencia registrada";
    } else if (attendancePending) {
      setFormStatus(attendanceStatus, "Enviando tu asistencia…", "info");
      attendanceSubmit.disabled = true;
      attendanceSubmit.textContent = "Enviando…";
    } else {
      setFormStatus(attendanceStatus, "");
      attendanceSubmit.disabled = false;
      attendanceSubmit.textContent = "Registrar asistencia";
    }
    showDialogView("attendance");
    scheduleAttendanceWindowCheck();
    if (!attendanceSubmitted && !attendancePending) {
      const focusTarget = email ? attendanceForm.querySelector('[name="palabraClave"]') : attendanceEmailInput;
      if (focusTarget) focusTarget.focus();
    }
  };

  const closeSignupDialog = () => {
    if (!signupDialog.open) return;
    signupSessionId += 1;
    signupDialog.close();
  };

  const openSignupDialog = (event, initialView = "registration") => {
    if (!event || typeof signupDialog.showModal !== "function") return false;
    signupSessionId += 1;
    currentEvent = {
      eventId: String(event.eventId || "").trim(),
      title: String(event.title || "").trim(),
      description: String(event.description || "").trim(),
      startTime: String(event.startTime || ""),
      endTime: String(event.endTime || ""),
      allDay: Boolean(event.allDay),
      eventDate: String(event.eventDate || ""),
      eventDateIso: getEventDateIso(event),
      ciudad: String(event.ciudad || "").trim(),
      lugar: String(event.lugar || event.location || "").trim(),
      cuposDisponibles: normalizeAvailableSpots(event.cuposDisponibles)
    };
    registrationSubmitted = false;
    attendanceSubmitted = false;
    resetSignupForms();
    signupDialogTitle.textContent = currentEvent.title;
    if (!signupDialog.open) signupDialog.showModal();
    if (initialView === "attendance") {
      openAttendanceForm();
    } else {
      openRegistrationForm();
    }
    return true;
  };

  signupDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if ((target && target.closest("[data-upcoming-event-close]")) || event.target === signupDialog) {
      closeSignupDialog();
    }
  });
  signupDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeSignupDialog();
  });
  signupDialog.addEventListener("close", () => {
    signupSessionId += 1;
    currentEvent = null;
    registrationSubmitted = false;
    attendanceSubmitted = false;
    resetSignupForms();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !signupDialog.open) return;
    event.preventDefault();
    closeSignupDialog();
  });

  registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentEvent || registrationSubmitted || registrationPending) return;
    const sessionId = signupSessionId;
    const formData = new FormData(registrationForm);
    const values = {
      eventId: currentEvent.eventId,
      nombre: String(formData.get("nombre") || "").trim(),
      correo: String(formData.get("correo") || "").trim(),
      telefono: String(formData.get("telefono") || "").trim(),
      actividad: currentEvent.title,
      fecha: currentEvent.eventDateIso,
      terminos: formData.get("terminos") === "on"
    };
    if (!values.terminos) {
      setFormStatus(registrationStatus, "Debes aceptar los términos y condiciones.", "error");
      return;
    }
    if (!values.eventId || !values.fecha) {
      setFormStatus(registrationStatus, "No se pudo identificar el evento seleccionado. Cierra el diálogo e inténtalo de nuevo.", "error");
      return;
    }
    const availability = getRegistrationAvailability(currentEvent);
    if (!availability.allowed) {
      setFormStatus(registrationStatus, availability.message, "error");
      registrationSubmit.disabled = true;
      registrationSubmit.textContent = "Inscripciones cerradas";
      return;
    }
    registrationPending = true;
    registrationSubmit.disabled = true;
    registrationSubmit.textContent = "Enviando…";
    setFormStatus(registrationStatus, "");
    try {
      const result = await submitRegistration({ values });
      if (sessionId !== signupSessionId || !currentEvent) return;
      registrationPending = false;
      registrationSubmitted = true;
      if (result && Number.isInteger(result.cuposDisponibles)) {
        currentEvent.cuposDisponibles = result.cuposDisponibles;
      }
      const registeredEvent = { ...currentEvent };
      const awarded = result && result.awarded;
      const awards = result && Array.isArray(result.awards) ? result.awards : null;
      closeSignupDialog();
      openCalendarPrompt(registeredEvent);
      if (awarded) {
        window.CumuloPoints?.notifyAwarded?.(awards && awards.length ? awards : awarded);
      }
      window.CumuloPoints?.refresh?.();
    } catch (error) {
      if (sessionId !== signupSessionId || !currentEvent) return;
      registrationPending = false;
      const message = error.message || "No se pudo enviar la inscripción.";
      if (message.indexOf("No quedan cupos disponibles") === 0) {
        currentEvent.cuposDisponibles = 0;
        setFormStatus(registrationStatus, message, "error");
        registrationSubmit.disabled = true;
        registrationSubmit.textContent = "Inscripciones cerradas";
        return;
      }
      setFormStatus(registrationStatus, message, "error");
      registrationSubmit.disabled = false;
      registrationSubmit.textContent = "Enviar inscripción";
    }
  });

  attendanceForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentEvent || attendanceSubmitted || attendancePending) return;
    const sessionId = signupSessionId;
    const availability = getAttendanceAvailability(currentEvent);
    if (!availability.allowed) {
      hideAttendanceForAvailability(availability.message);
      return;
    }
    const formData = new FormData(attendanceForm);
    const values = {
      eventId: currentEvent.eventId,
      correo: String(formData.get("correo") || "").trim(),
      fecha: currentEvent.eventDateIso,
      actividad: currentEvent.title,
      palabraClave: String(formData.get("palabraClave") || "").trim(),
      opiniones: String(formData.get("opiniones") || "").trim(),
      aprendizajes: String(formData.get("aprendizajes") || "").trim()
    };
    if (!values.eventId || !values.fecha) {
      setFormStatus(attendanceStatus, "No se pudo identificar el evento seleccionado. Cierra el diálogo e inténtalo de nuevo.", "error");
      return;
    }
    if (!values.opiniones || !values.aprendizajes) {
      setFormStatus(attendanceStatus, "Completa tu opinión de la charla y lo que aprendiste hoy.", "error");
      return;
    }
    attendancePending = true;
    attendanceSubmit.disabled = true;
    attendanceSubmit.textContent = "Enviando…";
    setFormStatus(attendanceStatus, "");
    try {
      const result = await submitAttendance({ values });
      if (sessionId !== signupSessionId || !currentEvent) return;
      attendancePending = false;
      attendanceSubmitted = true;
      closeSignupDialog();
      if (result && result.awarded) {
        window.CumuloPoints?.notifyAwarded?.(
          Array.isArray(result.awards) && result.awards.length ? result.awards : result.awarded
        );
      }
      window.CumuloPoints?.refresh?.();
    } catch (error) {
      if (sessionId !== signupSessionId || !currentEvent) return;
      attendancePending = false;
      const latestAvailability = getAttendanceAvailability(currentEvent);
      if (!latestAvailability.allowed) {
        hideAttendanceForAvailability(latestAvailability.message);
        return;
      }
      setFormStatus(attendanceStatus, error.message || "No se pudo registrar la asistencia.", "error");
      attendanceSubmit.disabled = false;
      attendanceSubmit.textContent = "Registrar asistencia";
    }
  });

  const cardRecords = new Map();
  let cardAvailabilityTimer = null;

  const getEventRecordKey = (event) => event.eventId || `${event.title}|${event.startTime}`;

  const clearCardAvailabilityTimer = () => {
    if (cardAvailabilityTimer === null) return;
    window.clearTimeout(cardAvailabilityTimer);
    cardAvailabilityTimer = null;
  };

  const setCardFlipped = (card, flipped) => {
    card.classList.toggle("is-flipped", flipped);
    card.setAttribute("aria-expanded", String(flipped));
  };

  const toggleCardFlip = (card) => {
    setCardFlipped(card, !card.classList.contains("is-flipped"));
    window.CumuloPoints?.awardNavigation?.("eventos_girar");
  };

  const updateCardRecord = (record) => {
    const { event } = record;
    if (record.spots) {
      const spotsKnown = event.cuposDisponibles != null;
      record.spots.hidden = false;
      record.spots.textContent = formatAvailableSpots(event.cuposDisponibles);
      record.spots.classList.toggle("is-empty", spotsKnown && event.cuposDisponibles === 0);
    }
    const isFull = event.cuposDisponibles === 0;
    const registrationAvailable = getRegistrationAvailability(event).allowed;
    record.registrationButton.hidden = !registrationAvailable;
    record.registrationButton.disabled = !registrationAvailable || isFull;
    record.registrationButton.textContent = isFull ? "Inscripciones cerradas" : "Inscríbete a este evento";
    const attendanceAvailable = getAttendanceAvailability(event).allowed;
    record.attendanceButton.hidden = !attendanceAvailable;
    record.attendanceButton.disabled = !attendanceAvailable;
  };

  const scheduleCardAvailabilityRefresh = () => {
    clearCardAvailabilityTimer();
    const now = Date.now();
    let nextAt = Infinity;
    cardRecords.forEach((record) => {
      const start = new Date(record.event.startTime).getTime();
      const endOfDay = getEventAttendanceEndAt(record.event, getEventDateIso(record.event));
      const registrationEnd = getEventEndAt(record.event);
      if (Number.isFinite(start) && start > now) nextAt = Math.min(nextAt, start + 20);
      if (Number.isFinite(endOfDay) && endOfDay > now) nextAt = Math.min(nextAt, endOfDay + 20);
      if (Number.isFinite(registrationEnd) && registrationEnd > now) nextAt = Math.min(nextAt, registrationEnd + 20);
    });
    if (!Number.isFinite(nextAt)) return;
    const delay = Math.min(Math.max(0, nextAt - now), 2147483000);
    cardAvailabilityTimer = window.setTimeout(() => {
      cardAvailabilityTimer = null;
      syncCardEvents(Array.from(cardRecords.values(), (record) => record.event));
    }, delay);
  };

  const syncCardEvents = (events) => {
    const eventsByKey = new Map(events.map((event) => [getEventRecordKey(event), event]));
    cardRecords.forEach((record, key) => {
      const updated = eventsByKey.get(key);
      if (!updated) return;
      record.event = updated;
      updateCardRecord(record);
    });
    scheduleCardAvailabilityRefresh();
  };

  const createEventCard = (event, index, flippedKeys) => {
    const key = getEventRecordKey(event);
    const card = document.createElement("article");
    const inner = document.createElement("div");
    const front = document.createElement("div");
    const back = document.createElement("div");
    const media = document.createElement("div");
    const image = document.createElement("img");
    const summary = document.createElement("div");
    const date = document.createElement("p");
    const spots = document.createElement("p");
    const backBody = document.createElement("div");
    const title = document.createElement("h3");
    const cityText = document.createElement("p");
    const placeText = document.createElement("p");
    const description = document.createElement("p");
    const actions = document.createElement("div");
    const attendanceAction = document.createElement("button");
    const registrationAction = document.createElement("button");

    card.className = "event-card event-card--upcoming event-flip-card";
    card.dataset.reveal = "";
    card.dataset.eventKey = key;
    card.dataset.eventId = event.eventId || "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-expanded", "false");
    card.setAttribute("aria-label", `Ver información de ${event.title}`);

    inner.className = "event-flip-card__inner";
    front.className = "event-flip-card__face event-flip-card__front";
    back.className = "event-flip-card__face event-flip-card__back";

    media.className = "event-card__media";
    image.alt = `Afiche de ${event.title}`;
    image.loading = "eager";
    image.width = 1200;
    image.height = 1800;
    image.dataset.imageSource = event.posterUrl || "";
    image.addEventListener("error", () => {
      const candidates = getImageCandidates(event.posterUrl);
      const nextIndex = (Number(image.dataset.imageFallbackIndex) || 0) + 1;
      if (nextIndex < candidates.length) {
        image.dataset.imageFallbackIndex = String(nextIndex);
        image.src = candidates[nextIndex];
        return;
      }
      const fallbackApplied = image.dataset.fallback === "true";
      if (!event.posterUrl || fallbackApplied) {
        image.remove();
        media.classList.add("event-card__media--placeholder");
        return;
      }
      image.dataset.fallback = "true";
      image.src = DEFAULT_EVENT_POSTER;
    });
    if (event.posterUrl) {
      image.src = normalizeImageSrc(event.posterUrl);
    } else {
      image.dataset.fallback = "true";
      image.src = DEFAULT_EVENT_POSTER;
    }
    media.appendChild(image);
    summary.className = "event-flip-card__summary";
    date.className = "event-card__date event-flip-card__date";
    date.textContent = formatEventSchedule(event);
    summary.appendChild(date);
    spots.className = "event-card__spots event-flip-card__spots";
    summary.appendChild(spots);
    front.appendChild(media);

    backBody.className = "event-flip-card__back-body";
    title.className = "event-card__title event-flip-card__title";
    title.textContent = event.title;
    backBody.appendChild(title);
    if (event.ciudad) {
      cityText.className = "event-flip-card__location";
      cityText.textContent = `Ciudad: ${event.ciudad}`;
      backBody.appendChild(cityText);
    }
    if (event.lugar) {
      placeText.className = "event-flip-card__location";
      placeText.textContent = `Lugar: ${event.lugar}`;
      backBody.appendChild(placeText);
    }
    if (event.description) {
      description.className = "event-card__desc event-flip-card__description";
      description.textContent = event.description;
      backBody.appendChild(description);
    }
    actions.className = "event-flip-card__actions";
    attendanceAction.type = "button";
    attendanceAction.className = "btn btn--primary btn--block event-flip-card__action event-flip-card__action--attendance";
    attendanceAction.textContent = "Registra tu asistencia";
    attendanceAction.hidden = true;
    attendanceAction.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      const record = cardRecords.get(key);
      if (!record) return;
      if (!getAttendanceAvailability(record.event).allowed) {
        updateCardRecord(record);
        return;
      }
      openSignupDialog(record.event, "attendance");
    });
    registrationAction.type = "button";
    registrationAction.className = "btn btn--brand btn--block event-flip-card__action event-flip-card__action--registration";
    registrationAction.textContent = "Inscríbete a este evento";
    registrationAction.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      const record = cardRecords.get(key);
      if (!record) return;
      if (!getRegistrationAvailability(record.event).allowed) {
        updateCardRecord(record);
        return;
      }
      if (record.event.cuposDisponibles === 0) return;
      openSignupDialog(record.event, "registration");
    });
    actions.append(attendanceAction, registrationAction);
    backBody.appendChild(actions);
    back.appendChild(backBody);
    inner.append(front, back);
    card.append(inner, summary);

    card.addEventListener("click", (clickEvent) => {
      const target = clickEvent.target instanceof Element ? clickEvent.target : null;
      if (target && target.closest("button, a, input, select, textarea, label")) return;
      toggleCardFlip(card);
    });
    card.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.target !== card) return;
      if (keyEvent.key !== "Enter" && keyEvent.key !== " ") return;
      keyEvent.preventDefault();
      toggleCardFlip(card);
    });

    const record = {
      key,
      card,
      event,
      spots,
      attendanceButton: attendanceAction,
      registrationButton: registrationAction
    };
    cardRecords.set(key, record);
    updateCardRecord(record);
    if (flippedKeys && flippedKeys.has(key)) setCardFlipped(card, true);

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
          categoria: event.categoria,
          subcategoria: event.subcategoria,
          etiquetas: event.etiquetas,
          ciudad: event.ciudad,
          lugar: event.lugar,
          description: event.description,
          cupos: event.cupos
        }
      });
    }
    return card;
  };

  const REFRESH_INTERVAL_MS = 5000;
  let lastEventsSignature = null;
  let loadSequence = 0;
  let silentRefreshInFlight = false;

  const normalizeTaxonomyKey = (value) => String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const normalizeUpcomingEvent = (event) => {
    const legacyCategories = Array.isArray(event.categories)
      ? event.categories
      : (Array.isArray(event.categorias) ? event.categorias : []);
    const resolveType = (value) => {
      const key = normalizeTaxonomyKey(value);
      if (!key) return "";
      return eventCategoryOptions.find((option) => normalizeTaxonomyKey(option) === key) || "";
    };
    const allSubcategories = typeof window.Cumulo.getEventSubcategoryOptions === "function"
      ? window.Cumulo.getEventSubcategoryOptions()
      : [];
    const resolveSubcategory = (value) => {
      const key = normalizeTaxonomyKey(value);
      if (!key) return null;
      return allSubcategories.find((option) => (
        normalizeTaxonomyKey(option.label) === key ||
        normalizeTaxonomyKey(option.value) === key
      )) || null;
    };
    let subcategoryOption = resolveSubcategory(event.subcategoria);
    if (!subcategoryOption) {
      subcategoryOption = legacyCategories.map(resolveSubcategory).find(Boolean) || null;
    }
    const legacySemillero = legacyCategories.some((category) => (
      normalizeTaxonomyKey(category) === normalizeTaxonomyKey("Actividades del semillero")
    ));
    let categoria = resolveType(event.categoria);
    if (!categoria) {
      if (subcategoryOption) categoria = subcategoryOption.category;
      else if (legacySemillero) categoria = "Actividades del semillero";
      else if (legacyCategories.length) categoria = "Eventos externos";
    }
    const subcategoria = subcategoryOption
      ? subcategoryOption.label
      : String(event.subcategoria || "").trim();
    const rawTags = Array.isArray(event.etiquetas)
      ? event.etiquetas
      : String(event.etiquetas || "").split(/[,;\n]+/);
    const etiquetas = [];
    rawTags.forEach((rawTag) => {
      String(rawTag || "").trim().split(/[,;\n]+/).forEach((text) => {
        if (!text) return;
        const key = normalizeTaxonomyKey(text);
        const match = eventTagOptions.find((tag) => normalizeTaxonomyKey(tag) === key);
        const tag = match || text;
        if (!etiquetas.includes(tag)) etiquetas.push(tag);
      });
    });
    return {
      ...event,
      eventId: String(event.eventId || ""),
      title: String(event.title || "").trim(),
      description: String(event.description || "").trim(),
      startTime: String(event.startTime || ""),
      endTime: String(event.endTime || ""),
      allDay: Boolean(event.allDay),
      eventDate: String(event.eventDate || ""),
      posterUrl: String(event.posterUrl || ""),
      categoria,
      subcategoria,
      etiquetas,
      ciudad: String(event.ciudad || "").trim(),
      lugar: String(event.lugar || event.location || "").trim(),
      categories: [categoria, subcategoria].filter(Boolean),
      cupos: Number.isInteger(Number(event.cupos)) && Number(event.cupos) > 0 ? Number(event.cupos) : null,
      cuposDisponibles: normalizeAvailableSpots(event.cuposDisponibles)
    };
  };

  const syncOpenSignupEvent = (events) => {
    if (!currentEvent) return;
    const updated = events.find((event) => event.eventId === currentEvent.eventId);
    if (!updated) {
      closeSignupDialog();
      return;
    }
    currentEvent.title = updated.title;
    currentEvent.description = updated.description;
    currentEvent.startTime = updated.startTime;
    currentEvent.endTime = updated.endTime;
    currentEvent.allDay = Boolean(updated.allDay);
    currentEvent.eventDate = String(updated.eventDate || "");
    currentEvent.eventDateIso = getEventDateIso(updated);
    currentEvent.ciudad = String(updated.ciudad || "").trim();
    currentEvent.lugar = String(updated.lugar || updated.location || "").trim();
    currentEvent.allDay = updated.allDay;
    currentEvent.eventDate = updated.eventDate;
    currentEvent.eventDateIso = getEventDateIso(updated);
    currentEvent.cuposDisponibles = updated.cuposDisponibles;
    signupDialogTitle.textContent = currentEvent.title;
    if (!registrationForm.hidden) populateEventFields(registrationForm);
    if (!attendanceForm.hidden) populateEventFields(attendanceForm);
    syncRegistrationAvailability();
  };

  const renderEvents = (events) => {
    const flippedKeys = new Set(
      Array.from(grid.querySelectorAll(".event-flip-card.is-flipped"))
        .map((card) => card.dataset.eventKey || "")
        .filter(Boolean)
    );
    const fragment = document.createDocumentFragment();
    cardRecords.clear();
    clearCardAvailabilityTimer();
    events.forEach((event, index) => {
      if (event.title) fragment.appendChild(createEventCard(event, index, flippedKeys));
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
    scheduleCardAvailabilityRefresh();
  };

  const load = async (options = {}) => {
    const silent = Boolean(options && options.silent);
    const requestId = ++loadSequence;
    if (!silent) {
      grid.setAttribute("aria-busy", "true");
      renderState(grid, { type: "loading", message: "Cargando próximos eventos…" });
    }
    try {
      const events = (await fetchUpcomingEvents())
        .map(normalizeUpcomingEvent)
        .filter((event) => event.title);
      if (requestId !== loadSequence) return;
      const signature = JSON.stringify(events);
      if (silent && signature === lastEventsSignature) {
        syncOpenSignupEvent(events);
        syncCardEvents(events);
        return;
      }
      lastEventsSignature = signature;
      if (signupDialog.open) syncOpenSignupEvent(events);
      renderEvents(events);
    } catch (error) {
      if (requestId !== loadSequence) return;
      if (silent) return;
      renderState(grid, {
        type: "error",
        title: "No se pudieron cargar los próximos eventos",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: load
      });
    } finally {
      if (requestId === loadSequence) grid.setAttribute("aria-busy", "false");
    }
  };

  const canRunSilentRefresh = () => {
    if (document.hidden) return false;
    return Array.from(document.querySelectorAll("dialog[open]"))
      .every((dialog) => dialog === signupDialog);
  };

  const refreshEventsSilently = async () => {
    if (silentRefreshInFlight || !canRunSilentRefresh()) return;
    silentRefreshInFlight = true;
    try {
      await load({ silent: true });
    } finally {
      silentRefreshInFlight = false;
    }
  };

  window.addEventListener("cumulo:content-updated", (event) => {
    if (event.detail && event.detail.sheet === "calendario") load();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshEventsSilently();
  });
  window.addEventListener("focus", refreshEventsSilently);
  window.addEventListener("online", refreshEventsSilently);
  window.setInterval(refreshEventsSilently, REFRESH_INTERVAL_MS);

  load();
})();
