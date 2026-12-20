# QA & Security Verification Log

## Automated Checks
- [ ] `tests/calculator.test.mjs` — written for all §6 Phase 3 #8 price calculator edge cases and Indian mobile normalization checks (run with `node tests/calculator.test.mjs` once Node.js is in PATH).
- [x] Security scan — verified zero secrets (`BOT_TOKEN`, `CHAT_ID`, Cloudinary secret, Sheet ID) present in client-side files (`index.html`, `config.js`, `src/*`, `styles/*`).
- [x] Payload size check — 14 HTML + CSS + JS files total 139.4 KB raw / **37.5 KB gzipped** (within the ≤ 60 KB gzipped budget).

## Anti-Theft & Privacy Checks
- [x] No full or "locked" PDF is ever embedded or exposed in the browser.
- [x] `apps-script/Code.gs` `doGet` returns ONLY `{ status, amountDue, previewUrls }` and strips `previewUrls` unless status is `preview_ready`, `corrections`, or `paid`.
- [x] `doGet` returns identical `{ status: "not_found" }` for wrong code, wrong last-4 digits, or throttled requests.
- [x] Honeypot field (`website`) validated on server.
- [x] Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) configured in `vercel.json`.

## Owner Pre-Launch Checklist (§7)
1. Edit `config.js`: update `BRAND_CONFIG.name` (if using Akshar Studio instead of Panna Press), `whatsappNumber`, `upi.id`, `upi.payeeName`, and `upi.qrImage` (replace `/assets/upi-qr.svg` with real `upi-qr.png`).
2. Drop real before/after and template preview images into `/assets/samples/` and set their paths in `config.js -> SAMPLES`.
3. Create the private Google Sheet (`Orders` tab), deploy `/apps-script/Code.gs`, set Script Properties (`SHEET_ID`, `BOT_TOKEN`, `CHAT_ID`), and paste the Web App URL into `config.js -> BRAND_CONFIG.backend.ordersEndpoint`.
4. Deploy to Vercel and run 3 dry-run orders before sharing the link.
