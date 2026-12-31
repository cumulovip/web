(() => {
  "use strict";

  const {
    CONFIG,
    fetchSheet,
    fetchEvents,
    escapeHTML,
    normalizeImageSrc,
    renderState,
    renderSkeletons,
    observeReveals
  } = window.Cumulo;

  const isDriveImage = (value) => (
    !value || /^(?:https?:\/\/|\/|assets\/)/i.test(String(value).trim())
  );

  const isActivitiesData = (data) => Boolean(
    data && Array.isArray(data.actividades) &&
    data.actividades.every((item) => (
      item && item.titulo && item.descripcion &&
      typeof item.imagen === "string" && isDriveImage(item.imagen)
    ))
  );

  const getEventTitle = (event) => event.nombre || "";
  const getEventYear = (event) => {
    const match = String(event.fechaTexto || "").match(/\b(19|20)\d{2}\b/);
    return match ? match[0] : "";
  };
  const normalizeSearchText = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  const getSearchTokens = (value) => normalizeSearchText(value).split(/\s+/).filter(Boolean);
  const matchesSearchTokens = (values, tokens) => {
    if (!tokens.length) return true;
    const haystack = normalizeSearchText(values.join(" "));
    return tokens.every((token) => haystack.includes(token));
  };

  const EVENT_MONTHS = {
    enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
    julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11
  };
  const EVENT_MONTH_NAMES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const EVENT_MONTH_NAMES_SHORT = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sept.", "oct.", "nov.", "dic."];
  const EVENT_WEEKDAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  const createValidDate = (year, month, day) => {
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
      ? date
      : null;
  };

  const parseEventDate = (value) => {
    const text = String(value || "").trim();
    if (!text) return null;
    const ymd = /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s].*)?$/.exec(text);
    if (ymd) {
      const date = createValidDate(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]));
      if (date) return date;
    }
    const dmy = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(text);
    if (dmy) {
      let day = Number(dmy[1]);
      let month = Number(dmy[2]);
      const year = Number(dmy[3]);
      if (month > 12 && day <= 12) {
        const swap = day;
        day = month;
        month = swap;
      }
      const date = createValidDate(year, month, day);
      if (date) return date;
    }
    const spanishDate = /^(?:[a-záéíóúü]+,?\s+)?(\d{1,2})\s+de\s+([a-záéíóúü]+\.?)\s+de\s+(\d{4})$/i.exec(text);
    if (spanishDate) {
      const month = EVENT_MONTHS[spanishDate[2].toLowerCase().replace(/\.$/, "")];
      if (month !== undefined) {
        const date = createValidDate(Number(spanishDate[3]), month + 1, Number(spanishDate[1]));
        if (date) return date;
      }
    }
    return null;
  };

  const formatEventDate = (value) => {
    const text = String(value || "").trim();
    if (!text) return "";
    const date = parseEventDate(text);
    if (!date) return text;
    return `${date.getDate()} de ${EVENT_MONTH_NAMES[date.getMonth()]} de ${date.getFullYear()}`;
  };

  const formatSemilleroDate = (value) => {
    const text = String(value || "").trim();
    if (!text) return "";
    const date = parseEventDate(text);
    if (!date) return formatEventDate(text);
    return `${EVENT_WEEKDAY_NAMES[date.getDay()]} ${date.getDate()} de ${EVENT_MONTH_NAMES_SHORT[date.getMonth()]} de ${date.getFullYear()}`;
  };

  const getEventTimestamp = (event) => {
    const text = String(event.fechaTexto || "").trim();
    const spanishDate = /^(\d{1,2})\s+de\s+([a-záéíóúü]+)\s+de\s+(\d{4})$/i.exec(text);
    if (spanishDate) {
      const month = EVENT_MONTHS[spanishDate[2].toLowerCase()];
      if (month !== undefined) {
        return Date.UTC(Number(spanishDate[3]), month, Number(spanishDate[1]));
      }
    }
    const isoDate = /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/.exec(text);
    if (isoDate) {
      return Date.UTC(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]));
    }
    const slashDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text);
    if (slashDate) {
      return Date.UTC(Number(slashDate[3]), Number(slashDate[2]) - 1, Number(slashDate[1]));
    }
    const parsed = Date.parse(text);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const compareEventsByDate = (a, b, newestFirst) => {
    const aTime = getEventTimestamp(a);
    const bTime = getEventTimestamp(b);
    if (aTime === null && bTime === null) return getEventTitle(a).localeCompare(getEventTitle(b), "es");
    if (aTime === null) return 1;
    if (bTime === null) return -1;
    const difference = newestFirst ? bTime - aTime : aTime - bTime;
    return difference || getEventTitle(a).localeCompare(getEventTitle(b), "es");
  };
  const compareEventsNewestFirst = (a, b) => compareEventsByDate(a, b, true);
  const sortEvents = (list, sort) => {
    const sorted = list.slice();
    if (sort === "date-asc") return sorted.sort((a, b) => compareEventsByDate(a, b, false));
    if (sort === "name-asc") {
      return sorted.sort((a, b) => (
        getEventTitle(a).localeCompare(getEventTitle(b), "es", { sensitivity: "base" }) ||
        compareEventsByDate(a, b, true)
      ));
    }
    if (sort === "name-desc") {
      return sorted.sort((a, b) => (
        getEventTitle(b).localeCompare(getEventTitle(a), "es", { sensitivity: "base" }) ||
        compareEventsByDate(a, b, true)
      ));
    }
    return sorted.sort(compareEventsNewestFirst);
  };

  const createActivityCard = (activity, index) => {
    const card = document.createElement("article");
    card.className = "activity-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    const image = normalizeImageSrc(activity.imagen || "");
    const imageMarkup = image
      ? `<img src="${escapeHTML(image)}" data-image-source="${escapeHTML(activity.imagen || "")}" data-image-sequence-base="${escapeHTML(image)}" alt="${escapeHTML(activity.titulo)}" width="1200" height="800" onerror="window.Cumulo.handleImageError(this)">`
      : "";
    card.innerHTML = `
      <div class="activity-card__media">
        ${imageMarkup}
        <span class="activity-card__index">${String(index + 1).padStart(2, "0")}</span>
      </div>
      <div class="activity-card__body">
        <h3 class="activity-card__title">${escapeHTML(activity.titulo)}</h3>
        <p class="activity-card__desc">${escapeHTML(activity.descripcion)}</p>
        <div class="activity-card__meta">
          ${activity.duracion ? `<span><strong>Duración:</strong> ${escapeHTML(activity.duracion)}</span>` : ""}
        </div>
      </div>
    `;
    window.CumuloAdmin.registerCard(card, {
      sheet: "actividades",
      row: activity._row,
      identity: activity.id,
      values: activity
    });
    return card;
  };

  const loadActivities = async () => {
    const grid = document.getElementById("activitiesGrid");
    if (!grid) return;
    grid.setAttribute("aria-busy", "true");
    renderSkeletons(grid, 4);
    try {
      const data = await fetchSheet("actividades", isActivitiesData);
      const fragment = document.createDocumentFragment();
      data.actividades.forEach((activity, index) => fragment.appendChild(createActivityCard(activity, index)));
      grid.replaceChildren(fragment);
      grid.setAttribute("aria-busy", "false");
      observeReveals(grid);
    } catch (error) {
      grid.setAttribute("aria-busy", "false");
      renderState(grid, {
        type: "error",
        title: "No se pudo cargar el portafolio de servicios",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: loadActivities
      });
    }
  };

    const normalizeCategory = (value) => String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const getCityLabel = (event) => String(event.ciudad || "").trim();
    const getPlaceLabel = (event) => String(event.lugar || "").trim();
    const isSemilleroEvent = (event) => (
      normalizeCategory(event.categoria) === normalizeCategory("Actividades del semillero") ||
      (Array.isArray(event.categorias) && event.categorias.some(
        (category) => normalizeCategory(category) === normalizeCategory("Actividades del semillero")
      ))
    );

    const getRegion = (event) => {
      const place = getCityLabel(event);
      const key = normalizeCategory(place);
      if (!key) return "bogota";
      if (/virtual/.test(key)) return "virtual";
      if (/^bogota(?:\b|$)/.test(key)) return "bogota";
      return "fuera-bogota";
    };

    const createEventCard = (event, index) => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    const title = getEventTitle(event);
    card.dataset.eventTitle = title;
    const detailUrl = `evento.html?id=${encodeURIComponent(title)}`;
    const description = event.descripcion || "";
    const cityLabel = getCityLabel(event);
    const placeLabel = getPlaceLabel(event);
    const isSemillero = isSemilleroEvent(event);
    const dateText = isSemillero
      ? formatSemilleroDate(event.fechaTexto || "")
      : formatEventDate(event.fechaTexto || "");
    const rawPhotos = Array.isArray(event.fotos) ? event.fotos : [event.fotos];
    let firstSheetPhoto = "";
    const sheetPhotoUrls = [];
    rawPhotos.forEach((item) => {
      const text = String(item || "").trim();
      if (!text) return;
      const urls = text.match(/https?:\/\/[^\s;,]+/gi) || [];
      if (urls.length) {
        urls.forEach((url) => sheetPhotoUrls.push(normalizeImageSrc(url)));
      } else {
        const candidate = text.split(/[;\n]+/)[0].trim();
        if (candidate) sheetPhotoUrls.push(normalizeImageSrc(candidate));
      }
      if (!firstSheetPhoto) {
        const match = text.match(/https?:\/\/[^\s;,]+/i);
        firstSheetPhoto = match ? match[0] : text.split(/[;\n]+/)[0].trim();
      }
    });
    const principalImage = normalizeImageSrc(event.fotoPrincipal !== undefined ? event.fotoPrincipal : (event.imagen || ""));
    const posterImage = normalizeImageSrc(event.afiche || "");
    const eventImage = normalizeImageSrc(event.imagen || event.afiche || firstSheetPhoto || "");
    const hasExtraPhotos = sheetPhotoUrls.some((url) => url && url !== eventImage);
    const isPosterOnly = !isSemillero && Boolean(eventImage) && !hasExtraPhotos &&
      Boolean(posterImage) && (!principalImage || principalImage === posterImage);
    if (isPosterOnly) card.classList.add("event-card--poster-only");
    const imageMarkup = eventImage
      ? `<img src="${escapeHTML(eventImage)}" data-image-source="${escapeHTML(eventImage)}" alt="${escapeHTML(title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="${isSemillero ? "800" : "1200"}" height="${isSemillero ? "1200" : "800"}" onerror="window.Cumulo.handleImageError(this${isSemillero ? ", 'placeholder'" : ""})">`
      : "";
    if (isSemillero) {
      card.classList.add("event-card--semillero", "event-flip-card", "event-flip-card--semillero");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-expanded", "false");
      card.setAttribute("aria-label", `Ver información de ${title}`);
      card.innerHTML = `
        <div class="event-flip-card__inner">
          <div class="event-flip-card__face event-flip-card__front">
            <div class="event-card__media${eventImage ? "" : " event-card__media--placeholder"}">
              ${imageMarkup}
            </div>
            ${dateText ? `<div class="event-flip-card__summary">
              <p class="event-card__date event-flip-card__date">${escapeHTML(dateText)}</p>
            </div>` : ""}
          </div>
          <div class="event-flip-card__face event-flip-card__back">
            <div class="event-flip-card__back-body">
              <h3 class="event-card__title event-flip-card__title">${escapeHTML(title)}</h3>
              ${dateText ? `<p class="event-flip-card__meta">${escapeHTML(dateText)}</p>` : ""}
              ${cityLabel ? `<p class="event-flip-card__location">Ciudad: ${escapeHTML(cityLabel)}</p>` : ""}
              ${placeLabel ? `<p class="event-flip-card__location">Lugar: ${escapeHTML(placeLabel)}</p>` : ""}
              ${description ? `<p class="event-card__desc event-flip-card__description">${escapeHTML(description)}</p>` : ""}
            </div>
          </div>
        </div>
      `;
      const setFlipped = (flipped) => {
        card.classList.toggle("is-flipped", flipped);
        card.setAttribute("aria-expanded", String(flipped));
        window.CumuloPoints?.awardNavigation?.("hoja_vida_ficha");
        window.CumuloPoints?.awardNavigation?.("hoja_vida_semillero_girar");
      };
      card.addEventListener("click", (clickEvent) => {
        const target = clickEvent.target instanceof Element ? clickEvent.target : null;
        if (target && target.closest("button, a, input, select, textarea, label")) return;
        setFlipped(!card.classList.contains("is-flipped"));
      });
      card.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.target !== card) return;
        if (keyEvent.key !== "Enter" && keyEvent.key !== " ") return;
        keyEvent.preventDefault();
        setFlipped(!card.classList.contains("is-flipped"));
      });
    } else {
      card.innerHTML = `
        <a class="event-card__link" href="${detailUrl}">
          <div class="event-card__media">
            ${imageMarkup}
          </div>
          <div class="event-card__body">
            <h3 class="event-card__title">${escapeHTML(title)}</h3>
            ${dateText || cityLabel || placeLabel ? `<div class="event-card__when">
              ${dateText ? `<p class="event-card__date">${escapeHTML(dateText)}</p>` : ""}
              ${cityLabel ? `<p class="event-card__city">${escapeHTML(cityLabel)}</p>` : ""}
              ${placeLabel ? `<p class="event-card__place">${escapeHTML(placeLabel)}</p>` : ""}
            </div>` : ""}
          </div>
        </a>
      `;
    }
    window.CumuloAdmin.registerCard(card, {
      sheet: "eventos",
      row: event._row,
      identity: event.nombre,
      values: { ...event, fecha: event.fechaTexto }
    });
    return card;
  };

  const CV_REGIONS = [
    { value: "bogota", label: "Bogotá" },
    { value: "fuera-bogota", label: "Fuera de Bogotá" },
    { value: "virtual", label: "Eventos virtuales" }
  ];

  const CV_CATEGORIES = Array.isArray(CONFIG.eventCategories) ? CONFIG.eventCategories : [];
  const CV_SUBCATEGORIES = CV_CATEGORIES.flatMap((category) => (
    Array.isArray(category.subcategories) ? category.subcategories : []
  ));
  const getCategoriesForType = (type) => {
    const categoryLabel = type === "semillero" ? "Actividades del semillero" : "Eventos externos";
    const category = CV_CATEGORIES.find((item) => (
      normalizeCategory(item.label) === normalizeCategory(categoryLabel)
    ));
    return category && Array.isArray(category.subcategories) ? category.subcategories : [];
  };

  const initCV = () => {
    const grid = document.getElementById("cvEventsGrid");
    if (!grid) return;
    const citySelect = document.getElementById("cvCity");
    const yearSelect = document.getElementById("cvYear");
    const categorySelect = document.getElementById("cvCategory");
    const tagSelect = document.getElementById("cvTag");
    const typeButtons = Array.from(document.querySelectorAll("[data-cv-type]"));
    const count = document.getElementById("cvCount");
    const clearButton = document.getElementById("cvClearFilters");
    const searchInput = document.getElementById("cvSearch");
    const sortSelect = document.getElementById("cvSort");
    const tagToggleButton = document.getElementById("cvTagToggle");
    const filtersContainer = document.getElementById("cvFilters");
    const filters = { city: "", year: "", category: "", tag: "", type: "externos", search: "" };
        const sortByType = {
      externos: "date-desc",
      semillero: "date-asc"
    };
    const cvLayoutControls = document.querySelector('[data-layout-controls][data-layout-target="cvEventsGrid"]');
    const cvLayoutButton = cvLayoutControls ? cvLayoutControls.querySelector("[data-layout-toggle]") : null;
    const applyCvLayout = (layout) => {
      const isList = layout === "list";
      grid.classList.toggle("is-list-view", isList);
      grid.classList.toggle("is-thumbnail-view", !isList);
      if (!cvLayoutButton) return;
      cvLayoutButton.dataset.layoutCurrent = layout;
      cvLayoutButton.setAttribute("aria-pressed", String(!isList));
      const label = isList ? "Cambiar a vista de miniaturas" : "Cambiar a vista de lista";
      cvLayoutButton.setAttribute("aria-label", label);
      cvLayoutButton.title = label;
    };
    applyCvLayout("list");
    let tagFilterOpen = false;
    const syncTagToggle = () => {
      if (!tagToggleButton) return;
      tagToggleButton.classList.toggle("is-active", tagFilterOpen || Boolean(filters.tag));
      tagToggleButton.setAttribute("aria-pressed", String(tagFilterOpen));
      tagToggleButton.setAttribute("aria-label", tagFilterOpen ? "Ocultar filtro de etiquetas" : "Mostrar filtro de etiquetas");
    };
    if (tagToggleButton) {
      tagToggleButton.addEventListener("click", () => {
        tagFilterOpen = !tagFilterOpen;
        if (filtersContainer) filtersContainer.classList.toggle("is-tag-open", tagFilterOpen);
        if (!tagFilterOpen && filters.tag) {
          filters.tag = "";
          if (tagSelect) tagSelect.value = "";
          renderEvents();
        } else {
          syncTagToggle();
        }
      });
    }
    let events = [];
    let eventSourceData = null;
    let eventDialog = null;
    let eventDialogContent = null;
    let eventDialogToken = 0;

    const ensureEventDialog = () => {
      if (eventDialog) return;
      eventDialog = document.createElement("dialog");
      eventDialog.className = "profile-dialog profile-dialog--event-detail";
      eventDialog.setAttribute("aria-label", "Detalle del evento");
      eventDialog.innerHTML = `
        <div class="profile-dialog__panel profile-dialog__panel--event-detail">
          <div class="event-detail-dialog__bar">
            <button class="profile-dialog__close event-detail-dialog__close" type="button" aria-label="Cerrar" data-event-dialog-close>×</button>
          </div>
          <div data-event-dialog-content aria-live="polite"></div>
        </div>
      `;
      document.body.appendChild(eventDialog);
      eventDialogContent = eventDialog.querySelector("[data-event-dialog-content]");
      eventDialog.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        if (target.closest("[data-event-dialog-close]") || event.target === eventDialog) {
          eventDialog.close();
        }
      });
      eventDialog.addEventListener("close", () => {
        eventDialogToken += 1;
        eventDialogContent.replaceChildren();
      });
    };

    const openEventDialog = (event) => {
      if (!event) return;
      if (!window.CumuloEventDetail || typeof window.CumuloEventDetail.renderEvent !== "function") {
        window.location.href = `evento.html?id=${encodeURIComponent(getEventTitle(event))}`;
        return;
      }
      ensureEventDialog();
      const token = ++eventDialogToken;
      eventDialogContent.replaceChildren();
      if (!eventDialog.open) eventDialog.showModal();
      Promise.resolve(window.CumuloEventDetail.renderEvent(
        eventDialogContent,
        event,
        eventSourceData,
        () => token === eventDialogToken && eventDialog.open
      )).catch((error) => {
        if (token !== eventDialogToken) return;
        renderState(eventDialogContent, {
          type: "error",
          title: "No se pudo cargar el evento",
          message: error && error.message ? error.message : "Inténtalo de nuevo más tarde."
        });
      });
    };

    const getEventTags = (event) => (
      Array.isArray(event && event.etiquetas) ? event.etiquetas : []
    );
    const matchesTag = (event, tag) => (
      !tag || getEventTags(event).some((value) => normalizeCategory(value) === normalizeCategory(tag))
    );
    const matchesRegion = (value, event) => !value || getRegion(event) === value;
    const matchesEventSearch = (event, value) => matchesSearchTokens([
      event.nombre,
      event.ciudad,
      event.lugar,
      event.descripcion,
      event.fechaTexto,
      event.categoria,
      event.subcategoria,
      ...(Array.isArray(event.etiquetas) ? event.etiquetas : []),
      ...(Array.isArray(event.categorias) ? event.categorias : [])
    ], getSearchTokens(value));
    const populateOptions = (select, placeholderLabel, options, selectedValue) => {
      if (!select) return;
      const placeholder = `<option value="" hidden>${escapeHTML(placeholderLabel)}</option>`;
      const clearOption = selectedValue
        ? '<option value="">Quitar filtro</option>'
        : "";
      const rendered = options.map((option) => {
        const label = Number.isFinite(option.count)
          ? `${option.label} (${option.count})`
          : option.label;
        return `<option value="${escapeHTML(option.value)}">${escapeHTML(label)}</option>`;
      }).join("");
      select.innerHTML = `${placeholder}${clearOption}${rendered}`;
      select.disabled = !options.length;
      select.value = selectedValue || "";
    };
    const matchesCategoryValue = (event, subcategory) => {
      if (!subcategory) return true;
      const keys = [
        event.subcategoria,
        event.categoria,
        ...(Array.isArray(event.categorias) ? event.categorias : [])
      ].map(normalizeCategory).filter(Boolean);
      return [subcategory.label].concat(subcategory.aliases || [])
        .some((value) => keys.includes(normalizeCategory(value)));
    };
    const matchesCategory = (event, categoryValue = filters.category) => {
      if (!categoryValue) return true;
      const subcategory = CV_SUBCATEGORIES.find((item) => item.value === categoryValue);
      if (!subcategory) return true;
      return matchesCategoryValue(event, subcategory);
    };
    const matchesType = (event, type) => (
      type === "semillero" ? isSemilleroEvent(event) : !isSemilleroEvent(event)
    );
    const matchesFilters = (event, overrides = {}) => {
      const city = Object.prototype.hasOwnProperty.call(overrides, "city") ? overrides.city : filters.city;
      const year = Object.prototype.hasOwnProperty.call(overrides, "year") ? overrides.year : filters.year;
      const category = Object.prototype.hasOwnProperty.call(overrides, "category") ? overrides.category : filters.category;
      const tag = Object.prototype.hasOwnProperty.call(overrides, "tag") ? overrides.tag : filters.tag;
      return matchesType(event, filters.type) &&
        matchesRegion(city, event) &&
        (!year || getEventYear(event) === year) &&
        matchesCategory(event, category) &&
        matchesTag(event, tag);
    };
    const matchesActiveFilters = (event) => matchesFilters(event);
    const syncFilterOptions = () => {
      const categories = getCategoriesForType(filters.type);
      if (!categories.some((category) => category.value === filters.category)) filters.category = "";
      const cityOptions = CV_REGIONS.map((region) => ({
        ...region,
        count: events.filter((event) => matchesFilters(event, { city: region.value })).length
      }));
      const years = new Set(
        events.filter((event) => matchesType(event, filters.type)).map(getEventYear).filter(Boolean)
      );
      const yearOptions = Array.from(years)
        .sort((a, b) => Number(b) - Number(a))
        .map((year) => ({
          value: year,
          label: year,
          count: events.filter((event) => matchesFilters(event, { year })).length
        }));
      const categoryOptions = categories.map((category) => ({
        value: category.value,
        label: category.label,
        count: events.filter((event) => matchesFilters(event, { category: category.value })).length
      }));
      const tagValues = Array.from(new Set(
        events
          .filter((event) => matchesType(event, filters.type))
          .flatMap((event) => getEventTags(event))
          .map((tag) => String(tag || "").trim())
          .filter(Boolean)
      )).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
      if (!tagValues.some((tag) => normalizeCategory(tag) === normalizeCategory(filters.tag))) {
        filters.tag = "";
      }
      const tagOptions = tagValues.map((tag) => ({
        value: tag,
        label: tag,
        count: events.filter((event) => matchesFilters(event, { tag })).length
      }));

      populateOptions(citySelect, "Ciudades", cityOptions, filters.city);
      populateOptions(yearSelect, "Años", yearOptions, filters.year);
      populateOptions(categorySelect, "Categoría", categoryOptions, filters.category);
      populateOptions(tagSelect, "Etiquetas", tagOptions, filters.tag);
      syncControls();
    };
    const syncControls = () => {
      if (citySelect) citySelect.value = filters.city;
      if (yearSelect) yearSelect.value = filters.year;
      if (categorySelect) categorySelect.value = filters.category;
      if (tagSelect) tagSelect.value = filters.tag;
      typeButtons.forEach((button) => {
        const active = button.dataset.cvType === filters.type;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      if (searchInput && searchInput.value !== filters.search) searchInput.value = filters.search;
      if (sortSelect) sortSelect.value = sortByType[filters.type] || "date-desc";
      if (clearButton) {
        clearButton.disabled = !filters.city && !filters.year && !filters.category && !filters.tag &&
          !normalizeSearchText(filters.search) && filters.type === "externos";
      }
      syncTagToggle();
    };

    let lastMasonryColumns = 0;
    let masonryResizeTimer = 0;
    const getMasonryColumnCount = () => {
      const viewport = window.innerWidth || 1280;
      if (viewport <= 560) return 2;
      if (viewport <= 760) return 3;
      const containerWidth = Math.min(viewport - 40, 1180);
      const gap = 18;
      return Math.max(1, Math.floor((containerWidth + gap) / (240 + gap)));
    };

    const renderEvents = () => {
      syncFilterOptions();
      const isMobileViewport = typeof window.matchMedia === "function" &&
        window.matchMedia("(max-width: 760px)").matches;
      const isMobileList = isMobileViewport && grid.classList.contains("is-list-view");
      const isMasonry = filters.type === "externos" && !isMobileList;
      grid.classList.toggle("events-grid--masonry", isMasonry);
      const hasSearch = Boolean(normalizeSearchText(filters.search));
      const sort = sortByType[filters.type] || (sortSelect ? sortSelect.value : "date-desc");
      const filtered = sortEvents(events.filter((event) => (
        hasSearch ? matchesEventSearch(event, filters.search) : matchesActiveFilters(event)
      )), sort);
      if (count) {
        count.textContent = `Se muestran ${filtered.length} eventos:`;
      }
      syncControls();
      if (!filtered.length) {
        lastMasonryColumns = 0;
        renderState(grid, {
          title: hasSearch ? "Sin eventos para tu búsqueda" : "Sin eventos para estos filtros",
          message: hasSearch ? "Prueba con otro término o limpia la búsqueda." : "Prueba seleccionando otra ciudad, año, categoría o etiqueta."
        });
        return;
      }
      const cards = filtered.map((event, index) => createEventCard(event, index));
      if (isMasonry) {
        const columnCount = getMasonryColumnCount();
        lastMasonryColumns = columnCount;
        const columns = Array.from({ length: columnCount }, () => {
          const column = document.createElement("div");
          column.className = "events-masonry__column";
          return column;
        });
        cards.forEach((card, index) => columns[index % columnCount].appendChild(card));
        grid.replaceChildren(...columns);
      } else {
        lastMasonryColumns = 0;
        grid.replaceChildren(...cards);
      }
      observeReveals(grid);
    };

    window.addEventListener("resize", () => {
      if (filters.type !== "externos" || !events.length) return;
      window.clearTimeout(masonryResizeTimer);
      masonryResizeTimer = window.setTimeout(() => {
        if (getMasonryColumnCount() !== lastMasonryColumns) renderEvents();
      }, 150);
    });

    window.addEventListener("cumulo:layout-changed", (event) => {
      if (!event.detail || event.detail.targetId !== "cvEventsGrid") return;
      renderEvents();
    });

    if (citySelect) {
      citySelect.addEventListener("change", () => {
        filters.city = citySelect.value;
        renderEvents();
        if (citySelect.value) window.CumuloPoints?.awardNavigation?.("hoja_vida_ciudad");
      });
    }
    if (yearSelect) {
      yearSelect.addEventListener("change", () => {
        filters.year = yearSelect.value;
        renderEvents();
        if (yearSelect.value) window.CumuloPoints?.awardNavigation?.("hoja_vida_anio");
      });
    }
    if (categorySelect) {
      categorySelect.addEventListener("change", () => {
        filters.category = categorySelect.value;
        renderEvents();
        if (categorySelect.value) {
          window.CumuloPoints?.awardNavigation?.(`hoja_vida_categoria:${categorySelect.value}`);
        }
      });
    }
    if (tagSelect) {
      tagSelect.addEventListener("change", () => {
        filters.tag = tagSelect.value;
        renderEvents();
      });
    }
    typeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filters.type = button.dataset.cvType === "semillero" ? "semillero" : "externos";
        applyCvLayout(filters.type === "semillero" ? "thumbnails" : "list");
        renderEvents();
        if (filters.type === "semillero") {
          window.CumuloPoints?.awardNavigation?.("hoja_vida_semillero");
        }
      });
    });
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        sortByType[filters.type] = sortSelect.value || (filters.type === "semillero" ? "date-asc" : "date-desc");
        renderEvents();
      });
    }
    if (searchInput) {
      const updateSearch = () => {
        filters.search = searchInput.value;
        renderEvents();
        if (normalizeSearchText(filters.search)) {
          window.CumuloPoints?.awardNavigation?.("hoja_vida_buscar");
        }
      };
      searchInput.addEventListener("input", updateSearch);
      searchInput.addEventListener("search", updateSearch);
    }
    if (clearButton) {
      clearButton.addEventListener("click", () => {
        filters.city = "";
        filters.year = "";
        filters.category = "";
        filters.tag = "";
        filters.type = "externos";
        filters.search = "";
        applyCvLayout("list");
        renderEvents();
      });
    }
    grid.addEventListener("click", (event) => {
      const link = event.target.closest(".event-card__link");
      if (!link || !grid.contains(link)) return;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target.closest(".admin-edit-trigger")) return;
      const card = link.closest(".event-card");
      const eventTitle = card ? card.dataset.eventTitle : "";
      const selectedEvent = events.find((item) => getEventTitle(item) === eventTitle);
      if (!selectedEvent) return;
      event.preventDefault();
      window.CumuloPoints?.awardNavigation?.("hoja_vida_ficha");
      openEventDialog(selectedEvent);
    });

    const load = async () => {
      grid.setAttribute("aria-busy", "true");
      renderSkeletons(grid, 4);
      try {
        const eventsData = await fetchEvents();
        eventSourceData = eventsData;
        document.querySelectorAll("[data-cv-canva]").forEach((link) => {
          if (CONFIG.cv && CONFIG.cv.canvaUrl) link.href = CONFIG.cv.canvaUrl;
        });
        events = eventsData.eventos.slice().sort(compareEventsNewestFirst);
        const lead = document.getElementById("cvLead");
        if (lead) lead.textContent = `Hasta el día de hoy hemos realizado más de ${events.length} actividades por toda Colombia.`;
        renderEvents();
        grid.setAttribute("aria-busy", "false");
      } catch (error) {
        grid.setAttribute("aria-busy", "false");
        renderState(grid, {
          type: "error",
          title: "No se pudo cargar la hoja de vida",
          message: error.message,
          actionLabel: "Reintentar",
          onAction: load
        });
      }
    };

    window.addEventListener("cumulo:events-updated", load);
    load();
  };

  loadActivities();
  initCV();
  window.addEventListener("cumulo:content-updated", (event) => {
    if (event.detail && event.detail.sheet === "actividades") loadActivities();
  });
})();
