# QA & Launch Verification Log

## v2 Spec Implementation & Automated Checks (Parts A–E)

### Automated Unit & Static Checks
- [x] **Calculator & Utility Tests (`tests/calculator.test.mjs`)** — All 14 acceptance test groups pass (`minimumOrder: 150`, Notes `₹30`/`₹40`, MCQ `₹250`/`₹330`/`₹400`, Test Paper `₹75/page` min `₹150` / 4-page cap `₹300`, Retainer `₹1,200`/`₹1,700`/`₹2,200`, urgent fees, `custom` quote mode, Indian phone normalization).
- [x] **Sample Schema & Asset Tests (`tests/samples.test.mjs`)** — All 5 checks pass: `SAMPLES` IDs match `TEMPLATES` 1-to-1, multi-page schema (`before[]`, `pages[]`, `pageCount === pages.length`, `thumb`) validates cleanly, all 12 sample image files in `assets/samples/` exist on disk in lowercase, and `normalizeSample()` handles both multi-page and legacy scalar `{ before, after }` shapes.
- [x] **Settings Validator & Auth Tests (`tests/validate.test.mjs`)** — All 7 test groups pass: rejects unknown setting keys, validates Indian WhatsApp `91[6-9]\d{9}` and single-active rule, validates UPI + PNG/JPEG/WebP QR data URLs (rejecting SVG and >150 KB), validates `RATES` monotonicity (`notes.clean <= notes.heavy`, ascending bundles/tiers, `test.min <= test.max4Pages`), validates `SAMPLES` (lowercase IDs, <=12 pages, safe `/assets/` or `https://` paths without `..`), verifies `scrypt` password hashing with `timingSafeEqual`, verifies HMAC `HttpOnly; Secure; SameSite=Strict` session cookies, and verifies masked audit logs (`***last4`).
- [x] **Password Hash Utility (`scripts/hash-password.mjs`)** — Verified rejects passwords `< 10` characters and outputs `scrypt$16384$<salt>$<hash>`.
- [x] **Pre-Deploy Placeholder Guard (`tests/config.test.mjs`)** — Intentionally fails while `config.js` `TODO_OWNER` fallbacks (`whatsappNumber`, `upi.id`, `upi.qrImage`, `backend.ordersEndpoint`) are empty/placeholder; passes once owner fills real values.
- [x] **Forbidden Strings & Secret Scan (Part D)** — Scanned all shipped `.html`, `.js`, `.mjs`, `.css`, `.json`, `.sql`, `.xml`, `.txt` files:
  - `1234`, `91XXXXXXXXXX`, `aksharstudio@upi`, `Sankalp`, `₹49 से शुरू`: 0 hits.
  - `"100%"` copy claims: 0 copy hits (only CSS `width:100%` rules).
  - `BOT_TOKEN`, `DATABASE_URL`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`: 0 secret values in client files (referenced only in server `/api/*`, `scripts/hash-password.mjs`, and Security-tab boolean status labels in `src/admin-live.js`).

### Part A — WhatsApp-First 3-Field Order Flow
- [x] Replaced 2-step order stepper with 3 fields on one screen: **Coaching name** (2–80 chars), **5 service chips** (Notes, MCQ Pack, Test Paper / DPP, Monthly Partner, Something else), and **Quantity** stepper (`-` / `+`) + quick chips + "Not sure" chip.
- [x] Collapsed `<details>` ("More options (optional)") holds director name, board (default Bihar Board), medium (default Hindi), unchecked class chips, single 12h urgent toggle with live fee, and notes.
- [x] Live estimate card updates immediately; full-width green `WhatsApp पर भेजें` / `Send on WhatsApp` button navigates synchronously (`window.location.href = waUrl`) with client-side `Ref: AS-XXXX`, then logs in the background (`sendBeacon` / fire-and-forget) and displays the desktop fallback card with **Copy message**.
- [x] Consent line with Privacy Policy modal link replaces consent checkbox; `features.statusLookup: false` hides status nav/tab/footer links while preserving status code.

### Part B — Multi-Page Samples, Slider, Lightbox & Layout Fixes
- [x] Before/After slider capped at `max-width: 680px`, `aspect-ratio: 3/4`, `object-fit: contain`, with `< Page X / N >` pager and single "Finished page" mode when `before[i]` is omitted.
- [x] Gallery uses `IntersectionObserver` (`rootMargin: "600px"`), explicit `width="300" height="400"`, `decoding="async"`, skeleton + grey title card `onerror` fallback, and `{n} पेज` / `{n} pages` badge.
- [x] Multi-page `<dialog>` lightbox supports Prev/Next, page counter, thumbnail strip, arrow keys, 40px touch swipe (gated on `visualViewport.scale <= 1.02`), Escape, focus trap, focus return, and adjacent-page preloading.
- [x] Layout stability: `scroll-padding-top: 88px` & `scroll-margin-top: 88px`, visible Services heading, non-overlapping calculator radio cards (`repeat(auto-fit, minmax(150px, 1fr))`), removed `content-visibility: auto`, `will-change`, and large `overflow: hidden` shells; preserved all 7 printed CSS wallpapers and `<hr class="cmyk-bar">` dividers.

### Part C — Dual-Mode Owner Admin (Neon Postgres + Local Fallback)
- [x] Added `package.json` (`@neondatabase/serverless`), `sql/schema.sql`, `scripts/hash-password.mjs`, `/api/settings` (`s-maxage=60, stale-while-revalidate=300`), and `/api/admin/{login,logout,me,settings,audit}` with `scrypt` + `timingSafeEqual`, HMAC cookie, 5-fail/15m IP-hash rate limiting, `X-Admin: 1` + same-origin + 200 KB body guards, and masked audit logs.
- [x] Public site (`src/settings.js`) fetches `/api/settings` with a 2.5s `AbortController` timeout, caches in `sessionStorage`, and silently falls back to `config.js` when no DB is connected.
- [x] `/admin.html` (`src/admin-live.js`) auto-detects Live vs. Local mode, shows the red Local-mode banner with `Download config.js` when offline, compresses uploaded QR images via canvas (max 600px, <=150 KB), previews live `estimate()` totals on Prices, and warns on unsaved tab changes.

### Manual Post-Deploy Browser Checks (To Run on Live URL)
- [ ] Mobile 360px / 390px: zero horizontal scroll, 3-field order form fits cleanly, WhatsApp opens directly with prefilled message & `Ref: AS-XXXX`.
- [ ] Gallery lightbox on mobile: swipe between pages, pinch-zoom does not accidentally swipe, Escape / Close returns focus to card.
- [ ] Live Admin on Neon: log in at `/admin.html`, add WhatsApp + UPI QR, click **Make active**, and verify public site reflects changes in an incognito tab after ~60 seconds.
- [ ] Security headers & cache headers on `/api/settings` and `/api/admin/*` (`no-store`, `noindex`).

### Part D — WebP HD Pipeline, Slow-Internet & UI Polish (2026-12-21)
- [x] Converted all 8 sample packs from JPG (**7.31 MB**) to tiered WebP (**2.78 MB total**, **62% reduction**): `thumb.webp` (~18 KB), `before-*.webp` (~23 KB), full HD `1000×1414` `page-*.webp` (54–77 KB), and `page-*-mini.webp` (2.5–3.1 KB for lightbox strip). Removed 12 unused legacy root JPGs.
- [x] Replaced custom `data-src` lazy loader with native `loading="lazy"` + `decoding="async"`, preloaded hero WebPs with `fetchpriority="high"`, and guarded `onSettingsChange` so `/api/settings` never wipes loaded sample images.
- [x] Added automatic `.jpg` → `.webp` upgrade for legacy local sample URLs in `src/settings.js` (`normalizeSample()`).
- [x] Fixed unconfigured WhatsApp links (no longer open blank `target="_blank"` `#` tabs), replaced Unicode `✕` modal close buttons with inline SVGs, fixed double modal scrollbars and clipped pagination (`58dvh`), hid desktop pinch-zoom hint, made sticky header solid, aligned calculator `2×2` grid, single-row sample tabs, and footer baselines.
- [x] Updated `vercel.json` sample cache (`max-age=2592000, stale-while-revalidate=31536000`), `api/settings.js` edge cache (`s-maxage=300, stale-while-revalidate=600`), `ARCHITECTURE.md` (with full codebase tree), `README.md`, and `admin.html` `.webp` placeholders.
