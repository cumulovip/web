(() => {
  "use strict";

  const { CONFIG, fetchSheet, escapeHTML, renderState, observeReveals } = window.Cumulo;

  const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const PUBLIC_CATEGORIES = ["Conferencias", "Astrolecturas"];
  const ADMIN_CATEGORIES = ["VIP"];
  const ALL_COLLECTIONS = "Todas";
  const ASTRO_COLLECTIONS = ["Astronomía para dummies", "Terror y astronomía", "Navidad y astronomía", "Otras lecturas"];
  const VIP_COLLECTIONS = ["Domo", "Momentos", "Tutoriales", "Otros"];
  const isAdminMode = () => Boolean(window.CumuloAdmin && window.CumuloAdmin.enabled);
  const isAdminUser = () => Boolean(
    window.Cumulo &&
    typeof window.Cumulo.isCurrentUserAdmin === "function" &&
    window.Cumulo.isCurrentUserAdmin()
  );
  const canViewAdminCategories = () => isAdminMode() || isAdminUser();
  const normalizeCategory = (category) => {
    const value = String(category || "").trim();
    if (value === "Domo") return "VIP";
    return PUBLIC_CATEGORIES.concat(ADMIN_CATEGORIES).includes(value) ? value : "";
  };
  const getCollectionsForCategory = (category) => {
    if (category === "VIP") return VIP_COLLECTIONS;
    if (category === "Astrolecturas") return ASTRO_COLLECTIONS;
    return [];
  };
  const normalizeCollection = (collection, category, originalCategory = "") => {
    const value = String(collection || "").trim();
    if (category === "VIP") {
      if (VIP_COLLECTIONS.includes(value)) return value;
      return String(originalCategory || "").trim() === "Domo" ? "Domo" : "Otros";
    }
    if (category === "Astrolecturas") {
      return ASTRO_COLLECTIONS.includes(value) ? value : "";
    }
    return "";
  };
  const normalizeSearchText = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  const getSearchTokens = (value) => normalizeSearchText(value).split(/\s+/).filter(Boolean);

  const isYouTubeData = (data) => Boolean(
    data && Array.isArray(data.videos) && data.videos.length > 0 &&
    data.videos.every((video) => video && video.id && video.titulo)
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

  const getDurationSeconds = (raw) => {
    const text = formatDuration(raw);
    if (!text) return 0;
    return text.split(":").reduce((total, part) => total * 60 + Number(part || 0), 0);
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

  const getVideoDate = (video) => {
    const value = String(video && video.fecha || "").trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
  };

  const compareTitles = (a, b) => String(a.titulo || "")
    .localeCompare(String(b.titulo || ""), "es", { sensitivity: "base" });

  const compareVideosByViews = (a, b) => {
    const viewsDiff = getViewCount(b.visualizaciones) - getViewCount(a.visualizaciones);
    if (viewsDiff) return viewsDiff;
    const dateA = getVideoDate(a);
    const dateB = getVideoDate(b);
    if (dateA && dateB && dateA !== dateB) return dateB.localeCompare(dateA);
    if (dateA && !dateB) return -1;
    if (!dateA && dateB) return 1;
    return compareTitles(a, b);
  };

  const sortVideos = (list, sort) => {
    const sorted = list.slice();
    if (sort === "name-asc") {
      return sorted.sort((a, b) => compareTitles(a, b) || compareVideosByViews(a, b));
    }
    if (sort === "name-desc") {
      return sorted.sort((a, b) => compareTitles(b, a) || compareVideosByViews(a, b));
    }
    if (sort === "date-desc" || sort === "date-asc") {
      const newestFirst = sort === "date-desc";
      return sorted.sort((a, b) => {
        const dateA = getVideoDate(a);
        const dateB = getVideoDate(b);
        if (dateA && dateB && dateA !== dateB) {
          return newestFirst ? dateB.localeCompare(dateA) : dateA.localeCompare(dateB);
        }
        if (dateA && !dateB) return -1;
        if (!dateA && dateB) return 1;
        return compareVideosByViews(a, b);
      });
    }
    if (sort === "duration-desc" || sort === "duration-asc") {
      const shortestFirst = sort === "duration-asc";
      return sorted.sort((a, b) => {
        const durationA = getDurationSeconds(a.duracion);
        const durationB = getDurationSeconds(b.duracion);
        if (!durationA && !durationB) return compareVideosByViews(a, b);
        if (!durationA) return 1;
        if (!durationB) return -1;
        return (shortestFirst ? durationA - durationB : durationB - durationA) ||
          compareVideosByViews(a, b);
      });
    }
    return sorted.sort(compareVideosByViews);
  };

  const initYouTube = () => {
    const grid = document.getElementById("youtubeGrid");
    const featured = document.getElementById("youtubeFeatured");
    const player = document.getElementById("youtubePlayer");
    const categoriesContainer = document.getElementById("youtubeCategories");
    const collectionsContainer = document.getElementById("youtubeCollections");
    const sortSelect = document.getElementById("youtubeSort");
    const count = document.getElementById("youtubeCount");
    const searchInput = document.getElementById("youtubeSearch");
    const section = document.getElementById("charlas");
    if (!grid || !featured || !player || !section) return;

    let videos = [];
    let categories = [];
    let activeCategory = "";
    let activeCollection = ALL_COLLECTIONS;
    let selectedId = null;
    let playingId = null;
    const channelUrl = section.dataset.youtubeChannelUrl || CONFIG.links.youtube.url;
    const maxVideos = Number(section.dataset.youtubeMaxVideos || 0);
    const shortVideoIds = new Set();
    const shortProbeState = new Map();
    const isMomentosVideo = (video) => normalizeSearchText(video && video.coleccion) === "momentos";
    const getShortThumbnailUrl = (video) => `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/oar2.jpg`;
    const isShortMomentosVideo = (video) => Boolean(
      video &&
      isMomentosVideo(video) &&
      (shortVideoIds.has(video.id) || /\/shorts\//i.test(String(video.enlace || "")))
    );
    const applyShortCard = (card, video) => {
      if (!card || !video) return;
      card.classList.add("video-card--short");
      const image = card.querySelector(".video-card__media img");
      if (image) image.src = getShortThumbnailUrl(video);
    };
    const applyShortToOpenPlayer = (video) => {
      if (!video || selectedId !== video.id) return;
      player.classList.add("youtube-player--vertical");
      const poster = player.querySelector(".youtube-player__poster");
      if (poster) poster.style.backgroundImage = `url("${getShortThumbnailUrl(video)}")`;
    };
    const probeShortVideo = (video, card) => {
      if (!video || !isMomentosVideo(video)) return;
      if (isShortMomentosVideo(video)) {
        applyShortCard(card, video);
        return;
      }
      if (shortProbeState.has(video.id)) {
        if (shortProbeState.get(video.id)) applyShortCard(card, video);
        return;
      }
      shortProbeState.set(video.id, false);
      const probe = new Image();
      probe.onload = () => {
        const isVertical = probe.naturalHeight > probe.naturalWidth;
        shortProbeState.set(video.id, isVertical);
        if (!isVertical) return;
        shortVideoIds.add(video.id);
        grid.querySelectorAll(".video-card").forEach((existingCard) => {
          if (existingCard.dataset.videoId === video.id) applyShortCard(existingCard, video);
        });
        applyShortToOpenPlayer(video);
      };
      probe.onerror = () => shortProbeState.set(video.id, false);
      probe.src = getShortThumbnailUrl(video);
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
    const setQuizVisibility = (card, visible) => {
      if (!card) return;
      const quiz = card.querySelector("[data-video-quiz]");
      if (quiz) quiz.hidden = !visible;
    };
    const clearActiveVideo = () => {
      selectedId = null;
      playingId = null;
      grid.querySelectorAll(".video-card").forEach((card) => {
        card.classList.remove("is-active");
        card.setAttribute("aria-pressed", "false");
        setQuizVisibility(card, false);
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
      player.classList.remove("youtube-player--vertical");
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
      const isShortCard = card.classList.contains("video-card--short");
      const expandToFullWidth = isMobileLayout() && grid.classList.contains("is-thumbnail-view") && !isShortCard;
      if (expandToFullWidth) shell.classList.add("video-card-shell--expanded");
      const startPlayback = () => {
        if (!shell.isConnected || card.parentNode !== shell) {
          shell.classList.remove("video-card-shell--expanded");
          return;
        }
        featured.classList.add("is-hidden");
        featured.classList.remove("is-visible");
        selectedId = video.id;
        playingId = video.id;
        const playingCard = document.createElement("div");
        playingCard.className = `video-card video-card--playing${isShortCard ? " video-card--short" : ""}`;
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
        if (body) {
          const playingBody = body.cloneNode(true);
          setQuizVisibility(playingBody, true);
          playingCard.appendChild(playingBody);
        }
        shell.replaceChild(playingCard, card);
        inlinePlayer = { shell, card, player: playingCard };
        grid.querySelectorAll(".video-card.is-active").forEach((activeCard) => activeCard.classList.remove("is-active"));
        playingCard.classList.add("is-active");
        window.CumuloPoints?.awardPoint?.({ tipo: "video", videoId: video.id, titulo: video.titulo });
      };
      if (expandToFullWidth) window.requestAnimationFrame(startPlayback);
      else startPlayback();
    };

    const renderPlayer = (video, autoplay = false) => {
      if (!video) return;
      selectedId = video.id;
      playingId = autoplay ? video.id : null;
      const shortPresentation = isShortMomentosVideo(video);
      player.classList.toggle("youtube-player--vertical", shortPresentation);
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
      } else {
        const thumb = shortPresentation
          ? getShortThumbnailUrl(video)
          : (video.miniatura || `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/hqdefault.jpg`);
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
        setQuizVisibility(card, Boolean(active && autoplay));
      });
    };

    const selectVideo = (video, autoplay, shouldScroll = false) => {
      featured.classList.remove("is-hidden");
      featured.classList.add("is-visible");
      renderPlayer(video, autoplay);
      if (shouldScroll) scrollPlayerIntoView();
    };

    const getAvailableCategories = () => [
      ...PUBLIC_CATEGORIES,
      ...(canViewAdminCategories() ? ADMIN_CATEGORIES : [])
    ];

    const rebuildCategories = () => {
      categories = getAvailableCategories();
      if (activeCategory && !categories.includes(activeCategory)) {
        activeCategory = "";
        activeCollection = ALL_COLLECTIONS;
      }
      if (!getCollectionsForCategory(activeCategory).includes(activeCollection)) {
        activeCollection = ALL_COLLECTIONS;
      }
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
          const selecting = activeCategory !== category;
          activeCategory = selecting ? category : "";
          activeCollection = ALL_COLLECTIONS;
          if (selecting && category === "VIP" && sortSelect) {
            sortSelect.value = "name-asc";
          }
          renderCategories();
          renderCollections();
          renderGallery();
          if (selecting && category === "Astrolecturas") {
            window.CumuloPoints?.awardNavigation?.("grabaciones_playlist_astrolecturas");
          }
        });
        fragment.appendChild(button);
      });
      categoriesContainer.replaceChildren(fragment);
    };

    const renderCollections = () => {
      if (!collectionsContainer) return;
      const collections = getCollectionsForCategory(activeCategory);
      const visible = collections.length > 0;
      collectionsContainer.hidden = !visible;
      if (!visible) {
        collectionsContainer.replaceChildren();
        return;
      }
      const fragment = document.createDocumentFragment();
      [ALL_COLLECTIONS, ...collections].forEach((collection) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `chip${collection === activeCollection ? " is-active" : ""}`;
        button.textContent = collection;
        button.setAttribute("aria-pressed", String(collection === activeCollection));
        button.addEventListener("click", () => {
          if (activeCollection === collection) return;
          activeCollection = collection;
          renderCollections();
          renderGallery();
        });
        fragment.appendChild(button);
      });
      collectionsContainer.replaceChildren(fragment);
    };

    const renderGallery = () => {
      if (inlinePlayer) closeInlinePlayer();
      const tokens = getSearchTokens(searchInput ? searchInput.value : "");
      const sort = sortSelect ? sortSelect.value : "views-desc";
      const visibleVideos = videos.filter((video) => {
        const visibleCategory = activeCategory
          ? canViewAdminCategories() || PUBLIC_CATEGORIES.includes(video.categoria)
          : PUBLIC_CATEGORIES.includes(video.categoria);
        if (!visibleCategory) return false;
        if (activeCategory && video.categoria !== activeCategory) return false;
        return true;
      });
      const filtered = sortVideos(visibleVideos.filter((video) => {
        if (activeCollection !== ALL_COLLECTIONS && video.coleccion !== activeCollection) return false;
        if (!tokens.length) return true;
        const haystack = normalizeSearchText([video.titulo, video.descripcion, video.fecha, video.coleccion].join(" "));
        return tokens.every((token) => haystack.includes(token));
      }), sort);

      if (count) {
        count.textContent = `${filtered.length} ${filtered.length === 1 ? "video" : "videos"}`;
      }

      if (!filtered.length) {
        const hasSearch = tokens.length > 0;
        const hasCollection = getCollectionsForCategory(activeCategory).length > 0 &&
          activeCollection !== ALL_COLLECTIONS;
        renderState(grid, {
          title: hasSearch
            ? "Sin videos para tu búsqueda"
            : hasCollection
              ? "Sin videos en esta colección"
              : activeCategory
                ? "Sin videos en esta categoría"
                : "Sin videos disponibles",
          message: hasSearch
            ? "Prueba con otro término o cambia de categoría."
            : hasCollection
              ? "Elige otra colección o vuelve a Todas."
              : activeCategory
                ? "Selecciona otra categoría para explorar más contenidos."
                : "Vuelve más tarde para descubrir nuevas grabaciones."
        });
        return;
      }

      const fragment = document.createDocumentFragment();
      filtered.forEach((video, index) => {
        const shell = document.createElement("div");
        shell.className = "video-card-shell";
        const card = document.createElement("article");
        card.className = `video-card${video.id === selectedId ? " is-active" : ""}`;
        card.tabIndex = 0;
        card.setAttribute("role", "button");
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
            <button class="video-card__quiz" type="button" data-video-quiz="${escapeHTML(video.id)}"${video.id === playingId ? "" : " hidden"}>Responde el cuestionario y gana puntos</button>
          </span>
        `;
        probeShortVideo(video, card);
        card.addEventListener("click", (event) => {
          const target = event.target instanceof Element ? event.target : null;
          if (target && target.closest("[data-video-quiz]")) return;
          if (isMobileLayout()) renderInlinePlayer(video, shell, card);
          else selectVideo(video, true, true);
        });
        card.addEventListener("keydown", (event) => {
          if (event.target !== card) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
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

    grid.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const quizButton = target ? target.closest("[data-video-quiz]") : null;
      if (!quizButton || !grid.contains(quizButton)) return;
      event.preventDefault();
      event.stopPropagation();
      const videoId = String(quizButton.dataset.videoQuiz || "").trim();
      const video = videos.find((item) => item.id === videoId);
      if (!video) return;
      window.Cumulo.openQuizDialog({
        kind: "video",
        referenceId: video.id,
        referenceTitle: video.titulo,
        title: "Cuestionario del video",
        question: "Escribe a continuación en mínimo 50 palabras qué aprendiste en este video y cómo lo mencionaron.",
        warning: "Tu respuesta se evaluará y si notamos que es trampa te quitaremos los puntos."
      });
    });

    if (searchInput) {
      const updateSearch = () => {
        renderGallery();
        if (String(searchInput.value || "").trim()) {
          window.CumuloPoints?.awardNavigation?.("grabaciones_buscar");
        }
      };
      searchInput.addEventListener("input", updateSearch);
      searchInput.addEventListener("search", updateSearch);
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", renderGallery);
    }

    const load = async () => {
      featured.classList.add("is-hidden");
      if (inlinePlayer) closeInlinePlayer();
      grid.setAttribute("aria-busy", "true");
      renderState(grid, { type: "loading", message: "Cargando videos…" });
      try {
        const data = await fetchSheet("youtube", isYouTubeData);
        const normalizedVideos = data.videos.map((video) => {
          const originalCategory = video.categoria;
          const categoria = normalizeCategory(originalCategory);
          return {
            ...video,
            categoria,
            coleccion: normalizeCollection(video.coleccion, categoria, originalCategory)
          };
        }).filter((video) => video.categoria);
        videos = maxVideos > 0
          ? sortVideos(normalizedVideos, "views-desc").slice(0, maxVideos)
          : normalizedVideos;
        activeCategory = "";
        activeCollection = ALL_COLLECTIONS;
        rebuildCategories();
        renderCategories();
        renderCollections();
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

    window.addEventListener("cumulo:content-updated", (event) => {
      if (event.detail && event.detail.sheet === "youtube") load();
    });
    const refreshAdminVisibility = () => {
      const activeVideo = videos.find((video) => video.id === (playingId || selectedId));
      if (!canViewAdminCategories() && activeVideo && ADMIN_CATEGORIES.includes(activeVideo.categoria)) {
        if (inlinePlayer) closeInlinePlayer();
        else closeFeaturedPlayer();
      }
      rebuildCategories();
      renderCategories();
      renderCollections();
      if (videos.length) renderGallery();
    };
    window.addEventListener("cumulo:admin-mode-changed", refreshAdminVisibility);
    window.addEventListener("cumulo:admin-status-changed", refreshAdminVisibility);
    window.addEventListener("cumulo:profile-change", refreshAdminVisibility);
    load();
  };

  initYouTube();
})();
