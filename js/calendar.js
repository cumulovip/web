(() => {
  "use strict";

  const { CONFIG } = window.Cumulo;

  const initCalendar = () => {
    const iframe = document.getElementById("calendarFrame");
    const shell = document.getElementById("calendarShell");
    const fallbackLink = document.getElementById("calendarFallbackLink");
    const reloadButton = document.getElementById("calendarReload");
    const loadingText = document.querySelector("#calendarLoading span:last-child");
    if (!iframe || !shell) return;

    const { embedSrc, publicUrl } = CONFIG.calendar;
    if (fallbackLink) fallbackLink.href = publicUrl;

    let timeoutId = null;

    const showLoaded = () => {
      shell.classList.add("is-loaded");
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const loadEmbed = () => {
      shell.classList.remove("is-loaded");
      if (loadingText) loadingText.textContent = "Cargando calendario…";
      iframe.src = embedSrc;
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        if (!shell.classList.contains("is-loaded")) {
          if (loadingText) loadingText.textContent = "El calendario está tardando en cargar. Puedes abrirlo en Google Calendar.";
          shell.classList.add("is-loaded");
        }
      }, 9000);
    };

    iframe.addEventListener("load", showLoaded);

    if (reloadButton) {
      reloadButton.addEventListener("click", () => {
        iframe.src = "about:blank";
        window.setTimeout(loadEmbed, 120);
      });
    }

    loadEmbed();
  };

  initCalendar();
})();
