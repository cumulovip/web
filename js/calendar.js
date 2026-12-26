(() => {
  "use strict";

  const {
    fetchUpcomingEvents,
    createCalendarEvent,
    uploadContentImage,
    submitRegistration,
    submitAttendance,
    renderState,
    observeReveals,
    escapeHTML,
    getCurrentProfile
  } = window.Cumulo;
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
      <div data-upcoming-event-choices>
        <p class="profile-dialog__intro" id="upcomingEventDialogDescription" data-upcoming-event-description hidden></p>
        <p class="profile-dialog__intro" data-upcoming-event-date></p>
        <p class="profile-dialog__intro event-dialog__spots" data-upcoming-event-spots hidden></p>
        <div class="profile-dialog__choices">
          <button class="btn btn--primary btn--block" type="button" data-upcoming-event-attendance>Registra tu asistencia</button>
          <button class="btn btn--brand btn--block" type="button" data-upcoming-event-registration>Inscríbete a este evento</button>
        </div>
        <p class="profile-dialog__notice" data-upcoming-event-warning role="alert" hidden></p>
      </div>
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
        <label class="profile-check">
          <input name="terminos" type="checkbox" required>
          <span>Acepto los términos y condiciones</span>
        </label>
        <p class="profile-dialog__status" data-upcoming-event-registration-status role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Enviar inscripción</button>
        <button class="profile-form__back" type="button" data-upcoming-event-back>Volver a las opciones</button>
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
        <p class="profile-dialog__status" data-upcoming-event-attendance-status role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Registrar asistencia</button>
        <button class="profile-form__back" type="button" data-upcoming-event-back>Volver a las opciones</button>
      </form>
    </div>
  `;
  document.body.appendChild(signupDialog);

  const signupPanel = signupDialog.querySelector(".profile-dialog__panel");
  const signupDialogTitle = signupDialog.querySelector("#upcomingEventDialogTitle");
  const signupDialogDescription = signupDialog.querySelector("[data-upcoming-event-description]");
  const signupDialogDate = signupDialog.querySelector("[data-upcoming-event-date]");
  const signupDialogSpots = signupDialog.querySelector("[data-upcoming-event-spots]");
  const choicesView = signupDialog.querySelector("[data-upcoming-event-choices]");
  const attendanceButton = signupDialog.querySelector("[data-upcoming-event-attendance]");
  const registrationButton = signupDialog.querySelector("[data-upcoming-event-registration]");
  const warningNotice = signupDialog.querySelector("[data-upcoming-event-warning]");
  const registrationForm = signupDialog.querySelector("[data-upcoming-event-registration-form]");
  const attendanceForm = signupDialog.querySelector("[data-upcoming-event-attendance-form]");
  const registrationStatus = signupDialog.querySelector("[data-upcoming-event-registration-status]");
  const attendanceStatus = signupDialog.querySelector("[data-upcoming-event-attendance-status]");
  const registrationEmailInput = registrationForm.querySelector('[name="correo"]');
  const registrationEmailField = registrationEmailInput.closest("label");
  const registrationSubmit = registrationForm.querySelector('[type="submit"]');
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
        <fieldset class="profile-form__field profile-form__categories">
          <legend>Categorías</legend>
          <div class="profile-form__checks" data-calendar-event-categories></div>
        </fieldset>
        <label class="profile-form__field">Cupos disponibles
          <input name="cupos" type="number" min="1" step="1" inputmode="numeric" required>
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
  const createEventCategories = createEventForm.querySelector("[data-calendar-event-categories]");
  const eventCategoryOptions = window.Cumulo.CONFIG.eventCategories.map((category) => category.label);
  createEventCategories.innerHTML = eventCategoryOptions.map((category) => `
    <label class="profile-check">
      <input type="checkbox" name="categories" value="${escapeHTML(category)}">
      <span>${escapeHTML(category)}</span>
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
      cupos: String(formData.get("cupos") || "").trim(),
      categories: formData.getAll("categories").map((category) => String(category).trim()).filter(Boolean)
    };
    if (!values.categories.length) {
      setCreateEventStatus("Selecciona al menos una categoría.");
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

  const formatEventDate = (event) => {
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    const timeZone = "America/Bogota";
    const dateLabel = new Intl.DateTimeFormat("es-CO", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone
    }).format(date);
    if (event.allDay) return dateLabel;
    const timeLabel = new Intl.DateTimeFormat("es-CO", {
      hour: "numeric",
      minute: "2-digit",
      timeZone
    }).format(date);
    return `${dateLabel} a las ${timeLabel}`;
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

  const getEventDateIso = (event) => {
    const provided = String(event.eventDate || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(provided)) return provided;
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Bogota",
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

  const normalizeAvailableSpots = (value) => {
    if (value === null || value === undefined || value === "") return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? Math.floor(number) : null;
  };

  const formatAvailableSpots = (count) => {
    if (!Number.isFinite(count)) return "";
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

  const setWarning = (message) => {
    warningNotice.textContent = message;
    warningNotice.hidden = !message;
  };

  const updateSignupAvailability = () => {
    if (!currentEvent) return;
    const isFull = currentEvent.cuposDisponibles === 0;
    signupDialogSpots.textContent = currentEvent.cuposDisponibles == null
      ? ""
      : formatAvailableSpots(currentEvent.cuposDisponibles);
    signupDialogSpots.classList.toggle("is-empty", isFull);
    signupDialogSpots.hidden = currentEvent.cuposDisponibles == null;
    registrationButton.disabled = isFull;
    registrationButton.textContent = isFull ? "Inscripciones cerradas" : "Inscríbete a este evento";
  };

  const showDialogView = (view) => {
    const views = {
      choices: choicesView,
      registration: registrationForm,
      attendance: attendanceForm
    };
    const activeView = views[view] ? view : "choices";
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
    setWarning("");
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
    const end = new Date(event.endTime).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) {
      return {
        allowed: false,
        message: "No se pudo verificar la fecha del evento. El formulario de asistencia no está disponible."
      };
    }
    const now = Date.now();
    if (now < start) {
      return {
        allowed: false,
        message: "El evento aún no ha comenzado. El formulario de asistencia solo está disponible mientras el evento está en curso."
      };
    }
    if (now > end) {
      return {
        allowed: false,
        message: "El evento ya pasó. El formulario de asistencia ya no está disponible."
      };
    }
    return { allowed: true, message: "" };
  };

  const hideAttendanceForAvailability = (message) => {
    clearAttendanceWindowTimer();
    attendancePending = false;
    attendanceSubmit.disabled = false;
    attendanceSubmit.textContent = "Registrar asistencia";
    setFormStatus(attendanceStatus, "");
    setWarning(message);
    showDialogView("choices");
    attendanceButton.focus();
  };

  const scheduleAttendanceWindowCheck = (overrideDelay) => {
    clearAttendanceWindowTimer();
    if (!currentEvent || attendanceForm.hidden) return;
    let delay = overrideDelay;
    if (typeof delay !== "number") {
      const end = new Date(currentEvent.endTime).getTime();
      if (Number.isNaN(end)) return;
      delay = Math.max(0, end - Date.now()) + 50;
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
    if (currentEvent.cuposDisponibles === 0) {
      setWarning("No quedan cupos disponibles para este evento.");
      showDialogView("choices");
      return;
    }
    setWarning("");
    const profile = typeof getCurrentProfile === "function" ? getCurrentProfile() : null;
    const email = String(profile && profile.email || "").trim();
    registrationEmailField.hidden = Boolean(email);
    registrationEmailInput.readOnly = Boolean(email);
    registrationEmailInput.required = !email;
    if (email) registrationEmailInput.value = email;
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
    if (!registrationSubmitted && !registrationPending) registrationForm.querySelector('[name="nombre"]').focus();
  };

  const openAttendanceForm = () => {
    if (!currentEvent) return;
    clearAttendanceWindowTimer();
    const availability = getAttendanceAvailability(currentEvent);
    if (!availability.allowed) {
      setWarning(availability.message);
      return;
    }
    setWarning("");
    populateEventFields(attendanceForm);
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
    if (!attendanceSubmitted && !attendancePending) attendanceForm.querySelector('[name="correo"]').focus();
  };

  const returnToChoices = () => {
    clearAttendanceWindowTimer();
    setWarning("");
    showDialogView("choices");
    attendanceButton.focus();
  };

  const closeSignupDialog = () => {
    if (!signupDialog.open) return;
    signupSessionId += 1;
    signupDialog.close();
  };

  const openSignupDialog = (event) => {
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
      cuposDisponibles: normalizeAvailableSpots(event.cuposDisponibles)
    };
    registrationSubmitted = false;
    attendanceSubmitted = false;
    resetSignupForms();
    signupDialogTitle.textContent = currentEvent.title;
    signupDialogDescription.textContent = currentEvent.description;
    signupDialogDescription.hidden = !currentEvent.description;
    signupDialogDate.textContent = formatEventDate(currentEvent);
    updateSignupAvailability();
    if (currentEvent.cuposDisponibles === 0) {
      setWarning("No quedan cupos disponibles para este evento.");
    }
    showDialogView("choices");
    if (!signupDialog.open) signupDialog.showModal();
    return true;
  };

  attendanceButton.addEventListener("click", openAttendanceForm);
  registrationButton.addEventListener("click", openRegistrationForm);

  signupDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if ((target && target.closest("[data-upcoming-event-close]")) || event.target === signupDialog) {
      closeSignupDialog();
      return;
    }
    if (target && target.closest("[data-upcoming-event-back]")) {
      returnToChoices();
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
    showDialogView("choices");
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
        updateSignupAvailability();
      }
      setFormStatus(registrationStatus, "Tu inscripción quedó registrada. ¡Gracias!", "success");
      registrationSubmit.textContent = "Inscripción enviada";
    } catch (error) {
      if (sessionId !== signupSessionId || !currentEvent) return;
      registrationPending = false;
      const message = error.message || "No se pudo enviar la inscripción.";
      if (message.indexOf("No quedan cupos disponibles") === 0) {
        currentEvent.cuposDisponibles = 0;
        updateSignupAvailability();
        setWarning(message);
        showDialogView("choices");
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
      palabraClave: String(formData.get("palabraClave") || "").trim()
    };
    if (!values.eventId || !values.fecha) {
      setFormStatus(attendanceStatus, "No se pudo identificar el evento seleccionado. Cierra el diálogo e inténtalo de nuevo.", "error");
      return;
    }
    attendancePending = true;
    attendanceSubmit.disabled = true;
    attendanceSubmit.textContent = "Enviando…";
    setFormStatus(attendanceStatus, "");
    try {
      await submitAttendance({ values });
      if (sessionId !== signupSessionId || !currentEvent) return;
      attendancePending = false;
      attendanceSubmitted = true;
      setFormStatus(attendanceStatus, "Tu asistencia quedó registrada. ¡Gracias!", "success");
      attendanceSubmit.textContent = "Asistencia registrada";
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

  const createEventCard = (event, index) => {
    const card = document.createElement("article");
    const link = document.createElement("a");
    const media = document.createElement("div");
    const image = document.createElement("img");
    const body = document.createElement("div");
    const title = document.createElement("h3");
    const date = document.createElement("p");
    const spots = document.createElement("p");
    const description = document.createElement("p");

    card.className = "event-card event-card--upcoming";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    link.className = "event-card__link";
    link.href = "#calendario";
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
      image.remove();
      media.classList.add("event-card__media--placeholder");
    }, { once: true });
    if (event.posterUrl) {
      image.src = event.posterUrl;
      media.appendChild(image);
    } else {
      media.classList.add("event-card__media--placeholder");
    }

    body.className = "event-card__body";
    title.className = "event-card__title";
    title.textContent = event.title;
    date.className = "event-card__date";
    date.textContent = formatEventDate(event);
    spots.className = "event-card__spots";
    description.className = "event-card__desc";
    description.textContent = event.description || "";

    body.append(title, date);
    if (event.cuposDisponibles != null) {
      spots.textContent = formatAvailableSpots(event.cuposDisponibles);
      spots.classList.toggle("is-empty", event.cuposDisponibles === 0);
      body.appendChild(spots);
    }
    if (description.textContent) body.appendChild(description);
    link.appendChild(media);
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
          description: event.description,
          cupos: event.cupos,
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
          eventId: String(event.eventId || ""),
          title: String(event.title || "").trim(),
          description: String(event.description || "").trim(),
          startTime: String(event.startTime || ""),
          endTime: String(event.endTime || ""),
          eventDate: String(event.eventDate || ""),
          posterUrl: String(event.posterUrl || ""),
          location: String(event.location || ""),
          cupos: Number.isInteger(Number(event.cupos)) && Number(event.cupos) > 0 ? Number(event.cupos) : null,
          cuposDisponibles: normalizeAvailableSpots(event.cuposDisponibles),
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
