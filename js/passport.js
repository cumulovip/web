(() => {
  "use strict";

  const { escapeHTML, fetchPassport } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const PASSPORT_YEAR = 2027;
  const DEFAULT_POSTER = "assets/img/afiche-default.svg";
  const inlineContainer = document.getElementById("passportContent");

  let modal = null;
  let modalContent = null;
  let modalPages = [];
  let modalPageIndex = 0;
  let modalRequestToken = 0;
  let modalLastFocus = null;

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

  const renderState = (target, { eyebrow = "Pasaporte virtual", title, message = "", action = "" }) => {
    target.innerHTML = `
      <section class="passport-state" aria-labelledby="passportStateTitle">
        <p class="passport-state__eyebrow">${escapeHTML(eyebrow)}</p>
        <h2 class="passport-state__title" id="passportStateTitle">${escapeHTML(title)}</h2>
        ${message ? `<p class="passport-state__message">${escapeHTML(message)}</p>` : ""}
        ${action}
      </section>
    `;
  };

  const renderLoading = (target) => {
    renderState(target, {
      title: "Cargando tu pasaporte...",
      message: "Estamos consultando tus asistencias y los eventos del año."
    });
    const state = target.querySelector(".passport-state");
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
    const title = escapeHTML(event.nombre || "Evento");
    const image = escapeHTML(event.imagen || DEFAULT_POSTER);
    return `
      <article class="passport-stamp ${attended ? "is-earned" : "is-missing"}" aria-label="${title}: ${attended ? "sello obtenido" : "sin sello"}">
        <div class="passport-stamp__frame">
          <img class="passport-stamp__image" src="${image}" alt="Afiche de ${title}" loading="lazy" onerror="this.onerror=null;this.src='${DEFAULT_POSTER}';">
        </div>
      </article>
    `;
  };

  const renderEmptyStampSlot = () => '<div class="passport-stamp passport-stamp--empty" aria-hidden="true"></div>';

  const buildStampPages = (events) => {
    const sections = [
      {
        label: "Actividades del semillero",
        events: events.filter((event) => event.categoria === "semillero")
      },
      {
        label: "Eventos externos",
        events: events.filter((event) => event.categoria !== "semillero")
      }
    ];
    const pages = [];
    sections.forEach((section) => {
      if (!section.events.length) return;
      chunk(section.events, 4).forEach((pageEvents) => {
        pages.push({ section, pageEvents });
      });
    });
    return pages;
  };

  const renderSummaryCounter = (category, index) => {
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
  };

  const renderPassport = (target, data) => {
    const profile = getStoredProfile();
    const year = String(data.anio || PASSPORT_YEAR);
    const name = String(data.nombre || (profile && profile.username) || "").trim() || "Participante";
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
    const stampPages = buildStampPages(events);
    const summaryCounters = categories.map(renderSummaryCounter).join("");
    const description = `El Pasaporte Cúmulo registra tu asistencia a las actividades del semillero y a los eventos externos de Cúmulo Bogotá durante ${year}. Cada afiche a color es un sello que obtuviste.`;
    const invitation = "Sigue asistiendo a nuestras actividades y eventos para completar tu pasaporte y seguir descubriendo el universo con Cúmulo.";

    const stampPagesMarkup = stampPages.length
      ? stampPages.map(({ section, pageEvents }) => {
        const slots = Array.from({ length: 4 }, (_, slotIndex) => (
          pageEvents[slotIndex] ? renderStamp(pageEvents[slotIndex]) : renderEmptyStampSlot()
        )).join("");
        return `
          <section class="passport-page passport-page--stamps" aria-label="${escapeHTML(section.label)}">
            <h2 class="passport-page__title">${escapeHTML(section.label)}</h2>
            <div class="passport-stamps" aria-label="Afiches de ${escapeHTML(section.label)}">
              ${slots}
            </div>
            <footer class="passport-page__footer">
              <span>Cúmulo Bogotá</span>
              <span>Pasaporte ${escapeHTML(year)}</span>
            </footer>
          </section>
        `;
      }).join("")
      : `
        <section class="passport-page passport-page--stamps" aria-label="Sellos">
          <h2 class="passport-page__title">Actividades y eventos</h2>
          <p class="passport-empty">Aún no hay actividades ni eventos registrados para ${escapeHTML(year)}.</p>
          <footer class="passport-page__footer">
            <span>Cúmulo Bogotá</span>
            <span>Pasaporte ${escapeHTML(year)}</span>
          </footer>
        </section>
      `;

    target.innerHTML = `
      <section class="passport-page passport-page--cover" aria-label="Portada del pasaporte">
        <h1 class="passport-cover__title">
          <span>Pasaporte</span>
          <span>Cúmulo</span>
          <span>${escapeHTML(year)}</span>
        </h1>
      </section>

      <section class="passport-page passport-page--summary" aria-label="Datos del pasaporte">
        <div class="passport-summary__profile">
          <div class="passport-profile__photo">
            <img src="assets/img/logo.webp" alt="Logo de Cúmulo" width="220" height="220">
          </div>
          <div class="passport-summary__identity">
            <p class="passport-summary__heading">Titular</p>
            <h2 class="passport-summary__name">${escapeHTML(name)}</h2>
          </div>
        </div>
        <p class="passport-summary__description">${escapeHTML(description)}</p>
        <p class="passport-summary__invitation">${escapeHTML(invitation)}</p>
        <div class="passport-summary__grid">
          ${summaryCounters}
        </div>
        <footer class="passport-page__footer">
          <span>Cúmulo Bogotá</span>
          <span>Pasaporte ${escapeHTML(year)}</span>
        </footer>
      </section>

      ${stampPagesMarkup}

      <section class="passport-page passport-page--back" aria-label="Contraportada del pasaporte">
        <div class="passport-back__logo">
          <img src="assets/img/logo.webp" alt="Logo de Cúmulo" width="260" height="260">
        </div>
      </section>
    `;
  };

  const loadPassportInto = async (target, options = {}) => {
    const isCurrent = options.isCurrent || (() => true);
    const onChange = options.onChange || (() => {});
    const profile = getStoredProfile();

    if (!profile) {
      if (!isCurrent()) return;
      renderState(target, {
        title: "Inicia sesión para ver tu pasaporte",
        message: "Tu pasaporte virtual se genera con el correo de tu perfil y tus asistencias registradas.",
        action: '<a class="passport-state__button" href="index.html">Iniciar sesión</a>'
      });
      onChange();
      return;
    }

    renderLoading(target);
    onChange();

    try {
      const passport = await fetchPassport(profile.email, PASSPORT_YEAR);
      if (!isCurrent()) return;
      renderPassport(target, passport);
      onChange();
    } catch (error) {
      if (!isCurrent()) return;
      renderState(target, {
        title: "No se pudo cargar tu pasaporte",
        message: error && error.message ? error.message : "Inténtalo de nuevo más tarde.",
        action: '<button class="passport-state__button" type="button" data-passport-retry>Reintentar</button>'
      });
      onChange();
      const retryButton = target.querySelector("[data-passport-retry]");
      if (retryButton) retryButton.addEventListener("click", () => loadPassportInto(target, options));
    }
  };

  const showModalPage = (index) => {
    if (!modalPages.length) return;
    const clamped = Math.max(0, Math.min(index, modalPages.length - 1));
    modalPageIndex = clamped;
    modalPages.forEach((page, pageIndex) => {
      page.hidden = pageIndex !== modalPageIndex;
    });
  };

  const refreshModalPages = () => {
    if (!modalContent) return;
    modalPages = Array.from(modalContent.querySelectorAll(".passport-page"));
    if (modalPageIndex >= modalPages.length) {
      modalPageIndex = Math.max(0, modalPages.length - 1);
    }
    showModalPage(modalPageIndex);
  };

  const goToModalPage = (index) => {
    if (!modalPages.length) return;
    showModalPage(index);
  };

  const ensureModal = () => {
    if (modal) return modal;
    modal = document.createElement("dialog");
    modal.className = "passport-modal";
    modal.tabIndex = -1;
    modal.setAttribute("aria-label", `Pasaporte Cúmulo ${PASSPORT_YEAR}`);
    modal.innerHTML = '<div class="passport-content passport-content--modal" data-passport-content aria-live="polite"></div>';
    document.body.appendChild(modal);
    modalContent = modal.querySelector("[data-passport-content]");

    modal.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target === modal) {
        closeModal();
        return;
      }
      const page = target.closest(".passport-page");
      if (!page) return;
      const rect = page.getBoundingClientRect();
      const isRightSide = event.clientX - rect.left >= rect.width / 2;
      goToModalPage(modalPageIndex + (isRightSide ? 1 : -1));
    });

    modal.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToModalPage(modalPageIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToModalPage(modalPageIndex - 1);
      }
    });

    modal.addEventListener("close", () => {
      document.body.classList.remove("passport-modal-open");
      modalRequestToken++;
      if (modalLastFocus && modalLastFocus.isConnected) {
        modalLastFocus.focus({ preventScroll: true });
      }
      modalLastFocus = null;
    });

    return modal;
  };

  const openModal = () => {
    const dialog = ensureModal();
    modalLastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modalPageIndex = 0;
    modalPages = [];
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("passport-modal-open");
    dialog.focus({ preventScroll: true });
    const token = ++modalRequestToken;
    loadPassportInto(modalContent, {
      isCurrent: () => dialog.open && token === modalRequestToken,
      onChange: refreshModalPages
    });
  };

  const closeModal = () => {
    if (modal && modal.open) modal.close();
  };

  if (inlineContainer) {
    loadPassportInto(inlineContainer);
  }

  window.CumuloPassport = { open: openModal, close: closeModal };
})();
