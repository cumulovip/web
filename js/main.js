(() => {
  "use strict";

  const CONFIG = {
    siteName: "Cúmulo Bogotá",
    links: {
      form: {
        label: "tiny.cc/cumulobogota",
        short: "Formulario",
        url: "https://tiny.cc/cumulobogota",
        icon: "link"
      },
      whatsapp: {
        label: "WhatsApp Business 333 250 3218",
        short: "WhatsApp",
        url: "https://wa.me/573332503218",
        icon: "whatsapp"
      },
      instagram: {
        label: "Instagram @cumulobogota",
        short: "Instagram",
        url: "https://instagram.com/cumulobogota",
        icon: "instagram"
      },
      x: {
        label: "X/Twitter @cumulobogota",
        short: "X / Twitter",
        url: "https://x.com/cumulobogota",
        icon: "x"
      },
      threads: {
        label: "Threads @cumulobogota",
        short: "Threads",
        url: "https://www.threads.net/@cumulobogota",
        icon: "threads"
      },
      youtube: {
        label: "YouTube @cumulobogota",
        short: "YouTube",
        url: "https://www.youtube.com/@C%C3%BAmuloBogot%C3%A1",
        icon: "youtube"
      },
      canal: {
        label: "Canal de Cúmulo @cumulobogota",
        short: "Canal",
        url: "https://whatsapp.com/channel/0029VaRhpRQHwXbGuyprbB1a",
        icon: "canal"
      },
      email: {
        label: "Correo: cumulobogota@gmail.com",
        short: "Correo",
        url: "mailto:cumulobogota@gmail.com",
        icon: "email"
      }
    },
    calendar: {
      embedSrc: "https://calendar.google.com/calendar/embed?src=ZjRlMGQ5MWZiZGUzN2JhNDMxZTEwNDdiZDVjMTE2MjJkMTRmMzBiZjYzNDQ1YTk0MGU4NWI2OGUxOWE0NGU0Y0Bncm91cC5jYWxlbmRhci5nb29nbGUuY29t&ctz=America%2FBogota&hl=es&mode=AGENDA&showTitle=0&showPrint=0&showTabs=1&showCalendars=1&showTz=1",
      publicUrl: "https://calendar.google.com/calendar/u/0?cid=ZjRlMGQ5MWZiZGUzN2JhNDMxZTEwNDdiZDVjMTE2MjJkMTRmMzBiZjYzNDQ1YTk0MGU4NWI2OGUxOWE0NGU0Y0Bncm91cC5jYWxlbmRhci5nb29nbGUuY29t"
    },
    profile: {
      appsScriptUrl: "https://script.google.com/macros/s/AKfycbzXLTWIy8mi1amvpGCp4l2IYY_iLodRqGlU6jalXvATqwlcbTV8iJUDs4ZpL1cc1yAq7A/exec",
      passportUrl: ""
    },
    cv: {
      canvaUrl: "https://canva.link/39stqt8iw43altp"
    },
    eventCategories: [
      { value: "festival", label: "Festival", aliases: ["Festival"] },
      { value: "conferencias", label: "Conferencias", aliases: ["Conferencia", "Charla"] },
      { value: "talleres", label: "Talleres", aliases: ["Taller"] },
      { value: "eventos-astronomicos", label: "Eventos astronómicos", aliases: ["Observación", "Observatorio", "Encuentro", "Feria", "Comunidad", "Medio"] },
      { value: "visitas-colegios", label: "Visitas a colegios", aliases: ["Visita a colegio", "Colegio"] },
      { value: "visitas-universidades", label: "Visitas a universidades", aliases: ["Visita a universidad", "Visita"] },
      { value: "domo-planetario", label: "Domo planetario", aliases: ["Domo"] },
      { value: "actividades-del-semillero", label: "Actividades del semillero", aliases: [], semilleroMarker: true },
      { value: "astrolecturas", label: "Astrolecturas", aliases: [], semilleroOnly: true },
      { value: "capacitaciones", label: "Capacitaciones", aliases: [], semilleroOnly: true },
      { value: "astrocine", label: "Astrocine", aliases: [], semilleroOnly: true },
      { value: "juegos-y-concursos", label: "Juegos y concursos", aliases: [], semilleroOnly: true }
    ]
  };

  const icons = {
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"/><path d="M20 4L4 20"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
    canal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>'
  };

  const escapeHTML = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const advanceImageVariant = (image) => {
    if (!image || image.dataset.imageSequenceLoading === "true") return;
    const original = image.dataset.imageSequenceBase || image.getAttribute("src") || "";
    const match = /^(.*?)(\.[^./?#]+)([?#].*)?$/.exec(original);
    if (!match) return;
    const currentIndex = Math.max(1, Number(image.dataset.imageSequenceIndex) || 1);
    const nextIndex = currentIndex + 1;
    const candidate = `${match[1]}${nextIndex}${match[2]}${match[3] || ""}`;
    const probe = new window.Image();
    image.dataset.imageSequenceBase = original;
    image.dataset.imageSequenceLoading = "true";
    probe.onload = () => {
      image.src = candidate;
      image.dataset.imageSequenceIndex = String(nextIndex);
      delete image.dataset.imageSequenceLoading;
    };
    probe.onerror = () => {
      if (currentIndex > 1) {
        image.src = original;
        image.dataset.imageSequenceIndex = "1";
      }
      delete image.dataset.imageSequenceLoading;
    };
    probe.src = candidate;
  };

  const requestJSONP = (endpoint, params = {}, timeout = 12000) => new Promise((resolve, reject) => {
    const url = new URL(endpoint);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
    const callbackName = `__cumuloCallback_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    let timeoutId;
    const cleanUp = () => {
      window.clearTimeout(timeoutId);
      delete window[callbackName];
      script.remove();
    };

    url.searchParams.set("callback", callbackName);
    window[callbackName] = (payload) => {
      cleanUp();
      resolve(payload);
    };
    script.onerror = () => {
      cleanUp();
      reject(new Error("Apps Script no devolvió una respuesta JSONP válida."));
    };
    timeoutId = window.setTimeout(() => {
      cleanUp();
      reject(new Error("Apps Script no respondió a tiempo."));
    }, timeout);
    script.src = url.toString();
    document.head.appendChild(script);
  });

  const getAppsScriptEndpoint = () => {
    const endpoint = String(CONFIG.profile && CONFIG.profile.appsScriptUrl || "").trim();
    if (!endpoint) throw new Error("La conexión con Google Sheets aún no está configurada.");
    return endpoint;
  };

  const postAppsScript = async (payload) => {
    try {
      await fetch(getAppsScriptEndpoint(), {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      throw new Error("No se pudo enviar la solicitud a Apps Script. Verifica la conexión y el despliegue.");
    }
    const result = await requestJSONP(getAppsScriptEndpoint(), {
      action: "operationStatus",
      id: payload.operationId,
      _: Date.now()
    });
    if (!result || result.ok !== true) {
      throw new Error(result && result.error ? result.error : "Apps Script no confirmó la operación.");
    }
    return result;
  };

  const fetchSheet = async (sheet, validate) => {
    let payload;
    try {
      payload = await requestJSONP(getAppsScriptEndpoint(), {
        action: "content",
        sheet,
        _: Date.now()
      });
    } catch (error) {
      throw new Error(error && error.message ? error.message : `No se pudo cargar la hoja ${sheet}.`);
    }
    if (!payload || payload.ok !== true || !payload.data) {
      throw new Error(payload && payload.error ? payload.error : `Apps Script no devolvió datos válidos para ${sheet}.`);
    }
    if (typeof validate === "function" && !validate(payload.data)) {
      throw new Error(`La pestaña ${sheet} no tiene la estructura esperada.`);
    }
    return payload.data;
  };

  const requestAdminCode = async (email) => postAppsScript({
    action: "requestAdminCode",
    email,
    operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
  });

  const verifyAdminCode = async (email, code) => {
    const payload = await postAppsScript({
      action: "verifyAdminCode",
      email,
      code,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
    if (!payload || payload.ok !== true || !payload.token) {
      throw new Error(payload && payload.error ? payload.error : "No se pudo verificar el código.");
    }
    return payload.token;
  };

  const updateContent = async ({ sheet, row, identity = "", updates, token }) => {
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      throw new Error("No se recibieron cambios válidos.");
    }
    const operationId = `${Date.now()}${Math.random().toString(36).slice(2)}`;
    return postAppsScript({
      action: "updateContent",
      sheet,
      row,
      identity,
      updates,
      token,
      operationId
    });
  };

  const createContent = async ({ sheet, values, token }) => {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      throw new Error("No se recibieron datos válidos para crear la ficha.");
    }
    return postAppsScript({
      action: "createContent",
      sheet,
      values,
      token,
      operationId: `${Date.now()}${Math.random().toString(36).slice(2)}`
    });
  };

  const categoryKey = (value) => String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const normalizeCategories = (item) => {
    const categories = Array.isArray(CONFIG.eventCategories) ? CONFIG.eventCategories : [];
    const rawValue = item.categorias != null ? item.categorias : item.categoria;
    const rawValues = Array.isArray(rawValue) ? rawValue : [rawValue];
    const resolved = [];
    rawValues.forEach((raw) => {
      String(raw || "").split(/[,;\n]+/).forEach((part) => {
        const text = part.trim();
        if (!text) return;
        const key = categoryKey(text);
        const match = categories.find((category) => (
          categoryKey(category.label) === key ||
          (Array.isArray(category.aliases) && category.aliases.some((alias) => categoryKey(alias) === key))
        ));
        const category = match ? match.label : text;
        if (!resolved.includes(category)) resolved.push(category);
      });
    });
    return resolved;
  };

  const normalizeEvent = (item) => {
    if (!item || typeof item !== "object") return null;
    const nombre = String(item.nombre || "").trim();
    const fechaTexto = String(item.fechaTexto || item.fecha || "").trim();
    const categorias = normalizeCategories(item);
    if (!nombre || !fechaTexto || !categorias.length) return null;
    const imagen = String(item.imagen || "").trim();
    return {
      nombre,
      fechaTexto,
      lugar: String(item.lugar || "").trim(),
      categorias,
      imagen: imagen || "assets/img/eventos/charla.webp",
      descripcion: String(item.descripcion || "").trim(),
      fotos: item.fotos || [],
      carpetaDrive: String(item.carpetaDrive || "").trim(),
      _row: Number(item._row) || 0
    };
  };

  async function fetchEvents() {
    const endpoint = getAppsScriptEndpoint();
    let payload;
    try {
      payload = await requestJSONP(endpoint, { action: "events", _: Date.now() });
    } catch (error) {
      throw new Error(error && error.message ? error.message : "No se pudieron consultar los eventos en Google Sheets.");
    }
    if (!payload || payload.ok !== true) {
      throw new Error(payload && payload.error ? payload.error : "No se pudieron consultar los eventos en Google Sheets.");
    }
    if (!Array.isArray(payload.eventos)) {
      throw new Error("Apps Script no devolvió una lista de eventos válida.");
    }
    return { eventos: payload.eventos.map(normalizeEvent).filter(Boolean) };
  }

  const whatsappUrl = (message) => {
    const base = CONFIG.links.whatsapp.url.split("?")[0];
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
  };

  const renderState = (container, { type = "loading", title = "", message = "", actionLabel = "", onAction = null }) => {
    const box = document.createElement("div");
    box.className = `state-box${type === "error" ? " state-box--error" : ""}`;
    if (type === "loading") {
      const spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      box.appendChild(spinner);
    }
    if (title) {
      const strong = document.createElement("strong");
      strong.textContent = title;
      box.appendChild(strong);
    }
    if (message) {
      const p = document.createElement("p");
      p.textContent = message;
      box.appendChild(p);
    }
    if (actionLabel && onAction) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn--ghost btn--sm";
      button.textContent = actionLabel;
      button.addEventListener("click", onAction);
      box.appendChild(button);
    }
    container.replaceChildren(box);
  };

  const renderSkeletons = (container, count = 4) => {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const item = document.createElement("div");
      item.className = "skeleton";
      item.setAttribute("aria-hidden", "true");
      fragment.appendChild(item);
    }
    container.replaceChildren(fragment);
  };

  let revealObserver = null;

  const observeReveals = (root = document) => {
    const items = root.querySelectorAll("[data-reveal]:not(.is-visible)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    items.forEach((item) => revealObserver.observe(item));
  };

  const isMobileDevice = () => (
    window.matchMedia("(max-width: 980px)").matches &&
    (navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent))
  );

  const requestMobileFullscreen = () => {
    if (!isMobileDevice()) return;
    const root = document.documentElement;
    const active = document.fullscreenElement || document.webkitFullscreenElement;
    if (active) return;
    const request = root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen;
    if (!request) return;
    try {
      const result = request.call(root);
      if (result && typeof result.catch === "function") result.catch(() => {});
    } catch (error) {
      void error;
    }
  };

  const renderSocialLinks = () => {
    document.querySelectorAll("[data-social-links]").forEach((container) => {
      const variant = container.dataset.socialLinks || "contact";
      const compact = variant === "compact";
      const fragment = document.createDocumentFragment();
      Object.entries(CONFIG.links).forEach(([key, link]) => {
        if (variant === "contact" && (key === "form" || key === "whatsapp")) return;
        const anchor = document.createElement("a");
        anchor.className = `social-btn social-btn--${variant}`;
        anchor.href = link.url;
        if (!link.url.startsWith("mailto:")) {
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
        }
        anchor.title = link.label;
        anchor.setAttribute("aria-label", link.label);
        const label = compact ? (link.short || link.label) : link.label;
        const iconOnly = variant === "contact" || variant === "footer";
        anchor.innerHTML = iconOnly
          ? (icons[link.icon] || icons.link)
          : `${icons[link.icon] || icons.link}<span>${escapeHTML(label)}</span>`;
        fragment.appendChild(anchor);
      });
      container.replaceChildren(fragment);
    });

    const formLink = CONFIG.links.form;
    if (formLink) {
      document.querySelectorAll("[data-contact-cta]").forEach((anchor) => {
        anchor.href = formLink.url;
        anchor.textContent = formLink.label || formLink.short || anchor.textContent;
      });
    }
  };

  const initNavigation = () => {
    const header = document.getElementById("siteHeader");
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const views = Array.from(document.querySelectorAll("[data-view]"));

    const closeMenu = () => {
      if (!header || !toggle) return;
      header.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú de navegación");
    };

    if (header && toggle && menu) {
      toggle.addEventListener("click", () => {
        const isOpen = header.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
      });

      menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && header.classList.contains("is-open")) {
          closeMenu();
          toggle.focus();
        }
      });

      document.addEventListener("click", (event) => {
        if (!header.classList.contains("is-open")) return;
        if (!header.contains(event.target)) closeMenu();
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 980) closeMenu();
      });
    }

    let ticking = false;
    const updateHeader = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    }, { passive: true });

    updateHeader();

    if (!views.length) return;

    const defaultView = views[0];
    const defaultTitle = "Cúmulo Bogotá | Semillero abierto de astronomía";
    let currentId = defaultView.id;

    const getHashId = () => {
      try {
        return decodeURIComponent(window.location.hash.replace(/^#/, ""));
      } catch (error) {
        return window.location.hash.replace(/^#/, "");
      }
    };

    const getDirectionBetween = (fromId, toId) => {
      const fromIndex = views.findIndex((view) => view.id === fromId);
      const toIndex = views.findIndex((view) => view.id === toId);
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return "";
      return toIndex > fromIndex ? "next" : "prev";
    };

    const animateViewEntry = (target, direction) => {
      if (!target || !direction) return;
      target.classList.remove("view-enter-next", "view-enter-prev");
      void target.offsetWidth;
      target.classList.add(direction === "prev" ? "view-enter-prev" : "view-enter-next");
      const clear = () => target.classList.remove("view-enter-next", "view-enter-prev");
      target.addEventListener("animationend", clear, { once: true });
      window.setTimeout(clear, 500);
    };

    const showView = (id, { updateHash = false, scroll = true, direction = "" } = {}) => {
      const target = views.find((view) => view.id === id) || defaultView;
      if (!target) return;
      const previousScrollY = window.scrollY;
      currentId = target.id;
      if (target.id === "inicio") requestMobileFullscreen();
      views.forEach((view) => {
        const active = view === target;
        if (!active) {
          view.classList.remove("is-view-dragging", "view-enter-next", "view-enter-prev");
          view.style.transition = "";
          view.style.transform = "";
          view.style.opacity = "";
        }
        view.hidden = !active;
        view.classList.toggle("is-active", active);
      });
      animateViewEntry(target, direction);
      document.body.classList.toggle("view-productos", target.id === "astrochaza");
      document.body.classList.toggle("view-inicio", target.id === "inicio");
      if (target.id !== "astrochaza") {
        document.body.classList.remove("cart-open");
        const cartPanel = document.getElementById("astrochazaCartPanel");
        const cartOverlay = document.getElementById("astrochazaCartOverlay");
        if (cartPanel) cartPanel.hidden = true;
        if (cartOverlay) cartOverlay.hidden = true;
        const cartToggle = document.querySelector(".floating-cart");
        if (cartToggle) {
          cartToggle.setAttribute("aria-expanded", "false");
          cartToggle.setAttribute("aria-pressed", "false");
        }
      }
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${target.id}`;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      document.title = target.id === defaultView.id
        ? defaultTitle
        : `${target.dataset.title || "Cúmulo Bogotá"} | Cúmulo Bogotá`;
      if (updateHash && window.location.hash !== `#${target.id}`) {
        if (window.history && typeof window.history.pushState === "function") {
          window.history.pushState(null, "", `#${target.id}`);
        } else {
          window.location.hash = target.id;
        }
      }
      closeMenu();
      if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
      else if (window.scrollY !== previousScrollY) {
        window.scrollTo({ top: previousScrollY, behavior: "auto" });
      }
      observeReveals(target);
    };

    const scrollToHashTarget = (id) => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.location.hash !== `#${id}`) {
        if (window.history && typeof window.history.pushState === "function") {
          window.history.pushState(null, "", `#${id}`);
        } else {
          window.location.hash = id;
        }
      }
      closeMenu();
      return true;
    };

    const handleLocation = () => {
      const id = getHashId();
      if (views.some((view) => view.id === id)) {
        showView(id, { updateHash: false, scroll: true });
      } else if (id && document.getElementById(id)) {
        document.getElementById(id).scrollIntoView({ behavior: "auto", block: "start" });
      }
    };

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        event.preventDefault();
        const id = href.slice(1);
        if (views.some((view) => view.id === id)) {
          const direction = getDirectionBetween(currentId, id);
          showView(id, { updateHash: id !== currentId, scroll: true, direction });
        } else {
          scrollToHashTarget(id);
        }
      });
    });

    let swipe = null;
    let tabScrub = null;
    let suppressClickUntil = 0;
    const currentView = () => views.find((view) => view.id === currentId) || null;
    const clearViewDrag = (view, animateBack = false) => {
      if (!view) return;
      if (!animateBack) {
        view.classList.remove("is-view-dragging");
        view.style.transition = "";
        view.style.transform = "";
        view.style.opacity = "";
        return;
      }
      if (!view.classList.contains("is-view-dragging")) return;
      view.classList.remove("is-view-dragging");
      view.style.transition = "transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease";
      view.style.transform = "translate3d(0px, 0, 0)";
      view.style.opacity = "1";
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        view.style.transition = "";
        view.style.transform = "";
        view.style.opacity = "";
      };
      view.addEventListener("transitionend", finish, { once: true });
      window.setTimeout(finish, 350);
    };
    const shouldIgnoreSwipe = (target) => Boolean(
      target && target.closest("select, input, textarea, [contenteditable='true'], [role='slider'], .nav-menu, .hero__visual, .book__viewport, .event-carousel")
    );
    const getNavLinkAtPoint = (x, y) => {
      const element = document.elementFromPoint(x, y);
      const direct = element && element.closest ? element.closest(".nav-link") : null;
      if (direct && menu && menu.contains(direct)) return direct;
      const padding = 12;
      for (let index = 0; index < navLinks.length; index += 1) {
        const link = navLinks[index];
        if (!menu || !menu.contains(link)) continue;
        const rect = link.getBoundingClientRect();
        if (x >= rect.left && x <= rect.right && y >= rect.top - padding && y <= rect.bottom + padding) {
          return link;
        }
      }
      return null;
    };
    const getNavViewIdAtPoint = (x, y) => {
      const link = getNavLinkAtPoint(x, y);
      if (!link) return null;
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return null;
      const id = href.slice(1);
      return views.some((view) => view.id === id) ? id : null;
    };

    document.addEventListener("pointerdown", (event) => {
      if (!isMobileDevice() || (event.pointerType !== "touch" && event.pointerType !== "pen") || !event.isPrimary) {
        swipe = null;
        return;
      }
      const navLink = event.target && event.target.closest ? event.target.closest(".nav-menu .nav-link") : null;
      if (navLink) {
        if (event.cancelable) event.preventDefault();
        tabScrub = { pointerId: event.pointerId, startId: currentId };
        return;
      }
      if ((header && header.classList.contains("is-open")) || shouldIgnoreSwipe(event.target)) {
        swipe = null;
        return;
      }
      swipe = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        deltaX: 0,
        dragging: false,
        view: null
      };
    });

    document.addEventListener("pointermove", (event) => {
      if (tabScrub && event.pointerId === tabScrub.pointerId) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      if (!swipe || event.pointerId !== swipe.pointerId) return;
      const deltaX = event.clientX - swipe.startX;
      const deltaY = event.clientY - swipe.startY;
      if (!swipe.dragging) {
        if (Math.abs(deltaX) < 8 && Math.abs(deltaY) < 8) return;
        if (Math.abs(deltaY) >= Math.abs(deltaX)) {
          swipe = null;
          return;
        }
        swipe.dragging = true;
        swipe.view = currentView();
        if (swipe.view) swipe.view.classList.add("is-view-dragging");
      }
      if (event.cancelable) event.preventDefault();
      const currentIndex = views.findIndex((view) => view.id === currentId);
      let effectiveDelta = deltaX;
      const hasPrev = currentIndex > 0;
      const hasNext = currentIndex < views.length - 1;
      if ((effectiveDelta > 0 && !hasPrev) || (effectiveDelta < 0 && !hasNext)) effectiveDelta *= 0.22;
      const maxDrag = window.innerWidth * 0.72;
      effectiveDelta = Math.max(-maxDrag, Math.min(maxDrag, effectiveDelta));
      swipe.deltaX = effectiveDelta;
      if (swipe.view) {
        const progress = Math.min(1, Math.abs(effectiveDelta) / Math.max(1, window.innerWidth));
        swipe.view.style.transform = `translate3d(${effectiveDelta}px, 0, 0)`;
        swipe.view.style.opacity = String(1 - progress * 0.45);
      }
    });

    const finishSwipe = (event) => {
      if (!swipe || event.pointerId !== swipe.pointerId) return;
      const state = swipe;
      swipe = null;
      if (!state.dragging) return;
      suppressClickUntil = Date.now() + 350;
      const currentIndex = views.findIndex((view) => view.id === currentId);
      const threshold = Math.min(110, Math.max(56, window.innerWidth * 0.16));
      const goNext = state.deltaX < -threshold;
      const goPrev = state.deltaX > threshold;
      const nextIndex = currentIndex + (goNext ? 1 : goPrev ? -1 : 0);
      if ((goNext || goPrev) && nextIndex >= 0 && nextIndex < views.length) {
        clearViewDrag(state.view, false);
        showView(views[nextIndex].id, {
          updateHash: true,
          scroll: false,
          direction: goNext ? "next" : "prev"
        });
      } else {
        clearViewDrag(state.view, true);
      }
    };

    document.addEventListener("pointerup", (event) => {
      if (tabScrub && event.pointerId === tabScrub.pointerId) {
        const state = tabScrub;
        tabScrub = null;
        const targetId = getNavViewIdAtPoint(event.clientX, event.clientY);
        if (targetId && targetId !== currentId) {
          suppressClickUntil = Date.now() + 350;
          showView(targetId, {
            updateHash: true,
            scroll: false,
            direction: getDirectionBetween(state.startId, targetId)
          });
        }
        return;
      }
      finishSwipe(event);
    });

    document.addEventListener("pointercancel", (event) => {
      if (tabScrub && event.pointerId === tabScrub.pointerId) {
        tabScrub = null;
        return;
      }
      if (!swipe || event.pointerId !== swipe.pointerId) return;
      const state = swipe;
      swipe = null;
      if (state.dragging) {
        suppressClickUntil = Date.now() + 350;
        clearViewDrag(state.view, true);
      }
    });

    document.addEventListener("click", (event) => {
      if (Date.now() >= suppressClickUntil) return;
      suppressClickUntil = 0;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    const brandLink = header ? header.querySelector(".brand") : null;
    if (brandLink) {
      brandLink.addEventListener("click", (event) => {
        const href = brandLink.getAttribute("href") || "";
        if (!href.startsWith("#")) return;
        event.preventDefault();
        const id = href.slice(1);
        const direction = getDirectionBetween(currentId, id);
        showView(id, { updateHash: id !== currentId, scroll: true, direction });
      });
    }

    window.addEventListener("hashchange", handleLocation);
    window.addEventListener("popstate", handleLocation);

    const initialId = getHashId();
    showView(views.some((view) => view.id === initialId) ? initialId : defaultView.id, {
      updateHash: false,
      scroll: false
    });
    if (initialId && !views.some((view) => view.id === initialId)) {
      const target = document.getElementById(initialId);
      if (target) window.requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto", block: "start" }));
    }
  };

  const initYear = () => {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = year;
    });
  };

  window.Cumulo = {
    CONFIG,
    fetchEvents,
    fetchSheet,
    requestAdminCode,
    verifyAdminCode,
    updateContent,
    createContent,
    escapeHTML,
    advanceImageVariant,
    whatsappUrl,
    renderState,
    renderSkeletons,
    observeReveals,
    icons
  };

  renderSocialLinks();
  initNavigation();
  initYear();
  observeReveals();
})();
