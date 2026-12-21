# Deployment & Operations Guide

This guide covers deploying **Akshar Studio** to Vercel and connecting the **Google Sheets + Telegram** backend (`apps-script/Code.gs`).

---

## 1. Pre-Deploy Configuration & Check

Before deploying, fill in every `TODO_OWNER` value in `config.js`:
- `BRAND_CONFIG.whatsappNumber` (12 digits starting with `91`, e.g. `"919876543210"`)
- `BRAND_CONFIG.upi.id` (your real UPI ID)
- `BRAND_CONFIG.upi.payeeName` (your real payee name)
- `BRAND_CONFIG.upi.qrImage` (your real UPI QR image path, replacing `/assets/upi-qr.svg`)
- `BRAND_CONFIG.backend.ordersEndpoint` (Web App URL from Step 2 below)
- Optional: `BRAND_CONFIG.owner` (`name`, `city`, `phone`, `tagline`) to display the "About" trust block above the FAQ.

Run both automated checks before every push:
```bash
node tests/calculator.test.mjs
node tests/config.test.mjs
```

---

## 2. Backend Setup (Google Sheets + Apps Script + Telegram)

1. Create a **private** Google Sheet with a tab named `Orders`.
2. Add these exact headers in Row 1 (Columns A–Z):
   ```text
   code | createdAt | coaching | director | phone | phoneLast4 | board | classes |
   subject | medium | service | qty | complexity | template | speed | materialMode |
   uploadLinks | notes | estimateMin | estimateMax | status | amountDue |
   previewUrls | paidAt | deliveredAt | ownerNotes
   ```
   *(The `Visits` tab is created automatically on the first visit event.)*
3. Open **Extensions → Apps Script**, replace `Code.gs` with the full contents of `apps-script/Code.gs`, and click **Save**.
4. Open **Project Settings → Script Properties** and add:
   | Property | Value |
   | :--- | :--- |
   | `SHEET_ID` | Google Sheet ID from the Sheet URL (`/spreadsheets/d/<SHEET_ID>/edit`) |
   | `BOT_TOKEN` | Telegram Bot token from `@BotFather` |
   | `CHAT_ID` | Your Telegram chat ID (receive instant order alerts) |
   | `CODE_SUFFIX` | Optional `"true"` to append a random 3-char suffix to order codes |
5. Click **Deploy → New deployment → Select type: Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Authorize the script when prompted and copy the generated Web App URL.
7. Paste the Web App URL into `config.js` → `BRAND_CONFIG.backend.ordersEndpoint`.

> **Never** share the Google Sheet publicly or commit `BOT_TOKEN`, `CHAT_ID`, or `SHEET_ID` into client files or GitHub.

---

## 3. Vercel Deployment (Frontend)

- **GitHub Repo:** `shivrajsinghania/Akshar-studio`
- **Production Branch:** `main`
- **Production URL:** https://akshar-studio-swart.vercel.app
- **Framework Preset:** Other (static HTML/CSS/JS — no build command, output directory `.`)

```bash
git add -A
git commit -m "chore: launch-ready updates"
git push origin main
```

---

## 4. Order Status Lifecycle

Update Column U (`status`) in the `Orders` tab:

| Status | Meaning | Preview Shown? |
| :--- | :--- | :---: |
| `received` | Order logged, awaiting material/review | No |
| `in_progress` | Typesetting & proofreading in progress | No |
| `preview_ready` | Watermarked preview URLs ready in Column W | **Yes** |
| `corrections` | Corrections requested / updated preview ready | **Yes** |
| `paid` | Payment confirmed; final PDF delivered on WhatsApp | **Yes** |
| `delivered` | Completed & archived | No |

---

## 5. Post-Launch Dry-Run Checklist

- [ ] `node tests/calculator.test.mjs` and `node tests/config.test.mjs` both pass.
- [ ] Submit 1 test order and confirm it appears in Google Sheets and triggers a Telegram alert within 5 seconds.
- [ ] Test status lookup from a second phone using the order code + last 4 digits of the phone number.
- [ ] Verify wrong code or wrong last-4 returns `not_found`.
- [ ] Visit `/admin.html` and create your private browser PIN (min 6 digits).
