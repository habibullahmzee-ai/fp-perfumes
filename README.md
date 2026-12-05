# FRAGRANCE PROMISE (FP) — Perfume Storefront

A zero-cost, trust-focused D2C perfume storefront built for direct selling, hand-packing, and Cash on Delivery (COD) + WhatsApp order confirmation.

## Project Structure

- `index.html` — Main storefront layout (Hero, Trust Guarantees, Filterable Collection, Interactive Scent Finder, Packing & Dispatch Proof, Reviews, FAQ, Cart Drawer, Checkout Modal)
- `styles.css` — Black & Gold luxury responsive theme
- `config.js` — **Edit this file only** to update your WhatsApp number, brand name, delivery charges, reviews, and perfume prices/catalog
- `app.js` — Cart persistence (`localStorage`), Scent Finder matching logic, Product Notes modal, and WhatsApp order receipt generator
- `assets/images/` — Brand logo, gift box, and product bottle photos

---

## Step 1: Customize With Your Real Business Info

Open `config.js` and update:
1. `whatsappNumber`: Replace `"923001234567"` with your real WhatsApp number (with country code, no `+`, e.g. `"923211234567"`).
2. `brandName`: Currently `"FRAGRANCE PROMISE"` (matching your FP logo and bottles). Change it if desired.
3. `products`: Update bottle prices (`50ml` / `100ml`), stock badges, or add more perfumes.
4. `freeDeliveryThreshold` & `standardDeliveryFee`: Adjust delivery charges.

---

## Step 2: Host Your Website 100% Free

Because this site uses pure static HTML/CSS/JS with zero backend cost, you can host it free forever on any of these platforms:

### Option A: Cloudflare Pages (Recommended — Fast & Unlimited Bandwidth)
1. Create a free account at Cloudflare.
2. Go to **Workers & Pages -> Create -> Pages -> Upload assets**.
3. Drag and drop the entire `perfume-store` folder.
4. Your site goes live immediately on a free `*.pages.dev` URL with free SSL (HTTPS).

### Option B: Netlify Drop (Fastest — 30 Seconds)
1. Go to Netlify Drop (`app.netlify.com/drop`).
2. Drag and drop the `perfume-store` folder.
3. Your live website link is ready right away.

### Option C: GitHub Pages
1. Upload this folder to a public GitHub repository.
2. Open **Settings -> Pages -> Deploy from main branch**.
3. Your site goes live at `https://yourusername.github.io/repo-name/`.

---

## Step 3: How to Earn & Build Customer Trust (Zero Paid Ads Needed Initially)

1. **Packing Videos on TikTok / Instagram Reels / WhatsApp Status:** Record short 15-second clips of yourself bubble-wrapping bottles inside the FP gift box and put your website link in bio.
2. **Send Parcel Photo Before Dispatch:** When an order arrives on your WhatsApp from the website, reply with a photo of the packed box + courier slip — this turns first-time COD buyers into repeat customers.
3. **Later Upgrade Path (When Profit Starts):**
   - Buy a custom `.com` or `.pk` domain and connect it free to Cloudflare Pages.
   - Add online card/wallet payments (PayFast, Safepay, JazzCash/EasyPaisa API, or Stripe) if needed.
