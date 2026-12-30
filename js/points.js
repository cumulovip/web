(() => {
  "use strict";

  const profileMenu = document.getElementById("profileMenu");
  if (!profileMenu || !profileMenu.parentNode) return;

  const { escapeHTML, fetchPoints, registerPoint } = window.Cumulo;
  const CACHE_PREFIX = "cumulo-points-total:";
  const ACTION_LABELS = {
    inicio_sesion: "Inicio de sesión",
    primer_inicio_sesion: "Primer inicio de sesión",
    telefono: "Teléfono",
    asistencia: "Asistencia",
    inscripcion: "Inscripción",
    video: "Abrir por primera vez una grabación",
    libro: "Libro",
    compra_whatsapp: "Compra",
    logro: "Logro",
    navegacion: "Navegación",
    canje: "Canje"
  };
  const POINT_FILTERS = [
    { value: "all", label: "Todos" },
    { value: "navegacion", label: "Navegación" },
    { value: "participacion", label: "Participación" },
    { value: "retos", label: "Retos" }
  ];
  const REDEEM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13"/><path d="M3 12h18"/><path d="M12 8H8.5A2.5 2.5 0 1 1 11 5.5L12 8Z"/><path d="M12 8h3.5A2.5 2.5 0 1 0 13 5.5L12 8Z"/></svg>';
  const VIEW_NAVIGATION_KEYS = {
    portafolio: "portafolio_visitar",
    "hoja-de-vida": "hoja_vida_visitar",
    calendario: "eventos_visitar",
    charlas: "grabaciones_visitar",
    astrochaza: "productos_visitar",
    "libreria-virtual": "libreria_visitar"
  };

  const wrapper = document.createElement("div");
  wrapper.className = "points-menu";
  wrapper.id = "pointsMenu";
  wrapper.hidden = true;
  wrapper.innerHTML = `
    <button class="points-menu__toggle" id="pointsMenuToggle" type="button" aria-label="Ver tus puntos" aria-expanded="false" aria-controls="pointsMenuDropdown">
      <span class="points-menu__value" data-points-value>0</span>
      <span class="points-menu__unit">pts</span>
      <span class="points-menu__delta" data-points-delta hidden></span>
    </button>
    <div class="points-menu__dropdown" id="pointsMenuDropdown" hidden>
      <div class="points-panel__head">
        <div class="points-tabs" role="tablist" aria-label="Información de puntos">
          <button class="points-tab is-active" type="button" role="tab" id="pointsTabHistory" data-points-view="history" aria-selected="true" aria-controls="pointsPanelBody">Historial</button>
          <button class="points-tab" type="button" role="tab" id="pointsTabAchievements" data-points-view="achievements" aria-selected="false" aria-controls="pointsPanelBody" tabindex="-1">Pendientes</button>
          <button class="points-tab" type="button" role="tab" id="pointsTabRanking" data-points-view="ranking" aria-selected="false" aria-controls="pointsPanelBody" tabindex="-1">Ranking</button>
          <button class="points-tab points-tab--redeem" type="button" role="tab" id="pointsTabRedeem" data-points-view="redeem" aria-selected="false" aria-controls="pointsPanelBody" tabindex="-1">Redimir</button>
        </div>
        <button class="points-panel__close" type="button" data-points-close aria-label="Cerrar">×</button>
      </div>
      <div class="points-panel__body" id="pointsPanelBody" role="tabpanel" aria-labelledby="pointsTabHistory" data-points-content></div>
    </div>
  `;
  profileMenu.parentNode.insertBefore(wrapper, profileMenu.nextSibling);

  const toggle = wrapper.querySelector("#pointsMenuToggle");
  const valueEl = wrapper.querySelector("[data-points-value]");
  const deltaEl = wrapper.querySelector("[data-points-delta]");
  const dropdown = wrapper.querySelector("#pointsMenuDropdown");
  const content = wrapper.querySelector("[data-points-content]");

  const toastStack = document.createElement("div");
  toastStack.className = "points-toasts";
  toastStack.setAttribute("aria-live", "polite");
  toastStack.setAttribute("aria-atomic", "false");
  document.body.appendChild(toastStack);

  let currentProfile = null;
  let summary = null;
  let loading = false;
  let errorMessage = "";
  let view = "history";
  let historyFilter = "all";
  let achievementFilter = "all";
  let requestSerial = 0;
  let syncingEmail = "";
  let pendingSync = null;
  let welcomeDialog = null;
  let welcomeTimer = 0;
  let scrollScheduled = false;
  let displayedTotalOverride = null;
  let displayedTotalFloor = null;
  let pendingDelta = 0;
  let deltaFadeTimer = 0;
  let deltaFinalTimer = 0;
  const awardedOnce = new Set();
  const claimedNavigation = new Set();

  const readCachedTotal = (email) => {
    try {
      const value = localStorage.getItem(`${CACHE_PREFIX}${email}`);
      return value === null ? null : value;
    } catch (error) {
      return null;
    }
  };

  const writeCachedTotal = (email, total) => {
    try {
      localStorage.setItem(`${CACHE_PREFIX}${email}`, String(total));
    } catch (error) {
      // Sin almacenamiento local solo se muestra el valor de la sesión actual.
    }
  };

  const formatDate = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
    if (!match) return String(value || "");
    return `${match[3]}/${match[2]}/${match[1]}`;
  };

  const getActualTotal = () => {
    if (summary) return Number(summary.total) || 0;
    if (!currentProfile) return 0;
    const cached = readCachedTotal(currentProfile.email);
    return cached === null ? 0 : Number(cached) || 0;
  };

  const getTotalForDisplay = () => {
    if (displayedTotalOverride !== null) return displayedTotalOverride;
    const actual = getActualTotal();
    if (displayedTotalFloor !== null) {
      if (actual >= displayedTotalFloor) displayedTotalFloor = null;
      else return displayedTotalFloor;
    }
    return actual;
  };

  const resetPointsDelta = () => {
    if (deltaFadeTimer) window.clearTimeout(deltaFadeTimer);
    if (deltaFinalTimer) window.clearTimeout(deltaFinalTimer);
    deltaFadeTimer = 0;
    deltaFinalTimer = 0;
    displayedTotalOverride = null;
    displayedTotalFloor = null;
    pendingDelta = 0;
    if (deltaEl) {
      deltaEl.hidden = true;
      deltaEl.textContent = "";
      deltaEl.classList.remove("is-visible");
    }
  };

  const showPointsDelta = (amount) => {
    const value = Math.round(Number(amount));
    if (!Number.isFinite(value) || value <= 0 || !currentProfile) return;
    if (displayedTotalOverride === null) {
      const shown = Number(valueEl.textContent);
      displayedTotalOverride = Number.isFinite(shown) ? shown : getActualTotal();
    }
    pendingDelta += value;
    displayedTotalFloor = displayedTotalOverride + pendingDelta;
    if (deltaFadeTimer) window.clearTimeout(deltaFadeTimer);
    if (deltaFinalTimer) window.clearTimeout(deltaFinalTimer);
    deltaEl.textContent = `+${pendingDelta}`;
    deltaEl.hidden = false;
    deltaEl.classList.remove("is-visible");
    void deltaEl.offsetWidth;
    deltaEl.classList.add("is-visible");
    render();
    deltaFadeTimer = window.setTimeout(() => {
      deltaFadeTimer = 0;
      deltaEl.classList.remove("is-visible");
    }, 1450);
    deltaFinalTimer = window.setTimeout(() => {
      deltaFinalTimer = 0;
      displayedTotalOverride = null;
      pendingDelta = 0;
      deltaEl.hidden = true;
      deltaEl.textContent = "";
      deltaEl.classList.remove("is-visible");
      render();
    }, 1750);
  };

  const notifyAwarded = (pointsOrAwards, fallbackReason = "") => {
    const awards = Array.isArray(pointsOrAwards)
      ? pointsOrAwards.map((item) => ({
          points: item && (item.puntos != null ? item.puntos : item.points),
          reason: item ? String(item.motivo || item.reason || "").trim() : ""
        }))
      : [{ points: pointsOrAwards, reason: String(fallbackReason || "").trim() }];
    let totalAmount = 0;
    awards.forEach((award) => {
      const amount = Math.round(Number(award.points));
      if (!Number.isFinite(amount) || amount <= 0) return;
      totalAmount += amount;
      const reason = (award.reason || "participar en la página").replace(/[.!?]+$/, "");
      const isAchievement = /^(desbloquear el logro|logro)/i.test(reason);
      const toast = document.createElement("div");
      toast.className = `points-toast${isAchievement ? " is-achievement" : ""}`;
      toast.setAttribute("role", "status");
      toast.innerHTML = `
        <span class="points-toast__badge" aria-hidden="true">★</span>
        <span class="points-toast__info">
          <span class="points-toast__message">Ganaste ${escapeHTML(amount)} ${amount === 1 ? "punto" : "puntos"} por ${escapeHTML(reason)}.</span>
          <span class="points-toast__sub">Sigue navegando para ganar más.</span>
        </span>
        <span class="points-toast__points">+${escapeHTML(amount)}</span>
      `;
      toastStack.appendChild(toast);
      window.requestAnimationFrame(() => toast.classList.add("is-visible"));
      window.setTimeout(() => {
        toast.classList.remove("is-visible");
        window.setTimeout(() => toast.remove(), 240);
      }, 3200);
    });
    if (totalAmount > 0) showPointsDelta(totalAmount);
  };

  const notifyAwardResult = (result) => {
    if (!result) return;
    if (Array.isArray(result.awards) && result.awards.length) {
      notifyAwarded(result.awards);
    } else if (result.awarded) {
      notifyAwarded(result.awarded);
    }
  };

  const syncClaimedNavigation = () => {
    claimedNavigation.clear();
    const keys = summary && Array.isArray(summary.navegacion) ? summary.navegacion : [];
    keys.forEach((key) => {
      const normalized = String(key || "").trim().toLowerCase();
      if (normalized) claimedNavigation.add(normalized);
    });
  };

  const ensureWelcomeDialog = () => {
    if (welcomeDialog) return welcomeDialog;
    welcomeDialog = document.createElement("dialog");
    welcomeDialog.className = "profile-dialog points-welcome";
    welcomeDialog.innerHTML = `
      <div class="profile-dialog__panel points-welcome__panel">
        <header class="profile-dialog__header">
          <div>
            <p class="profile-dialog__eyebrow">Tus primeros puntos</p>
            <h2 class="profile-dialog__title">¡Bienvenido a Cúmulo!</h2>
          </div>
          <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-welcome-close>×</button>
        </header>
        <div class="points-welcome__body">
          <p class="points-welcome__lead">Ya ganaste tus <strong>primeros 1000 puntos</strong> por iniciar sesión.</p>
          <p>Ahora puedes sumar más puntos navegando por la página:</p>
          <ul class="points-welcome__list">
            <li>Visita las secciones del sitio.</li>
            <li>Gira las tarjetas de próximos eventos y de actividades del semillero.</li>
            <li>Abre grabaciones y descubre las playlists de Conferencias y Astrolecturas.</li>
            <li>Explora productos, agrega al carrito y abre sus detalles.</li>
            <li>Pasa las páginas del libro y comparte nuestras redes sociales.</li>
          </ul>
          <p>Canjea tus puntos por productos de Astrochaza (1 punto = 1 peso) o sigue sumando para alcanzar <strong>Cúmulo VIP</strong> y disfrutar de sus beneficios.</p>
          <button class="btn btn--primary btn--block" type="button" data-welcome-close>¡Entendido!</button>
        </div>
      </div>
    `;
    document.body.appendChild(welcomeDialog);
    const closeWelcome = () => {
      if (welcomeDialog && welcomeDialog.open) welcomeDialog.close();
    };
    welcomeDialog.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target === welcomeDialog || target.closest("[data-welcome-close]")) closeWelcome();
    });
    return welcomeDialog;
  };

  const showWelcome = () => {
    const dialog = ensureWelcomeDialog();
    if (dialog.open) return;
    if (typeof dialog.showModal === "function") {
      try {
        dialog.showModal();
      } catch (error) {
        dialog.setAttribute("open", "");
      }
    } else {
      dialog.setAttribute("open", "");
    }
  };

  const getActiveViewId = () => {
    const active = document.querySelector("[data-view].is-active");
    return active ? active.id : "";
  };

  const checkScrollRewards = () => {
    scrollScheduled = false;
    if (!currentProfile) return;
    const activeId = getActiveViewId();
    if (activeId === "portafolio") {
      const section = document.getElementById("portafolio");
      if (!section || section.hidden) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight + 4) awardNavigation("portafolio_final");
    } else if (activeId === "hoja-de-vida") {
      const section = document.getElementById("hoja-de-vida");
      const category = document.getElementById("cvCategory");
      const value = category ? category.value : "";
      if (!section || section.hidden || !value) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight + 4) {
        awardNavigation(`hoja_vida_categoria_final:${value}`);
      }
    }
  };

  const scheduleScrollCheck = () => {
    if (scrollScheduled) return;
    scrollScheduled = true;
    window.requestAnimationFrame(checkScrollRewards);
  };

  const rewardView = (id) => {
    if (!currentProfile) return;
    const viewId = id || getActiveViewId();
    const key = VIEW_NAVIGATION_KEYS[viewId];
    if (key) awardNavigation(key);
  };

  const formatPoints = (value) => {
    const number = Math.floor(Number(value) || 0);
    try {
      return number.toLocaleString("es-CO");
    } catch (error) {
      return String(number);
    }
  };

  const formatCOP = (value) => {
    const amount = Math.max(0, Math.floor(Number(value) || 0));
    try {
      return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
      }).format(amount);
    } catch (error) {
      return `$${amount.toLocaleString("es-CO")} COP`;
    }
  };

  const normalizeCategory = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const getHistoryCategory = (item) => {
    const explicit = normalizeCategory(item && item.categoria);
    if (POINT_FILTERS.some((filter) => filter.value === explicit)) return explicit;
    const action = String(item && item.accion || "").trim().toLowerCase();
    if (action === "video" || action.indexOf("cuestionario") >= 0 || action.indexOf("quiz") >= 0) return "retos";
    if (action === "navegacion" || action === "inicio_sesion" || action === "primer_inicio_sesion") return "navegacion";
    return "participacion";
  };

  const getAchievementCategory = (achievement) => {
    const explicit = normalizeCategory(achievement && achievement.categoria);
    if (POINT_FILTERS.some((filter) => filter.value === explicit)) return explicit;
    const group = normalizeCategory(achievement && achievement.grupo);
    if (group === "navegacion" || group === "racha") return "navegacion";
    if (group === "videos" || group === "retos") return "retos";
    return "participacion";
  };

  const renderFilterBar = (kind, activeFilter) => {
    const label = kind === "history" ? "Filtrar historial" : "Filtrar pendientes";
    return `
      <div class="points-filters" role="group" aria-label="${label}">
        ${POINT_FILTERS.map((filter) => `
          <button class="points-filter${filter.value === activeFilter ? " is-active" : ""}" type="button" data-points-filter-kind="${kind}" data-points-filter="${filter.value}" aria-pressed="${filter.value === activeFilter}">${filter.label}</button>
        `).join("")}
      </div>
    `;
  };

  const renderHistoryView = () => {
    const history = Array.isArray(summary.historial) ? summary.historial : [];
    const filteredHistory = history.filter((item) => historyFilter === "all" || getHistoryCategory(item) === historyFilter);
    const historyHTML = filteredHistory.length
      ? `<ul class="points-history">${filteredHistory.map((item) => {
          const isRedeem = String(item.accion || "").trim().toLowerCase() === "canje";
          const points = Number(item.puntos) || 0;
          return `
            <li class="points-history__item">
              <span class="points-history__icon" aria-hidden="true">${isRedeem ? "−" : "★"}</span>
              <span class="points-history__info">
                <span class="points-history__detail">${escapeHTML(item.detalle || ACTION_LABELS[item.accion] || "Puntos obtenidos")}</span>
                <span class="points-history__meta">${escapeHTML(ACTION_LABELS[item.accion] || "Puntos")} · ${escapeHTML(formatDate(item.fecha))}</span>
              </span>
              <span class="points-history__points">${points < 0 ? "−" : "+"}${escapeHTML(formatPoints(Math.abs(points)))}</span>
            </li>
          `;
        }).join("")}</ul>`
      : `<p class="points-empty">${historyFilter === "all"
          ? "Aún no tienes movimientos. Inicia sesión cada día, participa en eventos y abre grabaciones para sumar puntos."
          : "No tienes movimientos en esta categoría."}</p>`;
    const historyNote = summary.historialTotal > history.length
      ? `<p class="points-note">Mostrando los últimos ${history.length} de ${summary.historialTotal} movimientos.</p>`
      : "";

    return `
      <section class="points-section">
        ${renderFilterBar("history", historyFilter)}
        ${historyHTML}
        ${historyNote}
      </section>
    `;
  };

  const renderAchievementsView = () => {
    const achievements = Array.isArray(summary.logros) ? summary.logros : [];
    const pendingAchievements = achievements
      .filter((achievement) => !achievement.desbloqueado)
      .filter((achievement) => achievementFilter === "all" || getAchievementCategory(achievement) === achievementFilter)
      .sort((a, b) => Number(getAchievementCategory(b) === "navegacion") - Number(getAchievementCategory(a) === "navegacion"));
    const achievementsHTML = pendingAchievements.length
      ? `<ul class="points-achievements">${pendingAchievements.map((achievement) => `
          <li class="points-achievement">
            <span class="points-achievement__badge" aria-hidden="true">☆</span>
            <span class="points-achievement__info">
              <span class="points-achievement__name">${escapeHTML(achievement.nombre)}</span>
              <span class="points-achievement__progress">${escapeHTML(achievement.grupo)} · ${escapeHTML(achievement.progreso)}/${escapeHTML(achievement.meta)} ${escapeHTML(achievement.unidad)}</span>
            </span>
            <span class="points-achievement__points">+${escapeHTML(formatPoints(achievement.puntos))}</span>
          </li>
        `).join("")}</ul>`
      : `<p class="points-empty">${achievementFilter === "all"
          ? "No tienes logros pendientes por ahora."
          : "No tienes logros pendientes en esta categoría."}</p>`;

    return `
      <section class="points-section">
        ${renderFilterBar("achievements", achievementFilter)}
        ${achievementsHTML}
      </section>
    `;
  };

  const renderRankingView = () => {
    const ranking = summary.ranking || {};
    const top = Array.isArray(ranking.top) ? ranking.top.slice(0, 5) : [];
    const current = ranking.usuario || null;
    const rowsHTML = top.length
      ? top.map((entry) => `
          <li class="points-ranking-row${entry.esActual ? " is-current" : ""}">
            <span class="points-ranking-row__position">#${escapeHTML(entry.posicion)}</span>
            <span class="points-ranking-row__name">${escapeHTML(entry.usuario)}${entry.esActual ? '<span class="points-ranking-row__you">Tú</span>' : ""}</span>
            <span class="points-ranking-row__points">${escapeHTML(formatPoints(entry.puntos))} pts</span>
          </li>
        `).join("")
      : '<li class="points-empty">Aún no hay participantes en el ranking.</li>';
    const currentHTML = current
      ? `<div class="points-ranking-current">
          <span>Tu posición global</span>
          <strong>#${escapeHTML(current.posicion)} · ${escapeHTML(current.usuario)}</strong>
          <span>${escapeHTML(formatPoints(current.puntos))} pts</span>
        </div>`
      : '<div class="points-ranking-current"><span>Tu posición global</span><strong>Aún sin posición</strong></div>';

    return `
      <section class="points-section">
        <div class="points-section__head">
          <h3 class="points-section__title">Ranking global</h3>
          <p class="points-section__hint">Top 5</p>
        </div>
        <ol class="points-ranking-list">${rowsHTML}</ol>
        ${currentHTML}
      </section>
    `;
  };

  const renderRedeemView = () => {
    const available = Math.max(0, Math.floor(getActualTotal()));
    const value = formatCOP(available);
    return `
      <section class="points-section">
        <div class="points-redeem">
          <span class="points-redeem__badge" aria-hidden="true">${REDEEM_ICON}</span>
          <h3 class="points-redeem__title">Canjea tus puntos</h3>
          <p class="points-redeem__lead">Cada punto equivale a <strong>1 peso colombiano</strong>.</p>
          <p class="points-redeem__balance">Tienes <strong>${escapeHTML(formatPoints(available))} puntos</strong> para un descuento de hasta <strong>${escapeHTML(value)}</strong> en productos de Astrochaza.</p>
          <p class="points-redeem__hint">Agrega productos al carrito y los puntos disponibles se aplicarán automáticamente como descuento. El total a pagar se calcula antes de enviar el pedido por WhatsApp.</p>
          <button class="btn btn--primary btn--block" type="button" data-points-go-store>Ir a Astrochaza</button>
        </div>
      </section>
    `;
  };

  const renderPointsView = () => {
    if (loading && !summary) {
      return '<p class="points-state">Cargando tus puntos…</p>';
    }
    if (errorMessage && !summary) {
      return `
        <div class="points-state points-state--error">
          <p>${escapeHTML(errorMessage)}</p>
          <button class="btn btn--ghost btn--sm" type="button" data-points-retry>Reintentar</button>
        </div>
      `;
    }
    if (!summary) {
      return '<p class="points-state">Cargando tus puntos…</p>';
    }
    if (view === "achievements") return renderAchievementsView();
    if (view === "ranking") return renderRankingView();
    if (view === "redeem") return renderRedeemView();
    return renderHistoryView();
  };

  const renderTabs = () => {
    wrapper.querySelectorAll("[data-points-view]").forEach((tab) => {
      const active = tab.dataset.pointsView === view;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && tab.id) content.setAttribute("aria-labelledby", tab.id);
    });
  };

  const getAvailablePoints = () => (
    currentProfile ? Math.max(0, Math.floor(getActualTotal())) : 0
  );

  const emitPointsChange = () => {
    window.dispatchEvent(new CustomEvent("cumulo:points-change", {
      detail: {
        points: getAvailablePoints(),
        hasProfile: Boolean(currentProfile)
      }
    }));
  };

  const render = () => {
    if (!currentProfile) {
      wrapper.hidden = true;
      dropdown.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      wrapper.classList.remove("is-open");
      emitPointsChange();
      return;
    }
    const total = getTotalForDisplay();
    valueEl.textContent = formatPoints(total);
    if (summary) writeCachedTotal(currentProfile.email, summary.total);
    syncClaimedNavigation();
    renderTabs();
    content.innerHTML = renderPointsView();
    toggle.setAttribute("aria-label", `Ver tus puntos: ${formatPoints(total)}`);
    const hasPoints = getAvailablePoints() > 0;
    wrapper.hidden = !hasPoints;
    if (!hasPoints && !dropdown.hidden) {
      dropdown.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      wrapper.classList.remove("is-open");
    }
    emitPointsChange();
  };

  const refreshPoints = async ({ silent = false } = {}) => {
    if (!currentProfile) return;
    const email = currentProfile.email;
    const serial = ++requestSerial;
    loading = true;
    if (!silent) errorMessage = "";
    render();
    try {
      const data = await fetchPoints(email);
      if (serial !== requestSerial || !currentProfile || currentProfile.email !== email) return;
      summary = data;
      errorMessage = "";
      loading = false;
      render();
    } catch (error) {
      if (serial !== requestSerial || !currentProfile || currentProfile.email !== email) return;
      loading = false;
      if (!summary) errorMessage = error.message || "No se pudieron cargar tus puntos.";
      render();
    }
  };

  const syncProfile = async (profile) => {
    if (!profile) return;
    if (syncingEmail === profile.email) {
      pendingSync = profile;
      return;
    }
    syncingEmail = profile.email;
    const email = profile.email;
    const serial = ++requestSerial;
    if (!summary) {
      loading = true;
      render();
    }
    try {
      const result = await registerPoint({
        email,
        usuario: profile.username || "",
        tipo: "perfil"
      });
      if (serial !== requestSerial) return;
      if (!currentProfile || currentProfile.email !== email) return;
      if (result && result.puntos) {
        summary = result.puntos;
        errorMessage = "";
        writeCachedTotal(email, summary.total);
      }
      if (result && result.firstLogin) {
        if (welcomeTimer) window.clearTimeout(welcomeTimer);
        welcomeTimer = window.setTimeout(() => {
          welcomeTimer = 0;
          if (currentProfile && currentProfile.email === email) showWelcome();
        }, 3600);
      }
      notifyAwardResult(result);
    } catch (error) {
      console.error("No se pudieron sincronizar los puntos del perfil.", error);
      if (serial === requestSerial && !summary && currentProfile && currentProfile.email === email) {
        errorMessage = error.message || "No se pudieron cargar tus puntos.";
      }
    } finally {
      if (syncingEmail === email) syncingEmail = "";
      if (currentProfile && currentProfile.email === email) {
        loading = false;
        render();
      }
      if (pendingSync) {
        const pending = pendingSync;
        pendingSync = null;
        if (pending.email === email) syncProfile(pending);
      }
    }
  };

  const setOpen = (open) => {
    if (open && (!currentProfile || getAvailablePoints() <= 0)) {
      open = false;
    }
    dropdown.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    wrapper.classList.toggle("is-open", open);
    if (open) {
      view = "history";
      historyFilter = "all";
      achievementFilter = "all";
      render();
      refreshPoints();
    }
  };

  const applyProfile = (profile, { sync = true } = {}) => {
    const nextProfile = profile && profile.email
      ? {
          email: String(profile.email).trim().toLowerCase(),
          username: String(profile.username || profile.nombre || "").trim(),
          phone: String(profile.phone || profile.telefono || "").trim()
        }
      : null;
    if (!nextProfile) {
      currentProfile = null;
      summary = null;
      loading = false;
      errorMessage = "";
      view = "history";
      pendingSync = null;
      requestSerial += 1;
      awardedOnce.clear();
      claimedNavigation.clear();
      resetPointsDelta();
      if (welcomeTimer) {
        window.clearTimeout(welcomeTimer);
        welcomeTimer = 0;
      }
      if (welcomeDialog && welcomeDialog.open) welcomeDialog.close();
      wrapper.hidden = true;
      setOpen(false);
      emitPointsChange();
      return;
    }
    const changedEmail = !currentProfile || currentProfile.email !== nextProfile.email;
    currentProfile = nextProfile;
    if (changedEmail) {
      summary = null;
      errorMessage = "";
      loading = false;
      view = "history";
      requestSerial += 1;
      awardedOnce.clear();
      claimedNavigation.clear();
      resetPointsDelta();
      if (welcomeTimer) {
        window.clearTimeout(welcomeTimer);
        welcomeTimer = 0;
      }
    }
    render();
    if (sync) {
      syncProfile(nextProfile).then(() => {
        rewardView();
        scheduleScrollCheck();
      });
    } else {
      window.setTimeout(() => {
        rewardView();
        scheduleScrollCheck();
      }, 0);
    }
  };

  const awardPoint = async (payload = {}) => {
    const profile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : currentProfile;
    if (!profile || !profile.email) return null;
    const email = String(profile.email).trim().toLowerCase();
    const type = payload.tipo || "perfil";
    const onceKey = payload.onceKey || (
      type === "video" && payload.videoId ? `video:${payload.videoId}` :
      type === "libro" ? "libro" : ""
    );
    if (onceKey && awardedOnce.has(onceKey)) return null;
    if (onceKey) awardedOnce.add(onceKey);
    try {
      const result = await registerPoint({
        email,
        usuario: profile.username || profile.nombre || "",
        tipo: type,
        videoId: payload.videoId || "",
        titulo: payload.titulo || "",
        clave: payload.clave || "",
        puntos: payload.puntos || 0,
        detalle: payload.detalle || ""
      });
      const isCurrent = Boolean(currentProfile && currentProfile.email === email);
      if (result && result.puntos && isCurrent) {
        summary = result.puntos;
        loading = false;
        errorMessage = "";
      }
      if (isCurrent) notifyAwardResult(result);
      if (result && result.puntos && isCurrent) render();
      return result;
    } catch (error) {
      if (onceKey) awardedOnce.delete(onceKey);
      console.error("No se pudo registrar el punto.", error);
      return null;
    }
  };

  const awardNavigation = (key) => {
    const profile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : currentProfile;
    if (!profile || !profile.email) return Promise.resolve(null);
    const navigationKey = String(key || "").trim().toLowerCase();
    if (!navigationKey) return Promise.resolve(null);
    if (claimedNavigation.has(navigationKey) || awardedOnce.has(`nav:${navigationKey}`)) {
      return Promise.resolve(null);
    }
    return awardPoint({
      tipo: "navegacion",
      clave: navigationKey,
      onceKey: `nav:${navigationKey}`
    });
  };

  const redeemPoints = async (points, detalle = "") => {
    const profile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : currentProfile;
    if (!profile || !profile.email) throw new Error("Inicia sesión para canjear puntos.");
    const amount = Math.floor(Number(points) || 0);
    if (amount <= 0) throw new Error("La cantidad de puntos a canjear no es válida.");
    const email = String(profile.email).trim().toLowerCase();
    const result = await registerPoint({
      email,
      usuario: profile.username || profile.nombre || "",
      tipo: "canje",
      puntos: amount,
      detalle
    });
    const isCurrent = Boolean(currentProfile && currentProfile.email === email);
    if (result && result.puntos && isCurrent) {
      summary = result.puntos;
      errorMessage = "";
      writeCachedTotal(email, summary.total);
      render();
    }
    return result;
  };

  const refresh = () => {
    if (!currentProfile) return Promise.resolve(null);
    return refreshPoints({ silent: true });
  };

  toggle.addEventListener("click", () => {
    if (!currentProfile || getAvailablePoints() <= 0) return;
    const opening = dropdown.hidden;
    setOpen(opening);
    if (opening) awardNavigation("puntos_abrir");
  });

  dropdown.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-points-close]")) {
      setOpen(false);
      toggle.focus();
      return;
    }
    const filterButton = target.closest("[data-points-filter]");
    if (filterButton) {
      const kind = filterButton.dataset.pointsFilterKind;
      const value = filterButton.dataset.pointsFilter;
      if (!value) return;
      if (kind === "history" && historyFilter !== value) {
        historyFilter = value;
        render();
      } else if (kind === "achievements" && achievementFilter !== value) {
        achievementFilter = value;
        render();
      }
      return;
    }
    const tab = target.closest("[data-points-view]");
    if (tab) {
      const nextView = tab.dataset.pointsView;
      if (!nextView || nextView === view) return;
      view = nextView;
      if (view === "ranking") awardNavigation("ranking_abrir");
      render();
      return;
    }
    if (target.closest("[data-points-go-store]")) {
      setOpen(false);
      window.location.hash = "#astrochaza";
      return;
    }
    if (target.closest("[data-points-retry]")) {
      errorMessage = "";
      refreshPoints();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!dropdown.hidden && !wrapper.contains(event.target)) setOpen(false);
    if (!target || !currentProfile) return;
    if (target.closest("#profileMenuToggle")) awardNavigation("perfil_abrir");
    if (target.closest("#profilePassportLink")) awardNavigation("pasaporte_abrir");
    if (target.closest(".floating-whatsapp")) awardNavigation("whatsapp_abrir");
    const social = target.closest("[data-social-key]");
    if (social) {
      const key = String(social.dataset.socialKey || "").trim().toLowerCase();
      if (key) awardNavigation(`social:${key}`);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !dropdown.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener("cumulo:profile-change", (event) => {
    applyProfile(event.detail || null);
  });

  window.addEventListener("cumulo:view-change", (event) => {
    const id = event && event.detail ? event.detail.id : "";
    rewardView(id);
    window.setTimeout(scheduleScrollCheck, 350);
  });

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target && target.id === "cvCategory") window.setTimeout(scheduleScrollCheck, 400);
  });

  window.addEventListener("scroll", scheduleScrollCheck, { passive: true });
  window.addEventListener("resize", scheduleScrollCheck);

  document.querySelectorAll("a.book__download").forEach((link) => {
    link.addEventListener("click", () => {
      awardPoint({ tipo: "libro", titulo: "Astronomía al viento" });
    });
  });

  window.CumuloPoints = {
    awardPoint,
    awardNavigation,
    notifyAwarded,
    refresh,
    redeemPoints,
    getAvailablePoints,
    getSummary: () => summary,
    sync: () => (currentProfile ? syncProfile(currentProfile) : Promise.resolve())
  };

  const initialProfile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : null;
  applyProfile(initialProfile);
})();
