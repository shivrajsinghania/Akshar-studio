import { getLiveSamples, trackEvent } from "./store.js";
import { t, pickLang, onLangChange } from "./i18n.js";
import { prefersReducedMotion, escapeHtml, sanitizeImageUrl } from "./utils.js";

export function initSlider() {
  const tabsEl = document.getElementById("sample-tabs");
  const stageEl = document.getElementById("ba-stage");
  const pagerEl = document.getElementById("ba-pager");
  if (!tabsEl || !stageEl) return null;

  let list = getLiveSamples().slice(0, 12);
  let activeIndex = 0;
  let pageIndex = 0;
  let split = 50;
  let hasNudged = false;

  function setSplit(val) {
    split = Math.max(0, Math.min(100, Number(val) || 50));
    stageEl.style.setProperty("--split", `${split}%`);
    const range = stageEl.querySelector(".ba-range");
    if (range) {
      range.value = String(Math.round(split));
      range.setAttribute("aria-valuenow", String(Math.round(split)));
    }
  }

  function wireStageImages() {
    stageEl.querySelectorAll("img.img-smooth").forEach((img) => {
      const markLoaded = () => img.classList.add("is-loaded");
      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.addEventListener("load", markLoaded, { once: true });
      }
    });
  }

  function renderTabs() {
    tabsEl.innerHTML = list
      .map(
        (s, idx) => `
      <button
        type="button"
        role="tab"
        class="chip"
        aria-selected="${idx === activeIndex}"
        data-sample-idx="${idx}"
      >${escapeHtml(pickLang(s.title))}</button>`
      )
      .join("");
  }

  function renderPager(sample) {
    if (!pagerEl) return;
    const total = sample?.pages?.length || 0;
    if (total <= 1) {
      pagerEl.hidden = true;
      pagerEl.innerHTML = "";
      return;
    }
    pagerEl.hidden = false;
    pagerEl.innerHTML = `
      <button type="button" class="btn btn--secondary btn--sm ba-pager__btn" data-ba-prev ${pageIndex <= 0 ? "disabled" : ""} aria-label="${escapeHtml(t("baPrevPage"))}">&lt;</button>
      <span class="ba-pager__counter">${escapeHtml(t("baPageCounter", { current: pageIndex + 1, total }))}</span>
      <button type="button" class="btn btn--secondary btn--sm ba-pager__btn" data-ba-next ${pageIndex >= total - 1 ? "disabled" : ""} aria-label="${escapeHtml(t("baNextPage"))}">&gt;</button>
    `;
  }

  function renderStage() {
    const sample = list[activeIndex];
    if (!sample) return;

    const pages = Array.isArray(sample.pages) ? sample.pages : [];
    const befores = Array.isArray(sample.before) ? sample.before : [];
    if (pageIndex >= pages.length) pageIndex = 0;

    const afterSrc = sanitizeImageUrl(pages[pageIndex] || "");
    const beforeSrc = sanitizeImageUrl(befores[pageIndex] || "");
    const title = pickLang(sample.title);

    renderPager(sample);

    if (!afterSrc) {
      stageEl.innerHTML = `
        <div class="placeholder-box">
          <span class="stamp">${escapeHtml(title)}</span>
          <p style="margin:0;font-weight:600">${escapeHtml(t("sampleComingSoon"))}</p>
          <p style="margin:0;font-size:0.85rem">${escapeHtml(pickLang(sample.description))}</p>
        </div>
      `;
      return;
    }

    // If before[i] is missing for this page, show single finished-page view
    if (!beforeSrc) {
      stageEl.innerHTML = `
        <div class="ba-layer ba-layer--single">
          <img class="img-smooth" src="${escapeHtml(afterSrc)}" alt="${escapeHtml(t("baFinishedOnly"))} — ${escapeHtml(title)}" width="1000" height="1414" loading="lazy" decoding="async">
        </div>
        <span class="stamp stamp--leaf ba-label ba-label--after">${escapeHtml(t("baFinishedOnly"))}</span>
      `;
      wireStageImages();
      return;
    }

    stageEl.innerHTML = `
      <div class="ba-layer ba-layer--before">
        <img class="img-smooth" src="${escapeHtml(beforeSrc)}" alt="${escapeHtml(t("baBefore"))} — ${escapeHtml(title)}" width="1000" height="1414" loading="lazy" decoding="async">
      </div>
      <div class="ba-layer ba-layer--after">
        <img class="img-smooth" src="${escapeHtml(afterSrc)}" alt="${escapeHtml(t("baAfter"))} — ${escapeHtml(title)}" width="1000" height="1414" loading="lazy" decoding="async">
      </div>
      <span class="stamp ba-label ba-label--before">${escapeHtml(t("baBefore"))}</span>
      <span class="stamp stamp--leaf ba-label ba-label--after">${escapeHtml(t("baAfter"))}</span>
      <div class="ba-divider" aria-hidden="true"></div>
      <div class="ba-handle" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2">
          <path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>
        </svg>
      </div>
      <input
        type="range"
        class="ba-range"
        min="0"
        max="100"
        value="${Math.round(split)}"
        role="slider"
        aria-label="${escapeHtml(t("baSliderAria"))}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${Math.round(split)}"
      >
    `;

    wireStageImages();

    const range = stageEl.querySelector(".ba-range");
    if (range) {
      range.addEventListener("input", () => setSplit(range.value));
    }

    setSplit(split);
  }

  function updateFromClientX(clientX) {
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(pct);
  }

  let dragging = false;
  stageEl.addEventListener("pointerdown", (e) => {
    if (!stageEl.querySelector(".ba-range")) return;
    dragging = true;
    updateFromClientX(e.clientX);
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  window.addEventListener("pointerup", () => {
    dragging = false;
  });

  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sample-idx]");
    if (!btn) return;
    activeIndex = Number(btn.dataset.sampleIdx);
    pageIndex = 0;
    split = 50;
    trackEvent("sample_view", list[activeIndex]?.id || "");
    renderTabs();
    renderStage();
    btn.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest", inline: "center" });
  });

  pagerEl?.addEventListener("click", (e) => {
    const sample = list[activeIndex];
    const total = sample?.pages?.length || 0;
    if (e.target.closest("[data-ba-prev]") && pageIndex > 0) {
      pageIndex -= 1;
      split = 50;
      renderStage();
    } else if (e.target.closest("[data-ba-next]") && pageIndex < total - 1) {
      pageIndex += 1;
      split = 50;
      renderStage();
    }
  });

  if ("IntersectionObserver" in window && !prefersReducedMotion()) {
    const io = new IntersectionObserver(
      (entries) => {
        if (hasNudged) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          hasNudged = true;
          io.disconnect();
          if (!stageEl.querySelector(".ba-range")) return;
          const keyframes = [
            { t: 0, v: 50 },
            { t: 350, v: 35 },
            { t: 800, v: 65 },
            { t: 1200, v: 50 }
          ];
          const start = performance.now();
          function step(now) {
            const elapsed = now - start;
            if (elapsed >= 1200 || dragging) {
              if (!dragging) setSplit(50);
              return;
            }
            for (let i = 0; i < keyframes.length - 1; i++) {
              const a = keyframes[i];
              const b = keyframes[i + 1];
              if (elapsed >= a.t && elapsed <= b.t) {
                const p = (elapsed - a.t) / (b.t - a.t);
                setSplit(a.v + (b.v - a.v) * p);
                break;
              }
            }
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.35 }
    );
    io.observe(stageEl);
  }

  function refresh() {
    list = getLiveSamples().slice(0, 12);
    if (activeIndex >= list.length) activeIndex = 0;
    pageIndex = 0;
    renderTabs();
    renderStage();
  }

  onLangChange(() => {
    renderTabs();
    renderStage();
  });

  renderTabs();
  renderStage();

  return { refresh };
}
