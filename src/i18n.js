import { STRINGS } from "../config.js";
import { getLiveBrand } from "./store.js";
import { safeStorage } from "./utils.js";

const STORAGE_KEY = "akshar_lang";
const listeners = new Set();

let currentLang = "hi";

export function initLang() {
  const saved = safeStorage.get(STORAGE_KEY);
  currentLang = saved === "en" ? "en" : "hi";
  applyLangToDom();
  return currentLang;
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const next = lang === "en" ? "en" : "hi";
  if (next === currentLang) return;
  currentLang = next;
  safeStorage.set(STORAGE_KEY, next);
  applyLangToDom();
  listeners.forEach((fn) => fn(currentLang));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key, vars = null) {
  const dict = STRINGS[currentLang] || STRINGS.hi;
  let str = dict[key] ?? STRINGS.hi[key] ?? key;
  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replaceAll(`{${k}}`, String(v));
    });
  }
  return str;
}

export function pickLang(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj[currentLang] ?? obj.hi ?? obj.en ?? "";
}

export function applyLangToDom() {
  const brand = getLiveBrand();
  document.documentElement.lang = currentLang;
  document.title = `${pickLang(brand.name)} — ${pickLang(brand.tagline)}`;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", t("metaDesc"));

  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = pickLang(brand.name);
  });

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    const active = btn.dataset.langBtn === currentLang;
    btn.setAttribute("aria-pressed", String(active));
  });
}
