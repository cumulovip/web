(() => {
  "use strict";

  const { CONFIG, escapeHTML, fetchEvents } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const menu = document.getElementById("profileMenu");
  const menuToggle = document.getElementById("profileMenuToggle");
  const dropdown = document.getElementById("profileMenuDropdown");
  const passportLink = document.getElementById("profilePassportLink");
  const createEventButton = document.getElementById("createEventButton");
  const createCalendarEventButton = document.getElementById("createCalendarEventButton");
  const createActivityButton = document.getElementById("createActivityButton");
  const createProductButton = document.getElementById("createProductButton");

  if (!menu || !menuToggle || !dropdown || !passportLink) return;

  const adminRedeemButton = document.createElement("button");
  adminRedeemButton.className = "profile-menu__item";
  adminRedeemButton.type = "button";
  adminRedeemButton.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13"/><path d="M3 12h18"/><path d="M12 8H8.5A2.5 2.5 0 1 1 11 5.5L12 8Z"/><path d="M12 8h3.5A2.5 2.5 0 1 0 13 5.5L12 8Z"/></svg></span>
    <span>Canjear puntos de un usuario</span>
  `;
  adminRedeemButton.hidden = true;

  const adminModeButton = document.createElement("button");
  adminModeButton.className = "profile-menu__item";
  adminModeButton.type = "button";
  adminModeButton.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></span>
    <span data-admin-mode-label>Activar modo edición</span>
  `;
  adminModeButton.hidden = true;

  const reportErrorButton = document.createElement("button");
  reportErrorButton.className = "profile-menu__item";
  reportErrorButton.type = "button";
  reportErrorButton.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.6 2.4 17.2A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.8L13.7 3.6a2 2 0 0 0-3.4 0Z"/></svg></span>
    <span>Reportar un error</span>
  `;
  reportErrorButton.hidden = true;

  const logoutButton = document.createElement("button");
  logoutButton.className = "profile-menu__item";
  logoutButton.type = "button";
  logoutButton.dataset.profileAction = "logout";
  logoutButton.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg></span>
    <span>Cerrar sesión</span>
  `;
  logoutButton.hidden = true;

  const greeting = document.createElement("div");
  greeting.className = "profile-menu__greeting";
  greeting.hidden = true;
  const greetingHeader = document.createElement("div");
  greetingHeader.className = "profile-menu__greeting-header";
  const greetingText = document.createElement("span");
  greetingText.className = "profile-menu__greeting-text";
  const greetingEmail = document.createElement("span");
  greetingEmail.className = "profile-menu__greeting-email";
  greetingHeader.append(greetingText, greetingEmail);
  const greetingActions = document.createElement("div");
  greetingActions.className = "profile-menu__greeting-actions";
  const greetingEditLabel = document.createElement("span");
  greetingEditLabel.className = "profile-menu__greeting-edit-label";
  greetingEditLabel.textContent = "Editar:";
  const editNameButton = document.createElement("button");
  editNameButton.className = "profile-menu__edit-name";
  editNameButton.type = "button";
  editNameButton.textContent = "Usuario";
  const editFullNameButton = document.createElement("button");
  editFullNameButton.className = "profile-menu__edit-name";
  editFullNameButton.type = "button";
  editFullNameButton.textContent = "Nombre completo";
  const editPhoneButton = document.createElement("button");
  editPhoneButton.className = "profile-menu__edit-name";
  editPhoneButton.type = "button";
  editPhoneButton.textContent = "Teléfono";
  greetingActions.append(greetingEditLabel, editNameButton, editFullNameButton, editPhoneButton);
  greeting.append(greetingHeader, greetingActions);
  dropdown.prepend(greeting);
  dropdown.append(adminRedeemButton, adminModeButton, reportErrorButton, logoutButton);

  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog";
  dialog.setAttribute("aria-labelledby", "profileDialogTitle");
  dialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
          <h2 class="profile-dialog__title" id="profileDialogTitle">Iniciar sesión</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-profile-action="close">×</button>
      </header>
      <div class="profile-dialog__body" id="profileDialogBody"></div>
    </div>
  `;
  document.body.appendChild(dialog);

  const eventDialog = document.createElement("dialog");
  eventDialog.className = "profile-dialog profile-dialog--event";
  eventDialog.setAttribute("aria-labelledby", "eventDialogTitle");
  eventDialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
          <h2 class="profile-dialog__title" id="eventDialogTitle">Agregar una actividad</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-event-action="close">×</button>
      </header>
      <form class="profile-form" data-event-form>
        <label class="profile-form__field">Fecha
          <input name="fecha" type="date" required>
        </label>
        <label class="profile-form__field">Nombre del evento
          <input name="nombre" type="text" maxlength="180" required>
        </label>
        <label class="profile-form__field">Categoría
          <select name="categoria" required></select>
        </label>
        <label class="profile-form__field">Subcategoría
          <select name="subcategoria" required disabled></select>
        </label>
        <fieldset class="profile-form__field profile-form__categories">
          <legend>Etiquetas</legend>
          <div class="profile-form__checks" data-event-tags></div>
        </fieldset>
        <label class="profile-form__field">Ciudad
          <input name="ciudad" type="text" maxlength="120" required>
        </label>
        <label class="profile-form__field">Lugar
          <input name="lugar" type="text" maxlength="200" required>
        </label>
        <label class="profile-form__field">Descripción
          <textarea name="descripcion" maxlength="2000" required></textarea>
        </label>
        <label class="btn btn--ghost btn--sm file-upload">
          <input name="contentImage" type="file" accept="image/*">
          <span data-file-upload-label data-default-label="Subir imagen">Subir imagen</span>
        </label>
        <p class="profile-dialog__status" id="eventActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Agregar actividad</button>
      </form>
    </div>
  `;
  document.body.appendChild(eventDialog);
  const eventForm = eventDialog.querySelector("[data-event-form]");

  const dialogBody = dialog.querySelector("#profileDialogBody");
  const dialogTitle = dialog.querySelector("#profileDialogTitle");
  let currentProfile = null;
  let adminEmails = new Set();
  let storageReadError = "";

  const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
  const normalizeProfile = (profile) => {
    if (!profile || typeof profile !== "object") return null;
    const username = String(profile.username || profile.nombre || "").trim();
    const email = normalizeEmail(profile.email || profile.correo);
    if (!username || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    return {
      username,
      email,
      phone: String(profile.phone || profile.telefono || "").trim(),
      fullName: String(profile.fullName || profile.nombre_completo || profile.nombreCompleto || "").trim()
    };
  };
  const isCurrentAdmin = () => Boolean(currentProfile && adminEmails.has(normalizeEmail(currentProfile.email)));
  window.Cumulo.getCurrentProfile = () => currentProfile;
  window.Cumulo.isCurrentUserAdmin = isCurrentAdmin;
  const isAdminData = (data) => Boolean(
    data &&
    Array.isArray(data.admins) &&
    data.admins.every((email) => typeof email === "string")
  );
  const getAdminSessionToken = () => {
    try {
      if (!currentProfile || sessionStorage.getItem("cumulo-admin-email") !== normalizeEmail(currentProfile.email)) return "";
      return sessionStorage.getItem("cumulo-admin-token") || "";
    } catch (error) {
      return "";
    }
  };
  const isEditingMode = () => Boolean(window.CumuloAdmin && window.CumuloAdmin.enabled);
  const updateAdminControls = () => {
    const isAdmin = isCurrentAdmin();
    adminRedeemButton.hidden = !isAdmin;
    adminModeButton.hidden = !isAdmin;
    [createEventButton, createCalendarEventButton, createActivityButton, createProductButton].forEach((button) => {
      if (!button) return;
      const hidden = !isAdmin || !isEditingMode();
      button.hidden = hidden;
      if (button.parentElement) button.parentElement.hidden = hidden;
    });
    const label = adminModeButton.querySelector("[data-admin-mode-label]");
    if (label) label.textContent = isEditingMode() ? "Desactivar modo edición" : "Activar modo edición";
  };
  const updateHeaderTrigger = () => {
    const label = menuToggle.querySelector("[data-profile-label]");
    if (label) {
      label.innerHTML = currentProfile
        ? `<img class="profile-menu__toggle-avatar" src="assets/img/helmet.webp" alt="" width="26" height="26"><span class="profile-menu__username">${escapeHTML(currentProfile.username)}</span>`
        : "Iniciar<br>sesión";
    }
    menuToggle.classList.toggle("has-avatar", Boolean(currentProfile));
    menuToggle.setAttribute(
      "aria-label",
      currentProfile ? `Abrir menú de ${currentProfile.username}` : "Iniciar sesión"
    );
    menuToggle.title = currentProfile ? "Abrir el menú" : "Iniciar sesión";
    greetingText.textContent = currentProfile ? `Hola ${currentProfile.username}` : "";
    greetingEmail.textContent = currentProfile ? currentProfile.email : "";
    greeting.hidden = !currentProfile;
    reportErrorButton.hidden = !currentProfile;
    logoutButton.hidden = !currentProfile;
    window.dispatchEvent(new CustomEvent("cumulo:profile-change", {
      detail: currentProfile ? { ...currentProfile } : null
    }));
  };

  try {
    currentProfile = normalizeProfile(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
    if (currentProfile) localStorage.setItem(STORAGE_KEY, JSON.stringify(currentProfile));
  } catch (error) {
    storageReadError = "No se pudo recuperar el perfil guardado en este navegador.";
  }
  updateHeaderTrigger();
  updateAdminControls();

  const loadAdminEmails = async () => {
    try {
      const data = await window.Cumulo.fetchSheet("admins", isAdminData);
      adminEmails = new Set(data.admins.map(normalizeEmail).filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)));
      updateAdminControls();
      window.dispatchEvent(new CustomEvent("cumulo:admin-status-changed", {
        detail: { isAdmin: isCurrentAdmin() }
      }));
    } catch (error) {
      console.error("No se pudo cargar la lista de administradores; el enlace de edición queda oculto.", error);
    }
  };
  loadAdminEmails();

  const setDropdownOpen = (open) => {
    dropdown.hidden = !open;
    menu.classList.toggle("is-open", Boolean(open));
    menuToggle.setAttribute("aria-expanded", String(open));
  };

  const getEndpoint = () => {
    const endpoint = String(CONFIG.profile && CONFIG.profile.appsScriptUrl || "").trim();
    if (!endpoint) {
      throw new Error("La conexión con Google Sheets aún no está configurada. Publica el Apps Script y pega su URL en CONFIG.profile.appsScriptUrl dentro de js/main.js.");
    }

    let url;
    try {
      url = new URL(endpoint);
    } catch (error) {
      throw new Error("La URL de Apps Script configurada no es válida.");
    }
    if (url.protocol !== "https:") {
      throw new Error("La URL del endpoint de Apps Script debe usar HTTPS.");
    }
    return url;
  };

  const validateApiPayload = (payload) => {
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error
        ? payload.error
        : "No se pudo completar la solicitud del perfil.");
    }
    return payload;
  };

  const readProfile = (endpoint, email) => new Promise((resolve, reject) => {
    const url = new URL(endpoint);
    const callbackName = `__cumuloProfile_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    let timeoutId;
    const cleanUp = () => {
      window.clearTimeout(timeoutId);
      delete window[callbackName];
      script.remove();
    };

    url.searchParams.set("action", "get");
    url.searchParams.set("email", email);
    url.searchParams.set("callback", callbackName);
    window[callbackName] = (payload) => {
      cleanUp();
      try {
        resolve(validateApiPayload(payload));
      } catch (error) {
        reject(error);
      }
    };
    script.onerror = () => {
      cleanUp();
      reject(new Error("Apps Script no devolvió una respuesta JSONP válida. Actualiza doGet para admitir callback y vuelve a implementar la aplicación web."));
    };
    timeoutId = window.setTimeout(() => {
      cleanUp();
      reject(new Error("Apps Script no respondió a tiempo."));
    }, 12000);
    script.src = url.toString();
    document.head.appendChild(script);
  });

  const requestProfile = async (method, values) => {
    const endpoint = getEndpoint();
    if (method === "GET") return readProfile(endpoint.toString(), values.email);

    try {
      const payload = {
        action: "upsert",
        nombre: values.username,
        correo: values.email,
        telefono: values.phone || ""
      };
      if (Object.prototype.hasOwnProperty.call(values, "fullName")) {
        payload.nombre_completo = values.fullName || "";
      }
      await fetch(endpoint.toString(), {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      throw new Error("No se pudo enviar el perfil a Apps Script. Verifica la URL y el despliegue.");
    }

    const response = await readProfile(endpoint.toString(), values.email);
    const profile = normalizeProfile(response.profile);
    if (!profile || profile.username !== values.username || profile.email !== values.email ||
        (values.phone && profile.phone !== values.phone) ||
        (values.fullName !== undefined && profile.fullName !== String(values.fullName || "").trim())) {
      throw new Error("Apps Script no confirmó los datos enviados. Revisa la implementación del endpoint.");
    }
    return { ok: true, profile };
  };

  const setEventStatus = (message, type) => {
    const status = eventDialog.querySelector("#eventActionStatus");
    if (!status) return;
    status.textContent = message;
    status.dataset.type = type || "error";
    status.hidden = !message;
  };

  const eventCategoryLabels = () => (
    typeof window.Cumulo.getEventTypeOptions === "function"
      ? window.Cumulo.getEventTypeOptions()
      : []
  );

  const populateEventFormOptions = () => {
    const categorySelect = eventForm.querySelector('[name="categoria"]');
    const subcategorySelect = eventForm.querySelector('[name="subcategoria"]');
    const tagsContainer = eventForm.querySelector("[data-event-tags]");
    if (categorySelect) {
      categorySelect.innerHTML = `<option value="" disabled selected>Selecciona una categoría</option>` +
        eventCategoryLabels().map((category) => (
          `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`
        )).join("");
    }
    const updateSubcategories = () => {
      if (!subcategorySelect) return;
      const options = typeof window.Cumulo.getEventSubcategoryOptions === "function"
        ? window.Cumulo.getEventSubcategoryOptions(categorySelect ? categorySelect.value : "")
        : [];
      subcategorySelect.innerHTML = `<option value="" disabled selected>Selecciona una subcategoría</option>` +
        options.map((option) => (
          `<option value="${escapeHTML(option.label)}">${escapeHTML(option.label)}</option>`
        )).join("");
      subcategorySelect.disabled = !options.length;
      if (!options.length) subcategorySelect.value = "";
    };
    if (categorySelect) {
      categorySelect.onchange = updateSubcategories;
      updateSubcategories();
    }
    if (tagsContainer) {
      const tags = typeof window.Cumulo.getEventTagOptions === "function"
        ? window.Cumulo.getEventTagOptions()
        : [];
      tagsContainer.innerHTML = tags.map((tag) => `
        <label class="profile-check">
          <input type="checkbox" name="etiquetas" value="${escapeHTML(tag)}">
          <span>${escapeHTML(tag)}</span>
        </label>
      `).join("");
    }
  };

  const requestAddEvent = async (values) => {
    const endpoint = getEndpoint();
    let beforeCount = 0;
    try {
      const before = await fetchEvents();
      beforeCount = before.eventos.length;
    } catch (error) {
      throw new Error(`No se pudo consultar la hoja de eventos antes de guardar: ${error.message}`);
    }

    try {
      await fetch(endpoint.toString(), {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "addEvent",
          token: getAdminSessionToken(),
          nombre: values.nombre,
          fecha: values.fecha,
          categoria: values.categoria,
          subcategoria: values.subcategoria,
          etiquetas: values.etiquetas,
          ciudad: values.ciudad,
          lugar: values.lugar,
          descripcion: values.descripcion
        })
      });
    } catch (error) {
      throw new Error("No se pudo enviar el evento a Apps Script. Verifica la URL y el despliegue.");
    }

    let after;
    try {
      after = await fetchEvents();
    } catch (error) {
      throw new Error("El evento se envió, pero no se pudo confirmar en Google Sheets. Recarga la página para verificarlo.");
    }
    if (after.eventos.length !== beforeCount + 1) {
      throw new Error("Apps Script no confirmó el nuevo evento. Revisa que el nombre no esté repetido y que la pestaña eventos tenga las columnas correctas.");
    }
    const saved = after.eventos.find((event) => event.nombre === values.nombre);
    if (!saved) throw new Error("El evento se guardó, pero no se encontró al consultar la hoja.");
    return saved;
  };

  const openEventDialog = () => {
    if (!currentProfile || !adminEmails.has(normalizeEmail(currentProfile.email)) || !isEditingMode() || !getAdminSessionToken()) return;
    setDropdownOpen(false);
    eventForm.reset();
    populateEventFormOptions();
    setEventStatus("", "error");
    const submitButton = eventForm.querySelector('[type="submit"]');
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Agregar actividad";
    }
    if (!eventDialog.open) eventDialog.showModal();
    const dateInput = eventForm.querySelector('[name="fecha"]');
    if (dateInput) dateInput.focus();
  };

  const renderAdminCodeForm = (email, statusMessage = "") => {
    dialogTitle.textContent = "Activar modo edición";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Escribe el código de seis dígitos enviado a ${escapeHTML(email)}. El código vence en 10 minutos.</p>
      <form class="profile-form" data-admin-code-form data-admin-email="${escapeHTML(email)}">
        <label class="profile-form__field">Código de verificación
          <input name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Verificar y activar</button>
        <button class="profile-form__back" type="button" data-admin-action="resend-code">Enviar otro código</button>
      </form>
    `;
    dialogBody.querySelector('[name="code"]').focus();
    if (statusMessage) setStatus(statusMessage, "error");
  };

  const renderAdminRedeemForm = () => {
    dialogTitle.textContent = "Canjear puntos de un usuario";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Ingresa el código de 6 dígitos que el usuario recibió al comprar con puntos. Al validarlo se restarán todos sus puntos disponibles.</p>
      <form class="profile-form" data-admin-redeem-form>
        <label class="profile-form__field">Código de canje
          <input name="code" type="text" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Canjear puntos</button>
        <button class="profile-form__back" type="button" data-profile-action="close">Cancelar</button>
      </form>
    `;
    dialogBody.querySelector('[name="code"]').focus();
  };

  const renderErrorReportForm = () => {
    dialogTitle.textContent = "Reportar un error";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Cuéntanos qué error encontraste o qué corrección propones. Por enviar una corrección recibirás 10 puntos.</p>
      <form class="profile-form" data-error-report-form>
        <label class="profile-form__field">Descripción del error o corrección
          <textarea name="descripcion" maxlength="1500" required></textarea>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Enviar reporte</button>
        <button class="profile-form__back" type="button" data-profile-action="close">Cancelar</button>
      </form>
    `;
    dialogBody.querySelector('[name="descripcion"]').focus();
  };

  const activateAdminMode = async () => {
    if (!currentProfile || !adminEmails.has(normalizeEmail(currentProfile.email))) return;
    const email = normalizeEmail(currentProfile.email);
    setDropdownOpen(false);
    const existingToken = getAdminSessionToken();
    if (existingToken) {
      if (!window.CumuloAdmin) throw new Error("No se pudo cargar el editor de contenido.");
      window.CumuloAdmin.setEnabled(true);
      updateAdminControls();
      return;
    }
    renderAdminCodeForm(email);
    if (!dialog.open) dialog.showModal();
    setStatus("Solicitando el código de verificación…", "info");
    try {
      await window.Cumulo.requestAdminCode(email);
      setStatus("Código enviado. Ingresa el código que recibiste por correo.", "success");
    } catch (error) {
      setStatus(error.message, "error");
    }
  };

  const setStatus = (message, type) => {
    const status = dialogBody.querySelector("#profileActionStatus");
    if (!status) return;
    status.textContent = message;
    status.dataset.type = type || "error";
    status.hidden = !message;
  };

  const renderLoginForm = (statusMessage = "") => {
    dialogTitle.textContent = "Iniciar sesión";
    const notices = [];
    if (!String(CONFIG.profile && CONFIG.profile.appsScriptUrl || "").trim()) {
      notices.push("Para crear o consultar perfiles, publica google-apps-script.gs y configura su URL en js/main.js.");
    }
    dialogBody.innerHTML = `
      ${notices.map((notice) => `<p class="profile-dialog__notice">${escapeHTML(notice)}</p>`).join("")}
      ${storageReadError ? `<p class="profile-dialog__notice" role="status">${escapeHTML(storageReadError)}</p>` : ""}
      <form class="profile-form" data-profile-form="login">
        <label class="profile-form__field">Correo
          <input name="email" type="email" autocomplete="email" maxlength="254" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Continuar</button>
      </form>
    `;
    dialogBody.querySelector('[name="email"]').focus();
    if (statusMessage) setStatus(statusMessage, "error");
  };

  const renderRegisterForm = (prefilledEmail = "") => {
    dialogTitle.textContent = "Crear nombre de usuario";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Registra tu nombre de usuario, correo, nombre completo (opcional) y teléfono.</p>
      <form class="profile-form" data-profile-form="register">
        <label class="profile-form__field">Nombre de usuario
          <input name="username" type="text" autocomplete="username" maxlength="80" required>
        </label>
        <label class="profile-form__field">Correo
          <input name="email" type="email" autocomplete="email" maxlength="254" value="${escapeHTML(prefilledEmail)}" required>
        </label>
        <label class="profile-form__field">Nombre completo (opcional)
          <input name="nombre_completo" type="text" autocomplete="name" maxlength="120">
        </label>
        <label class="profile-form__field">Teléfono (opcional)
          <input name="telefono" type="tel" inputmode="tel" autocomplete="tel" maxlength="30">
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Crear nombre de usuario</button>
        <button class="profile-form__back" type="button" data-profile-action="login">Volver a iniciar sesión</button>
      </form>
    `;
    dialogBody.querySelector(prefilledEmail ? '[name="username"]' : '[name="email"]').focus();
  };

  const renderEditNameForm = () => {
    if (!currentProfile) return;
    dialogTitle.textContent = "Editar nombre de usuario";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Cambia el nombre de usuario de ${escapeHTML(currentProfile.email)}.</p>
      <form class="profile-form" data-profile-form="edit-name">
        <label class="profile-form__field">Nombre de usuario
          <input name="username" type="text" autocomplete="username" maxlength="80" value="${escapeHTML(currentProfile.username)}" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar nombre de usuario</button>
        <button class="profile-form__back" type="button" data-profile-action="close">Cancelar</button>
      </form>
    `;
    const input = dialogBody.querySelector('[name="username"]');
    input.focus();
    input.select();
  };

  const renderEditFullNameForm = () => {
    if (!currentProfile) return;
    const hasFullName = Boolean(currentProfile.fullName);
    dialogTitle.textContent = hasFullName ? "Editar nombre completo" : "Agregar nombre completo";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">${hasFullName ? "Cambia" : "Agrega"} tu nombre completo.</p>
      <form class="profile-form" data-profile-form="edit-full-name">
        <label class="profile-form__field">Nombre completo (opcional)
          <input name="nombre_completo" type="text" autocomplete="name" maxlength="120" value="${escapeHTML(currentProfile.fullName || "")}">
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar nombre completo</button>
        <button class="profile-form__back" type="button" data-profile-action="close">Cancelar</button>
      </form>
    `;
    const input = dialogBody.querySelector('[name="nombre_completo"]');
    input.focus();
    if (hasFullName) input.select();
  };

  const renderEditPhoneForm = () => {
    if (!currentProfile) return;
    const hasPhone = Boolean(currentProfile.phone);
    dialogTitle.textContent = hasPhone ? "Editar teléfono" : "Agregar teléfono";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">${hasPhone ? "Cambia" : "Agrega"} el número de teléfono de ${escapeHTML(currentProfile.email)}.</p>
      <form class="profile-form" data-profile-form="edit-phone">
        <label class="profile-form__field">Teléfono
          <input name="telefono" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" value="${escapeHTML(currentProfile.phone || "")}" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar teléfono</button>
        <button class="profile-form__back" type="button" data-profile-action="close">Cancelar</button>
      </form>
    `;
    const input = dialogBody.querySelector('[name="telefono"]');
    input.focus();
    if (hasPhone) input.select();
  };

  const saveSession = (profile) => {
    currentProfile = profile;
    updateHeaderTrigger();
    updateAdminControls();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      storageReadError = "";
      return "";
    } catch (error) {
      return "El perfil se encontró en Google Sheets, pero no se pudo guardar la sesión en este navegador.";
    }
  };

  const openLogin = () => {
    setDropdownOpen(false);
    renderLoginForm();
    if (!dialog.open) dialog.showModal();
  };

  const logout = () => {
    if (window.CumuloAdmin) window.CumuloAdmin.setEnabled(false);
    currentProfile = null;
    updateHeaderTrigger();
    updateAdminControls();
    setDropdownOpen(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem("cumulo-admin-token");
      sessionStorage.removeItem("cumulo-admin-email");
      storageReadError = "";
    } catch (error) {
      console.error("No se pudo borrar la sesión local.", error);
      renderLoginForm("No se pudo borrar la sesión de este navegador.");
      if (!dialog.open) dialog.showModal();
    }
  };

  passportLink.addEventListener("click", (event) => {
    event.preventDefault();
    setDropdownOpen(false);
    if (window.CumuloPassport && typeof window.CumuloPassport.open === "function") {
      window.CumuloPassport.open();
      return;
    }
    console.error("No se pudo abrir el pasaporte virtual.");
  });

  menu.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[aria-disabled='true']")) {
      event.preventDefault();
      return;
    }
    if (target.closest("a")) setDropdownOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) setDropdownOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !dropdown.hidden) {
      setDropdownOpen(false);
      menuToggle.focus();
    }
  });

  dialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const resendButton = target && target.closest('[data-admin-action="resend-code"]');
    if (resendButton) {
      const form = resendButton.closest("[data-admin-code-form]");
      if (!form) return;
      resendButton.disabled = true;
      window.Cumulo.requestAdminCode(form.dataset.adminEmail)
        .then(() => setStatus("Enviamos un nuevo código a tu correo.", "success"))
        .catch((error) => setStatus(error.message, "error"))
        .finally(() => { resendButton.disabled = false; });
      return;
    }
    const action = target && target.closest("[data-profile-action]");
    if (!action) return;

    switch (action.dataset.profileAction) {
      case "close":
        dialog.close();
        break;
      case "register":
        renderRegisterForm();
        break;
      case "login":
        renderLoginForm();
        break;
      default:
        break;
    }
  });

  eventDialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest('[data-event-action="close"]')) {
      eventDialog.close();
    }
  });

  eventDialog.addEventListener("close", () => {
    if (createEventButton && !createEventButton.hidden) createEventButton.focus();
  });

  eventDialog.addEventListener("submit", async (event) => {
    const form = event.target instanceof HTMLFormElement ? event.target : null;
    if (!form || form !== eventForm) return;
    event.preventDefault();

    const formData = new FormData(form);
    const values = {
      fecha: String(formData.get("fecha") || "").trim(),
      nombre: String(formData.get("nombre") || "").trim(),
      categoria: String(formData.get("categoria") || "").trim(),
      subcategoria: String(formData.get("subcategoria") || "").trim(),
      etiquetas: formData.getAll("etiquetas").map((value) => String(value || "").trim()).filter(Boolean),
      ciudad: String(formData.get("ciudad") || "").trim(),
      lugar: String(formData.get("lugar") || "").trim(),
      descripcion: String(formData.get("descripcion") || "").trim()
    };
    const imageFileValue = formData.get("contentImage");
    const imageFile = imageFileValue instanceof File && imageFileValue.name ? imageFileValue : null;
    if (!values.fecha || !values.nombre || !values.categoria || !values.subcategoria ||
        !values.ciudad || !values.lugar || !values.descripcion) {
      setEventStatus("Completa todos los campos para guardar el evento.", "error");
      return;
    }
    const allowedCategories = eventCategoryLabels();
    if (!allowedCategories.includes(values.categoria)) {
      setEventStatus("Selecciona una categoría válida.", "error");
      return;
    }
    const allowedSubcategories = typeof window.Cumulo.getEventSubcategoryOptions === "function"
      ? window.Cumulo.getEventSubcategoryOptions(values.categoria).map((option) => option.label)
      : [];
    if (!allowedSubcategories.includes(values.subcategoria)) {
      setEventStatus("Selecciona una subcategoría válida para la categoría elegida.", "error");
      return;
    }
    const allowedTags = typeof window.Cumulo.getEventTagOptions === "function"
      ? window.Cumulo.getEventTagOptions()
      : [];
    if (values.etiquetas.some((tag) => !allowedTags.includes(tag))) {
      setEventStatus("Selecciona únicamente las etiquetas disponibles.", "error");
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Guardando…";
    setEventStatus("", "error");
    let activityCreated = false;
    try {
      const saved = await requestAddEvent(values);
      activityCreated = true;
      if (imageFile) {
        await window.Cumulo.uploadContentImage({
          sheet: "eventos",
          row: saved._row,
          identity: saved.nombre,
          file: imageFile,
          token: getAdminSessionToken()
        });
      }
      eventDialog.close();
      window.dispatchEvent(new CustomEvent("cumulo:events-updated"));
    } catch (error) {
      if (activityCreated) {
        setEventStatus(`La actividad se creó, pero no se pudo subir la imagen: ${error.message || "error desconocido"}`, "error");
        window.dispatchEvent(new CustomEvent("cumulo:events-updated"));
      } else {
        setEventStatus(error.message || "No se pudo guardar la actividad.", "error");
      }
      if (submitButton.isConnected && !activityCreated) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });

  if (createEventButton) createEventButton.addEventListener("click", openEventDialog);
  if (createActivityButton) {
    createActivityButton.addEventListener("click", () => {
      if (window.CumuloAdmin) window.CumuloAdmin.openCreateForm("actividades");
    });
  }
  if (createProductButton) {
    createProductButton.addEventListener("click", () => {
      if (window.CumuloAdmin) window.CumuloAdmin.openCreateForm("astrochaza");
    });
  }
  adminRedeemButton.addEventListener("click", () => {
    if (!isCurrentAdmin()) return;
    setDropdownOpen(false);
    renderAdminRedeemForm();
    if (!dialog.open) dialog.showModal();
  });
  adminModeButton.addEventListener("click", () => {
    if (isEditingMode()) {
      if (window.CumuloAdmin) window.CumuloAdmin.setEnabled(false);
      setDropdownOpen(false);
      updateAdminControls();
      return;
    }
    activateAdminMode().catch((error) => {
      renderAdminCodeForm(currentProfile ? currentProfile.email : "", error.message);
      if (!dialog.open) dialog.showModal();
    });
  });
  editNameButton.addEventListener("click", () => {
    if (!currentProfile) return;
    setDropdownOpen(false);
    renderEditNameForm();
    if (!dialog.open) dialog.showModal();
  });
  editFullNameButton.addEventListener("click", () => {
    if (!currentProfile) return;
    setDropdownOpen(false);
    renderEditFullNameForm();
    if (!dialog.open) dialog.showModal();
  });
  editPhoneButton.addEventListener("click", () => {
    if (!currentProfile) return;
    setDropdownOpen(false);
    renderEditPhoneForm();
    if (!dialog.open) dialog.showModal();
  });
  reportErrorButton.addEventListener("click", () => {
    if (!currentProfile) return;
    setDropdownOpen(false);
    renderErrorReportForm();
    if (!dialog.open) dialog.showModal();
  });
  logoutButton.addEventListener("click", logout);
  menuToggle.addEventListener("click", () => {
    if (!currentProfile) {
      openLogin();
      return;
    }
    setDropdownOpen(dropdown.hidden);
  });

  dialog.addEventListener("submit", async (event) => {
    const form = event.target instanceof HTMLFormElement ? event.target : null;
    if (!form) return;
    event.preventDefault();

    if (form.matches("[data-error-report-form]")) {
      if (!currentProfile) {
        setStatus("Inicia sesión para reportar un error.", "error");
        return;
      }
      const submitButton = form.querySelector('[type="submit"]');
      const originalLabel = submitButton.textContent;
      const descripcion = String(new FormData(form).get("descripcion") || "").trim();
      if (!descripcion) {
        setStatus("Describe el error o la corrección.", "error");
        return;
      }
      submitButton.disabled = true;
      submitButton.textContent = "Enviando…";
      setStatus("", "error");
      try {
        const result = await window.Cumulo.submitErrorReport({
          email: currentProfile.email,
          usuario: currentProfile.username || "",
          descripcion
        });
        const points = Number(result && result.awarded) || 0;
        const reason = result && Array.isArray(result.awards) && result.awards[0]
          ? result.awards[0].motivo || ""
          : "";
        dialog.close();
        window.CumuloPoints?.notifyReportSubmitted?.(points, reason);
        window.CumuloPoints?.refresh?.();
      } catch (error) {
        setStatus(error.message, "error");
        if (submitButton.isConnected) {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        }
      }
      return;
    }

    if (form.matches("[data-admin-redeem-form]")) {
      if (!currentProfile || !isCurrentAdmin()) {
        setStatus("Solo un administrador puede canjear puntos.", "error");
        return;
      }
      const submitButton = form.querySelector('[type="submit"]');
      const originalLabel = submitButton.textContent;
      const code = String(new FormData(form).get("code") || "").replace(/\D/g, "").slice(0, 6);
      if (!/^\d{6}$/.test(code)) {
        setStatus("Ingresa un código de canje válido de 6 dígitos.", "error");
        return;
      }
      submitButton.disabled = true;
      submitButton.textContent = "Canjeando…";
      setStatus("", "error");
      try {
        const result = await window.Cumulo.redeemPointsByCode({
          code,
          adminEmail: normalizeEmail(currentProfile.email),
          token: getAdminSessionToken()
        });
        dialog.close();
        window.CumuloPoints?.refresh?.();
      } catch (error) {
        setStatus(error.message, "error");
        if (submitButton.isConnected) {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        }
      }
      return;
    }

    if (form.matches("[data-admin-code-form]")) {
      const submitButton = form.querySelector('[type="submit"]');
      const originalLabel = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.textContent = "Verificando…";
      setStatus("", "error");
      try {
        const token = await window.Cumulo.verifyAdminCode(
          form.dataset.adminEmail,
          String(new FormData(form).get("code") || "").trim()
        );
        sessionStorage.setItem("cumulo-admin-token", token);
        sessionStorage.setItem("cumulo-admin-email", normalizeEmail(form.dataset.adminEmail));
        if (!window.CumuloAdmin) throw new Error("No se pudo cargar el editor de contenido.");
        window.CumuloAdmin.setEnabled(true);
        updateAdminControls();
        dialog.close();
      } catch (error) {
        setStatus(error.message, "error");
        if (submitButton.isConnected) {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        }
      }
      return;
    }

    if (!form.matches("[data-profile-form]")) return;
    const formData = new FormData(form);
    const submitButton = form.querySelector('[type="submit"]');
    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Procesando…";
    setStatus("", "error");

    try {
      if (form.dataset.profileForm === "edit-name") {
        if (!currentProfile) throw new Error("No hay una sesión activa para editar el nombre.");
        const username = String(formData.get("username") || "").trim();
        if (!username) throw new Error("Ingresa un nombre de usuario.");
        const response = await requestProfile("POST", {
          username,
          email: currentProfile.email,
          phone: currentProfile.phone || ""
        });
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("Apps Script no devolvió un perfil válido después de actualizarlo.");
        const storageMessage = saveSession(profile);
        if (storageMessage) setStatus(storageMessage, "error");
        else dialog.close();
      } else if (form.dataset.profileForm === "edit-full-name") {
        if (!currentProfile) throw new Error("No hay una sesión activa para editar el nombre completo.");
        const fullName = String(formData.get("nombre_completo") || "").trim();
        const response = await requestProfile("POST", {
          username: currentProfile.username,
          email: currentProfile.email,
          phone: currentProfile.phone || "",
          fullName
        });
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("Apps Script no devolvió un perfil válido después de actualizarlo.");
        const storageMessage = saveSession(profile);
        if (storageMessage) setStatus(storageMessage, "error");
        else dialog.close();
      } else if (form.dataset.profileForm === "edit-phone") {
        if (!currentProfile) throw new Error("No hay una sesión activa para editar el teléfono.");
        const phone = String(formData.get("telefono") || "").trim();
        if (!phone) throw new Error("Ingresa un teléfono válido.");
        const response = await requestProfile("POST", {
          username: currentProfile.username,
          email: currentProfile.email,
          phone
        });
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("Apps Script no devolvió un perfil válido después de actualizarlo.");
        const storageMessage = saveSession(profile);
        if (storageMessage) setStatus(storageMessage, "error");
        else dialog.close();
      } else if (form.dataset.profileForm === "register") {
        const values = {
          username: String(formData.get("username") || "").trim(),
          email: normalizeEmail(formData.get("email")),
          phone: String(formData.get("telefono") || "").trim(),
          fullName: String(formData.get("nombre_completo") || "").trim()
        };
        const response = await requestProfile("POST", values);
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("Apps Script no devolvió un perfil válido después de guardarlo.");
        const storageMessage = saveSession(profile);
        if (storageMessage) setStatus(storageMessage, "error");
        else dialog.close();
      } else {
        const email = normalizeEmail(formData.get("email"));
        const response = await requestProfile("GET", { email });
        const profile = normalizeProfile(response.profile);
        if (!profile) {
          renderRegisterForm(email);
          return;
        }
        const storageMessage = saveSession(profile);
        if (storageMessage) setStatus(storageMessage, "error");
        else dialog.close();
      }
    } catch (error) {
      const status = dialogBody.querySelector("#profileActionStatus");
      if (status) {
        status.textContent = error.message;
        status.dataset.type = "error";
        status.hidden = false;
      }
      if (submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });

  dialog.addEventListener("close", () => menuToggle.focus());
  dialog.addEventListener("cancel", (event) => {
    if (dialogBody.querySelector("[data-admin-code-form]")) event.preventDefault();
  });
})();
