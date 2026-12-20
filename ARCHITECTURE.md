# Architecture — Akshar Studio

Akshar Studio uses a **zero-build, static-first ES module architecture** designed for fast loading on low-bandwidth mobile connections, strong client-side security, and zero hosting cost.

---

## High-Level System Diagram

```mermaid
flowchart LR
    U["User Browser (HI / EN)"] -->|"Static HTML / CSS / ES Modules"| V["Vercel Edge CDN"]
    U -->|"Status Lookup / Order POST"| GAS["Google Apps Script (Code.gs)"]
    GAS -->|"Orders & Visits tabs"| GS["Private Google Sheet"]
    GAS -->|"New Order Alert"| TG["Telegram Bot API"]
    U -->|"Direct Chat / Files"| WA["WhatsApp (wa.me link)"]
    A["Admin Panel (/admin.html)"] -->|"Local Overrides & Export"| LS["Browser localStorage"]
    LS -->|"Export config.js -> Push"| GH["GitHub (main)"]
    GH -->|"Auto Deploy"| V
```

---

## Frontend Architecture

### Layering
1. **Configuration (`config.js`):** Single source of truth for brand metadata, pricing rules, sample definitions, FAQs, and bilingual copy.
2. **State & Persistence (`src/store.js`):** Reads defaults from `config.js` and overlays optional `localStorage` overrides created via `/admin.html`. Tracks local visit/calculator events and fallback local orders.
3. **Pure Logic (`src/calculator.js`, `src/utils.js`):** Side-effect-free pricing math, Indian mobile number normalization, order code formatting, and security sanitization (`escapeHtml`, `sanitizeImageUrl`, `sanitizeCsvCell`).
4. **UI Modules (`src/slider.js`, `src/gallery.js`, `src/order.js`, `src/status.js`, `src/payment.js`, `src/i18n.js`):** Focused ES modules mounted from `src/main.js`.

### Styling System
- `tokens.css` — Centralized CSS custom properties (palette, spacing, typography, shadows).
- `base.css` — Box-sizing, Devanagari-tuned line heights, focus outlines, skip links, print helpers.
- `components.css` — Reusable component primitives (buttons, stamps, radio cards, modals, toast).
- `layout-upgrade.css` — Pure-CSS archival paper wallpapers, ruled ledger hero background, graph-paper workbench background, alignment rules, and GPU-only keyframe animations.

---

## Order & Preview Data Flow

```mermaid
sequenceDiagram
    participant C as Coaching Institute
    participant W as Akshar Studio Web
    participant G as Apps Script (Code.gs)
    participant S as Google Sheet
    participant T as Owner (Telegram)

    C->>W: Select service & estimate price
    C->>W: Fill Step 1 (Name, WhatsApp, Coaching)
    C->>W: Fill Step 2 (Subject, Qty, Template) & submit
    W->>G: POST JSON order payload
    G->>G: Honeypot, validation & LockService
    G->>S: Append sanitized row (status: received)
    G->>T: Send Telegram alert
    G-->>W: { ok: true, code: "ORD-1001" }
    C->>W: Check status (code + phone last 4)
    W->>G: GET ?action=status&code=...&p4=...
    G-->>W: { status, amountDue, previewUrls* }
```

*\*`previewUrls` are stripped unless status is `preview_ready`, `corrections`, or `paid`.*

---

## Security Model

### 1. Client-Side Protection
- **Strict HTTP headers (`vercel.json`):**
  - `Content-Security-Policy` restricting scripts, styles, fonts, images, and `connect-src` endpoints.
  - `Strict-Transport-Security` (2-year HSTS with `includeSubDomains; preload`).
  - `X-Frame-Options: DENY` and `frame-ancestors 'none'`.
  - `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Permissions-Policy`.
  - `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` on `/admin`.
- **XSS & Injection Prevention (`src/utils.js`):**
  - All dynamic HTML/attribute interpolation passes through `escapeHtml`.
  - Dynamic image URLs are validated with `sanitizeImageUrl` (allows only relative `/`, safe `data:image/*`, or `https://`).
  - CSV exports escape spreadsheet formulas via `sanitizeCsvCell`.
- **No Exposed Secrets:** Zero API keys, Telegram tokens, or Sheet IDs live in the repository.

### 2. Backend Protection (`apps-script/Code.gs`)
- Secrets (`SHEET_ID`, `BOT_TOKEN`, `CHAT_ID`) are stored exclusively in Apps Script `PropertiesService`.
- **Anti-enumeration:** `doGet` returns identical `{ status: "not_found" }` for unknown codes, mismatched last-4 digits, and throttled requests.
- **Rate limiting:** Per-order-code lookup throttling via `CacheService` (5 attempts per 10 minutes).
- **Spreadsheet formula safety:** `sanitizeSheetCell` neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` characters before `appendRow`.
- **URL validation:** `sanitizePreviewUrl` allows only `https://` preview links.
- **Concurrency:** `LockService` prevents duplicate sequential order codes.

### 3. Admin Panel Limitation
`/admin.html` is a **static browser-side configuration helper**. Its PIN check prevents casual accidental edits in the browser UI, **not** server-side authentication — sensitive data and real order mutations belong exclusively in your private Google Sheet.

---

## Performance Strategy

- **Zero JS framework / bundler overhead:** Native ES modules, minimal payload (~38 KB gzipped for core HTML/CSS/JS).
- **Pure CSS wallpapers:** Zero external background image downloads.
- **Edge caching (`vercel.json`):**
  - Fonts: `max-age=31536000, immutable`
  - Sample images: `max-age=604800, stale-while-revalidate=2592000`
  - Styles & JS: `max-age=3600, stale-while-revalidate=86400`
- **Lazy media decoding:** `loading="lazy"` and `decoding="async"` on non-critical sample/preview images.
- **Respects user motion preferences:** All continuous animations disable automatically under `prefers-reduced-motion: reduce`.
