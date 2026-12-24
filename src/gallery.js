import { getLiveSamples, trackEvent } from "./store.js";
import { t, pickLang, getLang, onLangChange } from "./i18n.js";
import { showToast, escapeHtml, sanitizeImageUrl, toMiniThumbUrl } from "./utils.js";

function tagLabel(tag) {
  if (tag === "hi") return t("tagHi");
  if (tag === "en") return t("tagEn");
  return t("tagBilingual");
}

function pageCountLabel(n) {
  if (getLang() === "en" && n === 1) return t("samplePageCountOne");
  return t("samplePageCount", { n });
}

export function initGallery(onSelectTemplate) {
  const grid = document.getElementById("template-grid");
  const lightbox = document.getElementById("lightbox-modal");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxBody = document.getElementById("lightbox-body");
  if (!grid) return null;

  let items = getLiveSamples();
  let activeLightboxItem = null;
  let activeLightboxPage = 0;
  let lastTriggerEl = null;
  let preloadTimer = null;

  function wireImageStates(container, selector) {
    container.querySelectorAll(selector).forEach((img) => {
      const markLoaded = () => img.classList.add("is-loaded");
      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.addEventListener("load", markLoaded, { once: true });
      }

      if (selector === "img.sample-thumb-img") {
        img.addEventListener(
          "error",
          () => {
            const mediaBtn = img.closest(".template-card__media");
            if (!mediaBtn) return;
            const fallbackTitle = mediaBtn.dataset.sampleTitle || t("sampleComingSoon");
            mediaBtn.innerHTML = `
              <div class="sample-error-fallback">
                <span>${escapeHtml(fallbackTitle)}</span>
              </div>
            `;
          },
          { once: true }
        );
      }
    });
  }

  function render() {
    items = getLiveSamples();
    grid.innerHTML = items
      .map((item) => {
        const title = pickLang(item.title);
        const desc = pickLang(item.description);
        const imgSrc = sanitizeImageUrl(item.thumb || item.pages?.[0] || item.after || "");
        const count = item.pageCount || item.pages?.length || 1;
        const pageBadge = `<span class="template-card__page-badge">${escapeHtml(pageCountLabel(count))}</span>`;

        const mediaHtml = imgSrc
          ? `${pageBadge}<img class="sample-thumb-img img-smooth" src="${escapeHtml(imgSrc)}" alt="${escapeHtml(title)}" width="400" height="565" loading="lazy" decoding="async"><span class="template-card__zoom-pill">${escapeHtml(t("zoomHintChip"))}</span>`
          : `<div class="sample-error-fallback"><span>${escapeHtml(title)}</span></div>`;

        const tagsHtml = (item.tags || [])
          .map((tg) => `<span class="tag">${escapeHtml(tagLabel(tg))}</span>`)
          .join("");

        return `
          <article class="card template-card template-card--spacious">
            <button
              type="button"
              class="template-card__media"
              data-lightbox-id="${escapeHtml(item.id)}"
              data-sample-title="${escapeHtml(title)}"
              aria-label="${escapeHtml(title)}"
            >${mediaHtml}</button>
            <div class="template-card__info">
              <div class="tag-row">${tagsHtml}</div>
              <h3 class="template-card__title">${escapeHtml(title)}</h3>
              <p class="template-card__desc">${escapeHtml(desc)}</p>
              <button
                type="button"
                class="btn btn--secondary btn--sm btn--block"
                data-choose-template="${escapeHtml(item.id)}"
              >${escapeHtml(t("chooseTemplate"))}</button>
            </div>
          </article>
        `;
      })
      .join("");

    wireImageStates(grid, "img.sample-thumb-img");
  }

  function preloadNext(pages, idx) {
    clearTimeout(preloadTimer);
    const nextIdx = idx + 1;
    if (nextIdx >= pages.length) return;
    const safe = sanitizeImageUrl(pages[nextIdx]);
    if (!safe) return;
    preloadTimer = setTimeout(() => {
      const pre = new Image();
      pre.decoding = "async";
      pre.src = safe;
    }, 180);
  }

  function renderLightboxPage() {
    if (!lightbox || !activeLightboxItem) return;
    const item = activeLightboxItem;
    const title = pickLang(item.title);
    const pages = (item.pages?.length ? item.pages : [item.thumb]).map(sanitizeImageUrl).filter(Boolean);
    const total = pages.length;
    if (activeLightboxPage < 0) activeLightboxPage = 0;
    if (activeLightboxPage >= total) activeLightboxPage = Math.max(0, total - 1);

    lightboxTitle.textContent = title;

    if (!total) {
      lightboxBody.innerHTML = `
        <div class="placeholder-box" style="min-height:240px">
          <span class="stamp">${escapeHtml(title)}</span>
          <p style="margin:0">${escapeHtml(t("sampleComingSoon"))}</p>
        </div>
      `;
      return;
    }

    const currentSrc = pages[activeLightboxPage];
    const navHtml =
      total > 1
        ? `
        <div class="lb-controls">
          <button type="button" class="btn btn--secondary btn--sm" data-lb-prev ${activeLightboxPage <= 0 ? "disabled" : ""}>&lt; ${escapeHtml(t("lightboxPrev"))}</button>
          <span class="lb-counter">${activeLightboxPage + 1} / ${total}</span>
          <button type="button" class="btn btn--secondary btn--sm" data-lb-next ${activeLightboxPage >= total - 1 ? "disabled" : ""}>${escapeHtml(t("lightboxNext"))} &gt;</button>
        </div>
        <div class="lb-thumbs" role="tablist" aria-label="Pages">
          ${pages
            .map((src, idx) => {
              const miniSrc = toMiniThumbUrl(src) || src;
              return `
            <button type="button" class="lb-thumb ${idx === activeLightboxPage ? "is-active" : ""}" data-lb-page="${idx}" aria-label="Page ${idx + 1}" aria-selected="${idx === activeLightboxPage}">
              <img src="${escapeHtml(miniSrc)}" alt="" width="48" height="68" loading="lazy" decoding="async">
            </button>
          `;
            })
            .join("")}
        </div>
      `
        : "";

    lightboxBody.innerHTML = `
      <p class="field__hint lb-zoom-hint">${escapeHtml(t("lightboxZoomHint"))}</p>
      <div class="lb-stage" id="lb-swipe-stage">
        <img class="lb-main-img img-smooth" src="${escapeHtml(currentSrc)}" alt="${escapeHtml(title)} — ${activeLightboxPage + 1}" width="1000" height="1414" decoding="async" fetchpriority="high">
      </div>
      ${navHtml}
    `;

    wireImageStates(lightboxBody, "img.lb-main-img");
    preloadNext(pages, activeLightboxPage);
  }

  function stepLightbox(delta) {
    if (!activeLightboxItem) return;
    const total = activeLightboxItem.pages?.length || 1;
    const next = activeLightboxPage + delta;
    if (next >= 0 && next < total) {
      activeLightboxPage = next;
      renderLightboxPage();
    }
  }

  // Lightbox click delegation
  lightboxBody?.addEventListener("click", (e) => {
    if (e.target.closest("[data-lb-prev]")) {
      stepLightbox(-1);
    } else if (e.target.closest("[data-lb-next]")) {
      stepLightbox(1);
    } else {
      const thumbBtn = e.target.closest("[data-lb-page]");
      if (thumbBtn) {
        activeLightboxPage = Number(thumbBtn.dataset.lbPage) || 0;
        renderLightboxPage();
      }
    }
  });

  // Lightbox swipe (40px threshold, active ONLY when visualViewport.scale === 1 so pinch-zoom works)
  let swipeStartX = null;
  let swipeStartY = null;
  lightboxBody?.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (window.visualViewport && window.visualViewport.scale > 1.02) return;
    swipeStartX = e.clientX;
    swipeStartY = e.clientY;
  });

  lightboxBody?.addEventListener("pointerup", (e) => {
    if (swipeStartX === null) return;
    if (window.visualViewport && window.visualViewport.scale > 1.02) {
      swipeStartX = null;
      return;
    }
    const dx = e.clientX - swipeStartX;
    const dy = e.clientY - swipeStartY;
    swipeStartX = null;
    swipeStartY = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  });

  // Keyboard navigation + focus trap inside lightbox
  lightbox?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepLightbox(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepLightbox(1);
    } else if (e.key === "Tab") {
      const focusables = lightbox.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Return focus to triggering card button when dialog closes
  lightbox?.addEventListener("close", () => {
    clearTimeout(preloadTimer);
    activeLightboxItem = null;
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
    lastTriggerEl = null;
  });

  grid.addEventListener("click", (e) => {
    const chooseBtn = e.target.closest("[data-choose-template]");
    if (chooseBtn) {
      const id = chooseBtn.dataset.chooseTemplate;
      const item = items.find((s) => s.id === id);
      if (item && typeof onSelectTemplate === "function") {
        trackEvent("template_select", id);
        onSelectTemplate(item.id);
        showToast(t("templateSelectedToast", { title: pickLang(item.title) }));
      }
      return;
    }

    const mediaBtn = e.target.closest("[data-lightbox-id]");
    if (mediaBtn && lightbox) {
      const id = mediaBtn.dataset.lightboxId;
      const item = items.find((s) => s.id === id);
      if (!item) return;
      lastTriggerEl = mediaBtn;
      activeLightboxItem = item;
      activeLightboxPage = 0;
      renderLightboxPage();
      lightbox.showModal();
    }
  });

  onLangChange(() => {
    render();
    if (lightbox?.open && activeLightboxItem) {
      renderLightboxPage();
    }
  });

  render();

  return { refresh: render };
}
