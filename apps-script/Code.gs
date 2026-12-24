/**
 * Akshar Studio — Google Apps Script Backend (v1)
 *
 * ONE-TIME SETUP:
 * 1. Create a private Google Sheet with a tab named "Orders".
 *    Row 1 headers (exact order):
 *    code | createdAt | coaching | director | phone | phoneLast4 | board | classes |
 *    subject | medium | service | qty | complexity | template | speed | materialMode |
 *    uploadLinks | notes | estimateMin | estimateMax | status | amountDue |
 *    previewUrls | paidAt | deliveredAt | ownerNotes
 * 2. Open Extensions -> Apps Script, paste this file into Code.gs.
 * 3. In Project Settings -> Script Properties, add:
 *      - SHEET_ID      : Your Google Sheet ID
 *      - BOT_TOKEN     : Telegram Bot token from @BotFather
 *      - CHAT_ID       : Owner's Telegram chat ID
 *      - CODE_SUFFIX   : "true" or "false" (optional, default "false")
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Copy the Web App URL and paste it into config.js -> BRAND_CONFIG.backend.ordersEndpoint.
 *
 * SECURITY:
 * - Never share the Google Sheet publicly.
 * - doGet returns ONLY { status, amountDue, previewUrls }. Never return phone, coaching, or notes.
 * - previewUrls are returned ONLY when status is preview_ready, corrections, or paid.
 */

const SHEET_NAME = "Orders";
const ALLOWED_PREVIEW_STATUSES = ["preview_ready", "corrections", "paid"];
const MAX_LOOKUP_ATTEMPTS = 5;
const THROTTLE_WINDOW_SECONDS = 600;

function sanitizeSheetCell(val) {
  const s = String(val == null ? "" : val).trim();
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function sanitizePreviewUrl(raw) {
  const s = String(raw || "").trim();
  return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : "";
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrdersSheet() {
  const props = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty("SHEET_ID");
  const ss = sheetId ? SpreadsheetApp.openById(sheetId) : SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME);
}

function randomSuffix3() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 3; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function nextOrderCode() {
  const props = PropertiesService.getScriptProperties();
  const current = Number(props.getProperty("ORDER_SEQ") || "1000");
  const next = current + 1;
  props.setProperty("ORDER_SEQ", String(next));
  const useSuffix = props.getProperty("CODE_SUFFIX") === "true";
  return useSuffix ? `ORD-${next}-${randomSuffix3()}` : `ORD-${next}`;
}

function sendTelegramAlert(order) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty("BOT_TOKEN");
  const chatId = props.getProperty("CHAT_ID");
  if (!token || !chatId) return;

  const lines = [
    `New Order: ${order.code}`,
    `Coaching: ${order.coaching}`,
    order.director ? `Director: ${order.director}` : "",
    order.phone ? `WhatsApp: +91${order.phone}` : "",
    `Board/Class: ${order.board}${order.classes ? " | Class " + order.classes : ""}`,
    order.subject ? `Subject/Medium: ${order.subject} (${order.medium})` : `Medium: ${order.medium}`,
    `Service: ${order.service} | Qty: ${order.qty > 0 ? order.qty : "Unsure/Custom"} | Speed: ${order.speed}`,
    order.complexity ? `Complexity: ${order.complexity}` : "",
    order.template && order.template !== "unsure" ? `Template: ${order.template}` : "",
    `Estimate: Rs ${order.estimateMin}${order.estimateMax > order.estimateMin ? " - Rs " + order.estimateMax : ""}`,
    order.notes ? `Notes: ${order.notes}` : ""
  ].filter(Boolean);

  try {
    UrlFetchApp.fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "post",
      payload: {
        chat_id: chatId,
        text: lines.join("\n")
      },
      muteHttpExceptions: true
    });
  } catch (err) {
    // Do not fail the order if Telegram is temporarily unreachable.
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "empty_body" });
    }

    const body = JSON.parse(e.postData.contents);

    // Lightweight visit logging (auto-creates "Visits" sheet tab)
    if (body.action === "visit") {
      try {
        const props = PropertiesService.getScriptProperties();
        const sheetId = props.getProperty("SHEET_ID");
        const ss = sheetId ? SpreadsheetApp.openById(sheetId) : SpreadsheetApp.getActiveSpreadsheet();
        let visitsSheet = ss.getSheetByName("Visits");
        if (!visitsSheet) {
          visitsSheet = ss.insertSheet("Visits");
          visitsSheet.appendRow(["timestamp", "event", "detail", "lang", "screen"]);
        }
        visitsSheet.appendRow([
          sanitizeSheetCell(body.ts || new Date().toISOString()),
          sanitizeSheetCell(String(body.event || "page_visit").slice(0, 40)),
          sanitizeSheetCell(String(body.detail || "").slice(0, 80)),
          sanitizeSheetCell(String(body.lang || "hi").slice(0, 10)),
          sanitizeSheetCell(String(body.screen || "").slice(0, 20))
        ]);
      } catch (visitErr) {}
      return jsonResponse({ ok: true });
    }

    // Honeypot check
    if (body.website && String(body.website).trim() !== "") {
      return jsonResponse({ ok: false, error: "invalid_request" });
    }

    const rawCode = String(body.code || "").trim().toUpperCase();
    const clientCode = /^AS-[A-Z0-9]{4}$/.test(rawCode) ? rawCode : "";
    const coaching = String(body.coaching || "").trim().slice(0, 80);
    const director = String(body.director || "").trim().slice(0, 60);
    const rawPhone = String(body.phone || "").replace(/[^\d]/g, "");
    const phone = /^[6-9]\d{9}$/.test(rawPhone) ? rawPhone : "";
    const board = String(body.board || "Bihar Board").trim().slice(0, 40);
    const classes = String(body.classes || "").trim().slice(0, 40);
    const subject = String(body.subject || "").trim().slice(0, 60);
    const medium = String(body.medium || "hi").trim().slice(0, 20);
    const service = String(body.service || "notes").trim().slice(0, 20);
    const rawQty = Number(body.qty);
    const qty = Number.isInteger(rawQty) && rawQty >= 0 ? rawQty : 0;
    const complexity = String(body.complexity || "").trim().slice(0, 20);
    const template = String(body.template || "unsure").trim().slice(0, 40);
    const speed = body.urgent === true || body.speed === "urgent" ? "urgent" : String(body.speed || "standard").trim().slice(0, 20);
    const materialMode = String(body.materialMode || "whatsapp").trim().slice(0, 20);
    const notes = String(body.notes || "").trim().slice(0, 500);
    const estimateMin = Number(body.estimateMin) || 0;
    const estimateMax = Number(body.estimateMax) || 0;

    // Matches the 3-field WhatsApp-first form (coaching required; phone, director, and exact qty are optional)
    if (coaching.length < 2) {
      return jsonResponse({ ok: false, error: "validation_failed" });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    let code = "";
    try {
      code = clientCode || nextOrderCode();
      const sheet = getOrdersSheet();
      const now = new Date().toISOString();
      const phoneLast4 = phone ? phone.slice(-4) : "";

      sheet.appendRow([
        code,
        now,
        sanitizeSheetCell(coaching),
        sanitizeSheetCell(director),
        phone,
        phoneLast4,
        sanitizeSheetCell(board),
        sanitizeSheetCell(classes),
        sanitizeSheetCell(subject),
        sanitizeSheetCell(medium),
        sanitizeSheetCell(service),
        qty,
        sanitizeSheetCell(complexity),
        sanitizeSheetCell(template),
        sanitizeSheetCell(speed),
        sanitizeSheetCell(materialMode),
        "",
        sanitizeSheetCell(notes),
        estimateMin,
        estimateMax,
        "received",
        "",
        "",
        "",
        "",
        ""
      ]);
    } finally {
      lock.releaseLock();
    }

    sendTelegramAlert({
      code,
      coaching,
      director,
      phone,
      board,
      classes,
      subject,
      medium,
      service,
      qty,
      complexity,
      template,
      speed,
      notes,
      estimateMin,
      estimateMax
    });

    return jsonResponse({ ok: true, code });
  } catch (err) {
    return jsonResponse({ ok: false, error: "server_error" });
  }
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.action !== "status") {
    return jsonResponse({ status: "not_found" });
  }

  const code = String(params.code || "").trim().toUpperCase();
  const p4 = String(params.p4 || "").replace(/[^\d]/g, "");
  if (!code || p4.length !== 4) {
    return jsonResponse({ status: "not_found" });
  }

  // Throttle per order code using CacheService
  const cache = CacheService.getScriptCache();
  const throttleKey = `lookup_${code}`;
  const attempts = Number(cache.get(throttleKey) || "0");
  if (attempts >= MAX_LOOKUP_ATTEMPTS) {
    Utilities.sleep(1000);
    return jsonResponse({ status: "not_found" });
  }
  cache.put(throttleKey, String(attempts + 1), THROTTLE_WINDOW_SECONDS);

  const sheet = getOrdersSheet();
  if (!sheet) return jsonResponse({ status: "not_found" });

  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const rowCode = String(row[0] || "").trim().toUpperCase();
    const rowLast4 = String(row[5] || "").trim();

    if (rowCode === code && rowLast4 === p4) {
      const status = String(row[20] || "received").trim();
      const amountDue = Number(row[21]) || 0;
      const rawUrls = String(row[22] || "").trim();
      const previewUrls = ALLOWED_PREVIEW_STATUSES.indexOf(status) !== -1 && rawUrls
        ? rawUrls.split(/[\n,]+/).map(sanitizePreviewUrl).filter(Boolean).slice(0, 2)
        : [];

      return jsonResponse({
        status,
        amountDue,
        previewUrls
      });
    }
  }

  return jsonResponse({ status: "not_found" });
}
