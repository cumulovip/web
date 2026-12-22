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
  const CV_STORAGE_KEY = "cumulo-hoja-de-vida";

  const formatEventDate = (iso) => {
    const parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso || "";
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!year || !month || !day) return iso;
    return `${day} ${MONTHS[month - 1] || ""} ${year}`;
  };

  const isActivitiesData = (data) => Boolean(
    data && Array.isArray(data.actividades) && data.actividades.length > 0 &&
    data.actividades.every((item) => item && item.id && item.titulo && item.descripcion && item.imagen)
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

  const isCVData = (data) => Boolean(
    data && typeof data === "object" &&
    typeof data.nombre === "string" && data.nombre.trim() &&
    Array.isArray(data.secciones) && data.secciones.length > 0
  );

  const renderCVSection = (section) => {
    const title = `<h4 class="cv-section__title">${escapeHTML(section.titulo || "")}</h4>`;
    if (section.tipo === "texto") {
      return `<section class="cv-section">${title}<p class="cv-section__text">${escapeHTML(section.contenido || "")}</p></section>`;
    }
    if (section.tipo === "lista") {
      const items = (section.items || []).map((item) => `<li>${escapeHTML(item)}</li>`).join("");
      return `<section class="cv-section">${title}<ul class="cv-list">${items}</ul></section>`;
    }
    if (section.tipo === "linea-tiempo") {
      const items = (section.items || []).map((item) => `
        <div class="cv-timeline__item">
          <span class="cv-timeline__date">${escapeHTML(item.fecha || "")}</span>
          <h5 class="cv-timeline__title">${escapeHTML(item.titulo || "")}</h5>
          <p class="cv-timeline__desc">${escapeHTML(item.descripcion || "")}</p>
        </div>
      `).join("");
      return `<section class="cv-section">${title}<div class="cv-timeline">${items}</div></section>`;
    }
    if (section.tipo === "enlaces") {
      const items = (section.items || []).map((item) => `
        <a class="btn btn--ghost btn--sm" href="${escapeHTML(item.url || "#")}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.etiqueta || item.url || "")}</a>
      `).join("");
      return `<section class="cv-section">${title}<div class="cv-links">${items}</div></section>`;
    }
    return `<section class="cv-section">${title}<p class="cv-section__text">${escapeHTML(JSON.stringify(section))}</p></section>`;
  };

  const renderCV = (data) => {
    const preview = document.getElementById("cvPreview");
    const canvaLinks = document.querySelectorAll("[data-cv-canva]");
    if (!preview) return;
    canvaLinks.forEach((link) => {
      if (data.canvaUrl) link.href = data.canvaUrl;
    });
    const facts = (data.datos || []).map((item) => `
      <div class="cv-data__item">
        <dt>${escapeHTML(item.etiqueta || "")}</dt>
        <dd>${escapeHTML(item.valor || "")}</dd>
      </div>
    `).join("");
    const sections = (data.secciones || []).map(renderCVSection).join("");
    preview.innerHTML = `
      <header class="cv-preview__header">
        <img src="assets/img/logo.png" alt="Logo de Cúmulo Sede Bogotá" width="72" height="72">
        <div>
          <h3 class="cv-preview__name">${escapeHTML(data.nombre)}</h3>
          <p class="cv-preview__role">${escapeHTML(data.titulo || "")}</p>
        </div>
      </header>
      <p class="cv-preview__summary">${escapeHTML(data.resumen || "")}</p>
      ${facts ? `<dl class="cv-data">${facts}</dl>` : ""}
      ${sections}
    `;
    observeReveals(preview);
  };

  const initCV = () => {
    const preview = document.getElementById("cvPreview");
    if (!preview) return;
    const editor = document.getElementById("cvEditor");
    const toggle = document.getElementById("cvEditToggle");
    const input = document.getElementById("cvEditorInput");
    const applyButton = document.getElementById("cvApply");
    const resetButton = document.getElementById("cvReset");
    const downloadButton = document.getElementById("cvDownload");
    const status = document.getElementById("cvEditorStatus");
    let baseData = null;
    let currentData = null;

    const setStatus = (message, type = "") => {
      if (!status) return;
      status.textContent = message;
      status.className = `cv-editor__status${type ? ` is-${type}` : ""}`;
    };

    const load = async () => {
      preview.innerHTML = '<div class="state-box"><span class="spinner" aria-hidden="true"></span><span>Cargando hoja de vida…</span></div>';
      try {
        baseData = await fetchJSON(CONFIG.data.hojaDeVida, isCVData);
        let data = baseData;
        let fromStorage = false;
        try {
          const stored = window.localStorage.getItem(CV_STORAGE_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (isCVData(parsed)) {
              data = parsed;
              fromStorage = true;
            }
          }
        } catch (storageError) {
          fromStorage = false;
        }
        currentData = data;
        renderCV(data);
        if (input) input.value = JSON.stringify(data, null, 2);
        setStatus(fromStorage ? "Mostrando una versión editada guardada en este navegador." : "");
      } catch (error) {
        renderState(preview, {
          type: "error",
          title: "No se pudo cargar la hoja de vida",
          message: error.message,
          actionLabel: "Reintentar",
          onAction: load
        });
      }
    };

    if (toggle && editor) {
      toggle.addEventListener("click", () => {
        const isHidden = editor.classList.toggle("is-hidden");
        toggle.setAttribute("aria-expanded", String(!isHidden));
        toggle.textContent = isHidden ? "Editar estructura" : "Cerrar editor";
        if (!isHidden && input) input.focus();
      });
    }

    if (applyButton && input) {
      applyButton.addEventListener("click", () => {
        try {
          const parsed = JSON.parse(input.value);
          if (!isCVData(parsed)) {
            throw new Error("La estructura debe incluir nombre y al menos una sección.");
          }
          currentData = parsed;
          try {
            window.localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(parsed));
          } catch (storageError) {
            setStatus("Cambios aplicados, pero no se pudieron guardar en este navegador.", "error");
            renderCV(parsed);
            return;
          }
          renderCV(parsed);
          setStatus("Cambios aplicados y guardados en este navegador.", "success");
        } catch (error) {
          setStatus(error instanceof SyntaxError ? "El JSON tiene un error de sintaxis. Revísalo e intenta de nuevo." : error.message, "error");
        }
      });
    }

    if (resetButton) {
      resetButton.addEventListener("click", () => {
        try {
          window.localStorage.removeItem(CV_STORAGE_KEY);
        } catch (storageError) {
          setStatus("No se pudo limpiar el almacenamiento local.", "error");
        }
        if (baseData) {
          currentData = baseData;
          renderCV(baseData);
          if (input) input.value = JSON.stringify(baseData, null, 2);
          setStatus("Contenido restaurado desde data/hoja-de-vida.json.", "success");
        }
      });
    }

    if (downloadButton) {
      downloadButton.addEventListener("click", () => {
        if (!currentData) return;
        const blob = new Blob([JSON.stringify(currentData, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "hoja-de-vida-cumulo.json";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        setStatus("Archivo JSON descargado.", "success");
      });
    }

    load();
  };

  const isEventsData = (data) => Boolean(
    data && Array.isArray(data.eventos) &&
    data.eventos.every((item) => item && item.id && item.titulo && item.fecha && item.categoria)
  );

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

    const createEventCard = (event, index) => {
      const card = document.createElement("article");
      card.className = "event-card";
      card.dataset.reveal = "";
      card.style.transitionDelay = `${Math.min(index, 5) * 50}ms`;
      card.innerHTML = `
        <div class="event-card__media">
          <img src="${escapeHTML(event.imagen || "assets/img/eventos/charla.png")}" alt="${escapeHTML(event.titulo)}" loading="lazy" width="1200" height="800">
        </div>
        <div class="event-card__body">
          <span class="event-card__date">${escapeHTML(formatEventDate(event.fecha))} · ${escapeHTML(event.categoria)}</span>
          <h3 class="event-card__title">${escapeHTML(event.titulo)}</h3>
          <p class="event-card__place">${escapeHTML([event.lugar, event.ciudad].filter(Boolean).join(" · "))}</p>
          <p class="event-card__desc">${escapeHTML(event.descripcion || "")}</p>
        </div>
      `;
      return card;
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
  initCV();
  initEvents();
})();
