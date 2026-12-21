import { BRAND_CONFIG, RATES, SERVICES, SAMPLES, SUBJECT_SUGGESTIONS, FAQ, STRINGS } from "../config.js";
import { getOverrides, saveOverrides, deleteOverrideKey } from "./store.js";
import { normalizeSample } from "./settings.js";
import { estimate, formatEstimateRange } from "./calculator.js";
import { showToast, safeStorage, escapeHtml, sanitizeImageUrl } from "./utils.js";

const PIN_STORE_KEY = "akshar_admin_pin_v1";
const SESSION_AUTH_KEY = "akshar_admin_unlocked";
const LOCKOUT_KEY = "akshar_admin_lockout_until";

const WA_REGEX = /^91[6-9]\d{9}$/;
const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
const SAMPLE_ID_REGEX = /^[a-z0-9-]+$/;

let mode = "local"; // "live" | "local"
let envStatus = {
  DATABASE_URL: false,
  ADMIN_PASSWORD_HASH: false,
  ADMIN_SESSION_SECRET: false,
  TELEGRAM_BOT_TOKEN: false
};

// Working state of settings (merged DB/localStorage over config.js defaults)
let state = {
  whatsappNumbers: [],
  upiAccounts: [],
  owner: { name: "", city: "", phone: "", tagline: { hi: "", en: "" } },
  rates: JSON.parse(JSON.stringify(RATES)),
  samples: SAMPLES.map((s) => normalizeSample(JSON.parse(JSON.stringify(s)))),
  features: {
    statusLookup: Boolean(BRAND_CONFIG.features?.statusLookup),
    formUpload: Boolean(BRAND_CONFIG.features?.formUpload)
  }
};

let currentTab = "contact";
let dirtyTabs = new Set();
let pendingQrDataUrl = "";

/* ==================== Local PIN helpers (Local mode only) ==================== */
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
    if (parsed && typeof parsed.salt === "string" && typeof parsed.hash === "string") return parsed;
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

/* ==================== QR Image Compression (max 600px, <= 150KB) ==================== */
function compressQrFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\/(png|jpeg|webp)$/i.test(file.type)) {
      reject(new Error("Only PNG, JPEG, or WebP images are allowed (no SVG)."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let dataUrl = canvas.toDataURL("image/webp", 0.82);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        }
        const approxBytes = Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);
        if (approxBytes > 150 * 1024) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.6);
        }
        const finalBytes = Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);
        if (finalBytes > 150 * 1024) {
          reject(new Error("Compressed QR still exceeds 150 KB. Use a simpler QR image."));
          return;
        }
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error("Could not read image."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

/* ==================== API Helpers ==================== */
async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.method && options.method !== "GET") {
    headers["Content-Type"] = "application/json";
    headers["X-Admin"] = "1";
  }
  const res = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, ok: res.ok, data };
}

async function saveSetting(key, value) {
  if (mode === "live") {
    const res = await apiFetch("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ key, value })
    });
    if (!res.ok) {
      throw new Error(res.data?.error || `Save failed (HTTP ${res.status})`);
    }
    return res.data;
  }

  // Local mode
  saveOverrides({ [key]: value });
  return { ok: true };
}

async function deleteSetting(key) {
  if (mode === "live") {
    const res = await apiFetch("/api/admin/settings", {
      method: "DELETE",
      body: JSON.stringify({ key })
    });
    if (!res.ok) {
      throw new Error(res.data?.error || `Delete failed (HTTP ${res.status})`);
    }
    return res.data;
  }

  deleteOverrideKey(key);
  return { ok: true };
}

/* ==================== Hydration ==================== */
function hydrateFromRaw(rawMap) {
  const map = rawMap || {};

  // WhatsApp numbers
  if (Array.isArray(map["contact.whatsappNumbers"])) {
    state.whatsappNumbers = JSON.parse(JSON.stringify(map["contact.whatsappNumbers"]));
  } else {
    const defWa = String(BRAND_CONFIG.whatsappNumber || "").trim();
    state.whatsappNumbers = WA_REGEX.test(defWa)
      ? [{ id: "default-wa", label: "Default (config.js)", value: defWa, active: true }]
      : [];
  }

  // UPI accounts
  if (Array.isArray(map["payment.upiAccounts"])) {
    state.upiAccounts = JSON.parse(JSON.stringify(map["payment.upiAccounts"]));
  } else {
    const defUpi = String(BRAND_CONFIG.upi?.id || "").trim();
    state.upiAccounts = UPI_REGEX.test(defUpi)
      ? [
          {
            id: "default-upi",
            label: "Default (config.js)",
            upiId: defUpi,
            payeeName: BRAND_CONFIG.upi?.payeeName || "Akshar Studio",
            qrDataUrl: "",
            active: true
          }
        ]
      : [];
  }

  // Owner
  const defOwner = BRAND_CONFIG.owner || {};
  const ovOwner = map.owner || {};
  state.owner = {
    name: ovOwner.name ?? defOwner.name ?? "",
    city: ovOwner.city ?? defOwner.city ?? "",
    phone: ovOwner.phone ?? defOwner.phone ?? "",
    tagline: {
      hi: ovOwner.tagline?.hi ?? defOwner.tagline?.hi ?? "",
      en: ovOwner.tagline?.en ?? defOwner.tagline?.en ?? ""
    }
  };

  // Rates
  state.rates = JSON.parse(JSON.stringify(RATES));
  if (map.rates && typeof map.rates === "object") {
    state.rates = {
      ...state.rates,
      ...map.rates,
      notes: { ...state.rates.notes, ...(map.rates.notes || {}) },
      mcq: {
        ...state.rates.mcq,
        ...(map.rates.mcq || {}),
        bundles: Array.isArray(map.rates.mcq?.bundles) ? map.rates.mcq.bundles : state.rates.mcq.bundles
      },
      test: { ...state.rates.test, ...(map.rates.test || {}) },
      retainer: {
        ...state.rates.retainer,
        ...(map.rates.retainer || {}),
        tiers: Array.isArray(map.rates.retainer?.tiers) ? map.rates.retainer.tiers : state.rates.retainer.tiers
      },
      urgent: { ...state.rates.urgent, ...(map.rates.urgent || {}) }
    };
  }

  // Samples
  if (Array.isArray(map.samples) && map.samples.length > 0) {
    state.samples = map.samples.map((s) => normalizeSample(JSON.parse(JSON.stringify(s))));
  } else {
    state.samples = SAMPLES.map((s) => normalizeSample(JSON.parse(JSON.stringify(s))));
  }

  // Features
  state.features = {
    statusLookup: Boolean(map.features?.statusLookup ?? BRAND_CONFIG.features?.statusLookup),
    formUpload: Boolean(map.features?.formUpload ?? BRAND_CONFIG.features?.formUpload)
  };
}

async function loadAllSettings() {
  if (mode === "live") {
    const res = await apiFetch("/api/admin/settings");
    if (res.ok && res.data?.settings) {
      hydrateFromRaw(res.data.settings);
    } else {
      hydrateFromRaw({});
    }
  } else {
    hydrateFromRaw(getOverrides());
  }
  dirtyTabs.clear();
  renderAllTabs();
}

/* ==================== Renderers ==================== */
function renderWaList() {
  const el = document.getElementById("wa-list");
  if (!el) return;
  if (!state.whatsappNumbers.length) {
    el.innerHTML = `<p class="field__hint">No WhatsApp numbers configured yet. Click "+ Add new" to add one.</p>`;
    return;
  }
  el.innerHTML = state.whatsappNumbers
    .map(
      (item) => `
      <div class="admin-list-row ${item.active ? "is-active-item" : ""}">
        <div>
          <strong>${escapeHtml(item.label)}</strong>
          ${item.active ? `<span class="badge-ok" style="margin-left:6px">Active</span>` : ""}
          <div class="field__hint" style="margin:2px 0 0">+${escapeHtml(item.value)}</div>
        </div>
        <div class="admin-list-row__actions">
          ${item.active ? "" : `<button type="button" class="btn btn--secondary btn--sm" data-wa-activate="${escapeHtml(item.id)}">Make active</button>`}
          <button type="button" class="btn btn--secondary btn--sm" data-wa-edit="${escapeHtml(item.id)}">Edit</button>
          <button type="button" class="btn btn--sm" style="border:1px solid var(--stamp);color:var(--stamp)" data-wa-del="${escapeHtml(item.id)}">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderUpiList() {
  const el = document.getElementById("upi-list");
  if (!el) return;
  if (!state.upiAccounts.length) {
    el.innerHTML = `<p class="field__hint">No UPI accounts configured yet. Click "+ Add new" to add one.</p>`;
    return;
  }
  el.innerHTML = state.upiAccounts
    .map(
      (item) => `
      <div class="admin-list-row ${item.active ? "is-active-item" : ""}">
        <div style="display:flex;align-items:center;gap:12px">
          ${item.qrDataUrl ? `<img class="admin-qr-preview" src="${escapeHtml(sanitizeImageUrl(item.qrDataUrl))}" alt="QR">` : ""}
          <div>
            <strong>${escapeHtml(item.label)}</strong>
            ${item.active ? `<span class="badge-ok" style="margin-left:6px">Active</span>` : ""}
            <div class="field__hint" style="margin:2px 0 0">${escapeHtml(item.upiId)} · ${escapeHtml(item.payeeName)}</div>
          </div>
        </div>
        <div class="admin-list-row__actions">
          ${item.active ? "" : `<button type="button" class="btn btn--secondary btn--sm" data-upi-activate="${escapeHtml(item.id)}">Make active</button>`}
          <button type="button" class="btn btn--secondary btn--sm" data-upi-edit="${escapeHtml(item.id)}">Edit</button>
          <button type="button" class="btn btn--sm" style="border:1px solid var(--stamp);color:var(--stamp)" data-upi-del="${escapeHtml(item.id)}">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

function populateOwnerForm() {
  const f = document.getElementById("owner-form");
  if (!f) return;
  f.name.value = state.owner.name || "";
  f.city.value = state.owner.city || "";
  f.phone.value = state.owner.phone || "";
  f.tagHi.value = state.owner.tagline?.hi || "";
  f.tagEn.value = state.owner.tagline?.en || "";
}

function buildRatesFromForm(f) {
  const next = JSON.parse(JSON.stringify(state.rates));
  next.minimumOrder = Number(f.minimumOrder.value);
  next.notes = { clean: Number(f.notesClean.value), heavy: Number(f.notesHeavy.value) };
  next.test = {
    ...next.test,
    perPage: Number(f.testPerPage.value),
    min: Number(f.testMin.value),
    max4Pages: Number(f.testMax4.value)
  };
  next.mcq = {
    ...next.mcq,
    bundles: [
      { upTo: 100, price: Number(f.mcq100.value) },
      { upTo: 150, price: Number(f.mcq150.value) },
      { upTo: 200, price: Number(f.mcq200.value) }
    ],
    overflowPerQuestion: Number(f.mcqOverflow.value)
  };
  next.retainer = {
    tiers: [
      { pages: 40, price: Number(f.ret40.value) },
      { pages: 60, price: Number(f.ret60.value) },
      { pages: 80, price: Number(f.ret80.value) }
    ],
    extraPerPage: Number(f.retExtra.value)
  };
  next.urgent = {
    ...next.urgent,
    notesPerPage: Number(f.urgentNotes.value),
    bookPerPage: Number(f.urgentNotes.value),
    mcqFlat: Number(f.urgentMcq.value),
    testFlat: Number(f.urgentTest.value)
  };
  return next;
}

function updateRatesLivePreview() {
  const f = document.getElementById("rates-form");
  const out = document.getElementById("rates-live-preview");
  if (!f || !out) return;
  try {
    const r = buildRatesFromForm(f);
    const n10 = formatEstimateRange(estimate({ service: "notes", qty: 10, complexity: "clean", speed: "standard" }, r));
    const n10u = formatEstimateRange(estimate({ service: "notes", qty: 10, complexity: "heavy", speed: "urgent" }, r));
    const m100 = formatEstimateRange(estimate({ service: "mcq", qty: 100, speed: "standard" }, r));
    const t4 = formatEstimateRange(estimate({ service: "test", qty: 4, speed: "standard" }, r));
    const ret60 = formatEstimateRange(estimate({ service: "retainer", qty: 60, speed: "standard" }, r));
    out.textContent = `10p Notes (clean): ${n10} | 10p Heavy Urgent: ${n10u} | 100 MCQ: ${m100} | 4p Test: ${t4} | 60p Monthly: ${ret60}`;
  } catch {
    out.textContent = "Enter valid numbers to preview estimates.";
  }
}

function populateRatesForm() {
  const f = document.getElementById("rates-form");
  if (!f) return;
  const r = state.rates;
  f.minimumOrder.value = r.minimumOrder;
  f.notesClean.value = r.notes.clean;
  f.notesHeavy.value = r.notes.heavy;
  f.testPerPage.value = r.test.perPage;
  f.testMin.value = r.test.min ?? 150;
  f.testMax4.value = r.test.max4Pages ?? 300;
  f.mcq100.value = r.mcq.bundles[0].price;
  f.mcq150.value = r.mcq.bundles[1].price;
  f.mcq200.value = r.mcq.bundles[2].price;
  f.mcqOverflow.value = r.mcq.overflowPerQuestion;
  f.ret40.value = r.retainer.tiers[0].price;
  f.ret60.value = r.retainer.tiers[1].price;
  f.ret80.value = r.retainer.tiers[2].price;
  f.retExtra.value = r.retainer.extraPerPage;
  f.urgentNotes.value = r.urgent.notesPerPage;
  f.urgentMcq.value = r.urgent.mcqFlat;
  f.urgentTest.value = r.urgent.testFlat;
  updateRatesLivePreview();
}

function renderSamplesList() {
  const el = document.getElementById("samples-list");
  if (!el) return;
  if (!state.samples.length) {
    el.innerHTML = `<p class="field__hint">No samples configured.</p>`;
    return;
  }
  el.innerHTML = state.samples
    .map((s, idx) => {
      const thumbs = (s.pages || [])
        .map((p) => `<img src="${escapeHtml(sanitizeImageUrl(p))}" alt="" loading="lazy">`)
        .join("");
      return `
      <div class="admin-list-row">
        <div style="flex:1;min-width:220px">
          <strong>${escapeHtml(s.title.en)} / ${escapeHtml(s.title.hi)}</strong>
          <div class="field__hint" style="margin:2px 0 0">ID: <code>${escapeHtml(s.id)}</code> · ${s.pages.length} page(s) · Tags: ${escapeHtml((s.tags || []).join(", "))}</div>
          <div class="admin-sample-thumbs">${thumbs}</div>
        </div>
        <div class="admin-list-row__actions">
          <button type="button" class="btn btn--secondary btn--sm" data-sample-up="${idx}" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="btn btn--secondary btn--sm" data-sample-down="${idx}" ${idx === state.samples.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="btn btn--secondary btn--sm" data-sample-edit="${idx}">Edit</button>
          <button type="button" class="btn btn--sm" style="border:1px solid var(--stamp);color:var(--stamp)" data-sample-del="${idx}">Delete</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function populateFeaturesForm() {
  const f = document.getElementById("features-form");
  if (!f) return;
  f.statusLookup.checked = Boolean(state.features.statusLookup);
  f.formUpload.checked = Boolean(state.features.formUpload);
}

function renderEnvStatus() {
  const el = document.getElementById("admin-env-grid");
  if (!el) return;
  const keys = ["DATABASE_URL", "ADMIN_PASSWORD_HASH", "ADMIN_SESSION_SECRET", "TELEGRAM_BOT_TOKEN"];
  el.innerHTML = keys
    .map((k) => {
      const configured = Boolean(envStatus[k]);
      return `
      <div class="admin-env-pill">
        <code>${escapeHtml(k)}</code>
        <span class="${configured ? "badge-ok" : "badge-missing"}">${configured ? "configured" : "not configured"}</span>
      </div>
    `;
    })
    .join("");
}

async function renderAuditLog() {
  const tbody = document.getElementById("audit-tbody");
  if (!tbody) return;
  if (mode !== "live") {
    tbody.innerHTML = `<tr><td colspan="5">Audit log is available in Live mode (when Neon Postgres is connected).</td></tr>`;
    return;
  }
  const res = await apiFetch("/api/admin/audit");
  if (!res.ok || !Array.isArray(res.data?.rows)) {
    tbody.innerHTML = `<tr><td colspan="5">Could not load audit log.</td></tr>`;
    return;
  }
  const rows = res.data.rows.slice(0, 20);
  tbody.innerHTML = rows.length
    ? rows
        .map(
          (r) => `
      <tr>
        <td>${escapeHtml(new Date(r.at).toLocaleString())}</td>
        <td><strong>${escapeHtml(r.action)}</strong></td>
        <td>${escapeHtml(r.key || "—")}</td>
        <td><code>${escapeHtml(r.ip_prefix || "—")}</code></td>
        <td><small>${escapeHtml(r.detail ? JSON.stringify(r.detail) : "—")}</small></td>
      </tr>
    `
        )
        .join("")
    : `<tr><td colspan="5">No audit entries yet.</td></tr>`;
}

function renderAllTabs() {
  renderWaList();
  renderUpiList();
  populateOwnerForm();
  populateRatesForm();
  renderSamplesList();
  populateFeaturesForm();
  renderEnvStatus();
}

/* ==================== Sample Editor Preview ==================== */
function renderSampleEditorThumbs() {
  const f = document.getElementById("sample-editor-form");
  const wrap = document.getElementById("sample-editor-thumbs");
  if (!f || !wrap) return;
  const paths = [
    f.thumb.value.trim(),
    ...f.pages.value.split("\n").map((s) => s.trim()),
    ...f.before.value.split("\n").map((s) => s.trim())
  ].filter(Boolean);
  const unique = [...new Set(paths)];
  wrap.innerHTML = unique
    .map((p) => `<img src="${escapeHtml(sanitizeImageUrl(p))}" alt="${escapeHtml(p)}" title="${escapeHtml(p)}">`)
    .join("");
}

/* ==================== Dashboard Wiring ==================== */
function wireDashboard() {
  // Tab switching with unsaved-changes warning
  const tabBtns = document.querySelectorAll("[data-admin-tab]");
  const panels = document.querySelectorAll("[data-admin-panel]");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.adminTab;
      if (target === currentTab) return;
      if (dirtyTabs.has(currentTab)) {
        const proceed = window.confirm("You have unsaved changes on this tab. Leave anyway?");
        if (!proceed) return;
        dirtyTabs.delete(currentTab);
      }
      currentTab = target;
      tabBtns.forEach((b) => {
        const active = b.dataset.adminTab === target;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => (p.hidden = p.dataset.adminPanel !== target));
      if (target === "security") renderAuditLog();
    });
  });

  // Track dirty state on forms
  const markDirty = (tab) => () => dirtyTabs.add(tab);
  document.getElementById("owner-form")?.addEventListener("input", markDirty("contact"));
  document.getElementById("rates-form")?.addEventListener("input", () => {
    dirtyTabs.add("prices");
    updateRatesLivePreview();
  });
  document.getElementById("features-form")?.addEventListener("change", markDirty("site"));

  /* --- WhatsApp CRUD --- */
  const waForm = document.getElementById("wa-editor-form");
  const waErr = document.getElementById("wa-form-err");

  document.getElementById("wa-add-open-btn")?.addEventListener("click", () => {
    waForm.reset();
    waForm.editId.value = "";
    document.getElementById("wa-editor-title").textContent = "Add WhatsApp Number";
    waErr.hidden = true;
    waForm.hidden = false;
  });

  document.getElementById("wa-cancel-btn")?.addEventListener("click", () => {
    waForm.hidden = true;
  });

  waForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const label = waForm.label.value.trim();
    const value = waForm.value.value.trim();
    const editId = waForm.editId.value.trim();

    if (!label || !WA_REGEX.test(value)) {
      waErr.textContent = "⚠ Enter a label and a 12-digit Indian number starting with 91 (e.g. 919876543210).";
      waErr.hidden = false;
      return;
    }
    waErr.hidden = true;

    const next = JSON.parse(JSON.stringify(state.whatsappNumbers));
    if (editId) {
      const target = next.find((x) => x.id === editId);
      if (target) {
        target.label = label;
        target.value = value;
      }
    } else {
      next.push({ id: `wa-${Date.now()}`, label, value, active: next.length === 0 });
    }
    if (next.length && !next.some((x) => x.active)) next[0].active = true;

    const btn = document.getElementById("wa-save-btn");
    btn.disabled = true;
    try {
      await saveSetting("contact.whatsappNumbers", next);
      state.whatsappNumbers = next;
      waForm.hidden = true;
      renderWaList();
      showToast("WhatsApp number saved!");
    } catch (err) {
      waErr.textContent = `⚠ ${err.message}`;
      waErr.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("wa-list")?.addEventListener("click", async (e) => {
    const actBtn = e.target.closest("[data-wa-activate]");
    const editBtn = e.target.closest("[data-wa-edit]");
    const delBtn = e.target.closest("[data-wa-del]");

    if (editBtn) {
      const item = state.whatsappNumbers.find((x) => x.id === editBtn.dataset.waEdit);
      if (!item) return;
      waForm.editId.value = item.id;
      waForm.label.value = item.label;
      waForm.value.value = item.value;
      document.getElementById("wa-editor-title").textContent = "Edit WhatsApp Number";
      waErr.hidden = true;
      waForm.hidden = false;
      return;
    }

    if (actBtn) {
      const id = actBtn.dataset.waActivate;
      const next = state.whatsappNumbers.map((x) => ({ ...x, active: x.id === id }));
      actBtn.disabled = true;
      try {
        await saveSetting("contact.whatsappNumbers", next);
        state.whatsappNumbers = next;
        renderWaList();
        showToast("Active WhatsApp number updated!");
      } catch (err) {
        showToast(err.message);
      } finally {
        actBtn.disabled = false;
      }
      return;
    }

    if (delBtn) {
      const id = delBtn.dataset.waDel;
      const isLast = state.whatsappNumbers.length <= 1;
      const msg = isLast
        ? "Delete the last WhatsApp number? The site will fall back to config.js default."
        : "Delete this WhatsApp number?";
      if (!window.confirm(msg)) return;
      const next = state.whatsappNumbers.filter((x) => x.id !== id);
      if (next.length && !next.some((x) => x.active)) next[0].active = true;
      delBtn.disabled = true;
      try {
        if (next.length === 0) {
          await deleteSetting("contact.whatsappNumbers");
        } else {
          await saveSetting("contact.whatsappNumbers", next);
        }
        state.whatsappNumbers = next;
        renderWaList();
        showToast("WhatsApp number deleted.");
      } catch (err) {
        showToast(err.message);
      } finally {
        delBtn.disabled = false;
      }
    }
  });

  /* --- UPI CRUD --- */
  const upiForm = document.getElementById("upi-editor-form");
  const upiErr = document.getElementById("upi-form-err");
  const qrPreviewWrap = document.getElementById("upi-qr-preview-wrap");
  const qrPreviewImg = document.getElementById("upi-qr-preview-img");

  function setQrPreview(url) {
    pendingQrDataUrl = url || "";
    if (pendingQrDataUrl) {
      qrPreviewImg.src = pendingQrDataUrl;
      qrPreviewWrap.hidden = false;
    } else {
      qrPreviewImg.removeAttribute("src");
      qrPreviewWrap.hidden = true;
    }
  }

  document.getElementById("upi-add-open-btn")?.addEventListener("click", () => {
    upiForm.reset();
    upiForm.editId.value = "";
    setQrPreview("");
    document.getElementById("upi-editor-title").textContent = "Add UPI Account";
    upiErr.hidden = true;
    upiForm.hidden = false;
  });

  document.getElementById("upi-cancel-btn")?.addEventListener("click", () => {
    upiForm.hidden = true;
  });

  document.getElementById("upi-qr-clear-btn")?.addEventListener("click", () => {
    document.getElementById("upi-qr-file").value = "";
    setQrPreview("");
  });

  document.getElementById("upi-qr-file")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressQrFile(file);
      setQrPreview(compressed);
      upiErr.hidden = true;
    } catch (err) {
      upiErr.textContent = `⚠ ${err.message}`;
      upiErr.hidden = false;
    }
  });

  upiForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const label = upiForm.label.value.trim();
    const upiId = upiForm.upiId.value.trim();
    const payeeName = upiForm.payeeName.value.trim();
    const editId = upiForm.editId.value.trim();

    if (!label || !UPI_REGEX.test(upiId) || payeeName.length < 2 || payeeName.length > 60) {
      upiErr.textContent = "⚠ Check label, UPI ID (e.g. name@okaxis), and payee name (2–60 chars).";
      upiErr.hidden = false;
      return;
    }
    upiErr.hidden = true;

    const next = JSON.parse(JSON.stringify(state.upiAccounts));
    if (editId) {
      const target = next.find((x) => x.id === editId);
      if (target) {
        target.label = label;
        target.upiId = upiId;
        target.payeeName = payeeName;
        target.qrDataUrl = pendingQrDataUrl;
      }
    } else {
      next.push({
        id: `upi-${Date.now()}`,
        label,
        upiId,
        payeeName,
        qrDataUrl: pendingQrDataUrl,
        active: next.length === 0
      });
    }
    if (next.length && !next.some((x) => x.active)) next[0].active = true;

    const btn = document.getElementById("upi-save-btn");
    btn.disabled = true;
    try {
      await saveSetting("payment.upiAccounts", next);
      state.upiAccounts = next;
      upiForm.hidden = true;
      renderUpiList();
      showToast("UPI account saved!");
    } catch (err) {
      upiErr.textContent = `⚠ ${err.message}`;
      upiErr.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("upi-list")?.addEventListener("click", async (e) => {
    const actBtn = e.target.closest("[data-upi-activate]");
    const editBtn = e.target.closest("[data-upi-edit]");
    const delBtn = e.target.closest("[data-upi-del]");

    if (editBtn) {
      const item = state.upiAccounts.find((x) => x.id === editBtn.dataset.upiEdit);
      if (!item) return;
      upiForm.editId.value = item.id;
      upiForm.label.value = item.label;
      upiForm.upiId.value = item.upiId;
      upiForm.payeeName.value = item.payeeName;
      document.getElementById("upi-qr-file").value = "";
      setQrPreview(item.qrDataUrl || "");
      document.getElementById("upi-editor-title").textContent = "Edit UPI Account";
      upiErr.hidden = true;
      upiForm.hidden = false;
      return;
    }

    if (actBtn) {
      const id = actBtn.dataset.upiActivate;
      const next = state.upiAccounts.map((x) => ({ ...x, active: x.id === id }));
      actBtn.disabled = true;
      try {
        await saveSetting("payment.upiAccounts", next);
        state.upiAccounts = next;
        renderUpiList();
        showToast("Active UPI account updated!");
      } catch (err) {
        showToast(err.message);
      } finally {
        actBtn.disabled = false;
      }
      return;
    }

    if (delBtn) {
      const id = delBtn.dataset.upiDel;
      const isLast = state.upiAccounts.length <= 1;
      const msg = isLast
        ? "Delete the last UPI account? The site will fall back to config.js default."
        : "Delete this UPI account?";
      if (!window.confirm(msg)) return;
      const next = state.upiAccounts.filter((x) => x.id !== id);
      if (next.length && !next.some((x) => x.active)) next[0].active = true;
      delBtn.disabled = true;
      try {
        if (next.length === 0) {
          await deleteSetting("payment.upiAccounts");
        } else {
          await saveSetting("payment.upiAccounts", next);
        }
        state.upiAccounts = next;
        renderUpiList();
        showToast("UPI account deleted.");
      } catch (err) {
        showToast(err.message);
      } finally {
        delBtn.disabled = false;
      }
    }
  });

  /* --- Owner Info --- */
  document.getElementById("owner-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const next = {
      name: f.name.value.trim(),
      city: f.city.value.trim(),
      phone: f.phone.value.trim(),
      tagline: { hi: f.tagHi.value.trim(), en: f.tagEn.value.trim() }
    };
    const btn = document.getElementById("owner-save-btn");
    const errEl = document.getElementById("owner-form-err");
    btn.disabled = true;
    errEl.hidden = true;
    try {
      await saveSetting("owner", next);
      state.owner = next;
      dirtyTabs.delete("contact");
      showToast("Owner info saved!");
    } catch (err) {
      errEl.textContent = `⚠ ${err.message}`;
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  /* --- Prices --- */
  document.getElementById("rates-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const errEl = document.getElementById("rates-form-err");
    const next = buildRatesFromForm(f);
    if (next.notes.clean > next.notes.heavy) {
      errEl.textContent = "⚠ Notes clean rate cannot exceed heavy rate.";
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    const btn = document.getElementById("rates-save-btn");
    btn.disabled = true;
    try {
      await saveSetting("rates", next);
      state.rates = next;
      dirtyTabs.delete("prices");
      showToast("Prices saved!");
    } catch (err) {
      errEl.textContent = `⚠ ${err.message}`;
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  /* --- Samples CRUD & Reorder --- */
  const sampleForm = document.getElementById("sample-editor-form");
  const sampleErr = document.getElementById("sample-form-err");

  sampleForm?.addEventListener("input", () => {
    dirtyTabs.add("samples");
    renderSampleEditorThumbs();
  });

  document.getElementById("sample-add-open-btn")?.addEventListener("click", () => {
    if (state.samples.length >= 12) {
      showToast("Maximum 12 samples allowed.");
      return;
    }
    sampleForm.reset();
    sampleForm.editIndex.value = "-1";
    sampleForm.tags.value = "hi";
    document.getElementById("sample-editor-title").textContent = "Add New Sample";
    sampleErr.hidden = true;
    sampleForm.hidden = false;
    renderSampleEditorThumbs();
  });

  document.getElementById("sample-cancel-btn")?.addEventListener("click", () => {
    sampleForm.hidden = true;
    dirtyTabs.delete("samples");
  });

  sampleForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = sampleForm.id.value.trim();
    const titleHi = sampleForm.titleHi.value.trim();
    const titleEn = sampleForm.titleEn.value.trim();
    const descHi = sampleForm.descHi.value.trim();
    const descEn = sampleForm.descEn.value.trim();
    const tags = sampleForm.tags.value
      .split(",")
      .map((s) => s.trim())
      .filter((s) => ["hi", "en", "bilingual"].includes(s));
    const pages = sampleForm.pages.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const before = sampleForm.before.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const thumb = sampleForm.thumb.value.trim() || pages[0] || "";

    if (!SAMPLE_ID_REGEX.test(id)) {
      sampleErr.textContent = "⚠ ID must be lowercase letters, digits, and hyphens only.";
      sampleErr.hidden = false;
      return;
    }
    if (!titleHi || !titleEn || !pages.length || pages.length > 12 || !tags.length) {
      sampleErr.textContent = "⚠ Provide hi/en titles, valid tags, and 1–12 page paths.";
      sampleErr.hidden = false;
      return;
    }
    sampleErr.hidden = true;

    const record = {
      id,
      title: { hi: titleHi, en: titleEn },
      tags,
      pageCount: pages.length,
      thumb,
      before,
      pages,
      description: { hi: descHi, en: descEn }
    };

    const next = JSON.parse(JSON.stringify(state.samples));
    const editIdx = Number(sampleForm.editIndex.value);
    if (editIdx >= 0 && editIdx < next.length) {
      next[editIdx] = record;
    } else {
      next.push(record);
    }

    const btn = document.getElementById("sample-save-btn");
    btn.disabled = true;
    try {
      await saveSetting("samples", next);
      state.samples = next.map(normalizeSample);
      sampleForm.hidden = true;
      dirtyTabs.delete("samples");
      renderSamplesList();
      showToast("Sample saved!");
    } catch (err) {
      sampleErr.textContent = `⚠ ${err.message}`;
      sampleErr.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("samples-list")?.addEventListener("click", async (e) => {
    const upBtn = e.target.closest("[data-sample-up]");
    const downBtn = e.target.closest("[data-sample-down]");
    const editBtn = e.target.closest("[data-sample-edit]");
    const delBtn = e.target.closest("[data-sample-del]");

    if (editBtn) {
      const idx = Number(editBtn.dataset.sampleEdit);
      const s = state.samples[idx];
      if (!s) return;
      sampleForm.editIndex.value = String(idx);
      sampleForm.id.value = s.id;
      sampleForm.tags.value = (s.tags || ["hi"]).join(", ");
      sampleForm.titleHi.value = s.title.hi;
      sampleForm.titleEn.value = s.title.en;
      sampleForm.descHi.value = s.description?.hi || "";
      sampleForm.descEn.value = s.description?.en || "";
      sampleForm.thumb.value = s.thumb || "";
      sampleForm.pages.value = (s.pages || []).join("\n");
      sampleForm.before.value = (s.before || []).join("\n");
      document.getElementById("sample-editor-title").textContent = `Edit Sample: ${s.id}`;
      sampleErr.hidden = true;
      sampleForm.hidden = false;
      renderSampleEditorThumbs();
      return;
    }

    if (upBtn || downBtn) {
      const idx = Number((upBtn || downBtn).dataset[upBtn ? "sampleUp" : "sampleDown"]);
      const swap = upBtn ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= state.samples.length) return;
      const next = JSON.parse(JSON.stringify(state.samples));
      [next[idx], next[swap]] = [next[swap], next[idx]];
      try {
        await saveSetting("samples", next);
        state.samples = next.map(normalizeSample);
        renderSamplesList();
        showToast("Sample order saved!");
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    if (delBtn) {
      const idx = Number(delBtn.dataset.sampleDel);
      const isLast = state.samples.length <= 1;
      const msg = isLast
        ? "Delete the last sample? The site will fall back to config.js defaults."
        : `Delete sample "${state.samples[idx]?.id}"?`;
      if (!window.confirm(msg)) return;
      const next = state.samples.filter((_, i) => i !== idx);
      try {
        if (next.length === 0) {
          await deleteSetting("samples");
          state.samples = SAMPLES.map((s) => normalizeSample(JSON.parse(JSON.stringify(s))));
        } else {
          await saveSetting("samples", next);
          state.samples = next.map(normalizeSample);
        }
        renderSamplesList();
        showToast("Sample deleted.");
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  /* --- Site Toggles, Reset & Export --- */
  document.getElementById("features-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const next = {
      statusLookup: Boolean(f.statusLookup.checked),
      formUpload: Boolean(f.formUpload.checked)
    };
    const btn = document.getElementById("features-save-btn");
    btn.disabled = true;
    try {
      await saveSetting("features", next);
      state.features = next;
      dirtyTabs.delete("site");
      showToast("Site toggles saved!");
    } catch (err) {
      showToast(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("reset-key-btn")?.addEventListener("click", async () => {
    const key = document.getElementById("reset-key-select").value;
    if (!window.confirm(`Reset "${key}" to the config.js default?`)) return;
    try {
      await deleteSetting(key);
      await loadAllSettings();
      showToast(`Reset "${key}" to default.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("download-config-btn")?.addEventListener("click", () => {
    const activeWa = state.whatsappNumbers.find((x) => x.active) || state.whatsappNumbers[0];
    const activeUpi = state.upiAccounts.find((x) => x.active) || state.upiAccounts[0];
    const exportedBrand = {
      ...JSON.parse(JSON.stringify(BRAND_CONFIG)),
      whatsappNumber: activeWa?.value || BRAND_CONFIG.whatsappNumber,
      owner: state.owner,
      upi: {
        ...BRAND_CONFIG.upi,
        id: activeUpi?.upiId || BRAND_CONFIG.upi.id,
        payeeName: activeUpi?.payeeName || BRAND_CONFIG.upi.payeeName,
        qrImage: activeUpi?.qrDataUrl || BRAND_CONFIG.upi.qrImage
      },
      features: { ...BRAND_CONFIG.features, ...state.features }
    };
    delete exportedBrand.admin;
    const templates = state.samples.map((s) => s.id);
    const content = [
      `// Exported from Akshar Studio Owner Admin`,
      `export const BRAND_CONFIG = ${JSON.stringify(exportedBrand, null, 2)};`,
      `export const RATES = ${JSON.stringify(state.rates, null, 2)};`,
      `export const SERVICES = ${JSON.stringify(SERVICES, null, 2)};`,
      `export const SAMPLES = ${JSON.stringify(state.samples, null, 2)};`,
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

  /* --- Security & Logout --- */
  document.getElementById("audit-refresh-btn")?.addEventListener("click", renderAuditLog);

  async function doLogout() {
    if (mode === "live") {
      await apiFetch("/api/admin/logout", { method: "POST", body: "{}" }).catch(() => {});
    } else {
      safeStorage.remove(SESSION_AUTH_KEY, true);
    }
    location.reload();
  }

  document.getElementById("admin-logout-btn")?.addEventListener("click", doLogout);
  document.getElementById("security-logout-btn")?.addEventListener("click", doLogout);
}

/* ==================== Boot & Mode Detection ==================== */
async function bootAdmin() {
  const banner = document.getElementById("admin-mode-banner");
  const liveLoginCard = document.getElementById("admin-live-login");
  const setupCard = document.getElementById("admin-setup-card");
  const pinCard = document.getElementById("admin-pin-login");
  const dash = document.getElementById("admin-dashboard");
  const logoutBtn = document.getElementById("admin-logout-btn");

  async function openDashboard() {
    liveLoginCard.hidden = true;
    setupCard.hidden = true;
    pinCard.hidden = true;
    dash.hidden = false;
    logoutBtn.hidden = false;
    await loadAllSettings();
  }

  wireDashboard();

  // Live mode password login handler
  document.getElementById("admin-live-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pwd = document.getElementById("admin-live-password").value;
    const errEl = document.getElementById("admin-live-login-err");
    const btn = document.getElementById("admin-live-login-btn");
    btn.disabled = true;
    errEl.hidden = true;
    try {
      const res = await apiFetch("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password: pwd })
      });
      if (!res.ok) {
        errEl.textContent = `⚠ ${res.data?.error || "Login failed."}`;
        errEl.hidden = false;
        return;
      }
      const me = await apiFetch("/api/admin/me");
      if (me.ok && me.data?.env) envStatus = me.data.env;
      await openDashboard();
    } catch {
      errEl.textContent = "⚠ Network error. Try again.";
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  // Local mode PIN handlers (only used when mode === "local")
  document.getElementById("admin-setup-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const p1 = document.getElementById("admin-new-pin").value.trim();
    const p2 = document.getElementById("admin-confirm-pin").value.trim();
    const errEl = document.getElementById("admin-setup-err");
    if (!/^\d{6,16}$/.test(p1)) {
      errEl.textContent = "⚠ PIN must be 6 to 16 digits.";
      errEl.hidden = false;
      return;
    }
    if (p1 !== p2) {
      errEl.textContent = "⚠ PINs do not match.";
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    await saveNewPin(p1);
    safeStorage.set(SESSION_AUTH_KEY, "1", true);
    showToast("Local PIN saved.");
    await openDashboard();
  });

  let localFails = 0;
  document.getElementById("admin-pin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("admin-pin-err");
    const lockUntil = Number(safeStorage.get(LOCKOUT_KEY, true) || "0");
    if (Date.now() < lockUntil) {
      errEl.textContent = `⚠ Locked. Wait ${Math.ceil((lockUntil - Date.now()) / 1000)}s.`;
      errEl.hidden = false;
      return;
    }
    const stored = getStoredPinRecord();
    if (!stored) {
      setupCard.hidden = false;
      pinCard.hidden = true;
      return;
    }
    const entered = document.getElementById("admin-pin-input").value.trim();
    const hash = await hashPin(stored.salt, entered);
    if (hash === stored.hash) {
      localFails = 0;
      safeStorage.remove(LOCKOUT_KEY, true);
      safeStorage.set(SESSION_AUTH_KEY, "1", true);
      errEl.hidden = true;
      await openDashboard();
    } else {
      localFails += 1;
      if (localFails >= 5) {
        safeStorage.set(LOCKOUT_KEY, String(Date.now() + 30000), true);
        localFails = 0;
        errEl.textContent = "⚠ Too many wrong tries. Locked for 30s.";
      } else {
        errEl.textContent = "⚠ Incorrect PIN.";
      }
      errEl.hidden = false;
    }
  });

  // Detect live vs local mode via /api/admin/me
  try {
    const me = await apiFetch("/api/admin/me");
    if (me.status === 200 && me.data?.ok) {
      mode = "live";
      if (me.data.env) envStatus = me.data.env;
      banner.className = "admin-banner admin-banner--live";
      banner.textContent = "Live mode (Neon Postgres connected): changes publish to the public site within ~60 seconds. / लाइव मोड: बदलाव ~1 मिनट में साइट पर दिखेंगे।";
      banner.hidden = false;
      await openDashboard();
      return;
    }
    if (me.status === 401 && me.data?.mode === "live") {
      mode = "live";
      banner.className = "admin-banner admin-banner--live";
      banner.textContent = "Live mode (Neon Postgres connected). Sign in with your owner password. / लाइव मोड: मालिक के पासवर्ड से लॉगिन करें।";
      banner.hidden = false;
      liveLoginCard.hidden = false;
      return;
    }
  } catch {
    // Fall through to local mode
  }

  // Local mode (404 / 503 / no DB)
  mode = "local";
  banner.className = "admin-banner admin-banner--local";
  banner.textContent = "Local mode: changes are visible only in this browser. Connect the database to publish. / लोकल मोड: बदलाव केवल इसी ब्राउज़र में दिखेंगे। पब्लिश करने के लिए डेटाबेस जोड़ें।";
  banner.hidden = false;

  if (safeStorage.get(SESSION_AUTH_KEY, true) === "1" && getStoredPinRecord()) {
    await openDashboard();
  } else if (getStoredPinRecord()) {
    pinCard.hidden = false;
  } else {
    setupCard.hidden = false;
  }
}

document.addEventListener("DOMContentLoaded", bootAdmin);
