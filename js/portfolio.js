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

  const FALLBACK_EVENT_IMAGE = "assets/img/eventos/charla.webp";

  const isActivitiesData = (data) => Boolean(
    data && Array.isArray(data.actividades) &&
    data.actividades.every((item) => item && item.titulo && item.descripcion && item.imagen)
  );

  const getEventTitle = (event) => event.nombre || "";
  const getEventYear = (event) => {
    const match = String(event.fechaTexto || "").match(/\b(19|20)\d{2}\b/);
    return match ? match[0] : "";
  };

  const EVENT_MONTHS = {
    enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
    julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11
  };
  const EVENT_MONTH_NAMES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  const formatEventDate = (value) => {
    const text = String(value || "").trim();
    if (!text) return "";
    const ymd = /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s].*)?$/.exec(text);
    if (ymd) {
      const year = Number(ymd[1]);
      const month = Number(ymd[2]);
      const day = Number(ymd[3]);
      const date = new Date(year, month - 1, day);
      if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
        return `${day} de ${EVENT_MONTH_NAMES[month - 1]} de ${year}`;
      }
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
      const date = new Date(year, month - 1, day);
      if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
        return `${day} de ${EVENT_MONTH_NAMES[month - 1]} de ${year}`;
      }
    }
    const spanishDate = /^(\d{1,2})\s+de\s+([a-záéíóúü]+)\s+de\s+(\d{4})$/i.exec(text);
    if (spanishDate) {
      const month = EVENT_MONTHS[spanishDate[2].toLowerCase()];
      if (month !== undefined) return `${Number(spanishDate[1])} de ${EVENT_MONTH_NAMES[month]} de ${spanishDate[3]}`;
    }
    return text;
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
    const image = activity.imagen || document.getElementById("portafolio").dataset.defaultImage;
    card.innerHTML = `
      <div class="activity-card__media">
        <img src="${escapeHTML(image)}" data-image-sequence-base="${escapeHTML(image)}" alt="${escapeHTML(activity.titulo)}" loading="lazy" width="1200" height="800">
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
    const detailUrl = `evento.html?id=${encodeURIComponent(title)}`;
    const description = event.descripcion || "";
    const dateText = formatEventDate(event.fechaTexto || "");
    const cityLabel = getCityLabel(event);
    const isSemillero = Array.isArray(event.categorias) && event.categorias.some(
      (category) => normalizeCategory(category) === normalizeCategory("Actividades del semillero")
    );
    if (isSemillero) card.classList.add("event-card--semillero");
    card.innerHTML = `
      <a class="event-card__link" href="${detailUrl}">
        <div class="event-card__media">
          <img src="${escapeHTML(event.imagen || FALLBACK_EVENT_IMAGE)}" alt="${escapeHTML(title)}" loading="lazy" width="${isSemillero ? "800" : "1200"}" height="${isSemillero ? "1200" : "800"}" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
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
    "astrolecturas", "conferencias", "capacitaciones", "talleres", "astrocine", "juegos-y-concursos"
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
    const filters = { city: "", year: "", category: "", type: "externos" };
    let events = [];

    const matchesRegion = (value, event) => !value || getRegion(event) === value;
    const TYPE_OPTIONS = [
      { value: "externos", label: "Eventos externos" },
      { value: "semillero", label: "Actividades del semillero" }
    ];

    const populateOptions = (select, placeholderLabel, options) => {
      if (!select) return;
      const placeholder = placeholderLabel
        ? `<option value="">${escapeHTML(placeholderLabel)}</option>`
        : "";
      const rendered = options.map((option) => (
        `<option value="${escapeHTML(option.value)}">${escapeHTML(`${option.label} (${option.count})`)}</option>`
      )).join("");
      select.innerHTML = `${placeholder}${rendered}`;
      select.disabled = !options.length;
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
    const syncFilterOptions = () => {
      const typeOptions = TYPE_OPTIONS.map((option) => ({
        ...option,
        count: events.filter((event) => matchesType(event, option.value)).length
      })).filter((option) => option.count > 0);
      if (!typeOptions.some((option) => option.value === filters.type)) {
        filters.type = typeOptions.length ? typeOptions[0].value : "externos";
      }

      const typedEvents = events.filter((event) => matchesType(event, filters.type));
      const cityOptions = CV_REGIONS.map((region) => ({
        ...region,
        count: typedEvents.filter((event) => getRegion(event) === region.value).length
      })).filter((option) => option.count > 0);

      const yearCounts = new Map();
      typedEvents.forEach((event) => {
        const year = getEventYear(event);
        if (!year) return;
        yearCounts.set(year, (yearCounts.get(year) || 0) + 1);
      });
      const yearOptions = Array.from(yearCounts.entries())
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .map(([year, count]) => ({ value: year, label: year, count }));

      const categories = filters.type === "semillero" ? CV_SEMILLERO_CATEGORIES : CV_EXTERNAL_CATEGORIES;
      const categoryOptions = categories.map((category) => ({
        value: category.value,
        label: category.label,
        count: typedEvents.filter((event) => matchesCategoryValue(event, category)).length
      })).filter((option) => option.count > 0);

      if (!cityOptions.some((option) => option.value === filters.city)) filters.city = "";
      if (!yearOptions.some((option) => option.value === filters.year)) filters.year = "";
      if (!categoryOptions.some((option) => option.value === filters.category)) filters.category = "";

      populateOptions(typeSelect, null, typeOptions);
      populateOptions(citySelect, `Todas las ciudades (${typedEvents.length})`, cityOptions);
      populateOptions(yearSelect, `Todos los años (${typedEvents.length})`, yearOptions);
      populateOptions(categorySelect, `Todas las categorías (${typedEvents.length})`, categoryOptions);
      syncControls();
    };
    const syncControls = () => {
      if (citySelect) citySelect.value = filters.city;
      if (yearSelect) yearSelect.value = filters.year;
      if (categorySelect) categorySelect.value = filters.category;
      if (typeSelect) typeSelect.value = filters.type;
    };

    const renderEvents = () => {
      const filtered = events.filter((event) => {
        const semilleroMatch = matchesType(event, filters.type);
        const cityMatch = matchesRegion(filters.city, event);
        const yearMatch = !filters.year || getEventYear(event) === filters.year;
        const categoryMatch = matchesCategory(event);
        return semilleroMatch && cityMatch && yearMatch && categoryMatch;
      });
      if (count) {
        count.textContent = `A continuación, se muestran ${filtered.length} ${filtered.length === 1 ? "evento" : "eventos"}.`;
      }
      syncControls();
      if (!filtered.length) {
        renderState(grid, {
          title: "Sin eventos para estos filtros",
          message: "Prueba seleccionando otra ciudad, año o categoría."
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
      });
    }
    if (yearSelect) {
      yearSelect.addEventListener("change", () => {
        filters.year = yearSelect.value;
        renderEvents();
      });
    }
    if (categorySelect) {
      categorySelect.addEventListener("change", () => {
        filters.category = categorySelect.value;
        renderEvents();
      });
    }
    if (typeSelect) {
      typeSelect.addEventListener("change", () => {
        filters.type = typeSelect.value === "semillero" ? "semillero" : "externos";
        syncFilterOptions();
        renderEvents();
      });
    }
    const load = async () => {
      grid.setAttribute("aria-busy", "true");
      renderSkeletons(grid, 4);
      try {
        const eventsData = await fetchEvents();
        document.querySelectorAll("[data-cv-canva]").forEach((link) => {
          if (CONFIG.cv && CONFIG.cv.canvaUrl) link.href = CONFIG.cv.canvaUrl;
        });
        events = eventsData.eventos.slice().sort(compareEventsNewestFirst);
        const lead = document.getElementById("cvLead");
        if (lead) lead.textContent = `Hasta el día de hoy hemos realizado más de ${events.length} actividades.`;
        syncFilterOptions();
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
