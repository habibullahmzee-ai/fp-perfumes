# FRAGRANCE PROMISE (FP) — Storefront

Static site (no backend). Hosted on Vercel from GitHub.

## What is in this folder
- `index.html` — homepage (generated)
- `Perfume/<slug>/index.html` — one real page per perfume (generated, opens in its own tab); lowercase `perfume/` copies keep existing links working
- `config.js` — **the only file you edit**: prices, products, WhatsApp, email, payment accounts
- `app.js` — cart, filters, scent quiz, WhatsApp checkout (Karachi = COD, other cities = advance)
- `styles.css` — design
- `sitemap.xml`, `robots.txt`, `vercel.json` — SEO files and old `/?perfume=` redirects
- `build.js` — regenerates the generated files from `config.js` (`node build.js`)
- `Perfume/images/` — logo, bottles, gift box and product photos

## Payment details
Open `config.js` -> `advanceAccounts` and fill `details` for Bank / JazzCash / EasyPaisa.
Empty rows are hidden and customers are told you will WhatsApp the account details.

## After changing config.js (prices, new perfume)
The perfume pages are pre-generated, so changes to products need a rebuild:
run `node build.js`, then upload the changed files. Or ask Claude to regenerate them.
