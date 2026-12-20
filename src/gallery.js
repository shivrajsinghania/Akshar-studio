import { getLiveSamples, trackEvent } from "./store.js";
import { t, pickLang, onLangChange } from "./i18n.js";
import { showToast } from "./utils.js";

function tagLabel(tag) {
  if (tag === "hi") return t("tagHi");
  if (tag === "en") return t("tagEn");
  return t("tagBilingual");
}

export function initGallery(onSelectTemplate) {
  const grid = document.getElementById("template-grid");
  const lightbox = document.getElementById("lightbox-modal");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxBody = document.getElementById("lightbox-body");
  if (!grid) return;

  const items = getLiveSamples();

  function render() {
    grid.innerHTML = items
      .map((item) => {
        const title = pickLang(item.title);
        const desc = pickLang(item.description);
        const imgSrc = item.thumb || item.after || "";
        const mediaHtml = imgSrc
          ? `<img src="${imgSrc}" alt="${title}" loading="lazy"><span class="template-card__zoom-pill">${t("zoomHintChip")}</span>`
          : `<div class="placeholder-box" style="padding:12px">
               <span class="stamp" style="font-size:0.75rem">${t("sampleComingSoon")}</span>
             </div>`;
        const tagsHtml = (item.tags || [])
          .map((tg) => `<span class="tag">${tagLabel(tg)}</span>`)
          .join("");

        return `
          <article class="card template-card template-card--spacious">
            <button
              type="button"
              class="template-card__media"
              data-lightbox-id="${item.id}"
              aria-label="${title}"
            >${mediaHtml}</button>
            <div class="template-card__info">
              <div class="tag-row">${tagsHtml}</div>
              <h3 class="template-card__title">${title}</h3>
              <p class="template-card__desc">${desc}</p>
              <button
                type="button"
                class="btn btn--secondary btn--sm btn--block"
                data-choose-template="${item.id}"
              >${t("chooseTemplate")}</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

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
      const title = pickLang(item.title);
      const imgSrc = item.after || item.thumb || "";
      lightboxTitle.textContent = title;
      if (imgSrc) {
        lightboxBody.innerHTML = `
          <p class="field__hint" style="margin-top:0;margin-bottom:12px">${t("lightboxZoomHint")}</p>
          <img src="${imgSrc}" alt="${title}" style="width:100%;height:auto;border:1px solid var(--rule);border-radius:4px">
        `;
      } else {
        lightboxBody.innerHTML = `
          <div class="placeholder-box" style="min-height:240px">
            <span class="stamp">${title}</span>
            <p style="margin:0">${t("sampleComingSoon")}</p>
          </div>
        `;
      }
      lightbox.showModal();
    }
  });

  onLangChange(render);
  render();
}
