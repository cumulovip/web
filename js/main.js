(() => {
  "use strict";

  const CONFIG = {
    siteName: "Cúmulo Sede Bogotá",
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
        url: "https://whatsapp.com/channel/cumulobogota",
        icon: "canal"
      }
    },
    calendar: {
      embedSrc: "https://calendar.google.com/calendar/embed?src=ZjRlMGQ5MWZiZGUzN2JhNDMxZTEwNDdiZDVjMTE2MjJkMTRmMzBiZjYzNDQ1YTk0MGU4NWI2OGUxOWE0NGU0Y0Bncm91cC5jYWxlbmRhci5nb29nbGUuY29t&ctz=America%2FBogota&hl=es&mode=MONTH&showTitle=0&showPrint=0&showTabs=1&showCalendars=1&showTz=1",
      publicUrl: "https://calendar.google.com/calendar/u/0?cid=ZjRlMGQ5MWZiZGUzN2JhNDMxZTEwNDdiZDVjMTE2MjJkMTRmMzBiZjYzNDQ1YTk0MGU4NWI2OGUxOWE0NGU0Y0Bncm91cC5jYWxlbmRhci5nb29nbGUuY29t"
    },
    data: {
      actividades: "data/actividades.json",
      hojaDeVida: "data/hoja-de-vida.json",
      eventos: "data/eventos-realizados.json",
      charlas: "data/charlas-youtube.json",
      astrochaza: "data/astrochaza.json"
    }
  };

  const icons = {
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"/><path d="M20 4L4 20"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
    canal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>'
  };

  const escapeHTML = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  async function fetchJSON(url, validate) {
    let response;
    try {
      response = await fetch(url, { cache: "no-store" });
    } catch (error) {
      throw new Error("No se pudo conectar con el servidor para cargar los datos.");
    }
    if (!response.ok) {
      throw new Error(`No se pudo cargar ${url} (HTTP ${response.status}).`);
    }
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`El archivo ${url} no contiene JSON válido.`);
    }
    if (typeof validate === "function" && !validate(data)) {
      throw new Error(`El archivo ${url} no tiene la estructura esperada.`);
    }
    return data;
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

  const renderSocialLinks = () => {
    document.querySelectorAll("[data-social-links]").forEach((container) => {
      const variant = container.dataset.socialLinks || "footer";
      const compact = variant === "compact";
      const fragment = document.createDocumentFragment();
      Object.values(CONFIG.links).forEach((link) => {
        const anchor = document.createElement("a");
        anchor.className = `social-btn social-btn--${variant}`;
        anchor.href = link.url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.title = link.label;
        anchor.setAttribute("aria-label", link.label);
        const label = compact ? (link.short || link.label) : link.label;
        anchor.innerHTML = `${icons[link.icon] || icons.link}<span>${escapeHTML(label)}</span>`;
        fragment.appendChild(anchor);
      });
      container.replaceChildren(fragment);
    });
  };

  const initNavigation = () => {
    const header = document.getElementById("siteHeader");
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    if (!header || !toggle || !menu) return;

    const closeMenu = () => {
      header.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú de navegación");
    };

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

    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    let ticking = false;
    const updateOnScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      const offset = header.offsetHeight + 130;
      let current = sections[0];
      sections.forEach((section) => {
        if (section.offsetTop <= window.scrollY + offset) current = section;
      });
      if (current) {
        navLinks.forEach((link) => {
          const active = link.getAttribute("href") === `#${current.id}`;
          link.classList.toggle("is-active", active);
          if (active) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }, { passive: true });

    updateOnScroll();
  };

  const initYear = () => {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = year;
    });
  };

  window.Cumulo = {
    CONFIG,
    fetchJSON,
    escapeHTML,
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
