import { SERVICES, SUBJECT_SUGGESTIONS, FAQ, STRINGS } from "../config.js";
import {
  getLiveBrand,
  getLiveRates,
  getLiveSamples,
  getVisitLog,
  clearVisitLog,
  getLocalOrders,
  updateLocalOrder,
  saveOverrides,
  resetOverrides
} from "./store.js";
import { showToast, safeStorage, escapeHtml, sanitizeImageUrl, sanitizeCsvCell } from "./utils.js";

const PIN_STORE_KEY = "akshar_admin_pin_v1";
const SESSION_AUTH_KEY = "akshar_admin_unlocked";
const LOCKOUT_KEY = "akshar_admin_lockout_until";

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

async function hashPin(salt, pin) {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(digest);
}

function getStoredPinRecord() {
  const raw = safeStorage.get(PIN_STORE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === "string" && typeof parsed.hash === "string") {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

async function saveNewPin(pin) {
  const salt = generateSalt();
  const hash = await hashPin(salt, pin);
  safeStorage.set(PIN_STORE_KEY, JSON.stringify({ salt, hash }));
}

function isValidPinFormat(pin) {
  return /^\d{6,16}$/.test(pin);
}

function fileToCompressedDataUrl(file, maxWidth = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderAnalytics() {
  const logs = getVisitLog();
  const orders = getLocalOrders();
  const todayStr = new Date().toISOString().slice(0, 10);

  const totalVisits = logs.filter((e) => e.event === "page_visit").length;
  const todayVisits = logs.filter((e) => e.event === "page_visit" && e.ts.startsWith(todayStr)).length;
  const calcUses = logs.filter((e) => e.event === "calculator_use" || e.event === "calculator_apply").length;

  document.getElementById("kpi-grid").innerHTML = `
    <div class="kpi-card"><div class="kpi-card__label">Total Website Visits</div><div class="kpi-card__val">${totalVisits}</div></div>
    <div class="kpi-card"><div class="kpi-card__label">Visits Today</div><div class="kpi-card__val">${todayVisits}</div></div>
    <div class="kpi-card"><div class="kpi-card__label">Calculator Interactions</div><div class="kpi-card__val">${calcUses}</div></div>
    <div class="kpi-card"><div class="kpi-card__label">Local Orders Recorded</div><div class="kpi-card__val">${orders.length}</div></div>
  `;

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const count = logs.filter((e) => e.event === "page_visit" && e.ts.startsWith(key)).length;
    days.push({ label: key.slice(5), count });
  }
  const maxVal = Math.max(1, ...days.map((d) => d.count));
  document.getElementById("visits-chart").innerHTML = days
    .map((d) => {
      const pct = Math.max(5, Math.round((d.count / maxVal) * 100));
      return `<div class="bar-col">
        <span class="bar-col__lbl" style="font-weight:700">${d.count}</span>
        <div class="bar-col__fill" style="height:${pct}%"></div>
        <span class="bar-col__lbl">${d.label}</span>
      </div>`;
    })
    .join("");

  const tbody = document.getElementById("visits-tbody");
  const recent = [...logs].reverse().slice(0, 40);
  tbody.innerHTML = recent.length
    ? recent
        .map(
          (r) => `<tr>
          <td>${escapeHtml(new Date(r.ts).toLocaleString())}</td>
          <td><strong>${escapeHtml(r.event)}</strong></td>
          <td>${escapeHtml(r.detail || "—")}</td>
          <td>${escapeHtml(r.lang)}</td>
          <td>${escapeHtml(r.screen)}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="5">No visits logged yet. Open the main website to see live visits appear here.</td></tr>`;
}

function populateRatesForm() {
  const r = getLiveRates();
  const f = document.getElementById("admin-rates-form");
  f.minimumOrder.value = r.minimumOrder;
  f.notesClean.value = r.notes.clean;
  f.notesHeavy.value = r.notes.heavy;
  f.bookClean.value = r.book.clean;
  f.bookHeavy.value = r.book.heavy;
  f.urgentNotes.value = r.urgent.notesPerPage;
  f.urgentFlat.value = r.urgent.mcqFlat;
  f.qbank100.value = r.qbank.bundles[0].price;
  f.qbank200.value = r.qbank.bundles[1].price;
  f.qbank500.value = r.qbank.bundles[2].price;
  f.mcq100.value = r.mcq.bundles[0].price;
  f.mcq150.value = r.mcq.bundles[1].price;
  f.mcq200.value = r.mcq.bundles[2].price;
  f.mcqOverflow.value = r.mcq.overflowPerQuestion;
  f.testPerPage.value = r.test.perPage;
  f.pptPerSlide.value = r.ppt.perSlide;
  f.posterPerDesign.value = r.poster.perDesign;
  f.ret40.value = r.retainer.tiers[0].price;
  f.ret60.value = r.retainer.tiers[1].price;
  f.ret80.value = r.retainer.tiers[2].price;
  f.retExtra.value = r.retainer.extraPerPage;
}

function renderSamplesManager() {
  const list = getLiveSamples();
  const el = document.getElementById("admin-samples-list");
  el.innerHTML = list
    .map(
      (s, idx) => `
    <div class="card template-card">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <img src="${escapeHtml(sanitizeImageUrl(s.before))}" alt="Before" loading="lazy" decoding="async" style="width:100%;aspect-ratio:3/4;object-fit:contain;background:#fff;border-radius:4px;border:1px solid var(--rule)">
        <img src="${escapeHtml(sanitizeImageUrl(s.after))}" alt="After" loading="lazy" decoding="async" style="width:100%;aspect-ratio:3/4;object-fit:contain;background:#fff;border-radius:4px;border:1px solid var(--rule)">
      </div>
      <strong>${escapeHtml(s.title.en)} / ${escapeHtml(s.title.hi)}</strong>
      <button type="button" class="btn btn--sm" data-del-sample="${idx}" style="border:1px solid var(--stamp);color:var(--stamp)">Remove Sample</button>
    </div>
  `
    )
    .join("");

  el.querySelectorAll("[data-del-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.delSample);
      const next = getLiveSamples();
      if (next.length <= 1) {
        showToast("Keep at least 1 sample.");
        return;
      }
      next.splice(idx, 1);
      saveOverrides({ samples: next });
      renderSamplesManager();
      showToast("Sample removed.");
    });
  });
}

function renderOrdersTable() {
  const orders = getLocalOrders();
  const tbody = document.getElementById("admin-orders-tbody");
  const statuses = ["received", "in_progress", "preview_ready", "corrections", "paid", "delivered"];

  tbody.innerHTML = orders.length
    ? orders
        .map(
          (o) => `
      <tr data-order-code="${escapeHtml(o.code)}">
        <td><strong>${escapeHtml(o.code)}</strong></td>
        <td>${escapeHtml(o.director || "—")}<br><small>${escapeHtml(o.coaching)} • ${escapeHtml(o.phone)}</small></td>
        <td>${escapeHtml(o.service)} (${escapeHtml(o.qty)})<br><small>${escapeHtml(o.subject)} • ${escapeHtml(o.speed)}</small></td>
        <td><input type="number" class="input" style="min-height:38px;width:90px;padding:4px 8px" data-ord-amt value="${escapeHtml(o.amountDue || o.estimateMin || 0)}"></td>
        <td>
          <select class="select" style="min-height:38px;padding:4px 8px" data-ord-status>
            ${statuses.map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </td>
        <td><input type="text" class="input" style="min-height:38px;min-width:150px;padding:4px 8px" data-ord-prev placeholder="Preview image URL" value="${escapeHtml((o.previewUrls || []).join(", "))}"></td>
        <td><button type="button" class="btn btn--primary btn--sm" data-save-ord>Save</button></td>
      </tr>
    `
        )
        .join("")
    : `<tr><td colspan="7">No local orders yet.</td></tr>`;

  tbody.querySelectorAll("[data-save-ord]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tr = btn.closest("tr");
      const code = tr.dataset.orderCode;
      const amountDue = Number(tr.querySelector("[data-ord-amt]").value) || 0;
      const status = tr.querySelector("[data-ord-status]").value;
      const rawUrls = tr.querySelector("[data-ord-prev]").value.trim();
      const previewUrls = rawUrls ? rawUrls.split(",").map((u) => u.trim()).filter(Boolean).slice(0, 2) : [];
      updateLocalOrder(code, { amountDue, status, previewUrls });
      showToast(`Updated ${code} (${status})`);
    });
  });
}

function populateBrandForm() {
  const b = getLiveBrand();
  const f = document.getElementById("admin-brand-form");
  f.nameEn.value = b.name.en;
  f.nameHi.value = b.name.hi;
  f.whatsappNumber.value = b.whatsappNumber || "";
  f.upiId.value = b.upi.id || "";
  f.ordersEndpoint.value = b.backend.ordersEndpoint || "";
  f.ownerName.value = b.owner?.name || "";
  f.ownerCity.value = b.owner?.city || "";
  f.ownerPhone.value = b.owner?.phone || "";
}

function initAdminApp() {
  const setupCard = document.getElementById("admin-setup-card");
  const loginCard = document.getElementById("admin-login-card");
  const dash = document.getElementById("admin-dashboard");
  const logoutBtn = document.getElementById("admin-logout-btn");
  const setupErr = document.getElementById("admin-setup-err");
  const pinErr = document.getElementById("admin-pin-err");

  let failedAttempts = 0;

  function unlock() {
    setupCard.hidden = true;
    loginCard.hidden = true;
    dash.hidden = false;
    logoutBtn.hidden = false;
    renderAnalytics();
    populateRatesForm();
    renderSamplesManager();
    renderOrdersTable();
    populateBrandForm();
  }

  function showGate() {
    dash.hidden = true;
    logoutBtn.hidden = true;
    const stored = getStoredPinRecord();
    if (!stored) {
      setupCard.hidden = false;
      loginCard.hidden = true;
    } else {
      setupCard.hidden = true;
      loginCard.hidden = false;
    }
  }

  if (safeStorage.get(SESSION_AUTH_KEY, true) === "1" && getStoredPinRecord()) {
    unlock();
  } else {
    showGate();
  }

  document.getElementById("admin-setup-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const p1 = document.getElementById("admin-new-pin").value.trim();
    const p2 = document.getElementById("admin-confirm-pin").value.trim();

    if (!isValidPinFormat(p1)) {
      setupErr.textContent = "⚠ PIN must be 6 to 16 digits (numbers only).";
      setupErr.hidden = false;
      return;
    }
    if (p1 !== p2) {
      setupErr.textContent = "⚠ PINs do not match.";
      setupErr.hidden = false;
      return;
    }

    setupErr.hidden = true;
    await saveNewPin(p1);
    safeStorage.set(SESSION_AUTH_KEY, "1", true);
    showToast("Private PIN saved in this browser.");
    unlock();
  });

  document.getElementById("admin-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const lockUntil = Number(safeStorage.get(LOCKOUT_KEY, true) || "0");
    if (Date.now() < lockUntil) {
      const secs = Math.ceil((lockUntil - Date.now()) / 1000);
      pinErr.textContent = `⚠ Too many wrong tries. Wait ${secs}s.`;
      pinErr.hidden = false;
      return;
    }

    const stored = getStoredPinRecord();
    if (!stored) {
      showGate();
      return;
    }

    const entered = document.getElementById("admin-pin-input").value.trim();
    const enteredHash = await hashPin(stored.salt, entered);
    if (enteredHash === stored.hash) {
      failedAttempts = 0;
      safeStorage.remove(LOCKOUT_KEY, true);
      safeStorage.set(SESSION_AUTH_KEY, "1", true);
      pinErr.hidden = true;
      unlock();
    } else {
      failedAttempts += 1;
      if (failedAttempts >= 5) {
        safeStorage.set(LOCKOUT_KEY, String(Date.now() + 30000), true);
        failedAttempts = 0;
        pinErr.textContent = "⚠ Too many wrong tries. Locked for 30s.";
      } else {
        pinErr.textContent = "⚠ Incorrect PIN.";
      }
      pinErr.hidden = false;
    }
  });

  logoutBtn.addEventListener("click", () => {
    safeStorage.remove(SESSION_AUTH_KEY, true);
    location.reload();
  });

  const tabs = document.querySelectorAll("[data-admin-tab]");
  const panels = document.querySelectorAll("[data-admin-panel]");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.adminTab;
      tabs.forEach((b) => b.classList.toggle("is-active", b.dataset.adminTab === target));
      panels.forEach((p) => (p.hidden = p.dataset.adminPanel !== target));
      if (target === "analytics") renderAnalytics();
      if (target === "orders") renderOrdersTable();
    });
  });

  document.getElementById("clear-visits-btn").addEventListener("click", () => {
    clearVisitLog();
    renderAnalytics();
    showToast("Visit log cleared.");
  });

  document.getElementById("export-visits-csv").addEventListener("click", () => {
    const logs = getVisitLog();
    const rows = [["Timestamp", "Event", "Detail", "Lang", "Screen"], ...logs.map((r) => [r.ts, r.event, r.detail, r.lang, r.screen])];
    const csv = rows.map((r) => r.map(sanitizeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "akshar-studio-visits.csv";
    a.click();
  });

  document.getElementById("admin-rates-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const current = getLiveRates();
    const flatUrgent = Number(f.urgentFlat.value);
    const updated = {
      ...current,
      minimumOrder: Number(f.minimumOrder.value),
      notes: { clean: Number(f.notesClean.value), heavy: Number(f.notesHeavy.value) },
      book: { ...current.book, clean: Number(f.bookClean.value), heavy: Number(f.bookHeavy.value) },
      qbank: {
        ...current.qbank,
        bundles: [
          { upTo: 100, price: Number(f.qbank100.value) },
          { upTo: 200, price: Number(f.qbank200.value) },
          { upTo: 500, price: Number(f.qbank500.value) }
        ]
      },
      mcq: {
        ...current.mcq,
        bundles: [
          { upTo: 100, price: Number(f.mcq100.value) },
          { upTo: 150, price: Number(f.mcq150.value) },
          { upTo: 200, price: Number(f.mcq200.value) }
        ],
        overflowPerQuestion: Number(f.mcqOverflow.value)
      },
      test: { ...current.test, perPage: Number(f.testPerPage.value) },
      ppt: { ...current.ppt, perSlide: Number(f.pptPerSlide.value) },
      poster: { ...current.poster, perDesign: Number(f.posterPerDesign.value) },
      retainer: {
        tiers: [
          { pages: 40, price: Number(f.ret40.value) },
          { pages: 60, price: Number(f.ret60.value) },
          { pages: 80, price: Number(f.ret80.value) }
        ],
        extraPerPage: Number(f.retExtra.value)
      },
      urgent: {
        ...current.urgent,
        notesPerPage: Number(f.urgentNotes.value),
        bookPerPage: Number(f.urgentNotes.value),
        mcqFlat: flatUrgent,
        qbankFlat: flatUrgent,
        testFlat: flatUrgent,
        pptFlat: flatUrgent
      }
    };
    saveOverrides({ rates: updated });
    showToast("Live rates updated!");
  });

  document.getElementById("reset-rates-btn").addEventListener("click", () => {
    resetOverrides();
    populateRatesForm();
    renderSamplesManager();
    populateBrandForm();
    showToast("Reset to default config.js values.");
  });

  document.getElementById("admin-add-sample-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const beforeFile = f.beforeFile.files[0];
    const afterFile = f.afterFile.files[0];
    if (!beforeFile || !afterFile) return;

    const [beforeUrl, afterUrl] = await Promise.all([
      fileToCompressedDataUrl(beforeFile, 750),
      fileToCompressedDataUrl(afterFile, 750)
    ]);

    const list = getLiveSamples();
    list.push({
      id: `custom-${Date.now()}`,
      title: { hi: f.titleHi.value.trim(), en: f.titleEn.value.trim() },
      tags: [f.tag.value],
      before: beforeUrl,
      after: afterUrl,
      thumb: afterUrl,
      description: { hi: f.descHi.value.trim(), en: f.descEn.value.trim() }
    });
    saveOverrides({ samples: list });
    f.reset();
    renderSamplesManager();
    showToast("New sample added to website!");
  });

  document.getElementById("admin-brand-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const current = getLiveBrand();
    saveOverrides({
      brand: {
        ...current,
        name: { en: f.nameEn.value.trim(), hi: f.nameHi.value.trim() },
        whatsappNumber: f.whatsappNumber.value.trim(),
        owner: {
          ...(current.owner || {}),
          name: f.ownerName.value.trim(),
          city: f.ownerCity.value.trim(),
          phone: f.ownerPhone.value.trim()
        },
        upi: { ...current.upi, id: f.upiId.value.trim(), payeeName: f.nameEn.value.trim() },
        backend: { ...current.backend, ordersEndpoint: f.ordersEndpoint.value.trim() }
      }
    });
    showToast("Brand settings saved!");
  });

  document.getElementById("admin-change-pin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const p1 = f.newPin.value.trim();
    const p2 = f.confirmPin.value.trim();
    if (!isValidPinFormat(p1)) {
      showToast("PIN must be 6–16 digits.");
      return;
    }
    if (p1 !== p2) {
      showToast("PINs do not match.");
      return;
    }
    await saveNewPin(p1);
    f.reset();
    showToast("Local browser PIN updated!");
  });

  document.getElementById("download-config-btn").addEventListener("click", () => {
    const brand = getLiveBrand();
    delete brand.admin;
    const rates = getLiveRates();
    const samples = getLiveSamples();
    const templates = samples.map((s) => s.id);
    const content = [
      `// Exported from Akshar Studio Admin Panel`,
      `export const BRAND_CONFIG = ${JSON.stringify(brand, null, 2)};`,
      `export const RATES = ${JSON.stringify(rates, null, 2)};`,
      `export const SERVICES = ${JSON.stringify(SERVICES, null, 2)};`,
      `export const SAMPLES = ${JSON.stringify(samples, null, 2)};`,
      `export const TEMPLATES = ${JSON.stringify(templates, null, 2)};`,
      `export const SUBJECT_SUGGESTIONS = ${JSON.stringify(SUBJECT_SUGGESTIONS, null, 2)};`,
      `export const FAQ = ${JSON.stringify(FAQ, null, 2)};`,
      `export const STRINGS = ${JSON.stringify(STRINGS, null, 2)};`
    ].join("\n\n");
    const blob = new Blob([content], { type: "application/javascript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "config.js";
    a.click();
    showToast("Downloaded updated config.js!");
  });
}

document.addEventListener("DOMContentLoaded", initAdminApp);
