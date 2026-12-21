import { BRAND_CONFIG, RATES, SAMPLES, TEMPLATES } from "../config.js";
import { safeStorage } from "./utils.js";

const OVERRIDES_KEY = "akshar_admin_overrides_v1";
const VISITS_KEY = "akshar_visits_log_v1";
const ORDERS_KEY = "akshar_local_orders_v1";
const SEQ_KEY = "akshar_local_order_seq";

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function readJson(key, fallback) {
  const raw = safeStorage.get(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function getOverrides() {
  return readJson(OVERRIDES_KEY, {});
}

export function saveOverrides(partial) {
  const current = getOverrides();
  const next = { ...current, ...partial };
  safeStorage.set(OVERRIDES_KEY, JSON.stringify(next));
  return next;
}

export function resetOverrides() {
  safeStorage.remove(OVERRIDES_KEY);
}

export function getLiveBrand() {
  const base = deepClone(BRAND_CONFIG);
  const ov = getOverrides().brand;
  if (!ov) return base;
  const merged = {
    ...base,
    ...ov,
    name: { ...base.name, ...(ov.name || {}) },
    owner: {
      ...(base.owner || {}),
      ...(ov.owner || {}),
      tagline: { ...(base.owner?.tagline || {}), ...(ov.owner?.tagline || {}) }
    },
    upi: { ...base.upi, ...(ov.upi || {}) },
    backend: { ...base.backend, ...(ov.backend || {}) }
  };
  delete merged.admin;
  return merged;
}

export function getLiveRates() {
  const base = deepClone(RATES);
  const ov = getOverrides().rates;
  if (!ov) return base;
  return {
    ...base,
    ...ov,
    notes: { ...base.notes, ...(ov.notes || {}) },
    book: { ...base.book, ...(ov.book || {}) },
    qbank: {
      ...base.qbank,
      ...(ov.qbank || {}),
      bundles: Array.isArray(ov.qbank?.bundles) ? ov.qbank.bundles : base.qbank.bundles
    },
    mcq: {
      ...base.mcq,
      ...(ov.mcq || {}),
      bundles: Array.isArray(ov.mcq?.bundles) ? ov.mcq.bundles : base.mcq.bundles
    },
    test: { ...base.test, ...(ov.test || {}) },
    ppt: { ...base.ppt, ...(ov.ppt || {}) },
    poster: { ...base.poster, ...(ov.poster || {}) },
    retainer: {
      ...base.retainer,
      ...(ov.retainer || {}),
      tiers: Array.isArray(ov.retainer?.tiers) ? ov.retainer.tiers : base.retainer.tiers
    },
    urgent: { ...base.urgent, ...(ov.urgent || {}) },
    limits: { ...base.limits, ...(ov.limits || {}) }
  };
}

export function getLiveSamples() {
  const ov = getOverrides().samples;
  if (Array.isArray(ov) && ov.length > 0) return deepClone(ov);
  return deepClone(SAMPLES);
}

export function getLiveTemplates() {
  const samples = getLiveSamples();
  const ids = samples.map((s) => s.id);
  return ids.length ? ids : [...TEMPLATES];
}

/** Lightweight privacy-friendly visit & event tracking (local + optional Apps Script) */
export function trackEvent(eventType, detail = "") {
  const entry = {
    ts: new Date().toISOString(),
    event: eventType,
    detail: String(detail || "").slice(0, 80),
    lang: document.documentElement.lang || "hi",
    screen: `${window.innerWidth}x${window.innerHeight}`
  };

  const log = readJson(VISITS_KEY, []);
  log.push(entry);
  const trimmed = log.length > 500 ? log.slice(-500) : log;
  safeStorage.set(VISITS_KEY, JSON.stringify(trimmed));

  const endpoint = getLiveBrand().backend?.ordersEndpoint;
  if (endpoint && eventType === "page_visit") {
    try {
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "visit", ...entry }),
        keepalive: true
      }).catch(() => {});
    } catch {
      // Ignore tracking errors
    }
  }
}

export function getVisitLog() {
  return readJson(VISITS_KEY, []);
}

export function clearVisitLog() {
  safeStorage.remove(VISITS_KEY);
}

/** Local orders mirror so admin panel & order lookup work immediately even before Apps Script deploy */
export function getLocalOrders() {
  return readJson(ORDERS_KEY, []);
}

export function saveLocalOrder(order) {
  const list = getLocalOrders();
  const seq = Number(safeStorage.get(SEQ_KEY) || "1000") + 1;
  safeStorage.set(SEQ_KEY, String(seq));
  const code = order.code || `ORD-${seq}`;
  const record = {
    ...order,
    code,
    phoneLast4: String(order.phone || "").slice(-4),
    createdAt: new Date().toISOString(),
    status: order.status || "received",
    amountDue: order.amountDue || order.estimateMin || 0,
    previewUrls: order.previewUrls || []
  };
  list.unshift(record);
  safeStorage.set(ORDERS_KEY, JSON.stringify(list.slice(0, 200)));
  return record;
}

export function updateLocalOrder(code, patch) {
  const list = getLocalOrders();
  const idx = list.findIndex((o) => o.code.toUpperCase() === code.toUpperCase());
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  safeStorage.set(ORDERS_KEY, JSON.stringify(list));
  return list[idx];
}

export function findLocalOrder(code, phoneLast4) {
  const list = getLocalOrders();
  return (
    list.find(
      (o) =>
        o.code.toUpperCase() === code.toUpperCase() &&
        String(o.phoneLast4) === String(phoneLast4)
    ) || null
  );
}
