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
    logro: "Logro"
  };

  const wrapper = document.createElement("div");
  wrapper.className = "points-menu";
  wrapper.id = "pointsMenu";
  wrapper.hidden = true;
  wrapper.innerHTML = `
    <button class="points-menu__toggle" id="pointsMenuToggle" type="button" aria-label="Ver tus puntos" aria-expanded="false" aria-controls="pointsMenuDropdown">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.3l-5.8 3.06 1.1-6.46L2.6 9.32l6.5-.94L12 2.5z"/>
      </svg>
      <span class="points-menu__value" data-points-value>0</span>
    </button>
    <div class="points-menu__dropdown" id="pointsMenuDropdown" hidden>
      <div class="points-panel__head">
        <div>
          <p class="points-panel__eyebrow">Tus puntos</p>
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

  let currentProfile = null;
  let summary = null;
  let loading = false;
  let errorMessage = "";
  let view = "points";
  let requestSerial = 0;
  let syncingEmail = "";
  let pendingSync = null;
  const awardedOnce = new Set();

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
      <div class="points-panel__footer">
        <button class="btn btn--primary btn--sm points-panel__ranking-button" type="button" data-points-ranking>Ver ranking</button>
      </div>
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
    }
    render();
    if (sync) syncProfile(nextProfile);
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
        titulo: payload.titulo || ""
      });
      if (result && result.puntos && currentProfile && currentProfile.email === email) {
        summary = result.puntos;
        loading = false;
        errorMessage = "";
        render();
      }
      return result;
    } catch (error) {
      if (onceKey) awardedOnce.delete(onceKey);
      console.error("No se pudo registrar el punto.", error);
      return null;
    }
  };

  const refresh = () => {
    if (!currentProfile) return Promise.resolve(null);
    return refreshPoints({ silent: true });
  };

  toggle.addEventListener("click", () => {
    if (!currentProfile) return;
    setOpen(dropdown.hidden);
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
    if (!dropdown.hidden && !wrapper.contains(event.target)) setOpen(false);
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
    refresh,
    sync: () => (currentProfile ? syncProfile(currentProfile) : Promise.resolve())
  };

  const initialProfile = window.Cumulo.getCurrentProfile ? window.Cumulo.getCurrentProfile() : null;
  applyProfile(initialProfile);
})();
