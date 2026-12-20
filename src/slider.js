import { getLiveSamples, trackEvent } from "./store.js";
import { t, pickLang, onLangChange } from "./i18n.js";
import { prefersReducedMotion } from "./utils.js";

export function initSlider() {
  const tabsEl = document.getElementById("sample-tabs");
  const stageEl = document.getElementById("ba-stage");
  if (!tabsEl || !stageEl) return;

  const list = getLiveSamples().slice(0, 6);
  let activeIndex = 0;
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
      >${pickLang(s.title)}</button>`
      )
      .join("");
  }

  function renderStage() {
    const sample = list[activeIndex];
    if (!sample) return;

    const hasImages = Boolean(sample.before && sample.after);
    if (!hasImages) {
      stageEl.innerHTML = `
        <div class="placeholder-box">
          <span class="stamp">${pickLang(sample.title)}</span>
          <p style="margin:0;font-weight:600">${t("sampleComingSoon")}</p>
          <p style="margin:0;font-size:0.85rem">${pickLang(sample.description)}</p>
        </div>
      `;
      return;
    }

    const title = pickLang(sample.title);
    stageEl.innerHTML = `
      <div class="ba-layer ba-layer--before">
        <img src="${sample.before}" alt="${t("baBefore")} — ${title}" loading="lazy">
      </div>
      <div class="ba-layer ba-layer--after">
        <img src="${sample.after}" alt="${t("baAfter")} — ${title}" loading="lazy">
      </div>
      <span class="stamp ba-label ba-label--before">${t("baBefore")}</span>
      <span class="stamp stamp--leaf ba-label ba-label--after">${t("baAfter")}</span>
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
        aria-label="${t("baSliderAria")}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${Math.round(split)}"
      >
    `;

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
    split = 50;
    trackEvent("sample_view", list[activeIndex]?.id || "");
    renderTabs();
    renderStage();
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

  onLangChange(() => {
    renderTabs();
    renderStage();
  });

  renderTabs();
  renderStage();
}
