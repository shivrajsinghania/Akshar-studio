import { BRAND_CONFIG, RATES, SAMPLES, TEMPLATES } from "../config.js";

const REMOTE_CACHE_KEY = "akshar_remote_settings_v1";
const LOCAL_OVERRIDES_KEY = "akshar_admin_overrides_v1";

const listeners = new Set();
let remoteSettings = null;

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function readStorage(key, session = false) {
  try {
    const store = session ? window.sessionStorage : window.localStorage;
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(key, value, session = false) {
  try {
    const store = session ? window.sessionStorage : window.localStorage;
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

/**
 * Normalises a sample object to the multi-page schema while staying
 * backward compatible with legacy { before: string, after: string }.
 */
function upgradeLocalSamplePath(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  // Automatically map legacy local sample .jpg URLs (e.g. from older DB records) to fast .webp
  if (/^\/assets\/samples\/[a-z0-9-]+\/(thumb|before-\d+|page-\d+)\.jpg$/i.test(s)) {
    return s.replace(/\.jpg$/i, ".webp");
  }
  return s;
}

export function normalizeSample(s) {
  if (!s || typeof s !== "object") return null;

  const pages = Array.isArray(s.pages)
    ? s.pages.map(upgradeLocalSamplePath).filter(Boolean)
    : typeof s.after === "string" && s.after.trim()
      ? [upgradeLocalSamplePath(s.after)]
      : [];

  const before = Array.isArray(s.before)
    ? s.before.map(upgradeLocalSamplePath).filter(Boolean)
    : typeof s.before === "string" && s.before.trim()
      ? [upgradeLocalSamplePath(s.before)]
      : [];

  const thumb = upgradeLocalSamplePath(s.thumb) || pages[0] || "";
  const pageCount = Number.isInteger(s.pageCount) && s.pageCount > 0 ? s.pageCount : pages.length;

  return {
    id: String(s.id || "").trim(),
    title:
      typeof s.title === "string"
        ? { hi: s.title, en: s.title }
        : { hi: String(s.title?.hi || s.title?.en || ""), en: String(s.title?.en || s.title?.hi || "") },
    tags: Array.isArray(s.tags) && s.tags.length ? s.tags : ["hi"],
    pageCount,
    thumb,
    before,
    pages,
    // Keep legacy scalar `after` alias for any older callers
    after: pages[0] || "",
    description:
      typeof s.description === "string"
        ? { hi: s.description, en: s.description }
        : {
            hi: String(s.description?.hi || s.description?.en || ""),
            en: String(s.description?.en || s.description?.hi || "")
          }
  };
}

function mergeBrand(base, patch) {
  if (!patch || typeof patch !== "object") return base;
  const merged = {
    ...base,
    ...patch,
    name: { ...base.name, ...(patch.name || {}) },
    tagline: { ...base.tagline, ...(patch.tagline || {}) },
    whatsappDefaultText: {
      ...(base.whatsappDefaultText || {}),
      ...(patch.whatsappDefaultText || {})
    },
    owner: {
      ...(base.owner || {}),
      ...(patch.owner || {}),
      tagline: { ...(base.owner?.tagline || {}), ...(patch.owner?.tagline || {}) }
    },
    upi: { ...base.upi, ...(patch.upi || {}) },
    backend: { ...base.backend, ...(patch.backend || {}) },
    features: { ...(base.features || {}), ...(patch.features || {}) }
  };
  delete merged.admin;
  return merged;
}

function mergeRates(base, patch) {
  if (!patch || typeof patch !== "object") return base;
  return {
    ...base,
    ...patch,
    notes: { ...base.notes, ...(patch.notes || {}) },
    book: { ...base.book, ...(patch.book || {}) },
    qbank: {
      ...base.qbank,
      ...(patch.qbank || {}),
      bundles: Array.isArray(patch.qbank?.bundles) ? patch.qbank.bundles : base.qbank.bundles
    },
    mcq: {
      ...base.mcq,
      ...(patch.mcq || {}),
      bundles: Array.isArray(patch.mcq?.bundles) ? patch.mcq.bundles : base.mcq.bundles
    },
    test: { ...base.test, ...(patch.test || {}) },
    ppt: { ...base.ppt, ...(patch.ppt || {}) },
    poster: { ...base.poster, ...(patch.poster || {}) },
    retainer: {
      ...base.retainer,
      ...(patch.retainer || {}),
      tiers: Array.isArray(patch.retainer?.tiers) ? patch.retainer.tiers : base.retainer.tiers
    },
    urgent: { ...base.urgent, ...(patch.urgent || {}) },
    limits: { ...base.limits, ...(patch.limits || {}) }
  };
}

function getEffectiveRemote() {
  if (remoteSettings) return remoteSettings;
  if (typeof window === "undefined") return null;
  const cached = readStorage(REMOTE_CACHE_KEY, true);
  return cached && typeof cached === "object" ? cached : null;
}

function applyRemotePatch(brand, rates, samples, remote) {
  if (!remote || typeof remote !== "object") return { brand, rates, samples };

  const brandPatch = {};
  if (typeof remote.whatsappNumber === "string" && remote.whatsappNumber.trim()) {
    brandPatch.whatsappNumber = remote.whatsappNumber.trim();
  }
  if (remote.upi && typeof remote.upi === "object") {
    brandPatch.upi = {};
    if (typeof remote.upi.id === "string") brandPatch.upi.id = remote.upi.id;
    if (typeof remote.upi.payeeName === "string") brandPatch.upi.payeeName = remote.upi.payeeName;
    if (typeof remote.upi.qrImage === "string" && remote.upi.qrImage) {
      brandPatch.upi.qrImage = remote.upi.qrImage;
    }
  }
  if (remote.owner && typeof remote.owner === "object") {
    brandPatch.owner = remote.owner;
  }
  if (remote.features && typeof remote.features === "object") {
    brandPatch.features = remote.features;
  }

  const nextBrand = mergeBrand(brand, brandPatch);
  const nextRates = remote.rates ? mergeRates(rates, remote.rates) : rates;
  const nextSamples =
    Array.isArray(remote.samples) && remote.samples.length > 0
      ? remote.samples.map(normalizeSample).filter(Boolean)
      : samples;

  return { brand: nextBrand, rates: nextRates, samples: nextSamples };
}

export function getMergedSettings() {
  let brand = deepClone(BRAND_CONFIG);
  let rates = deepClone(RATES);
  let samples = SAMPLES.map((s) => normalizeSample(deepClone(s))).filter(Boolean);

  // 1. Apply cached or freshly fetched remote DB settings (live mode)
  const remote = getEffectiveRemote();
  if (remote) {
    const applied = applyRemotePatch(brand, rates, samples, remote);
    brand = applied.brand;
    rates = applied.rates;
    samples = applied.samples;
  } else if (typeof window !== "undefined") {
    // 2. Local mode overrides from browser localStorage
    const ov = readStorage(LOCAL_OVERRIDES_KEY, false);
    if (ov && typeof ov === "object") {
      if (ov.brand) brand = mergeBrand(brand, ov.brand);
      if (ov.owner) brand = mergeBrand(brand, { owner: ov.owner });
      if (ov.features) brand = mergeBrand(brand, { features: ov.features });
      if (Array.isArray(ov["contact.whatsappNumbers"]) && ov["contact.whatsappNumbers"].length) {
        const activeWa =
          ov["contact.whatsappNumbers"].find((x) => x.active) || ov["contact.whatsappNumbers"][0];
        if (activeWa?.value) brand.whatsappNumber = activeWa.value;
      }
      if (Array.isArray(ov["payment.upiAccounts"]) && ov["payment.upiAccounts"].length) {
        const activeUpi =
          ov["payment.upiAccounts"].find((x) => x.active) || ov["payment.upiAccounts"][0];
        if (activeUpi) {
          brand.upi = {
            ...brand.upi,
            id: activeUpi.upiId || brand.upi.id,
            payeeName: activeUpi.payeeName || brand.upi.payeeName,
            qrImage: activeUpi.qrDataUrl || brand.upi.qrImage
          };
        }
      }
      if (ov.rates) rates = mergeRates(rates, ov.rates);
      if (Array.isArray(ov.samples) && ov.samples.length > 0) {
        samples = ov.samples.map(normalizeSample).filter(Boolean);
      }
    }
  }

  const templates = samples.length ? samples.map((s) => s.id) : [...TEMPLATES];
  return {
    brand,
    rates,
    samples,
    templates,
    features: brand.features || {},
    source: remote ? "remote" : "local"
  };
}

export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applySettings() {
  const settings = getMergedSettings();
  listeners.forEach((fn) => {
    try {
      fn(settings);
    } catch {
      // Never break page if one subscriber throws.
    }
  });
  return settings;
}

/**
 * Fetches /api/settings with a 2.5s AbortController timeout.
 * On any error / 404 / 503 / timeout, silently keeps config.js defaults.
 */
export async function loadRemoteSettings(timeoutMs = 2500) {
  if (typeof window === "undefined" || typeof fetch !== "function") return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch("/api/settings", {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.ok === false) return null;

    remoteSettings = data;
    writeStorage(REMOTE_CACHE_KEY, data, true);
    applySettings();
    return data;
  } catch {
    clearTimeout(timer);
    return null;
  }
}
