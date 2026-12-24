import { getLiveBrand } from "./store.js";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0
});

export function formatINR(amount) {
  return `₹${inrFormatter.format(Math.round(amount))}`;
}

export function normalizeIndianPhone(raw) {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  let cleaned = digits;
  if (cleaned.startsWith("91") && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith("0") && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }
  return /^[6-9]\d{9}$/.test(cleaned) ? cleaned : null;
}

export function normalizeOrderCode(raw) {
  const trimmed = String(raw || "").trim().toUpperCase();
  if (!trimmed) return "";
  if (/^\d{3,6}$/.test(trimmed)) return `ORD-${trimmed}`;
  return trimmed;
}

export function buildWhatsappUrl(message) {
  const brand = getLiveBrand();
  const raw = String(brand.whatsappNumber || "").trim();
  const num = raw.replace(/[^\d]/g, "");
  if (!raw || /x/i.test(raw) || !/^91\d{10}$/.test(num)) {
    console.error("Set BRAND_CONFIG.whatsappNumber");
    return "#";
  }
  const encoded = encodeURIComponent(message || "");
  return `https://wa.me/${num}?text=${encoded}`;
}

export const safeStorage = {
  get(key, session = false) {
    try {
      const store = session ? window.sessionStorage : window.localStorage;
      return store.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value, session = false) {
    try {
      const store = session ? window.sessionStorage : window.localStorage;
      store.setItem(key, value);
    } catch {
      // Storage blocked or quota exceeded; ignore gracefully.
    }
  },
  remove(key, session = false) {
    try {
      const store = session ? window.sessionStorage : window.localStorage;
      store.removeItem(key);
    } catch {
      // Ignore gracefully.
    }
  }
};

let toastTimer = null;

export function showToast(message) {
  const el = document.getElementById("app-toast");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      return true;
    } catch {
      return false;
    }
  }
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeImageUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(s)) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    return "";
  }
  return "";
}

export function toMiniThumbUrl(raw) {
  const s = sanitizeImageUrl(raw);
  if (!s) return "";
  if (/^\/assets\/samples\/[a-z0-9-]+\/page-\d+\.webp$/i.test(s)) {
    return s.replace(/\.webp$/i, "-mini.webp");
  }
  return s;
}

export function sanitizeCsvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function generateOrderRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      out += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `AS-${out}`;
}
