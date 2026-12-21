# Deployment & Operations Guide

This guide covers deploying **Akshar Studio** to Vercel, setting up the **Live Owner Admin (Neon Postgres)** so you can change WhatsApp numbers, UPI accounts, prices, and samples from your phone without editing code, and optionally connecting the **Google Sheets + Telegram** order logger (`apps-script/Code.gs`).

---

## 1. Pre-Deploy Checks

Run all 4 automated checks before pushing to `main`:
```bash
node tests/calculator.test.mjs
node tests/samples.test.mjs
node tests/validate.test.mjs
node tests/config.test.mjs
```

> **Note on `config.test.mjs`:** `config.test.mjs` verifies that `config.js` has real fallback values (`whatsappNumber`, `upi.id`, `upi.qrImage`, `backend.ordersEndpoint`). Even when using Live Owner Admin (Neon Postgres), setting real fallbacks in `config.js` ensures the site keeps working if the database is temporarily unreachable.

> **Note on Status Lookup & Previews:** While `BRAND_CONFIG.features.statusLookup` is `false` (default), the status lookup tab and links are hidden on the public site, and **watermarked previews are sent directly on WhatsApp** before payment.

---

## 2. Live Owner Admin Setup (Neon Postgres + Vercel)

Without a database, `/admin.html` runs in **Local Mode** (edits apply only on your own browser until you export `config.js`). Connect free **Neon Postgres** once so every change made in `/admin.html` goes live for all visitors within ~60 seconds.

### English Steps

1. **Create a free Neon Postgres database**
   - Sign up on **neon.tech** (Free tier is plenty).
   - Create a new project (region: **Asia Pacific — Singapore** for lowest latency in India).
   - Copy the **Pooled connection string** from the Neon dashboard.

2. **Create the tables**
   - In the Neon dashboard, open **SQL Editor**.
   - Paste the entire contents of `sql/schema.sql` from this repository and click **Run**.

3. **Generate your Admin password hash & session secret**
   - On any computer with Node.js 18+, run:
     ```bash
     node scripts/hash-password.mjs "YourStrongAdminPassword123!"
     ```
     Copy the printed `scrypt$16384$...` line.
   - Generate a random session secret:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

4. **Add Environment Variables in Vercel & redeploy**
   - Open your project on **vercel.com** → **Settings → Environment Variables** and add these 3 keys (for Production + Preview):
     | Variable | Value |
     | :--- | :--- |
     | `DATABASE_URL` | Your Neon pooled connection string |
     | `ADMIN_PASSWORD_HASH` | Output from `scripts/hash-password.mjs` |
     | `ADMIN_SESSION_SECRET` | Random 64-char hex string from Step 3 |
   - Trigger a **Redeploy** in Vercel (or `git push origin main`).

5. **Log in to Admin & activate your WhatsApp / UPI**
   - Open `/admin.html` on your live site and sign in with your password.
   - In **Contact & UPI**, add your WhatsApp number(s) and UPI account(s) (upload a QR photo — it is compressed automatically), then click **Make active** and **Save**.
   - Open the public site in a private/incognito window after ~1 minute and verify your WhatsApp button and UPI payment block show the active details.

---

### आसान हिंदी गाइड (Owner Setup — Neon Postgres)

1. **फ्री Neon अकाउंट बनाएं**
   - **neon.tech** पर जाएं और फ्री प्रोजेक्ट बनाएं (Region: Singapore चुनें)।
   - डैशबोर्ड से **Pooled Connection String** कॉपी कर लें।

2. **टेबल बनाएं (`sql/schema.sql`)**
   - Neon में **SQL Editor** खोलें।
   - इस प्रोजेक्ट की `sql/schema.sql` फ़ाइल का पूरा कोड पेस्ट करें और **Run** दबाएं।

3. **Vercel में 3 Environment Variables जोड़ें**
   - **vercel.com** पर अपने प्रोजेक्ट के **Settings → Environment Variables** में जाएं और ये तीनों जोड़ें:
     - `DATABASE_URL` = Neon की pooled connection string
     - `ADMIN_PASSWORD_HASH` = `node scripts/hash-password.mjs "आपका-मज़बूत-पासवर्ड"` का आउटपुट
     - `ADMIN_SESSION_SECRET` = कोई भी 64-अक्षर का रैंडम hex स्ट्रिंग
   - इसके बाद Vercel पर **Redeploy** करें।

4. **एडमिन खोलें और WhatsApp / UPI चालू करें**
   - अपनी लाइव साइट पर `/admin.html` खोलें और अपने पासवर्ड से लॉग-इन करें।
   - **Contact & UPI** टैब में अपना WhatsApp नंबर और UPI / QR जोड़ें, **Make active** चुनें और **Save** करें।

5. **वेबसाइट चेक करें**
   - लगभग 1 मिनट बाद मोबाइल या कंप्यूटर में Private/Incognito विंडो में मुख्य वेबसाइट खोलें — आपका नया WhatsApp नंबर और UPI तुरंत दिखने लगेगा।

> **सुरक्षा नियम:** `DATABASE_URL`, `ADMIN_PASSWORD_HASH`, या `ADMIN_SESSION_SECRET` को कभी भी `config.js` या GitHub में न डालें।

---

## 3. Optional Order Logger (Google Sheets + Apps Script + Telegram)

Orders open WhatsApp immediately even without this step. To also log orders in a private Google Sheet and get Telegram alerts:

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
5. Click **Deploy → New deployment → Select type: Web app** (`Execute as: Me`, `Who has access: Anyone`).
6. Copy the generated Web App URL into `config.js` → `BRAND_CONFIG.backend.ordersEndpoint`.

> **Never** share the Google Sheet publicly or commit `BOT_TOKEN`, `CHAT_ID`, or `SHEET_ID` into client files or GitHub.

---

## 4. Vercel Deployment

- **GitHub Repo:** `shivrajsinghania/Akshar-studio`
- **Production Branch:** `main`
- **Framework Preset:** Other (static site + Vercel Serverless Functions in `/api/*`, output directory `.`)

```bash
git add -A
git commit -m "feat: v2 WhatsApp-first order flow, multi-page samples, and Neon live admin"
git push origin main
```

---

## 5. Order Status Lifecycle (When `features.statusLookup` is Enabled)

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

## 6. Post-Launch Dry-Run Checklist

- [ ] `node tests/calculator.test.mjs`, `node tests/samples.test.mjs`, `node tests/validate.test.mjs`, and `node tests/config.test.mjs` all pass.
- [ ] On `/admin.html`, log in with your password, switch the active WhatsApp number or UPI account, and verify the public site updates within ~60s.
- [ ] Submit 1 test order from a phone (3 fields only) and confirm WhatsApp opens directly with the prefilled message and `Ref: AS-XXXX`.
- [ ] Test the gallery lightbox on mobile (next/prev, swipe, Escape) and before/after slider pager.
