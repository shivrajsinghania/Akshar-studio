# Deployment & Operations Guide

This guide covers deploying **Akshar Studio** to Vercel and connecting the optional **Google Sheets + Telegram** backend.

---

## 1. Vercel Deployment (Frontend)

The repository is already connected to Vercel:
- **GitHub Repo:** `shivrajsinghania/Akshar-studio`
- **Production Branch:** `main`
- **Production URL:** https://akshar-studio-swart.vercel.app
- **Framework Preset:** Other (static HTML/CSS/JS — no build command, output directory `.`)

### Updating the Live Site
1. Edit files locally (or export an updated `config.js` from `/admin.html`).
2. Commit and push to `main`:
   ```bash
   git add -A
   git commit -m "chore: update site content"
   git push origin main
   ```
3. Vercel automatically deploys every push to `main` in ~3 seconds.

Files listed in `.vercelignore` (`run-website.bat`, `QA.md`, `apps-script/`, `tests/`, docs) are kept in Git but excluded from the live web deployment.

---

## 2. Backend Setup (Google Sheets + Apps Script)

1. Create a **private** Google Sheet with a tab named `Orders`.
2. Add these exact headers in Row 1 (Columns A–Z):
   ```text
   code | createdAt | coaching | director | phone | phoneLast4 | board | classes |
   subject | medium | service | qty | complexity | template | speed | materialMode |
   uploadLinks | notes | estimateMin | estimateMax | status | amountDue |
   previewUrls | paidAt | deliveredAt | ownerNotes
   ```
   *(The `Visits` tab is created automatically on the first visit event.)*
3. Open **Extensions → Apps Script**, replace `Code.gs` with the contents of `apps-script/Code.gs`.
4. Open **Project Settings → Script Properties** and add:
   | Property | Value |
   | :--- | :--- |
   | `SHEET_ID` | Google Sheet ID from the Sheet URL |
   | `BOT_TOKEN` | Telegram Bot token from `@BotFather` |
   | `CHAT_ID` | Your Telegram chat ID (receive instant order alerts) |
   | `CODE_SUFFIX` | Optional `"true"` to append random 3-char suffix to order codes |
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Copy the generated Web App URL (`https://script.google.com/macros/s/.../exec`).
7. Paste it into `config.js` → `BRAND_CONFIG.backend.ordersEndpoint` and push to `main`.

> **Never** share the Google Sheet publicly or commit `BOT_TOKEN`, `CHAT_ID`, or `SHEET_ID` to GitHub.

---

## 3. Order Status Lifecycle

Update the `status` column (Column U) in the `Orders` tab:

| Status | Meaning | Preview Shown? |
| :--- | :--- | :---: |
| `received` | Order logged, awaiting material/review | No |
| `in_progress` | Typesetting & proofreading in progress | No |
| `preview_ready` | Watermarked sample URLs ready in Column W | **Yes** |
| `corrections` | Corrections requested / updated preview ready | **Yes** |
| `paid` | Payment confirmed; final PDF delivered on WhatsApp | **Yes** |
| `delivered` | Completed & archived | No |

---

## 4. Custom Domain (Optional)

1. In Vercel → **Project Settings → Domains**, add your custom domain.
2. Point the domain's DNS records as instructed by Vercel (SSL/HTTPS provisions automatically).
3. Update the live URL in `README.md` once active.

---

## 5. Post-Launch Dry-Run Checklist

- [ ] Replace `whatsappNumber` in `config.js` with your real WhatsApp number.
- [ ] Replace `upi.id` and `/assets/upi-qr.svg` with your real UPI details.
- [ ] Test Hindi/English toggle on both mobile and desktop.
- [ ] Submit 1 test order and confirm it appears in Google Sheets + Telegram.
- [ ] Set `status` to `preview_ready` with a watermarked `https://` image URL and verify lookup works with the last 4 digits of the phone number.
- [ ] Verify wrong code or wrong last-4 returns `not_found`.
