import { FAQ, SERVICES } from "../config.js";
import { getLiveBrand, getLiveSamples, trackEvent } from "./store.js";
import { initLang, setLang, pickLang, t, onLangChange } from "./i18n.js";
import { buildWhatsappUrl, copyToClipboard, showToast } from "./utils.js";
import { initSlider } from "./slider.js";
import { initGallery } from "./gallery.js";
import { initCalculator } from "./calculator.js";
import { initOrderForm } from "./order.js";
import { initStatusLookup } from "./status.js";

function wireWhatsappLinks() {
  const brand = getLiveBrand();
  const defaultMsg = pickLang(brand.whatsappDefaultText);
  const href = buildWhatsappUrl(defaultMsg);
  document.querySelectorAll("[data-wa-link]").forEach((a) => {
    a.setAttribute("href", href);
  });

  const deleteBtn = document.getElementById("privacy-delete-wa");
  if (deleteBtn) {
    const msg = `नमस्ते, कृपया मेरे ऑर्डर की मूल सामग्री हटा दें। ऑर्डर कोड: `;
    deleteBtn.setAttribute("href", buildWhatsappUrl(msg));
  }
}

function renderHeroVisual() {
  const samples = getLiveSamples();
  const first = samples[0];
  const beforeBox = document.getElementById("hero-before-sheet");
  const afterBox = document.getElementById("hero-after-sheet");
  if (!beforeBox || !afterBox || !first) return;

  if (first.before && first.after) {
    beforeBox.innerHTML = `
      <span class="hero-sheet__badge">${t("heroBeforeLabel")}</span>
      <img src="${first.before}" alt="${t("heroBeforeLabel")}" style="width:100%;height:100%;object-fit:cover">
    `;
    afterBox.innerHTML = `
      <span class="hero-sheet__badge hero-sheet__badge--after">${t("heroAfterLabel")}</span>
      <img src="${first.after}" alt="${t("heroAfterLabel")}" style="width:100%;height:100%;object-fit:cover">
    `;
  }
}

function renderServices(onEstimateService, onOrderService) {
  const grid = document.getElementById("services-grid");
  if (!grid) return;

  grid.innerHTML = SERVICES.map(
    (srv) => `
    <article class="service-card service-card--${srv.accent || "blue"}">
      <div class="service-card__top">
        <span class="service-card__badge">${pickLang(srv.badge)}</span>
      </div>
      <h3 class="service-card__title">${pickLang(srv.title)}</h3>
      <p class="service-card__desc">${pickLang(srv.desc)}</p>
      <div class="service-card__actions">
        <button type="button" class="btn btn--secondary btn--sm" data-srv-estimate="${srv.id}">${t("serviceCardEstimate")}</button>
        <button type="button" class="btn btn--primary btn--sm" data-srv-order="${srv.id}">${t("serviceCardOrder")}</button>
      </div>
    </article>
  `
  ).join("");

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

function renderFaq() {
  const container = document.getElementById("faq-list");
  if (!container) return;

  // Deduplicate by question text so duplicate FAQ rows can never appear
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
      <summary>${pickLang(item.q)}</summary>
      <div class="faq-item__body">${pickLang(item.a)}</div>
    </details>
  `
    )
    .join("");
}

function initWorkbenchTabs() {
  const tabBtns = document.querySelectorAll("[data-wb-tab]");
  const panels = document.querySelectorAll("[data-wb-panel]");

  function activate(tabName) {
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

  document.querySelectorAll("[data-jump-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      activate(el.dataset.jumpTab);
    });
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

function wireFooterUpi() {
  const brand = getLiveBrand();
  const upiBtn = document.getElementById("footer-upi-btn");
  if (upiBtn) {
    upiBtn.textContent = `UPI: ${brand.upi.id}`;
    upiBtn.addEventListener("click", async () => {
      if (await copyToClipboard(brand.upi.id)) {
        showToast(t("upiCopiedToast"));
      }
    });
  }

  const emailLink = document.getElementById("footer-email-link");
  if (emailLink) {
    if (brand.email) {
      emailLink.href = `mailto:${brand.email}`;
      emailLink.textContent = brand.email;
      emailLink.hidden = false;
    } else {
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

function boot() {
  initLang();
  trackEvent("page_visit", window.location.pathname || "/");

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.dataset.langBtn);
    });
  });

  const switchTab = initWorkbenchTabs();
  const orderApi = initOrderForm(switchTab);
  const calcApi = initCalculator((calcState) => orderApi?.applyFromCalculator(calcState));
  initSlider();
  initGallery((templateId) => orderApi?.selectTemplate(templateId));
  initStatusLookup();

  const onEstimateService = (serviceId) => {
    calcApi?.setService(serviceId);
    switchTab("pricing");
    document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
  };
  const onOrderService = (serviceId) => {
    orderApi?.selectService(serviceId);
  };

  renderServices(onEstimateService, onOrderService);
  renderHeroVisual();
  renderFaq();
  wireWhatsappLinks();
  wireModals();
  wireMobileBarVisibility();
  wireFooterUpi();
  wireHiddenAdminAccess();

  onLangChange(() => {
    renderServices(onEstimateService, onOrderService);
    renderHeroVisual();
    renderFaq();
    wireWhatsappLinks();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
