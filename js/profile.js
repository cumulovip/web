(() => {
  "use strict";

  const { CONFIG, escapeHTML, fetchJSON, fetchEvents } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const menu = document.getElementById("profileMenu");
  const menuToggle = document.getElementById("profileMenuToggle");
  const dropdown = document.getElementById("profileMenuDropdown");
  const passportLink = document.getElementById("profilePassportLink");

  if (!menu || !menuToggle || !dropdown || !passportLink) return;

  const eventEditorButton = document.createElement("button");
  eventEditorButton.className = "profile-menu__item";
  eventEditorButton.type = "button";
  eventEditorButton.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="m16 3 5 5"/><path d="m10 14 8.5-8.5a2.1 2.1 0 0 1 3 3L13 17l-4 1z"/></svg></span>
    <span>Agregar evento</span>
  `;
  eventEditorButton.hidden = true;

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
  const greetingText = document.createElement("span");
  greetingText.className = "profile-menu__greeting-text";
  const editNameButton = document.createElement("button");
  editNameButton.className = "profile-menu__edit-name";
  editNameButton.type = "button";
  editNameButton.textContent = "Editar nombre";
  greeting.append(greetingText, editNameButton);
  dropdown.prepend(greeting);
  dropdown.append(eventEditorButton, logoutButton);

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
          <h2 class="profile-dialog__title" id="eventDialogTitle">Agregar evento</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-event-action="close">×</button>
      </header>
      <p class="profile-dialog__intro">El evento se guardará en la pestaña eventos de Google Sheets y aparecerá en la hoja de vida. Por ahora se usará una imagen genérica.</p>
      <form class="profile-form" data-event-form>
        <label class="profile-form__field">Fecha
          <input name="fecha" type="date" required>
        </label>
        <label class="profile-form__field">Nombre del evento
          <input name="nombre" type="text" maxlength="180" required>
        </label>
        <fieldset class="profile-form__field profile-form__categories">
          <legend>Categorías</legend>
          <div class="profile-form__checks" data-event-categories></div>
        </fieldset>
        <label class="profile-form__field">Lugar
          <input name="lugar" type="text" maxlength="200" required>
        </label>
        <label class="profile-form__field">Descripción
          <textarea name="descripcion" maxlength="2000" required></textarea>
        </label>
        <p class="profile-dialog__status" id="eventActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar evento</button>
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
      email
    };
  };
  const isAdminData = (data) => Boolean(
    data &&
    Array.isArray(data.admins) &&
    data.admins.every((email) => typeof email === "string")
  );
  const updateEventEditorButton = () => {
    eventEditorButton.hidden = !currentProfile || !adminEmails.has(normalizeEmail(currentProfile.email));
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
    greeting.hidden = !currentProfile;
    logoutButton.hidden = !currentProfile;
  };

  try {
    currentProfile = normalizeProfile(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
    if (currentProfile) localStorage.setItem(STORAGE_KEY, JSON.stringify(currentProfile));
  } catch (error) {
    storageReadError = "No se pudo recuperar el perfil guardado en este navegador.";
  }
  updateHeaderTrigger();
  updateEventEditorButton();

  const loadAdminEmails = async () => {
    try {
      const data = await fetchJSON(CONFIG.data.admins, isAdminData);
      adminEmails = new Set(data.admins.map(normalizeEmail).filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)));
      updateEventEditorButton();
    } catch (error) {
      console.error("No se pudo cargar la lista de administradores; el enlace de edición queda oculto.", error);
    }
  };
  loadAdminEmails();

  const setDropdownOpen = (open) => {
    dropdown.hidden = !open;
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
      await fetch(endpoint.toString(), {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "upsert",
          nombre: values.username,
          correo: values.email
        })
      });
    } catch (error) {
      throw new Error("No se pudo enviar el perfil a Apps Script. Verifica la URL y el despliegue.");
    }

    const response = await readProfile(endpoint.toString(), values.email);
    const profile = normalizeProfile(response.profile);
    if (!profile || profile.username !== values.username || profile.email !== values.email) {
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
    Array.isArray(CONFIG.eventCategories) ? CONFIG.eventCategories.map((category) => category.label) : []
  );

  const populateEventCategories = () => {
    const container = eventForm.querySelector("[data-event-categories]");
    if (!container) return;
    container.innerHTML = eventCategoryLabels()
      .map((category) => `
        <label class="profile-check">
          <input type="checkbox" name="categorias" value="${escapeHTML(category)}">
          <span>${escapeHTML(category)}</span>
        </label>
      `)
      .join("");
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
          nombre: values.nombre,
          fecha: values.fecha,
          categorias: values.categorias,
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
    if (!currentProfile || !adminEmails.has(normalizeEmail(currentProfile.email))) return;
    setDropdownOpen(false);
    eventForm.reset();
    populateEventCategories();
    setEventStatus("", "error");
    const submitButton = eventForm.querySelector('[type="submit"]');
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Guardar evento";
    }
    if (!eventDialog.open) eventDialog.showModal();
    const dateInput = eventForm.querySelector('[name="fecha"]');
    if (dateInput) dateInput.focus();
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
      <p class="profile-dialog__intro">Registra tu nombre de usuario y correo.</p>
      <form class="profile-form" data-profile-form="register">
        <label class="profile-form__field">Nombre de usuario
          <input name="username" type="text" autocomplete="username" maxlength="80" required>
        </label>
        <label class="profile-form__field">Correo
          <input name="email" type="email" autocomplete="email" maxlength="254" value="${escapeHTML(prefilledEmail)}" required>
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
    dialogTitle.textContent = "Editar nombre";
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Cambia el nombre de usuario de ${escapeHTML(currentProfile.email)}.</p>
      <form class="profile-form" data-profile-form="edit-name">
        <label class="profile-form__field">Nombre de usuario
          <input name="username" type="text" autocomplete="username" maxlength="80" value="${escapeHTML(currentProfile.username)}" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar nombre</button>
        <button class="profile-form__back" type="button" data-profile-action="close">Cancelar</button>
      </form>
    `;
    const input = dialogBody.querySelector('[name="username"]');
    input.focus();
    input.select();
  };

  const saveSession = (profile) => {
    currentProfile = profile;
    updateHeaderTrigger();
    updateEventEditorButton();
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
    currentProfile = null;
    updateHeaderTrigger();
    updateEventEditorButton();
    setDropdownOpen(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
      storageReadError = "";
    } catch (error) {
      console.error("No se pudo borrar la sesión local.", error);
      renderLoginForm("No se pudo borrar la sesión de este navegador.");
      if (!dialog.open) dialog.showModal();
    }
  };

  const passportUrl = String(CONFIG.profile && CONFIG.profile.passportUrl || "").trim();
  if (passportUrl) {
    try {
      const url = new URL(passportUrl);
      if (url.protocol !== "https:") throw new Error("La URL debe usar HTTPS.");
      passportLink.href = url.toString();
      passportLink.removeAttribute("aria-disabled");
      passportLink.removeAttribute("tabindex");
      passportLink.removeAttribute("title");
    } catch (error) {
      passportLink.title = "Configura una URL HTTPS válida en CONFIG.profile.passportUrl";
      console.error("La URL del pasaporte virtual no es válida.", error);
    }
  }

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
    const action = target && target.closest("[data-profile-action]");
    if (!action) {
      if (event.target === dialog) dialog.close();
      return;
    }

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
      return;
    }
    if (event.target === eventDialog) eventDialog.close();
  });

  eventDialog.addEventListener("close", () => {
    if (!dropdown.hidden && eventEditorButton.isConnected && !eventEditorButton.hidden) eventEditorButton.focus();
  });

  eventDialog.addEventListener("submit", async (event) => {
    const form = event.target instanceof HTMLFormElement ? event.target : null;
    if (!form || form !== eventForm) return;
    event.preventDefault();

    const formData = new FormData(form);
    const values = {
      fecha: String(formData.get("fecha") || "").trim(),
      nombre: String(formData.get("nombre") || "").trim(),
      categorias: formData.getAll("categorias").map((value) => String(value || "").trim()).filter(Boolean),
      lugar: String(formData.get("lugar") || "").trim(),
      descripcion: String(formData.get("descripcion") || "").trim()
    };
    if (!values.fecha || !values.nombre || !values.lugar || !values.descripcion) {
      setEventStatus("Completa todos los campos para guardar el evento.", "error");
      return;
    }
    if (!values.categorias.length) {
      setEventStatus("Selecciona al menos una categoría.", "error");
      return;
    }
    const allowedCategories = eventCategoryLabels();
    if (values.categorias.some((category) => !allowedCategories.includes(category))) {
      setEventStatus("Selecciona únicamente las categorías disponibles.", "error");
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Guardando…";
    setEventStatus("", "error");
    try {
      await requestAddEvent(values);
      eventDialog.close();
      window.dispatchEvent(new CustomEvent("cumulo:events-updated"));
    } catch (error) {
      setEventStatus(error.message || "No se pudo guardar el evento.", "error");
      if (submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });

  eventEditorButton.addEventListener("click", openEventDialog);
  editNameButton.addEventListener("click", () => {
    if (!currentProfile) return;
    setDropdownOpen(false);
    renderEditNameForm();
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
    if (!form || !form.matches("[data-profile-form]")) return;
    event.preventDefault();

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
          email: currentProfile.email
        });
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("Apps Script no devolvió un perfil válido después de actualizarlo.");
        const storageMessage = saveSession(profile);
        if (storageMessage) setStatus(storageMessage, "error");
        else dialog.close();
      } else if (form.dataset.profileForm === "register") {
        const values = {
          username: String(formData.get("username") || "").trim(),
          email: normalizeEmail(formData.get("email"))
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
})();
