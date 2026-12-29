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
    video: "Video",
    libro: "Libro",
    compra_whatsapp: "Compra",
    logro: "Logro",
    navegacion: "Navegación"
  };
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
        <div>
          <div class="points-panel__title-row">
            <p class="points-panel__eyebrow">Tus puntos</p>
            <button class="points-panel__ranking-icon" type="button" data-points-ranking aria-label="Ver ranking" title="Ver ranking">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 20v-9h4v9"/>
                <path d="M10 20V4h4v16"/>
                <path d="M16 20v-6h4v6"/>
                <path d="M2 20h20"/>
              </svg>
            </button>
          </div>
          <p class="points-panel__total"><strong data-points-total>0</strong> pts</p>
        </div>
        <button class="points-panel__close" type="button" data-points-close aria-label="Cerrar">×</button>
      </div>
      <div class="points-panel__body" data-points-content></div>
    </div>
  `;
  profileMenu.parentNode.insertBefore(wrapper, profileMenu);

  const toggle = wrapper.querySelector("#pointsMenuToggle");
  const valueEl = wrapper.querySelector("[data-points-value]");
  const dropdown = wrapper.querySelector("#pointsMenuDropdown");
  const totalEl = wrapper.querySelector("[data-points-total]");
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
  let view = "points";
  let requestSerial = 0;
  let syncingEmail = "";
  let pendingSync = null;
  let welcomeDialog = null;
  let welcomeTimer = 0;
  let scrollScheduled = false;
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

  const getTotalForDisplay = () => {
    if (summary) return summary.total;
    if (!currentProfile) return 0;
    const cached = readCachedTotal(currentProfile.email);
    return cached === null ? 0 : Number(cached) || 0;
  };

  const notifyAwarded = (pointsOrAwards, fallbackReason = "") => {
    const awards = Array.isArray(pointsOrAwards)
      ? pointsOrAwards.map((item) => ({
          points: item && (item.puntos != null ? item.puntos : item.points),
          reason: item ? String(item.motivo || item.reason || "").trim() : ""
        }))
      : [{ points: pointsOrAwards, reason: String(fallbackReason || "").trim() }];
    awards.forEach((award) => {
      const amount = Math.round(Number(award.points));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const reason = (award.reason || "participar en la página").replace(/[.!?]+$/, "");
      const toast = document.createElement("div");
      toast.className = "points-toast";
      toast.setAttribute("role", "status");
      toast.textContent = `Ganaste ${amount} ${amount === 1 ? "punto" : "puntos"} por ${reason}. Sigue navegando para ganar más.`;
      toastStack.appendChild(toast);
      window.requestAnimationFrame(() => toast.classList.add("is-visible"));
      window.setTimeout(() => {
        toast.classList.remove("is-visible");
        window.setTimeout(() => toast.remove(), 240);
      }, 3200);
    });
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
          <p class="points-welcome__lead">Ya ganaste tus <strong>primeros 100 puntos</strong> por iniciar sesión.</p>
          <p>Ahora puedes sumar más puntos navegando por la página:</p>
          <ul class="points-welcome__list">
            <li>Visita las secciones del sitio.</li>
            <li>Gira las tarjetas de próximos eventos y de actividades del semillero.</li>
            <li>Reproduce videos y descubre las playlists de Astrolecturas y Divulgación.</li>
            <li>Explora productos, agrega al carrito y abre sus detalles.</li>
            <li>Pasa las páginas del libro y comparte nuestras redes sociales.</li>
          </ul>
          <p>Canjea tus puntos por productos de Astrochaza o sigue sumando para alcanzar <strong>Cúmulo VIP</strong> y disfrutar de sus beneficios.</p>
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

    const history = Array.isArray(summary.historial) ? summary.historial : [];
    const achievements = Array.isArray(summary.logros) ? summary.logros : [];
    const historyHTML = history.length
      ? `<ul class="points-history">${history.map((item) => `
          <li class="points-history__item">
            <span class="points-history__icon" aria-hidden="true">★</span>
            <span class="points-history__info">
              <span class="points-history__detail">${escapeHTML(item.detalle || ACTION_LABELS[item.accion] || "Puntos obtenidos")}</span>
              <span class="points-history__meta">${escapeHTML(ACTION_LABELS[item.accion] || "Puntos")} · ${escapeHTML(formatDate(item.fecha))}</span>
            </span>
            <span class="points-history__points">+${escapeHTML(item.puntos)}</span>
          </li>
        `).join("")}</ul>`
      : '<p class="points-empty">Aún no tienes movimientos. Inicia sesión cada día, participa en eventos y reproduce videos para sumar puntos.</p>';
    const historyNote = summary.historialTotal > history.length
      ? `<p class="points-note">Mostrando los últimos ${history.length} de ${summary.historialTotal} movimientos.</p>`
      : "";
    const achievementsHTML = achievements.length
      ? `<ul class="points-achievements">${achievements.map((achievement) => `
          <li class="points-achievement${achievement.desbloqueado ? " is-unlocked" : ""}">
            <span class="points-achievement__badge" aria-hidden="true">${achievement.desbloqueado ? "★" : "☆"}</span>
            <span class="points-achievement__info">
              <span class="points-achievement__name">${escapeHTML(achievement.nombre)}</span>
              <span class="points-achievement__progress">${escapeHTML(achievement.grupo)} · ${achievement.desbloqueado ? "Desbloqueado" : `${escapeHTML(achievement.progreso)}/${escapeHTML(achievement.meta)} ${escapeHTML(achievement.unidad)}`}</span>
            </span>
            <span class="points-achievement__points">+${escapeHTML(achievement.puntos)}</span>
          </li>
        `).join("")}</ul>`
      : '<p class="points-empty">Los logros aparecerán aquí cuando empieces a acumular puntos.</p>';

    return `
      <section class="points-section">
        <h3 class="points-section__title">Historial</h3>
        ${historyHTML}
        ${historyNote}
      </section>
      <section class="points-section">
        <h3 class="points-section__title">Logros</h3>
        ${achievementsHTML}
      </section>
    `;
  };

  const renderRankingView = () => {
    if (!summary) return renderPointsView();
    const ranking = summary.ranking || {};
    const top = Array.isArray(ranking.top) ? ranking.top : [];
    const current = ranking.usuario || null;
    const rowsHTML = top.length
      ? top.map((entry) => `
          <li class="points-ranking-row${entry.esActual ? " is-current" : ""}">
            <span class="points-ranking-row__position">#${escapeHTML(entry.posicion)}</span>
            <span class="points-ranking-row__name">${escapeHTML(entry.usuario)}${entry.esActual ? '<span class="points-ranking-row__you">Tú</span>' : ""}</span>
            <span class="points-ranking-row__points">${escapeHTML(entry.puntos)} pts</span>
          </li>
        `).join("")
      : '<li class="points-empty">Aún no hay participantes en el ranking.</li>';
    const currentHTML = current
      ? `<div class="points-ranking-current">
          <span>Tu posición global</span>
          <strong>#${escapeHTML(current.posicion)} · ${escapeHTML(current.usuario)}</strong>
          <span>${escapeHTML(current.puntos)} pts</span>
        </div>`
      : '<div class="points-ranking-current"><span>Tu posición global</span><strong>Aún sin posición</strong></div>';

    return `
      <section class="points-section">
        <div class="points-section__head">
          <h3 class="points-section__title">Ranking global</h3>
          <p class="points-section__hint">Top 10</p>
        </div>
        <ol class="points-ranking-list">${rowsHTML}</ol>
        ${currentHTML}
      </section>
      <div class="points-panel__footer">
        <button class="btn btn--ghost btn--sm points-panel__ranking-button" type="button" data-points-back>Volver a mis puntos</button>
      </div>
    `;
  };

  const render = () => {
    if (!currentProfile) return;
    const total = getTotalForDisplay();
    valueEl.textContent = String(total);
    totalEl.textContent = String(total);
    if (summary) writeCachedTotal(currentProfile.email, summary.total);
    syncClaimedNavigation();
    content.innerHTML = view === "ranking" ? renderRankingView() : renderPointsView();
    toggle.setAttribute("aria-label", `Ver tus puntos: ${total}`);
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
    dropdown.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    wrapper.classList.toggle("is-open", open);
    if (open) {
      view = "points";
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
      view = "points";
      pendingSync = null;
      requestSerial += 1;
      awardedOnce.clear();
      claimedNavigation.clear();
      if (welcomeTimer) {
        window.clearTimeout(welcomeTimer);
        welcomeTimer = 0;
      }
      if (welcomeDialog && welcomeDialog.open) welcomeDialog.close();
      wrapper.hidden = true;
      setOpen(false);
      return;
    }
    const changedEmail = !currentProfile || currentProfile.email !== nextProfile.email;
    currentProfile = nextProfile;
    wrapper.hidden = false;
    if (changedEmail) {
      summary = null;
      errorMessage = "";
      loading = false;
      view = "points";
      requestSerial += 1;
      awardedOnce.clear();
      claimedNavigation.clear();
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
        clave: payload.clave || ""
      });
      if (result && result.puntos && currentProfile && currentProfile.email === email) {
        summary = result.puntos;
        loading = false;
        errorMessage = "";
        render();
      }
      if (currentProfile && currentProfile.email === email) notifyAwardResult(result);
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
    if (target.closest("[data-points-ranking]")) {
      view = "ranking";
      awardNavigation("ranking_abrir");
      render();
      const backButton = dropdown.querySelector("[data-points-back]");
      if (backButton) backButton.focus();
      return;
    }
    if (target.closest("[data-points-back]")) {
      view = "points";
      render();
      const rankingButton = dropdown.querySelector("[data-points-ranking]");
      if (rankingButton) rankingButton.focus();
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

  const buyButton = document.getElementById("astrochazaCartBuy");
  if (buyButton) {
    buyButton.addEventListener("click", () => {
      if (buyButton.getAttribute("aria-disabled") === "true") return;
      awardPoint({ tipo: "compra_whatsapp" });
    });
  }

  window.CumuloPoints = {
    awardPoint,
    awardNavigation,
    notifyAwarded,
    refresh,
    sync: () => (currentProfile ? syncProfile(currentProfile) : Promise.resolve())
  };

  const initialProfile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : null;
  applyProfile(initialProfile);
})();
