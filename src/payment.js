import { getLiveBrand } from "./store.js";
import { t } from "./i18n.js";
import { formatINR, copyToClipboard, showToast } from "./utils.js";

export function buildUpiLink(amount, orderCode, config = getLiveBrand()) {
  const params = new URLSearchParams({
    pa: config.upi.id,
    pn: config.upi.payeeName,
    am: String(Math.round(Number(amount) || 0)),
    cu: "INR",
    tn: orderCode
  });
  return `upi://pay?${params.toString()}`;
}

export function renderRazorpayButton(_order) {
  throw new Error("Not implemented");
}

export function renderPaymentPanel(order, config = getLiveBrand()) {
  const mode = config.payments?.mode || "upi_manual";

  if (mode === "razorpay") {
    try {
      return renderRazorpayButton(order);
    } catch {
      // Fallback safely to UPI manual when Razorpay is not yet implemented.
    }
  }

  const wrap = document.createElement("div");
  wrap.className = "payment-panel";

  const amountVal = Number(order.amountDue) || 0;
  const upiHref = buildUpiLink(amountVal, order.code, config);

  wrap.innerHTML = `
    <div>
      <span class="field__hint">${t("previewAmountLabel")}</span>
      <div class="calc-result__total" style="margin-bottom:0">${formatINR(amountVal)}</div>
    </div>
    <img class="payment-panel__qr" src="${config.upi.qrImage}" alt="UPI QR" loading="lazy">
    <div style="display:flex;flex-wrap:wrap;gap:8px;width:100%">
      <a class="btn btn--primary btn--sm" href="${upiHref}">${t("payWithUpi")}</a>
      <button type="button" class="btn btn--secondary btn--sm" data-copy-upi>${t("copyUpiId")}: ${config.upi.id}</button>
    </div>
    <p class="field__hint" style="margin:0">${t("payAfterNote")}</p>
  `;

  const copyBtn = wrap.querySelector("[data-copy-upi]");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ok = await copyToClipboard(config.upi.id);
      if (ok) showToast(t("upiCopiedToast"));
    });
  }

  return wrap;
}
