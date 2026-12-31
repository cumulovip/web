(() => {
  "use strict";

  const profileMenu = document.getElementById("profileMenu");
  if (!profileMenu || !profileMenu.parentNode) return;

  const {
    escapeHTML,
    fetchPoints,
    registerPoint,
    requestRedemptionCode: requestRedemptionCodeRequest
  } = window.Cumulo;
  const CACHE_PREFIX = "cumulo-points-total:";
  const LOCAL_STATE_PREFIX = "cumulo-points-local:";
  const RANKING_POSITION_PREFIX = "cumulo-ranking-global:";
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
    canje: "Canje",
    penalizacion_inasistencia: "Penalización",
    reporte_error: "Reporte de error"
  };
  const POINT_FILTERS = [
    { value: "navegacion", label: "Navegación" },
    { value: "participacion", label: "Participación" },
    { value: "retos", label: "Retos" }
  ];
  const RANKING_FILTERS = [
    { value: "2027", label: "2027" },
    { value: "historico", label: "Histórico" }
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
    </button>
    <div class="points-menu__dropdown" id="pointsMenuDropdown" hidden>
      <div class="points-panel__head">
        <div class="points-tabs" role="tablist" aria-label="Información de puntos">
          <button class="points-tab is-active" type="button" role="tab" id="pointsTabHistory" data-points-view="history" aria-selected="true" aria-controls="pointsPanelBody">Historial</button>
          <button class="points-tab" type="button" role="tab" id="pointsTabAchievements" data-points-view="achievements" aria-selected="false" aria-controls="pointsPanelBody" tabindex="-1">Pendientes</button>
          <button class="points-tab" type="button" role="tab" id="pointsTabRanking" data-points-view="ranking" aria-selected="false" aria-controls="pointsPanelBody" tabindex="-1">Ranking</button>
          <button class="points-tab" type="button" role="tab" id="pointsTabRedeem" data-points-view="redeem" aria-selected="false" aria-controls="pointsPanelBody" tabindex="-1">Redimir</button>
        </div>
        <button class="points-panel__close" type="button" data-points-close aria-label="Cerrar">×</button>
      </div>
      <div class="points-panel__body" id="pointsPanelBody" role="tabpanel" aria-labelledby="pointsTabHistory" data-points-content></div>
    </div>
  `;
  profileMenu.parentNode.insertBefore(wrapper, profileMenu.nextSibling);

  const toggle = wrapper.querySelector("#pointsMenuToggle");
  const valueEl = wrapper.querySelector("[data-points-value]");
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
  let historyFilter = "navegacion";
  let achievementFilter = "navegacion";
  let rankingFilter = "2027";
  let requestSerial = 0;
  let syncingEmail = "";
  let pendingSync = null;
  let welcomeDialog = null;
  let welcomeTimer = 0;
  let scrollScheduled = false;
  let localState = { knownNavigation: [], pendingNavigation: [], navigationPoints: null };
  let navigationSyncingEmail = "";
  let navigationRetryTimer = 0;
  const awardedOnce = new Set();
  const claimedNavigation = new Set();

  const isRemovedNavigationKey = (value) => {
    const key = String(value || "").trim().toLowerCase();
    return key === "portafolio_final" || key.indexOf("hoja_vida_categoria_final:") === 0;
  };

  const createEmptyLocalState = () => ({
    knownNavigation: [],
    pendingNavigation: [],
    navigationPoints: null
  });

  const normalizeLocalState = (raw) => {
    const state = createEmptyLocalState();
    if (!raw || typeof raw !== "object") return state;
    const known = Array.isArray(raw.knownNavigation) ? raw.knownNavigation : [];
    known.forEach((value) => {
      const key = String(value || "").trim().toLowerCase();
      if (key && !isRemovedNavigationKey(key) && !state.knownNavigation.includes(key)) state.knownNavigation.push(key);
    });
    const pending = Array.isArray(raw.pendingNavigation) ? raw.pendingNavigation : [];
    pending.forEach((item) => {
      const key = String(item && (item.key || item.clave) || "").trim().toLowerCase();
      if (!key || isRemovedNavigationKey(key) || state.pendingNavigation.some((entry) => entry.key === key)) return;
      const points = Math.max(0, Math.round(Number(item && (item.points != null ? item.points : item.puntos)) || 0));
      state.pendingNavigation.push({ key, points });
      if (!state.knownNavigation.includes(key)) state.knownNavigation.push(key);
    });
    const navigationPoints = Number(raw.navigationPoints);
    if (Number.isFinite(navigationPoints) && navigationPoints > 0) {
      state.navigationPoints = Math.round(navigationPoints);
    }
    return state;
  };

  const readLocalState = (email) => {
    try {
      const raw = localStorage.getItem(`${LOCAL_STATE_PREFIX}${email}`);
      return raw ? normalizeLocalState(JSON.parse(raw)) : createEmptyLocalState();
    } catch (error) {
      return createEmptyLocalState();
    }
  };

  const writeLocalState = (email, state) => {
    try {
      localStorage.setItem(`${LOCAL_STATE_PREFIX}${email}`, JSON.stringify(state));
    } catch (error) {
      // Sin almacenamiento local los puntos se sincronizan igualmente con Apps Script.
    }
  };

  const getPendingNavigationPoints = () => (
    localState.pendingNavigation.reduce((sum, item) => sum + Math.max(0, Number(item.points) || 0), 0)
  );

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
    let base = 0;
    if (summary) {
      base = Number(summary.total) || 0;
    } else if (currentProfile) {
      const cached = readCachedTotal(currentProfile.email);
      base = cached === null ? 0 : Number(cached) || 0;
    }
    return base + getPendingNavigationPoints();
  };

  const getTotalForDisplay = () => getActualTotal();

  const resetPointsDelta = () => {};

  const showPointsDelta = () => {
    if (currentProfile) render();
  };

  const appendPointsToast = (toast, duration = 3200) => {
    toastStack.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add("is-visible"));
    window.setTimeout(() => {
      toast.classList.remove("is-visible");
      window.setTimeout(() => toast.remove(), 240);
    }, duration);
  };

  const notifyReportSubmitted = (points, motivo = "") => {
    const amount = Math.max(0, Math.round(Number(points) || 0));
    const explicitMessage = String(motivo || "").trim().replace(/[.!?]+$/, "");
    const toast = document.createElement("div");
    toast.className = "points-toast is-achievement";
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span class="points-toast__badge" aria-hidden="true">★</span>
      <span class="points-toast__info">
        <span class="points-toast__message">${explicitMessage ? `Reporte enviado. ${escapeHTML(explicitMessage)}.` : `Reporte enviado.${amount > 0 ? ` Ganaste ${escapeHTML(amount)} ${amount === 1 ? "punto" : "puntos"} por tu corrección.` : ""}`}</span>
        <span class="points-toast__sub">Gracias por ayudarnos a mejorar.</span>
      </span>
      ${amount > 0 ? `<span class="points-toast__points">+${escapeHTML(amount)}</span>` : ""}
    `;
    appendPointsToast(toast, 4200);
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
      const rawReason = String(award.reason || "").trim();
      const reason = (rawReason || "participar en la página").replace(/[.!?]+$/, "");
      const isAchievement = /^(desbloquear el logro|logro)/i.test(reason);
      const fullMessage = /^(?:ganaste|sumaste|obtuviste|recibiste|lograste|desbloqueaste|completaste|por\s)/i.test(rawReason) ||
        /\bpuntos?\b/i.test(rawReason);
      const message = fullMessage
        ? `${rawReason.replace(/[.!?]+$/, "")}.`
        : `Ganaste ${escapeHTML(amount)} ${amount === 1 ? "punto" : "puntos"} por ${escapeHTML(reason)}.`;
      const toast = document.createElement("div");
      toast.className = `points-toast${isAchievement ? " is-achievement" : ""}`;
      toast.setAttribute("role", "status");
      toast.innerHTML = `
        <span class="points-toast__badge" aria-hidden="true">★</span>
        <span class="points-toast__info">
          <span class="points-toast__message">${fullMessage ? escapeHTML(message) : message}</span>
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

  const appendRankingToast = (symbol, message, sub, variant) => {
    const toast = document.createElement("div");
    toast.className = `points-toast is-ranking is-ranking-${variant}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span class="points-toast__badge" aria-hidden="true">${escapeHTML(symbol)}</span>
      <span class="points-toast__info">
        <span class="points-toast__message">${escapeHTML(message)}</span>
        <span class="points-toast__sub">${escapeHTML(sub)}</span>
      </span>
    `;
    toastStack.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add("is-visible"));
    window.setTimeout(() => {
      toast.classList.remove("is-visible");
      window.setTimeout(() => toast.remove(), 240);
    }, 4200);
  };

  const readStoredRankingPosition = (email) => {
    try {
      const raw = localStorage.getItem(`${RANKING_POSITION_PREFIX}${email}`);
      if (raw === null || raw === "") return null;
      const value = Number(raw);
      return Number.isInteger(value) && value > 0 ? value : null;
    } catch (error) {
      return null;
    }
  };

  const writeStoredRankingPosition = (email, position) => {
    try {
      localStorage.setItem(`${RANKING_POSITION_PREFIX}${email}`, String(position));
    } catch (error) {
      // Sin almacenamiento local se omite el aviso de posición.
    }
  };

  const notifyRankingChange = () => {
    if (!currentProfile || !summary) return;
    const rankings = summary.rankings || {};
    const ranking = rankings.global || summary.ranking || {};
    const current = ranking.usuario || null;
    const position = Number(current && current.posicion) || 0;
    if (position <= 0) return;
    const email = String(currentProfile.email).toLowerCase();
    const previous = readStoredRankingPosition(email);
    if (previous === position) return;
    writeStoredRankingPosition(email, position);
    if (previous === null) {
      if (position <= 5) {
        appendRankingToast("★", `Entraste al Top 5 del ranking global`, `Ahora estás en el puesto #${position}. ¡Sigue sumando!`, "top");
      } else if (position <= 10) {
        appendRankingToast("★", "Entraste al Top 10 del ranking global", `Ahora estás en el puesto #${position}.`, "top");
      }
      return;
    }
    if (position <= 5 && previous <= 5) {
      if (position < previous) {
        appendRankingToast("↑", `Subiste al puesto #${position} del ranking global`, `Antes estabas en el puesto #${previous}.`, "up");
      } else {
        appendRankingToast("↓", `Bajaste al puesto #${position} del ranking global`, `Antes estabas en el puesto #${previous}.`, "down");
      }
    } else if (position <= 5 && previous > 5) {
      appendRankingToast("★", "Entraste al Top 5 del ranking global", `Ahora estás en el puesto #${position}. ¡Sigue sumando!`, "top");
    } else if (position <= 10 && previous > 10) {
      appendRankingToast("★", "Entraste al Top 10 del ranking global", `Ahora estás en el puesto #${position}.`, "top");
    }
  };

  const syncClaimedNavigation = () => {
    claimedNavigation.clear();
    localState.knownNavigation.forEach((key) => claimedNavigation.add(key));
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
    const label = kind === "history"
      ? "Filtrar historial"
      : kind === "ranking"
        ? "Filtrar ranking"
        : "Filtrar pendientes";
    const filters = kind === "ranking" ? RANKING_FILTERS : POINT_FILTERS;
    return `
      <div class="points-filters" role="group" aria-label="${label}">
        ${filters.map((filter) => `
          <button class="points-filter${filter.value === activeFilter ? " is-active" : ""}" type="button" data-points-filter-kind="${kind}" data-points-filter="${filter.value}" aria-pressed="${filter.value === activeFilter}">${filter.label}</button>
        `).join('<span class="points-filters__separator" aria-hidden="true">|</span>')}
      </div>
    `;
  };

  const renderHistoryView = () => {
    const history = Array.isArray(summary.historial) ? summary.historial : [];
    const filteredHistory = history.filter((item) => getHistoryCategory(item) === historyFilter);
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
      : `<p class="points-empty">${history.length
          ? "No tienes movimientos en esta categoría."
          : "Aún no tienes movimientos. Inicia sesión cada día, participa en eventos y abre grabaciones para sumar puntos."}</p>`;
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
    const pendingAll = achievements.filter((achievement) => !achievement.desbloqueado);
    const pendingAchievements = pendingAll
      .filter((achievement) => getAchievementCategory(achievement) === achievementFilter)
      .sort((a, b) => Number(getAchievementCategory(b) === "navegacion") - Number(getAchievementCategory(a) === "navegacion"));
    const achievementsHTML = pendingAchievements.length
      ? `<ul class="points-achievements">${pendingAchievements.map((achievement) => `
          <li class="points-achievement">
            <span class="points-achievement__badge" aria-hidden="true">☆</span>
            <span class="points-achievement__info">
              <span class="points-achievement__name">${escapeHTML(achievement.nombre)}</span>
              <span class="points-achievement__progress">${(achievement.tipo === "evento" || achievement.tipo === "fecha") && achievement.fecha
                ? `${escapeHTML(achievement.grupo)} · ${escapeHTML(formatDate(achievement.fecha))}`
                : `${escapeHTML(achievement.grupo)} · ${escapeHTML(achievement.progreso)}/${escapeHTML(achievement.meta)} ${escapeHTML(achievement.unidad)}`}</span>
            </span>
            <span class="points-achievement__points">+${escapeHTML(formatPoints(achievement.puntos))}</span>
          </li>
        `).join("")}</ul>`
      : `<p class="points-empty">${pendingAll.length
          ? "No tienes logros pendientes en esta categoría."
          : "No tienes logros pendientes por ahora."}</p>`;

    return `
      <section class="points-section">
        ${renderFilterBar("achievements", achievementFilter)}
        ${achievementsHTML}
      </section>
    `;
  };

  const renderRankingView = () => {
    const rankings = summary.rankings || {};
    const ranking = rankings[rankingFilter] || {};
    const top = Array.isArray(ranking.top) ? ranking.top.slice(0, 5) : [];
    const current = ranking.usuario || null;
    const currentInTop = top.some((entry) => entry.esActual);
    const currentPosition = current ? Number(current.posicion) || 0 : 0;
    const extraCurrentRow = current && !currentInTop && currentPosition > 5
      ? `
          <li class="points-ranking-row is-current points-ranking-row--extra">
            <span class="points-ranking-row__position">#${escapeHTML(current.posicion)}</span>
            <span class="points-ranking-row__name">${escapeHTML(current.usuario)}<span class="points-ranking-row__you">Tú</span></span>
            <span class="points-ranking-row__points">${escapeHTML(formatPoints(current.puntos))} pts</span>
          </li>
        `
      : "";
    const rowsHTML = top.length
      ? `${top.map((entry) => `
          <li class="points-ranking-row${entry.esActual ? " is-current" : ""}">
            <span class="points-ranking-row__position">#${escapeHTML(entry.posicion)}</span>
            <span class="points-ranking-row__name">${escapeHTML(entry.usuario)}${entry.esActual ? '<span class="points-ranking-row__you">Tú</span>' : ""}</span>
            <span class="points-ranking-row__points">${escapeHTML(formatPoints(entry.puntos))} pts</span>
          </li>
        `).join("")}${extraCurrentRow}`
      : `${extraCurrentRow || '<li class="points-empty">Aún no hay participantes en el ranking.</li>'}`;

    return `
      <section class="points-section">
        ${renderFilterBar("ranking", rankingFilter)}
        <ol class="points-ranking-list">${rowsHTML}</ol>
      </section>
    `;
  };

  const renderRedeemView = () => {
    const isAdmin = Boolean(
      window.Cumulo &&
      typeof window.Cumulo.isCurrentUserAdmin === "function" &&
      window.Cumulo.isCurrentUserAdmin()
    );
    const viaticos = Math.max(0, Math.round(Number(summary && summary.viaticos) || 0));
    const viaticosMarkup = isAdmin
      ? `<p class="points-redeem__viaticos"><strong>Tienes $${escapeHTML(formatPoints(viaticos))} de viáticos.</strong> Recuerda que puedes usar este saldo para las salidas de Cúmulo o puedes solicitar tu saldo cuando quieras a la Tesorería cuando lo necesites.</p>`
      : "";
    const redeemActionMarkup = '<a class="btn btn--primary btn--block points-redeem__action" href="#astrochaza" data-points-redeem-link>Ir a redimir mis puntos</a>';
    return `
      <section class="points-section">
        <div class="points-redeem">
          <span class="points-redeem__badge" aria-hidden="true">${REDEEM_ICON}</span>
          <h3 class="points-redeem__title">Canjea tus puntos</h3>
          <p class="points-redeem__lead">Cada punto equivale a <strong>1 peso colombiano</strong>.</p>
          ${viaticosMarkup}
          ${redeemActionMarkup}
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
    if (summary) {
      writeCachedTotal(currentProfile.email, summary.total);
      notifyRankingChange();
    }
    syncClaimedNavigation();
    renderTabs();
    content.innerHTML = renderPointsView();
    toggle.setAttribute("aria-label", `Ver tus puntos: ${formatPoints(total)}`);
    wrapper.hidden = false;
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
        syncPendingNavigations(email);
      }
      if (pendingSync) {
        const pending = pendingSync;
        pendingSync = null;
        if (pending.email === email) syncProfile(pending);
      }
    }
  };

  const setOpen = (open) => {
    if (open && !currentProfile) {
      open = false;
    }
    dropdown.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    wrapper.classList.toggle("is-open", open);
    if (open) {
      view = "history";
    historyFilter = "navegacion";
    achievementFilter = "navegacion";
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
      localState = createEmptyLocalState();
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
      localState = readLocalState(nextProfile.email);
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

  const getLocalNavigationRule = (key) => {
    const rules = summary && summary.navegacionReglas && typeof summary.navegacionReglas === "object"
      ? summary.navegacionReglas
      : null;
    if (!rules) return null;
    const normalized = String(key || "").trim().toLowerCase();
    return rules[normalized] || null;
  };

  const getNavigationPointsEstimate = (key) => {
    const rule = getLocalNavigationRule(key);
    if (rule && Number(rule.puntos) > 0) return Math.round(Number(rule.puntos));
    const saved = Number(localState.navigationPoints);
    if (Number.isFinite(saved) && saved > 0) return Math.round(saved);
    const history = summary && Array.isArray(summary.historial) ? summary.historial : [];
    const row = history.find((item) => (
      String(item && item.accion || "").trim().toLowerCase() === "navegacion" &&
      Number(item && item.puntos) > 0
    ));
    return row ? Math.round(Number(row.puntos)) : 10;
  };

  const getNavigationReason = (key) => {
    const rule = getLocalNavigationRule(key);
    const explicit = String(rule && rule.motivo || "").trim();
    if (explicit) return explicit;
    if (key.indexOf("social:") === 0) return `abrir ${key.slice(7)}`;
    if (key.indexOf("hoja_vida_categoria:") === 0) return "cambiar el filtro de categoría";
    const labels = {
      portafolio_visitar: "visitar el portafolio",
      hoja_vida_visitar: "visitar la Hoja de vida",
      eventos_visitar: "visitar los próximos eventos",
      grabaciones_visitar: "visitar las grabaciones",
      productos_visitar: "visitar los productos",
      libreria_visitar: "visitar la Librería virtual",
      puntos_abrir: "abrir tus puntos",
      ranking_abrir: "abrir el ranking",
      perfil_abrir: "abrir tu perfil",
      pasaporte_abrir: "abrir tu pasaporte",
      whatsapp_abrir: "abrir WhatsApp",
      hoja_vida_ficha: "abrir una ficha de la Hoja de vida",
      productos_abrir: "abrir un producto",
      productos_carrito: "abrir el carrito",
      productos_agregar: "agregar un producto al carrito"
    };
    return labels[key] || "navegar por la página";
  };

  const scheduleNavigationRetry = (email) => {
    if (navigationRetryTimer) return;
    navigationRetryTimer = window.setTimeout(() => {
      navigationRetryTimer = 0;
      if (currentProfile && currentProfile.email === email) syncPendingNavigations(email);
    }, 5000);
  };

  const syncPendingNavigations = async (email) => {
    if (!currentProfile || currentProfile.email !== email) return null;
    if (navigationSyncingEmail === email) return null;
    if (!localState.pendingNavigation.length) return null;
    navigationSyncingEmail = email;
    try {
      while (currentProfile && currentProfile.email === email && localState.pendingNavigation.length) {
        const item = localState.pendingNavigation[0];
        const key = item && item.key;
        if (!key) {
          localState.pendingNavigation.shift();
          writeLocalState(email, localState);
          continue;
        }
        let result;
        try {
          result = await registerPoint({
            email,
            usuario: currentProfile.username || currentProfile.nombre || "",
            tipo: "navegacion",
            clave: key
          });
        } catch (error) {
          console.error("No se pudo sincronizar el punto de navegación.", error);
          scheduleNavigationRetry(email);
          break;
        }
        if (!currentProfile || currentProfile.email !== email) break;
        localState.pendingNavigation = localState.pendingNavigation.filter((entry) => entry.key !== key);
        const awards = result && Array.isArray(result.awards) ? result.awards : [];
        const awardedPoints = awards.length
          ? Number(awards[0].puntos)
          : Number(result && result.awarded);
        if (Number.isFinite(awardedPoints) && awardedPoints > 0) {
          localState.navigationPoints = Math.round(awardedPoints);
        }
        if (result && result.puntos) {
          summary = result.puntos;
          loading = false;
          errorMessage = "";
        }
        writeLocalState(email, localState);
        render();
      }
    } finally {
      if (navigationSyncingEmail === email) navigationSyncingEmail = "";
    }
    return null;
  };

  const awardNavigation = (key) => {
    const profile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : currentProfile;
    if (!profile || !profile.email) return Promise.resolve(null);
    const email = String(profile.email).trim().toLowerCase();
    const navigationKey = String(key || "").trim().toLowerCase();
    if (!navigationKey || isRemovedNavigationKey(navigationKey)) return Promise.resolve(null);
    if (claimedNavigation.has(navigationKey) || awardedOnce.has(`nav:${navigationKey}`)) {
      return syncPendingNavigations(email);
    }
    const points = getNavigationPointsEstimate(navigationKey);
    const reason = getNavigationReason(navigationKey);
    claimedNavigation.add(navigationKey);
    awardedOnce.add(`nav:${navigationKey}`);
    if (!localState.knownNavigation.includes(navigationKey)) {
      localState.knownNavigation.push(navigationKey);
    }
    if (!localState.pendingNavigation.some((item) => item.key === navigationKey)) {
      localState.pendingNavigation.push({ key: navigationKey, points });
    }
    if (currentProfile && currentProfile.email === email) {
      writeLocalState(email, localState);
      notifyAwarded(points, reason);
    }
    return syncPendingNavigations(email);
  };

  const requestRedemptionCode = async (points, detalle = "") => {
    const profile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : currentProfile;
    if (!profile || !profile.email) throw new Error("Inicia sesión para canjear puntos.");
    const amount = Math.floor(Number(points) || 0);
    if (amount <= 0) throw new Error("La cantidad de puntos a canjear no es válida.");
    const email = String(profile.email).trim().toLowerCase();
    return requestRedemptionCodeRequest({
      email,
      usuario: profile.username || profile.nombre || "",
      points: amount,
      detalle
    });
  };

  const redeemPoints = requestRedemptionCode;

  const refresh = () => {
    if (!currentProfile) return Promise.resolve(null);
    return refreshPoints({ silent: true });
  };

  toggle.addEventListener("click", () => {
    if (!currentProfile) return;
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
    if (target.closest("[data-points-redeem-link]")) {
      event.preventDefault();
      setOpen(false);
      const productsSection = document.getElementById("astrochaza");
      if (window.location.hash !== "#astrochaza") window.location.hash = "astrochaza";
      else if (productsSection) productsSection.scrollIntoView({ behavior: "smooth", block: "start" });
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
      } else if (kind === "ranking" && rankingFilter !== value) {
        rankingFilter = value;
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
    if (target.closest("[data-points-retry]")) {
      errorMessage = "";
      refreshPoints();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    const clickInside = path.includes(wrapper) || wrapper.contains(event.target);
    if (!dropdown.hidden && !clickInside) setOpen(false);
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
  const syncPendingForProfile = () => {
    if (currentProfile) syncPendingNavigations(currentProfile.email);
  };
  window.addEventListener("online", syncPendingForProfile);
  window.addEventListener("focus", syncPendingForProfile);
  window.addEventListener("pagehide", syncPendingForProfile);
  window.addEventListener("cumulo:admin-status-changed", () => {
    if (currentProfile) render();
  });
  window.addEventListener("cumulo:admin-mode-changed", () => {
    if (currentProfile) render();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncPendingForProfile();
  });

  document.querySelectorAll("a.book__download").forEach((link) => {
    link.addEventListener("click", () => {
      awardPoint({ tipo: "libro", titulo: "Astronomía al viento" });
    });
  });

  window.CumuloPoints = {
    awardPoint,
    awardNavigation,
    notifyAwarded,
    notifyReportSubmitted,
    refresh,
    requestRedemptionCode,
    redeemPoints,
    getAvailablePoints,
    getSummary: () => summary,
    sync: () => (currentProfile ? syncProfile(currentProfile) : Promise.resolve())
  };

  const initialProfile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : null;
  applyProfile(initialProfile);
})();
