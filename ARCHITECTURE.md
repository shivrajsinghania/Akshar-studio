# Architecture — Akshar Studio

Akshar Studio uses a **zero-build, static-first ES module architecture** engineered for fast loading on mobile networks, smooth scrolling on older PCs and Android phones, strong client-side security, and zero hosting cost.

---

## High-Level System Diagram

```mermaid
flowchart LR
    U["Coaching Director Browser (HI / EN)"] -->|"Static HTML / CSS / ES Modules"| V["Vercel Edge CDN"]
    U -->|"Order POST (text/plain) / Status GET"| GAS["Google Apps Script (Code.gs)"]
    GAS -->|"Orders & Visits tabs"| GS["Private Google Sheet"]
    GAS -->|"New Order Alert"| TG["Telegram Bot API"]
    U -->|"Prefilled Estimate / Order / Chat"| WA["WhatsApp (wa.me/<ownerNumber>)"]
    O["Owner (Ctrl+Shift+A / 5-tap)"] -->|"Hidden Route (/admin.html)"| A["Private Browser Console"]
    A -->|"Salted SHA-256 PIN & Local Overrides"| LS["Browser localStorage"]
    LS -->|"Export config.js -> Push"| GH["GitHub (main)"]
    GH -->|"Auto Deploy"| V
```

---

## Frontend Architecture

### Layering
1. **Single Source of Truth (`config.js`):**
   - `BRAND_CONFIG` — Brand names, owner-supplied WhatsApp number, UPI details, optional `owner` trust block, and Apps Script endpoint. Contains **zero** admin PINs or backend secrets.
   - `RATES` — Realistic INR pricing (`minimumOrder: 150`, `notes`, `mcq`, `test`, `retainer`, plus non-featured `book`, `qbank`, `ppt`, `poster` preserved for programmatic compatibility).
   - `SERVICES` — Each item has `featured: true | false`. The 4 featured services render as the primary 4-card grid; the 4 non-featured services render as a compact WhatsApp custom-quote chip row.
   - `SAMPLES`, `TEMPLATES`, `SUBJECT_SUGGESTIONS`, `FAQ`, `STRINGS` — Real sample assets in `/assets/samples/` and complete Hindi/English copy.
2. **State & Persistence (`src/store.js`):**
   - Deep-merges optional browser-local overrides (`akshar_admin_overrides_v1`) on top of `config.js` defaults.
   - Mirrors local orders (`akshar_local_orders_v1`) and lightweight visit events (`akshar_visits_log_v1`).
3. **Pure Logic (`src/calculator.js`, `src/utils.js`):**
   - `estimate(state, config)` — Pure pricing engine for all 8 service keys plus `custom` quote mode.
   - `buildWhatsappUrl(message)` — Guards against empty/placeholder WhatsApp numbers (logs console error and returns `"#"`).
   - `escapeHtml`, `sanitizeImageUrl`, `sanitizeCsvCell`, `normalizeIndianPhone`, `formatINR`.
4. **UI Modules (`src/main.js`, `src/slider.js`, `src/gallery.js`, `src/order.js`, `src/status.js`, `src/payment.js`, `src/i18n.js`):**
   - `order.js` — 2-step order form with double-submit guard, honeypot check, `text/plain` POST to Apps Script, and explicit local-only warning banner when offline or unconfigured.
   - `status.js` — Backend-first lookup when `ordersEndpoint` is configured; clearly tells visitors if a code exists only on their local device and has not reached the server yet.

### Printed Wallpaper Styling System (`styles/layout-upgrade.css`)
- Pure-CSS stationery backgrounds applied directly to each section (`section.wp-notebook`, `section.wp-graph`, `section.wp-blueprint`, `section.wp-omr`, `section.wp-stripes`, `section.wp-legalpad`, `footer.wp-ink`) separated by `<hr class="cmyk-bar">`.
- Zero `background-attachment: fixed`, zero `content-visibility: auto`, zero `will-change` on `#samples`, and solid white cards (`#fff`, 1px border, subtle shadow) for `>= 4.5:1` text contrast.

---

## Security & Privacy Model

1. **Zero Public Admin PIN:** `BRAND_CONFIG.admin.defaultPin` does not exist. On first visit to `/admin.html`, the owner creates a PIN (min 6 digits), which is salted (16-byte `crypto.getRandomValues`) and hashed with SHA-256 (`crypto.subtle.digest`) inside `localStorage` (`akshar_admin_pin_v1`). 5 wrong attempts trigger a 30-second lockout.
2. **Pre-Deploy Guard (`tests/config.test.mjs`):** Fails fast if placeholder or empty values remain in `whatsappNumber`, `upi.id`, `upi.qrImage`, or `backend.ordersEndpoint`.
3. **Strict HTTP Headers (`vercel.json`):** CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/admin.html`.
4. **Backend Isolation (`apps-script/Code.gs`):** `SHEET_ID`, `BOT_TOKEN`, and `CHAT_ID` live only in Apps Script `PropertiesService`. `doGet` enforces anti-enumeration (`not_found`) and 5-attempt/10-minute `CacheService` throttling.
