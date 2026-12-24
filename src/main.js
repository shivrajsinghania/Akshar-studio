import { FAQ, SERVICES } from "../config.js";
import { getLiveBrand, getLiveSamples, getLiveFeatures, trackEvent } from "./store.js";
import { loadRemoteSettings, onSettingsChange } from "./settings.js";
import { initLang, setLang, pickLang, t, onLangChange } from "./i18n.js";
import { buildWhatsappUrl, copyToClipboard, showToast, escapeHtml, sanitizeImageUrl } from "./utils.js";
import { initSlider } from "./slider.js";
import { initGallery } from "./gallery.js";
import { initCalculator } from "./calculator.js";
import { initOrderForm } from "./order.js";
import { initStatusLookup } from "./status.js";

function wireWhatsappLinks() {
  const brand = getLiveBrand();
  const defaultMsg = pickLang(brand.whatsappDefaultText);
  const href = buildWhatsappUrl(defaultMsg);
  const configured = href !== "#";

  document.querySelectorAll("[data-wa-link]").forEach((a) => {
    if (configured) {
      a.setAttribute("href", href);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    } else {
      // Avoid opening blank/duplicate tabs when WhatsApp number is not set
      a.setAttribute("href", "#workbench");
      a.removeAttribute("target");
      a.removeAttribute("rel");
    }
  });

  const deleteBtn = document.getElementById("privacy-delete-wa");
  if (deleteBtn) {
    const msg = `नमस्ते, कृपया मेरे ऑर्डर की मूल सामग्री हटा दें। ऑर्डर कोड: `;
    const deleteHref = buildWhatsappUrl(msg);
    if (deleteHref !== "#") {
      deleteBtn.setAttribute("href", deleteHref);
      deleteBtn.setAttribute("target", "_blank");
      deleteBtn.setAttribute("rel", "noopener noreferrer");
    } else {
      deleteBtn.setAttribute("href", "#workbench");
      deleteBtn.removeAttribute("target");
      deleteBtn.removeAttribute("rel");
    }
  }
}

function applyStatusVisibility(switchTab) {
  const showStatus = Boolean(getLiveFeatures().statusLookup);
  document.querySelectorAll("[data-status-ui]").forEach((el) => {
    el.hidden = !showStatus;
  });
  const wbTabs = document.getElementById("wb-tabs");
  if (wbTabs) {
    wbTabs.classList.toggle("wb-tabs--2", !showStatus);
    wbTabs.classList.toggle("wb-tabs--3", showStatus);
  }
  const statusPanel = document.querySelector('[data-wb-panel="status"]');
  if (!showStatus && statusPanel && !statusPanel.hidden && typeof switchTab === "function") {
    switchTab("pricing");
  }
}

function renderHeroVisual() {
  const samples = getLiveSamples();
  const first = samples[0];
  const beforeBox = document.getElementById("hero-before-sheet");
  const afterBox = document.getElementById("hero-after-sheet");
  if (!beforeBox || !afterBox || !first) return;

  // Use lightweight WebP assets for hero preview cards (fast LCP on low-RAM devices)
  const beforeSrc = sanitizeImageUrl(first.before?.[0] || "");
  const afterSrc = sanitizeImageUrl(first.thumb || first.pages?.[0] || first.after || "");

  if (beforeSrc && afterSrc) {
    const prevBefore = beforeBox.querySelector("img")?.getAttribute("src");
    const prevAfter = afterBox.querySelector("img")?.getAttribute("src");
    if (prevBefore === beforeSrc && prevAfter === afterSrc) return;

    beforeBox.innerHTML = `
      <span class="hero-sheet__badge">${escapeHtml(t("heroBeforeLabel"))}</span>
      <img class="img-smooth" src="${escapeHtml(beforeSrc)}" alt="${escapeHtml(t("heroBeforeLabel"))}" width="400" height="565" fetchpriority="high" decoding="async">
    `;
    afterBox.innerHTML = `
      <span class="hero-sheet__badge hero-sheet__badge--after">${escapeHtml(t("heroAfterLabel"))}</span>
      <img class="img-smooth" src="${escapeHtml(afterSrc)}" alt="${escapeHtml(t("heroAfterLabel"))}" width="400" height="565" fetchpriority="high" decoding="async">
    `;

    [beforeBox, afterBox].forEach((box) => {
      const img = box.querySelector("img");
      if (!img) return;
      const done = () => img.classList.add("is-loaded");
      if (img.complete && img.naturalWidth > 0) done();
      else img.addEventListener("load", done, { once: true });
    });
  }
}

function renderServices(onEstimateService, onOrderService) {
  const grid = document.getElementById("services-grid");
  const chipsContainer = document.getElementById("services-more-chips");
  if (!grid) return;

  const featured = SERVICES.filter((s) => s.featured);
  const nonFeatured = SERVICES.filter((s) => !s.featured);

  grid.innerHTML = featured
    .map(
      (srv) => `
    <article class="service-card service-card--${srv.accent || "blue"}">
      <div class="service-card__top">
        <span class="service-card__badge">${escapeHtml(pickLang(srv.badge))}</span>
      </div>
      <h3 class="service-card__title">${escapeHtml(pickLang(srv.title))}</h3>
      <p class="service-card__desc">${escapeHtml(pickLang(srv.desc))}</p>
      <div class="service-card__actions">
        <button type="button" class="btn btn--secondary btn--sm" data-srv-estimate="${srv.id}">${escapeHtml(t("serviceCardEstimate"))}</button>
        <button type="button" class="btn btn--primary btn--sm" data-srv-order="${srv.id}">${escapeHtml(t("serviceCardOrder"))}</button>
      </div>
    </article>
  `
    )
    .join("");

  if (chipsContainer) {
    const brandName = pickLang(getLiveBrand().name);
    chipsContainer.innerHTML = nonFeatured
      .map((srv) => {
        const title = pickLang(srv.title);
        const msg = `नमस्ते ${brandName}, मुझे "${title}" के लिए कस्टम रेट जानना है।`;
        const href = buildWhatsappUrl(msg);
        if (href === "#") {
          return `<a class="more-chip" href="#workbench" data-jump-tab="order">${escapeHtml(title)}</a>`;
        }
        return `<a class="more-chip" href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a>`;
      })
      .join("");
  }

  if (!grid.dataset.wired) {
    grid.dataset.wired = "1";
    grid.addEventListener("click", (e) => {
      const estBtn = e.target.closest("[data-srv-estimate]");
      if (estBtn && typeof onEstimateService === "function") {
        onEstimateService(estBtn.dataset.srvEstimate);
        return;
      }
      const ordBtn = e.target.closest("[data-srv-order]");
      if (ordBtn && typeof onOrderService === "function") {
        onOrderService(ordBtn.dataset.srvOrder);
      }
    });
  }
}

function renderOwnerTrust() {
  const section = document.getElementById("owner-trust");
  const textEl = document.getElementById("owner-trust-text");
  const tagEl = document.getElementById("owner-trust-tagline");
  if (!section || !textEl) return;

  const brand = getLiveBrand();
  const owner = brand.owner || {};
  const name = String(owner.name || "").trim();
  const city = String(owner.city || "").trim();

  if (!name || !city) {
    section.hidden = true;
    return;
  }

  const phone = String(owner.phone || brand.whatsappNumber || "").trim();
  const validPhone = phone && !/x/i.test(phone) ? phone : "";
  textEl.textContent = validPhone
    ? t("ownerTrustLine", { name, city, phone: validPhone })
    : t("ownerTrustLineNoPhone", { name, city });

  const tagline = pickLang(owner.tagline);
  if (tagEl) {
    tagEl.textContent = tagline;
    tagEl.hidden = !tagline;
  }
  section.hidden = false;
}

function renderFaq() {
  const container = document.getElementById("faq-list");
  if (!container) return;

  const seen = new Set();
  const uniqueFaq = FAQ.filter((item) => {
    const key = (item?.q?.en || item?.q?.hi || "").trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  container.innerHTML = uniqueFaq
    .map(
      (item) => `
    <details class="faq-item">
      <summary>${escapeHtml(pickLang(item.q))}</summary>
      <div class="faq-item__body">${escapeHtml(pickLang(item.a))}</div>
    </details>
  `
    )
    .join("");
}

function initWorkbenchTabs() {
  const tabBtns = document.querySelectorAll("[data-wb-tab]");
  const panels = document.querySelectorAll("[data-wb-panel]");

  function activate(tabName) {
    if (tabName === "status" && !getLiveFeatures().statusLookup) {
      tabName = "order";
    }
    tabBtns.forEach((btn) => {
      const active = btn.dataset.wbTab === tabName;
      btn.setAttribute("aria-selected", String(active));
      btn.classList.toggle("is-active", active);
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.wbPanel !== tabName;
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activate(btn.dataset.wbTab);
      trackEvent("workbench_tab", btn.dataset.wbTab);
    });
  });

  document.addEventListener("click", (e) => {
    const jumper = e.target.closest("[data-jump-tab]");
    if (jumper) {
      activate(jumper.dataset.jumpTab);
    }
  });

  activate("pricing");
  return activate;
}

function wireModals() {
  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = document.getElementById(btn.dataset.openModal);
      dialog?.showModal();
    });
  });

  document.querySelectorAll("dialog.modal").forEach((dialog) => {
    dialog.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  });
}

function wireMobileBarVisibility() {
  const bar = document.getElementById("mobile-bar");
  const workbench = document.getElementById("workbench");
  if (!bar || !workbench || !("IntersectionObserver" in window)) return;

  const io = new IntersectionObserver(
    (entries) => {
      const inView = entries.some((entry) => entry.isIntersecting);
      bar.classList.toggle("is-hidden", inView);
    },
    { threshold: 0.25 }
  );
  io.observe(workbench);
}

function wireFooterContacts() {
  const brand = getLiveBrand();
  const upiBtn = document.getElementById("footer-upi-btn");
  if (upiBtn) {
    const upiId = String(brand.upi?.id || "").trim();
    if (upiId) {
      upiBtn.textContent = `UPI: ${upiId}`;
      upiBtn.hidden = false;
      if (!upiBtn.dataset.wired) {
        upiBtn.dataset.wired = "1";
        upiBtn.addEventListener("click", async () => {
          const latestUpi = String(getLiveBrand().upi?.id || "").trim();
          if (latestUpi && (await copyToClipboard(latestUpi))) {
            showToast(t("upiCopiedToast"));
          }
        });
      }
    } else {
      upiBtn.hidden = true;
    }
  }

  const waNumEl = document.getElementById("footer-wa-number");
  if (waNumEl) {
    const rawWa = String(brand.whatsappNumber || "").trim();
    const digits = rawWa.replace(/[^\d]/g, "");
    if (rawWa && !/x/i.test(rawWa) && /^91\d{10}$/.test(digits)) {
      waNumEl.textContent = `WhatsApp: +${digits.slice(0, 2)} ${digits.slice(2, 7)} ${digits.slice(7)}`;
      waNumEl.hidden = false;
    } else {
      waNumEl.hidden = true;
    }
  }

  const emailLink = document.getElementById("footer-email-link");
  if (emailLink) {
    if (brand.email) {
      emailLink.href = `mailto:${brand.email}`;
      emailLink.textContent = brand.email;
      emailLink.hidden = false;
    } else {
      emailLink.removeAttribute("href");
      emailLink.textContent = "";
      emailLink.hidden = true;
    }
  }
}

/**
 * Private owner-only access to the Admin Panel (no public links anywhere on the site).
 * Access via: Ctrl+Shift+A on keyboard, OR 5 quick taps on the footer brand name.
 */
function wireHiddenAdminAccess() {
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
      e.preventDefault();
      window.location.href = "/admin.html";
    }
  });

  const footerBrand = document.getElementById("footer-brand-trigger");
  if (!footerBrand) return;
  let tapCount = 0;
  let tapTimer = null;
  footerBrand.addEventListener("click", () => {
    tapCount += 1;
    clearTimeout(tapTimer);
    if (tapCount >= 5) {
      tapCount = 0;
      window.location.href = "/admin.html";
      return;
    }
    tapTimer = setTimeout(() => {
      tapCount = 0;
    }, 2500);
  });
}

function initThemeToggle() {
  const btn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (btn) {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("title", isDark ? "Light theme" : "Dark theme");
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#0F1724" : "#1B2A41");
    }
  }

  let saved = "light";
  try {
    saved = localStorage.getItem("akshar-theme") || "light";
  } catch {}
  applyTheme(saved);

  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("akshar-theme", next);
      } catch {}
    });
  }
}

function boot() {
  initLang();
  initThemeToggle();
  trackEvent("page_visit", window.location.pathname || "/");

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.dataset.langBtn);
    });
  });

  const switchTab = initWorkbenchTabs();
  const orderApi = initOrderForm(switchTab);
  const calcApi = initCalculator((calcState) => orderApi?.applyFromCalculator(calcState));
  const sliderApi = initSlider();
  const galleryApi = initGallery((templateId) => orderApi?.selectTemplate(templateId));
  initStatusLookup();

  let lastSamplesSignature = JSON.stringify(getLiveSamples());

  const onEstimateService = (serviceId) => {
    calcApi?.setService(serviceId);
    switchTab("pricing");
    document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
  };
  const onOrderService = (serviceId) => {
    orderApi?.selectService(serviceId);
  };

  function renderAllDynamic() {
    applyStatusVisibility(switchTab);
    renderServices(onEstimateService, onOrderService);
    renderHeroVisual();
    renderOwnerTrust();
    renderFaq();
    wireWhatsappLinks();
    wireFooterContacts();
  }

  renderAllDynamic();
  wireModals();
  wireMobileBarVisibility();
  wireHiddenAdminAccess();

  onLangChange(() => {
    renderServices(onEstimateService, onOrderService);
    renderHeroVisual();
    renderOwnerTrust();
    renderFaq();
    wireWhatsappLinks();
  });

  onSettingsChange(() => {
    renderAllDynamic();
    calcApi?.refresh?.();
    orderApi?.refresh?.();
    // Avoid wiping & re-downloading already-loaded sample images if samples didn't change
    const nextSig = JSON.stringify(getLiveSamples());
    if (nextSig !== lastSamplesSignature) {
      lastSamplesSignature = nextSig;
      sliderApi?.refresh?.();
      galleryApi?.refresh?.();
    }
  });

  // Fetch live settings from /api/settings in parallel (2.5s timeout; falls back silently to config.js)
  loadRemoteSettings(2500);

  // Register lightweight PWA service worker
  if ("serviceWorker" in navigator) {
    const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (location.protocol === "https:" || isLocal) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      });
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
