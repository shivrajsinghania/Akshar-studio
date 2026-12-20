# Akshar Studio (अक्षर स्टूडियो)

Print-ready, branded PDF studio website for coaching institutes — bilingual (**Hindi + English**), ultra-fast static frontend, built-in pricing calculator, 2-step order form, watermarked preview tracking, and a local browser-side admin panel.

- **Live Website:** https://akshar-studio-swart.vercel.app
- **Repository:** https://github.com/shivrajsinghania/Akshar-studio

---

## Features

- **Bilingual UI (हिं / EN):** Seamless instant toggle across headings, calculator, forms, FAQs, and status messages.
- **Printed-Press Design:** Pure-CSS archival cotton paper, ruled ledger, and graph-paper wallpapers with print crop marks and smooth GPU-accelerated animations (`prefers-reduced-motion` aware).
- **Interactive Before / After Showcase:** Touch- and mouse-friendly comparison slider paired with a 2×2 template gallery and zoom lightbox modal.
- **3-Tab Studio Workbench:**
  1. **Rate Calculator** — Notes, MCQ bundles + overflow, Test papers, and Monthly Retainer tiers with instant INR estimates and urgent delivery options.
  2. **2-Step Order Form** — Mandatory name/WhatsApp/coaching contact gate followed by document specs, honeypot spam protection, and instant WhatsApp handoff.
  3. **Order Status & Preview** — Lookup by order code + last 4 digits of phone number with watermarked preview modal and UPI payment details.
- **Local Admin Panel (`/admin.html`):** Client-side tool (`noindex, nofollow`) for viewing local visit/event logs, live-testing pricing & samples, and exporting an updated `config.js`.
- **Optional Serverless Backend (`apps-script/Code.gs`):** Zero-cost Google Sheets + Telegram instant order alert backend via Google Apps Script.

---

## Project Structure

```text
Akshar-studio/
├── index.html                 # Main bilingual landing page & workbench
├── admin.html                 # Browser-side admin dashboard (noindex)
├── config.js                  # Brand config, rates, samples, FAQ & i18n strings
├── vercel.json                # Security headers (CSP, HSTS, X-Frame-Options) & edge caching
├── robots.txt                 # Crawler rules (disallows /admin)
├── .vercelignore              # Excludes dev/doc/backend files from live deployment
├── .gitignore                 # Excludes OS, editor, and secret files
├── run-website.bat            # Windows helper to preview locally via Python
├── assets/                    # SVG logo/favicon, UPI QR, and before/after sample JPGs
├── styles/
│   ├── tokens.css             # Design tokens (colors, type scale, spacing, shadows)
│   ├── base.css               # Resets, typography, accessibility helpers
│   ├── components.css         # Core UI components (slider, forms, modals, cards)
│   └── layout-upgrade.css     # Print wallpapers, alignment fixes & live animations
├── src/
│   ├── main.js                # App entrypoint & event wiring
│   ├── i18n.js                # Hindi/English language switcher & string interpolation
│   ├── store.js               # LocalStorage overrides, visit log & local orders
│   ├── slider.js              # Interactive before/after comparison slider
│   ├── gallery.js             # Template gallery & high-res lightbox modal
│   ├── calculator.js          # Pricing calculation engine
│   ├── order.js               # 2-step order form validation & submission
│   ├── status.js              # Order status lookup & watermarked preview modal
│   ├── payment.js             # Manual UPI payment panel renderer
│   ├── admin.js               # Admin dashboard logic & config.js exporter
│   └── utils.js               # Formatting, validation, XSS/URL/CSV sanitization
├── apps-script/
│   └── Code.gs                # Google Apps Script backend (Sheets + Telegram)
└── tests/
    └── calculator.test.mjs    # Automated edge-case tests for calculator & phone utils
```

---

## Local Development

No build step or npm install is required.

```bash
# Option 1: Python HTTP server
python -m http.server 8000

# Option 2 (Windows): Double-click run-website.bat
```

Open:
- Website: `http://localhost:8000/`
- Admin Panel: `http://localhost:8000/admin.html`

Run the automated calculator tests (requires Node.js):

```bash
node tests/calculator.test.mjs
```

---

## Pre-Launch Configuration (`config.js`)

Update these fields in `config.js` before sharing publicly:

| Field | Description |
| :--- | :--- |
| `BRAND_CONFIG.name` | Brand name in English and Hindi |
| `BRAND_CONFIG.whatsappNumber` | Digits only with country code (e.g. `919876543210`) |
| `BRAND_CONFIG.upi.id` | Real UPI ID for payments |
| `BRAND_CONFIG.upi.qrImage` | Path to real UPI QR image (replace `/assets/upi-qr.svg`) |
| `BRAND_CONFIG.backend.ordersEndpoint` | Deployed Google Apps Script Web App URL |
| `SAMPLES` | Real before/after sample images in `/assets/samples/` |

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, data flows, security & performance architecture.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel deployment, Google Apps Script & Telegram setup guide.
- [QA.md](./QA.md) — QA & security verification checklist.
