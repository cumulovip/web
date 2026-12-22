(() => {
  "use strict";

  const { CONFIG, fetchJSON, escapeHTML, renderState, renderSkeletons, observeReveals } = window.Cumulo;

  const isAstrochazaData = (data) => Boolean(
    data && Array.isArray(data.productos) && data.productos.length > 0 &&
    data.productos.every((product) => (
      product &&
      product.id &&
      product.nombre &&
      product.descripcion &&
      typeof product.precio === "number" &&
      /^assets\/img\/astrochaza\/[^/]+\.jpg$/i.test(product.imagen || "")
    ))
  );

  const formatPrice = (price, currency) => {
    try {
      return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: currency || "COP",
        maximumFractionDigits: 0
      }).format(price);
    } catch (error) {
      return `$${Number(price).toLocaleString("es-CO")} ${currency || "COP"}`;
    }
  };

  const createProductCard = (product, index, whatsappNumber) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    const price = formatPrice(product.precio, product.moneda);
    const tags = (product.etiquetas || []).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join("");
    const message = `Hola Cúmulo, quiero consultar por ${product.nombre} (${price}).`;
    const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    card.innerHTML = `
      <div class="product-card__media">
        <img src="${escapeHTML(product.imagen)}" alt="${escapeHTML(product.nombre)}" loading="lazy" width="1200" height="800">
        <span class="badge badge--yellow">${escapeHTML(product.categoria || "Astrochaza")}</span>
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${escapeHTML(product.nombre)}</h3>
        <p class="product-card__price">${escapeHTML(price)}</p>
        <p class="product-card__desc">${escapeHTML(product.descripcion || "")}</p>
        ${tags ? `<div class="product-card__tags">${tags}</div>` : ""}
        <div class="product-card__actions">
          <a class="btn btn--whatsapp btn--sm btn--block" href="${escapeHTML(waUrl)}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
        </div>
      </div>
    `;
    return card;
  };

  const initAstrochaza = () => {
    const grid = document.getElementById("astrochazaGrid");
    if (!grid) return;

    const load = async () => {
      grid.setAttribute("aria-busy", "true");
      renderSkeletons(grid, 3);
      try {
        const data = await fetchJSON(CONFIG.data.astrochaza, isAstrochazaData);
        const lead = document.getElementById("astrochazaLead");
        if (lead && data.descripcion) lead.textContent = data.descripcion;
        const whatsappNumber = data.whatsapp || "573332503218";
        const fragment = document.createDocumentFragment();
        data.productos.forEach((product, index) => fragment.appendChild(createProductCard(product, index, whatsappNumber)));
        grid.replaceChildren(fragment);
        grid.setAttribute("aria-busy", "false");
        observeReveals(grid);
      } catch (error) {
        grid.setAttribute("aria-busy", "false");
        renderState(grid, {
          type: "error",
          title: "No se pudo cargar Astrochaza",
          message: error.message,
          actionLabel: "Reintentar",
          onAction: load
        });
      }
    };

    load();
  };

  initAstrochaza();
})();
