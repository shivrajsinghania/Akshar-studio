import { getMergedSettings } from "./settings.js";
import { safeStorage } from "./utils.js";

const OVERRIDES_KEY = "akshar_admin_overrides_v1";
const VISITS_KEY = "akshar_visits_log_v1";
const ORDERS_KEY = "akshar_local_orders_v1";
const SEQ_KEY = "akshar_local_order_seq";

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

export function deleteOverrideKey(key) {
  const current = getOverrides();
  delete current[key];
  safeStorage.set(OVERRIDES_KEY, JSON.stringify(current));
  return current;
}

export function resetOverrides() {
  safeStorage.remove(OVERRIDES_KEY);
}

export function getLiveBrand() {
  return getMergedSettings().brand;
}

export function getLiveRates() {
  return getMergedSettings().rates;
}

export function getLiveSamples() {
  return getMergedSettings().samples;
}

export function getLiveTemplates() {
  return getMergedSettings().templates;
}

export function getLiveFeatures() {
  return getMergedSettings().features;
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

/** Local orders mirror so admin panel & order lookup work immediately */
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
