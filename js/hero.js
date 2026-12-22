(() => {
  "use strict";

  const image = document.getElementById("heroImage");
  const visual = document.querySelector(".hero__visual");
  if (!image) return;

  const MANIFEST_URL = "data/hero-images.json";
  const DEFAULT_ALT = "Imagen astronómica de Cúmulo Sede Bogotá";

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

  const showImage = (src) => {
    const title = titleFromPath(src);
    image.src = encodeURI(src);
    image.alt = title ? `${title} — Cúmulo Sede Bogotá` : DEFAULT_ALT;
    if (visual) visual.classList.add("is-loaded");
  };

  const loadRandomImage = async () => {
    try {
      const response = await fetch(MANIFEST_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`No se pudo cargar ${MANIFEST_URL} (HTTP ${response.status}).`);
      }
      const data = await response.json();
      const images = normalizeImages(data);
      if (!images.length) {
        throw new Error("No hay imágenes disponibles en assets/img/images.");
      }
      const randomIndex = Math.floor(Math.random() * images.length);
      showImage(images[randomIndex]);
    } catch (error) {
      if (visual) visual.classList.add("is-empty");
      console.warn("No se pudo mostrar la imagen aleatoria del inicio:", error.message);
    }
  };

  loadRandomImage();
})();
