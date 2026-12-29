(() => {
  "use strict";

  const {
    CONFIG,
    fetchSheet,
    fetchEvents,
    escapeHTML,
    advanceImageVariant,
    renderState,
    renderSkeletons,
    observeReveals
  } = window.Cumulo;

  const isDriveImage = (value) => (
    !value || /^https:\/\/(?:drive\.google\.com|lh3\.googleusercontent\.com)\//i.test(value)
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

  const compareEventsNewestFirst = (a, b) => {
    const aTime = getEventTimestamp(a);
    const bTime = getEventTimestamp(b);
    if (aTime === null && bTime === null) return getEventTitle(a).localeCompare(getEventTitle(b), "es");
    if (aTime === null) return 1;
    if (bTime === null) return -1;
    return bTime - aTime || getEventTitle(a).localeCompare(getEventTitle(b), "es");
  };

  const createActivityCard = (activity, index) => {
    const card = document.createElement("article");
    card.className = "activity-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    const image = activity.imagen || "";
    const imageMarkup = image
      ? `<img src="${escapeHTML(image)}" data-image-sequence-base="${escapeHTML(image)}" alt="${escapeHTML(activity.titulo)}" loading="lazy" width="1200" height="800" onerror="this.remove();">`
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

  const activitiesGrid = document.getElementById("activitiesGrid");
  if (activitiesGrid) {
    activitiesGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".activity-card");
      if (!card || !activitiesGrid.contains(card)) return;
      advanceImageVariant(card.querySelector("img"));
    });
  }

    const OTHER_CITIES = [
      "Palmira", "Fómeque", "Villa de Leyva", "Cajicá", "Mosquera",
      "Chía", "Villavieja", "Prado", "Macaravita", "Ráquira", "Sopó", "Tocancipá"
    ];

    const getCityLabel = (event) => String(event.lugar || "").trim();

    const getRegion = (event) => {
      const place = getCityLabel(event);
      if (/virtual/i.test(place)) return "virtual";
      const text = `${place} ${event.nombre || ""}`.toLowerCase();
      if (OTHER_CITIES.some((city) => text.includes(city.toLowerCase()))) return "fuera-bogota";
      return "bogota";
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
    const isSemillero = Array.isArray(event.categorias) && event.categorias.some(
      (category) => normalizeCategory(category) === normalizeCategory("Actividades del semillero")
    );
    const dateText = isSemillero
      ? formatSemilleroDate(event.fechaTexto || "")
      : formatEventDate(event.fechaTexto || "");
    const imageMarkup = event.imagen
      ? `<img src="${escapeHTML(event.imagen)}" alt="${escapeHTML(title)}" loading="lazy" width="${isSemillero ? "800" : "1200"}" height="${isSemillero ? "1200" : "800"}" onerror="${isSemillero ? "this.closest('.event-card__media').classList.add('event-card__media--placeholder'); this.remove();" : "this.remove();"}">`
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
            <div class="event-card__media${event.imagen ? "" : " event-card__media--placeholder"}">
              ${imageMarkup}
            </div>
            ${dateText ? `<div class="event-flip-card__summary">
              <p class="event-card__date event-flip-card__date">${escapeHTML(dateText)}</p>
            </div>` : ""}
          </div>
          <div class="event-flip-card__face event-flip-card__back">
            <div class="event-flip-card__back-body">
              <h3 class="event-card__title event-flip-card__title">${escapeHTML(title)}</h3>
              ${cityLabel ? `<p class="event-flip-card__location">Lugar: ${escapeHTML(cityLabel)}</p>` : ""}
              ${dateText ? `<p class="event-flip-card__meta">${escapeHTML(dateText)}</p>` : ""}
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
            ${dateText || cityLabel ? `<div class="event-card__when">
              ${cityLabel ? `<p class="event-card__city">${escapeHTML(cityLabel)}</p>` : ""}
              ${dateText ? `<p class="event-card__date">${escapeHTML(dateText)}</p>` : ""}
            </div>` : ""}
            ${description ? `<p class="event-card__desc">${escapeHTML(description)}</p>` : ""}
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
  const CV_EXTERNAL_CATEGORIES = CV_CATEGORIES.filter((category) => !category.semilleroOnly && !category.semilleroMarker);
  const CV_SEMILLERO_CATEGORIES = [
    "astrolecturas", "conferencias", "capacitaciones", "talleres", "astrocine",
    "visitas-a-observatorios", "observacion-por-telescopio"
  ].map((value) => CV_CATEGORIES.find((category) => category.value === value)).filter(Boolean);
  const SEMILLERO_MARKER = "Actividades del semillero";
  const normalizeCategory = (value) => String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const initCV = () => {
    const grid = document.getElementById("cvEventsGrid");
    if (!grid) return;
    const citySelect = document.getElementById("cvCity");
    const yearSelect = document.getElementById("cvYear");
    const categorySelect = document.getElementById("cvCategory");
    const typeSelect = document.getElementById("cvType");
    const count = document.getElementById("cvCount");
    const clearButton = document.getElementById("cvClearFilters");
    const searchInput = document.getElementById("cvSearch");
    const filters = { city: "", year: "", category: "", type: "externos", search: "" };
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

    const matchesRegion = (value, event) => !value || getRegion(event) === value;
    const matchesEventSearch = (event, value) => matchesSearchTokens([
      event.nombre,
      event.lugar,
      event.descripcion,
      event.fechaTexto,
      ...(Array.isArray(event.categorias) ? event.categorias : [])
    ], getSearchTokens(value));
    const TYPE_OPTIONS = [
      { value: "externos", label: "Eventos externos" },
      { value: "semillero", label: "Actividades del semillero" }
    ];
    const filterSelects = [citySelect, yearSelect, categorySelect, typeSelect].filter(Boolean);
    const supportsSelectOpen = window.CSS && CSS.supports("selector(select:open)");

    const setExpandedOptionCounts = (select, expanded) => {
      if (!select) return;
      select.dataset.optionsExpanded = String(expanded);
      Array.from(select.options).forEach((option) => {
        const label = expanded ? option.dataset.expandedLabel : option.dataset.displayLabel;
        if (label !== undefined && option.textContent !== label) option.textContent = label;
      });
    };
    const syncExpandedOptionCounts = (select) => {
      if (!supportsSelectOpen) return;
      window.requestAnimationFrame(() => {
        setExpandedOptionCounts(select, select.matches(":open"));
      });
    };
    filterSelects.forEach((select) => {
      select.addEventListener("pointerdown", () => setExpandedOptionCounts(select, true));
      select.addEventListener("pointerup", () => syncExpandedOptionCounts(select));
      select.addEventListener("click", () => syncExpandedOptionCounts(select));
      select.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          setExpandedOptionCounts(select, false);
        } else if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
          setExpandedOptionCounts(select, true);
          syncExpandedOptionCounts(select);
        }
      });
      select.addEventListener("blur", () => setExpandedOptionCounts(select, false));
    });
    document.addEventListener("pointerdown", (event) => {
      filterSelects.forEach((select) => {
        if (!select.contains(event.target)) setExpandedOptionCounts(select, false);
      });
    }, true);

    const populateOptions = (select, placeholderLabel, options, selectedValue, placeholderCount) => {
      if (!select) return;
      const createOption = (value, displayLabel, expandedLabel) => (
        `<option value="${escapeHTML(value)}" data-display-label="${escapeHTML(displayLabel)}" data-expanded-label="${escapeHTML(expandedLabel)}">${escapeHTML(displayLabel)}</option>`
      );
      const placeholder = placeholderLabel
        ? createOption(
          "",
          selectedValue ? `${placeholderLabel} (${placeholderCount})` : placeholderLabel,
          `${placeholderLabel} (${placeholderCount})`
        )
        : "";
      const rendered = options.map((option) => (
        createOption(
          option.value,
          option.value === selectedValue ? option.label : `${option.label} (${option.count})`,
          `${option.label} (${option.count})`
        )
      )).join("");
      select.innerHTML = `${placeholder}${rendered}`;
      select.disabled = !options.length;
      if (select.dataset.optionsExpanded === "true") setExpandedOptionCounts(select, true);
    };
    const matchesCategoryValue = (event, category) => {
      if (!category) return true;
      const categories = Array.isArray(event.categorias) ? event.categorias : [];
      return categories.some((eventCategory) => {
        const key = normalizeCategory(eventCategory);
        return [category.label].concat(category.aliases || []).some((value) => normalizeCategory(value) === key);
      });
    };
    const matchesCategory = (event) => {
      if (!filters.category) return true;
      const category = CV_CATEGORIES.find((item) => item.value === filters.category);
      if (!category) return true;
      return matchesCategoryValue(event, category);
    };
    const hasSemilleroMarker = (event) => (
      Array.isArray(event.categorias) &&
      event.categorias.some((category) => normalizeCategory(category) === normalizeCategory(SEMILLERO_MARKER))
    );
    const matchesType = (event, type) => (
      type === "semillero" ? hasSemilleroMarker(event) : !hasSemilleroMarker(event)
    );
    const matchesOtherFilters = (event, excludedFilter) => (
      (excludedFilter === "type" || matchesType(event, filters.type)) &&
      (excludedFilter === "city" || matchesRegion(filters.city, event)) &&
      (excludedFilter === "year" || !filters.year || getEventYear(event) === filters.year) &&
      (excludedFilter === "category" || matchesCategory(event)) &&
      (excludedFilter === "search" || matchesEventSearch(event, filters.search))
    );
    const syncFilterOptions = () => {
      const availableTypes = TYPE_OPTIONS.filter((option) => (
        events.some((event) => matchesType(event, option.value))
      ));
      if (!availableTypes.some((option) => option.value === filters.type)) {
        filters.type = availableTypes.length ? availableTypes[0].value : "externos";
      }

      const typeOptions = TYPE_OPTIONS.map((option) => ({
        ...option,
        count: events.filter((event) => (
          matchesOtherFilters(event, "type") && matchesType(event, option.value)
        )).length
      }));
      const cityOptions = CV_REGIONS.map((region) => ({
        ...region,
        count: events.filter((event) => (
          matchesOtherFilters(event, "city") && getRegion(event) === region.value
        )).length
      }));

      const years = new Set(events.map(getEventYear).filter(Boolean));
      const yearOptions = Array.from(years)
        .sort((a, b) => Number(b) - Number(a))
        .map((year) => ({
          value: year,
          label: year,
          count: events.filter((event) => (
            matchesOtherFilters(event, "year") && getEventYear(event) === year
          )).length
        }));

      const categories = filters.type === "semillero" ? CV_SEMILLERO_CATEGORIES : CV_EXTERNAL_CATEGORIES;
      if (!categories.some((category) => category.value === filters.category)) filters.category = "";
      const categoryOptions = categories.map((category) => ({
        value: category.value,
        label: category.label,
        count: events.filter((event) => (
          matchesOtherFilters(event, "category") && matchesCategoryValue(event, category)
        )).length
      }));

      populateOptions(typeSelect, null, typeOptions, filters.type);
      populateOptions(
        citySelect,
        "Todas las ciudades",
        cityOptions,
        filters.city,
        events.filter((event) => matchesOtherFilters(event, "city")).length
      );
      populateOptions(
        yearSelect,
        "Todos los años",
        yearOptions,
        filters.year,
        events.filter((event) => matchesOtherFilters(event, "year")).length
      );
      populateOptions(
        categorySelect,
        "Todas las categorías",
        categoryOptions,
        filters.category,
        events.filter((event) => matchesOtherFilters(event, "category")).length
      );
      syncControls();
    };
    const syncControls = () => {
      if (citySelect) citySelect.value = filters.city;
      if (yearSelect) yearSelect.value = filters.year;
      if (categorySelect) categorySelect.value = filters.category;
      if (typeSelect) typeSelect.value = filters.type;
      if (searchInput && searchInput.value !== filters.search) searchInput.value = filters.search;
      if (clearButton) {
        clearButton.disabled = !filters.city && !filters.year && !filters.category &&
          !normalizeSearchText(filters.search) && filters.type === "externos";
      }
    };

    const renderEvents = () => {
      syncFilterOptions();
      const filtered = events.filter((event) => {
        const semilleroMatch = matchesType(event, filters.type);
        const cityMatch = matchesRegion(filters.city, event);
        const yearMatch = !filters.year || getEventYear(event) === filters.year;
        const categoryMatch = matchesCategory(event);
        const searchMatch = matchesEventSearch(event, filters.search);
        return semilleroMatch && cityMatch && yearMatch && categoryMatch && searchMatch;
      });
      if (count) {
        count.textContent = `Se muestran ${filtered.length} eventos:`;
      }
      syncControls();
      if (!filtered.length) {
        const hasSearch = Boolean(normalizeSearchText(filters.search));
        renderState(grid, {
          title: hasSearch ? "Sin eventos para tu búsqueda" : "Sin eventos para estos filtros",
          message: hasSearch ? "Prueba con otro término o limpia los filtros." : "Prueba seleccionando otra ciudad, año o categoría."
        });
        return;
      }
      const fragment = document.createDocumentFragment();
      filtered.forEach((event, index) => fragment.appendChild(createEventCard(event, index)));
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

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
    if (typeSelect) {
      typeSelect.addEventListener("change", () => {
        filters.type = typeSelect.value === "semillero" ? "semillero" : "externos";
        renderEvents();
        if (filters.type === "semillero") {
          window.CumuloPoints?.awardNavigation?.("hoja_vida_semillero");
        }
      });
    }
    if (searchInput) {
      const updateSearch = () => {
        filters.search = searchInput.value;
        renderEvents();
      };
      searchInput.addEventListener("input", updateSearch);
      searchInput.addEventListener("search", updateSearch);
    }
    if (clearButton) {
      clearButton.addEventListener("click", () => {
        filters.city = "";
        filters.year = "";
        filters.category = "";
        filters.type = "externos";
        filters.search = "";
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
        if (lead) lead.textContent = `Hasta el día de hoy hemos realizado más de ${events.length} actividades por todo Colombia.`;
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
