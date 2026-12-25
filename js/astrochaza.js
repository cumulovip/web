(() => {
  "use strict";

  const { CONFIG, fetchSheet, escapeHTML, advanceImageVariant, renderState, renderSkeletons, observeReveals } = window.Cumulo;

  const isAstrochazaData = (data) => Boolean(
    data && Array.isArray(data.Astrochaza) && data.Astrochaza.length > 0 &&
    data.Astrochaza.every((product) => (
      product &&
      product.id &&
      product.nombre &&
      product.descripcion &&
      typeof product.precio === "number" &&
      /^assets\/img\/astrochaza\/[^/]+\.webp$/i.test(product.imagen || "")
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
    card.className = "product-card";
    card.dataset.reveal = "";
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    const price = formatPrice(product.precio, "COP");
    const image = product.imagen || document.getElementById("astrochaza").dataset.defaultImage;
    card.innerHTML = `
      <div class="product-card__media">
        <img src="${escapeHTML(image)}" alt="${escapeHTML(product.nombre)}" loading="lazy" width="1200" height="1200">
        <button class="product-card__cart" type="button" data-add-to-cart="${escapeHTML(product.id)}" aria-label="Agregar ${escapeHTML(product.nombre)} al carrito">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/></svg>
          <span class="cart-qty" data-product-qty="${escapeHTML(product.id)}" hidden>0</span>
        </button>
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${escapeHTML(product.nombre)}</h3>
        <p class="product-card__price">${escapeHTML(price)}</p>
        <p class="product-card__desc">${escapeHTML(product.descripcion)}</p>
      </div>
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
    const cart = new Map();
    let products = [];
    const whatsappNumber = section.dataset.whatsappNumber;
    let lastFocused = null;

    const getProduct = (id) => products.find((product) => product.id == id);
    const getCartItems = () => [...cart.entries()]
      .map(([id, quantity]) => ({ product: getProduct(id), quantity }))
      .filter((item) => item.product && item.quantity > 0);
    const getCartCount = () => getCartItems().reduce((total, item) => total + item.quantity, 0);
    const getCartTotal = () => getCartItems().reduce((total, item) => total + (item.product.precio * item.quantity), 0);
    const renderProducts = () => {
      const sortedProducts = [...products];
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
            <img class="cart-item__image" src="${escapeHTML(product.imagen)}" alt="" width="64" height="64" loading="lazy">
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
      if (!getProduct(id)) return;
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCart();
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
        products = data.Astrochaza;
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

    renderCart();
    load();
  };

  initAstrochaza();
})();
