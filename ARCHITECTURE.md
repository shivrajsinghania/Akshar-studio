# Architecture — Akshar Studio

Akshar Studio uses a **zero-build, static-first ES module architecture** engineered for instant loading on mobile networks, 60 FPS scrolling on older PCs and Android phones, strong client-side security, and zero hosting cost.

---

## High-Level System Diagram

```mermaid
flowchart LR
    U["Coaching Director Browser (HI / EN)"] -->|"Static HTML / CSS / ES Modules"| V["Vercel Edge CDN"]
    U -->|"Order POST / Status GET"| GAS["Google Apps Script (Code.gs)"]
    GAS -->|"Orders & Visits tabs"| GS["Private Google Sheet"]
    GAS -->|"New Order Alert"| TG["Telegram Bot API"]
    U -->|"Prefilled Estimate / Order / Chat"| WA["WhatsApp (wa.me/<ownerNumber>)"]
    O["Owner (Ctrl+Shift+A / 5-tap)"] -->|"Hidden Route (/admin.html)"| A["Private Admin Console"]
    A -->|"Live Overrides & Export"| LS["Browser localStorage"]
    LS -->|"Export config.js -> Push"| GH["GitHub (main)"]
    GH -->|"Auto Deploy"| V
```

---

## Frontend Architecture

### Layering
1. **Single Source of Truth (`config.js`):**
   - `BRAND_CONFIG` — Brand names, WhatsApp number & default greeting, UPI details, Apps Script endpoint, and admin PIN.
   - `RATES` — Affordable pricing rules, bundle tiers, minimum order charges, per-service urgent fees, and quantity limits across all 8 services (`notes`, `book`, `qbank`, `test`, `ppt`, `poster`, `mcq`, `retainer`).
   - `SERVICES` — Metadata for the 8-card Coaching Workplace showcase (accent color, badge, bilingual title/description, default quantity).
   - `SAMPLES`, `TEMPLATES`, `SUBJECT_SUGGESTIONS`, `FAQ`, `STRINGS` — Sample definitions, deduplicated FAQ items, and full Hindi/English copy.
2. **State & Persistence (`src/store.js`):**
   - Reads defaults from `config.js` and safely deep-merges optional `localStorage` overrides (`akshar_admin_overrides_v1`) so newly added service keys (`book`, `qbank`, `ppt`, `poster`) never break when older overrides exist.
   - Logs privacy-friendly local visits/events (`akshar_visits_log_v1`, capped at 500 entries) and mirrors submitted orders locally (`akshar_local_orders_v1`, capped at 200) so order lookup and admin management work even before Google Apps Script is connected.
3. **Pure Logic (`src/calculator.js`, `src/utils.js`):**
   - `estimate(state, config)` — Pure pricing engine supporting all 8 services, complexity ranges (`clean` / `heavy` / `unsure` for `notes` & `book`), bundle + overflow pricing (`qbank` & `mcq`), 4-page cap (`test`), per-slide/per-design pricing (`ppt` & `poster`), monthly tiers (`retainer`), and per-service minimum order enforcement.
   - `getUrgentLabelText(service, rates)` — Generates the exact upfront urgent surcharge label displayed directly inside the 12-hour radio card in both the Calculator and Order Form.
   - `utils.js` — INR formatting, Indian 10-digit mobile normalization, order code formatting, `buildWhatsappUrl(message)` (`https://wa.me/<digits>?text=...`), and security sanitizers (`escapeHtml`, `sanitizeImageUrl`, `sanitizeCsvCell`).
4. **UI Modules (`src/main.js`, `src/slider.js`, `src/gallery.js`, `src/order.js`, `src/status.js`, `src/payment.js`, `src/i18n.js`):**
   - `main.js` — Boots i18n, renders the 8-service workplace grid (wiring one-click **Estimate** and **Order** actions into the Workbench), renders deduplicated FAQs (`Set`-based guard by question text), wires WhatsApp links, and registers the hidden owner-only admin triggers.
   - `gallery.js` — Renders full-page `3:4` uncropped sample cards (`object-fit: contain`) with zoom pill and lightbox modal.
   - `order.js` — Manages the 2-step progress stepper (`#order-ind-1` / `#order-ind-2`), session draft auto-save, dynamic quantity/complexity/urgent labels, optional class validation for `poster`/`ppt`/`retainer`, and dual submission (**Confirm & Open WhatsApp** vs. **Get Order Code Only**).

### Styling System & Mobile Paint Stability
- `tokens.css` — Centralized CSS custom properties (palette, spacing, typography, shadows).
- `base.css` — Box-sizing, Devanagari-tuned line heights, focus outlines, skip links.
- `components.css` — Reusable primitives (buttons, stamps, radio cards, modals, sticky mobile bar, toast).
- `layout-upgrade.css` —
  - **Colorful Printed Press Wallpapers:** Pure CSS multi-layer gradients (`background-attachment: scroll`) for zero repaint lag: blue-ruled ledger + red margin on Hero, emerald printed grid on `#services`, royal-blue blueprint grid on `#samples`, and warm crimson-cream grid on `#workbench`.
  - **Android Black-Bar Prevention:** Deliberately avoids `content-visibility: auto` on interactive/tabbed sections and avoids `overflow: hidden` on `.wb-shell` (applying corner radii to `.wb-tabs` and `.wb-panel` instead) to prevent Android Chrome scroll/screenshot black-strip artifacts.
  - **Uncrushed Sample Layout:** Separates the interactive Before/After stage (`.ba-featured`, `max-width: 680px`) from the full-width 4-column `.gallery-grid--spacious` below it, preserving natural `3:4` document proportions with `object-fit: contain`.

---

## Order & WhatsApp Handoff Flow

```mermaid
sequenceDiagram
    participant C as Coaching Director
    participant W as Akshar Studio Web
    participant G as Apps Script (Code.gs)
    participant S as Google Sheet
    participant WA as Owner WhatsApp

    C->>W: Pick service in Services Grid or Price Calculator
    W-->>C: Live INR estimate + exact urgent fee inside radio card
    C->>W: Step 1 — Enter Name, WhatsApp Number, Coaching Name
    C->>W: Step 2 — Enter Service, Subject, Qty, Speed & Notes
    C->>W: Click "Confirm & Open WhatsApp"
    W->>W: Validate & save local order record (ORD-xxxx)
    opt Apps Script endpoint configured
        W->>G: POST JSON order payload
        G->>S: Append sanitized row (status: received)
        G-->>W: { ok: true, code: "ORD-xxxx" }
    end
    W->>WA: Open https://wa.me/<ownerNumber>?text=<full order summary>
    W-->>C: Render Confirmation Card (Order Code + Copy + WhatsApp fallback link)
```

---

## Security & Privacy Model

### 1. Hidden Owner-Only Admin Console (`/admin.html`)
- **Zero Public Discovery:** No links to `/admin.html` exist in `index.html` (header, nav, or footer). Both `/admin` and `/admin.html` are disallowed in `robots.txt` and served with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` via `vercel.json`.
- **Discreet Access:** Owners open it via `Ctrl + Shift + A` on desktop, 5 rapid taps on `#footer-brand-trigger` on mobile, or direct URL.
- **PIN Lockout:** 5 consecutive wrong PIN attempts trigger a 30-second client-side lockout (`sessionStorage`).
- **Architectural Boundary:** `/admin.html` is a static browser-side configuration and preview tool. Sensitive customer records and authoritative order state belong in your private Google Sheet (`apps-script/Code.gs`), not in static client files.

### 2. Client-Side Protection
- **Strict HTTP Headers (`vercel.json`):** `Content-Security-Policy`, 2-year HSTS (`includeSubDomains; preload`), `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Permissions-Policy`.
- **XSS & Formula Injection Defense (`src/utils.js`):** All dynamic strings pass through `escapeHtml`, image URLs pass through `sanitizeImageUrl` (relative `/`, `data:image/*`, or `https://` only), and CSV exports neutralize spreadsheet formulas via `sanitizeCsvCell`.
- **No Exposed Secrets:** Zero API keys, Telegram tokens, or Sheet IDs live in the repository.

### 3. Backend Protection (`apps-script/Code.gs`)
- Secrets (`SHEET_ID`, `BOT_TOKEN`, `CHAT_ID`) live exclusively in Apps Script `PropertiesService`.
- **Anti-enumeration & Rate Limiting:** `doGet` returns identical `{ status: "not_found" }` for unknown codes, mismatched last-4 digits, and throttled lookups (5 attempts per 10 minutes via `CacheService`).
- **Spreadsheet Safety & Concurrency:** `sanitizeSheetCell` blocks formula injection; `sanitizePreviewUrl` allows only `https://`; `LockService` prevents duplicate order codes.

---

## Performance & Testing Strategy

- **Zero Framework / Bundler Overhead:** Native ES modules, lightweight CSS, zero external background images.
- **Edge Caching (`vercel.json`):** Immutable 1-year font caching, 7-day sample image caching with stale-while-revalidate, 1-hour JS/CSS caching.
- **Lazy Media & Motion Safety:** `loading="lazy"` on sample images; animations disabled automatically under `prefers-reduced-motion: reduce`.
- **Automated Acceptance Tests (`tests/calculator.test.mjs`):** Covers all 8 services, urgent fee calculations, minimum order enforcement, invalid/over-limit quantities, and Indian phone number normalization.
