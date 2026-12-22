(() => {
  "use strict";

  const { CONFIG, fetchJSON, escapeHTML, renderState, observeReveals } = window.Cumulo;

  const FALLBACK_THUMB = "assets/img/actividades/charlas-astronomia.png";
  const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  const isYouTubeData = (data) => Boolean(
    data && Array.isArray(data.videos) && data.videos.length > 0 &&
    data.videos.every((video) => video && video.id && video.titulo && video.categoria)
  );

  const formatDate = (iso) => {
    const parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso || "";
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
  };

  const initYouTube = () => {
    const grid = document.getElementById("youtubeGrid");
    const featured = document.getElementById("youtubeFeatured");
    const player = document.getElementById("youtubePlayer");
    const info = document.getElementById("youtubeInfo");
    const categoriesContainer = document.getElementById("youtubeCategories");
    const count = document.getElementById("youtubeCount");
    if (!grid || !featured || !player || !info) return;

    let videos = [];
    let categories = [];
    let channelUrl = CONFIG.links.youtube.url;
    let activeCategory = "Todas";
    let selectedId = null;

    const channelButton = document.querySelector("[data-youtube-channel]");

    const scrollPlayerIntoView = () => {
      const header = document.getElementById("siteHeader");
      const offset = (header ? header.offsetHeight : 0) + 16;
      const rect = player.getBoundingClientRect();
      if (rect.top < offset || rect.bottom > window.innerHeight) {
        const top = player.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: "smooth" });
      }
    };

    const renderPlayer = (video, autoplay = false) => {
      selectedId = video.id;
      if (autoplay) {
        player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0" title="${escapeHTML(video.titulo)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>`;
      } else {
        const thumb = `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`;
        player.innerHTML = `
          <button type="button" class="youtube-player__poster" style="background-image:url('${thumb}')" aria-label="Reproducir video: ${escapeHTML(video.titulo)}">
            <span class="youtube-player__play">${PLAY_ICON}</span>
          </button>
        `;
        const poster = player.querySelector(".youtube-player__poster");
        if (poster) poster.addEventListener("click", () => renderPlayer(video, true));
      }

      info.innerHTML = `
        <div class="youtube-info__meta">
          <span class="badge badge--yellow">${escapeHTML(video.categoria)}</span>
          ${video.fecha ? `<span>${escapeHTML(formatDate(video.fecha))}</span>` : ""}
          ${video.tipo ? `<span>· ${escapeHTML(video.tipo)}</span>` : ""}
        </div>
        <h3 class="youtube-info__title">${escapeHTML(video.titulo)}</h3>
        <p class="youtube-info__desc">${escapeHTML(video.descripcion || "Actividad de Cúmulo Sede Bogotá disponible en nuestro canal de YouTube.")}</p>
        <div class="youtube-info__actions">
          <a class="btn btn--primary btn--sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}" target="_blank" rel="noopener noreferrer">Ver en YouTube</a>
          <a class="btn btn--ghost btn--sm" href="${escapeHTML(channelUrl)}" target="_blank" rel="noopener noreferrer">Visitar el canal</a>
        </div>
      `;

      grid.querySelectorAll(".video-card").forEach((card) => {
        const active = card.dataset.videoId === selectedId;
        card.classList.toggle("is-active", active);
        card.setAttribute("aria-pressed", String(active));
      });
    };

    const selectVideo = (video, autoplay, shouldScroll = false) => {
      renderPlayer(video, autoplay);
      if (shouldScroll) scrollPlayerIntoView();
    };

    const renderCategories = () => {
      if (!categoriesContainer) return;
      const fragment = document.createDocumentFragment();
      categories.forEach((category) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `chip${category === activeCategory ? " is-active" : ""}`;
        button.textContent = category;
        button.setAttribute("aria-pressed", String(category === activeCategory));
        button.addEventListener("click", () => {
          activeCategory = category;
          renderCategories();
          renderGallery();
        });
        fragment.appendChild(button);
      });
      categoriesContainer.replaceChildren(fragment);
    };

    const renderGallery = () => {
      const filtered = activeCategory === "Todas"
        ? videos
        : videos.filter((video) => video.categoria === activeCategory);

      if (count) {
        count.textContent = `${filtered.length} ${filtered.length === 1 ? "video" : "videos"}`;
      }

      if (!filtered.length) {
        renderState(grid, {
          title: "Sin videos en esta categoría",
          message: "Selecciona otra categoría para explorar más contenidos."
        });
        return;
      }

      const fragment = document.createDocumentFragment();
      filtered.forEach((video, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `video-card${video.id === selectedId ? " is-active" : ""}`;
        card.dataset.videoId = video.id;
        card.dataset.reveal = "";
        card.style.transitionDelay = `${Math.min(index, 6) * 45}ms`;
        card.setAttribute("aria-pressed", String(video.id === selectedId));
        card.setAttribute("aria-label", `Reproducir: ${video.titulo}`);
        const thumb = `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`;
        card.innerHTML = `
          <span class="video-card__media">
            <img src="${thumb}" alt="Miniatura de ${escapeHTML(video.titulo)}" loading="lazy" width="480" height="360" onerror="this.onerror=null;this.src='${FALLBACK_THUMB}';">
            <span class="badge badge--purple">${escapeHTML(video.categoria)}</span>
            <span class="video-card__play">${PLAY_ICON}</span>
          </span>
          <span class="video-card__body">
            <span class="video-card__title">${escapeHTML(video.titulo)}</span>
            <span class="video-card__meta">${escapeHTML(formatDate(video.fecha))}${video.tipo ? ` · ${escapeHTML(video.tipo)}` : ""}</span>
          </span>
        `;
        card.addEventListener("click", () => selectVideo(video, true, true));
        fragment.appendChild(card);
      });
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

    const load = async () => {
      featured.classList.add("is-hidden");
      grid.setAttribute("aria-busy", "true");
      renderState(grid, { type: "loading", message: "Cargando videos…" });
      try {
        const data = await fetchJSON(CONFIG.data.charlas, isYouTubeData);
        videos = data.videos;
        channelUrl = data.canalUrl || CONFIG.links.youtube.url;
        if (channelButton) channelButton.href = channelUrl;
        categories = Array.isArray(data.categorias) && data.categorias.length
          ? data.categorias
          : ["Todas", ...new Set(videos.map((video) => video.categoria))];
        if (!categories.includes("Todas")) categories.unshift("Todas");
        const lead = document.getElementById("youtubeLead");
        if (lead && data.descripcion) lead.textContent = data.descripcion;
        featured.classList.remove("is-hidden");
        renderCategories();
        renderPlayer(videos[0], false);
        renderGallery();
        grid.setAttribute("aria-busy", "false");
      } catch (error) {
        grid.setAttribute("aria-busy", "false");
        renderState(grid, {
          type: "error",
          title: "No se pudieron cargar los videos",
          message: error.message,
          actionLabel: "Reintentar",
          onAction: load
        });
      }
    };

    load();
  };

  initYouTube();
})();
