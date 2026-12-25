(() => {
  "use strict";

  const image = document.getElementById("heroImage");
  const visual = document.querySelector(".hero__visual");
  if (!image) return;

  const MANIFEST_URL = "data/hero-images.json";
  const DEFAULT_ALT = "Imagen astronómica de Cúmulo Bogotá";
  const AUTOPLAY_MS = 6000;

  const playButton = document.getElementById("heroPlay");

  let images = [];
  let currentIndex = 0;
  let switchToken = 0;
  let autoplayTimer = null;
  let isPlaying = false;

  const normalizeImages = (data) => {
    const list = Array.isArray(data)
      ? data
      : (Array.isArray(data?.imagenes) ? data.imagenes : (Array.isArray(data?.images) ? data.images : []));
    return list
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") return item.src || item.url || item.imagen || "";
        return "";
      })
      .filter((item) => typeof item === "string" && item.trim());
  };

  const titleFromPath = (src) => {
    const file = src.split("/").pop() || "";
    let decoded = file;
    try {
      decoded = decodeURIComponent(file);
    } catch (error) {
      decoded = file;
    }
    return decoded.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  };

  const updatePlayButton = () => {
    if (!playButton) return;
    playButton.hidden = images.length < 2;
    playButton.setAttribute("aria-label", isPlaying ? "Pausar carrusel" : "Reproducir carrusel");
    playButton.setAttribute("aria-pressed", String(isPlaying));
    const icon = playButton.querySelector("path");
    if (icon) icon.setAttribute("d", isPlaying ? "M7 5h4v14H7zm6 0h4v14h-4z" : "M8 5v14l11-7z");
  };

  const MOBILE_SRC_PREFIX = "assets/img/images/";
  const MOBILE_DEST_PREFIX = "assets/img/images-mobile/";
  const isMobileViewport = () => Boolean(
    window.matchMedia && window.matchMedia("(max-width: 760px)").matches
  );
  const toMobileSrc = (src) => {
    if (!src.startsWith(MOBILE_SRC_PREFIX)) return src;
    const fileName = src.slice(MOBILE_SRC_PREFIX.length).replace(/\.[^.]+$/, ".webp");
    return `${MOBILE_DEST_PREFIX}${fileName}`;
  };

  const showImage = (nextIndex) => {
    if (!images.length) return;
    currentIndex = (nextIndex + images.length) % images.length;
    const src = images[currentIndex];
    const title = titleFromPath(src);
    const alt = title ? `${title} — Cúmulo Bogotá` : DEFAULT_ALT;
    const token = ++switchToken;

    visual?.classList.remove("is-loaded");

    const load = (source, fallback) => {
      const loader = new Image();
      loader.onload = () => {
        if (token !== switchToken) return;
        image.src = encodeURI(source);
        image.alt = alt;
        requestAnimationFrame(() => visual?.classList.add("is-loaded"));
      };
      loader.onerror = () => {
        if (token !== switchToken) return;
        if (fallback) {
          load(fallback, null);
          return;
        }
      };
      loader.src = encodeURI(source);
    };

    const desktopSrc = src;
    const mobileSrc = toMobileSrc(src);
    if (isMobileViewport() && mobileSrc !== desktopSrc) {
      load(mobileSrc, desktopSrc);
    } else {
      load(desktopSrc, null);
    }
  };

  const stopAutoplay = () => {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (!isPlaying) return;
    if (images.length < 2) return;
    autoplayTimer = setInterval(() => showImage(currentIndex + 1), AUTOPLAY_MS);
  };

  const setPlaying = (playing) => {
    isPlaying = playing;
    stopAutoplay();
    updatePlayButton();
    if (isPlaying) startAutoplay();
  };

  const goTo = (index) => {
    showImage(index);
    if (isPlaying) startAutoplay();
  };

  const initSwipe = () => {
    if (!visual) return;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dragging = false;

    const finishDrag = (event) => {
      if (!dragging || event.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      visual.classList.remove("is-dragging");
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;
      if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      if (deltaX < 0) {
        goTo(currentIndex + 1);
      } else {
        goTo(currentIndex - 1);
      }
    };

    visual.addEventListener("pointerdown", (event) => {
      if (images.length < 2) return;
      if (event.target.closest && event.target.closest("button")) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      dragging = true;
      visual.classList.add("is-dragging");
      if (visual.setPointerCapture) {
        try {
          visual.setPointerCapture(event.pointerId);
        } catch (error) {
          dragging = false;
          pointerId = null;
        }
      }
    });

    visual.addEventListener("pointerup", finishDrag);
    visual.addEventListener("pointercancel", (event) => {
      if (event.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      visual.classList.remove("is-dragging");
    });
  };

  const initCarousel = () => {
    showImage(0);
    updatePlayButton();
    initSwipe();

    if (playButton) {
      playButton.addEventListener("click", () => setPlaying(!isPlaying));
    }

    if (visual) {
      visual.addEventListener("pointerenter", stopAutoplay);
      visual.addEventListener("pointerleave", startAutoplay);
      visual.addEventListener("focusin", stopAutoplay);
      visual.addEventListener("focusout", startAutoplay);
    }
  };

  const loadImages = async () => {
    try {
      const response = await fetch(MANIFEST_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`No se pudo cargar ${MANIFEST_URL} (HTTP ${response.status}).`);
      }
      const data = await response.json();
      images = normalizeImages(data);
      if (!images.length) {
        throw new Error("No hay imágenes disponibles en assets/img/images.");
      }
      const preferredFile = isMobileViewport()
        ? "1.webp"
        : "carina nebula complex roman.webp";
      const startIndex = images.findIndex((src) => {
        const file = src.split("/").pop() || "";
        try {
          return decodeURIComponent(file).toLowerCase() === preferredFile;
        } catch (error) {
          return file.toLowerCase() === preferredFile;
        }
      });
      if (startIndex > 0) {
        images = [images[startIndex], ...images.slice(0, startIndex), ...images.slice(startIndex + 1)];
      }
      initCarousel();
    } catch (error) {
      if (visual) visual.classList.add("is-empty");
      console.warn("No se pudo mostrar el carrusel del inicio:", error.message);
    }
  };

  loadImages();
})();
