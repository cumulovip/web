(() => {
  "use strict";

  const {
    CONFIG,
    fetchJSON,
    escapeHTML,
    whatsappUrl,
    renderState,
    renderSkeletons,
    observeReveals
  } = window.Cumulo;

  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const FALLBACK_EVENT_IMAGE = "assets/img/eventos/charla.png";

  const formatEventDate = (iso) => {
    const parts = String(iso || "").split("-");
    if (parts.length === 3) {
      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const day = Number(parts[2]);
      if (year && month && day) {
        return `${day} ${MONTHS[month - 1] || ""} ${year}`;
      }
    }
    return iso || "";
  };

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
    const tags = (activity.etiquetas || []).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join("");
    const message = `Hola Cúmulo, me interesa la actividad "${activity.titulo}". ¿Podrían darme más información?`;
    card.innerHTML = `
      <div class="activity-card__media">
        <img src="${escapeHTML(activity.imagen)}" alt="${escapeHTML(activity.titulo)}" loading="lazy" width="1200" height="800">
        <span class="badge badge--yellow">${escapeHTML(activity.categoria || "Actividad")}</span>
        <span class="activity-card__index">${String(index + 1).padStart(2, "0")}</span>
      </div>
      <div class="activity-card__body">
        <h3 class="activity-card__title">${escapeHTML(activity.titulo)}</h3>
        <p class="activity-card__desc">${escapeHTML(activity.descripcion)}</p>
        ${tags ? `<div class="activity-card__tags">${tags}</div>` : ""}
        <div class="activity-card__meta">
          ${activity.idealPara ? `<span><strong>Ideal para:</strong> ${escapeHTML(activity.idealPara)}</span>` : ""}
          ${activity.duracion ? `<span><strong>Duración:</strong> ${escapeHTML(activity.duracion)}</span>` : ""}
        </div>
        <div class="activity-card__actions">
          <a class="btn btn--whatsapp btn--sm btn--block" href="${escapeHTML(whatsappUrl(message))}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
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

  const createEventCard = (event, index, activeFilters = {}) => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    const title = getEventTitle(event);
    const dateText = event.fechaTexto || formatEventDate(event.fecha);
    const year = getEventYear(event);
    const city = event.ciudad || "";
    const category = event.categoria || "";
    const detailUrl = `evento.html?id=${encodeURIComponent(event.id)}`;
    const tagButton = (type, value) => {
      if (!value) return "";
      const active = activeFilters[type] === value;
      return `<button class="event-tag${active ? " is-active" : ""}" type="button" data-filter="${type}" data-value="${escapeHTML(value)}" aria-pressed="${active}">${escapeHTML(value)}</button>`;
    };
    card.innerHTML = `
      <div class="event-card__media">
        <img src="${escapeHTML(event.imagen || FALLBACK_EVENT_IMAGE)}" alt="${escapeHTML(title)}" loading="lazy" width="1200" height="800" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
      </div>
      <div class="event-card__body">
        <span class="event-card__date">${escapeHTML(dateText)}</span>
        <h3 class="event-card__title">${escapeHTML(title)}</h3>
        ${event.lugar ? `<p class="event-card__place">${escapeHTML(event.lugar)}</p>` : ""}
        <div class="event-card__tags" aria-label="Etiquetas del evento">
          ${tagButton("city", city)}
          ${tagButton("year", year)}
          ${tagButton("category", category)}
        </div>
        ${event.descripcion ? `<p class="event-card__desc">${escapeHTML(event.descripcion)}</p>` : ""}
        <div class="event-card__actions">
          <a class="btn btn--ghost btn--sm" href="${detailUrl}">Ver más</a>
        </div>
      </div>
    `;
    return card;
  };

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

    const uniqueSorted = (values, compare) => [...new Set(values.filter(Boolean))].sort(compare);
    const populateSelect = (select, label, values) => {
      if (!select) return;
      select.innerHTML = `<option value="">${escapeHTML(label)}</option>${values.map((value) => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join("")}`;
      select.disabled = false;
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
        const cityMatch = !filters.city || event.ciudad === filters.city;
        const yearMatch = !filters.year || getEventYear(event) === filters.year;
        const categoryMatch = !filters.category || event.categoria === filters.category;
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
      filtered.forEach((event, index) => fragment.appendChild(createEventCard(event, index, filters)));
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

    const setFilter = (key, value) => {
      if (!(key in filters)) return;
      filters[key] = filters[key] === value ? "" : value;
      renderEvents();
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
    grid.addEventListener("click", (clickEvent) => {
      const tag = clickEvent.target.closest("[data-filter]");
      if (!tag || !grid.contains(tag)) return;
      setFilter(tag.dataset.filter, tag.dataset.value || "");
    });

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
        const cities = uniqueSorted(events.map((event) => event.ciudad), (a, b) => a.localeCompare(b, "es"));
        const years = uniqueSorted(events.map(getEventYear), (a, b) => Number(b) - Number(a));
        const categories = uniqueSorted(events.map((event) => event.categoria), (a, b) => a.localeCompare(b, "es"));
        populateSelect(citySelect, "Todas las ciudades", cities);
        populateSelect(yearSelect, "Todos los años", years);
        populateSelect(categorySelect, "Todas las categorías", categories);
        if (!cities.includes(filters.city)) filters.city = "";
        if (!years.includes(filters.year)) filters.year = "";
        if (!categories.includes(filters.category)) filters.category = "";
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
