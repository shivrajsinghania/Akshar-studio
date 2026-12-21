import { getLiveBrand, findLocalOrder } from "./store.js";
import { t, onLangChange } from "./i18n.js";
import { normalizeOrderCode, buildWhatsappUrl, safeStorage, escapeHtml, sanitizeImageUrl } from "./utils.js";
import { renderPaymentPanel } from "./payment.js";

const LAST_CODE_KEY = "akshar_last_code";
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60000;

export function initStatusLookup() {
  const form = document.getElementById("status-form");
  const codeInput = document.getElementById("status-code");
  const phone4Input = document.getElementById("status-phone4");
  const checkBtn = document.getElementById("status-check-btn");
  const resultEl = document.getElementById("status-result");
  const previewModal = document.getElementById("preview-modal");
  const previewTitle = document.getElementById("preview-modal-title");
  const previewBody = document.getElementById("preview-modal-body");

  if (!form || !resultEl) return;

  const attemptTimestamps = [];
  let lastOrderResult = null;

  const savedCode = safeStorage.get(LAST_CODE_KEY);
  if (savedCode && codeInput && !codeInput.value) {
    codeInput.value = savedCode;
  }

  codeInput?.addEventListener("input", () => {
    codeInput.value = codeInput.value.toUpperCase();
  });

  function isThrottled() {
    const now = Date.now();
    while (attemptTimestamps.length && now - attemptTimestamps[0] > WINDOW_MS) {
      attemptTimestamps.shift();
    }
    return attemptTimestamps.length >= MAX_ATTEMPTS;
  }

  function openPreviewModal(order) {
    if (!previewModal) return;
    previewTitle.textContent = t("previewModalTitle", { code: order.code });
    previewBody.innerHTML = "";

    const banner = document.createElement("div");
    banner.className = "preview-banner";
    banner.textContent = t("previewBanner");
    previewBody.appendChild(banner);

    const urls = Array.isArray(order.previewUrls) ? order.previewUrls.slice(0, 2) : [];
    if (urls.length) {
      const imgWrap = document.createElement("div");
      imgWrap.className = "preview-images";
      urls.forEach((url, idx) => {
        const safeUrl = sanitizeImageUrl(url);
        if (!safeUrl) return;
        const img = document.createElement("img");
        img.src = safeUrl;
        img.alt = `${order.code} — Page ${idx + 1}`;
        img.loading = "lazy";
        img.decoding = "async";
        imgWrap.appendChild(img);
      });
      previewBody.appendChild(imgWrap);
    }

    const paymentEl = renderPaymentPanel(order, getLiveBrand());
    previewBody.appendChild(paymentEl);

    const corrMsg = `नमस्ते, मुझे ऑर्डर ${order.code} के प्रीव्यू में कुछ सुधार करवाना है: `;
    const corrBtn = document.createElement("a");
    corrBtn.className = "btn btn--secondary btn--sm";
    corrBtn.style.marginTop = "16px";
    corrBtn.href = buildWhatsappUrl(corrMsg);
    corrBtn.target = "_blank";
    corrBtn.rel = "noopener noreferrer";
    corrBtn.textContent = t("requestCorrection");
    previewBody.appendChild(corrBtn);

    previewModal.showModal();
  }

  function renderResult(order) {
    if (!order) return;

    if (order.localOnly) {
      const waHref = buildWhatsappUrl(`नमस्ते, मेरा ऑर्डर कोड ${order.code} है। कृपया इसे दर्ज करें।`);
      resultEl.hidden = false;
      resultEl.className = "status-box status-box--error";
      resultEl.innerHTML = `
        <p style="margin:0;font-weight:600">${escapeHtml(t("statusLocalOnlyMsg"))}</p>
        <a class="btn btn--whatsapp btn--sm" style="margin-top:12px" href="${waHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("sendOnWhatsapp"))}</a>
      `;
      return;
    }

    const statusKey = `status_${order.status}`;
    const msg = t(statusKey);
    const isErr = order.status === "not_found";
    const isGood = order.status === "paid" || order.status === "delivered";
    const canPreview =
      order.status === "preview_ready" || order.status === "corrections";

    resultEl.hidden = false;
    resultEl.className = `status-box ${isErr ? "status-box--error" : ""} ${isGood ? "status-box--success" : ""}`;
    resultEl.innerHTML = `
      <p style="margin:0;font-weight:600">${escapeHtml(msg)}</p>
      ${canPreview ? `<button type="button" class="btn btn--primary btn--sm" id="reopen-preview-btn" style="margin-top:12px">${escapeHtml(t("openPreviewBtn"))}</button>` : ""}
    `;

    if (canPreview) {
      document.getElementById("reopen-preview-btn")?.addEventListener("click", () => {
        openPreviewModal(order);
      });
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = normalizeOrderCode(codeInput.value);
    const p4 = String(phone4Input.value || "").replace(/[^\d]/g, "");

    if (!code || p4.length !== 4) {
      resultEl.hidden = false;
      resultEl.className = "status-box status-box--error";
      resultEl.innerHTML = `<p style="margin:0;font-weight:600;color:var(--stamp)">${t("statusErrInput")}</p>`;
      return;
    }

    if (isThrottled()) {
      resultEl.hidden = false;
      resultEl.className = "status-box status-box--error";
      resultEl.innerHTML = `<p style="margin:0;font-weight:600;color:var(--stamp)">${t("statusThrottled")}</p>`;
      return;
    }

    attemptTimestamps.push(Date.now());

    const brand = getLiveBrand();
    const endpoint = String(brand.backend?.ordersEndpoint || "").trim();

    if (!endpoint) {
      const local = findLocalOrder(code, p4);
      lastOrderResult = local
        ? { code: local.code, localOnly: true }
        : { code, status: "not_found" };
      renderResult(lastOrderResult);
      return;
    }

    checkBtn.disabled = true;
    checkBtn.textContent = t("statusChecking");

    try {
      const url = new URL(endpoint);
      url.searchParams.set("action", "status");
      url.searchParams.set("code", code);
      url.searchParams.set("p4", p4);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), brand.backend?.timeoutMs || 10000);
      const res = await fetch(url.toString(), { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();

      if (!data.status || data.status === "not_found") {
        const local = findLocalOrder(code, p4);
        lastOrderResult = local
          ? { code: local.code, localOnly: true }
          : { code, status: "not_found" };
      } else {
        lastOrderResult = {
          code,
          status: data.status,
          amountDue: data.amountDue || 0,
          previewUrls: Array.isArray(data.previewUrls) ? data.previewUrls.slice(0, 2) : []
        };
      }
      renderResult(lastOrderResult);

      if (lastOrderResult.status === "preview_ready" || lastOrderResult.status === "corrections") {
        openPreviewModal(lastOrderResult);
      }
    } catch {
      const local = findLocalOrder(code, p4);
      if (local) {
        lastOrderResult = { code: local.code, localOnly: true };
        renderResult(lastOrderResult);
      } else {
        resultEl.hidden = false;
        resultEl.className = "status-box status-box--error";
        resultEl.innerHTML = `<p style="margin:0;font-weight:600;color:var(--stamp)">${t("statusNetworkErr")}</p>`;
      }
    } finally {
      checkBtn.disabled = false;
      checkBtn.textContent = t("statusCheckBtn");
    }
  });

  onLangChange(() => {
    if (lastOrderResult) renderResult(lastOrderResult);
  });
}
