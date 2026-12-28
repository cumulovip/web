(() => {
  "use strict";

  const { escapeHTML, fetchPassport } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const PASSPORT_YEAR = 2027;
  const DEFAULT_POSTER = "assets/img/afiche-default.svg";
  const MONTHS = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];

  const container = document.getElementById("passportContent");
  if (!container) return;

  const printButton = document.getElementById("passportPrintButton");
  if (printButton) {
    printButton.addEventListener("click", () => window.print());
  }

  const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

  const getStoredProfile = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!raw || typeof raw !== "object") return null;
      const username = String(raw.username || raw.nombre || "").trim();
      const email = normalizeEmail(raw.email || raw.correo);
      if (!username || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
      return { username, email };
    } catch (error) {
      return null;
    }
  };

  const formatDate = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || "").trim());
    if (!match) return String(value || "");
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12) return String(value || "");
    return `${day} de ${MONTHS[month - 1]} de ${match[1]}`;
  };

  const renderState = ({ eyebrow = "Pasaporte virtual", title, message = "", action = "" }) => {
    container.innerHTML = `
      <section class="passport-state" aria-labelledby="passportStateTitle">
        <p class="passport-state__eyebrow">${escapeHTML(eyebrow)}</p>
        <h1 class="passport-state__title" id="passportStateTitle">${escapeHTML(title)}</h1>
        ${message ? `<p class="passport-state__message">${escapeHTML(message)}</p>` : ""}
        ${action}
      </section>
    `;
  };

  const renderLoading = () => {
    renderState({
      title: "Cargando tu pasaporte...",
      message: "Estamos consultando tus asistencias y los eventos del año."
    });
    const state = container.querySelector(".passport-state");
    if (!state) return;
    const spinner = document.createElement("span");
    spinner.className = "passport-state__spinner";
    spinner.setAttribute("aria-hidden", "true");
    state.prepend(spinner);
  };

  const chunk = (items, size) => {
    const pages = [];
    for (let index = 0; index < items.length; index += size) {
      pages.push(items.slice(index, index + size));
    }
    return pages;
  };

  const renderStamp = (event) => {
    const attended = Boolean(event.asistio);
    const categoryId = event.categoria === "semillero" ? "semillero" : "externos";
    const categoryLabel = event.categoriaNombre || (categoryId === "semillero" ? "Actividades del semillero" : "Eventos externos");
    const title = escapeHTML(event.nombre || "Evento");
    const image = escapeHTML(event.imagen || DEFAULT_POSTER);
    const status = attended ? "Sello obtenido" : "Sin sello";
    return `
      <article class="passport-stamp ${attended ? "is-earned" : "is-missing"}" aria-label="${title}: ${status}">
        <div class="passport-stamp__frame">
          <img class="passport-stamp__image" src="${image}" alt="Afiche de ${title}" onerror="this.onerror=null;this.src='${DEFAULT_POSTER}';">
        </div>
        <div class="passport-stamp__body">
          <span class="passport-stamp__status">${status}</span>
          <h3 class="passport-stamp__title" title="${title}">${title}</h3>
          <p class="passport-stamp__meta">${escapeHTML(formatDate(event.fecha))}</p>
          <p class="passport-stamp__category passport-stamp__category--${categoryId}">${escapeHTML(categoryLabel)}</p>
        </div>
      </article>
    `;
  };

  const renderPassport = (data) => {
    const profile = getStoredProfile();
    const year = String(data.anio || PASSPORT_YEAR);
    const name = String(data.nombre || (profile && profile.username) || "").trim() || "Participante";
    const email = String(data.correo || (profile && profile.email) || "").trim();
    const events = Array.isArray(data.eventos) ? data.eventos : [];
    const categories = Array.isArray(data.categorias) && data.categorias.length
      ? data.categorias
      : [
        {
          id: "semillero",
          nombre: "Actividades del semillero",
          sellos: events.filter((event) => event.categoria === "semillero" && event.asistio).length,
          total: events.filter((event) => event.categoria === "semillero").length
        },
        {
          id: "externos",
          nombre: "Eventos externos",
          sellos: events.filter((event) => event.categoria === "externos" && event.asistio).length,
          total: events.filter((event) => event.categoria === "externos").length
        }
      ];
    const stampPages = chunk(events, 4);
    const totalPages = 2 + Math.max(stampPages.length, 1);

    const summaryCounters = categories.map((category, index) => {
      const categoryId = category.id === "semillero" ? "semillero" : "externos";
      const stamps = Math.max(0, Number(category.sellos) || 0);
      const total = Math.max(0, Number(category.total) || 0);
      return `
        <article class="passport-counter passport-counter--${categoryId}">
          <span class="passport-counter__index">${String(index + 1).padStart(2, "0")}</span>
          <h3 class="passport-counter__label">${escapeHTML(category.nombre || "")}</h3>
          <p class="passport-counter__value">${stamps}<span>/ ${total}</span></p>
          <p class="passport-counter__hint">sellos obtenidos</p>
        </article>
      `;
    }).join("");

    const stampPagesMarkup = stampPages.length
      ? stampPages.map((pageEvents, index) => {
        const pageNumber = index + 3;
        return `
          <section class="passport-page passport-page--stamps" aria-label="Hoja de sellos ${index + 1}">
            <header class="passport-page__header">
              <p class="passport-page__eyebrow">Sellos</p>
              <p class="passport-page__number">Hoja ${pageNumber} de ${totalPages}</p>
            </header>
            <h2 class="passport-page__title">Actividades y eventos ${escapeHTML(year)}</h2>
            <div class="passport-stamps">
              ${pageEvents.map(renderStamp).join("")}
            </div>
            <footer class="passport-page__footer">
              <span>Cúmulo Bogotá</span>
              <span>Pasaporte virtual ${escapeHTML(year)}</span>
            </footer>
          </section>
        `;
      }).join("")
      : `
        <section class="passport-page passport-page--stamps" aria-label="Hoja de sellos">
          <header class="passport-page__header">
            <p class="passport-page__eyebrow">Sellos</p>
            <p class="passport-page__number">Hoja 3 de ${totalPages}</p>
          </header>
          <h2 class="passport-page__title">Actividades y eventos ${escapeHTML(year)}</h2>
          <p class="passport-empty">Aún no hay eventos registrados para ${escapeHTML(year)}.</p>
          <footer class="passport-page__footer">
            <span>Cúmulo Bogotá</span>
            <span>Pasaporte virtual ${escapeHTML(year)}</span>
          </footer>
        </section>
      `;

    container.innerHTML = `
      <section class="passport-page passport-page--cover" aria-label="Portada del pasaporte">
        <div class="passport-cover__frame">
          <p class="passport-cover__org">Cúmulo Bogotá</p>
          <div class="passport-cover__logo">
            <img src="assets/img/logo.webp" alt="Logo de Cúmulo Bogotá" width="148" height="148">
          </div>
          <h1 class="passport-cover__title">Pasaporte</h1>
          <p class="passport-cover__subtitle">Virtual</p>
          <div class="passport-cover__divider" aria-hidden="true"></div>
          <p class="passport-cover__year">${escapeHTML(year)}</p>
          <p class="passport-cover__caption">Sellos de las actividades y eventos del año</p>
        </div>
      </section>

      <section class="passport-page passport-page--summary" aria-label="Resumen del pasaporte">
        <header class="passport-page__header">
          <p class="passport-page__eyebrow">Pasaporte Cúmulo</p>
          <p class="passport-page__number">Hoja 2 de ${totalPages}</p>
        </header>
        <p class="passport-summary__heading">Titular</p>
        <h2 class="passport-summary__name">${escapeHTML(name)}</h2>
        ${email ? `<p class="passport-summary__email">${escapeHTML(email)}</p>` : ""}
        <div class="passport-summary__grid">
          ${summaryCounters}
        </div>
        <p class="passport-summary__note">Cada sello corresponde al afiche de un evento. Los afiches sin color aún no tienen tu asistencia registrada; al registrar tu asistencia, el afiche aparece a color.</p>
        <footer class="passport-page__footer">
          <span>Cúmulo Bogotá</span>
          <span>Pasaporte virtual ${escapeHTML(year)}</span>
        </footer>
      </section>

      ${stampPagesMarkup}
    `;
  };

  const loadPassport = async () => {
    const profile = getStoredProfile();
    if (!profile) {
      renderState({
        title: "Inicia sesión para ver tu pasaporte",
        message: "Tu pasaporte virtual se genera con el correo de tu perfil y tus asistencias registradas.",
        action: '<a class="passport-state__button" href="index.html">Iniciar sesión</a>'
      });
      return;
    }

    renderLoading();
    try {
      const passport = await fetchPassport(profile.email, PASSPORT_YEAR);
      renderPassport(passport);
    } catch (error) {
      renderState({
        title: "No se pudo cargar tu pasaporte",
        message: error && error.message ? error.message : "Inténtalo de nuevo más tarde.",
        action: '<button class="passport-state__button" type="button" data-passport-retry>Reintentar</button>'
      });
      const retryButton = container.querySelector("[data-passport-retry]");
      if (retryButton) retryButton.addEventListener("click", loadPassport);
    }
  };

  loadPassport();
})();
