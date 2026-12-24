(() => {
  "use strict";

  const { CONFIG, escapeHTML, fetchJSON } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const menu = document.getElementById("profileMenu");
  const menuToggle = document.getElementById("profileMenuToggle");
  const dropdown = document.getElementById("profileMenuDropdown");
  const passportLink = document.getElementById("profilePassportLink");
  const profileOpenButton = document.querySelector("[data-profile-open]");

  if (!menu || !menuToggle || !dropdown || !passportLink || !profileOpenButton) return;

  const eventEditorLink = document.createElement("a");
  eventEditorLink.className = "profile-menu__item";
  eventEditorLink.href = "https://docs.google.com/spreadsheets/d/1D_UhcWOpcV8PK4di84eaqxyt9ii3H28N-XCiLL_0n3I/edit?usp=sharing";
  eventEditorLink.target = "_blank";
  eventEditorLink.rel = "noopener noreferrer";
  eventEditorLink.textContent = "Agregar o editar eventos";
  eventEditorLink.hidden = true;
  dropdown.insertBefore(eventEditorLink, profileOpenButton);

  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog";
  dialog.setAttribute("aria-labelledby", "profileDialogTitle");
  dialog.innerHTML = `
    <div class="profile-dialog__panel">
      <header class="profile-dialog__header">
        <div>
          <p class="profile-dialog__eyebrow">Cúmulo Bogotá</p>
          <h2 class="profile-dialog__title" id="profileDialogTitle">Mi perfil</h2>
        </div>
        <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-profile-action="close">×</button>
      </header>
      <div class="profile-dialog__body" id="profileDialogBody"></div>
    </div>
  `;
  document.body.appendChild(dialog);

  const dialogBody = dialog.querySelector("#profileDialogBody");
  let currentProfile = null;
  let adminEmails = new Set();
  let storageReadError = "";

  const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
  const normalizeProfile = (profile) => {
    if (!profile || typeof profile !== "object") return null;
    const username = String(profile.username || "").trim();
    const email = normalizeEmail(profile.email);
    const description = String(profile.description || "").trim();
    if (!username || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    return { username, email, description };
  };
  const isAdminData = (data) => Boolean(
    data &&
    Array.isArray(data.admins) &&
    data.admins.every((email) => typeof email === "string")
  );
  const updateEventEditorLink = () => {
    eventEditorLink.hidden = !currentProfile || !adminEmails.has(normalizeEmail(currentProfile.email));
  };

  try {
    currentProfile = normalizeProfile(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
  } catch (error) {
    storageReadError = "No se pudo recuperar el perfil guardado en este navegador.";
  }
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
      reject(new Error("No se pudo consultar Apps Script. Verifica la URL y el acceso del despliegue."));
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
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ action: "upsert", ...values })
      });
    } catch (error) {
      throw new Error("No se pudo enviar el perfil a Apps Script. Verifica la URL y el despliegue.");
    }

    const response = await readProfile(endpoint.toString(), values.email);
    const profile = normalizeProfile(response.profile);
    if (!profile || profile.username !== values.username || profile.description !== values.description) {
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

  const renderChoices = (statusMessage = "") => {
    const notices = [];
    if (!String(CONFIG.profile && CONFIG.profile.appsScriptUrl || "").trim()) {
      notices.push("Para crear o consultar perfiles, publica google-apps-script.gs y configura su URL en js/main.js.");
    }
    notices.push("El acceso solo solicita el correo y no comprueba que seas su titular. No incluyas información sensible en la descripción.");
    dialogBody.innerHTML = `
      ${notices.map((notice) => `<p class="profile-dialog__notice">${escapeHTML(notice)}</p>`).join("")}
      ${storageReadError ? `<p class="profile-dialog__notice" role="status">${escapeHTML(storageReadError)}</p>` : ""}
      <p class="profile-dialog__intro">Crea tu perfil de Cúmulo o consulta el que ya registraste.</p>
      <div class="profile-dialog__choices">
        <button class="btn btn--primary btn--block" type="button" data-profile-action="register">Crear o registrar mi perfil</button>
        <button class="btn btn--ghost btn--block" type="button" data-profile-action="login">Ya tengo una cuenta</button>
      </div>
      <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
    `;
    if (statusMessage) setStatus(statusMessage, "error");
  };

  const renderRegisterForm = () => {
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Registra los datos que quieres asociar a tu perfil.</p>
      <form class="profile-form" data-profile-form="register">
        <label class="profile-form__field">Nombre de usuario
          <input name="username" type="text" autocomplete="username" maxlength="80" required>
        </label>
        <label class="profile-form__field">Correo
          <input name="email" type="email" autocomplete="email" maxlength="254" required>
        </label>
        <label class="profile-form__field">Descripción
          <textarea name="description" maxlength="1000" required></textarea>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Guardar perfil</button>
        <button class="profile-form__back" type="button" data-profile-action="choices">Volver</button>
      </form>
    `;
    dialogBody.querySelector('[name="username"]').focus();
  };

  const renderLoginForm = () => {
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Ingresa el correo asociado a tu perfil para buscarlo en la hoja de cálculo.</p>
      <form class="profile-form" data-profile-form="login">
        <label class="profile-form__field">Correo
          <input name="email" type="email" autocomplete="email" maxlength="254" required>
        </label>
        <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
        <button class="btn btn--primary btn--block" type="submit">Iniciar sesión</button>
        <button class="profile-form__back" type="button" data-profile-action="choices">Volver</button>
      </form>
    `;
    dialogBody.querySelector('[name="email"]').focus();
  };

  const renderSession = (statusMessage = "") => {
    const profile = currentProfile;
    dialogBody.innerHTML = `
      <p class="profile-dialog__intro">Sesión iniciada en este dispositivo.</p>
      <dl class="profile-session__details">
        <div><dt>Nombre de usuario</dt><dd>${escapeHTML(profile.username)}</dd></div>
        <div><dt>Correo</dt><dd>${escapeHTML(profile.email)}</dd></div>
        <div><dt>Descripción</dt><dd>${escapeHTML(profile.description || "Sin descripción")}</dd></div>
      </dl>
      <p class="profile-dialog__status" id="profileActionStatus" data-type="error" role="status" hidden></p>
      <button class="profile-session__logout" type="button" data-profile-action="logout">Cerrar sesión en este dispositivo</button>
    `;
    if (statusMessage) setStatus(statusMessage, "error");
  };

  const saveSession = (profile) => {
    currentProfile = profile;
    updateEventEditorLink();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      storageReadError = "";
      return "";
    } catch (error) {
      return "El perfil se encontró en Google Sheets, pero no se pudo guardar la sesión en este navegador.";
    }
  };

  const openProfile = () => {
    setDropdownOpen(false);
    if (currentProfile) renderSession();
    else renderChoices();
    if (!dialog.open) dialog.showModal();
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

  menuToggle.addEventListener("click", () => {
    setDropdownOpen(dropdown.hidden);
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

  profileOpenButton.addEventListener("click", openProfile);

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
      case "choices":
        renderChoices();
        break;
      case "register":
        renderRegisterForm();
        break;
      case "login":
        renderLoginForm();
        break;
      case "logout":
        currentProfile = null;
        updateEventEditorLink();
        try {
          localStorage.removeItem(STORAGE_KEY);
          storageReadError = "";
          renderChoices();
        } catch (error) {
          renderChoices("No se pudo borrar la sesión de este navegador.");
        }
        break;
      default:
        break;
    }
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
          email: normalizeEmail(formData.get("email")),
          description: String(formData.get("description") || "").trim()
        };
        const response = await requestProfile("POST", values);
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("Apps Script no devolvió un perfil válido después de guardarlo.");
        const storageMessage = saveSession(profile);
        renderSession(storageMessage);
      } else {
        const email = normalizeEmail(formData.get("email"));
        const response = await requestProfile("GET", { email });
        const profile = normalizeProfile(response.profile);
        if (!profile) throw new Error("No encontramos un perfil asociado a ese correo.");
        const storageMessage = saveSession(profile);
        renderSession(storageMessage);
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
