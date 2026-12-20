# Akshar Studio (अक्षर स्टूडियो)

Complete digital content and print-ready studio website for coaching institutes — bilingual (**Hindi + English**), ultra-fast zero-build static frontend, 8 coaching services, live INR pricing calculator, 2-step order flow with instant prefilled WhatsApp redirect, watermarked preview tracking, and a hidden owner-only admin console.

- **Live Website:** https://akshar-studio-swart.vercel.app
- **Repository:** https://github.com/shivrajsinghania/Akshar-studio

---

## Services Supported

Akshar Studio is a complete coaching content workplace — not just note typing:

| Service ID | Service | Default Pricing | Urgent (12h) Fee |
| :--- | :--- | :--- | :--- |
| `notes` | **Notes → Branded PDF** (handwritten/scans to compact print-ready PDF) | ₹12/page (clean) · ₹18/page (heavy maths/diagrams) | +₹5/page |
| `book` | **Book / Module from Scratch** (cover, index, chapters, print layout) | ₹18/page (clean) · ₹25/page (heavy) · ₹149 min | +₹5/page |
| `qbank` | **Custom Question Bank** (chapter-wise, difficulty-graded, PYQs & solutions) | ₹119 (100 Qs) · ₹219 (200 Qs) · ₹499 (500 Qs) | +₹50 flat |
| `test` | **Test Papers, DPP & Answer Keys** (board pattern, OMR-ready) | ₹25/page (4-page cap ₹99 · ₹49 min) | +₹40 flat |
| `ppt` | **Presentations & Teaching Slides** (smartboard / classroom / YouTube) | ₹15/slide (₹99 min) | +₹40 flat |
| `poster` | **Posters, Banners & Pamphlets** (admission, toppers, batch promo) | ₹79/design | +₹30 flat |
| `mcq` | **MCQ Packs & Quiz Sets** (compact 2-column + answer key) | ₹99 (100 Qs) · ₹139 (150 Qs) · ₹179 (200 Qs) | +₹40 flat |
| `retainer` | **Monthly Studio Partner** (all-in-one priority monthly plan) | ₹499 (40p) · ₹699 (60p) · ₹899 (80p) · ₹10/extra page | Included (₹0) |

- **Minimum order:** ₹49 (first-order branding setup — logo, header, footer, watermark — is ₹0 / free).
- **Additional on-request capabilities:** Hindi ↔ English translation, revision cheat-sheets & mindmaps, syllabus/batch planners, certificate & ID templates, and YouTube/class study summaries.

---

## Key Features

- **Bilingual UI (हिं / EN):** Instant toggle across headings, service cards, calculator, forms, FAQs, and status messages.
- **Colorful Printed-Press Design:** Pure-CSS light-mode printed stationery backgrounds — blue-ruled ledger with crimson margin on the hero, emerald printed grid on Services, royal-blue blueprint grid on Samples, and warm cream-crimson grid on the Workbench (zero heavy background images, scroll-friendly on legacy PCs and Android phones).
- **Uncrushed Sample Showcase:** Spacious centered Before/After comparison slider paired with a full-width 4-column sample gallery (`3:4` aspect ratio, `object-fit: contain` on white paper) and click-to-zoom lightbox modal.
- **3-Tab Studio Workbench:**
  1. **Price Calculator** — Supports all 8 services, displays the exact live urgent surcharge right inside the 12-hour radio card, and includes a direct **Send estimate on WhatsApp** button with prefilled details.
  2. **Clean 2-Step Order Form** — Visual progress stepper (`1. Your Details` → `2. Project Details`), mandatory Name/WhatsApp/Coaching capture, optional Class field for non-school jobs (Posters/PPTs/Retainers), honeypot spam protection, and a primary **Confirm & Open WhatsApp** button that saves the order (`ORD-xxxx`) and redirects directly to WhatsApp with the full prefilled order summary.
  3. **Order Status & Preview** — Lookup by order code + last 4 digits of phone number with watermarked preview modal and manual UPI payment details.
- **Deduplicated FAQ Accordion:** Automatically deduplicates FAQ entries at render time so duplicate rows can never appear.
- **Hidden Owner-Only Admin Panel (`/admin.html`):**
  - Zero public links in the navbar or footer; blocked from crawlers via `robots.txt` and `X-Robots-Tag: noindex, nofollow`.
  - **Private access shortcuts:** Press **`Ctrl + Shift + A`** on desktop, tap the **footer brand name 5 times quickly** on mobile, or navigate directly to `/admin.html`.
  - Includes 5-attempt PIN lockout protection (30-second cooldown), visit/event analytics with CSV export, live rate editor for all 8 services, sample manager, local order status editor, and one-click `config.js` export.
- **Optional Serverless Backend (`apps-script/Code.gs`):** Zero-cost Google Sheets + Telegram instant order alert backend via Google Apps Script.

---

## Project Structure

```text
Akshar-studio/
├── index.html                 # Main bilingual landing page, services, samples & workbench
├── admin.html                 # Hidden private admin console (noindex, no public links)
├── config.js                  # Brand config, 8-service rates, SERVICES, samples, FAQ & i18n
├── vercel.json                # Security headers (CSP, HSTS, X-Frame-Options) & edge caching
├── robots.txt                 # Crawler rules (disallows /admin and /admin.html)
├── .vercelignore              # Excludes dev/doc/backend files from live deployment
├── .gitignore                 # Excludes OS, editor, and secret files
├── run-website.bat            # Windows helper to preview locally via Python
├── assets/                    # SVG logo/favicon, UPI QR, and before/after sample JPGs
├── styles/
│   ├── tokens.css             # Design tokens (colors, type scale, spacing, shadows)
│   ├── base.css               # Resets, typography, accessibility helpers
│   ├── components.css         # Core UI components (slider, forms, modals, cards)
│   └── layout-upgrade.css     # Colorful printed backgrounds, service cards, uncrushed gallery & stepper
├── src/
│   ├── main.js                # App entrypoint, services grid, FAQ dedupe & hidden admin triggers
│   ├── i18n.js                # Hindi/English language switcher & string interpolation
│   ├── store.js               # LocalStorage overrides (deep-merged rates), visit log & local orders
│   ├── slider.js              # Interactive before/after comparison slider
│   ├── gallery.js             # Uncrushed 3:4 sample gallery & high-res lightbox modal
│   ├── calculator.js          # 8-service pricing engine, live urgent label & WhatsApp estimate link
│   ├── order.js               # 2-step order form, validation & instant prefilled WhatsApp handoff
│   ├── status.js              # Order status lookup & watermarked preview modal
│   ├── payment.js             # Manual UPI payment panel renderer
│   ├── admin.js               # Private admin dashboard, PIN lockout & config.js exporter
│   └── utils.js               # INR formatting, phone validation, wa.me builder & XSS/CSV sanitization
├── apps-script/
│   └── Code.gs                # Google Apps Script backend (Sheets + Telegram)
└── tests/
    └── calculator.test.mjs    # Automated acceptance tests for all 8 services & phone utils
```

---

## Local Development

No build step or `npm install` is required.

```bash
# Option 1: Python HTTP server
python -m http.server 8000

# Option 2 (Windows): Double-click run-website.bat
```

Open:
- Website: `http://localhost:8000/`
- Hidden Admin Console: press `Ctrl + Shift + A` (or visit `http://localhost:8000/admin.html`)

Run the automated 8-service calculator tests (requires Node.js):

```bash
node tests/calculator.test.mjs
```

---

## Pre-Launch Configuration (`config.js`)

Update these fields in `config.js` (or via Admin → **Orders & Brand** → **Download Updated config.js**) before sharing publicly:

| Field | Description |
| :--- | :--- |
| `BRAND_CONFIG.whatsappNumber` | **Required:** Your real WhatsApp number with country code, digits only (e.g. `919876543210`). Replaces placeholder `91XXXXXXXXXX`. |
| `BRAND_CONFIG.admin.defaultPin` | **Required:** Change from default `1234` to a private PIN before deploying. |
| `BRAND_CONFIG.name` | Brand name in English and Hindi |
| `BRAND_CONFIG.upi.id` | Real UPI ID for customer payments |
| `BRAND_CONFIG.upi.qrImage` | Path to real UPI QR image (replace `/assets/upi-qr.svg`) |
| `BRAND_CONFIG.backend.ordersEndpoint` | Deployed Google Apps Script Web App URL (optional; works locally without it) |
| `SAMPLES` | Real before/after sample images in `/assets/samples/` |

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, 8-service data flows, hidden admin model, security & mobile performance architecture.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel deployment, Google Apps Script & Telegram setup guide.
- [QA.md](./QA.md) — QA & security verification checklist.
