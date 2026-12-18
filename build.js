/**
 * Fragrance Promise static site builder.
 * Run:  node build.js
 * Reads config.js and (re)writes: index.html, Perfume/<slug>/index.html,
 * sitemap.xml, robots.txt, vercel.json
 */
const fs = require("fs");
const path = require("path");

global.window = {};
require("./config.js");
const cfg = window.STORE_CONFIG;
const SITE = cfg.siteUrl.replace(/\/$/, "");
const ROOT = __dirname;
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------------- helpers ---------------- */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const slugify = (n) =>
  String(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const money = (n) => `${cfg.currencySymbol} ${Number(n).toLocaleString("en-US")}`;
const abs = (p) => (/^https?:/.test(p) ? p : `${SITE}/${p.replace(/^\//, "")}`);
const img = (p) => (/^(\/|https?:)/.test(p) ? p : `/${p}`);
const pageUrl = (p) => `/perfume/${slugify(p.name)}/`;
const isOwn = (p) => String(p.house).toUpperCase() === cfg.brandName.toUpperCase();
const inspired = (p) => (isOwn(p) ? "Signature by Fragrance Promise" : `Inspired by ${p.house}`);
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
const FAMILY = { woody: "woody & oud", oriental: "sweet & spiced", floral: "floral & musk", fresh: "fresh & citrus" };
const WHO = { men: "men", women: "women", unisex: "men and women" };
const lowest = (p) => Math.min(...p.variants.map((v) => v.price));
const highest = (p) => Math.max(...p.variants.map((v) => v.price));
const waLink = (msg) => `https://wa.me/${String(cfg.whatsappNumber).replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
const waHello = waLink(`Assalam-o-Alaikum ${cfg.brandName}, I want to ask about your perfumes.`);

const DISCLAIMER = `${cfg.brandName} is an independent perfume brand. Our fragrances are original ${cfg.brandName} blends inspired by the scent profiles of well-known perfumes. All house and product names mentioned are trademarks of their respective owners, are used for reference only, and ${cfg.brandName} is not affiliated with or endorsed by them.`;

const FAQS = [
  {
    q: "Do you offer Cash on Delivery?",
    a: `Yes, Cash on Delivery is available in ${cfg.codCity}. For all other cities in Pakistan, we dispatch after advance payment by bank transfer, JazzCash or EasyPaisa. We confirm every order with you on WhatsApp first.`
  },
  {
    q: "How do I pay if I live outside Karachi?",
    a: `Place your order on the website. It opens in our WhatsApp chat, where we share the payment account details. Once your payment screenshot is confirmed, we pack and dispatch your parcel and send you the tracking ID.`
  },
  {
    q: "Which oils do you use and how long do the perfumes last?",
    a: `We use high-grade imported fragrance oils from France, Switzerland and Dubai at 35% to 50% concentration (Extrait style). Most of our fragrances are made to last 10 to 14 hours on clothes, even in Karachi's heat and humidity. Longevity varies with skin type and weather.`
  },
  {
    q: "Are these the original designer perfumes?",
    a: `No. They are ${cfg.brandName}'s own extrait blends inspired by the scent profiles of popular fragrances, so you get a similar signature at a far lower price. We are not affiliated with the houses we mention.`
  },
  {
    q: "What if a bottle breaks or leaks in transit?",
    a: `Every bottle ships in a protective foam insert with double bubble wrap. If there is transit damage, send a photo on WhatsApp within 48 hours and we will send a replacement at no cost.`
  },
  {
    q: "How fast will my perfume arrive?",
    a: `${cfg.dispatchWindow}. Standard delivery takes ${cfg.deliveryEta}. Orders above ${money(cfg.freeDeliveryThreshold)} get free delivery, otherwise delivery is ${money(cfg.standardDeliveryFee)}.`
  }
];

/* ---------------- shared layout ---------------- */
const ICON_BAG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`;

function layout({ title, description, canonical, ogImage, ogType = "website", ld = [], body, bodyClass = "" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="theme-color" content="#0e0c0b" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:site_name" content="${esc(cfg.brandName)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:locale" content="en_PK" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <link rel="icon" href="/Perfume/images/fp-logo.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400;1,6..96,500&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
  <script>document.documentElement.classList.add("js")</script>
  ${ld.map(jsonLd).join("\n  ")}
</head>
<body class="${bodyClass}">
${header()}
${body}
${footer()}
${cartAndCheckout()}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="/config.js"></script>
<script src="/app.js"></script>
</body>
</html>
`;
}

function header() {
  return `<div class="announcement-bar">
  <span><strong>12 Ghanta Promise</strong></span><i aria-hidden="true">✦</i>
  <span>Imported French, Swiss &amp; Dubai oils</span><i aria-hidden="true">✦</i>
  <span>COD in ${esc(cfg.codCity)} • Delivery across Pakistan</span>
</div>
<header class="site-header">
  <div class="container header-inner">
    <a href="/" class="brand-lockup" aria-label="${esc(cfg.brandName)} home">
      <img src="/Perfume/images/fp-logo.jpg" alt="${esc(cfg.brandName)} logo" class="brand-avatar" width="44" height="44" />
      <span class="brand-text"><span class="brand-logo">${esc(cfg.brandName)}</span><span class="brand-sub">Extrait Perfumes • Karachi</span></span>
    </a>
    <nav class="main-nav" aria-label="Primary">
      <a href="/#collection">Collection</a>
      <a href="/#scent-finder">Scent Finder</a>
      <a href="/#trust">Our Promise</a>
      <a href="/#reviews">Reviews</a>
      <a href="/#faq">FAQ</a>
    </nav>
    <div class="header-actions">
      <a href="${esc(waHello)}" class="header-wa" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <button class="cart-trigger" id="open-cart-btn" type="button" aria-label="Open shopping bag">${ICON_BAG}<span class="cart-badge" id="cart-count">0</span></button>
    </div>
  </div>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <div class="footer-brand">${esc(cfg.brandName)}</div>
      <p class="footer-tag">${esc(cfg.slogan)}</p>
      <p class="footer-desc">High-oil extrait perfumes, hand-packed and dispatched directly from our Karachi studio.</p>
    </div>
    <div>
      <h4>Shop</h4>
      <ul class="footer-links">
        <li><a href="/#collection">All fragrances</a></li>
        <li><a href="/#scent-finder">Scent finder quiz</a></li>
        <li><a href="/#trust">Packing &amp; dispatch</a></li>
        <li><a href="/#faq">Payment &amp; delivery FAQ</a></li>
      </ul>
    </div>
    <div>
      <h4>Contact</h4>
      <ul class="footer-links">
        <li><a href="${esc(waHello)}" target="_blank" rel="noopener noreferrer">Order on WhatsApp</a></li>
        <li><a href="mailto:${esc(cfg.supportEmail)}">${esc(cfg.supportEmail)}</a></li>
        <li><a href="${esc(cfg.facebookUrl)}" target="_blank" rel="noopener noreferrer">Facebook page</a></li>
${cfg.instagramUrl ? `        <li><a href="${esc(cfg.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram</a></li>\n` : ""}
        <li>${esc(cfg.cityOrigin)}</li>
      </ul>
    </div>
  </div>
  <div class="container footer-legal"><p>${esc(DISCLAIMER)}</p></div>
  <div class="container footer-bottom">
    <span>&copy; ${new Date().getFullYear()} ${esc(cfg.brandName)}. All rights reserved.</span>
    <span>COD in ${esc(cfg.codCity)} • Advance payment elsewhere • Direct dispatch</span>
  </div>
</footer>`;
}

function cartAndCheckout() {
  return `<div class="drawer-backdrop" id="cart-drawer-backdrop" hidden>
  <aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
    <div class="drawer-header"><h3>Your Bag</h3><button class="modal-close" id="close-cart-btn" type="button" aria-label="Close bag">&times;</button></div>
    <div class="free-ship-banner" id="free-ship-banner"></div>
    <div class="cart-items" id="cart-items-list"></div>
    <div class="drawer-footer" id="cart-footer">
      <div class="summary-row"><span>Subtotal</span><strong id="cart-subtotal">${money(0)}</strong></div>
      <div class="summary-row"><span>Delivery</span><strong id="cart-shipping">${money(0)}</strong></div>
      <div class="summary-row total-row"><span>Total</span><strong id="cart-total">${money(0)}</strong></div>
      <button class="btn btn-gold btn-full" id="proceed-checkout-btn" type="button">Checkout</button>
      <p class="drawer-note">COD in ${esc(cfg.codCity)} • Advance payment for other cities</p>
    </div>
  </aside>
</div>
<div class="modal-backdrop" id="checkout-modal" hidden>
  <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
    <button class="modal-close" id="close-checkout-modal" type="button" aria-label="Close checkout">&times;</button>
    <form id="checkout-form" class="checkout-form">
      <span class="kicker">Secure order</span>
      <h3 id="checkout-title">Delivery Details</h3>
      <p class="checkout-note">No card needed. Fill in your details and send the order to our WhatsApp dispatch desk.</p>
      <div class="form-grid">
        <div class="form-field"><label for="cust-name">Full name *</label><input type="text" id="cust-name" required autocomplete="name" placeholder="e.g. Ali Raza" /></div>
        <div class="form-field"><label for="cust-phone">Mobile / WhatsApp *</label><input type="tel" id="cust-phone" required autocomplete="tel" inputmode="tel" placeholder="e.g. 0300 1234567" /></div>
        <div class="form-field"><label for="cust-area">Delivery to *</label>
          <select id="cust-area"><option value="karachi">${esc(cfg.codCity)}</option><option value="other">Other city in Pakistan</option></select></div>
        <div class="form-field" id="city-field" hidden><label for="cust-city">Your city *</label><input type="text" id="cust-city" autocomplete="address-level2" placeholder="e.g. Lahore" /></div>
        <div class="form-field"><label for="cust-payment">Payment method</label><select id="cust-payment"></select></div>
      </div>
      <p class="area-note" id="area-note"></p>
      <div class="form-field"><label for="cust-address">Complete delivery address *</label><textarea id="cust-address" rows="2" required autocomplete="street-address" placeholder="House #, street, area, nearest landmark"></textarea></div>
      <div class="form-field"><label for="cust-note">Gift note or instruction (optional)</label><input type="text" id="cust-note" placeholder="e.g. Call before delivery" /></div>
      <div class="checkout-mini-summary" id="checkout-mini-summary"></div>
      <button type="submit" class="btn btn-gold btn-full">Confirm order &amp; open WhatsApp</button>
    </form>
    <div id="order-confirmed-view" class="order-confirmed-view" hidden>
      <div class="confirm-icon" aria-hidden="true">✓</div>
      <span class="kicker">Order ready</span>
      <h3>Thank you! Order <span id="confirmed-order-id"></span></h3>
      <p>Tap below to send your order to our WhatsApp so we can confirm and pack it.</p>
      <div class="advance-box" id="advance-instructions" hidden></div>
      <pre class="order-receipt-box" id="order-receipt-box"></pre>
      <div class="confirm-actions">
        <a href="#" id="whatsapp-send-order-btn" class="btn btn-gold btn-full" target="_blank" rel="noopener noreferrer">Send order on WhatsApp</a>
        <button type="button" id="copy-order-btn" class="btn btn-outline btn-full">Copy order summary</button>
      </div>
    </div>
  </div>
</div>`;
}

/* ---------------- product pieces ---------------- */
function sizeButtons(p, label) {
  return `<div class="size-row" role="group" aria-label="Bottle size for ${esc(p.name)}">${p.variants
    .map(
      (v, i) =>
        `<button type="button" class="size-btn${i === 0 ? " active" : ""}" data-id="${esc(p.id)}" data-variant-idx="${i}" aria-pressed="${i === 0}">${esc(v.size)}</button>`
    )
    .join("")}</div>`;
}

function productCard(p) {
  const url = pageUrl(p);
  const v = p.variants[0];
  const search = [p.name, p.house, p.subtitle, p.origin, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(" ").toLowerCase();
  return `<article class="product-card reveal" data-category="${esc(p.category)}" data-family="${esc(p.scentFamily)}" data-origin="${esc(p.origin)}" data-house="${esc(p.house)}" data-search="${esc(search)}">
  <a class="card-media" href="${url}" target="_blank" rel="noopener" aria-label="${esc(p.name)} perfume details" tabindex="-1">
    <img src="${esc(img(p.image))}" alt="${esc(p.name)} perfume, ${esc(inspired(p).toLowerCase())}" loading="lazy" width="480" height="600" />
    <span class="card-badge">${esc(p.badge)}</span>
  </a>
  <div class="card-body">
    <div class="card-house">${esc(inspired(p))}</div>
    <h3 class="card-title"><a href="${url}" target="_blank" rel="noopener">${esc(p.name)}</a></h3>
    <p class="card-sub">${esc(p.subtitle)}</p>
    <div class="card-notes">${[p.notes.top[0], p.notes.heart[0], p.notes.base[0]].map((n) => `<span>${esc(n)}</span>`).join("")}</div>
    ${sizeButtons(p)}
    <div class="card-buy">
      <div class="card-price"><span data-price-for="${esc(p.id)}">${money(v.price)}</span></div>
      <button type="button" class="btn btn-dark btn-sm" data-add="${esc(p.id)}">Add to Bag</button>
    </div>
  </div>
</article>`;
}

function miniCard(p) {
  return `<a class="mini-card" href="${pageUrl(p)}" target="_blank" rel="noopener">
  <span class="mini-media"><img src="${esc(img(p.image))}" alt="${esc(p.name)}" loading="lazy" width="320" height="400" /></span>
  <span class="mini-house">${esc(inspired(p))}</span>
  <span class="mini-title">${esc(p.name)}</span>
  <span class="mini-price">From ${money(lowest(p))}</span>
</a>`;
}

/* ---------------- home page ---------------- */
function buildHome() {
  const houses = [...new Set(cfg.products.map((p) => p.house))];
  const title = `${cfg.brandName} | Premium Extrait Perfumes in Pakistan`;
  const description = `Shop ${cfg.products.length} long-lasting extrait perfumes inspired by luxury icons. Imported French, Swiss & Dubai oils, hand-packed in Karachi. COD in Karachi, delivery across Pakistan.`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE}/#org`,
      name: cfg.brandName,
      url: `${SITE}/`,
      logo: abs("Perfume/images/fp-logo.jpg"),
      email: cfg.supportEmail,
      sameAs: [cfg.facebookUrl, cfg.instagramUrl].filter(Boolean),
      address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: `+${String(cfg.whatsappNumber).replace(/\D/g, "")}`,
          email: cfg.supportEmail,
          areaServed: "PK",
          availableLanguage: ["en", "ur"]
        }
      ]
    },
    { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: cfg.brandName, publisher: { "@id": `${SITE}/#org` } },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${cfg.brandName} perfume collection`,
      itemListElement: cfg.products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${pageUrl(p)}`, name: p.name }))
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
    }
  ];

  const pillars = [
    ["12 Ghanta Promise", "High-oil extrait strength made to project even in Karachi's humidity."],
    ["Imported Grade-A Oils", "France, Switzerland and Dubai oils at 35% to 50% concentration."],
    ["Hand-Packed Parcels", "Foam insert, double bubble wrap and a tamper-safe box. Parcel photo on WhatsApp."],
    ["Simple Payment", `Cash on Delivery in ${cfg.codCity}. Advance payment for the rest of Pakistan.`]
  ];
  const steps = [
    ["Atomizer & seal check", "Every sprayer and cap is checked by hand so nothing leaks in transit."],
    ["Signature box + shockproof wrap", "Velvet cushioning, double bubble wrap and a sealed outer box."],
    ["Parcel photo & tracking on WhatsApp", "Orders confirmed before 4 PM ship the same day. You get the courier slip and tracking ID."],
    [`COD in ${cfg.codCity}, advance elsewhere`, `Pay at your door in ${cfg.codCity}. Other cities pay in advance and we dispatch right after. Transit damage is replaced free within 48 hours.`]
  ];
  const ticker = ["12 Ghanta Promise", "Imported Grade-A Oils", "Hand-Packed in Karachi", `COD in ${cfg.codCity}`, "Delivery Across Pakistan", "Extrait Strength"];
  const tickerHtml = [...ticker, ...ticker].map((t) => `<span>${esc(t)}</span><i aria-hidden="true">✦</i>`).join("");

  const body = `<main id="top">
  <section class="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">Karachi studio • Extrait de parfum</span>
        <h1>We don't sell perfume, <em>we promise fragrance.</em></h1>
        <p class="hero-sub">Long-lasting extrait perfumes in Pakistan, blended from Grade-A oils imported from France, Switzerland and Dubai. Hand-packed and dispatched directly from our Karachi studio.</p>
        <div class="hero-ctas">
          <a href="#collection" class="btn btn-gold">Shop the collection</a>
          <a href="#scent-finder" class="btn btn-ghost-light">Find my scent</a>
        </div>
        <ul class="hero-stats">
          <li><strong>12+ hrs</strong><span>Lasting promise</span></li>
          <li><strong>${cfg.products.length}</strong><span>Signature scents</span></li>
          <li><strong>${money(lowest(cfg.products[0]))}</strong><span>Starting price</span></li>
        </ul>
      </div>
      <div class="hero-visual">
        <div class="arch"><img src="/Perfume/images/fp-signature.jpg" alt="${esc(cfg.brandName)} signature perfume bottle" width="600" height="750" fetchpriority="high" /></div>
        <div class="seal" aria-hidden="true"><span>12<br/>GHANTA<br/>PROMISE</span></div>
      </div>
    </div>
  </section>

  <div class="ticker" aria-hidden="true"><div class="ticker-track">${tickerHtml}</div></div>

  <section class="pillars">
    <div class="container pillar-grid">
      ${pillars.map(([h, t]) => `<div class="pillar reveal"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}
    </div>
  </section>

  <section class="section" id="collection">
    <div class="container">
      <div class="section-head reveal">
        <div><span class="kicker">The collection</span><h2>${cfg.products.length} fragrances, one promise</h2></div>
        <p class="lead">Pick a size from 05ml to 100ml. Open any perfume in its own page for notes, longevity and details. Orders above ${money(cfg.freeDeliveryThreshold)} get free delivery.</p>
      </div>
      <div class="catalog-tools">
        <input type="search" id="catalog-search" class="catalog-search" placeholder="Search a perfume, house or note (Oud, Dior, Vanilla...)" aria-label="Search perfumes" />
        <div class="house-wrap">
          <select id="company-filter" class="house-select" aria-label="Filter by inspired-by house">
            <option value="all">All houses (${cfg.products.length})</option>
            ${houses.map((h) => `<option value="${esc(h)}">${esc(h)}</option>`).join("")}
          </select>
          <span class="catalog-count" id="catalog-count">${cfg.products.length} fragrances</span>
        </div>
      </div>
      <div class="filter-bar">
        <div class="filter-group" role="group" aria-label="Category">
          <button class="filter-btn active" data-filter-type="category" data-filter="all" type="button">All</button>
          <button class="filter-btn" data-filter-type="category" data-filter="men" type="button">Men</button>
          <button class="filter-btn" data-filter-type="category" data-filter="women" type="button">Women</button>
          <button class="filter-btn" data-filter-type="category" data-filter="unisex" type="button">Unisex</button>
        </div>
        <div class="filter-group" role="group" aria-label="Fragrance family">
          <button class="filter-btn active" data-filter-type="family" data-filter="all" type="button">All notes</button>
          <button class="filter-btn" data-filter-type="family" data-filter="woody" type="button">Woody &amp; Oud</button>
          <button class="filter-btn" data-filter-type="family" data-filter="oriental" type="button">Sweet &amp; Spiced</button>
          <button class="filter-btn" data-filter-type="family" data-filter="floral" type="button">Floral &amp; Musk</button>
          <button class="filter-btn" data-filter-type="family" data-filter="fresh" type="button">Fresh &amp; Citrus</button>
        </div>
        <div class="filter-group" role="group" aria-label="Oil origin">
          <button class="filter-btn active" data-filter-type="origin" data-filter="all" type="button">All origins</button>
          <button class="filter-btn" data-filter-type="origin" data-filter="France" type="button">France</button>
          <button class="filter-btn" data-filter-type="origin" data-filter="Switzerland" type="button">Switzerland</button>
          <button class="filter-btn" data-filter-type="origin" data-filter="Dubai" type="button">Dubai</button>
        </div>
      </div>
      <div class="product-grid" id="product-grid">
        ${cfg.products.map(productCard).join("\n")}
      </div>
      <p class="empty-grid" id="empty-grid" hidden>No perfume matches that search. Try clearing the filters.</p>
    </div>
  </section>

  <section class="section dark" id="scent-finder">
    <div class="container quiz-shell">
      <div class="quiz-intro reveal">
        <span class="kicker">Not sure which one?</span>
        <h2>Find your signature scent</h2>
        <p>Answer three quick questions and we will match you with the right fragrance for your style and occasion.</p>
      </div>
      <div class="quiz-card" id="quiz-card">
        <div class="quiz-controls">
          <div class="quiz-step"><label>1. Who is it for?</label>
            <div class="quiz-options" data-quiz-key="audience">
              <button type="button" class="quiz-opt active" data-value="men">Men</button>
              <button type="button" class="quiz-opt" data-value="women">Women</button>
              <button type="button" class="quiz-opt" data-value="unisex">Unisex / Gift</button>
            </div></div>
          <div class="quiz-step"><label>2. When will you wear it?</label>
            <div class="quiz-options" data-quiz-key="occasion">
              <button type="button" class="quiz-opt active" data-value="evening">Events &amp; nights</button>
              <button type="button" class="quiz-opt" data-value="daily">Office &amp; daytime</button>
            </div></div>
          <div class="quiz-step"><label>3. Which vibe matches your taste?</label>
            <div class="quiz-options" data-quiz-key="mood">
              <button type="button" class="quiz-opt active" data-value="woody">Oud &amp; woods</button>
              <button type="button" class="quiz-opt" data-value="oriental">Sweet &amp; vanilla</button>
              <button type="button" class="quiz-opt" data-value="floral">Rose &amp; musk</button>
              <button type="button" class="quiz-opt" data-value="fresh">Fresh &amp; citrus</button>
            </div></div>
        </div>
        <div class="quiz-result" id="quiz-result"></div>
      </div>
    </div>
  </section>

  <section class="section" id="trust">
    <div class="container trust-grid">
      <div class="trust-media reveal">
        <img src="/Perfume/images/fp-giftbox.jpg" alt="${esc(cfg.brandName)} gift box with velvet insert" width="640" height="540" loading="lazy" />
        <div class="trust-caption"><strong>Packed and dispatched from ${esc(cfg.cityOrigin)}</strong><span>We inspect, wrap and send every bottle ourselves.</span></div>
      </div>
      <div class="trust-copy">
        <span class="kicker">Why buyers trust us</span>
        <h2>Packed like jewellery, sent by us</h2>
        <p class="lead">Online perfume buyers worry about weak lasting and broken bottles. We handle every bottle from blending to your doorstep dispatch.</p>
        <ol class="steps">
          ${steps.map(([h, t], i) => `<li class="reveal"><span class="step-num">0${i + 1}</span><div><h4>${esc(h)}</h4><p>${esc(t)}</p></div></li>`).join("")}
        </ol>
      </div>
    </div>
  </section>

  <section class="section tint" id="reviews">
    <div class="container">
      <div class="section-head reveal"><div><span class="kicker">Customer feedback</span><h2>Words from our buyers</h2></div></div>
      <div class="reviews-grid">
        ${cfg.reviews
          .map(
            (r) => `<article class="review-card reveal"><div class="stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}</div><p>"${esc(r.text)}"</p><div class="review-author"><strong>${esc(r.name)}, ${esc(r.city)}</strong><span>${esc(r.product)}</span></div></article>`
          )
          .join("")}
      </div>
    </div>
  </section>

  <section class="section" id="faq">
    <div class="container faq-wrap">
      <div class="section-head centered reveal"><span class="kicker">Honest answers</span><h2>Frequently asked questions</h2></div>
      <div class="faq-list">
        ${FAQS.map((f, i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}
      </div>
    </div>
  </section>
</main>`;

  return layout({
    title,
    description,
    canonical: `${SITE}/`,
    ogImage: abs("Perfume/images/fp-signature.jpg"),
    ld,
    body
  });
}

/* ---------------- perfume page ---------------- */
function buildPerfume(p) {
  const slug = slugify(p.name);
  const url = `${SITE}${pageUrl(p)}`;
  const own = isOwn(p);
  const fit = (list, max) => list.find((x) => x.length <= max) || clip(list[list.length - 1], max);
  const by = own ? "" : ` | Inspired by ${p.house}`;
  const title = fit([`${p.name}${by} | ${cfg.brandName}`, `${p.name}${by} | ${cfg.brandShort}`, `${p.name}${by}`], 68);
  const insp = own ? "" : `, inspired by ${p.house}`;
  const tail = `From ${money(lowest(p))}. COD in ${cfg.codCity}, delivery across Pakistan.`;
  const description = fit(
    [
      `${p.name}${insp}: ${p.subtitle}. ${p.concentration}. ${tail}`,
      `${p.name}${insp}: ${p.subtitle}. ${tail}`,
      `${p.name}${insp}. ${tail}`
    ],
    158
  );
  const v0 = p.variants[0];
  const first = p.variants[0];
  const last = p.variants[p.variants.length - 1];

  const shippingFor = (rate, cond) => ({
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: rate, currency: "PKR" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 4, unitCode: "DAY" }
    },
    shippingConditions: { "@type": "ShippingConditions", orderValue: { "@type": "MonetaryAmount", currency: "PKR", ...cond } }
  });
  const shipping = [
    shippingFor(cfg.standardDeliveryFee, { minValue: 0, maxValue: cfg.freeDeliveryThreshold - 1 }),
    shippingFor(0, { minValue: cfg.freeDeliveryThreshold })
  ];

  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    description: `${p.description} ${p.subtitle}.`,
    image: [abs(p.image)],
    sku: p.id,
    category: "Perfume",
    brand: { "@type": "Brand", name: cfg.brandName },
    audience: { "@type": "PeopleAudience", suggestedGender: p.category === "unisex" ? undefined : p.category === "men" ? "male" : "female" },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Concentration", value: p.concentration },
      { "@type": "PropertyValue", name: "Longevity", value: p.longevity },
      { "@type": "PropertyValue", name: "Oil origin", value: p.origin }
    ],
    url,
    offers: p.variants.map((v) => ({
      "@type": "Offer",
      name: `${p.name} ${v.size}`,
      sku: `${p.id}-${v.size}`,
      url,
      priceCurrency: "PKR",
      price: v.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: cfg.brandName },
      shippingDetails: shipping
    }))
  };
  if (p.category === "unisex") delete product.audience;

  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Collection", item: `${SITE}/#collection` },
      { "@type": "ListItem", position: 3, name: p.name, item: url }
    ]
  };

  const related = cfg.products
    .filter((o) => o.id !== p.id)
    .map((o) => ({ o, s: (o.scentFamily === p.scentFamily ? 2 : 0) + (o.category === p.category ? 1 : 0) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .map((x) => x.o);

  const para2 = `${p.name} by ${cfg.brandName} is a ${p.concentration.toLowerCase()} ${FAMILY[p.scentFamily]} fragrance for ${WHO[p.category]}, blended with imported ${p.origin} oils. Expect ${p.longevity.toLowerCase()} of wear with ${p.projection.toLowerCase()} projection. It works best for ${p.occasion.toLowerCase()}.`;
  const para3 = `Available in ${p.variants.length} sizes, from ${first.size} at ${money(first.price)} to ${last.size} at ${money(last.price)}. Every bottle is hand-packed in ${cfg.cityOrigin.split(",")[0]} and shipped with a protective foam insert.`;

  const pageFaqs = [
    { q: `How long does ${p.name} last?`, a: `${p.name} is made for ${p.longevity.toLowerCase()} of wear with ${p.projection.toLowerCase()} projection. Actual lasting depends on your skin type and the weather.` },
    ...(own ? [] : [{ q: `Is ${p.name} the original ${p.house} perfume?`, a: `No. It is ${cfg.brandName}'s own extrait blend inspired by the scent profile of ${p.house}'s fragrance. We are not affiliated with ${p.house}.` }]),
    { q: `Can I get ${p.name} with Cash on Delivery?`, a: `Yes in ${cfg.codCity}. For other cities in Pakistan we dispatch after advance payment (bank transfer, JazzCash or EasyPaisa). ${cfg.dispatchWindow}.` }
  ];

  const body = `<main class="perfume-page">
  <div class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/#collection">Collection</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <div class="pdp">
      <div class="pdp-media"><img src="${esc(img(p.image))}" alt="${esc(p.name)} perfume bottle, ${esc(inspired(p).toLowerCase())}" width="720" height="900" fetchpriority="high" /><span class="card-badge">${esc(p.badge)}</span></div>
      <div class="pdp-info">
        <span class="kicker">${esc(p.concentration)} • ${esc(p.origin)} oil</span>
        <h1>${esc(p.name)}</h1>
        <p class="pdp-house">${esc(inspired(p))}</p>
        <p class="pdp-sub">${esc(p.subtitle)}</p>
        <div class="pdp-price"><span data-price-for="${esc(p.id)}">${money(v0.price)}</span><small>Size: <b data-size-for="${esc(p.id)}">${esc(v0.size)}</b></small></div>
        ${sizeButtons(p)}
        <div class="pdp-actions">
          <button type="button" class="btn btn-gold" data-add="${esc(p.id)}" data-open-bag>Add to Bag</button>
          <a class="btn btn-outline" href="${esc(waLink(`Assalam-o-Alaikum, I am interested in ${p.name}.`))}" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        </div>
        <ul class="pdp-trust">
          <li>${esc(p.stockStatus)}</li>
          <li>COD in ${esc(cfg.codCity)} • Advance payment for other cities</li>
          <li>${esc(cfg.deliveryEta)}</li>
          <li>Free delivery over ${money(cfg.freeDeliveryThreshold)}</li>
        </ul>
        <div class="pdp-copy"><p>${esc(p.description)}</p><p>${esc(para2)}</p><p>${esc(para3)}</p></div>
      </div>
    </div>

    <section class="pyramid" aria-labelledby="pyr-h">
      <h2 id="pyr-h">Scent pyramid</h2>
      <div class="pyr-rows">
        <div class="pyr-row"><span>Top</span><div>${p.notes.top.map((n) => `<b>${esc(n)}</b>`).join("")}</div></div>
        <div class="pyr-row"><span>Heart</span><div>${p.notes.heart.map((n) => `<b>${esc(n)}</b>`).join("")}</div></div>
        <div class="pyr-row"><span>Base</span><div>${p.notes.base.map((n) => `<b>${esc(n)}</b>`).join("")}</div></div>
      </div>
      <dl class="specs">
        <div><dt>Concentration</dt><dd>${esc(p.concentration)}</dd></div>
        <div><dt>Longevity</dt><dd>${esc(p.longevity)}</dd></div>
        <div><dt>Projection</dt><dd>${esc(p.projection)}</dd></div>
        <div><dt>Best for</dt><dd>${esc(p.occasion)}</dd></div>
        <div><dt>Oil origin</dt><dd>${esc(p.origin)}</dd></div>
        <div><dt>Style</dt><dd>${esc(inspired(p))}</dd></div>
      </dl>
    </section>

    <section class="pdp-faq">
      <h2>About ${esc(p.name)}</h2>
      <div class="faq-list">${pageFaqs.map((f, i) => `<details class="faq-item"${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>
    </section>

    <section class="related">
      <h2>You may also like</h2>
      <div class="mini-grid">${related.map(miniCard).join("")}</div>
    </section>
  </div>
  <div class="sticky-buy" aria-hidden="false">
    <div><strong>${esc(p.name)}</strong><span><b data-price-for="${esc(p.id)}">${money(v0.price)}</b> • <span data-size-for="${esc(p.id)}">${esc(v0.size)}</span></span></div>
    <button type="button" class="btn btn-gold btn-sm" data-add="${esc(p.id)}" data-open-bag>Add to Bag</button>
  </div>
</main>`;

  return layout({ title, description, canonical: url, ogImage: abs(p.image), ogType: "website", ld: [product, crumbs], body, bodyClass: "has-sticky" });
}

/* ---------------- write everything ---------------- */
const write = (rel, data) => {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
};

write("index.html", buildHome());
cfg.products.forEach((p) => {
  const slug = slugify(p.name);
  const page = buildPerfume(p);
  write(`Perfume/${slug}/index.html`, page);
  write(`perfume/${slug}/index.html`, page);
});

const urls = [{ loc: `${SITE}/`, pr: "1.0" }, ...cfg.products.map((p) => ({ loc: `${SITE}${pageUrl(p)}`, pr: "0.8" }))];
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <priority>${u.pr}</priority>\n  </url>`)
    .join("\n")}\n</urlset>\n`
);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write(
  "vercel.json",
  JSON.stringify(
    {
      redirects: cfg.products.map((p) => ({
        source: "/",
        has: [{ type: "query", key: "perfume", value: slugify(p.name) }],
        destination: pageUrl(p),
        permanent: true
      }))
    },
    null,
    2
  ) + "\n"
);
console.log(`Built homepage + ${cfg.products.length} perfume pages + sitemap.xml + robots.txt + vercel.json`);
