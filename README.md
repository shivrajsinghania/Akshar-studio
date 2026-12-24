# Akshar Studio (अक्षर स्टूडियो)

Bilingual (**Hindi + English**), zero-build static ES-module website for coaching institutes — turning handwritten notes and scans into clean, compact, print-ready branded PDFs within 24 hours ("Preview first, pay later").

- **Live Website:** https://akshar-studio-swart.vercel.app
- **Repository:** https://github.com/shivrajsinghania/Akshar-studio

---

## Featured Core Services & Pricing

| Service ID | Service | Default Pricing | Urgent (12h) Fee |
| :--- | :--- | :--- | :--- |
| `notes` | **Notes → Branded PDF** | ₹30/page (clean) · ₹40/page (heavy maths/diagrams) | +₹10/page |
| `mcq` | **MCQ Packs & Quiz Sets** | ₹250 (100 Qs) · ₹330 (150 Qs) · ₹400 (200 Qs) · ₹2/extra Q | +₹100 flat |
| `test` | **Test Papers, DPP & Answer Keys** | ₹75/page (₹150 min · 4-page cap ₹300) | +₹100 flat |
| `retainer` | **Monthly Studio Partner** | ₹1,200 (40p) · ₹1,700 (60p) · ₹2,200 (80p) · ₹30/extra page | Included (₹0) |

- **Minimum order:** ₹150 (first-order branding setup — logo, header, footer, watermark — is ₹0 / free).
- **Also available on request (WhatsApp custom quote):** Books & modules, Question banks, Presentations, Posters.

---

## Key Features

- **Fast on Slow Internet & 2 GB RAM PCs:** Tiered **full-HD WebP** samples (`thumb.webp` ~18 KB, `page-N-mini.webp` ~2.8 KB, full `1000×1414` `page-N.webp` 54–77 KB — **62% smaller overall**), native lazy loading, hero preloads, edge-cached `/api/settings`, and lightweight `transform`/`opacity` 60fps transitions.
- **Bilingual UI (हिं / EN):** Instant toggle across headings, `<title>`, meta description, placeholders, service cards, calculator, forms, FAQs, and status messages.
- **Colourful Printed-Paper Backgrounds:** Pure-CSS stationery wallpapers per section separated by CMYK registration bars, with solid white high-contrast cards.
- **HD Multi-Page Sample Showcase:** Single-row scrollable tabs, responsive Before/After comparison slider, 4-column sample gallery, and single-scroll multi-page lightbox modal (swipe, keyboard arrows, mini strip, Esc-closable).
- **3-Tab Studio Workbench:** Price Calculator (`2×2` + full-width grid), 3-field WhatsApp-first Order Form, and optional Order Status / Preview lookup (hidden until enabled in Admin).
- **Hidden Dual-Mode Owner Admin (`/admin.html`):** Open via `Ctrl+Shift+A` or **5 quick taps** on the footer brand name. Runs in **Live Mode** (Neon Postgres + `scrypt` password login + HttpOnly session cookie) or **Local Mode** (browser PIN + `Download config.js`).

---

## Local Development & Pre-Deploy Checks

No build step is required for the static site.

```bash
# Preview locally
python -m http.server 8000
```

**Run all 4 tests before deploying:**

```bash
node tests/calculator.test.mjs
node tests/samples.test.mjs
node tests/validate.test.mjs
node tests/config.test.mjs
```

---

## Pre-Launch Configuration (`config.js` or Live Admin)

Update these via `/admin.html` (Live Mode with Neon Postgres) or directly in `config.js` as fallbacks:

| Field | Description |
| :--- | :--- |
| `BRAND_CONFIG.whatsappNumber` | **Required:** 12-digit Indian WhatsApp number starting with `91` (e.g. `"919876543210"`). |
| `BRAND_CONFIG.upi.id` | **Required:** Your real UPI ID for customer payments. |
| `BRAND_CONFIG.upi.payeeName` | **Required:** Your real UPI payee name. |
| `BRAND_CONFIG.upi.qrImage` | **Required:** Path or compressed QR image uploaded via Admin. |
| `BRAND_CONFIG.backend.ordersEndpoint` | Optional Google Apps Script Web App URL for Sheets + Telegram logging. |
| `BRAND_CONFIG.owner` | Optional `{ name, city, tagline, phone }`; shows the "About" trust block above FAQ when `name` and `city` are filled. |

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Complete codebase tree, system diagram, tiered HD WebP pipeline, and security model.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel deployment, Neon Postgres Live Admin setup, and Google Apps Script + Telegram guide.
- [QA.md](./QA.md) — Automated test, security scan, and responsive layout verification log.
