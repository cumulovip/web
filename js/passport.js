(() => {
  "use strict";

  const { escapeHTML, normalizeImageSrc, fetchPassport } = window.Cumulo;
  const STORAGE_KEY = "cumulo-profile-session";
  const PASSPORT_YEAR = 2027;
  const DEFAULT_POSTER = "assets/img/afiche-default.svg";
  const COVER_IMAGE = "assets/img/pasaporte.webp";
  const BACK_COVER_IMAGE = "assets/img/contraportada.webp";

  let modal = null;
  let modalContent = null;
  let modalTrack = null;
  let modalPages = [];
  let modalPageIndex = 0;
  let modalRequestToken = 0;
  let modalLastFocus = null;
  let modalDrag = null;
  let lastDragEndAt = 0;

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
    target.removeAttribute("aria-busy");
    target.innerHTML = `
      <section class="passport-state" aria-labelledby="passportStateTitle">
        <p class="passport-state__eyebrow">${escapeHTML(eyebrow)}</p>
        <h2 class="passport-state__title" id="passportStateTitle">${escapeHTML(title)}</h2>
        ${message ? `<p class="passport-state__message">${escapeHTML(message)}</p>` : ""}
        ${action}
      </section>
    `;
  };

  const renderCoverPage = (year) => `
    <section class="passport-page passport-page--cover" aria-label="Portada del pasaporte">
      <img class="passport-cover__image" src="${COVER_IMAGE}" alt="Portada del Pasaporte Cúmulo ${escapeHTML(year)}" width="880" height="1250" loading="eager" fetchpriority="high" decoding="async" draggable="false">
    </section>
  `;

  const renderCoverPreview = (target, year) => {
    target.innerHTML = `
      <div class="passport-book" data-passport-book>
        <div class="passport-book__track" data-passport-track>
          ${renderCoverPage(year)}
        </div>
      </div>
    `;
    target.setAttribute("aria-busy", "true");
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
    const image = escapeHTML(normalizeImageSrc(event.imagen) || DEFAULT_POSTER);
    return `
      <article class="passport-stamp ${attended ? "is-earned" : "is-missing"}" aria-label="${title}: ${attended ? "sello obtenido" : "sin sello"}">
        <div class="passport-stamp__frame">
          <img class="passport-stamp__image" src="${image}" alt="Afiche de ${title}" loading="lazy" onerror="this.onerror=null;this.src='${DEFAULT_POSTER}';">
        </div>
      </article>
    `;
  };

  const renderEmptyStampSlot = () => '<div class="passport-stamp passport-stamp--empty" aria-hidden="true"></div>';

  const buildStampPages = (events, categories) => {
    const categoryMap = {};
    (Array.isArray(categories) ? categories : []).forEach((category) => {
      if (category && category.id) categoryMap[category.id] = category;
    });
    const sections = [
      {
        id: "semillero",
        label: "Actividades del semillero",
        events: events.filter((event) => event.categoria === "semillero")
      },
      {
        id: "externos",
        label: "Eventos externos",
        events: events.filter((event) => event.categoria !== "semillero")
      }
    ];
    const pages = [];
    sections.forEach((section) => {
      if (!section.events.length) return;
      const counter = categoryMap[section.id] || {
        sellos: section.events.filter((event) => event.asistio).length,
        total: section.events.length
      };
      chunk(section.events, 4).forEach((pageEvents, chunkIndex) => {
        pages.push({
          section: { ...section, counter },
          firstInSection: chunkIndex === 0,
          pageEvents
        });
      });
    });
    return pages;
  };

  const renderAbilityPages = (abilities, year) => {
    const pages = abilities.length ? chunk(abilities, 8) : [[]];
    return pages.map((pageAbilities) => {
      const items = pageAbilities.map((ability) => `
        <li class="passport-ability">
          <span class="passport-ability__badge" aria-hidden="true">★</span>
          <span>${escapeHTML(ability)}</span>
        </li>
      `).join("");
      return `
        <section class="passport-page passport-page--abilities" aria-label="Habilidades">
          <div class="passport-page__heading">
            <h2 class="passport-page__title">Habilidades</h2>
          </div>
          ${items ? `<ul class="passport-abilities">${items}</ul>` : '<p class="passport-empty">Aún no tienes habilidades registradas.</p>'}
          <footer class="passport-page__footer">
            <span>Cúmulo Bogotá</span>
            <span>Pasaporte ${escapeHTML(year)}</span>
          </footer>
        </section>
      `;
    }).join("");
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
    const abilities = Array.isArray(data.habilidades)
      ? data.habilidades.map((ability) => String(ability || "").trim()).filter(Boolean)
      : [];
    const stampPages = buildStampPages(events, categories);
    const description = `El Pasaporte Cúmulo registra tu asistencia a las actividades del semillero y a los eventos externos de Cúmulo Bogotá durante ${year}. Cada afiche a color es un sello que obtuviste.`;
    const invitation = "Sigue asistiendo a nuestras actividades y eventos para completar tu pasaporte y seguir descubriendo el universo con Cúmulo.";
    const renderCounter = (category) => {
      if (!category) return "";
      const stamps = Math.max(0, Number(category.sellos) || 0);
      const total = Math.max(0, Number(category.total) || 0);
      return `<p class="passport-page__counter">Sellos obtenidos: <strong>${escapeHTML(stamps)} / ${escapeHTML(total)}</strong></p>`;
    };

    const stampPagesMarkup = stampPages.length
      ? stampPages.map(({ section, firstInSection, pageEvents }) => {
        const slots = Array.from({ length: 4 }, (_, slotIndex) => (
          pageEvents[slotIndex] ? renderStamp(pageEvents[slotIndex]) : renderEmptyStampSlot()
        )).join("");
        return `
          <section class="passport-page passport-page--stamps" aria-label="${escapeHTML(section.label)}">
            <div class="passport-page__heading">
              <h2 class="passport-page__title">${escapeHTML(section.label)}</h2>
            </div>
            ${firstInSection ? renderCounter(section.counter) : ""}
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
        <section class="passport-page passport-page--stamps" aria-label="Actividades del semillero">
          <div class="passport-page__heading">
            <h2 class="passport-page__title">Actividades del semillero</h2>
          </div>
          ${renderCounter(categories.find((category) => category.id === "semillero"))}
          <p class="passport-empty">Aún no hay actividades ni eventos registrados para ${escapeHTML(year)}.</p>
          <footer class="passport-page__footer">
            <span>Cúmulo Bogotá</span>
            <span>Pasaporte ${escapeHTML(year)}</span>
          </footer>
        </section>
      `;

    target.removeAttribute("aria-busy");
    target.innerHTML = `
      <div class="passport-book" data-passport-book>
        <div class="passport-book__track" data-passport-track>
          ${renderCoverPage(year)}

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
            <footer class="passport-page__footer">
              <span>Cúmulo Bogotá</span>
              <span>Pasaporte ${escapeHTML(year)}</span>
            </footer>
          </section>

          ${stampPagesMarkup}
          ${renderAbilityPages(abilities, year)}

          <section class="passport-page passport-page--back" aria-label="Contraportada del pasaporte">
            <img class="passport-back__image" src="${BACK_COVER_IMAGE}" alt="Contraportada del Pasaporte Cúmulo ${escapeHTML(year)}" width="880" height="1250" loading="lazy" decoding="async" draggable="false">
          </section>
        </div>
      </div>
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

    renderCoverPreview(target, PASSPORT_YEAR);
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
    if (modalTrack) {
      modalTrack.style.transition = "transform 360ms cubic-bezier(0.22, 0.61, 0.36, 1)";
      modalTrack.style.transform = `translateX(-${modalPageIndex * 100}%)`;
    }
    modalPages.forEach((page, pageIndex) => {
      const active = pageIndex === modalPageIndex;
      page.classList.toggle("is-active", active);
      page.setAttribute("aria-hidden", String(!active));
    });
  };

  const refreshModalPages = () => {
    if (!modalContent) return;
    modalTrack = modalContent.querySelector("[data-passport-track]");
    modalPages = Array.from(modalContent.querySelectorAll(".passport-page"));
    if (modalPageIndex >= modalPages.length) {
      modalPageIndex = Math.max(0, modalPages.length - 1);
    }
    if (!modalPages.length) {
      if (modalTrack) modalTrack.style.transform = "";
      return;
    }
    showModalPage(modalPageIndex);
  };

  const goToModalPage = (index) => {
    if (!modalPages.length) return;
    showModalPage(index);
  };

  const finishModalDrag = (event, canceled) => {
    if (!modalDrag || event.pointerId !== modalDrag.pointerId) return;
    const drag = modalDrag;
    modalDrag = null;
    if (modalTrack) modalTrack.classList.remove("is-dragging");
    const book = modalContent ? modalContent.querySelector("[data-passport-book]") : null;
    if (book) book.classList.remove("is-dragging");
    if (!drag.moved) return;
    if (canceled) {
      showModalPage(modalPageIndex);
      return;
    }
    lastDragEndAt = Date.now();
    const deltaX = event.clientX - drag.startX;
    const elapsed = Math.max(1, Date.now() - drag.startedAt);
    const velocity = Math.abs(deltaX) / elapsed;
    let nextIndex = modalPageIndex;
    if (Math.abs(deltaX) > 45 || (velocity > 0.4 && Math.abs(deltaX) > 18)) {
      nextIndex += deltaX < 0 ? 1 : -1;
    }
    showModalPage(nextIndex);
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

    modal.addEventListener("pointerdown", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !modalTrack || !target.closest("[data-passport-book]")) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      modalDrag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startedAt: Date.now(),
        moved: false
      };
    });

    modal.addEventListener("pointermove", (event) => {
      if (!modalDrag || event.pointerId !== modalDrag.pointerId || !modalTrack) return;
      const deltaX = event.clientX - modalDrag.startX;
      const deltaY = event.clientY - modalDrag.startY;
      if (!modalDrag.moved) {
        if (Math.abs(deltaX) < 8 && Math.abs(deltaY) < 8) return;
        if (Math.abs(deltaY) > Math.abs(deltaX)) {
          modalDrag = null;
          return;
        }
        modalDrag.moved = true;
        const book = modalContent ? modalContent.querySelector("[data-passport-book]") : null;
        if (book) book.classList.add("is-dragging");
        modalTrack.classList.add("is-dragging");
      }
      event.preventDefault();
      let offset = deltaX;
      if ((modalPageIndex === 0 && deltaX > 0) || (modalPageIndex === modalPages.length - 1 && deltaX < 0)) {
        offset = deltaX * 0.35;
      }
      modalTrack.style.transition = "none";
      modalTrack.style.transform = `translateX(calc(${-modalPageIndex * 100}% + ${offset}px))`;
    });

    modal.addEventListener("pointerup", (event) => finishModalDrag(event, false));
    modal.addEventListener("pointercancel", (event) => finishModalDrag(event, true));
    modal.addEventListener("dragstart", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest("[data-passport-book]")) event.preventDefault();
    });

    modal.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target === modal) {
        closeModal();
        return;
      }
      if (Date.now() - lastDragEndAt < 320) return;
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
      modalDrag = null;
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

  window.CumuloPassport = { open: openModal, close: closeModal };
})();
