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
    data.eventos.every((item) => item && item.id && item.titulo && item.fecha && item.categoria)
  );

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
        title: "No se pudo cargar el portafolio",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: loadActivities
      });
    }
  };

  const createEventCard = (event, index) => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    const dateText = event.fechaTexto || formatEventDate(event.fecha);
    const place = [event.lugar, event.ciudad].filter(Boolean).join(" · ");
    const detailUrl = `evento.html?id=${encodeURIComponent(event.id)}`;
    card.innerHTML = `
      <div class="event-card__media">
        <img src="${escapeHTML(event.imagen || FALLBACK_EVENT_IMAGE)}" alt="${escapeHTML(event.titulo)}" loading="lazy" width="1200" height="800" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">
      </div>
      <div class="event-card__body">
        <span class="event-card__date">${escapeHTML(dateText)} · ${escapeHTML(event.categoria)}</span>
        <h3 class="event-card__title">${escapeHTML(event.titulo)}</h3>
        ${place ? `<p class="event-card__place">${escapeHTML(place)}</p>` : ""}
        ${event.descripcion ? `<p class="event-card__desc">${escapeHTML(event.descripcion)}</p>` : ""}
        <div class="event-card__actions">
          <a class="btn btn--ghost btn--sm" href="${detailUrl}">Ver más</a>
        </div>
      </div>
    `;
    return card;
  };

  const loadCV = async () => {
    const grid = document.getElementById("cvEventsGrid");
    if (!grid) return;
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
      const events = eventsData.eventos
        .filter((event) => event.enHojaDeVida !== false)
        .slice()
        .sort((a, b) => {
          const orderA = Number(a.orden) || 0;
          const orderB = Number(b.orden) || 0;
          return orderA - orderB || String(a.fecha).localeCompare(String(b.fecha));
        });
      const fragment = document.createDocumentFragment();
      events.forEach((event, index) => fragment.appendChild(createEventCard(event, index)));
      grid.replaceChildren(fragment);
      grid.setAttribute("aria-busy", "false");
      observeReveals(grid);
    } catch (error) {
      grid.setAttribute("aria-busy", "false");
      renderState(grid, {
        type: "error",
        title: "No se pudo cargar la hoja de vida",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: loadCV
      });
    }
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

  const initEvents = () => {
    const grid = document.getElementById("eventsGrid");
    if (!grid) return;
    const categoriesContainer = document.getElementById("eventsCategories");
    const yearSelect = document.getElementById("eventsYear");
    const count = document.getElementById("eventsCount");
    let events = [];
    let activeCategory = "Todas";
    let activeYear = "Todos";

    const renderChips = () => {
      if (!categoriesContainer) return;
      const categories = ["Todas", ...new Set(events.map((event) => event.categoria))];
      const fragment = document.createDocumentFragment();
      categories.forEach((category) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `chip${category === activeCategory ? " is-active" : ""}`;
        button.textContent = category;
        button.setAttribute("aria-pressed", String(category === activeCategory));
        button.addEventListener("click", () => {
          activeCategory = category;
          renderChips();
          renderEvents();
        });
        fragment.appendChild(button);
      });
      categoriesContainer.replaceChildren(fragment);
    };

    const renderYears = () => {
      if (!yearSelect) return;
      const years = [...new Set(events.map((event) => String(event.fecha).slice(0, 4)))].sort((a, b) => b.localeCompare(a));
      yearSelect.innerHTML = `<option value="Todos">Todos los años</option>${years.map((year) => `<option value="${escapeHTML(year)}">${escapeHTML(year)}</option>`).join("")}`;
      yearSelect.value = activeYear;
    };

    const renderEvents = () => {
      const filtered = events.filter((event) => {
        const categoryMatch = activeCategory === "Todas" || event.categoria === activeCategory;
        const yearMatch = activeYear === "Todos" || String(event.fecha).startsWith(activeYear);
        return categoryMatch && yearMatch;
      });
      if (count) {
        count.textContent = `${filtered.length} ${filtered.length === 1 ? "evento" : "eventos"} encontrados`;
      }
      if (!filtered.length) {
        renderState(grid, {
          title: "Sin eventos para estos filtros",
          message: "Prueba seleccionando otra categoría o año."
        });
        return;
      }
      const fragment = document.createDocumentFragment();
      filtered.forEach((event, index) => fragment.appendChild(createEventCard(event, index)));
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

    const load = async () => {
      grid.setAttribute("aria-busy", "true");
      renderSkeletons(grid, 4);
      try {
        const data = await fetchJSON(CONFIG.data.eventos, isEventsData);
        events = data.eventos.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
        renderChips();
        renderYears();
        renderEvents();
        grid.setAttribute("aria-busy", "false");
      } catch (error) {
        grid.setAttribute("aria-busy", "false");
        renderState(grid, {
          type: "error",
          title: "No se pudo cargar la hoja de vida de eventos",
          message: error.message,
          actionLabel: "Reintentar",
          onAction: load
        });
      }
    };

    if (yearSelect) {
      yearSelect.addEventListener("change", () => {
        activeYear = yearSelect.value;
        renderEvents();
      });
    }

    load();
  };

  loadActivities();
  loadCV();
  loadEspectra();
  initEvents();
})();
