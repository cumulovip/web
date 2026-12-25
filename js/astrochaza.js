(() => {
  "use strict";

  const { CONFIG, fetchSheet, escapeHTML, advanceImageVariant, renderState, renderSkeletons, observeReveals, updateContent } = window.Cumulo;

  const ICON_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const ICON_EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.7 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2"/><path d="M6.6 6.6A17.5 17.5 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/></svg>';
  const pendingProductVisibility = new Set();

  const isProductVisible = (product) => !product || product.visible !== false;
  const isEditingMode = () => Boolean(window.CumuloAdmin && window.CumuloAdmin.enabled);

  const isAstrochazaData = (data) => Boolean(
    data && Array.isArray(data.Astrochaza) && data.Astrochaza.length > 0 &&
    data.Astrochaza.every((product) => (
      product &&
      product.id &&
      product.nombre &&
      product.descripcion &&
      typeof product.precio === "number" &&
      (!product.imagen || /^(?:assets\/img\/astrochaza\/[^/]+\.webp|https:\/\/(?:drive\.google\.com|lh3\.googleusercontent\.com)\/\S+)$/i.test(product.imagen))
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

  const createProductCard = (product, index) => {
    const card = document.createElement("article");
    const isVisible = isProductVisible(product);
    const editing = isEditingMode();
    const visibilityPending = pendingProductVisibility.has(String(product.id));
    card.className = `product-card${isVisible ? "" : " product-card--hidden"}`;
    card.dataset.productId = String(product.id);
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    const price = formatPrice(product.precio, "COP");
    const image = product.imagen || "";
    const imageMarkup = image
      ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(product.nombre)}" loading="lazy" width="1200" height="1200">`
      : "";
    const visibilityLabel = isVisible ? "Ocultar" : "Mostrar";
    card.innerHTML = `
      <div class="product-card__media">
        ${imageMarkup}
        ${isVisible ? `<button class="product-card__cart" type="button" data-add-to-cart="${escapeHTML(product.id)}" aria-label="Agregar ${escapeHTML(product.nombre)} al carrito">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/></svg>
          <span class="cart-qty" data-product-qty="${escapeHTML(product.id)}" hidden>0</span>
        </button>` : '<span class="product-card__status">Oculto</span>'}
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${escapeHTML(product.nombre)}</h3>
        <p class="product-card__price">${escapeHTML(price)}</p>
        <p class="product-card__desc">${escapeHTML(product.descripcion)}</p>
      </div>
      ${editing ? `<button class="product-card__visibility" type="button" data-toggle-product-visibility="${escapeHTML(product.id)}" aria-label="${visibilityLabel} ${escapeHTML(product.nombre)}" title="${visibilityLabel} producto" ${visibilityPending ? 'disabled aria-busy="true"' : ""}>${isVisible ? ICON_EYE_OFF : ICON_EYE}</button>` : ""}
    `;
    window.CumuloAdmin.registerCard(card, {
      sheet: "astrochaza",
      row: product._row,
      identity: product.id,
      values: product
    });
    return card;
  };

  const initAstrochaza = () => {
    const grid = document.getElementById("astrochazaGrid");
    const section = document.getElementById("astrochaza");
    if (!grid || !section) return;

    const sortSelect = document.getElementById("astrochazaSort");
    const cartCount = document.getElementById("astrochazaCartCount");
    const cartPanel = document.getElementById("astrochazaCartPanel");
    const cartOverlay = document.getElementById("astrochazaCartOverlay");
    const cartClose = document.getElementById("astrochazaCartClose");
    const cartItems = document.getElementById("astrochazaCartItems");
    const cartTotal = document.getElementById("astrochazaCartTotal");
    const buyButton = document.getElementById("astrochazaCartBuy");
    const cartToggle = document.querySelector(".floating-cart");
    const adminStatus = document.getElementById("astrochazaAdminStatus");
    const cart = new Map();
    let products = [];
    const whatsappNumber = section.dataset.whatsappNumber;
    let lastFocused = null;

    const setAdminStatus = (message, type = "error") => {
      if (!adminStatus) return;
      adminStatus.textContent = message;
      adminStatus.dataset.type = type;
      adminStatus.hidden = !message;
    };
    const getProduct = (id) => products.find((product) => product.id == id);
    const getCartItems = () => [...cart.entries()]
      .map(([id, quantity]) => ({ product: getProduct(id), quantity }))
      .filter((item) => item.product && item.quantity > 0 && isProductVisible(item.product));
    const getCartCount = () => getCartItems().reduce((total, item) => total + item.quantity, 0);
    const getCartTotal = () => getCartItems().reduce((total, item) => total + (item.product.precio * item.quantity), 0);
    const renderProducts = () => {
      const visibleProducts = isEditingMode() ? products : products.filter(isProductVisible);
      const sortedProducts = [...visibleProducts];
      const compareNames = (a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" });
      const sortValue = sortSelect ? sortSelect.value : "name-asc";
      if (sortValue === "price-asc") {
        sortedProducts.sort((a, b) => a.precio - b.precio || compareNames(a, b));
      } else if (sortValue === "price-desc") {
        sortedProducts.sort((a, b) => b.precio - a.precio || compareNames(a, b));
      } else if (sortValue === "name-desc") {
        sortedProducts.sort((a, b) => compareNames(b, a));
      } else {
        sortedProducts.sort(compareNames);
      }

      const fragment = document.createDocumentFragment();
      sortedProducts.forEach((product, index) => fragment.appendChild(createProductCard(product, index)));
      grid.replaceChildren(fragment);
      observeReveals(grid);
    };

    const updateProductCard = (product) => {
      const currentCard = Array.from(grid.querySelectorAll(".product-card"))
        .find((card) => card.dataset.productId === String(product.id));
      if (!currentCard) {
        renderProducts();
        return;
      }
      const index = Array.prototype.indexOf.call(grid.children, currentCard);
      const replacement = createProductCard(product, index);
      replacement.removeAttribute("data-reveal");
      replacement.style.transitionDelay = "";
      currentCard.replaceWith(replacement);
    };

    const setCartOpen = (open) => {
      if (!cartPanel || !cartOverlay) return;
      cartPanel.hidden = !open;
      cartOverlay.hidden = !open;
      document.body.classList.toggle("cart-open", open);
      if (cartToggle) {
        cartToggle.setAttribute("aria-expanded", String(open));
        cartToggle.setAttribute("aria-pressed", String(open));
      }
      if (open) {
        lastFocused = document.activeElement;
        if (cartClose) cartClose.focus();
      } else if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
        lastFocused = null;
      }
    };

    const renderCart = () => {
      if (!cartItems) return;
      const items = getCartItems();
      const count = getCartCount();
      if (cartCount) cartCount.textContent = String(count);
      if (cartToggle) {
        const floatingQty = cartToggle.querySelector(".cart-qty");
        if (floatingQty) {
          floatingQty.textContent = String(count);
          floatingQty.hidden = count <= 0;
        }
      }
      document.querySelectorAll("[data-product-qty]").forEach((element) => {
        const quantity = cart.get(element.dataset.productQty) || 0;
        element.textContent = String(quantity);
        element.hidden = quantity <= 0;
      });
      if (!items.length) {
        cartItems.innerHTML = '<p class="cart-panel__empty">Tu carrito está vacío. Agrega productos de Cúmulo para armar tu pedido.</p>';
        if (cartTotal) cartTotal.textContent = formatPrice(0, "COP");
        if (buyButton) {
          buyButton.classList.add("is-disabled");
          buyButton.setAttribute("aria-disabled", "true");
          buyButton.setAttribute("tabindex", "-1");
          buyButton.href = `https://wa.me/${whatsappNumber}`;
        }
        return;
      }

      cartItems.innerHTML = items.map(({ product, quantity }) => {
        const unitPrice = formatPrice(product.precio, product.moneda);
        const subtotal = formatPrice(product.precio * quantity, product.moneda);
        return `
          <div class="cart-item" data-cart-id="${escapeHTML(product.id)}">
            ${product.imagen ? `<img class="cart-item__image" src="${escapeHTML(product.imagen)}" alt="" width="64" height="64" loading="lazy">` : ""}
            <div class="cart-item__info">
              <p class="cart-item__name">${escapeHTML(product.nombre)}</p>
              <p class="cart-item__price">${escapeHTML(unitPrice)} c/u</p>
              <div class="cart-item__controls">
                <button type="button" class="cart-item__qty-btn" data-cart-action="decrement" aria-label="Restar una unidad de ${escapeHTML(product.nombre)}">−</button>
                <span class="cart-item__qty" aria-label="Cantidad">${quantity}</span>
                <button type="button" class="cart-item__qty-btn" data-cart-action="increment" aria-label="Sumar una unidad de ${escapeHTML(product.nombre)}">+</button>
                <button type="button" class="cart-item__remove" data-cart-action="remove" aria-label="Quitar ${escapeHTML(product.nombre)}">Quitar</button>
              </div>
            </div>
            <p class="cart-item__subtotal">${escapeHTML(subtotal)}</p>
          </div>
        `;
      }).join("");

      const total = formatPrice(getCartTotal(), "COP");
      if (cartTotal) cartTotal.textContent = total;

      if (buyButton) {
        const lines = items.map(({ product, quantity }) => {
          const subtotal = formatPrice(product.precio * quantity, product.moneda);
          return `- ${quantity} x ${product.nombre}: ${subtotal}`;
        });
        const message = `Hola Cúmulo, quiero hacer este pedido de Astrochaza:\n${lines.join("\n")}\nTotal: ${total}`;
        buyButton.classList.remove("is-disabled");
        buyButton.removeAttribute("aria-disabled");
        buyButton.removeAttribute("tabindex");
        buyButton.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      }
    };

    const addToCart = (id) => {
      const product = getProduct(id);
      if (!product || !isProductVisible(product)) return;
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCart();
    };
    const toggleProductVisibility = async (id) => {
      const product = getProduct(id);
      const key = String(id);
      if (!product || !isEditingMode() || pendingProductVisibility.has(key)) return;
      const previousVisible = isProductVisible(product);
      const nextVisible = !isProductVisible(product);
      const previousQuantity = cart.get(id);
      pendingProductVisibility.add(key);
      product.visible = nextVisible;
      if (!nextVisible) cart.delete(id);
      updateProductCard(product);
      renderCart();
      setAdminStatus("Actualizando visibilidad…", "info");
      try {
        const token = sessionStorage.getItem("cumulo-admin-token") || "";
        const result = await updateContent({
          sheet: "astrochaza",
          row: product._row,
          identity: product.id,
          updates: { visible: nextVisible },
          token
        });
        if (!result || result.ok !== true) {
          throw new Error(result && result.error ? result.error : "Apps Script no confirmó los cambios.");
        }
        setAdminStatus(
          nextVisible ? "El producto vuelve a ser visible para los visitantes." : "El producto quedó oculto para los visitantes.",
          "success"
        );
      } catch (error) {
        product.visible = previousVisible;
        if (previousQuantity !== undefined) cart.set(id, previousQuantity);
        updateProductCard(product);
        renderCart();
        setAdminStatus(error && error.message ? error.message : "No se pudo actualizar la visibilidad del producto.", "error");
      } finally {
        pendingProductVisibility.delete(key);
        const button = Array.from(grid.querySelectorAll("[data-toggle-product-visibility]"))
          .find((item) => item.dataset.toggleProductVisibility === key) || null;
        if (button) {
          button.disabled = false;
          button.removeAttribute("aria-busy");
        }
      }
    };

    const changeCartItem = (id, action) => {
      if (!cart.has(id)) return;
      if (action === "increment") {
        cart.set(id, cart.get(id) + 1);
      } else if (action === "decrement") {
        if (cart.get(id) <= 1) cart.delete(id);
        else cart.set(id, cart.get(id) - 1);
      } else if (action === "remove") {
        cart.delete(id);
      }
      renderCart();
    };

    grid.addEventListener("click", (event) => {
      const visibilityButton = event.target.closest("[data-toggle-product-visibility]");
      if (visibilityButton && grid.contains(visibilityButton)) {
        event.preventDefault();
        event.stopPropagation();
        toggleProductVisibility(visibilityButton.dataset.toggleProductVisibility);
        return;
      }
      const button = event.target.closest("[data-add-to-cart]");
      if (button && grid.contains(button)) {
        addToCart(button.dataset.addToCart);
        return;
      }
      const card = event.target.closest(".product-card");
      if (!card || !grid.contains(card)) return;
      advanceImageVariant(card.querySelector("img"));
    });
    if (sortSelect) sortSelect.addEventListener("change", renderProducts);

    if (cartItems) {
      cartItems.addEventListener("click", (event) => {
        const button = event.target.closest("[data-cart-action]");
        if (!button || !cartItems.contains(button)) return;
        const row = button.closest("[data-cart-id]");
        if (!row) return;
        changeCartItem(row.dataset.cartId, button.dataset.cartAction);
      });
    }

    if (cartClose) cartClose.addEventListener("click", () => setCartOpen(false));
    if (cartOverlay) cartOverlay.addEventListener("click", () => setCartOpen(false));
    if (buyButton) {
      buyButton.addEventListener("click", (event) => {
        if (buyButton.getAttribute("aria-disabled") === "true") event.preventDefault();
      });
    }
    if (cartToggle) {
      cartToggle.addEventListener("click", (event) => {
        event.preventDefault();
        setCartOpen(!cartPanel || cartPanel.hidden);
      });
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && cartPanel && !cartPanel.hidden) setCartOpen(false);
    });
    window.addEventListener("hashchange", () => {
      if (cartPanel && !cartPanel.hidden) setCartOpen(false);
    });

    const load = async () => {
      grid.setAttribute("aria-busy", "true");
      renderSkeletons(grid, 3);
      try {
        const data = await fetchSheet("astrochaza", isAstrochazaData);
        products = data.Astrochaza.map((product) => ({
          ...product,
          visible: product.visible !== false
        }));
        renderProducts();
        grid.setAttribute("aria-busy", "false");
        renderCart();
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

    window.addEventListener("cumulo:content-updated", (event) => {
      if (event.detail && event.detail.sheet === "astrochaza") load();
    });
    window.addEventListener("cumulo:admin-mode-changed", () => {
      if (!isEditingMode()) setAdminStatus("");
      renderProducts();
      renderCart();
    });

    renderCart();
    load();
  };

  initAstrochaza();
})();
