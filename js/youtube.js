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

  const getElementText = (parent, tagName) => {
    const byName = parent.getElementsByTagName(tagName);
    if (byName && byName.length) return byName[0].textContent.trim();
    const byNs = parent.getElementsByTagNameNS("*", tagName);
    if (byNs && byNs.length) return byNs[0].textContent.trim();
    return "";
  };

  const parseXMLFeed = (xmlText) => {
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    if (doc.querySelector("parsererror")) {
      throw new Error("El feed RSS no contiene XML válido.");
    }
    const entries = Array.from(doc.getElementsByTagName("entry"));
    return entries.map((entry) => {
      let id = getElementText(entry, "videoId");
      if (!id) {
        const rawId = getElementText(entry, "id");
        const match = rawId.match(/yt:video:([\w-]+)/);
        if (match) id = match[1];
      }
      const title = getElementText(entry, "title");
      const published = getElementText(entry, "published") || getElementText(entry, "updated");
      const date = /^\d{4}-\d{2}-\d{2}/.test(published) ? published.slice(0, 10) : "";
      const mediaDescription = getElementText(entry, "media:description");
      return {
        id,
        titulo: title,
        fecha: date,
        descripcion: mediaDescription,
        tipo: "Video"
      };
    }).filter((item) => item.id && item.titulo);
  };

  const parseJSONFeed = (json) => {
    const items = Array.isArray(json)
      ? json
      : (Array.isArray(json?.items) ? json.items : (Array.isArray(json?.videos) ? json.videos : (Array.isArray(json?.entries) ? json.entries : [])));
    return items.map((item) => {
      let id = item.id || item.videoId || item.guid || item.link || "";
      if (typeof id === "string") {
        const match = id.match(/(?:yt:video:|v=|\/shorts\/|\/live\/|\/)([\w-]{11})/);
        if (match) id = match[1];
      }
      const title = item.titulo || item.title || "";
      const rawDate = item.fecha || item.published || item.publishedAt || item.uploadDate || item.pubDate || "";
      const dateMatch = String(rawDate).match(/^\d{4}-\d{2}-\d{2}/);
      return {
        id,
        titulo: title,
        fecha: dateMatch ? dateMatch[0] : "",
        categoria: item.categoria || "",
        descripcion: item.descripcion || item.description || "",
        tipo: item.tipo || "Video"
      };
    }).filter((item) => item.id && item.titulo);
  };

  const fetchFeedItems = async (data) => {
    const feedUrl = data.feedUrl || CONFIG.youtube.feedUrl;
    if (!feedUrl) return [];
    const proxy = data.feedProxyUrl !== undefined ? data.feedProxyUrl : CONFIG.youtube.feedProxyUrl;
    const fallback = data.feedFallbackUrl !== undefined ? data.feedFallbackUrl : CONFIG.youtube.feedFallbackUrl;
    const candidates = [feedUrl];
    if (/^https?:\/\//i.test(feedUrl)) {
      [proxy, fallback].forEach((template) => {
        if (!template) return;
        const candidate = template.includes("{url}") ? template.replace("{url}", encodeURIComponent(feedUrl)) : `${template}${encodeURIComponent(feedUrl)}`;
        if (!candidates.includes(candidate)) candidates.push(candidate);
      });
    }
    for (const candidate of candidates) {
      try {
        const response = await fetch(candidate, { cache: "no-store" });
        if (!response.ok) continue;
        const text = await response.text();
        const trimmed = text.trim();
        if (!trimmed) continue;
        const items = trimmed.startsWith("<") ? parseXMLFeed(trimmed) : parseJSONFeed(JSON.parse(trimmed));
        if (items.length) return items;
      } catch (error) {
        console.warn("No se pudo leer el feed de YouTube:", candidate, error.message);
      }
    }
    return [];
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
    let feedConfig = {};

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
      if (!video) return;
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
          ${video.tipo ? `<span>${video.fecha ? "· " : ""}${escapeHTML(video.tipo)}</span>` : ""}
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
        const meta = [formatDate(video.fecha), video.tipo].filter(Boolean).join(" · ");
        card.innerHTML = `
          <span class="video-card__media">
            <img src="${thumb}" alt="Miniatura de ${escapeHTML(video.titulo)}" loading="lazy" width="480" height="360" onerror="this.onerror=null;this.src='${FALLBACK_THUMB}';">
            <span class="badge badge--purple">${escapeHTML(video.categoria)}</span>
            <span class="video-card__play">${PLAY_ICON}</span>
          </span>
          <span class="video-card__body">
            <span class="video-card__title">${escapeHTML(video.titulo)}</span>
            ${meta ? `<span class="video-card__meta">${escapeHTML(meta)}</span>` : ""}
          </span>
        `;
        card.addEventListener("click", () => selectVideo(video, true, true));
        fragment.appendChild(card);
      });
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

    const rebuildCategories = () => {
      const unique = [...new Set(videos.map((video) => video.categoria).filter(Boolean))];
      categories = ["Todas", ...unique];
      if (activeCategory !== "Todas" && !categories.includes(activeCategory)) {
        activeCategory = "Todas";
      }
    };

    const applyFeedItems = (feedItems) => {
      if (!feedItems.length) return;
      const byId = new Map(videos.map((video) => [video.id, video]));
      const defaultCategory = feedConfig.feedCategory || "Actividades";
      let added = 0;
      feedItems.forEach((item) => {
        if (!item.id) return;
        const existing = byId.get(item.id);
        if (existing) {
          if (!existing.fecha && item.fecha) existing.fecha = item.fecha;
          if (!existing.descripcion && item.descripcion) existing.descripcion = item.descripcion;
          return;
        }
        const video = {
          id: item.id,
          titulo: item.titulo || "Video de Cúmulo",
          fecha: item.fecha || "",
          categoria: item.categoria || defaultCategory,
          tipo: item.tipo || "Video",
          descripcion: item.descripcion || "Video del canal de YouTube de Cúmulo Sede Bogotá.",
          url: `https://www.youtube.com/watch?v=${item.id}`
        };
        videos.push(video);
        byId.set(video.id, video);
        added += 1;
      });

      if (!added) {
        renderGallery();
        return;
      }

      videos.sort((a, b) => {
        const dateA = a.fecha || "";
        const dateB = b.fecha || "";
        if (dateA && dateB) return dateB.localeCompare(dateA);
        if (dateA) return -1;
        if (dateB) return 1;
        return 0;
      });

      const maxVideos = Number(feedConfig.maxVideos ?? CONFIG.youtube.maxVideos ?? 0);
      if (maxVideos > 0) videos = videos.slice(0, maxVideos);

      rebuildCategories();
      renderCategories();
      if (!videos.some((video) => video.id === selectedId)) {
        renderPlayer(videos[0], false);
      }
      renderGallery();
    };

    const loadFeed = async () => {
      try {
        const feedItems = await fetchFeedItems(feedConfig);
        applyFeedItems(feedItems);
      } catch (error) {
        console.warn("No se pudo actualizar el listado de YouTube con el feed:", error.message);
      }
    };

    const load = async () => {
      featured.classList.add("is-hidden");
      grid.setAttribute("aria-busy", "true");
      renderState(grid, { type: "loading", message: "Cargando videos…" });
      try {
        const data = await fetchJSON(CONFIG.data.charlas, isYouTubeData);
        feedConfig = data;
        videos = data.videos.slice();
        channelUrl = data.canalUrl || CONFIG.links.youtube.url;
        if (channelButton) channelButton.href = channelUrl;
        rebuildCategories();
        if (Array.isArray(data.categorias) && data.categorias.length) {
          const configured = data.categorias.includes("Todas") ? data.categorias : ["Todas", ...data.categorias];
          categories = [...new Set([...configured, ...categories])];
        }
        const lead = document.getElementById("youtubeLead");
        if (lead && data.descripcion) lead.textContent = data.descripcion;
        const maxVideos = Number(data.maxVideos ?? CONFIG.youtube.maxVideos ?? 0);
        if (maxVideos > 0) videos = videos.slice(0, maxVideos);
        featured.classList.remove("is-hidden");
        renderCategories();
        renderPlayer(videos[0], false);
        renderGallery();
        grid.setAttribute("aria-busy", "false");
        loadFeed();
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
