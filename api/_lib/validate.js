/**
 * Shared settings validators (used by Vercel API endpoints, tests, and mirrored in Admin UI).
 */

export const ALLOWED_SETTING_KEYS = new Set([
  "contact.whatsappNumbers",
  "payment.upiAccounts",
  "owner",
  "rates",
  "samples",
  "features"
]);

const WA_REGEX = /^91[6-9]\d{9}$/;
const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
const QR_DATA_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const SAMPLE_ID_REGEX = /^[a-z0-9-]+$/;
const ALLOWED_TAGS = new Set(["hi", "en", "bilingual"]);
const MAX_QR_BYTES = 150 * 1024; // 150 KB

function isFiniteRange(val, min = 0, max = 100000) {
  return typeof val === "number" && Number.isFinite(val) && val >= min && val <= max;
}

function isSafeSamplePath(p) {
  if (typeof p !== "string") return false;
  const s = p.trim();
  if (!s || s.length > 300) return false;
  if (s.startsWith("/assets/")) return !s.includes("..");
  if (s.startsWith("https://")) {
    try {
      const u = new URL(s);
      return u.protocol === "https:";
    } catch {
      return false;
    }
  }
  return false;
}

export function validateWhatsappNumbers(list) {
  if (!Array.isArray(list)) return { ok: false, error: "WhatsApp numbers must be a list." };
  if (list.length > 10) return { ok: false, error: "Maximum 10 WhatsApp numbers allowed." };

  let activeCount = 0;
  const cleaned = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== "object") {
      return { ok: false, error: `Invalid item at index ${i}.` };
    }
    const id = String(item.id || `wa-${i + 1}`).trim().slice(0, 64);
    const label = String(item.label || "").trim();
    const value = String(item.value || "").trim();
    const active = Boolean(item.active);

    if (!label || label.length > 60) {
      return { ok: false, error: "Label must be 1 to 60 characters." };
    }
    if (!WA_REGEX.test(value)) {
      return {
        ok: false,
        error: `WhatsApp number "${value}" must be 12 digits starting with 91 and a valid Indian mobile prefix (6–9).`
      };
    }
    if (active) activeCount += 1;
    cleaned.push({ id, label, value, active });
  }

  if (cleaned.length > 0 && activeCount !== 1) {
    return { ok: false, error: "Exactly one WhatsApp number must be marked active." };
  }
  return { ok: true, value: cleaned };
}

export function validateQrDataUrl(qrDataUrl) {
  if (qrDataUrl === "" || qrDataUrl === null || qrDataUrl === undefined) {
    return { ok: true, value: "" };
  }
  if (typeof qrDataUrl !== "string") {
    return { ok: false, error: "QR image must be a base64 data URL." };
  }
  const s = qrDataUrl.trim();
  if (!s) return { ok: true, value: "" };
  if (/svg/i.test(s.slice(0, 40))) {
    return { ok: false, error: "SVG QR data URLs are not allowed. Use PNG, JPEG, or WebP." };
  }
  if (!QR_DATA_URL_REGEX.test(s)) {
    return { ok: false, error: "QR image must be a PNG, JPEG, or WebP base64 data URL." };
  }
  const base64Part = s.slice(s.indexOf(",") + 1);
  const approxBytes = Math.floor((base64Part.length * 3) / 4);
  if (approxBytes > MAX_QR_BYTES) {
    return { ok: false, error: "QR image exceeds 150 KB limit after compression." };
  }
  return { ok: true, value: s };
}

export function validateUpiAccounts(list) {
  if (!Array.isArray(list)) return { ok: false, error: "UPI accounts must be a list." };
  if (list.length > 10) return { ok: false, error: "Maximum 10 UPI accounts allowed." };

  let activeCount = 0;
  const cleaned = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== "object") {
      return { ok: false, error: `Invalid UPI item at index ${i}.` };
    }
    const id = String(item.id || `upi-${i + 1}`).trim().slice(0, 64);
    const label = String(item.label || "").trim();
    const upiId = String(item.upiId || "").trim();
    const payeeName = String(item.payeeName || "").trim();
    const active = Boolean(item.active);

    if (!label || label.length > 60) {
      return { ok: false, error: "UPI label must be 1 to 60 characters." };
    }
    if (!UPI_REGEX.test(upiId)) {
      return { ok: false, error: `Invalid UPI ID "${upiId}".` };
    }
    if (payeeName.length < 2 || payeeName.length > 60) {
      return { ok: false, error: "Payee name must be 2 to 60 characters." };
    }
    const qrCheck = validateQrDataUrl(item.qrDataUrl || "");
    if (!qrCheck.ok) return qrCheck;

    if (active) activeCount += 1;
    cleaned.push({ id, label, upiId, payeeName, qrDataUrl: qrCheck.value, active });
  }

  if (cleaned.length > 0 && activeCount !== 1) {
    return { ok: false, error: "Exactly one UPI account must be marked active." };
  }
  return { ok: true, value: cleaned };
}

export function validateOwner(owner) {
  if (!owner || typeof owner !== "object" || Array.isArray(owner)) {
    return { ok: false, error: "Owner must be an object." };
  }
  const name = String(owner.name || "").trim();
  const city = String(owner.city || "").trim();
  const phone = String(owner.phone || "").trim();
  const tagHi = String(owner.tagline?.hi || "").trim();
  const tagEn = String(owner.tagline?.en || "").trim();

  if (name.length > 80 || city.length > 80 || phone.length > 30) {
    return { ok: false, error: "Owner name, city, or phone is too long." };
  }
  if (tagHi.length > 200 || tagEn.length > 200) {
    return { ok: false, error: "Owner tagline must be 200 characters or fewer." };
  }
  return {
    ok: true,
    value: {
      name,
      city,
      phone,
      tagline: { hi: tagHi, en: tagEn }
    }
  };
}

export function validateRates(rates) {
  if (!rates || typeof rates !== "object" || Array.isArray(rates)) {
    return { ok: false, error: "Rates must be an object." };
  }

  if (!isFiniteRange(rates.minimumOrder)) {
    return { ok: false, error: "minimumOrder must be a number between 0 and 100000." };
  }

  if (!rates.notes || !isFiniteRange(rates.notes.clean) || !isFiniteRange(rates.notes.heavy)) {
    return { ok: false, error: "notes.clean and notes.heavy must be numbers between 0 and 100000." };
  }
  if (rates.notes.clean > rates.notes.heavy) {
    return { ok: false, error: "notes.clean cannot exceed notes.heavy." };
  }

  if (!rates.mcq || !Array.isArray(rates.mcq.bundles) || rates.mcq.bundles.length !== 3) {
    return { ok: false, error: "mcq.bundles must have 3 tiers." };
  }
  let prevUpTo = 0;
  for (const b of rates.mcq.bundles) {
    if (!isFiniteRange(b?.upTo, 1, 100000) || !isFiniteRange(b?.price)) {
      return { ok: false, error: "Invalid mcq bundle values." };
    }
    if (b.upTo <= prevUpTo) {
      return { ok: false, error: "mcq bundle upTo values must be strictly ascending." };
    }
    prevUpTo = b.upTo;
  }
  if (!isFiniteRange(rates.mcq.overflowPerQuestion)) {
    return { ok: false, error: "mcq.overflowPerQuestion must be a valid number." };
  }

  if (!rates.test || !isFiniteRange(rates.test.perPage)) {
    return { ok: false, error: "test.perPage must be a valid number." };
  }
  if (rates.test.min !== undefined && !isFiniteRange(rates.test.min)) {
    return { ok: false, error: "test.min must be a valid number." };
  }
  if (rates.test.max4Pages !== undefined && !isFiniteRange(rates.test.max4Pages)) {
    return { ok: false, error: "test.max4Pages must be a valid number." };
  }
  if (
    rates.test.min !== undefined &&
    rates.test.max4Pages !== undefined &&
    rates.test.min > rates.test.max4Pages
  ) {
    return { ok: false, error: "test.min cannot exceed test.max4Pages." };
  }

  if (!rates.retainer || !Array.isArray(rates.retainer.tiers) || rates.retainer.tiers.length < 1) {
    return { ok: false, error: "retainer.tiers must be a non-empty array." };
  }
  let prevPages = 0;
  for (const t of rates.retainer.tiers) {
    if (!isFiniteRange(t?.pages, 1, 100000) || !isFiniteRange(t?.price)) {
      return { ok: false, error: "Invalid retainer tier values." };
    }
    if (t.pages <= prevPages) {
      return { ok: false, error: "retainer tier pages must be strictly ascending." };
    }
    prevPages = t.pages;
  }
  if (!isFiniteRange(rates.retainer.extraPerPage)) {
    return { ok: false, error: "retainer.extraPerPage must be a valid number." };
  }

  if (
    !rates.urgent ||
    !isFiniteRange(rates.urgent.notesPerPage) ||
    !isFiniteRange(rates.urgent.mcqFlat) ||
    !isFiniteRange(rates.urgent.testFlat)
  ) {
    return { ok: false, error: "urgent fees must be valid numbers between 0 and 100000." };
  }

  return { ok: true, value: rates };
}

export function validateSamples(list) {
  if (!Array.isArray(list)) return { ok: false, error: "Samples must be a list." };
  if (list.length > 12) return { ok: false, error: "Maximum 12 samples allowed." };

  const seenIds = new Set();
  const cleaned = [];
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (!s || typeof s !== "object") {
      return { ok: false, error: `Invalid sample at index ${i}.` };
    }
    const id = String(s.id || "").trim();
    if (!SAMPLE_ID_REGEX.test(id) || id.length > 64) {
      return { ok: false, error: `Sample id "${id}" must be lowercase a-z, 0-9, and hyphens only.` };
    }
    if (seenIds.has(id)) {
      return { ok: false, error: `Duplicate sample id "${id}".` };
    }
    seenIds.add(id);

    const titleHi = String(s.title?.hi || "").trim();
    const titleEn = String(s.title?.en || "").trim();
    const descHi = String(s.description?.hi || "").trim();
    const descEn = String(s.description?.en || "").trim();

    if (!titleHi || !titleEn || titleHi.length > 300 || titleEn.length > 300) {
      return { ok: false, error: `Sample "${id}" must have hi and en titles (1–300 chars).` };
    }
    if (descHi.length > 300 || descEn.length > 300) {
      return { ok: false, error: `Sample "${id}" descriptions must be 300 chars or fewer.` };
    }

    const tags = Array.isArray(s.tags) ? s.tags.filter((tg) => ALLOWED_TAGS.has(tg)) : ["hi"];
    if (!tags.length) {
      return { ok: false, error: `Sample "${id}" must have at least one valid tag (hi, en, bilingual).` };
    }

    const pages = Array.isArray(s.pages) ? s.pages.map((p) => String(p || "").trim()).filter(Boolean) : [];
    if (pages.length < 1 || pages.length > 12) {
      return { ok: false, error: `Sample "${id}" must have 1 to 12 pages.` };
    }
    for (const p of pages) {
      if (!isSafeSamplePath(p)) {
        return { ok: false, error: `Sample "${id}" has invalid page path "${p}". Must start with /assets/ or https://.` };
      }
    }

    const before = Array.isArray(s.before)
      ? s.before.map((p) => String(p || "").trim()).filter(Boolean)
      : [];
    if (before.length > 12) {
      return { ok: false, error: `Sample "${id}" can have at most 12 before images.` };
    }
    for (const b of before) {
      if (!isSafeSamplePath(b)) {
        return { ok: false, error: `Sample "${id}" has invalid before path "${b}".` };
      }
    }

    const thumb = String(s.thumb || pages[0]).trim();
    if (!isSafeSamplePath(thumb)) {
      return { ok: false, error: `Sample "${id}" has invalid thumb path "${thumb}".` };
    }

    cleaned.push({
      id,
      title: { hi: titleHi, en: titleEn },
      tags,
      pageCount: pages.length,
      thumb,
      before,
      pages,
      description: { hi: descHi, en: descEn }
    });
  }

  return { ok: true, value: cleaned };
}

export function validateFeatures(features) {
  if (!features || typeof features !== "object" || Array.isArray(features)) {
    return { ok: false, error: "Features must be an object." };
  }
  const value = {
    statusLookup: Boolean(features.statusLookup),
    formUpload: Boolean(features.formUpload)
  };
  if (features.socialProof !== undefined) value.socialProof = Boolean(features.socialProof);
  if (features.codeSuffix !== undefined) value.codeSuffix = Boolean(features.codeSuffix);
  return { ok: true, value };
}

export function validateSetting(key, value) {
  if (!ALLOWED_SETTING_KEYS.has(key)) {
    return { ok: false, error: `Unknown setting key "${key}".` };
  }
  switch (key) {
    case "contact.whatsappNumbers":
      return validateWhatsappNumbers(value);
    case "payment.upiAccounts":
      return validateUpiAccounts(value);
    case "owner":
      return validateOwner(value);
    case "rates":
      return validateRates(value);
    case "samples":
      return validateSamples(value);
    case "features":
      return validateFeatures(value);
    default:
      return { ok: false, error: "Unsupported setting key." };
  }
}
