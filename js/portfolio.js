(() => {
  "use strict";

  const {
    CONFIG,
    fetchJSON,
    escapeHTML,
    renderState,
    renderSkeletons,
    observeReveals
  } = window.Cumulo;

  const FALLBACK_EVENT_IMAGE = "assets/img/eventos/charla.png";

  const isActivitiesData = (data) => Boolean(
    data && Array.isArray(data.actividades) && data.actividades.length > 0 &&
    data.actividades.every((item) => item && item.id && item.titulo && item.descripcion && item.imagen)
  );

  const isEventsData = (data) => Boolean(
    data && Array.isArray(data.eventos) && data.eventos.length > 0 &&
    data.eventos.every((item) => item && item.id && (item.nombre || item.titulo) && item.fecha && item.categoria)
  );

  const getEventTitle = (event) => event.nombre || event.titulo || "";
  const getEventYear = (event) => String(event.anio || String(event.fecha || "").slice(0, 4));

  const createActivityCard = (activity, index) => {
    const card = document.createElement("article");
    card.className = "activity-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    card.innerHTML = `
      <div class="activity-card__media">
        <img src="${escapeHTML(activity.imagen)}" alt="${escapeHTML(activity.titulo)}" loading="lazy" width="1200" height="800">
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
    return card;
  };

  const loadActivities = async () => {
    const grid = document.getElementById("activitiesGrid");
    if (!grid) return;
    grid.setAttribute("aria-busy", "true");
    renderSkeletons(grid, 4);
    try {
      const data = await fetchJSON(CONFIG.data.actividades, isActivitiesData);
      const lead = document.getElementById("portfolioLead");
      if (lead && data.descripcion) lead.textContent = data.descripcion;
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

    const CITY_DEPARTMENTS = {
      "Palmira": "Valle del Cauca",
      "Fómeque": "Cundinamarca",
      "Villa de Leyva": "Boyacá",
      "Cajicá": "Cundinamarca",
      "Mosquera": "Cundinamarca",
      "Chía": "Cundinamarca",
      "Villavieja": "Huila",
      "Prado": "Tolima",
      "Macaravita": "Santander",
      "Ráquira": "Boyacá",
      "Sopó": "Cundinamarca",
      "Tocancipá": "Cundinamarca"
    };

    const getCityLabel = (event) => {
      const city = String(event.ciudad || "").trim();
      if (!city) return "";
      if (CITY_DEPARTMENTS[city]) return `${city}, ${CITY_DEPARTMENTS[city]}`;
      if (city === "Bogotá" || city === "Virtual") return city;
      const place = String(event.lugar || "").trim();
      const match = place.match(/,\s*([^,]+)$/);
      if (match && match[1].trim() !== "Colombia") return `${city}, ${match[1].trim()}`;
      return city;
    };

    const createEventCard = (event, index) => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    const title = getEventTitle(event);
    const detailUrl = `evento.html?id=${encodeURIComponent(event.id)}`;
    const description = event.descripcion || "";
    const dateText = event.fechaTexto || event.fecha || "";
    const cityLabel = getCityLabel(event);
    card.innerHTML = `
      <a class="event-card__link" href="${detailUrl}">
        <div class="event-card__media">
          <img src="${escapeHTML(event.imagen || FALLBACK_EVENT_IMAGE)}" alt="${escapeHTML(title)}" loading="lazy" width="1200" height="800" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
        </div>
        <div class="event-card__body">
          <h3 class="event-card__title">${escapeHTML(title)}</h3>
          ${dateText || cityLabel ? `<div class="event-card__when">
            ${dateText ? `<p class="event-card__date">${escapeHTML(dateText)}</p>` : ""}
            ${cityLabel ? `<p class="event-card__city">${escapeHTML(cityLabel)}</p>` : ""}
          </div>` : ""}
          ${description ? `<p class="event-card__desc">${escapeHTML(description)}</p>` : ""}
          <span class="event-card__cta">Ver evento <span aria-hidden="true">→</span></span>
        </div>
      </a>
    `;
    return card;
  };

  const CV_REGIONS = [
    { value: "bogota", label: "Bogotá" },
    { value: "fuera-bogota", label: "Fuera de Bogotá" },
    { value: "virtual", label: "Eventos virtuales" }
  ];

  const CV_CATEGORIES = [
    { value: "festival", label: "Festival", aliases: ["Festival"] },
    { value: "conferencias", label: "Conferencias", aliases: ["Conferencia", "Charla"] },
    { value: "talleres", label: "Talleres", aliases: ["Taller"] },
    { value: "eventos-astronomicos", label: "Eventos astronómicos", aliases: ["Observación", "Observatorio", "Encuentro", "Feria", "Comunidad", "Medio"] },
    { value: "visitas-colegios", label: "Visitas a colegios", aliases: ["Visita a colegio", "Colegio"] },
    { value: "visitas-universidades", label: "Visitas a universidades", aliases: ["Visita a universidad", "Visita"] },
    { value: "domo-planetario", label: "Domo planetario", aliases: ["Domo"] }
  ];

  const initCV = () => {
    const grid = document.getElementById("cvEventsGrid");
    if (!grid) return;
    const citySelect = document.getElementById("cvCity");
    const yearSelect = document.getElementById("cvYear");
    const categorySelect = document.getElementById("cvCategory");
    const clearButton = document.getElementById("cvClearFilters");
    const count = document.getElementById("cvCount");
    const filters = { city: "", year: "", category: "" };
    let events = [];

    const matchesRegion = (value, event) => {
      if (!value) return true;
      if (value === "bogota") return event.ciudad === "Bogotá";
      if (value === "fuera-bogota") return Boolean(event.ciudad) && event.ciudad !== "Bogotá" && event.ciudad !== "Virtual";
      if (value === "virtual") return event.ciudad === "Virtual";
      return true;
    };

    const uniqueSorted = (values, compare) => [...new Set(values.filter(Boolean))].sort(compare);
    const populateSelect = (select, label, values) => {
      if (!select) return;
      select.innerHTML = `<option value="">${escapeHTML(label)}</option>${values.map((value) => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join("")}`;
      select.disabled = false;
    };
    const populateOptions = (select, label, options) => {
      if (!select) return;
      select.innerHTML = `<option value="">${escapeHTML(label)}</option>${options.map((option) => `<option value="${escapeHTML(option.value)}">${escapeHTML(option.label)}</option>`).join("")}`;
      select.disabled = false;
    };
    const matchesCategory = (event) => {
      if (!filters.category) return true;
      const category = CV_CATEGORIES.find((item) => item.value === filters.category);
      if (!category) return true;
      const eventCategory = String(event.categoria || "").trim();
      return eventCategory === category.label || category.aliases.includes(eventCategory);
    };
    const hasActiveFilters = () => Boolean(filters.city || filters.year || filters.category);
    const syncControls = () => {
      if (citySelect) citySelect.value = filters.city;
      if (yearSelect) yearSelect.value = filters.year;
      if (categorySelect) categorySelect.value = filters.category;
      if (clearButton) clearButton.disabled = !hasActiveFilters();
    };

    const renderEvents = () => {
      const filtered = events.filter((event) => {
        const cityMatch = matchesRegion(filters.city, event);
        const yearMatch = !filters.year || getEventYear(event) === filters.year;
        const categoryMatch = matchesCategory(event);
        return cityMatch && yearMatch && categoryMatch;
      });
      if (count) {
        count.textContent = hasActiveFilters()
          ? `${filtered.length} de ${events.length} ${events.length === 1 ? "evento" : "eventos"}`
          : `${events.length} ${events.length === 1 ? "evento" : "eventos"}`;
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
    if (clearButton) {
      clearButton.addEventListener("click", () => {
        filters.city = "";
        filters.year = "";
        filters.category = "";
        renderEvents();
      });
    }

    const load = async () => {
      grid.setAttribute("aria-busy", "true");
      renderSkeletons(grid, 4);
      try {
        const [cv, eventsData] = await Promise.all([
          fetchJSON(CONFIG.data.hojaDeVida, (data) => Boolean(data && typeof data === "object" && !Array.isArray(data))),
          fetchJSON(CONFIG.data.eventos, isEventsData)
        ]);
        const lead = document.getElementById("cvLead");
        if (lead && cv.descripcion) lead.textContent = cv.descripcion;
        document.querySelectorAll("[data-cv-canva]").forEach((link) => {
          if (cv.canvaUrl) link.href = cv.canvaUrl;
        });
        events = eventsData.eventos
          .filter((event) => event.enHojaDeVida !== false)
          .slice()
          .sort((a, b) => {
            const orderA = Number(a.orden) || 0;
            const orderB = Number(b.orden) || 0;
            return orderA - orderB || String(a.fecha).localeCompare(String(b.fecha));
          });
        const years = uniqueSorted(events.map(getEventYear), (a, b) => Number(b) - Number(a));
        populateOptions(citySelect, "Todas las ciudades", CV_REGIONS);
        populateSelect(yearSelect, "Todos los años", years);
        populateOptions(categorySelect, "Todas las categorías", CV_CATEGORIES);
        if (!CV_REGIONS.some((region) => region.value === filters.city)) filters.city = "";
        if (!years.includes(filters.year)) filters.year = "";
        if (!CV_CATEGORIES.some((category) => category.value === filters.category)) filters.category = "";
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

    load();
  };

  const isEspectraData = (data) => Boolean(
    data && Array.isArray(data.ediciones) && data.ediciones.length > 0 &&
    data.ediciones.every((item) => item && item.id && item.titulo && item.url)
  );

  const loadEspectra = async () => {
    const grid = document.getElementById("espectraGrid");
    if (!grid) return;
    grid.setAttribute("aria-busy", "true");
    renderSkeletons(grid, 3);
    try {
      const data = await fetchJSON(CONFIG.data.espectra, isEspectraData);
      const lead = document.getElementById("espectraLead");
      if (lead && data.descripcion) lead.textContent = data.descripcion;
      document.querySelectorAll("[data-espectra-site]").forEach((link) => {
        if (data.sitio) link.href = data.sitio;
      });
      const fragment = document.createDocumentFragment();
      data.ediciones.forEach((edition, index) => {
        const card = document.createElement("article");
        card.className = "espectra-card";
        card.dataset.reveal = "";
        card.style.transitionDelay = `${Math.min(index, 5) * 50}ms`;
        card.innerHTML = `
          <div class="espectra-card__head">
            <span class="badge badge--purple">${escapeHTML(edition.anio || "")}</span>
            <span class="espectra-card__index">${String(index + 1).padStart(2, "0")}</span>
          </div>
          <h3 class="espectra-card__title">${escapeHTML(edition.titulo)}</h3>
          ${edition.descripcion ? `<p class="espectra-card__desc">${escapeHTML(edition.descripcion)}</p>` : ""}
          <div class="espectra-card__actions">
            <a class="btn btn--ghost btn--sm" href="${escapeHTML(edition.url)}" target="_blank" rel="noopener noreferrer">Ver publicación</a>
          </div>
        `;
        fragment.appendChild(card);
      });
      grid.replaceChildren(fragment);
      grid.setAttribute("aria-busy", "false");
      observeReveals(grid);
    } catch (error) {
      grid.setAttribute("aria-busy", "false");
      renderState(grid, {
        type: "error",
        title: "No se pudieron cargar las publicaciones eSPECTRA",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: loadEspectra
      });
    }
  };

  loadActivities();
  initCV();
  loadEspectra();
})();
