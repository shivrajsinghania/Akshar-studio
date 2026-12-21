# Akshar Studio (अक्षर स्टूडियो)

Bilingual (**Hindi + English**), zero-build static ES-module website for coaching institutes — focused on turning handwritten notes and scans into clean, compact, print-ready branded PDFs within 24 hours ("Preview first, pay later").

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

- **Bilingual UI (हिं / EN):** Instant toggle across headings, `<title>`, meta description, placeholders, service cards, calculator, forms, FAQs, and status messages.
- **Colourful Printed-Paper Backgrounds:** Pure-CSS stationery wallpapers per section (ruled notebook, emerald graph paper, blueprint dot grid, OMR bubble sheet, warm crimson stripes, yellow legal pad, ink navy dot footer) separated by CMYK registration bars, with solid white high-contrast cards.
- **Uncrushed Sample Showcase:** Interactive Before/After comparison slider (`3:4`, `object-fit: contain`) paired with a 4-column sample gallery and Esc-closable lightbox modal.
- **3-Tab Studio Workbench:** Price Calculator (4 core services + WhatsApp custom quote), Clean 2-Step Order Form with local-only fallback notice, and Order Status / Preview lookup.
- **Hidden Owner-Only Admin Console (`/admin.html`):** Zero public links, `noindex` headers, `robots.txt` disallowed. First visit prompts the owner to create a private PIN (min 6 digits), stored only in `localStorage` as a salted SHA-256 hash (`akshar_admin_pin_v1`) with 5-attempt / 30-second lockout.
- **Serverless Backend (`apps-script/Code.gs`):** Google Sheets + Telegram instant order alerts via Google Apps Script.

---

## Local Development & Pre-Deploy Checks

No build step or `npm install` is required.

```bash
# Preview locally
python -m http.server 8000
```

**Run both tests before every deploy (both must pass):**

```bash
node tests/calculator.test.mjs
node tests/config.test.mjs
```

> **Important:** Run `node tests/config.test.mjs` before every deploy; it must pass. It blocks deployment if `whatsappNumber`, `upi.id`, `upi.qrImage`, or `backend.ordersEndpoint` still hold empty/placeholder values.

---

## Pre-Launch Configuration (`config.js`)

Fill in all `TODO_OWNER` fields in `config.js` before deploying:

| Field | Description |
| :--- | :--- |
| `BRAND_CONFIG.whatsappNumber` | **Required:** 12-digit Indian WhatsApp number starting with `91` (e.g. `"919876543210"`). |
| `BRAND_CONFIG.upi.id` | **Required:** Your real UPI ID for customer payments. |
| `BRAND_CONFIG.upi.payeeName` | **Required:** Your real UPI payee name. |
| `BRAND_CONFIG.upi.qrImage` | **Required:** Path to your real UPI QR image (replace `/assets/upi-qr.svg`). |
| `BRAND_CONFIG.backend.ordersEndpoint` | **Required:** Deployed Google Apps Script Web App URL. |
| `BRAND_CONFIG.owner` | Optional `{ name, city, tagline, phone }`; renders an "About" trust block above FAQ when `name` and `city` are filled. |

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, data flows, printed-wallpaper CSS system, and security model.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel deployment and step-by-step Google Apps Script + Telegram setup.
- [QA.md](./QA.md) — Automated test, security scan, and responsive layout verification log.
