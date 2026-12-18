(() => {
  const cfg = window.STORE_CONFIG;
  const STORAGE_KEY = "fp_cart_v1";
  const LAST_ORDER_KEY = "fp_last_order";
  const $ = (id) => document.getElementById(id);

  const state = {
    cart: loadCart(),
    selected: {}, // productId -> variant index
    quiz: { audience: "men", occasion: "evening", mood: "woody" },
    filters: { category: "all", family: "all", origin: "all", house: "all", search: "" }
  };
  cfg.products.forEach((p) => (state.selected[p.id] = 0));

  const els = {
    cartCount: $("cart-count"),
    openCart: $("open-cart-btn"),
    closeCart: $("close-cart-btn"),
    cartBackdrop: $("cart-drawer-backdrop"),
    freeShipBanner: $("free-ship-banner"),
    cartItems: $("cart-items-list"),
    cartFooter: $("cart-footer"),
    cartSubtotal: $("cart-subtotal"),
    cartShipping: $("cart-shipping"),
    cartTotal: $("cart-total"),
    proceed: $("proceed-checkout-btn"),
    checkoutModal: $("checkout-modal"),
    closeCheckout: $("close-checkout-modal"),
    form: $("checkout-form"),
    miniSummary: $("checkout-mini-summary"),
    confirmView: $("order-confirmed-view"),
    confirmId: $("confirmed-order-id"),
    receipt: $("order-receipt-box"),
    waSend: $("whatsapp-send-order-btn"),
    copyBtn: $("copy-order-btn"),
    advanceBox: $("advance-instructions"),
    area: $("cust-area"),
    cityField: $("city-field"),
    city: $("cust-city"),
    payment: $("cust-payment"),
    areaNote: $("area-note"),
    toast: $("toast")
  };

  /* ---------- helpers ---------- */
  function money(n) {
    return `${cfg.currencySymbol} ${Number(n).toLocaleString("en-US")}`;
  }
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function imgUrl(path) {
    return /^(\/|https?:)/.test(path) ? path : `/${path}`;
  }
  function waUrl(message) {
    const phone = String(cfg.whatsappNumber || "").replace(/[^\d]/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }
  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      /* storage unavailable */
    }
  }
  function toast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("visible");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => els.toast.classList.remove("visible"), 2400);
  }
  function lockScroll() {
    const open = !els.cartBackdrop.hidden || !els.checkoutModal.hidden;
    document.body.classList.toggle("no-scroll", open);
  }
  const findProduct = (id) => cfg.products.find((p) => p.id === id);

  /* ---------- sizes & price (cards, perfume page, sticky bar) ---------- */
  function applySize(id, idx) {
    const p = findProduct(id);
    if (!p) return;
    const v = p.variants[idx] || p.variants[0];
    state.selected[id] = idx;
    document.querySelectorAll(`.size-btn[data-id="${id}"]`).forEach((b) => {
      const on = Number(b.dataset.variantIdx) === idx;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll(`[data-price-for="${id}"]`).forEach((n) => (n.textContent = money(v.price)));
    document.querySelectorAll(`[data-size-for="${id}"]`).forEach((n) => (n.textContent = v.size));
  }

  /* ---------- cart ---------- */
  function addToCart(id, idx) {
    const p = findProduct(id);
    if (!p) return;
    const i = typeof idx === "number" ? idx : state.selected[id] || 0;
    const v = p.variants[i] || p.variants[0];
    const key = `${p.id}__${v.size}`;
    const existing = state.cart.find((item) => item.key === key);
    if (existing) existing.qty += 1;
    else state.cart.push({ key, id: p.id, name: p.name, size: v.size, price: v.price, image: p.image, qty: 1 });
    saveCart();
    renderCart();
    toast(`${p.name} (${v.size}) added to bag`);
  }

  function totals() {
    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal === 0 || subtotal >= cfg.freeDeliveryThreshold ? 0 : cfg.standardDeliveryFee;
    return { subtotal, shipping, total: subtotal + shipping, count: state.cart.reduce((s, i) => s + i.qty, 0) };
  }

  function renderCart() {
    const t = totals();
    els.cartCount.textContent = String(t.count);
    els.cartCount.classList.toggle("has-items", t.count > 0);

    if (t.subtotal === 0) {
      els.freeShipBanner.textContent = `Free delivery on orders over ${money(cfg.freeDeliveryThreshold)}`;
    } else if (t.subtotal >= cfg.freeDeliveryThreshold) {
      els.freeShipBanner.textContent = "Unlocked: FREE delivery on your order";
    } else {
      els.freeShipBanner.textContent = `Add ${money(cfg.freeDeliveryThreshold - t.subtotal)} more to unlock FREE delivery`;
    }

    if (!state.cart.length) {
      els.cartItems.innerHTML = `<div class="empty-bag"><p>Your bag is empty.</p><a class="btn btn-outline btn-sm" href="/#collection">Browse the collection</a></div>`;
      els.cartFooter.hidden = true;
      return;
    }
    els.cartFooter.hidden = false;
    els.cartItems.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${esc(imgUrl(item.image))}" alt="${esc(item.name)}" />
        <div>
          <div class="cart-item-top">
            <div><strong>${esc(item.name)}</strong><div class="cart-item-size">Bottle: ${esc(item.size)}</div></div>
            <strong>${money(item.price * item.qty)}</strong>
          </div>
          <div class="cart-item-controls">
            <div class="qty-box">
              <button type="button" data-cart="dec" data-key="${esc(item.key)}" aria-label="Decrease quantity">-</button>
              <span>${item.qty}</span>
              <button type="button" data-cart="inc" data-key="${esc(item.key)}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-cart="remove" data-key="${esc(item.key)}">Remove</button>
          </div>
        </div>
      </div>`
      )
      .join("");
    els.cartSubtotal.textContent = money(t.subtotal);
    els.cartShipping.textContent = t.shipping === 0 ? "FREE" : money(t.shipping);
    els.cartTotal.textContent = money(t.total);
  }

  function openCart() {
    renderCart();
    els.cartBackdrop.hidden = false;
    lockScroll();
  }
  function closeCart() {
    els.cartBackdrop.hidden = true;
    lockScroll();
  }

  /* ---------- checkout: Karachi = COD, other cities = advance ---------- */
  const isKarachi = () => els.area.value === "karachi";

  function advanceHtml() {
    const rows = (cfg.advanceAccounts || []).filter((a) => a.details && a.details.trim());
    if (!rows.length) {
      return `<p>Our team will send you the payment account details on WhatsApp right after you send this order. Dispatch happens once your payment is confirmed.</p>`;
    }
    return `<p>Please pay the total using any one option below, then send the payment screenshot on WhatsApp. Dispatch happens once payment is confirmed.</p>
      <ul>${rows.map((a) => `<li><strong>${esc(a.label)}:</strong> ${esc(a.details)}</li>`).join("")}</ul>`;
  }

  function syncArea() {
    const khi = isKarachi();
    const t = totals();
    els.cityField.hidden = khi;
    els.city.required = !khi;
    if (khi) els.city.value = "";
    els.payment.innerHTML = khi
      ? `<option value="cod">Cash on Delivery (COD)</option><option value="advance">Pay now: Bank / JazzCash / EasyPaisa</option>`
      : `<option value="advance">Advance Payment: Bank / JazzCash / EasyPaisa</option>`;
    els.areaNote.innerHTML = khi
      ? `Cash on Delivery is available in ${esc(cfg.codCity)}. You pay the rider at your door.`
      : `Outside ${esc(cfg.codCity)}, your order is dispatched after advance payment of <strong>${money(t.total)}</strong> is received.`;
  }

  function openCheckout() {
    if (!state.cart.length) return toast("Add at least one perfume first");
    closeCart();
    const t = totals();
    els.miniSummary.innerHTML = `
      <div><strong>Items:</strong> ${esc(state.cart.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(", "))}</div>
      <div><strong>Payable Total:</strong> ${money(t.total)} (${t.shipping === 0 ? "Free Delivery" : `includes ${money(t.shipping)} delivery`})</div>`;
    els.form.hidden = false;
    els.confirmView.hidden = true;
    syncArea();
    els.checkoutModal.hidden = false;
    lockScroll();
  }
  function closeCheckout() {
    els.checkoutModal.hidden = true;
    lockScroll();
  }

  function submitCheckout(e) {
    e.preventDefault();
    if (!state.cart.length) return;
    const khi = isKarachi();
    const payNow = els.payment.value === "advance";
    const t = totals();
    const orderId = `FP-${Math.floor(1000 + Math.random() * 9000)}`;
    const city = khi ? cfg.codCity : els.city.value.trim();
    const payLine = payNow
      ? `ADVANCE PAYMENT of ${money(t.total)} (customer will send payment screenshot)`
      : `Cash on Delivery (${money(t.total)})`;

    const receipt = [
      `NEW PERFUME ORDER — ${cfg.brandName}`,
      `Order ID: ${orderId}`,
      `----------------------------`,
      ...state.cart.map((i) => `• ${i.name} (${i.size}) x${i.qty} = ${money(i.price * i.qty)}`),
      `----------------------------`,
      `Subtotal: ${money(t.subtotal)}`,
      `Delivery: ${t.shipping === 0 ? "FREE" : money(t.shipping)}`,
      `Total Payable: ${money(t.total)}`,
      `Payment: ${payLine}`,
      `----------------------------`,
      `Customer: ${$("cust-name").value.trim()}`,
      `Phone: ${$("cust-phone").value.trim()}`,
      `City: ${city}`,
      `Address: ${$("cust-address").value.trim()}`,
      $("cust-note").value.trim() ? `Note: ${$("cust-note").value.trim()}` : null
    ]
      .filter(Boolean)
      .join("\n");

    els.confirmId.textContent = orderId;
    els.receipt.textContent = receipt;
    els.waSend.href = waUrl(receipt);
    els.advanceBox.hidden = !payNow;
    els.advanceBox.innerHTML = payNow ? `<h4>How to pay</h4>${advanceHtml()}` : "";
    try {
      localStorage.setItem(LAST_ORDER_KEY, receipt);
    } catch {
      /* ignore */
    }
    state.cart = [];
    saveCart();
    renderCart();
    els.form.hidden = true;
    els.confirmView.hidden = false;
    els.checkoutModal.querySelector(".modal-dialog").scrollTop = 0;
  }

  /* ---------- home page: filters, search, quiz ---------- */
  function applyFilters() {
    const grid = $("product-grid");
    if (!grid) return;
    const f = state.filters;
    const q = f.search.trim().toLowerCase();
    let shown = 0;
    grid.querySelectorAll(".product-card").forEach((card) => {
      const d = card.dataset;
      const ok =
        (f.category === "all" || d.category === f.category) &&
        (f.family === "all" || d.family === f.family) &&
        (f.origin === "all" || d.origin === f.origin) &&
        (f.house === "all" || d.house === f.house) &&
        (!q || d.search.includes(q));
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    const count = $("catalog-count");
    if (count) count.textContent = `${shown} of ${cfg.products.length} fragrances`;
    const empty = $("empty-grid");
    if (empty) empty.hidden = shown !== 0;
  }

  function scoreForQuiz(p) {
    const q = state.quiz;
    let s = 0;
    if (p.scentFamily === q.mood) s += 5;
    if (p.category === q.audience) s += 3;
    if (q.occasion === "daily" && (p.scentFamily === "fresh" || p.scentFamily === "floral")) s += 2;
    if (q.occasion === "evening" && (p.scentFamily === "woody" || p.scentFamily === "oriental")) s += 2;
    return s;
  }

  function slugify(name) {
    return String(name)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function renderQuiz() {
    const box = $("quiz-result");
    if (!box) return;
    const best = [...cfg.products].sort((a, b) => scoreForQuiz(b) - scoreForQuiz(a))[0];
    if (!best) return;
    const v = best.variants[0];
    const own = String(best.house).toUpperCase() === String(cfg.brandName).toUpperCase();
    box.innerHTML = `
      <span class="kicker">Your match</span>
      <div class="quiz-match-top">
        <img src="${esc(imgUrl(best.image))}" alt="${esc(best.name)}" />
        <div>
          <h3>${esc(best.name)}</h3>
          <p class="quiz-sub">${own ? "Signature by Fragrance Promise" : `Inspired by ${esc(best.house)}`}</p>
          <p class="quiz-sub">${esc(best.subtitle)}</p>
          <p class="quiz-meta">${esc(best.concentration)} • ${esc(best.longevity)}</p>
        </div>
      </div>
      <div class="quiz-actions">
        <button type="button" class="btn btn-gold btn-full" data-quiz-add="${esc(best.id)}">Add ${esc(v.size)} to Bag • ${money(v.price)}</button>
        <a class="btn btn-ghost-light btn-full" href="/perfume/${slugify(best.name)}/" target="_blank" rel="noopener">View full scent profile</a>
      </div>`;
  }

  /* ---------- events ---------- */
  function bind() {
    // sizes + add to bag (cards, perfume page, sticky bar)
    document.addEventListener("click", (e) => {
      const size = e.target.closest(".size-btn");
      if (size) return applySize(size.dataset.id, Number(size.dataset.variantIdx));

      const add = e.target.closest("[data-add]");
      if (add) {
        addToCart(add.dataset.add);
        if (add.hasAttribute("data-open-bag")) openCart();
        return;
      }
      const quizAdd = e.target.closest("[data-quiz-add]");
      if (quizAdd) {
        addToCart(quizAdd.dataset.quizAdd, 0);
        openCart();
      }
    });

    // filters
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.filterType;
        state.filters[type] = btn.dataset.filter;
        document.querySelectorAll(`.filter-btn[data-filter-type="${type}"]`).forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        applyFilters();
      });
    });
    const search = $("catalog-search");
    if (search) search.addEventListener("input", (e) => ((state.filters.search = e.target.value), applyFilters()));
    const house = $("company-filter");
    if (house) house.addEventListener("change", (e) => ((state.filters.house = e.target.value), applyFilters()));

    // quiz
    const quiz = $("quiz-card");
    if (quiz) {
      quiz.addEventListener("click", (e) => {
        const opt = e.target.closest(".quiz-opt");
        if (!opt) return;
        const group = opt.closest("[data-quiz-key]");
        state.quiz[group.dataset.quizKey] = opt.dataset.value;
        group.querySelectorAll(".quiz-opt").forEach((b) => b.classList.remove("active"));
        opt.classList.add("active");
        renderQuiz();
      });
    }

    // cart
    els.openCart.addEventListener("click", openCart);
    els.closeCart.addEventListener("click", closeCart);
    els.cartBackdrop.addEventListener("click", (e) => e.target === els.cartBackdrop && closeCart());
    els.cartItems.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cart]");
      if (!btn) return;
      const item = state.cart.find((i) => i.key === btn.dataset.key);
      if (!item) return;
      if (btn.dataset.cart === "inc") item.qty += 1;
      if (btn.dataset.cart === "dec") item.qty -= 1;
      if (btn.dataset.cart === "remove" || item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== item.key);
      saveCart();
      renderCart();
    });

    // checkout
    els.proceed.addEventListener("click", openCheckout);
    els.closeCheckout.addEventListener("click", closeCheckout);
    els.checkoutModal.addEventListener("click", (e) => e.target === els.checkoutModal && closeCheckout());
    els.area.addEventListener("change", syncArea);
    els.form.addEventListener("submit", submitCheckout);
    els.copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(els.receipt.textContent);
        toast("Order summary copied");
      } catch {
        toast("Please select and copy the order box manually");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCheckout();
        closeCart();
      }
    });

    // scroll reveal
    const items = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("in");
              io.unobserve(en.target);
            }
          }),
        { threshold: 0.12 }
      );
      items.forEach((n) => io.observe(n));
    } else {
      items.forEach((n) => n.classList.add("in"));
    }
  }

  renderCart();
  renderQuiz();
  applyFilters();
  bind();
})();
