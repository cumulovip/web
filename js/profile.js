(() => {
  "use strict";

  const { CONFIG, escapeHTML, fetchJSON } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const menu = document.getElementById("profileMenu");
  const menuToggle = document.getElementById("profileMenuToggle");
  const dropdown = document.getElementById("profileMenuDropdown");
  const passportLink = document.getElementById("profilePassportLink");

  if (!menu || !menuToggle || !dropdown || !passportLink) return;

  const eventEditorLink = document.createElement("a");
  eventEditorLink.className = "profile-menu__item";
  eventEditorLink.href = "https://docs.google.com/spreadsheets/d/1D_UhcWOpcV8PK4di84eaqxyt9ii3H28N-XCiLL_0n3I/edit?usp=sharing";
  eventEditorLink.target = "_blank";
  eventEditorLink.rel = "noopener noreferrer";
  eventEditorLink.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="m16 3 5 5"/><path d="m10 14 8.5-8.5a2.1 2.1 0 0 1 3 3L13 17l-4 1z"/></svg></span>
    <span>Agregar o editar eventos</span>
  `;
  eventEditorLink.hidden = true;

  const logoutButton = document.createElement("button");
  logoutButton.className = "profile-menu__item";
  logoutButton.type = "button";
  logoutButton.dataset.profileAction = "logout";
  logoutButton.innerHTML = `
    <span class="profile-menu__item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg></span>
    <span>Cerrar sesión</span>
  `;
  logoutButton.hidden = true;

  const greeting = document.createElement("p");
  greeting.className = "profile-menu__greeting";
  greeting.hidden = true;
  dropdown.prepend(greeting);
  dropdown.append(eventEditorLink, logoutButton);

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
      id: String(profile.id || "").trim(),
      username,
      email,
      updatedAt: String(profile.actualizado_en || profile.updatedAt || "").trim()
    };
  };
  const isAdminData = (data) => Boolean(
    data &&
    Array.isArray(data.admins) &&
    data.admins.every((email) => typeof email === "string")
  );
  const updateEventEditorLink = () => {
    eventEditorLink.hidden = !currentProfile || !adminEmails.has(normalizeEmail(currentProfile.email));
  };
  const updateHeaderTrigger = () => {
    const label = menuToggle.querySelector("[data-profile-label]");
    if (label) {
      label.innerHTML = currentProfile
        ? '<img class="profile-menu__toggle-avatar" src="assets/img/helmet.png" alt="" width="32" height="32">'
        : "Iniciar<br>sesión";
    }
    menuToggle.classList.toggle("has-avatar", Boolean(currentProfile));
    menuToggle.setAttribute(
      "aria-label",
      currentProfile ? `Abrir menú de ${currentProfile.username}` : "Iniciar sesión"
    );
    menuToggle.title = currentProfile ? currentProfile.email : "";
    greeting.textContent = currentProfile ? `Hola ${currentProfile.username}` : "";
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
  updateEventEditorLink();

  const loadAdminEmails = async () => {
    try {
      const data = await fetchJSON(CONFIG.data.admins, isAdminData);
      adminEmails = new Set(data.admins.map(normalizeEmail).filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)));
      updateEventEditorLink();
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
          id: values.id || "",
          nombre: values.username,
          correo: values.email,
          actualizado_en: new Date().toISOString()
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

  const saveSession = (profile) => {
    currentProfile = profile;
    updateHeaderTrigger();
    updateEventEditorLink();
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
    updateEventEditorLink();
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
      if (form.dataset.profileForm === "register") {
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
