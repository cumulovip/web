(() => {
  "use strict";

  const { CONFIG, fetchSheet, escapeHTML, normalizeImageSrc, renderState, renderSkeletons, observeReveals, updateContent } = window.Cumulo;

  const ICON_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const ICON_EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.7 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2"/><path d="M6.6 6.6A17.5 17.5 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/></svg>';
  const pendingProductVisibility = new Set();

  const isProductVisible = (product) => !product || product.visible !== false;
  const isEditingMode = () => Boolean(window.CumuloAdmin && window.CumuloAdmin.enabled);
  const isProductImageUrl = (value) => !value || /^(?:https?:\/\/|\/|assets\/)\S+$/i.test(String(value).trim());
  const normalizeSearchText = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  const getSearchTokens = (value) => normalizeSearchText(value).split(/\s+/).filter(Boolean);

  const getProductPhotoUrl = (item) => {
    if (typeof item === "string") return item.trim();
    if (item && typeof item.url === "string") return item.url.trim();
    return "";
  };

  const hasValidProductPhotos = (value) => {
    if (value === undefined || value === null || value === "") return true;
    if (typeof value === "string") {
      return value.split(/[;\n]+/).every((url) => {
        const trimmed = url.trim();
        return !trimmed || isProductImageUrl(trimmed);
      });
    }
    return Array.isArray(value) && value.every((item) => {
      const url = getProductPhotoUrl(item);
      return Boolean(url) && isProductImageUrl(url);
    });
  };

  const normalizeProductPhotos = (product) => {
    const rawPhotos = Array.isArray(product.fotos)
      ? product.fotos
      : String(product.fotos || "").split(/[;\n]+/).map((value) => value.trim()).filter(Boolean);
    const photos = [product.imagen || ""].concat(rawPhotos.map(getProductPhotoUrl))
      .map((url) => normalizeImageSrc(url))
      .filter((url) => url && isProductImageUrl(url));
    return [...new Set(photos)];
  };

  const getDefaultProductCharacteristics = (product) => {
    const text = normalizeSearchText(`${product.nombre || ""} ${product.descripcion || ""}`);
    if (/(libro|revista|guia|cuaderno|cuadernillo|libreta|edicion|lectura)/.test(text)) {
      return "Tamaño: 14 × 21 cm\nMaterial: papel\nPáginas: según edición";
    }
    if (/(camiseta|playera|buzo|sudadera|ropa|tela)/.test(text)) {
      return "Tamaño: S, M, L, XL\nMaterial: algodón";
    }
    if (/(taza|mug)/.test(text)) {
      return "Capacidad: 330 ml\nMaterial: cerámica";
    }
    if (/(sticker|calcoman|pegatina)/.test(text)) {
      return "Tamaño: 8 × 8 cm\nMaterial: vinilo";
    }
    if (/(poster|afiche|lamina)/.test(text)) {
      return "Tamaño: 30 × 45 cm\nMaterial: papel";
    }
    return "Tamaño: estándar\nMaterial: según diseño\nAcabado: alta calidad";
  };

  const isAstrochazaData = (data) => Boolean(
    data && Array.isArray(data.Astrochaza) && data.Astrochaza.length > 0 &&
    data.Astrochaza.every((product) => (
      product &&
      product.id &&
      product.nombre &&
      product.descripcion &&
      typeof product.precio === "number" &&
      isProductImageUrl(product.imagen) &&
      (product.caracteristicas === undefined || product.caracteristicas === null || typeof product.caracteristicas === "string") &&
      hasValidProductPhotos(product.fotos)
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
    card.tabIndex = 0;
    card.setAttribute("aria-label", `Ver detalles de ${product.nombre}`);
    card.style.transitionDelay = `${Math.min(index, 5) * 60}ms`;
    const price = formatPrice(product.precio, "COP");
    const photos = normalizeProductPhotos(product);
    const image = photos[0] || normalizeImageSrc(product.imagen || "");
    const imageMarkup = image
      ? `<img src="${escapeHTML(image)}" data-image-source="${escapeHTML(image)}" alt="${escapeHTML(product.nombre)}" loading="lazy" width="1200" height="1200" onerror="window.Cumulo.handleImageError(this)">`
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
    const searchInput = document.getElementById("astrochazaSearch");
    const cartCount = document.getElementById("astrochazaCartCount");
    const cartPanel = document.getElementById("astrochazaCartPanel");
    const cartOverlay = document.getElementById("astrochazaCartOverlay");
    const cartClose = document.getElementById("astrochazaCartClose");
    const cartItems = document.getElementById("astrochazaCartItems");
    const cartTotal = document.getElementById("astrochazaCartTotal");
    const cartSubtotal = document.getElementById("astrochazaCartSubtotal");
    const cartDiscount = document.getElementById("astrochazaCartDiscount");
    const cartDiscountPoints = document.getElementById("astrochazaCartDiscountPoints");
    const cartStatus = document.getElementById("astrochazaCartStatus");
    const buyButton = document.getElementById("astrochazaCartBuy");
    const cartToggle = document.querySelector(".floating-cart");
    const adminStatus = document.getElementById("astrochazaAdminStatus");
    const cart = new Map();
    let products = [];
    let pointsAvailable = 0;
    let redeeming = false;
    const whatsappNumber = section.dataset.whatsappNumber;
    let lastFocused = null;

    const setAdminStatus = (message, type = "error") => {
      if (!adminStatus) return;
      adminStatus.textContent = message;
      adminStatus.dataset.type = type;
      adminStatus.hidden = !message;
    };

    const setCartStatus = (message, type = "error") => {
      if (!cartStatus) return;
      cartStatus.textContent = message;
      cartStatus.dataset.type = type;
      cartStatus.hidden = !message;
    };

    const syncPoints = () => {
      pointsAvailable = Math.max(0, Math.floor(Number(window.CumuloPoints?.getAvailablePoints?.()) || 0));
      renderCart();
    };
    const getProduct = (id) => products.find((product) => product.id == id);
    const getCartItems = () => [...cart.entries()]
      .map(([id, quantity]) => ({ product: getProduct(id), quantity }))
      .filter((item) => item.product && item.quantity > 0 && isProductVisible(item.product));
    const getCartCount = () => getCartItems().reduce((total, item) => total + item.quantity, 0);
    const getCartTotal = () => getCartItems().reduce((total, item) => total + (item.product.precio * item.quantity), 0);
    const getRedeemPoints = (subtotal) => Math.min(pointsAvailable, Math.max(0, Math.floor(subtotal)));
    const renderProducts = () => {
      const visibleProducts = isEditingMode() ? products : products.filter(isProductVisible);
      const tokens = getSearchTokens(searchInput ? searchInput.value : "");
      const searchedProducts = tokens.length
        ? visibleProducts.filter((product) => {
            const haystack = normalizeSearchText([
              product.nombre,
              product.descripcion,
              product.caracteristicas
            ].join(" "));
            return tokens.every((token) => haystack.includes(token));
          })
        : visibleProducts;
      const sortedProducts = [...searchedProducts];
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

      if (!sortedProducts.length) {
        renderState(grid, {
          title: tokens.length ? "Sin productos para tu búsqueda" : "Sin productos disponibles",
          message: tokens.length
            ? "Prueba con otro término."
            : "Pronto agregaremos nuevos productos al catálogo."
        });
        return;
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
        window.CumuloPoints?.awardNavigation?.("productos_carrito");
        const refresh = window.CumuloPoints?.refresh?.();
        if (refresh && typeof refresh.then === "function") {
          refresh.then(syncPoints).catch(() => {});
        } else {
          syncPoints();
        }
        setCartStatus("");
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
        if (cartSubtotal) cartSubtotal.textContent = formatPrice(0, "COP");
        if (cartDiscount) cartDiscount.textContent = "−$ 0";
        if (cartDiscountPoints) cartDiscountPoints.textContent = "(0 pts)";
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
            ${product.imagen ? `<img class="cart-item__image" src="${escapeHTML(normalizeImageSrc(product.imagen))}" data-image-source="${escapeHTML(product.imagen)}" alt="" width="64" height="64" loading="lazy" onerror="window.Cumulo.handleImageError(this)">` : ""}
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

      const subtotalAmount = getCartTotal();
      const discountAmount = getRedeemPoints(subtotalAmount);
      const finalAmount = subtotalAmount - discountAmount;
      const subtotalText = formatPrice(subtotalAmount, "COP");
      const discountText = formatPrice(discountAmount, "COP");
      const totalText = formatPrice(finalAmount, "COP");
      if (cartSubtotal) cartSubtotal.textContent = subtotalText;
      if (cartDiscount) cartDiscount.textContent = `−${discountText}`;
      if (cartDiscountPoints) {
        cartDiscountPoints.textContent = `(${discountAmount.toLocaleString("es-CO")} pts)`;
      }
      if (cartTotal) cartTotal.textContent = totalText;

      if (buyButton) {
        const lines = items.map(({ product, quantity }) => {
          const subtotal = formatPrice(product.precio * quantity, product.moneda);
          return `- ${quantity} x ${product.nombre}: ${subtotal}`;
        });
        const message = discountAmount > 0
          ? `Hola Cúmulo, quiero hacer este pedido de Astrochaza:\n${lines.join("\n")}\nSubtotal: ${subtotalText}\nDescuento con puntos (${discountAmount.toLocaleString("es-CO")} pts): -${discountText}\nTotal a pagar: ${totalText}`
          : `Hola Cúmulo, quiero hacer este pedido de Astrochaza:\n${lines.join("\n")}\nTotal a pagar: ${totalText}`;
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
      window.CumuloPoints?.awardNavigation?.("productos_agregar");
    };

    const productDialog = document.createElement("dialog");
    productDialog.className = "profile-dialog profile-dialog--product";
    productDialog.setAttribute("aria-labelledby", "productDialogTitle");
    productDialog.innerHTML = `
      <div class="profile-dialog__panel product-dialog__panel">
        <header class="profile-dialog__header">
          <div>
            <p class="profile-dialog__eyebrow">Catálogo de productos</p>
            <h2 class="profile-dialog__title" id="productDialogTitle" data-product-dialog-title></h2>
          </div>
          <button class="profile-dialog__close" type="button" aria-label="Cerrar" data-product-dialog-close>×</button>
        </header>
        <div class="product-dialog__layout">
          <div class="product-dialog__gallery">
            <div class="product-dialog__gallery-inner" data-product-dialog-gallery></div>
            <div class="product-dialog__actions" data-product-dialog-actions></div>
          </div>
          <div class="product-dialog__info">
            <p class="product-dialog__price" data-product-dialog-price></p>
            <p class="product-dialog__description" data-product-dialog-description></p>
            <div class="product-dialog__characteristics" data-product-dialog-characteristics>
              <p class="product-dialog__characteristics-title">Características</p>
              <p class="product-dialog__characteristics-text" data-product-dialog-characteristics-text></p>
            </div>
            <p class="product-dialog__status" data-product-dialog-status role="status" aria-live="polite" hidden></p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(productDialog);
    const productDialogTitle = productDialog.querySelector("[data-product-dialog-title]");
    const productDialogPrice = productDialog.querySelector("[data-product-dialog-price]");
    const productDialogDescription = productDialog.querySelector("[data-product-dialog-description]");
    const productDialogCharacteristics = productDialog.querySelector("[data-product-dialog-characteristics]");
    const productDialogCharacteristicsText = productDialog.querySelector("[data-product-dialog-characteristics-text]");
    const productDialogActions = productDialog.querySelector("[data-product-dialog-actions]");
    const productDialogStatus = productDialog.querySelector("[data-product-dialog-status]");
    const productDialogGallery = productDialog.querySelector("[data-product-dialog-gallery]");

    const renderProductGallery = (product, photos) => {
      productDialogGallery.replaceChildren();
      if (!photos.length) {
        productDialogGallery.innerHTML = '<p class="product-dialog__empty">Este producto aún no tiene imágenes.</p>';
        return;
      }
      const title = product.nombre || "Producto";
      if (photos.length === 1) {
        productDialogGallery.innerHTML = `
          <figure class="product-dialog__single">
            <img src="${escapeHTML(photos[0])}" data-image-source="${escapeHTML(photos[0])}" alt="${escapeHTML(title)}" referrerpolicy="no-referrer" onerror="window.Cumulo.handleImageError(this)">
          </figure>
        `;
        return;
      }
      const slides = photos.map((url, index) => `
        <figure class="event-carousel__slide" role="group" aria-roledescription="diapositiva" aria-label="${index + 1} de ${photos.length}">
          <img src="${escapeHTML(url)}" data-image-source="${escapeHTML(url)}" alt="${escapeHTML(title)} - imagen ${index + 1}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer" draggable="false" onerror="window.Cumulo.handleImageError(this)">
        </figure>
      `).join("");
      const dots = photos.map((url, index) => `
        <button class="event-carousel__dot${index === 0 ? " is-active" : ""}" type="button" data-product-dot="${index}" aria-label="Ir a la imagen ${index + 1}" aria-pressed="${index === 0}"></button>
      `).join("");
      productDialogGallery.innerHTML = `
        <div class="event-carousel product-dialog__carousel" aria-roledescription="carrusel" aria-label="Imágenes de ${escapeHTML(title)}">
          <div class="event-carousel__viewport">
            <div class="event-carousel__track" data-product-track>${slides}</div>
          </div>
          <div class="event-carousel__dots" role="group" aria-label="Seleccionar imagen">${dots}</div>
        </div>
      `;
      const carousel = productDialogGallery.querySelector(".product-dialog__carousel");
      const viewport = productDialogGallery.querySelector(".event-carousel__viewport");
      const track = productDialogGallery.querySelector("[data-product-track]");
      const dotButtons = Array.from(productDialogGallery.querySelectorAll("[data-product-dot]"));
      let current = 0;
      let suppressClickUntil = 0;
      const goTo = (index) => {
        current = (index + photos.length) % photos.length;
        if (track) {
          track.style.transition = "";
          track.style.transform = `translateX(-${current * 100}%)`;
        }
        dotButtons.forEach((dot, dotIndex) => {
          const active = dotIndex === current;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
      };
      if (track) {
        track.addEventListener("click", () => {
          if (Date.now() < suppressClickUntil) return;
          goTo(current + 1);
        });
      }
      dotButtons.forEach((dot, index) => dot.addEventListener("click", () => goTo(index)));
      if (carousel) {
        carousel.addEventListener("keydown", (keyEvent) => {
          if (keyEvent.key === "ArrowLeft") {
            keyEvent.preventDefault();
            goTo(current - 1);
          } else if (keyEvent.key === "ArrowRight") {
            keyEvent.preventDefault();
            goTo(current + 1);
          }
        });
      }
      if (viewport && track) {
        let dragState = null;
        const finishDrag = (event, canceled) => {
          if (!dragState || event.pointerId !== dragState.pointerId) return;
          const drag = dragState;
          dragState = null;
          viewport.classList.remove("is-dragging");
          if (!drag.moved) return;
          if (canceled) {
            goTo(current);
            return;
          }
          suppressClickUntil = Date.now() + 320;
          const deltaX = event.clientX - drag.startX;
          const deltaY = event.clientY - drag.startY;
          if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) {
            goTo(current);
            return;
          }
          goTo(current + (deltaX < 0 ? 1 : -1));
        };
        viewport.addEventListener("pointerdown", (event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          dragState = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            moved: false
          };
        });
        viewport.addEventListener("pointermove", (event) => {
          if (!dragState || event.pointerId !== dragState.pointerId) return;
          const deltaX = event.clientX - dragState.startX;
          const deltaY = event.clientY - dragState.startY;
          if (!dragState.moved) {
            if (Math.abs(deltaX) < 8 && Math.abs(deltaY) < 8) return;
            if (Math.abs(deltaY) > Math.abs(deltaX)) {
              dragState = null;
              return;
            }
            dragState.moved = true;
            viewport.classList.add("is-dragging");
            track.style.transition = "none";
          }
          event.preventDefault();
          let offset = deltaX;
          if ((current === 0 && deltaX > 0) || (current === photos.length - 1 && deltaX < 0)) {
            offset = deltaX * 0.35;
          }
          track.style.transform = `translateX(calc(${-current * 100}% + ${offset}px))`;
        });
        viewport.addEventListener("pointerup", (event) => finishDrag(event, false));
        viewport.addEventListener("pointercancel", (event) => finishDrag(event, true));
      }
    };

    const openProductDialog = (product) => {
      if (!product) return;
      window.CumuloPoints?.awardNavigation?.("productos_abrir");
      productDialogTitle.textContent = product.nombre || "Producto";
      productDialogPrice.textContent = formatPrice(product.precio, "COP");
      productDialogDescription.textContent = product.descripcion || "";
      const characteristics = String(product.caracteristicas || "").trim() || getDefaultProductCharacteristics(product);
      productDialogCharacteristics.hidden = false;
      productDialogCharacteristicsText.textContent = characteristics;
      productDialogActions.innerHTML = isProductVisible(product)
        ? `<button class="product-dialog__cart" type="button" data-product-dialog-add="${escapeHTML(product.id)}" aria-label="Agregar ${escapeHTML(product.nombre || "producto")} al carrito" title="Agregar al carrito">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/></svg>
          </button>`
        : '<p class="product-dialog__hidden-note">Este producto está oculto para los visitantes.</p>';
      productDialogStatus.hidden = true;
      productDialogStatus.textContent = "";
      renderProductGallery(product, normalizeProductPhotos(product));
      if (!productDialog.open) productDialog.showModal();
    };

    productDialog.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (event.target === productDialog || target.closest("[data-product-dialog-close]")) {
        productDialog.close();
        return;
      }
      const addButton = target.closest("[data-product-dialog-add]");
      if (addButton) {
        addToCart(addButton.dataset.productDialogAdd);
        productDialogStatus.textContent = "Producto agregado al carrito.";
        productDialogStatus.hidden = false;
        productDialogStatus.dataset.type = "success";
      }
    });

    productDialog.addEventListener("close", () => {
      productDialogGallery.replaceChildren();
      productDialogActions.replaceChildren();
      productDialogStatus.hidden = true;
    });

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
      openProductDialog(getProduct(card.dataset.productId));
    });
    grid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest(".product-card");
      if (!card || event.target !== card || !grid.contains(card)) return;
      event.preventDefault();
      openProductDialog(getProduct(card.dataset.productId));
    });
    if (searchInput) {
      const updateSearch = () => {
        renderProducts();
        if (String(searchInput.value || "").trim()) {
          window.CumuloPoints?.awardNavigation?.("productos_buscar");
        }
      };
      searchInput.addEventListener("input", updateSearch);
      searchInput.addEventListener("search", updateSearch);
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        renderProducts();
        window.CumuloPoints?.awardNavigation?.("productos_ordenar");
      });
    }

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
      buyButton.addEventListener("click", async (event) => {
        if (buyButton.getAttribute("aria-disabled") === "true") {
          event.preventDefault();
          return;
        }
        const items = getCartItems();
        const subtotalAmount = getCartTotal();
        const discountAmount = getRedeemPoints(subtotalAmount);
        if (discountAmount <= 0) {
          window.CumuloPoints?.awardPoint?.({ tipo: "compra_whatsapp" });
          return;
        }
        event.preventDefault();
        if (redeeming) return;
        const lines = items.map(({ product, quantity }) => {
          const subtotal = formatPrice(product.precio * quantity, product.moneda);
          return `- ${quantity} x ${product.nombre}: ${subtotal}`;
        });
        const subtotalText = formatPrice(subtotalAmount, "COP");
        const discountText = formatPrice(discountAmount, "COP");
        const totalText = formatPrice(subtotalAmount - discountAmount, "COP");
        const pendingWindow = window.open("about:blank", "_blank");
        redeeming = true;
        buyButton.classList.add("is-disabled");
        buyButton.setAttribute("aria-disabled", "true");
        setCartStatus("Generando código de canje…", "info");
        try {
          const codeResult = await window.CumuloPoints?.requestRedemptionCode?.(
            discountAmount,
            `Canje en Astrochaza (${discountAmount.toLocaleString("es-CO")} pts)`
          );
          if (!codeResult || !codeResult.codigo) throw new Error("No se pudo generar el código de canje.");
          const code = String(codeResult.codigo).trim();
          const message = `Hola Cúmulo, quiero hacer este pedido de Astrochaza:\n${lines.join("\n")}\nSubtotal: ${subtotalText}\nDescuento con puntos (${discountAmount.toLocaleString("es-CO")} pts): -${discountText}\nCódigo de canje (válido por 1 día): ${code}\nTotal a pagar: ${totalText}`;
          const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
          setCartStatus(`Código de canje: ${code}. Válido por 1 día. Abriendo WhatsApp…`, "success");
          try {
            await window.CumuloPoints?.awardPoint?.({ tipo: "compra_whatsapp" });
          } catch (awardError) {
            console.error("No se pudieron registrar los puntos de la compra.", awardError);
          }
          syncPoints();
          if (pendingWindow) pendingWindow.location.href = url;
          else window.location.href = url;
        } catch (error) {
          if (pendingWindow) pendingWindow.close();
          setCartStatus(error && error.message ? error.message : "No se pudo generar el código de canje.", "error");
          renderCart();
        } finally {
          redeeming = false;
          buyButton.classList.remove("is-disabled");
          buyButton.removeAttribute("aria-disabled");
        }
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
          caracteristicas: String(product.caracteristicas || "").trim(),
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
    window.addEventListener("cumulo:points-change", syncPoints);
    window.addEventListener("cumulo:profile-change", syncPoints);

    syncPoints();
    load();
  };

  initAstrochaza();
})();
