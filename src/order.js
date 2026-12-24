import {
  getLiveBrand,
  getLiveRates,
  getLiveSamples,
  saveLocalOrder,
  trackEvent
} from "./store.js";
import { t, pickLang, getLang, onLangChange } from "./i18n.js";
import {
  estimate,
  formatEstimateRange,
  getDefaultQty,
  getUrgentLabelText,
  SERVICE_LABEL_KEYS
} from "./calculator.js";
import {
  buildWhatsappUrl,
  safeStorage,
  copyToClipboard,
  showToast,
  escapeHtml,
  generateOrderRef
} from "./utils.js";

const DRAFT_KEY = "akshar_order_draft_v2";

const QUICK_QTY_MAP = {
  notes: [5, 10, 20, 50],
  mcq: [100, 150, 200],
  test: [2, 4, 6, 10],
  retainer: [40, 60, 80]
};

const UNSURE_RANGE_MAP = {
  notes: [5, 20],
  mcq: [100, 200],
  test: [2, 6],
  retainer: [40, 80]
};

export function initOrderForm(onSwitchWorkbenchTab) {
  const form = document.getElementById("order-form");
  if (!form) return null;

  const qtyField = document.getElementById("ord-qty-field");
  const qtyInput = document.getElementById("ord-qty");
  const qtyDecBtn = document.getElementById("ord-qty-dec");
  const qtyIncBtn = document.getElementById("ord-qty-inc");
  const qtyChipsEl = document.getElementById("ord-qty-chips");
  const qtyUnsureBtn = document.getElementById("ord-qty-unsure");
  const qtyUnitHint = document.getElementById("ord-qty-unit-hint");
  const urgentCheckbox = document.getElementById("ord-urgent");
  const urgentFeeEl = document.getElementById("ord-urgent-fee");
  const summaryEst = document.getElementById("ord-summary-estimate");
  const summaryMeta = document.getElementById("ord-summary-meta");
  const successCard = document.getElementById("order-success-card");

  let qtyUnsure = false;
  let selectedTemplateTitle = "";

  function getUnitText(service) {
    if (service === "mcq" || service === "qbank") return t("qtyUnitQuestions");
    return t("qtyUnitPages");
  }

  function getStepSize(service) {
    if (service === "mcq") return 25;
    if (service === "retainer") return 10;
    return 1;
  }

  function getFormState() {
    const fd = new FormData(form);
    const classes = form.querySelectorAll('input[name="classes"]:checked');
    return {
      coaching: String(fd.get("coaching") || "").trim(),
      service: String(fd.get("service") || "notes"),
      qty: String(fd.get("qty") || "").trim(),
      qtyUnsure,
      director: String(fd.get("director") || "").trim(),
      board: String(fd.get("board") || "Bihar Board"),
      medium: String(fd.get("medium") || "hi"),
      classes: Array.from(classes).map((el) => el.value),
      urgent: Boolean(urgentCheckbox?.checked),
      notes: String(fd.get("notes") || "").trim(),
      website: String(fd.get("website") || "").trim()
    };
  }

  function renderQuickQtyChips(service, currentQty) {
    if (!qtyChipsEl) return;
    const preset = QUICK_QTY_MAP[service] || QUICK_QTY_MAP.notes;
    qtyChipsEl.innerHTML = preset
      .map((val) => {
        const active = !qtyUnsure && Number(currentQty) === val;
        return `<button type="button" class="chip qty-quick-chip" data-quick-qty="${val}" aria-pressed="${active}">${val}</button>`;
      })
      .join("");

    if (qtyUnsureBtn) {
      qtyUnsureBtn.setAttribute("aria-pressed", String(qtyUnsure));
      qtyUnsureBtn.classList.toggle("is-active", qtyUnsure);
    }
    if (qtyInput) {
      qtyInput.disabled = qtyUnsure;
      qtyInput.style.opacity = qtyUnsure ? "0.5" : "1";
    }
    if (qtyDecBtn) qtyDecBtn.disabled = qtyUnsure;
    if (qtyIncBtn) qtyIncBtn.disabled = qtyUnsure;
  }

  function computeEstimate(st, liveRates) {
    if (st.service === "custom") {
      return { custom: true, valid: true, min: 0, max: 0 };
    }
    const speed = st.urgent ? "urgent" : "standard";
    if (st.qtyUnsure) {
      const [loQty, hiQty] = UNSURE_RANGE_MAP[st.service] || [5, 20];
      const loRes = estimate({ service: st.service, qty: loQty, complexity: "clean", speed }, liveRates);
      const hiRes = estimate(
        { service: st.service, qty: hiQty, complexity: st.service === "notes" ? "heavy" : "clean", speed },
        liveRates
      );
      if (loRes.valid && hiRes.valid) {
        return { valid: true, min: loRes.min, max: hiRes.max, unsure: true };
      }
      return { valid: false, unsure: true };
    }
    return estimate(
      {
        service: st.service,
        qty: st.qty,
        complexity: st.service === "notes" ? "unsure" : "clean",
        speed
      },
      liveRates
    );
  }

  function updateEstimateCard() {
    const st = getFormState();
    const liveRates = getLiveRates();
    const isCustom = st.service === "custom";

    if (qtyField) qtyField.hidden = isCustom;
    if (qtyUnitHint) qtyUnitHint.textContent = `(${getUnitText(st.service)})`;
    if (urgentFeeEl) {
      urgentFeeEl.textContent = `(${getUrgentLabelText(st.service, liveRates)})`;
    }

    renderQuickQtyChips(st.service, st.qty);

    const srvLabel = t(SERVICE_LABEL_KEYS[st.service] || "serviceNotes");
    if (isCustom) {
      if (summaryEst) summaryEst.textContent = getLang() === "en" ? "Custom quote" : "कस्टम रेट";
      if (summaryMeta) summaryMeta.textContent = t("serviceCustomMeta");
      return;
    }

    const res = computeEstimate(st, liveRates);
    if (summaryEst) {
      summaryEst.textContent = res.valid ? formatEstimateRange(res) : "—";
    }
    if (summaryMeta) {
      const speedTxt = st.urgent ? "12h" : "24h";
      if (st.qtyUnsure) {
        summaryMeta.textContent = `${srvLabel} · ${t("qtyNotSure")} · ${speedTxt}`;
      } else {
        summaryMeta.textContent = `${srvLabel} · ${st.qty || "—"} ${getUnitText(st.service)} · ${speedTxt}`;
      }
    }
  }

  function setFieldError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (msg) {
      el.textContent = `⚠ ${msg}`;
      el.hidden = false;
    } else {
      el.textContent = "";
      el.hidden = true;
    }
  }

  function saveDraft() {
    const st = getFormState();
    delete st.website;
    safeStorage.set(DRAFT_KEY, JSON.stringify(st), true);
  }

  function restoreDraft() {
    const raw = safeStorage.get(DRAFT_KEY, true);
    if (!raw) return;
    try {
      const d = JSON.parse(raw);
      if (d.coaching) form.elements.coaching.value = d.coaching;
      if (d.director) form.elements.director.value = d.director;
      if (d.board) form.elements.board.value = d.board;
      if (d.qty) form.elements.qty.value = d.qty;
      if (d.notes) form.elements.notes.value = d.notes;
      qtyUnsure = Boolean(d.qtyUnsure);
      if (urgentCheckbox) urgentCheckbox.checked = Boolean(d.urgent);

      ["service", "medium"].forEach((name) => {
        if (!d[name]) return;
        const radio = form.querySelector(`input[name="${name}"][value="${d[name]}"]`);
        if (radio) radio.checked = true;
      });
      if (Array.isArray(d.classes)) {
        form.querySelectorAll('input[name="classes"]').forEach((cb) => {
          cb.checked = d.classes.includes(cb.value);
        });
      }
    } catch {
      // Ignore corrupt draft.
    }
  }

  function buildWhatsappMessage(st, ref) {
    const lang = getLang();
    const srvLabel = t(SERVICE_LABEL_KEYS[st.service] || "serviceNotes");
    const unit = getUnitText(st.service);

    const extraNotes = [];
    if (st.director) extraNotes.push(lang === "en" ? `Name: ${st.director}` : `नाम: ${st.director}`);
    if (st.board && st.board !== "Bihar Board") extraNotes.push(st.board);
    if (st.classes.length) {
      extraNotes.push(lang === "en" ? `Class ${st.classes.join(", ")}` : `कक्षा ${st.classes.join(", ")}`);
    }
    if (st.medium && st.medium !== "hi") {
      extraNotes.push(st.medium === "bilingual" ? "Bilingual" : "English");
    }
    if (selectedTemplateTitle) {
      extraNotes.push(lang === "en" ? `Style: ${selectedTemplateTitle}` : `स्टाइल: ${selectedTemplateTitle}`);
    }
    if (st.notes) extraNotes.push(st.notes);
    const combinedNotes = extraNotes.join(" | ");

    if (lang === "en") {
      const lines = [
        "Hello Akshar Studio,",
        `Coaching: ${st.coaching}`,
        `Work: ${srvLabel}`
      ];
      if (st.service !== "custom") {
        lines.push(st.qtyUnsure ? "Quantity: Not sure" : `Quantity: ${st.qty} ${unit}`);
      }
      if (st.urgent) lines.push("Urgency: Within 12 hours");
      if (combinedNotes) lines.push(`Notes: ${combinedNotes}`);
      lines.push(`Ref: ${ref}`);
      lines.push("I am sending the notes photo/PDF below.");
      return lines.join("\n");
    }

    const lines = [
      "नमस्ते Akshar Studio,",
      `कोचिंग: ${st.coaching}`,
      `काम: ${srvLabel}`
    ];
    if (st.service !== "custom") {
      lines.push(st.qtyUnsure ? "मात्रा: अंदाज़ा नहीं" : `मात्रा: ${st.qty} ${unit}`);
    }
    if (st.urgent) lines.push("ज़रूरत: 12 घंटे में");
    if (combinedNotes) lines.push(`नोट: ${combinedNotes}`);
    lines.push(`Ref: ${ref}`);
    lines.push("नोट्स की फोटो/PDF मैं नीचे भेज रहा/रही हूँ।");
    return lines.join("\n");
  }

  function showFallbackCard(waUrl, messageText, ref) {
    if (!successCard) return;
    successCard.hidden = false;
    successCard.innerHTML = `
      <div class="order-fallback-card__inner">
        <div class="order-fallback-card__head">
          <span class="stamp stamp--leaf">${escapeHtml(ref)}</span>
          <strong>${escapeHtml(t("orderFallbackTitle"))}</strong>
        </div>
        <div class="order-fallback-card__actions">
          <a class="btn btn--whatsapp btn--sm" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("orderFallbackOpen"))}</a>
          <button type="button" class="btn btn--secondary btn--sm" id="ord-copy-msg-btn">${escapeHtml(t("orderCopyMsgBtn"))}</button>
          <button type="button" class="btn btn--secondary btn--sm" id="ord-reset-btn">${escapeHtml(t("newOrderBtn"))}</button>
        </div>
      </div>
    `;

    document.getElementById("ord-copy-msg-btn")?.addEventListener("click", async () => {
      if (await copyToClipboard(messageText)) {
        showToast(t("orderMsgCopied"));
      }
    });

    document.getElementById("ord-reset-btn")?.addEventListener("click", () => {
      successCard.hidden = true;
      form.reset();
      qtyUnsure = false;
      selectedTemplateTitle = "";
      safeStorage.remove(DRAFT_KEY, true);
      updateEstimateCard();
    });
  }

  function logOrderInBackground(st, ref, est) {
    try {
      const payload = {
        code: ref,
        coaching: st.coaching,
        director: st.director,
        service: st.service,
        qty: st.service === "custom" || st.qtyUnsure ? 0 : Number(st.qty),
        urgent: st.urgent,
        speed: st.urgent ? "urgent" : "standard",
        board: st.board,
        classes: st.classes.join(", "),
        medium: st.medium,
        notes: st.notes,
        estimateMin: est?.valid ? est.min : 0,
        estimateMax: est?.valid ? est.max : 0
      };
      saveLocalOrder({ ...payload, synced: false });
      trackEvent("order_whatsapp_open", `${st.service}:${ref}`);

      const endpoint = String(getLiveBrand().backend?.ordersEndpoint || "").trim();
      if (endpoint) {
        const body = JSON.stringify(payload);
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon(endpoint, new Blob([body], { type: "text/plain;charset=utf-8" }));
        } else {
          fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body,
            keepalive: true
          }).catch(() => {});
        }
      }
    } catch {
      // Never block WhatsApp handoff on logging failure.
    }
  }

  // Stepper & quick chips wiring
  qtyDecBtn?.addEventListener("click", () => {
    if (qtyUnsure) return;
    const st = getFormState();
    const step = getStepSize(st.service);
    const cur = Math.max(1, Number(qtyInput.value) || Number(getDefaultQty(st.service)));
    qtyInput.value = String(Math.max(1, cur - step));
    updateEstimateCard();
    saveDraft();
  });

  qtyIncBtn?.addEventListener("click", () => {
    if (qtyUnsure) return;
    const st = getFormState();
    const step = getStepSize(st.service);
    const cur = Math.max(0, Number(qtyInput.value) || 0);
    qtyInput.value = String(cur + step);
    updateEstimateCard();
    saveDraft();
  });

  qtyChipsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-quick-qty]");
    if (!btn) return;
    qtyUnsure = false;
    qtyInput.value = btn.dataset.quickQty;
    setFieldError("err-qty", "");
    updateEstimateCard();
    saveDraft();
  });

  qtyUnsureBtn?.addEventListener("click", () => {
    qtyUnsure = !qtyUnsure;
    setFieldError("err-qty", "");
    updateEstimateCard();
    saveDraft();
  });

  form.addEventListener("input", () => {
    updateEstimateCard();
    saveDraft();
  });

  form.addEventListener("change", (e) => {
    if (e.target.name === "service") {
      qtyUnsure = false;
      qtyInput.value = getDefaultQty(e.target.value);
      setFieldError("err-qty", "");
    }
    updateEstimateCard();
    saveDraft();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const st = getFormState();

    // Validate Field 1: Coaching name (2 to 80 chars)
    if (st.coaching.length < 2 || st.coaching.length > 80) {
      setFieldError("err-coaching", t("errCoaching"));
      document.getElementById("ord-coaching")?.focus();
      return;
    }
    setFieldError("err-coaching", "");

    // Validate Field 3: Quantity (optional if Not sure or custom)
    const liveRates = getLiveRates();
    const est = computeEstimate(st, liveRates);
    if (st.service !== "custom" && !st.qtyUnsure && !est.valid && est.reason === "invalid_qty") {
      setFieldError("err-qty", t("errQty"));
      qtyInput?.focus();
      return;
    }
    setFieldError("err-qty", "");

    const ref = generateOrderRef();
    const messageText = buildWhatsappMessage(st, ref);

    // Honeypot: silently show card without navigating or logging
    if (st.website) {
      showFallbackCard("#", messageText, ref);
      return;
    }

    // Queue fire-and-forget logging BEFORE navigating away (sendBeacon is non-blocking)
    logOrderInBackground(st, ref, est);

    // Synchronous WhatsApp handoff (never await before navigation)
    const waUrl = buildWhatsappUrl(messageText);
    showFallbackCard(waUrl, messageText, ref);
    if (waUrl && waUrl !== "#") {
      window.location.href = waUrl;
    }
  });

  onLangChange(updateEstimateCard);
  restoreDraft();
  updateEstimateCard();

  return {
    applyFromCalculator(calcState) {
      const serviceRadio = form.querySelector(`input[name="service"][value="${calcState.service}"]`);
      if (serviceRadio) serviceRadio.checked = true;
      qtyUnsure = false;
      qtyInput.value = calcState.qty || getDefaultQty(calcState.service);
      if (urgentCheckbox) urgentCheckbox.checked = calcState.speed === "urgent";
      if (successCard) successCard.hidden = true;
      updateEstimateCard();
      saveDraft();
      if (typeof onSwitchWorkbenchTab === "function") onSwitchWorkbenchTab("order");
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
    },
    selectService(serviceId) {
      const serviceRadio = form.querySelector(`input[name="service"][value="${serviceId}"]`);
      if (serviceRadio) serviceRadio.checked = true;
      qtyUnsure = false;
      qtyInput.value = getDefaultQty(serviceId);
      if (successCard) successCard.hidden = true;
      updateEstimateCard();
      saveDraft();
      if (typeof onSwitchWorkbenchTab === "function") onSwitchWorkbenchTab("order");
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
    },
    selectTemplate(templateId) {
      const sample = getLiveSamples().find((s) => s.id === templateId);
      selectedTemplateTitle = sample ? pickLang(sample.title) : templateId;
      if (successCard) successCard.hidden = true;
      updateEstimateCard();
      saveDraft();
      if (typeof onSwitchWorkbenchTab === "function") onSwitchWorkbenchTab("order");
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
    },
    refresh: updateEstimateCard
  };
}
