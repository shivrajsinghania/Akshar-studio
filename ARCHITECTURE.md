# Architecture — Akshar Studio

Akshar Studio uses a **zero-build, static-first ES module architecture** with optional **Neon Postgres live settings** via Vercel Serverless Functions. It is engineered for ultra-fast loading on slow mobile networks (2G/3G), crisp HD sample previews with minimal bandwidth, smooth 60fps transitions on low-RAM devices (2 GB RAM), and strict security headers.

---

## High-Level System Diagram

```mermaid
flowchart LR
    U["Coaching Director Browser (HI / EN)"] -->|"Static HTML / CSS / ES Modules / WebP"| V["Vercel Edge CDN"]
    U -->|"GET /api/settings (5m edge cache, 2.5s timeout)"| API["Vercel Serverless Functions (/api/*)"]
    API -->|"Settings / Audit / Login Rate Limits"| DB["Neon Postgres"]
    U -->|"Order POST (optional background log)"| GAS["Google Apps Script (Code.gs)"]
    GAS -->|"Orders & Visits tabs"| GS["Private Google Sheet"]
    GAS -->|"New Order Alert"| TG["Telegram Bot API"]
    U -->|"Prefilled Estimate / 3-Field Order / Chat"| WA["WhatsApp (wa.me/<ownerNumber>)"]
    O["Owner (Ctrl+Shift+A / 5-tap)"] -->|"Hidden Route (/admin.html)"| A["Dual-Mode Admin Console"]
    A -->|"Live Mode: scrypt + HMAC HttpOnly Cookie"| API
    A -->|"Local Mode: Salted SHA-256 PIN"| LS["Browser localStorage"]
```

---

## Complete Codebase Tree

```text
Akshar studio/
├── .gitignore
├── .vercelignore
├── admin.html                          # Hidden 5-tab Owner Admin Console (Live + Local modes)
├── ARCHITECTURE.md                     # This file
├── config.js                           # Central defaults (brand, rates, 4+4 services, 8 samples, FAQ, HI/EN strings)
├── DEPLOYMENT.md                       # Vercel, Neon Postgres & Apps Script setup guide
├── index.html                          # Public bilingual landing page & workbench
├── package.json                        # Minimal dependency (@neondatabase/serverless)
├── QA.md                               # Automated test & verification log
├── README.md                           # Project overview & quickstart
├── robots.txt                          # Disallows crawling /admin.html
├── run-website.bat                     # Local Windows preview launcher
├── sitemap.xml                         # SEO sitemap
├── vercel.json                         # Security headers (CSP/HSTS) & aggressive asset caching
│
├── api/                                # Vercel Serverless Functions (Live Admin backend)
│   ├── settings.js                     # Public GET /api/settings (edge-cached 5m + SWR 10m)
│   ├── _lib/
│   │   ├── auth.js                     # scrypt password verification, HMAC session cookie, IP rate limiting
│   │   ├── db.js                       # Neon client & idempotent ensureSchema()
│   │   ├── http.js                     # JSON response helpers, origin/CSRF & body-size guards
│   │   └── validate.js                 # Strict server-side validation for WhatsApp, UPI/QR, rates, samples, toggles
│   └── admin/
│       ├── audit.js                    # GET last 20 masked audit log entries
│       ├── login.js                    # POST owner password login
│       ├── logout.js                   # POST clears HttpOnly session cookie
│       ├── me.js                       # GET session check & Vercel env readiness flags (booleans only)
│       └── settings.js                 # PUT / DELETE live settings in Neon Postgres
│
├── apps-script/
│   └── Code.gs                         # Optional Google Sheets order logger + Telegram alerts
│
├── assets/
│   ├── favicon.svg
│   ├── logo.svg
│   ├── og-image.jpg                    # 1200x630 social share preview (not loaded during page view)
│   ├── upi-qr.svg                      # Placeholder QR (replace via Admin UPI upload or real image)
│   └── samples/                        # 8 multi-page WebP sample packs (2.78 MB total across 84 files)
│       ├── chemistry10-equations/      # thumb.webp, before-{1,2}.webp, page-{1..3}.webp, page-{1..3}-mini.webp
│       ├── hindi-test-board/           # thumb.webp, before-{1,2}.webp, page-{1..3}.webp, page-{1..3}-mini.webp
│       ├── history10-notes/            # thumb.webp, before-{1,2}.webp, page-{1..4}.webp, page-{1..4}-mini.webp
│       ├── maths10-booklet/            # thumb.webp, before-{1,2}.webp, page-{1..6}.webp, page-{1..6}-mini.webp
│       ├── maths10-graphs-dpp/         # thumb.webp, before-{1,2}.webp, page-{1..2}.webp, page-{1..2}-mini.webp
│       ├── maths12-calculus/           # thumb.webp, before-{1,2}.webp, page-{1..4}.webp, page-{1..4}-mini.webp
│       ├── science10-numericals/       # thumb.webp, before-{1,2}.webp, page-{1..4}.webp, page-{1..4}-mini.webp
│       └── weekly-dpp-pack/            # thumb.webp, before-{1,2}.webp, page-{1..4}.webp, page-{1..4}-mini.webp
│
├── scripts/
│   └── hash-password.mjs               # CLI helper to generate ADMIN_PASSWORD_HASH (scrypt)
│
├── sql/
│   └── schema.sql                      # Neon Postgres schema (settings, audit_log, login_attempts, orders)
│
├── src/                                # Zero-build ES modules
│   ├── admin-live.js                   # Active dual-mode Admin Console controller (Live DB + Local fallback)
│   ├── admin.js                        # Legacy local-only admin script (retained for reference)
│   ├── calculator.js                   # Pure INR pricing engine & UI binder
│   ├── gallery.js                      # Native lazy-loaded sample grid & multi-page HD lightbox
│   ├── i18n.js                         # Instant Hindi/English switcher
│   ├── main.js                         # App bootstrap, hero WebP loader, services, FAQ, hidden admin trigger
│   ├── order.js                        # 3-field WhatsApp-first order flow & live estimate card
│   ├── payment.js                      # UPI payment panel helper
│   ├── settings.js                     # Remote /api/settings loader (2.5s timeout) + legacy .jpg -> .webp auto-upgrade
│   ├── slider.js                       # Before/After comparison slider with multi-page pager
│   ├── status.js                       # Optional order status lookup (hidden when features.statusLookup is false)
│   ├── store.js                        # Merged state accessors, local overrides & lightweight visit logging
│   └── utils.js                        # Formatting, URL sanitizers, toMiniThumbUrl(), WhatsApp link builder
│
├── styles/
│   ├── tokens.css                      # Color, spacing, typography & radius design tokens
│   ├── base.css                        # Reset, typography & base layout
│   ├── components.css                  # Core UI components
│   └── layout-upgrade.css              # Printed wallpaper themes, layout fixes, modal & 60fps transitions
│
└── tests/
    ├── calculator.test.mjs             # Pricing & phone normalization tests
    ├── config.test.mjs                 # Pre-deploy placeholder guard
    ├── samples.test.mjs                # Multi-page sample schema & disk-existence tests
    └── validate.test.mjs               # Server validation, scrypt & cookie auth tests
```

---

## Performance & Low-RAM Architecture

### Tiered HD WebP Sample Pipeline
All 8 sample packs were converted from heavy JPGs (**7.31 MB**) to optimized WebP (**2.78 MB total**, **62% reduction**) with three display tiers:

| Tier | Resolution | Avg Size | Where Used |
| :--- | :--- | :--- | :--- |
| **Mini strip** (`page-N-mini.webp`) | `144px` wide | **2.5–3.1 KB** | Lightbox `48×68px` bottom page strip (cuts 6-page strip from ~983 KB → ~16.6 KB) |
| **Card / Hero** (`thumb.webp`) | `400×565` | **~18 KB** | Hero "After" preview (preloaded) & 8-card gallery grid |
| **Full HD** (`page-N.webp`) | `1000×1414` | **54–77 KB** | Before/After slider & active zoomed page in lightbox |

- **No blank `data-src` stall:** Gallery thumbnails use native `<img src="..." loading="lazy" decoding="async">`.
- **No DOM wipe on remote settings load:** `src/main.js` compares the `samples` signature before refreshing `sliderApi` or `galleryApi`, so `/api/settings` never destroys already-loaded images.
- **Backward compatibility:** `normalizeSample()` in `src/settings.js` transparently rewrites legacy local `/assets/samples/<id>/<name>.jpg` URLs (e.g. from older DB records) to `.webp`.
- **Single deferred preload:** Lightbox preloads only the next HD page (`idx + 1`) after a 180 ms delay so it never competes with the page the user clicked.
- **Caching (`vercel.json`):** `/assets/samples/*` cached 30 days (`stale-while-revalidate=31536000`); `/api/settings` cached 5 minutes at Vercel Edge (`s-maxage=300, stale-while-revalidate=600`).
- **2 GB-RAM-friendly transitions:** Only GPU-composited `transform` and `opacity` transitions (no `filter: blur()`, no `background-attachment: fixed`, no `will-change` spam), respecting `prefers-reduced-motion: reduce`.

### Printed Wallpaper Styling System (`styles/layout-upgrade.css`)
- Pure-CSS stationery backgrounds per section (`wp-notebook`, `wp-graph`, `wp-blueprint`, `wp-omr`, `wp-stripes`, `wp-legalpad`, `wp-ink`) separated by `<hr class="cmyk-bar">`.
- Solid `#fffdf2` sticky header (zero scrolled-text bleed-through) and high-contrast solid white cards.

---

## Security & Privacy Model

1. **Zero secrets in client code:** `DATABASE_URL`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `SHEET_ID`, and `BOT_TOKEN` live strictly in server environment variables / Apps Script `PropertiesService`.
2. **Dual-Mode Admin Auth (`/admin.html`):**
   - **Live Mode (Neon Postgres configured):** Server-verified `scrypt` password hash (`timingSafeEqual`), HMAC-signed `HttpOnly; Secure; SameSite=Strict` cookie, 5-attempt/15-min IP-hash rate limiting, `X-Admin: 1` CSRF guard, masked audit log.
   - **Local Mode (no DB configured):** Salted SHA-256 PIN stored locally in `localStorage` with 30-second lockout after 5 wrong attempts.
3. **Strict HTTP Headers (`vercel.json`):** CSP (`script-src 'self'`), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/admin.html` and `/api/admin/*`.
