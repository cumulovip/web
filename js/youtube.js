(() => {
  "use strict";

  const { CONFIG, fetchSheet, escapeHTML, renderState, observeReveals } = window.Cumulo;

  const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const TARGET_CATEGORIES = ["Conferencias", "Astrolecturas", "Divulgación"];
  const normalizeCategory = (category) => (
    TARGET_CATEGORIES.includes(category) ? category : "Divulgación"
  );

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

  const formatDuration = (raw) => {
    const text = String(raw || "").trim();
    if (/^\d+:\d{2}(?::\d{2})?$/.test(text)) return text;
    const match = text.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
    if (!match) return "";
    const hours = Number(match[1] || 0);
    const minutes = Number(match[2] || 0);
    const seconds = Number(match[3] || 0);
    if (!hours && !minutes && !seconds) return "";
    if (hours) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  const getViewCount = (raw) => {
    const digits = String(raw == null ? "" : raw).replace(/\D/g, "");
    const views = digits ? Number(digits) : 0;
    return Number.isFinite(views) ? views : 0;
  };

  const formatViews = (raw) => {
    const views = getViewCount(raw);
    return `${views.toLocaleString("es-CO")} ${views === 1 ? "vista" : "vistas"}`;
  };

  const sortVideosByViews = (list) => list.slice().sort((a, b) => {
    const viewsDiff = getViewCount(b.visualizaciones) - getViewCount(a.visualizaciones);
    if (viewsDiff) return viewsDiff;
    const dateA = String(a.fecha || "");
    const dateB = String(b.fecha || "");
    if (dateA && dateB && dateA !== dateB) return dateB.localeCompare(dateA);
    if (dateA && !dateB) return -1;
    if (!dateA && dateB) return 1;
    return String(a.titulo || "").localeCompare(String(b.titulo || ""), "es");
  });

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
      return {
        id,
        titulo: title,
        fecha: date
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
        categoria: item.categoria || ""
      };
    }).filter((item) => item.id && item.titulo);
  };

  const fetchFeedItems = async (data) => {
    const feedUrl = String(data.feedUrl || "").trim();
    if (!feedUrl) return [];
    const proxy = String(data.feedProxyUrl || "").trim();
    const fallback = String(data.feedFallbackUrl || "").trim();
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
    const categoriesContainer = document.getElementById("youtubeCategories");
    const count = document.getElementById("youtubeCount");
    const section = document.getElementById("charlas");
    if (!grid || !featured || !player || !section) return;

    let videos = [];
    let categories = [];
    let activeCategory = "Conferencias";
    let selectedId = null;
    const channelUrl = section.dataset.youtubeChannelUrl || CONFIG.links.youtube.url;
    const feedConfig = {
      channelId: section.dataset.youtubeChannelId || "",
      feedUrl: section.dataset.youtubeFeedUrl || "",
      feedProxyUrl: section.dataset.youtubeFeedProxyUrl || "",
      feedFallbackUrl: section.dataset.youtubeFeedFallbackUrl || "",
      maxVideos: Number(section.dataset.youtubeMaxVideos || 0)
    };

    const channelButton = document.querySelector("[data-youtube-channel]");
    if (channelButton) channelButton.href = channelUrl;

    const scrollPlayerIntoView = () => {
      const header = document.getElementById("siteHeader");
      const offset = (header ? header.offsetHeight : 0) + 16;
      const rect = player.getBoundingClientRect();
      if (rect.top < offset || rect.bottom > window.innerHeight) {
        player.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    const isMobileLayout = () => (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 760px)").matches
    );
    let inlinePlayer = null;
    const clearActiveVideo = () => {
      selectedId = null;
      grid.querySelectorAll(".video-card").forEach((card) => {
        card.classList.remove("is-active");
        card.setAttribute("aria-pressed", "false");
      });
    };
    const restoreInlinePlayer = () => {
      if (!inlinePlayer) return;
      const { shell, card, player: playingCard } = inlinePlayer;
      if (playingCard.parentNode === shell) shell.replaceChild(card, playingCard);
      else if (playingCard.parentNode) playingCard.parentNode.removeChild(playingCard);
      shell.classList.remove("video-card-shell--expanded");
      inlinePlayer = null;
    };
    const closeInlinePlayer = () => {
      restoreInlinePlayer();
      clearActiveVideo();
    };
    const closeFeaturedPlayer = () => {
      player.replaceChildren();
      featured.classList.remove("is-visible");
      featured.classList.add("is-hidden");
      clearActiveVideo();
    };
    const createCloseButton = (className, label) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.setAttribute("aria-label", label);
      button.title = label;
      button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      return button;
    };
    const renderInlinePlayer = (video, shell, card) => {
      restoreInlinePlayer();
      const expandToFullWidth = isMobileLayout() && grid.classList.contains("is-thumbnail-view");
      if (expandToFullWidth) shell.classList.add("video-card-shell--expanded");
      const startPlayback = () => {
        if (!shell.isConnected || card.parentNode !== shell) {
          shell.classList.remove("video-card-shell--expanded");
          return;
        }
        featured.classList.add("is-hidden");
        featured.classList.remove("is-visible");
        selectedId = video.id;
        const playingCard = document.createElement("div");
        playingCard.className = "video-card video-card--playing";
        playingCard.dataset.videoId = video.id;
        const media = document.createElement("span");
        media.className = "video-card__media";
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1`;
        iframe.title = video.titulo;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        media.appendChild(iframe);
        const closeButton = createCloseButton("video-card__close", "Cerrar video");
        closeButton.addEventListener("click", closeInlinePlayer);
        media.appendChild(closeButton);
        playingCard.appendChild(media);
        const body = card.querySelector(".video-card__body");
        if (body) playingCard.appendChild(body.cloneNode(true));
        shell.replaceChild(playingCard, card);
        inlinePlayer = { shell, card, player: playingCard };
        grid.querySelectorAll(".video-card.is-active").forEach((activeCard) => activeCard.classList.remove("is-active"));
        playingCard.classList.add("is-active");
        window.CumuloPoints?.awardPoint?.({ tipo: "video", videoId: video.id, titulo: video.titulo });
        window.CumuloPoints?.awardNavigation?.("grabaciones_reproducir");
      };
      if (expandToFullWidth) window.requestAnimationFrame(startPlayback);
      else startPlayback();
    };

    const renderPlayer = (video, autoplay = false) => {
      if (!video) return;
      selectedId = video.id;
      if (autoplay) {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1`;
        iframe.title = video.titulo;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        const requestPlay = () => {
          const target = iframe.contentWindow;
          if (!target) return;
          target.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
        };
        iframe.addEventListener("load", () => {
          requestPlay();
          window.setTimeout(requestPlay, 400);
        });
        const closeButton = createCloseButton("youtube-player__close", "Cerrar video");
        closeButton.addEventListener("click", closeFeaturedPlayer);
        player.replaceChildren(iframe, closeButton);
        requestPlay();
        window.CumuloPoints?.awardPoint?.({ tipo: "video", videoId: video.id, titulo: video.titulo });
        window.CumuloPoints?.awardNavigation?.("grabaciones_reproducir");
      } else {
        const thumb = video.miniatura || `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`;
        player.innerHTML = `
          <button type="button" class="youtube-player__poster" style="background-image:url('${thumb}')" aria-label="Reproducir video: ${escapeHTML(video.titulo)}">
            <span class="youtube-player__play">${PLAY_ICON}</span>
          </button>
        `;
        const poster = player.querySelector(".youtube-player__poster");
        if (poster) poster.addEventListener("click", () => renderPlayer(video, true));
      }

      grid.querySelectorAll(".video-card").forEach((card) => {
        const active = card.dataset.videoId === selectedId;
        card.classList.toggle("is-active", active);
        card.setAttribute("aria-pressed", String(active));
      });
    };

    const selectVideo = (video, autoplay, shouldScroll = false) => {
      featured.classList.remove("is-hidden");
      featured.classList.add("is-visible");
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
          const changed = activeCategory !== category;
          activeCategory = category;
          renderCategories();
          renderGallery();
          if (changed) {
            const navigation = category === "Astrolecturas"
              ? "grabaciones_playlist_astrolecturas"
              : category === "Divulgación"
                ? "grabaciones_playlist_divulgacion"
                : "";
            if (navigation) window.CumuloPoints?.awardNavigation?.(navigation);
          }
        });
        fragment.appendChild(button);
      });
      categoriesContainer.replaceChildren(fragment);
    };

    const renderGallery = () => {
      inlinePlayer = null;
      const filtered = videos.filter((video) => video.categoria === activeCategory);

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
        const shell = document.createElement("div");
        shell.className = "video-card-shell";
        const card = document.createElement("button");
        card.type = "button";
        card.className = `video-card${video.id === selectedId ? " is-active" : ""}`;
        card.dataset.videoId = video.id;
        card.dataset.reveal = "";
        card.style.transitionDelay = `${Math.min(index, 6) * 45}ms`;
        card.setAttribute("aria-pressed", String(video.id === selectedId));
        card.setAttribute("aria-label", `Reproducir: ${video.titulo}`);
        const thumb = video.miniatura || `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`;
        const duration = formatDuration(video.duracion);
        const dateText = formatDate(video.fecha);
        const viewsText = formatViews(video.visualizaciones);
        const stats = `<span class="video-card__stats"><span class="video-card__views">${escapeHTML(viewsText)}</span>${duration ? `<span class="video-card__duration">${escapeHTML(duration)}</span>` : ""}</span>`;
        const meta = [
          dateText ? `<span class="video-card__date">${escapeHTML(dateText)}</span>` : "",
          stats
        ].filter(Boolean).join('<span class="video-card__meta-sep" aria-hidden="true">·</span>');
        card.innerHTML = `
          <span class="video-card__media">
            <img src="${thumb}" alt="Miniatura de ${escapeHTML(video.titulo)}" loading="lazy" width="480" height="360" onerror="this.remove();">
            <span class="video-card__play">${PLAY_ICON}</span>
          </span>
          <span class="video-card__body">
            <span class="video-card__title">${escapeHTML(video.titulo)}</span>
            <span class="video-card__meta">${meta}</span>
            ${video.descripcion ? `<span class="video-card__description">${escapeHTML(video.descripcion)}</span>` : ""}
          </span>
        `;
        card.addEventListener("click", () => {
          if (isMobileLayout()) renderInlinePlayer(video, shell, card);
          else selectVideo(video, true, true);
        });
        shell.appendChild(card);
        window.CumuloAdmin.registerCard(shell, {
          sheet: "youtube",
          row: video._row,
          identity: video.id,
          values: video
        });
        fragment.appendChild(shell);
      });
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

    const rebuildCategories = () => {
      categories = [...TARGET_CATEGORIES];
      if (!categories.includes(activeCategory)) {
        activeCategory = "Conferencias";
      }
    };

    const applyFeedItems = (feedItems) => {
      if (!feedItems.length) return;
      const byId = new Map(videos.map((video) => [video.id, video]));
      let updated = false;
      feedItems.forEach((item) => {
        if (!item.id) return;
        const existing = byId.get(item.id);
        if (!existing) return;
        if (!existing.fecha && item.fecha) {
          existing.fecha = item.fecha;
          updated = true;
        }
      });

      if (!updated) return;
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
        const data = await fetchSheet("youtube", isYouTubeData);
        videos = sortVideosByViews(data.videos.map((video) => ({
          ...video,
          categoria: normalizeCategory(video.categoria)
        })));
        categories = [...TARGET_CATEGORIES];
        activeCategory = "Conferencias";
        const maxVideos = Number(feedConfig.maxVideos || 0);
        if (maxVideos > 0) videos = videos.slice(0, maxVideos);
        rebuildCategories();
        renderCategories();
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

    window.addEventListener("cumulo:content-updated", (event) => {
      if (event.detail && event.detail.sheet === "youtube") load();
    });
    load();
  };

  initYouTube();
})();
