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
  let modalSpread = false;
  let modalTurning = false;
  let modalTurnTimer = 0;
  let lastDragEndAt = 0;
  let cachedPassport = null;
  let cachedPassportEmail = "";
  let passportPrefetch = null;
  let passportPrefetchEmail = "";
  const passportMenuItem = document.getElementById("profilePassportLink");
  const passportMenuSpinner = document.createElement("span");
  passportMenuSpinner.className = "profile-menu__item-spinner";
  passportMenuSpinner.hidden = true;
  passportMenuSpinner.setAttribute("aria-hidden", "true");
  if (passportMenuItem) passportMenuItem.appendChild(passportMenuSpinner);
  const setPassportSpinner = (visible) => {
    passportMenuSpinner.hidden = !visible;
    if (passportMenuItem) passportMenuItem.setAttribute("aria-busy", String(Boolean(visible)));
  };
  const prefetchPassport = (email = "") => {
    const profile = getStoredProfile();
    const targetEmail = String(email || (profile && profile.email) || "").trim().toLowerCase();
    if (!targetEmail) {
      setPassportSpinner(false);
      return Promise.resolve(null);
    }
    if (cachedPassport && cachedPassportEmail === targetEmail) {
      setPassportSpinner(false);
      return Promise.resolve(cachedPassport);
    }
    if (passportPrefetch && passportPrefetchEmail === targetEmail) return passportPrefetch;
    cachedPassport = null;
    cachedPassportEmail = "";
    passportPrefetchEmail = targetEmail;
    setPassportSpinner(true);
    passportPrefetch = Promise.resolve(window.Cumulo.fetchPassport(targetEmail, PASSPORT_YEAR))
      .then((passport) => {
        if (passportPrefetchEmail === targetEmail) {
          cachedPassport = passport;
          cachedPassportEmail = targetEmail;
        }
        return passport;
      })
      .catch((error) => {
        cachedPassport = null;
        cachedPassportEmail = "";
        throw error;
      })
      .finally(() => {
        if (passportPrefetchEmail === targetEmail) {
          passportPrefetch = null;
          passportPrefetchEmail = "";
        }
        setPassportSpinner(false);
      });
    passportPrefetch.catch(() => {});
    return passportPrefetch;
  };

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
    const categoryList = Array.isArray(categories) ? categories : [];
    categoryList.forEach((category) => {
      if (category && category.id) categoryMap[category.id] = category;
    });
    const isAdminViewer = Boolean(
      window.Cumulo &&
      typeof window.Cumulo.isCurrentUserAdmin === "function" &&
      window.Cumulo.isCurrentUserAdmin()
    );
    const includeExternal = categoryList.some((category) => category && category.id === "externos") || isAdminViewer;
    const sections = [
      {
        id: "semillero",
        label: "Actividades del semillero",
        events: events.filter((event) => event.categoria === "semillero")
      }
    ];
    if (includeExternal) {
      sections.push({
        id: "externos",
        label: "Eventos externos",
        events: events.filter((event) => event.categoria !== "semillero")
      });
    }
    const pages = [];
    sections.forEach((section) => {
      const counter = categoryMap[section.id] || {
        sellos: section.events.filter((event) => event.asistio).length,
        total: section.events.length
      };
      const chunks = section.events.length ? chunk(section.events, 4) : [];
      while (chunks.length < 2) chunks.push([]);
      chunks.forEach((pageEvents, chunkIndex) => {
        pages.push({
          section: { ...section, counter },
          firstInSection: chunkIndex === 0,
          pageEvents
        });
      });
    });
    return pages;
  };

  const passportFooter = (year) => `
    <footer class="passport-page__footer">
      <span>Cúmulo Bogotá</span>
      <span class="passport-page__number" data-passport-page-number></span>
      <span>Pasaporte ${escapeHTML(year)}</span>
    </footer>
  `;

  const renderAbilityPages = (abilities, year, counterMarkup = "") => (
    [0, 1].map((pageIndex) => `
      <section class="passport-page passport-page--abilities" aria-label="Habilidades">
        <div class="passport-page__heading">
          <h2 class="passport-page__title">Habilidades</h2>
        </div>
        ${counterMarkup}
        <div class="passport-empty passport-abilities-placeholder">
          <span class="passport-abilities-placeholder__text">Muy pronto podrás agregar aquí tus sellos del manejo de telescopios y equipos astronómicos.</span>
        </div>
        ${passportFooter(year)}
      </section>
    `).join("")
  );

  const renderPassport = (target, data) => {
    const profile = getStoredProfile();
    const year = String(data.anio || PASSPORT_YEAR);
    const name = String(data.nombre || (profile && profile.username) || "").trim() || "Participante";
    const email = String(data.correo || (profile && profile.email) || "").trim();
    const events = Array.isArray(data.eventos) ? data.eventos : [];
    const isAdminViewer = Boolean(
      window.Cumulo &&
      typeof window.Cumulo.isCurrentUserAdmin === "function" &&
      window.Cumulo.isCurrentUserAdmin()
    );
    const fallbackCategories = [
      {
        id: "semillero",
        nombre: "Actividades del semillero",
        sellos: events.filter((event) => event.categoria === "semillero" && event.asistio).length,
        total: events.filter((event) => event.categoria === "semillero").length
      }
    ];
    if (isAdminViewer) {
      fallbackCategories.push({
        id: "externos",
        nombre: "Eventos externos",
        sellos: events.filter((event) => event.categoria === "externos" && event.asistio).length,
        total: events.filter((event) => event.categoria === "externos").length
      });
    }
    const categories = Array.isArray(data.categorias) && data.categorias.length
      ? data.categorias
      : fallbackCategories;
    const abilities = Array.isArray(data.habilidades)
      ? data.habilidades.map((ability) => String(ability || "").trim()).filter(Boolean)
      : [];
    const stampPages = buildStampPages(events, categories);
    const description = `El Pasaporte Cúmulo registra tu asistencia a las actividades del semillero y a los eventos externos de Cúmulo Bogotá durante ${year}. Cada afiche a color es un sello que obtuviste.`;
    const extraInfo = "Aquí guardas un recuerdo de tu participación, tus aprendizajes y los momentos que has compartido con la comunidad de Cúmulo.";
    const astronomyFact = "¿Sabías que...? La luz del Sol tarda aproximadamente 8 minutos y 20 segundos en llegar a la Tierra.";
    const invitation = "Sigue asistiendo a nuestras actividades y eventos para completar tu pasaporte y seguir descubriendo el universo con Cúmulo.";
    const renderCounter = (category) => {
      if (!category) return "";
      const stamps = Math.max(0, Number(category.sellos) || 0);
      const total = Math.max(0, Number(category.total) || 0);
      const totalLabel = total > 0 ? String(total) : "∞";
      return `<p class="passport-page__counter">Sellos obtenidos: <strong>${escapeHTML(stamps)} / ${escapeHTML(totalLabel)}</strong></p>`;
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
            ${renderCounter(section.counter)}
            <div class="passport-stamps" aria-label="Afiches de ${escapeHTML(section.label)}">
              ${slots}
            </div>
            ${passportFooter(year)}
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
          ${passportFooter(year)}
        </section>
      `;

    target.removeAttribute("aria-busy");
    target.innerHTML = `
      <div class="passport-view-controls" role="group" aria-label="Controles del pasaporte">
        <button class="passport-view-button is-active" type="button" data-passport-view-mode="single" aria-label="Ver página individual" title="Página individual" aria-pressed="true">
          <span class="passport-view-button__icon" aria-hidden="true"></span>
        </button>
        <button class="passport-view-button" type="button" data-passport-view-mode="spread" aria-label="Ver a doble página" title="Doble página" aria-pressed="false">
          <span class="passport-view-button__icon" aria-hidden="true"></span>
        </button>
        <button class="passport-modal__close" type="button" data-passport-close aria-label="Cerrar pasaporte" title="Cerrar">×</button>
      </div>
      <div class="passport-book" data-passport-book>
        <div class="passport-book__track" data-passport-track>
          ${renderCoverPage(year)}

          <section class="passport-page passport-page--blank-logo" data-passport-spread-only aria-label="Página en blanco">
            <img class="passport-blank-logo" src="assets/img/logo.webp" alt="" aria-hidden="true" draggable="false">
          </section>

          <section class="passport-page passport-page--summary" aria-label="Datos del pasaporte">
            <div class="passport-summary__profile">
              <div class="passport-profile__photo">
                <img src="assets/img/logo.webp" alt="Logo de Cúmulo" width="220" height="220">
              </div>
              <div class="passport-summary__identity">
                <p class="passport-summary__heading">Titular</p>
                <h2 class="passport-summary__name">${escapeHTML(name)}</h2>
                ${email ? `<p class="passport-summary__email">${escapeHTML(email)}</p>` : ""}
              </div>
            </div>
            <p class="passport-summary__description">${escapeHTML(description)}</p>
            <p class="passport-summary__extra">${escapeHTML(extraInfo)}</p>
            <p class="passport-summary__invitation">${escapeHTML(invitation)}</p>
            <p class="passport-summary__fact">${escapeHTML(astronomyFact)}</p>
            ${passportFooter(year)}
          </section>

          ${stampPagesMarkup}
          ${renderAbilityPages(abilities, year, renderCounter({ sellos: 0, total: 0 }))}
          ${((4 + stampPages.length) % 2 === 1) ? `
            <section class="passport-page passport-page--blank" data-passport-filler aria-label="Página en blanco">
              ${passportFooter(year)}
            </section>
          ` : ""}

          <section class="passport-page passport-page--back" aria-label="Contraportada del pasaporte">
            <img class="passport-back__image" src="${BACK_COVER_IMAGE}" alt="Contraportada del Pasaporte Cúmulo ${escapeHTML(year)}" width="880" height="1250" loading="lazy" decoding="async" draggable="false">
          </section>
        </div>
      </div>
    `;
    target.querySelectorAll(".passport-page:not(.passport-page--cover):not(.passport-page--back)").forEach((page) => {
      if (page.querySelector(":scope > .passport-page__content")) return;
      const content = document.createElement("div");
      content.className = "passport-page__content";
      while (page.firstChild) content.appendChild(page.firstChild);
      page.appendChild(content);
    });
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

    if (cachedPassport && cachedPassportEmail === profile.email) {
      renderPassport(target, cachedPassport);
      onChange();
      return;
    }

    renderCoverPreview(target, PASSPORT_YEAR);
    onChange();

    try {
      const passport = await prefetchPassport(profile.email);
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

  const collectModalPages = () => {
    if (!modalContent) return [];
    const pages = Array.from(modalContent.querySelectorAll(".passport-page"));
    return modalSpread
      ? pages
      : pages.filter((page) => !page.hasAttribute("data-passport-filler") && !page.hasAttribute("data-passport-spread-only"));
  };

  const updatePageScales = () => {
    if (!modalContent) return;
    const isMobile = typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 760px)").matches;
    const designWidth = (!modalSpread && isMobile) ? 470 : 580;
    modalContent.querySelectorAll(".passport-page").forEach((page) => {
      const content = page.querySelector(":scope > .passport-page__content");
      if (!content) return;
      const width = page.clientWidth;
      const height = page.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(1, width / designWidth);
      if (scale <= 0) return;
      content.style.width = `${width / scale}px`;
      content.style.height = `${height / scale}px`;
      content.style.transform = `scale(${scale})`;
    });
  };

  const clearTurnPage = () => {
    if (modalTurnTimer) {
      window.clearTimeout(modalTurnTimer);
      modalTurnTimer = 0;
    }
    modalTurning = false;
    if (modalContent) {
      modalContent.querySelectorAll(".passport-turn-page").forEach((page) => page.remove());
    }
  };

  const getSpreadStarts = () => {
    if (!modalPages.length) return [0];
    const lastIndex = modalPages.length - 1;
    if (lastIndex <= 0) return [0];
    const starts = [0];
    for (let index = 1; index < lastIndex; index += 2) starts.push(index);
    starts.push(lastIndex);
    return Array.from(new Set(starts)).sort((a, b) => a - b);
  };

  const isSpreadPageSingle = (start) => {
    if (!modalSpread || !modalPages.length) return false;
    const lastIndex = modalPages.length - 1;
    return start === 0 || start === lastIndex || start + 1 >= lastIndex;
  };

  const getTrackOffsetPercent = (start) => {
    if (!modalSpread) return start * 100;
    const lastIndex = modalPages.length - 1;
    if (start === 0) return -50;
    if (start === lastIndex) return lastIndex * 50;
    const base = start * 50;
    return isSpreadPageSingle(start) ? base - 25 : base;
  };

  const getLastModalStart = () => {
    if (!modalPages.length) return 0;
    if (!modalSpread) return modalPages.length - 1;
    const starts = getSpreadStarts();
    return starts[starts.length - 1];
  };

  const showModalPage = (index) => {
    if (!modalPages.length) return;
    const lastIndex = modalPages.length - 1;
    let normalized = index;
    if (modalSpread) {
      const starts = getSpreadStarts();
      normalized = starts.includes(index)
        ? index
        : (starts.find((start) => start >= index) ?? starts[starts.length - 1]);
    } else {
      normalized = Math.max(0, Math.min(index, lastIndex));
    }
    modalPageIndex = normalized;
    if (modalTrack) {
      modalTrack.style.transition = modalSpread ? "none" : "transform 360ms cubic-bezier(0.22, 0.61, 0.36, 1)";
      const offset = getTrackOffsetPercent(modalPageIndex);
      const translate = -offset;
      modalTrack.style.transform = `translateX(${translate}%)`;
    }
    const pairedNext = modalSpread && !isSpreadPageSingle(modalPageIndex) && modalPageIndex + 1 <= lastIndex;
    modalPages.forEach((page, pageIndex) => {
      const active = modalSpread
        ? pageIndex === modalPageIndex || (pairedNext && pageIndex === modalPageIndex + 1)
        : pageIndex === modalPageIndex;
      page.classList.toggle("is-active", active);
      page.setAttribute("aria-hidden", String(!active));
    });
    updatePageScales();
  };

  const syncViewModeButtons = () => {
    if (!modalContent) return;
    modalContent.querySelectorAll("[data-passport-view-mode]").forEach((button) => {
      const spread = button.dataset.passportViewMode === "spread";
      const active = spread ? modalSpread : !modalSpread;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  const updatePageNumbers = () => {
    const pages = modalPages.length ? modalPages : collectModalPages();
    pages.forEach((page, index) => {
      const number = page.querySelector("[data-passport-page-number]");
      if (number) number.textContent = `${index + 1}/${pages.length}`;
    });
  };

  const setSpreadMode = (enabled) => {
    clearTurnPage();
    modalSpread = Boolean(enabled);
    if (modal) modal.classList.toggle("is-spread", modalSpread);
    modalPages = collectModalPages();
    syncViewModeButtons();
    if (modalSpread) {
      const starts = getSpreadStarts();
      const fit = starts.find((start) => start >= modalPageIndex) ?? starts[starts.length - 1];
      showModalPage(fit);
    } else {
      showModalPage(modalPageIndex);
    }
    updatePageNumbers();
    updatePageScales();
  };

  const refreshModalPages = () => {
    if (!modalContent) return;
    modalTrack = modalContent.querySelector("[data-passport-track]");
    modalPages = collectModalPages();
    if (modalPageIndex >= modalPages.length) {
      modalPageIndex = Math.max(0, modalPages.length - 1);
    }
    if (!modalPages.length) {
      if (modalTrack) modalTrack.style.transform = "";
      return;
    }
    showModalPage(modalPageIndex);
    syncViewModeButtons();
    updatePageNumbers();
    updatePageScales();
  };

  const goToModalPage = (index) => {
    if (!modalPages.length) return;
    showModalPage(index);
  };

  const turnSpreadPage = (direction, targetStart) => {
    if (modalTurning) return;
    const book = modalContent ? modalContent.querySelector("[data-passport-book]") : null;
    const sourceIndex = direction > 0
      ? (isSpreadPageSingle(modalPageIndex) ? modalPageIndex : Math.min(modalPageIndex + 1, modalPages.length - 1))
      : modalPageIndex;
    const sourcePage = modalPages[sourceIndex];
    if (!book || !sourcePage) {
      showModalPage(targetStart);
      return;
    }
    const bookRect = book.getBoundingClientRect();
    const pageRect = sourcePage.getBoundingClientRect();
    const clone = sourcePage.cloneNode(true);
    clone.classList.remove("is-active");
    clone.classList.add("passport-turn-page");
    clone.setAttribute("aria-hidden", "true");
    clone.style.left = `${pageRect.left - bookRect.left}px`;
    clone.style.top = `${pageRect.top - bookRect.top}px`;
    clone.style.width = `${pageRect.width}px`;
    clone.style.height = `${pageRect.height}px`;
    clone.style.transformOrigin = direction > 0 ? "left center" : "right center";
    book.appendChild(clone);
    modalTurning = true;
    showModalPage(targetStart);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        clone.classList.add(direction > 0 ? "is-turning-next" : "is-turning-prev");
      });
    });
    modalTurnTimer = window.setTimeout(() => {
      clearTurnPage();
    }, 620);
  };

  const stepModalPage = (direction) => {
    if (!modalPages.length) return;
    if (!modalSpread) {
      goToModalPage(modalPageIndex + direction);
      return;
    }
    if (modalTurning) return;
    const starts = getSpreadStarts();
    const currentPos = Math.max(0, starts.indexOf(modalPageIndex));
    const nextPos = Math.max(0, Math.min(starts.length - 1, currentPos + direction));
    const targetStart = starts[nextPos];
    if (targetStart === modalPageIndex) return;
    turnSpreadPage(direction, targetStart);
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
    if (Math.abs(deltaX) > 45 || (velocity > 0.4 && Math.abs(deltaX) > 18)) {
      stepModalPage(deltaX < 0 ? 1 : -1);
      return;
    }
    showModalPage(modalPageIndex);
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
      }
      event.preventDefault();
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
      if (target.closest("[data-passport-close]")) {
        closeModal();
        return;
      }
      if (target === modal) {
        closeModal();
        return;
      }
      const viewButton = target.closest("[data-passport-view-mode]");
      if (viewButton) {
        const nextSpread = viewButton.dataset.passportViewMode === "spread";
        if (nextSpread !== modalSpread) setSpreadMode(nextSpread);
        return;
      }
      if (Date.now() - lastDragEndAt < 320) return;
      const page = target.closest(".passport-page");
      if (!page) return;
      const rect = page.getBoundingClientRect();
      const isRightSide = event.clientX - rect.left >= rect.width / 2;
      stepModalPage(isRightSide ? 1 : -1);
    });

    modal.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepModalPage(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepModalPage(-1);
      }
    });

    modal.addEventListener("close", () => {
      document.body.classList.remove("passport-modal-open");
      modalDrag = null;
      modalRequestToken++;
      clearTurnPage();
      modalSpread = false;
      modal.classList.remove("is-spread");
      if (modalLastFocus && modalLastFocus.isConnected) {
        modalLastFocus.focus({ preventScroll: true });
      }
      modalLastFocus = null;
    });

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => updatePageScales());
      observer.observe(modal);
    }
    window.addEventListener("resize", updatePageScales);

    return modal;
  };

  const openModal = () => {
    const dialog = ensureModal();
    modalLastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modalPageIndex = 0;
    modalPages = [];
    const isMobileViewport = typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 760px)").matches;
    modalSpread = !isMobileViewport;
    clearTurnPage();
    dialog.classList.toggle("is-spread", modalSpread);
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

  window.addEventListener("cumulo:profile-change", (event) => {
    const profile = event && event.detail;
    if (!profile || !profile.email) {
      cachedPassport = null;
      cachedPassportEmail = "";
      passportPrefetch = null;
      passportPrefetchEmail = "";
      setPassportSpinner(false);
      return;
    }
    prefetchPassport(profile.email);
  });

  const initialProfile = getStoredProfile();
  if (initialProfile) prefetchPassport(initialProfile.email);
})();
