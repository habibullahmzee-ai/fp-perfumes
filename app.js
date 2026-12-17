(() => {
  const cfg = window.STORE_CONFIG || {};
  const STORAGE_KEY = "fp_cart_v1";
  const LAST_ORDER_KEY = "fp_last_order";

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

  const productsList = Array.isArray(cfg.products) ? cfg.products : [];

  // Initialize default variant selection (first size) for each product
  productsList.forEach((p) => {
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

  let defaultPageTitle = "";
  let defaultMetaDescription = "";

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function getProductSlug(product) {
    if (!product) return "";
    if (product.slug) return slugify(product.slug);
    const byName = slugify(product.name);
    if (byName) return byName;
    return slugify(product.id);
  }

  function getBaseUrl() {
    const raw = String(cfg.siteUrl || window.location.origin || "").replace(/\/+$/, "");
    return raw || window.location.origin;
  }

  function getProductUrl(product) {
    const slug = encodeURIComponent(getProductSlug(product));
    return `${getBaseUrl()}/?perfume=${slug}`;
  }

  function getProductRelativeUrl(product) {
    const slug = encodeURIComponent(getProductSlug(product));
    return `/?perfume=${slug}`;
  }

  function findProductBySlug(slugParam) {
    const clean = slugify(decodeURIComponent(String(slugParam || "")));
    if (!clean) return null;
    return (
      productsList.find((p) => {
        return (
          getProductSlug(p) === clean ||
          slugify(p.id) === clean ||
          slugify(p.name) === clean
        );
      }) || null
    );
  }

  function setCanonicalUrl(url) {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = url;
  }

  function setMetaDescriptionText(desc) {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = desc;
  }

  function syncSeoForProduct(product) {
    if (!defaultPageTitle) defaultPageTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (!defaultMetaDescription && descEl) {
      defaultMetaDescription = descEl.getAttribute("content") || "";
    }

    if (product) {
      const brand = cfg.brandName || "FP Perfumes";
      const productUrl = getProductUrl(product);
      document.title = `${product.name} — ${brand}`;
      const productDesc =
        product.description ||
        product.subtitle ||
        `${product.name} by ${brand}. ${product.concentration || ""} ${product.longevity || ""}`.trim();
      setMetaDescriptionText(productDesc);
      setCanonicalUrl(productUrl);
    } else {
      document.title = defaultPageTitle;
      if (defaultMetaDescription) {
        setMetaDescriptionText(defaultMetaDescription);
      }
      setCanonicalUrl(`${getBaseUrl()}/`);
    }
  }

  function updateProductQueryParam(product) {
    try {
      const url = new URL(window.location.href);
      if (product) {
        url.searchParams.set("perfume", getProductSlug(product));
      } else {
        url.searchParams.delete("perfume");
      }
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.pushState(
        product ? { perfumeSlug: getProductSlug(product) } : {},
        "",
        nextUrl
      );
    } catch {
      // Ignore history API errors on file:// or restricted environments
    }
  }

  function formatMoney(amount) {
    return `${cfg.currencySymbol || "Rs."} ${Number(amount || 0).toLocaleString("en-US")}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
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

  function getAdvanceDetailsWhatsAppUrl(cityName = "") {
    const cityText = cityName ? ` for ${cityName}` : "";
    const msg = `Assalam-o-Alaikum ${cfg.brandName}, please share EasyPaisa / JazzCash / Bank account details for advance payment${cityText}.`;
    return buildWhatsAppUrl(msg);
  }

  function isKarachiCity(cityValue) {
    const clean = String(cityValue || "").trim().toLowerCase();
    if (!clean) return true; // Default before city is typed
    return clean.includes("karachi") || clean === "khi";
  }

  function ensureOutstationNoticeBox() {
    let box = document.getElementById("fp-outstation-notice");
    if (!box && els.checkoutForm) {
      box = document.createElement("div");
      box.id = "fp-outstation-notice";
      box.style.cssText =
        "display:none;margin:0.65rem 0;padding:0.7rem 0.85rem;border-radius:8px;border:1px solid #d4a338;background:rgba(212,163,56,0.12);font-size:0.84rem;line-height:1.45;";

      const cityInput = document.getElementById("cust-city");
      if (cityInput && cityInput.parentElement) {
        cityInput.parentElement.insertAdjacentElement("afterend", box);
      } else {
        els.checkoutForm.prepend(box);
      }
    }
    return box;
  }

  function syncOutstationPolicyUI() {
    const cityInput = document.getElementById("cust-city");
    const paymentSelect = document.getElementById("cust-payment");
    const box = ensureOutstationNoticeBox();
    if (!cityInput || !box) return;

    const cityVal = cityInput.value.trim();
    if (!cityVal) {
      box.style.display = "none";
      return;
    }

    const karachi = isKarachiCity(cityVal);
    if (!karachi) {
      const waDetailsUrl = getAdvanceDetailsWhatsAppUrl(cityVal);
      box.style.display = "block";
      box.innerHTML = `
        <strong>Outstation Order Notice (${escapeHtml(cityVal)}):</strong><br/>
        Cash on Delivery (COD) is <strong>Karachi only</strong>. Outstation orders require advance payment — for <strong>EasyPaisa / JazzCash / Bank account details</strong>, message directly on WhatsApp:
        <a href="${escapeHtml(waDetailsUrl)}" target="_blank" rel="noopener noreferrer" style="color:#d4a338;font-weight:600;text-decoration:underline;">Request Payment Details on WhatsApp</a>
      `;

      if (paymentSelect) {
        const currentVal = paymentSelect.value.toLowerCase();
        if (currentVal.includes("cod") || currentVal.includes("cash on delivery")) {
          const advanceOpt = [...paymentSelect.options].find((o) =>
            /advance|easypaisa|easy paisa|jazzcash|jazz cash|bank|transfer|online/i.test(`${o.value} ${o.textContent}`)
          );
          if (advanceOpt) {
            paymentSelect.value = advanceOpt.value;
          }
        }
      }
    } else {
      box.style.display = "none";
    }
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
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.remove("visible");
    }, 2600);
  }

  function injectCatalogSchema() {
    if (!productsList.length) return;
    const baseUrl = getBaseUrl();

    const schemaPayload = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `${cfg.brandName || "FRAGRANCE PROMISE"} Perfume Collection`,
      "numberOfItems": productsList.length,
      "itemListElement": productsList.slice(0, 22).map((p, idx) => {
        const prices = (p.variants || []).map((v) => Number(v.price)).filter((n) => !Number.isNaN(n));
        const minPrice = prices.length ? Math.min(...prices) : 350;
        const maxPrice = prices.length ? Math.max(...prices) : 5000;
        const imgUrl = p.image && p.image.startsWith("http")
          ? p.image
          : `${baseUrl}/${String(p.image || "assets/images/fp-logo.jpg").replace(/^\/+/, "")}`;

        return {
          "@type": "ListItem",
          "position": idx + 1,
          "item": {
            "@type": "Product",
            "name": `${p.name} — ${cfg.brandName || "FRAGRANCE PROMISE"}`,
            "description": p.description || p.subtitle,
            "image": imgUrl,
            "sku": p.id,
            "brand": {
              "@type": "Brand",
              "name": p.house || cfg.brandName || "FRAGRANCE PROMISE"
            },
            "offers": {
              "@type": "AggregateOffer",
              "priceCurrency": "PKR",
              "lowPrice": minPrice,
              "highPrice": maxPrice,
              "offerCount": (p.variants || []).length || 5,
              "availability": "https://schema.org/InStock",
              "url": getProductUrl(p)
            }
          }
        };
      })
    };

    let scriptEl = document.getElementById("fp-catalog-schema");
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.type = "application/ld+json";
      scriptEl.id = "fp-catalog-schema";
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(schemaPayload);
  }

  function hydrateBrandMeta() {
    document.title = `${cfg.brandName || "FRAGRANCE PROMISE"} (${cfg.brandShort || "FP"}) — ${cfg.slogan || ""}`;
    defaultPageTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) defaultMetaDescription = descEl.getAttribute("content") || "";
    setCanonicalUrl(`${getBaseUrl()}/`);

    if (els.brandNav && cfg.brandName) els.brandNav.textContent = cfg.brandName;
    if (els.brandSloganNav && cfg.slogan) els.brandSloganNav.textContent = cfg.slogan;
    if (els.brandFooter && cfg.brandName) els.brandFooter.textContent = cfg.brandName;
    if (els.brandCopy && cfg.brandName) els.brandCopy.textContent = cfg.brandName;
    if (els.freeShipLabel) els.freeShipLabel.textContent = formatMoney(cfg.freeDeliveryThreshold);
    if (els.inlineFreeShip) els.inlineFreeShip.textContent = formatMoney(cfg.freeDeliveryThreshold);
    if (els.dispatchLabel && cfg.dispatchWindow) els.dispatchLabel.textContent = cfg.dispatchWindow;
    if (els.originCityLabel && cfg.cityOrigin) els.originCityLabel.textContent = cfg.cityOrigin;
    if (els.faqDeliveryText && cfg.dispatchWindow && cfg.deliveryEta) {
      els.faqDeliveryText.textContent = `${cfg.dispatchWindow}. Standard delivery takes ${cfg.deliveryEta}.`;
    }
    if (els.footerInstagram && cfg.instagramHandle) els.footerInstagram.textContent = `Instagram: ${cfg.instagramHandle}`;
    if (els.footerEmail && cfg.supportEmail) els.footerEmail.textContent = `Email: ${cfg.supportEmail}`;
    if (els.footerCity && cfg.cityOrigin) els.footerCity.textContent = `Studio: ${cfg.cityOrigin}`;
    if (els.currentYear) els.currentYear.textContent = String(new Date().getFullYear());

    const helloMsg = `Assalam-o-Alaikum ${cfg.brandName || "FP Perfumes"}, I want to ask about your perfumes.`;
    const waHref = buildWhatsAppUrl(helloMsg);
    if (els.headerWaBtn) els.headerWaBtn.href = waHref;
    if (els.footerWaLink) els.footerWaLink.href = waHref;
  }

  function populateCompanyFilter() {
    if (!els.companyFilter) return;
    const houses = [...new Set(productsList.map((p) => p.house).filter(Boolean))];
    els.companyFilter.innerHTML = [
      `<option value="all">All Companies (${productsList.length})</option>`,
      ...houses.map((h) => `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`)
    ].join("");
  }

  function getFilteredProducts() {
    const query = state.search.trim().toLowerCase();
    return productsList.filter((p) => {
      const catOk = state.category === "all" || p.category === state.category;
      const famOk = state.family === "all" || p.scentFamily === state.family;
      const origOk = state.origin === "all" || p.origin === state.origin;
      const houseOk = state.house === "all" || p.house === state.house;
      const searchOk =
        !query ||
        [
          p.name,
          p.house,
          p.subtitle,
          p.origin,
          ...(p.notes?.top || []),
          ...(p.notes?.heart || []),
          ...(p.notes?.base || [])
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);
      return catOk && famOk && origOk && houseOk && searchOk;
    });
  }

  function renderProducts() {
    if (!els.productGrid) return;
    const list = getFilteredProducts();
    if (els.catalogCount) {
      els.catalogCount.textContent = `${list.length} of ${productsList.length} scents`;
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
        const variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [{ size: "50ml", price: 3500, compareAt: null }];
        const vIdx = state.selectedVariants[p.id] || 0;
        const variant = variants[vIdx] || variants[0];
        const previewNotes = [
          ...(p.notes?.top || []).slice(0, 1),
          ...(p.notes?.heart || []).slice(0, 1),
          ...(p.notes?.base || []).slice(0, 1)
        ];
        const productHref = getProductRelativeUrl(p);

        return `
          <article class="product-card" data-product-id="${escapeHtml(p.id)}">
            <div class="product-media">
              <a href="${escapeHtml(productHref)}" data-action="open-details" data-id="${escapeHtml(p.id)}" aria-label="${escapeHtml(p.name)}">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
              </a>
            </div>
            <div class="product-body">
              <div class="product-badges-row">
                <span class="product-badge">${escapeHtml(p.badge || "")}</span>
                ${p.origin ? `<span class="origin-badge">${escapeHtml(p.origin)} Oil</span>` : ""}
              </div>
              <div class="product-meta-top">
                <span>${escapeHtml(p.concentration || "")}</span>
                <span class="stock-dot">● ${escapeHtml(p.stockStatus || "In Stock")}</span>
              </div>
              ${p.house ? `<div class="product-house">House Style: ${escapeHtml(p.house)}</div>` : ""}
              <h3 class="product-title">
                <a href="${escapeHtml(productHref)}" data-action="open-details" data-id="${escapeHtml(p.id)}" style="color:inherit;text-decoration:none;">
                  ${escapeHtml(p.name)}
                </a>
              </h3>
              <p class="product-subtitle">${escapeHtml(p.subtitle || "")}</p>

              <div class="notes-chips">
                ${previewNotes.map((n) => `<span class="note-chip">${escapeHtml(n)}</span>`).join("")}
              </div>

              <div class="variant-row" role="group" aria-label="Bottle size for ${escapeHtml(p.name)}">
                ${variants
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
                <a
                  href="${escapeHtml(productHref)}"
                  class="btn-icon-detail"
                  data-action="open-details"
                  data-id="${escapeHtml(p.id)}"
                  style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none;"
                >Notes</a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderReviews() {
    if (!els.reviewsGrid) return;
    els.reviewsGrid.innerHTML = (cfg.reviews || [])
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
    if (!els.quizResult || !productsList.length) return;
    const ranked = [...productsList].sort((a, b) => scoreProductForQuiz(b) - scoreProductForQuiz(a));
    const best = ranked[0];
    if (!best) return;

    const firstVariant = (best.variants && best.variants[0]) || { size: "50ml", price: 3500 };
    els.quizResult.innerHTML = `
      <div>
        <span class="section-kicker">Your Recommended Match</span>
        <div class="quiz-match-top" style="margin-top: 0.5rem;">
          <img src="${escapeHtml(best.image)}" alt="${escapeHtml(best.name)}" />
          <div>
            <h3 style="font-size: 1.55rem;">${escapeHtml(best.name)}</h3>
            <p style="margin: 0.2rem 0; font-size: 0.86rem; color: var(--muted);">${escapeHtml(best.subtitle || "")}</p>
            <p style="margin: 0; font-size: 0.8rem; font-weight: 600; color: var(--accent-dark);">
              ${escapeHtml(best.concentration || "")} • ${escapeHtml(best.longevity || "")}
            </p>
          </div>
        </div>
        <p style="margin: 0.85rem 0 0; font-size: 0.88rem; color: var(--muted);">
          ${escapeHtml(best.description || "")}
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
        <a
          href="${escapeHtml(getProductRelativeUrl(best))}"
          class="btn btn-outline btn-sm btn-full"
          data-action="open-details"
          data-id="${escapeHtml(best.id)}"
          style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none;"
        >
          Inspect Full Scent Pyramid
        </a>
      </div>
    `;
  }

  function renderProductModalContent(product) {
    if (!product || !els.productModalBody) return;
    const variants = Array.isArray(product.variants) && product.variants.length ? product.variants : [{ size: "50ml", price: 3500, compareAt: null }];
    const vIdx = state.selectedVariants[product.id] || 0;
    const variant = variants[vIdx] || variants[0];

    els.productModalBody.innerHTML = `
      <div>
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
        <div style="margin-top: 0.85rem;">
          <div style="font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem;">Bottle Size:</div>
          <div class="variant-row" role="group" aria-label="Bottle size for ${escapeHtml(product.name)}">
            ${variants
              .map(
                (v, i) => `
              <button
                type="button"
                class="variant-btn ${i === vIdx ? "active" : ""}"
                data-action="modal-select-variant"
                data-id="${escapeHtml(product.id)}"
                data-variant-idx="${i}"
              >${escapeHtml(v.size)}</button>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="price-row" style="margin-top: 0.75rem;">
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
      <div>
        <span class="section-kicker">${escapeHtml(product.concentration || "")}</span>
        <h3 id="modal-product-title" style="font-size: 1.85rem; margin-bottom: 0.25rem;">${escapeHtml(product.name)}</h3>
        <p style="margin: 0 0 0.75rem; color: var(--muted); font-size: 0.92rem;">${escapeHtml(product.subtitle || "")}</p>
        <p style="margin: 0 0 0.85rem; font-size: 0.92rem;">${escapeHtml(product.description || "")}</p>

        <div class="notes-table">
          ${product.house ? `<div><strong>Company / House Style:</strong> ${escapeHtml(product.house)}</div>` : ""}
          ${product.origin ? `<div><strong>Oil Origin:</strong> Imported Grade-A (${escapeHtml(product.origin)})</div>` : ""}
          <div><strong>Top Notes:</strong> ${escapeHtml((product.notes?.top || []).join(", "))}</div>
          <div><strong>Heart Notes:</strong> ${escapeHtml((product.notes?.heart || []).join(", "))}</div>
          <div><strong>Base Notes:</strong> ${escapeHtml((product.notes?.base || []).join(", "))}</div>
          <div><strong>Longevity:</strong> ${escapeHtml(product.longevity || "")}${product.projection ? ` (${escapeHtml(product.projection)} projection)` : ""}</div>
          <div><strong>Best For:</strong> ${escapeHtml(product.occasion || "")}</div>
        </div>
      </div>
    `;
  }

  function openProductModal(productId, options = {}) {
    const { syncUrl = true } = options;
    const product = productsList.find((p) => p.id === productId);
    if (!product || !els.productModal) return;

    renderProductModalContent(product);
    els.productModal.hidden = false;
    syncSeoForProduct(product);
    if (syncUrl) {
      updateProductQueryParam(product);
    }
  }

  function closeProductModal(options = {}) {
    const { syncUrl = true } = options;
    if (els.productModal) els.productModal.hidden = true;
    syncSeoForProduct(null);
    if (syncUrl) {
      updateProductQueryParam(null);
    }
  }

  function openProductFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get("perfume");
      if (!slug) return;
      const product = findProductBySlug(slug);
      if (product) {
        openProductModal(product.id, { syncUrl: false });
      }
    } catch {
      // Ignore query parse errors
    }
  }

  function addToCart(productId, variantIndex) {
    const product = productsList.find((p) => p.id === productId);
    if (!product) return;
    const variants = Array.isArray(product.variants) && product.variants.length ? product.variants : [{ size: "50ml", price: 3500 }];
    const idx = typeof variantIndex === "number" ? variantIndex : state.selectedVariants[productId] || 0;
    const variant = variants[idx] || variants[0];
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
    const threshold = Number(cfg.freeDeliveryThreshold || 4000);
    const fee = Number(cfg.standardDeliveryFee || 250);
    const shipping = subtotal === 0 || subtotal >= threshold ? 0 : fee;
    return {
      subtotal,
      shipping,
      total: subtotal + shipping,
      count: state.cart.reduce((sum, item) => sum + item.qty, 0)
    };
  }

  function renderCart() {
    const totals = getCartTotals();
    if (els.cartCount) els.cartCount.textContent = String(totals.count);

    if (els.freeShipBanner) {
      const threshold = Number(cfg.freeDeliveryThreshold || 4000);
      if (totals.subtotal === 0) {
        els.freeShipBanner.textContent = `Free delivery unlocked on orders over ${formatMoney(threshold)}`;
      } else if (totals.subtotal >= threshold) {
        els.freeShipBanner.textContent = "Unlocked: FREE delivery on your order!";
      } else {
        const remaining = threshold - totals.subtotal;
        els.freeShipBanner.textContent = `Add ${formatMoney(remaining)} more to unlock FREE delivery`;
      }
    }

    if (!els.cartItemsList || !els.cartFooter) return;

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

    if (els.cartSubtotal) els.cartSubtotal.textContent = formatMoney(totals.subtotal);
    if (els.cartShipping) els.cartShipping.textContent = totals.shipping === 0 ? "FREE" : formatMoney(totals.shipping);
    if (els.cartTotal) els.cartTotal.textContent = formatMoney(totals.total);
  }

  function openCart() {
    renderCart();
    if (els.cartBackdrop) els.cartBackdrop.hidden = false;
  }

  function closeCart() {
    if (els.cartBackdrop) els.cartBackdrop.hidden = true;
  }

  function openCheckout() {
    if (!state.cart.length) {
      showToast("Add at least one perfume first");
      return;
    }
    closeCart();
    const totals = getCartTotals();
    const itemLines = state.cart.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(", ");
    if (els.checkoutMiniSummary) {
      els.checkoutMiniSummary.innerHTML = `
        <div><strong>Items:</strong> ${escapeHtml(itemLines)}</div>
        <div style="margin-top: 0.25rem;">
          <strong>Payable Total:</strong> ${formatMoney(totals.total)}
          (${totals.shipping === 0 ? "Free Delivery" : `Includes ${formatMoney(totals.shipping)} delivery`})
        </div>
        <div style="margin-top: 0.25rem; font-size: 0.8rem; color: var(--muted);">
          COD is available in Karachi only; outstation orders require advance payment via EasyPaisa / JazzCash / Bank (details shared on WhatsApp).
        </div>
      `;
    }
    if (els.checkoutForm) els.checkoutForm.hidden = false;
    if (els.orderConfirmedView) els.orderConfirmedView.hidden = true;
    if (els.checkoutModal) els.checkoutModal.hidden = false;
    ensureOutstationNoticeBox();
    syncOutstationPolicyUI();
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (!state.cart.length) return;

    const name = document.getElementById("cust-name")?.value.trim() || "";
    const phone = document.getElementById("cust-phone")?.value.trim() || "";
    const city = document.getElementById("cust-city")?.value.trim() || "";
    const paymentSelect = document.getElementById("cust-payment");
    let payment = paymentSelect ? paymentSelect.value : "";
    const address = document.getElementById("cust-address")?.value.trim() || "";
    const note = document.getElementById("cust-note")?.value.trim() || "";

    const karachi = isKarachiCity(city);
    const wasCodSelected = /cod|cash on delivery/i.test(payment);
    const waDetailsUrl = getAdvanceDetailsWhatsAppUrl(city);

    if (!karachi) {
      if (wasCodSelected || !payment) {
        payment = "Advance Payment Required (EasyPaisa / JazzCash / Bank via WhatsApp)";
      }
      showToast(`Outstation (${city}): COD is Karachi only. Advance payment required.`);
    }

    const totals = getCartTotals();
    const orderId = `FP-${Math.floor(1000 + Math.random() * 9000)}`;

    const itemsText = state.cart
      .map((item) => `• ${item.name} (${item.size}) x${item.qty} = ${formatMoney(item.price * item.qty)}`)
      .join("\n");

    const outstationNoticeLines = !karachi
      ? [
          `OUTSTATION NOTICE: COD is Karachi only. Outstation orders require advance payment.`,
          `Request EasyPaisa / JazzCash / Bank details on WhatsApp: ${waDetailsUrl}`
        ].join("\n")
      : null;

    const receipt = [
      `NEW PERFUME ORDER — ${cfg.brandName || "FRAGRANCE PROMISE"}`,
      `Order ID: ${orderId}`,
      `----------------------------`,
      itemsText,
      `----------------------------`,
      `Subtotal: ${formatMoney(totals.subtotal)}`,
      `Delivery: ${totals.shipping === 0 ? "FREE" : formatMoney(totals.shipping)}`,
      `Total Payable: ${formatMoney(totals.total)}`,
      `Payment: ${payment}`,
      outstationNoticeLines,
      `----------------------------`,
      `Customer: ${name}`,
      `Phone: ${phone}`,
      `City: ${city}`,
      `Address: ${address}`,
      note ? `Note: ${note}` : null
    ]
      .filter(Boolean)
      .join("\n");

    if (els.confirmedOrderId) els.confirmedOrderId.textContent = orderId;
    if (els.orderReceiptBox) els.orderReceiptBox.textContent = receipt;
    if (els.whatsappSendOrderBtn) els.whatsappSendOrderBtn.href = buildWhatsAppUrl(receipt);

    // Save order summary & clear cart
    try {
      localStorage.setItem(LAST_ORDER_KEY, receipt);
    } catch {
      // Ignore storage failures
    }
    state.cart = [];
    saveCart();
    renderCart();

    if (els.checkoutForm) els.checkoutForm.hidden = true;
    if (els.orderConfirmedView) els.orderConfirmedView.hidden = false;
  }

  function bindEvents() {
    // Ensure Collection nav link smoothly scrolls to #collection even if query params exist
    document.querySelectorAll('a[href="#collection"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const target = document.getElementById("collection");
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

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
    if (els.productGrid) {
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
          e.preventDefault();
          openProductModal(id);
        }
      });
    }

    // Quiz delegation
    if (els.quizCard) {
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
          e.preventDefault();
          openProductModal(actionBtn.dataset.id);
        }
      });
    }

    // Product Modal actions
    if (els.closeProductModal) {
      els.closeProductModal.addEventListener("click", () => {
        closeProductModal();
      });
    }
    if (els.productModal) {
      els.productModal.addEventListener("click", (e) => {
        if (e.target === els.productModal) {
          closeProductModal();
          return;
        }

        const sizeBtn = e.target.closest('[data-action="modal-select-variant"]');
        if (sizeBtn) {
          const pid = sizeBtn.dataset.id;
          const idx = Number(sizeBtn.dataset.variantIdx);
          state.selectedVariants[pid] = idx;
          renderProducts();
          const product = productsList.find((p) => p.id === pid);
          if (product) renderProductModalContent(product);
          return;
        }

        const addBtn = e.target.closest('[data-action="add-from-modal"]');
        if (addBtn) {
          addToCart(addBtn.dataset.id);
          closeProductModal();
          openCart();
        }
      });
    }

    // Browser Back/Forward support for ?perfume=slug
    window
