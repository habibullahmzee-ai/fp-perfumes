(() => {
  const cfg = window.STORE_CONFIG;
  const STORAGE_KEY = "fp_cart_v1";
  const LAST_ORDER_KEY = "fp_last_order";
  const SITE_URL = "https://fp-perfumes.vercel.app/";
  const URL_PARAM = "perfume";

  const state = {
    category: "all",
    family: "all",
    origin: "all",
    house: "all",
    search: "",
    selectedVariants: {}, // productId -> variant index
    cart: loadCart(),
    quiz: {
      audience: "men",
      occasion: "evening",
      mood: "woody"
    }
  };

  // Initialize default variant selection (first size) for each product
  cfg.products.forEach((p) => {
    state.selectedVariants[p.id] = 0;
  });

  // Elements
  const els = {
    brandNav: document.getElementById("brand-name-nav"),
    brandSloganNav: document.getElementById("brand-slogan-nav"),
    brandFooter: document.getElementById("brand-name-footer"),
    brandCopy: document.getElementById("brand-name-copy"),
    freeShipLabel: document.getElementById("free-ship-label"),
    inlineFreeShip: document.getElementById("inline-free-ship"),
    dispatchLabel: document.getElementById("dispatch-label"),
    originCityLabel: document.getElementById("origin-city-label"),
    faqDeliveryText: document.getElementById("faq-delivery-text"),
    headerWaBtn: document.getElementById("header-whatsapp-btn"),
    footerWaLink: document.getElementById("footer-whatsapp-link"),
    footerInstagram: document.getElementById("footer-instagram"),
    footerEmail: document.getElementById("footer-email"),
    footerCity: document.getElementById("footer-city"),
    currentYear: document.getElementById("current-year"),

    productGrid: document.getElementById("product-grid"),
    catalogSearch: document.getElementById("catalog-search"),
    companyFilter: document.getElementById("company-filter"),
    catalogCount: document.getElementById("catalog-count"),
    reviewsGrid: document.getElementById("reviews-grid"),
    quizCard: document.getElementById("quiz-card"),
    quizResult: document.getElementById("quiz-result"),

    cartCount: document.getElementById("cart-count"),
    openCartBtn: document.getElementById("open-cart-btn"),
    closeCartBtn: document.getElementById("close-cart-btn"),
    cartBackdrop: document.getElementById("cart-drawer-backdrop"),
    freeShipBanner: document.getElementById("free-ship-banner"),
    cartItemsList: document.getElementById("cart-items-list"),
    cartFooter: document.getElementById("cart-footer"),
    cartSubtotal: document.getElementById("cart-subtotal"),
    cartShipping: document.getElementById("cart-shipping"),
    cartTotal: document.getElementById("cart-total"),
    proceedCheckoutBtn: document.getElementById("proceed-checkout-btn"),

    productModal: document.getElementById("product-modal"),
    closeProductModal: document.getElementById("close-product-modal"),
    productModalBody: document.getElementById("product-modal-body"),

    checkoutModal: document.getElementById("checkout-modal"),
    closeCheckoutModal: document.getElementById("close-checkout-modal"),
    checkoutForm: document.getElementById("checkout-form"),
    checkoutMiniSummary: document.getElementById("checkout-mini-summary"),
    orderConfirmedView: document.getElementById("order-confirmed-view"),
    confirmedOrderId: document.getElementById("confirmed-order-id"),
    orderReceiptBox: document.getElementById("order-receipt-box"),
    whatsappSendOrderBtn: document.getElementById("whatsapp-send-order-btn"),
    copyOrderBtn: document.getElementById("copy-order-btn"),

    toast: document.getElementById("toast")
  };

  function formatMoney(amount) {
    return `${cfg.currencySymbol} ${Number(amount).toLocaleString("en-US")}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildWhatsAppUrl(message) {
    const cleanPhone = String(cfg.whatsappNumber || "").replace(/[^\d]/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.remove("visible");
    }, 2400);
  }

  function hydrateBrandMeta() {
    document.title = `${cfg.brandName} (${cfg.brandShort || "FP"}) — ${cfg.slogan || ""}`;
    els.brandNav.textContent = cfg.brandName;
    if (els.brandSloganNav && cfg.slogan) els.brandSloganNav.textContent = cfg.slogan;
    els.brandFooter.textContent = cfg.brandName;
    els.brandCopy.textContent = cfg.brandName;
    els.freeShipLabel.textContent = formatMoney(cfg.freeDeliveryThreshold);
    els.inlineFreeShip.textContent = formatMoney(cfg.freeDeliveryThreshold);
    els.dispatchLabel.textContent = cfg.dispatchWindow;
    els.originCityLabel.textContent = cfg.cityOrigin;
    els.faqDeliveryText.textContent = `${cfg.dispatchWindow}. Standard delivery takes ${cfg.deliveryEta}.`;
    els.footerInstagram.textContent = `Instagram: ${cfg.instagramHandle}`;
    els.footerEmail.textContent = `Email: ${cfg.supportEmail}`;
    els.footerCity.textContent = `Studio: ${cfg.cityOrigin}`;
    els.currentYear.textContent = String(new Date().getFullYear());

    const helloMsg = `Assalam-o-Alaikum ${cfg.brandName}, I want to ask about your perfumes.`;
    const waHref = buildWhatsAppUrl(helloMsg);
    els.headerWaBtn.href = waHref;
    els.footerWaLink.href = waHref;
  }

  function populateCompanyFilter() {
    if (!els.companyFilter) return;
    const houses = [...new Set(cfg.products.map((p) => p.house).filter(Boolean))];
    els.companyFilter.innerHTML = [
      `<option value="all">All Companies (${cfg.products.length})</option>`,
      ...houses.map((h) => `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`)
    ].join("");
  }

  function getFilteredProducts() {
    const query = state.search.trim().toLowerCase();
    return cfg.products.filter((p) => {
      const catOk = state.category === "all" || p.category === state.category;
      const famOk = state.family === "all" || p.scentFamily === state.family;
      const origOk = state.origin === "all" || p.origin === state.origin;
      const houseOk = state.house === "all" || p.house === state.house;
      const searchOk =
        !query ||
        [p.name, p.house, p.subtitle, p.origin, ...(p.notes?.top || []), ...(p.notes?.heart || []), ...(p.notes?.base || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);
      return catOk && famOk && origOk && houseOk && searchOk;
    });
  }

  function renderProducts() {
    const list = getFilteredProducts();
    if (els.catalogCount) {
      els.catalogCount.textContent = `${list.length} of ${cfg.products.length} scents`;
    }
    if (!list.length) {
      els.productGrid.innerHTML = `
        <div class="empty-bag" style="grid-column: 1 / -1;">
          <p>No perfumes match that filter/search right now. Try resetting your search or selecting "All".</p>
        </div>
      `;
      return;
    }

    els.productGrid.innerHTML = list
      .map((p) => {
        const vIdx = state.selectedVariants[p.id] || 0;
        const variant = p.variants[vIdx] || p.variants[0];
        const previewNotes = [...p.notes.top.slice(0, 1), ...p.notes.heart.slice(0, 1), ...p.notes.base.slice(0, 1)];

        return `
          <article class="product-card" data-product-id="${escapeHtml(p.id)}">
            <div class="product-media">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            </div>
            <div class="product-body">
              <div class="product-badges-row">
                <span class="product-badge">${escapeHtml(p.badge)}</span>
                ${p.origin ? `<span class="origin-badge">${escapeHtml(p.origin)} Oil</span>` : ""}
              </div>
              <div class="product-meta-top">
                <span>${escapeHtml(p.concentration)}</span>
                <span class="stock-dot">● ${escapeHtml(p.stockStatus)}</span>
              </div>
              ${p.house ? `<div class="product-house">House Style: ${escapeHtml(p.house)}</div>` : ""}
              <h3 class="product-title">${escapeHtml(p.name)}</h3>
              <p class="product-subtitle">${escapeHtml(p.subtitle)}</p>

              <div class="notes-chips">
                ${previewNotes.map((n) => `<span class="note-chip">${escapeHtml(n)}</span>`).join("")}
              </div>

              <div class="variant-row" role="group" aria-label="Bottle size for ${escapeHtml(p.name)}">
                ${p.variants
                  .map(
                    (v, i) => `
                  <button
                    type="button"
                    class="variant-btn ${i === vIdx ? "active" : ""}"
                    data-action="select-variant"
                    data-id="${escapeHtml(p.id)}"
                    data-variant-idx="${i}"
                  >${escapeHtml(v.size)}</button>
                `
                  )
                  .join("")}
              </div>

              <div class="price-row">
                <span class="price-now">${formatMoney(variant.price)}</span>
                ${variant.compareAt ? `<span class="price-old">${formatMoney(variant.compareAt)}</span>` : ""}
              </div>

              <div class="card-actions">
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  data-action="add-to-cart"
                  data-id="${escapeHtml(p.id)}"
                >Add to Bag</button>
                <button
                  type="button"
                  class="btn-icon-detail"
                  data-action="open-details"
                  data-id="${escapeHtml(p.id)}"
                >Notes</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderReviews() {
    els.reviewsGrid.innerHTML = cfg.reviews
      .map(
        (r) => `
      <article class="review-card">
        <div>
          <div class="stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}</div>
          <p>"${escapeHtml(r.text)}"</p>
        </div>
        <div class="review-author">
          <strong>${escapeHtml(r.name)} — ${escapeHtml(r.city)}</strong>
          <span>Verified Buyer • ${escapeHtml(r.product)}</span>
        </div>
      </article>
    `
      )
      .join("");
  }

  function scoreProductForQuiz(product) {
    let score = 0;
    if (product.scentFamily === state.quiz.mood) score += 5;
    if (product.category === state.quiz.audience) score += 3;
    if (state.quiz.audience === "unisex" && product.category === "unisex") score += 3;
    if (state.quiz.occasion === "daily" && (product.scentFamily === "fresh" || product.scentFamily === "floral")) {
      score += 2;
    }
    if (state.quiz.occasion === "evening" && (product.scentFamily === "woody" || product.scentFamily === "oriental")) {
      score += 2;
    }
    return score;
  }

  function renderQuizRecommendation() {
    const ranked = [...cfg.products].sort((a, b) => scoreProductForQuiz(b) - scoreProductForQuiz(a));
    const best = ranked[0];
    if (!best) return;

    const firstVariant = best.variants[0];
    els.quizResult.innerHTML = `
      <div>
        <span class="section-kicker">Your Recommended Match</span>
        <div class="quiz-match-top" style="margin-top: 0.5rem;">
          <img src="${escapeHtml(best.image)}" alt="${escapeHtml(best.name)}" />
          <div>
            <h3 style="font-size: 1.55rem;">${escapeHtml(best.name)}</h3>
            <p style="margin: 0.2rem 0; font-size: 0.86rem; color: var(--muted);">${escapeHtml(best.subtitle)}</p>
            <p style="margin: 0; font-size: 0.8rem; font-weight: 600; color: var(--accent-dark);">
              ${escapeHtml(best.concentration)} • ${escapeHtml(best.longevity)}
            </p>
          </div>
        </div>
        <p style="margin: 0.85rem 0 0; font-size: 0.88rem; color: var(--muted);">
          ${escapeHtml(best.description)}
        </p>
      </div>
      <div style="display: grid; gap: 0.5rem;">
        <button
          type="button"
          class="btn btn-primary btn-full"
          data-action="add-quiz-match"
          data-id="${escapeHtml(best.id)}"
        >
          Add ${escapeHtml(firstVariant.size)} to Bag — ${formatMoney(firstVariant.price)}
        </button>
        <button
          type="button"
          class="btn btn-outline btn-sm btn-full"
          data-action="open-details"
          data-id="${escapeHtml(best.id)}"
        >
          Inspect Full Scent Pyramid
        </button>
      </div>
    `;
  }

  // ---------- Deep links & SEO meta ----------
  let homeMeta = null; // captured at boot, after brand hydration

  function slugify(name) {
    return String(name)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function findProductBySlug(slug) {
    const wanted = slugify(slug || "");
    return cfg.products.find((p) => slugify(p.name) === wanted);
  }

  function getSlugFromUrl() {
    return new URLSearchParams(window.location.search).get(URL_PARAM);
  }

  function buildLocalUrl(slug) {
    const params = new URLSearchParams(window.location.search);
    if (slug) params.set(URL_PARAM, slug);
    else params.delete(URL_PARAM);
    const query = params.toString();
    return window.location.pathname + (query ? `?${query}` : "");
  }

  function getMetaDescriptionTag() {
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    return tag;
  }

  function getCanonicalTag() {
    let tag = document.querySelector('link[rel="canonical"]');
    if (!tag) {
      tag = document.createElement("link");
      tag.rel = "canonical";
      document.head.appendChild(tag);
    }
    return tag;
  }

  function setPageMeta(title, description, canonical) {
    document.title = title;
    getMetaDescriptionTag().setAttribute("content", description);
    getCanonicalTag().setAttribute("href", canonical);
  }

  function setProductMeta(product) {
    const full = `${product.name}: ${product.subtitle}. ${product.description}`;
    const description = full.length > 160 ? `${full.slice(0, 157).replace(/\s+\S*$/, "")}...` : full;
    setPageMeta(
      `${product.name} — ${cfg.brandName} (${cfg.brandShort || "FP"})`,
      description,
      `${SITE_URL}?${URL_PARAM}=${slugify(product.name)}`
    );
  }

  function restoreHomeMeta() {
    setPageMeta(homeMeta.title, homeMeta.description, SITE_URL);
  }

  // Makes the modal match the current address (page load and Back/Forward)
  function syncModalWithUrl() {
    const slug = getSlugFromUrl();
    const product = slug ? findProductBySlug(slug) : null;
    if (product) {
      els.checkoutModal.hidden = true;
      closeCart();
      showProductModal(product);
      return;
    }
    if (slug !== null) {
      window.history.replaceState(null, "", buildLocalUrl(null)); // unknown perfume
    }
    els.productModal.hidden = true;
    restoreHomeMeta();
  }

  function openProductModal(productId) {
    const product = cfg.products.find((p) => p.id === productId);
    if (!product) return;
    const slug = slugify(product.name);
    if (getSlugFromUrl() !== slug) {
      window.history.pushState({ fpModal: true }, "", buildLocalUrl(slug));
    }
    showProductModal(product);
  }

  function closeProductModal() {
    if (els.productModal.hidden) return;
    els.productModal.hidden = true;
    restoreHomeMeta();
    if (window.history.state && window.history.state.fpModal) {
      window.history.back(); // we added this entry, so step back over it
    } else {
      window.history.replaceState(null, "", buildLocalUrl(null)); // direct visit
    }
  }

  function showProductModal(product) {
    renderProductModal(product);
    els.productModal.hidden = false;
    els.productModal.querySelector(".modal-dialog").scrollTop = 0;
    setProductMeta(product);
  }

  function renderProductModal(product) {
    const vIdx = state.selectedVariants[product.id] || 0;
    const variant = product.variants[vIdx] || product.variants[0];

    els.productModalBody.innerHTML = `
      <div>
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />

        <div class="modal-buy">
          <div class="variant-row" role="group" aria-label="Bottle size for ${escapeHtml(product.name)}">
            ${product.variants
              .map(
                (v, i) => `
              <button
                type="button"
                class="variant-btn ${i === vIdx ? "active" : ""}"
                data-action="select-modal-variant"
                data-id="${escapeHtml(product.id)}"
                data-variant-idx="${i}"
                aria-pressed="${i === vIdx}"
              >${escapeHtml(v.size)}</button>
            `
              )
              .join("")}
          </div>

          <div class="price-row">
            <span class="price-now">${formatMoney(variant.price)} (${escapeHtml(variant.size)})</span>
            ${variant.compareAt ? `<span class="price-old">${formatMoney(variant.compareAt)}</span>` : ""}
          </div>

          <button
            type="button"
            class="btn btn-primary btn-full"
            data-action="add-from-modal"
            data-id="${escapeHtml(product.id)}"
          >Add ${escapeHtml(variant.size)} to Bag</button>
        </div>
      </div>
      <div>
        <span class="section-kicker">${escapeHtml(product.concentration)}</span>
        <h3 id="modal-product-title" style="font-size: 2rem; margin-bottom: 0.25rem;">${escapeHtml(product.name)}</h3>
        <p style="margin: 0 0 0.75rem; color: var(--muted); font-size: 0.92rem;">${escapeHtml(product.subtitle)}</p>
        <p style="margin: 0 0 0.85rem; font-size: 0.92rem;">${escapeHtml(product.description)}</p>

        <div class="notes-table">
          ${product.house ? `<div><strong>Company / House Style:</strong> ${escapeHtml(product.house)}</div>` : ""}
          ${product.origin ? `<div><strong>Oil Origin:</strong> Imported Grade-A (${escapeHtml(product.origin)})</div>` : ""}
          <div><strong>Top Notes:</strong> ${escapeHtml(product.notes.top.join(", "))}</div>
          <div><strong>Heart Notes:</strong> ${escapeHtml(product.notes.heart.join(", "))}</div>
          <div><strong>Base Notes:</strong> ${escapeHtml(product.notes.base.join(", "))}</div>
          <div><strong>Longevity:</strong> ${escapeHtml(product.longevity)} (${escapeHtml(product.projection)} projection)</div>
          <div><strong>Best For:</strong> ${escapeHtml(product.occasion)}</div>
        </div>

      </div>
    `;
  }

  function addToCart(productId, variantIndex) {
    const product = cfg.products.find((p) => p.id === productId);
    if (!product) return;
    const idx = typeof variantIndex === "number" ? variantIndex : state.selectedVariants[productId] || 0;
    const variant = product.variants[idx] || product.variants[0];
    const key = `${product.id}__${variant.size}`;

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        id: product.id,
        name: product.name,
        size: variant.size,
        price: variant.price,
        image: product.image,
        qty: 1
      });
    }

    saveCart();
    renderCart();
    showToast(`${product.name} (${variant.size}) added to bag`);
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal === 0 || subtotal >= cfg.freeDeliveryThreshold ? 0 : cfg.standardDeliveryFee;
    return {
      subtotal,
      shipping,
      total: subtotal + shipping,
      count: state.cart.reduce((sum, item) => sum + item.qty, 0)
    };
  }

  function renderCart() {
    const totals = getCartTotals();
    els.cartCount.textContent = String(totals.count);

    if (totals.subtotal === 0) {
      els.freeShipBanner.textContent = `Free delivery unlocked on orders over ${formatMoney(cfg.freeDeliveryThreshold)}`;
    } else if (totals.subtotal >= cfg.freeDeliveryThreshold) {
      els.freeShipBanner.textContent = "Unlocked: FREE Nationwide Delivery on your order!";
    } else {
      const remaining = cfg.freeDeliveryThreshold - totals.subtotal;
      els.freeShipBanner.textContent = `Add ${formatMoney(remaining)} more to unlock FREE delivery`;
    }

    if (!state.cart.length) {
      els.cartItemsList.innerHTML = `
        <div class="empty-bag">
          <p>Your perfume bag is empty.</p>
          <p style="font-size: 0.85rem;">Pick a signature scent from the collection to get started.</p>
        </div>
      `;
      els.cartFooter.hidden = true;
      return;
    }

    els.cartFooter.hidden = false;
    els.cartItemsList.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div>
          <div class="cart-item-top">
            <div>
              <strong style="font-size: 0.95rem;">${escapeHtml(item.name)}</strong>
              <div style="font-size: 0.8rem; color: var(--muted);">Bottle: ${escapeHtml(item.size)}</div>
            </div>
            <strong>${formatMoney(item.price * item.qty)}</strong>
          </div>
          <div class="cart-item-controls">
            <div class="qty-box">
              <button type="button" data-action="qty-dec" data-key="${escapeHtml(item.key)}" aria-label="Decrease quantity">-</button>
              <span>${item.qty}</span>
              <button type="button" data-action="qty-inc" data-key="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-action="remove-item" data-key="${escapeHtml(item.key)}">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    els.cartSubtotal.textContent = formatMoney(totals.subtotal);
    els.cartShipping.textContent = totals.shipping === 0 ? "FREE" : formatMoney(totals.shipping);
    els.cartTotal.textContent = formatMoney(totals.total);
  }

  function openCart() {
    renderCart();
    els.cartBackdrop.hidden = false;
  }

  function closeCart() {
    els.cartBackdrop.hidden = true;
  }

  function openCheckout() {
    if (!state.cart.length) {
      showToast("Add at least one perfume first");
      return;
    }
    closeCart();
    const totals = getCartTotals();
    const itemLines = state.cart.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(", ");
    els.checkoutMiniSummary.innerHTML = `
      <div><strong>Items:</strong> ${escapeHtml(itemLines)}</div>
      <div style="margin-top: 0.25rem;">
        <strong>Payable Total:</strong> ${formatMoney(totals.total)}
        (${totals.shipping === 0 ? "Free Delivery" : `Includes ${formatMoney(totals.shipping)} delivery`})
      </div>
    `;
    els.checkoutForm.hidden = false;
    els.orderConfirmedView.hidden = true;
    els.checkoutModal.hidden = false;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (!state.cart.length) return;

    const name = document.getElementById("cust-name").value.trim();
    const phone = document.getElementById("cust-phone").value.trim();
    const city = document.getElementById("cust-city").value.trim();
    const payment = document.getElementById("cust-payment").value;
    const address = document.getElementById("cust-address").value.trim();
    const note = document.getElementById("cust-note").value.trim();

    const totals = getCartTotals();
    const orderId = `FP-${Math.floor(1000 + Math.random() * 9000)}`;

    const itemsText = state.cart
      .map((item) => `• ${item.name} (${item.size}) x${item.qty} = ${formatMoney(item.price * item.qty)}`)
      .join("\n");

    const receipt = [
      `NEW PERFUME ORDER — ${cfg.brandName}`,
      `Order ID: ${orderId}`,
      `----------------------------`,
      itemsText,
      `----------------------------`,
      `Subtotal: ${formatMoney(totals.subtotal)}`,
      `Delivery: ${totals.shipping === 0 ? "FREE" : formatMoney(totals.shipping)}`,
      `Total Payable: ${formatMoney(totals.total)}`,
      `Payment: ${payment}`,
      `----------------------------`,
      `Customer: ${name}`,
      `Phone: ${phone}`,
      `City: ${city}`,
      `Address: ${address}`,
      note ? `Note: ${note}` : null
    ]
      .filter(Boolean)
      .join("\n");

    els.confirmedOrderId.textContent = orderId;
    els.orderReceiptBox.textContent = receipt;
    els.whatsappSendOrderBtn.href = buildWhatsAppUrl(receipt);

    // Save order summary & clear cart
    try {
      localStorage.setItem(LAST_ORDER_KEY, receipt);
    } catch {
      // Ignore storage failures
    }
    state.cart = [];
    saveCart();
    renderCart();

    els.checkoutForm.hidden = true;
    els.orderConfirmedView.hidden = false;
  }

  function bindEvents() {
    // Filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.filterType;
        const val = btn.dataset.filter;
        if (type === "category") state.category = val;
        if (type === "family") state.family = val;
        if (type === "origin") state.origin = val;

        document
          .querySelectorAll(`.filter-btn[data-filter-type="${type}"]`)
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts();
      });
    });

    if (els.catalogSearch) {
      els.catalogSearch.addEventListener("input", (e) => {
        state.search = e.target.value;
        renderProducts();
      });
    }

    if (els.companyFilter) {
      els.companyFilter.addEventListener("change", (e) => {
        state.house = e.target.value;
        renderProducts();
      });
    }

    // Product grid delegation
    els.productGrid.addEventListener("click", (e) => {
      const target = e.target.closest("[data-action]");
      if (!target) return;
      const { action, id, variantIdx } = target.dataset;

      if (action === "select-variant") {
        state.selectedVariants[id] = Number(variantIdx);
        renderProducts();
      } else if (action === "add-to-cart") {
        addToCart(id);
      } else if (action === "open-details") {
        openProductModal(id);
      }
    });

    // Quiz delegation
    els.quizCard.addEventListener("click", (e) => {
      const optBtn = e.target.closest(".quiz-opt");
      if (optBtn) {
        const group = optBtn.closest("[data-quiz-key]");
        const key = group.dataset.quizKey;
        state.quiz[key] = optBtn.dataset.value;
        group.querySelectorAll(".quiz-opt").forEach((b) => b.classList.remove("active"));
        optBtn.classList.add("active");
        renderQuizRecommendation();
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;
      if (actionBtn.dataset.action === "add-quiz-match") {
        addToCart(actionBtn.dataset.id, 0);
        openCart();
      } else if (actionBtn.dataset.action === "open-details") {
        openProductModal(actionBtn.dataset.id);
      }
    });

    // Product Modal actions
    els.closeProductModal.addEventListener("click", closeProductModal);
    els.productModal.addEventListener("click", (e) => {
      if (e.target === els.productModal) closeProductModal();

      const sizeBtn = e.target.closest('[data-action="select-modal-variant"]');
      if (sizeBtn) {
        const { id, variantIdx } = sizeBtn.dataset;
        const product = cfg.products.find((p) => p.id === id);
        state.selectedVariants[id] = Number(variantIdx);
        renderProducts(); // keep the grid card on the same size
        renderProductModal(product);
        els.productModalBody.querySelector(".variant-btn.active").focus({ preventScroll: true });
      }
      const addBtn = e.target.closest('[data-action="add-from-modal"]');
      if (addBtn) {
        addToCart(addBtn.dataset.id);
        closeProductModal();
        openCart();
      }
    });

    // Cart Drawer actions
    els.openCartBtn.addEventListener("click", openCart);
    els.closeCartBtn.addEventListener("click", closeCart);
    els.cartBackdrop.addEventListener("click", (e) => {
      if (e.target === els.cartBackdrop) closeCart();
    });

    els.cartItemsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const { action, key } = btn.dataset;
      const item = state.cart.find((i) => i.key === key);
      if (!item) return;

      if (action === "qty-inc") item.qty += 1;
      if (action === "qty-dec") {
        item.qty -= 1;
        if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== key);
      }
      if (action === "remove-item") {
        state.cart = state.cart.filter((i) => i.key !== key);
      }
      saveCart();
      renderCart();
    });

    // Checkout Modal
    els.proceedCheckoutBtn.addEventListener("click", openCheckout);
    els.closeCheckoutModal.addEventListener("click", () => {
      els.checkoutModal.hidden = true;
    });
    els.checkoutModal.addEventListener("click", (e) => {
      if (e.target === els.checkoutModal) els.checkoutModal.hidden = true;
    });
    els.checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    els.copyOrderBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.orderReceiptBox.textContent);
        showToast("Order summary copied to clipboard!");
      } catch {
        showToast("Please select and copy the order box manually");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProductModal();
        els.checkoutModal.hidden = true;
        closeCart();
      }
    });

    window.addEventListener("popstate", syncModalWithUrl);
  }

  // Boot
  hydrateBrandMeta();
  homeMeta = {
    title: document.title,
    description: getMetaDescriptionTag().getAttribute("content") || ""
  };
  populateCompanyFilter();
  renderProducts();
  renderReviews();
  renderQuizRecommendation();
  renderCart();
  bindEvents();
// Fit all 5 size buttons (05ml to 100ml) cleanly inside product cards
  const variantFixStyle = document.createElement("style");
  variantFixStyle.textContent = `
    .product-card { min-width: 0; }
    .variant-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    .variant-btn {
      flex: 1 1 auto;
      min-width: 0;
      padding: 0.38rem 0.45rem;
      font-size: 0.76rem;
      white-space: nowrap;
    }
    .modal-buy { margin-top: 0.85rem; }
    .modal-buy .price-row { flex-wrap: wrap; }
  `;
  document.head.appendChild(variantFixStyle);

  // Open the right perfume on a direct visit to /?perfume=<slug>
  syncModalWithUrl();
})();
