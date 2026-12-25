(() => {
  "use strict";

  const { fetchUpcomingEvents, renderState, observeReveals } = window.Cumulo;
  const FALLBACK_POSTER = "assets/img/eventos/charla.webp";
  const DEFAULT_REGISTRATION_URL = "https://forms.gle/qg525rknDjcXKZFbA";
  const grid = document.getElementById("upcomingEventsGrid");

  if (!grid) return;

  const formatEventDate = (event) => {
    const date = new Date(event.startTime);
    if (Number.isNaN(date.getTime())) return "";
    const options = event.allDay
      ? { day: "numeric", month: "long", year: "numeric", timeZone: "America/Bogota" }
      : { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" };
    return new Intl.DateTimeFormat("es-CO", options).format(date);
  };

  const createEventCard = (event, index) => {
    const card = document.createElement("article");
    const link = document.createElement("a");
    const media = document.createElement("div");
    const image = document.createElement("img");
    const body = document.createElement("div");
    const title = document.createElement("h3");
    const date = document.createElement("p");
    const description = document.createElement("p");

    card.className = "event-card event-card--upcoming";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 45}ms`;
    link.className = "event-card__link";
    link.href = event.registrationUrl || grid.dataset.registrationUrl || DEFAULT_REGISTRATION_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `Inscribirse a ${event.title}`);

    media.className = "event-card__media";
    image.src = event.posterUrl || FALLBACK_POSTER;
    image.alt = `Afiche de ${event.title}`;
    image.loading = "lazy";
    image.width = 1200;
    image.height = 800;
    image.addEventListener("error", () => {
      image.src = FALLBACK_POSTER;
      image.onerror = null;
    }, { once: true });
    media.appendChild(image);

    body.className = "event-card__body";
    title.className = "event-card__title";
    title.textContent = event.title;
    date.className = "event-card__date";
    date.textContent = formatEventDate(event);
    description.className = "event-card__desc";
    description.textContent = event.description || "";

    body.append(title, date);
    if (description.textContent) body.appendChild(description);
    link.append(media, body);
    card.appendChild(link);
    if (event.eventId) {
      window.CumuloAdmin.registerCard(card, {
        sheet: "eventosProximos",
        identity: event.eventId,
        eventId: event.eventId,
        values: {
          eventId: event.eventId,
          title: event.title,
          posterUrl: event.posterUrl
        }
      });
    }
    return card;
  };

  const load = async () => {
    grid.setAttribute("aria-busy", "true");
    renderState(grid, { type: "loading", message: "Cargando próximos eventos…" });
    try {
      const events = await fetchUpcomingEvents();
      if (!events.length) {
        renderState(grid, {
          title: "No hay próximos eventos publicados",
          message: "Cuando agreguemos actividades al Google Calendar, aparecerán aquí."
        });
        return;
      }
      const fragment = document.createDocumentFragment();
      events.forEach((event, index) => {
        const safeEvent = {
          ...event,
          title: String(event.title || "").trim(),
          description: String(event.description || "").trim(),
          startTime: String(event.startTime || ""),
          posterUrl: String(event.posterUrl || ""),
          registrationUrl: String(event.registrationUrl || "")
        };
        if (safeEvent.title) fragment.appendChild(createEventCard(safeEvent, index));
      });
      if (!fragment.childNodes.length) {
        renderState(grid, {
          title: "No hay próximos eventos publicados",
          message: "Cuando agreguemos actividades al Google Calendar, aparecerán aquí."
        });
        return;
      }
      grid.replaceChildren(fragment);
      observeReveals(grid);
    } catch (error) {
      renderState(grid, {
        type: "error",
        title: "No se pudieron cargar los próximos eventos",
        message: error.message,
        actionLabel: "Reintentar",
        onAction: load
      });
    } finally {
      grid.setAttribute("aria-busy", "false");
    }
  };

  window.addEventListener("cumulo:content-updated", (event) => {
    if (event.detail && event.detail.sheet === "eventosProximos") load();
  });

  load();
})();
