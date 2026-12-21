# QA & Launch Verification Log

## Automated & Static Checks (Part D)
- [x] **Calculator & Utility Tests (`tests/calculator.test.mjs`)** — All 14 acceptance test groups verified passing against Spec A6 pricing (`minimumOrder: 150`, Notes `₹30`/`₹40`, MCQ `₹250`/`₹330`/`₹400`, Test Paper `₹75/page` min `₹150` / 4-page cap `₹300`, Retainer `₹1,200`/`₹1,700`/`₹2,200`, urgent `+₹10/page` & `+₹100` flat, `custom` quote mode, and Indian phone normalization).
- [x] **Pre-Deploy Placeholder Guard (`tests/config.test.mjs`)** — Verified to fail when `whatsappNumber`, `upi.id`, `upi.qrImage`, or `backend.ordersEndpoint` are empty or still placeholders, and pass once valid values are supplied. Run `node tests/config.test.mjs` before deploying.
- [x] **Forbidden Strings Scan** — Verified zero matches in shipped files (`index.html`, `admin.html`, `config.js`, `src/*`, `styles/*`, `run-website.bat`) for:
  - `1234` (removed default PIN everywhere; only remains in `tests/calculator.test.mjs` as an invalid phone test input `1234567890`)
  - `91XXXXXXXXXX` (0 matches)
  - `aksharstudio@upi` (only remains inside `tests/config.test.mjs` as the guard check)
  - `Sankalp` (0 matches — replaced with `"विद्या कोचिंग सेंटर"` / `"Vidya Coaching Centre"`)
  - `"100%"` copy claims (0 copy matches — all remaining `100%` strings are CSS `width`/`height`/`background-size` rules)
- [x] **Security & Secret Scan** — Verified zero matches for `BOT_TOKEN`, `CHAT_ID`, or `SHEET_ID` in any client-side file (`index.html`, `admin.html`, `config.js`, `src/*`, `styles/*`). They exist only in `apps-script/Code.gs` via `PropertiesService` and documentation.
- [x] **Admin Auth & Local-Only Guard** — Removed `BRAND_CONFIG.admin.defaultPin`; `admin.html` now requires a first-visit 6+ digit PIN stored as a salted SHA-256 hash in `localStorage` (`akshar_admin_pin_v1`), displays a clear bilingual local-only notice, and never exports PINs to `config.js`.
- [x] **Payload Size Check** — 18 HTML + CSS + JS files total 240.7 KB raw / **62.7 KB gzipped** (including `admin.html`, `src/admin.js`, and all CSS wallpaper backgrounds).
- [x] **SEO & Social Assets** — Verified `assets/og-image.jpg` (1200×630), Open Graph + Twitter meta tags in `index.html`, `sitemap.xml`, and `robots.txt` (`Disallow: /admin`, `Disallow: /admin.html`, `Sitemap: /sitemap.xml`).

## Layout & Visual Wallpaper Checks (Parts B & C)
- [x] **No Hero/Services Overlap** — Trust strip sits in normal document flow; `#services` has `padding-top: 56px` (≥ 48px) with explicit `z-index` separation.
- [x] **Service Cards** — Focused to 4 featured cards (`display: flex; flex-direction: column; line-height: 1.6`) + 4 clickable WhatsApp custom-quote chips below.
- [x] **Section Separation & Printed Wallpapers** — All 7 pure-CSS printed backgrounds (`wp-notebook`, `wp-graph`, `wp-blueprint`, `wp-omr`, `wp-stripes`, `wp-legalpad`, `footer.wp-ink`) applied with `<hr class="cmyk-bar">` dividers, solid `#ffffff` cards, and `#how` separated from `#faq`.
- [x] **Before/After Slider Stability** — Explicit `aspect-ratio: 3/4` on `.ba-stage` and images with `object-fit: contain`, zero `content-visibility: auto` or `will-change` on slider wrappers, and demo captions below slider and gallery.
- [x] **Responsive & Mobile Bar** — Sticky mobile CTA bar clears footer with `72px` bottom padding only on `max-width: 767px`; `overflow-x: clip` prevents horizontal scroll at 360px / 390px / 768px / 1280px.

## Anti-Theft & Privacy Checks
- [x] No full or "locked" PDF is ever embedded or exposed in the browser.
- [x] `apps-script/Code.gs` `doGet` returns ONLY `{ status, amountDue, previewUrls }` and strips `previewUrls` unless status is `preview_ready`, `corrections`, or `paid`.
- [x] `doGet` returns identical `{ status: "not_found" }` for wrong code, wrong last-4 digits, or throttled requests.
- [x] Honeypot field (`website`) validated on both client and server; order submit button locked during submission.
- [x] Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) configured in `vercel.json`.

## Owner Pre-Launch Checklist (`TODO_OWNER` in `config.js`)
Before pushing live to Vercel, complete these 5 items in `config.js` and verify with `node tests/config.test.mjs`:
1. **`BRAND_CONFIG.whatsappNumber`** — Set your real 12-digit Indian WhatsApp number starting with `91` (e.g. `"919876543210"`).
2. **`BRAND_CONFIG.upi.id` & `BRAND_CONFIG.upi.payeeName`** — Set your real UPI ID and payee name.
3. **`BRAND_CONFIG.upi.qrImage`** — Save your real UPI QR image in `/assets/` (e.g. `/assets/upi-qr-real.png`) and update the path.
4. **`BRAND_CONFIG.backend.ordersEndpoint`** — Create the private Google Sheet (`Orders` tab), deploy `/apps-script/Code.gs` as a Web App, set Script Properties (`SHEET_ID`, `BOT_TOKEN`, `CHAT_ID`), and paste the Web App URL into `config.js`.
5. **`BRAND_CONFIG.owner`** *(Optional but recommended)* — Fill in `name`, `city`, `tagline`, and `phone` to display the "About" trust block above the FAQ.
6. Run `node tests/calculator.test.mjs` and `node tests/config.test.mjs`, then deploy to Vercel and run 3 live dry-run orders (checking WhatsApp link, Google Sheet row, and Status lookup).
