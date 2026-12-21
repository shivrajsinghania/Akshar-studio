import { SUBJECT_SUGGESTIONS } from "../config.js";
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
  getQtyLabelKey,
  getDefaultQty,
  getUrgentLabelText,
  SERVICE_LABEL_KEYS
} from "./calculator.js";
import {
  normalizeIndianPhone,
  buildWhatsappUrl,
  safeStorage,
  copyToClipboard,
  showToast,
  escapeHtml
} from "./utils.js";

const DRAFT_KEY = "akshar_order_draft";
const LAST_CODE_KEY = "akshar_last_code";

export function initOrderForm(onSwitchWorkbenchTab) {
  const form = document.getElementById("order-form");
  if (!form) return null;

  const step1El = document.getElementById("order-step-1");
  const step2El = document.getElementById("order-step-2");
  const stepInd1 = document.getElementById("order-ind-1");
  const stepInd2 = document.getElementById("order-ind-2");
  const continueBtn = document.getElementById("ord-continue-btn");
  const backBtn = document.getElementById("ord-back-btn");

  const templateSelect = document.getElementById("ord-template");
  const subjectList = document.getElementById("subject-datalist");
  const materialToggleWrap = document.getElementById("ord-material-wrap");
  const fileGroup = document.getElementById("ord-file-group");
  const fileInput = document.getElementById("ord-files");
  const qtyInput = document.getElementById("ord-qty");
  const qtyField = document.getElementById("ord-qty-field");
  const qtyLabel = document.getElementById("ord-qty-label");
  const complexityWrap = document.getElementById("ord-complexity-wrap");
  const urgentLabelEl = document.getElementById("ord-urgent-label");
  const summaryEst = document.getElementById("ord-summary-estimate");
  const summaryMeta = document.getElementById("ord-summary-meta");
  const submitWaBtn = document.getElementById("ord-submit-wa-btn");
  const submitBtn = document.getElementById("ord-submit-btn");
  const errorBanner = document.getElementById("ord-network-error");
  const successCard = document.getElementById("order-success-card");

  let submitMode = "whatsapp";
  let isSubmitting = false;

  function populateDynamicOptions() {
    const brand = getLiveBrand();
    const samples = getLiveSamples();
    const currentTpl = templateSelect.value || "unsure";
    const tplOptions = [
      `<option value="unsure">${t("templateUnsure")}</option>`,
      ...samples.map((s) => `<option value="${s.id}">${pickLang(s.title)}</option>`)
    ];
    templateSelect.innerHTML = tplOptions.join("");
    templateSelect.value = currentTpl;

    const subjects = SUBJECT_SUGGESTIONS[getLang()] || SUBJECT_SUGGESTIONS.hi;
    subjectList.innerHTML = subjects.map((s) => `<option value="${s}"></option>`).join("");

    if (!brand.features.formUpload && materialToggleWrap) {
      const uploadRadio = form.querySelector('input[name="materialMode"][value="upload"]');
      if (uploadRadio) {
        const label = uploadRadio.closest("label");
        if (label) label.hidden = true;
      }
      if (fileGroup) fileGroup.hidden = true;
    }
  }

  function getFormState() {
    const fd = new FormData(form);
    const classes = form.querySelectorAll('input[name="classes"]:checked');
    return {
      director: String(fd.get("director") || "").trim(),
      coaching: String(fd.get("coaching") || "").trim(),
      phoneRaw: String(fd.get("phone") || "").trim(),
      board: String(fd.get("board") || "Bihar Board"),
      classes: Array.from(classes).map((el) => el.value),
      subject: String(fd.get("subject") || "").trim(),
      medium: String(fd.get("medium") || "hi"),
      service: String(fd.get("service") || "notes"),
      qty: String(fd.get("qty") || "").trim(),
      complexity: String(fd.get("complexity") || "unsure"),
      template: String(fd.get("template") || "unsure"),
      speed: String(fd.get("speed") || "standard"),
      materialMode: String(fd.get("materialMode") || "whatsapp"),
      notes: String(fd.get("notes") || "").trim(),
      consent: form.querySelector('input[name="consent"]')?.checked || false,
      website: String(fd.get("website") || "").trim()
    };
  }

  function updateEstimateBar() {
    const st = getFormState();
    const brand = getLiveBrand();
    const liveRates = getLiveRates();
    const isCustom = st.service === "custom";

    if (qtyField) qtyField.hidden = isCustom;
    qtyLabel.textContent = t(getQtyLabelKey(st.service));

    if (complexityWrap) {
      complexityWrap.hidden = isCustom || (st.service !== "notes" && st.service !== "book");
    }
    if (urgentLabelEl) {
      urgentLabelEl.textContent = getUrgentLabelText(st.service, liveRates);
    }
    if (fileGroup) {
      fileGroup.hidden = !(brand.features.formUpload && st.materialMode === "upload");
    }

    if (isCustom) {
      summaryEst.textContent = getLang() === "en" ? "Custom quote" : "कस्टम रेट";
      if (summaryMeta) {
        summaryMeta.textContent = t("serviceCustomMeta");
      }
      return;
    }

    const res = estimate(st, liveRates);
    summaryEst.textContent = res.valid ? formatEstimateRange(res) : "—";
    if (summaryMeta) {
      const srvName = t(SERVICE_LABEL_KEYS[st.service] || "serviceNotes");
      const speedTxt = st.speed === "urgent" ? "12h" : "24h";
      summaryMeta.textContent = `${srvName} · ${st.qty || "—"} · ${speedTxt}`;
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
      if (d.director) form.elements.director.value = d.director;
      if (d.coaching) form.elements.coaching.value = d.coaching;
      if (d.phoneRaw) form.elements.phone.value = d.phoneRaw;
      if (d.board) form.elements.board.value = d.board;
      if (d.subject) form.elements.subject.value = d.subject;
      if (d.qty) form.elements.qty.value = d.qty;
      if (d.notes) form.elements.notes.value = d.notes;
      if (d.template) form.elements.template.value = d.template;

      ["medium", "service", "complexity", "speed", "materialMode"].forEach((name) => {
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

  function validateStep1(st) {
    let ok = true;
    const phone = normalizeIndianPhone(st.phoneRaw);

    if (st.director.length < 2 || st.director.length > 60) {
      setFieldError("err-director", t("errDirector"));
      ok = false;
    } else setFieldError("err-director", "");

    if (!phone) {
      setFieldError("err-phone", t("errPhone"));
      ok = false;
    } else setFieldError("err-phone", "");

    if (st.coaching.length < 2 || st.coaching.length > 80) {
      setFieldError("err-coaching", t("errCoaching"));
      ok = false;
    } else setFieldError("err-coaching", "");

    return { ok, phone };
  }

  function validateStep2(st) {
    let ok = true;
    const brand = getLiveBrand();
    const isCustom = st.service === "custom";

    const classOptional =
      isCustom || st.service === "poster" || st.service === "ppt" || st.service === "retainer";
    if (!classOptional && st.classes.length === 0) {
      setFieldError("err-class", t("errClass"));
      ok = false;
    } else setFieldError("err-class", "");

    if (!st.subject || st.subject.length > 60) {
      setFieldError("err-subject", t("errSubject"));
      ok = false;
    } else setFieldError("err-subject", "");

    let est = { valid: false, min: 0, max: 0 };
    if (!isCustom) {
      est = estimate(st, getLiveRates());
      if (!est.valid && est.reason === "invalid_qty") {
        setFieldError("err-qty", t("errQty"));
        ok = false;
      } else setFieldError("err-qty", "");
    } else {
      setFieldError("err-qty", "");
    }

    if (!st.consent) {
      setFieldError("err-consent", t("errConsent"));
      ok = false;
    } else setFieldError("err-consent", "");

    if (brand.features.formUpload && st.materialMode === "upload" && fileInput?.files?.length) {
      const files = Array.from(fileInput.files);
      const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
      if (files.length > 10 || totalBytes > 15 * 1024 * 1024) {
        setFieldError("err-files", t("errFilesSize"));
        ok = false;
      } else setFieldError("err-files", "");
    } else {
      setFieldError("err-files", "");
    }

    return { ok, est };
  }

  function goToStep(stepNum) {
    const isStep2 = stepNum === 2;
    step1El.hidden = isStep2;
    step2El.hidden = !isStep2;
    stepInd1?.classList.toggle("is-active", !isStep2);
    stepInd1?.classList.toggle("is-done", isStep2);
    stepInd2?.classList.toggle("is-active", isStep2);
    if (isStep2) {
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  continueBtn?.addEventListener("click", () => {
    const st = getFormState();
    const { ok } = validateStep1(st);
    if (!ok) return;
    trackEvent("order_step1_complete", st.coaching);
    goToStep(2);
  });

  backBtn?.addEventListener("click", () => {
    goToStep(1);
  });

  stepInd1?.addEventListener("click", () => goToStep(1));
  stepInd2?.addEventListener("click", () => {
    const st = getFormState();
    if (validateStep1(st).ok) goToStep(2);
  });

  function buildWhatsappSummary(code, st, est) {
    const brand = pickLang(getLiveBrand().name);
    const srvName = t(SERVICE_LABEL_KEYS[st.service] || "serviceNotes");
    const speedStr = st.speed === "urgent" ? "12 घंटे (Urgent)" : "24 घंटे (Standard)";
    const estStr =
      st.service === "custom"
        ? "कस्टम रेट"
        : est?.valid
          ? formatEstimateRange(est)
          : "—";
    const lines = [
      `नमस्ते ${brand}, मैंने नया ऑर्डर भेजा है:`,
      `• ऑर्डर कोड: ${code}`,
      `• नाम: ${st.director}`,
      `• कोचिंग: ${st.coaching}`,
      `• फोन: ${st.phoneRaw}`,
      `• सेवा: ${srvName}`,
      `• विषय/टॉपिक: ${st.subject}`
    ];
    if (st.service !== "custom") {
      lines.push(`• मात्रा: ${st.qty} | डिलीवरी: ${speedStr}`);
    }
    lines.push(
      `• बोर्ड: ${st.board}${st.classes.length ? ` | कक्षा: ${st.classes.join(", ")}` : ""} | माध्यम: ${st.medium.toUpperCase()}`,
      `• अनुमानित खर्च: ${estStr}`
    );
    if (st.notes) {
      lines.push(`• निर्देश: ${st.notes}`);
    }
    return lines.join("\n");
  }

  function renderSuccess(code, st, est, { openWaNow = false, localOnly = false } = {}) {
    form.hidden = true;
    errorBanner.hidden = true;
    successCard.hidden = false;

    const waUrl = buildWhatsappUrl(buildWhatsappSummary(code, st, est));
    const localWarningHtml = localOnly
      ? `<div class="status-box status-box--error" role="alert" style="margin:12px 0"><p style="margin:0;font-weight:600">${escapeHtml(t("orderLocalOnlyMsg"))}</p></div>`
      : "";

    successCard.innerHTML = `
      <span class="stamp stamp--leaf">${escapeHtml(t("orderSuccessTitle"))}</span>
      <div class="order-code-box">
        <span class="order-code-box__code" id="confirmed-code">${escapeHtml(code)}</span>
        <button type="button" class="btn btn--secondary btn--sm" id="copy-code-btn">${escapeHtml(t("copyCode"))}</button>
      </div>
      ${localWarningHtml}
      <p>${escapeHtml(t("orderSuccessHelp"))}</p>
      <div class="hero__cta">
        <a class="btn btn--whatsapp" id="success-wa-link" href="${waUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("sendOnWhatsapp"))}</a>
        <button type="button" class="btn btn--secondary" id="new-order-btn">${escapeHtml(t("newOrderBtn"))}</button>
      </div>
    `;

    document.getElementById("copy-code-btn")?.addEventListener("click", async () => {
      if (await copyToClipboard(code)) showToast(t("copiedToast"));
    });

    document.getElementById("new-order-btn")?.addEventListener("click", () => {
      form.reset();
      goToStep(1);
      form.hidden = false;
      successCard.hidden = true;
      updateEstimateBar();
    });

    safeStorage.set(LAST_CODE_KEY, code);
    safeStorage.remove(DRAFT_KEY, true);

    const statusCodeInput = document.getElementById("status-code");
    if (statusCodeInput) statusCodeInput.value = code;

    if (openWaNow && waUrl !== "#") {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  }

  async function submitOrder(payload, st, est, openWaNow) {
    if (isSubmitting) return;
    isSubmitting = true;

    if (submitBtn) submitBtn.disabled = true;
    if (submitWaBtn) {
      submitWaBtn.disabled = true;
      submitWaBtn.textContent = t("orderSubmitting");
    }
    errorBanner.hidden = true;

    const brand = getLiveBrand();
    const endpoint = String(brand.backend?.ordersEndpoint || "").trim();

    if (!endpoint) {
      const localRecord = saveLocalOrder({ ...payload, synced: false });
      trackEvent("order_submitted_local", localRecord.code);
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitWaBtn) {
        submitWaBtn.disabled = false;
        submitWaBtn.textContent = t("orderSubmitWa");
      }
      renderSuccess(localRecord.code, st, est, { openWaNow, localOnly: true });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), brand.backend?.timeoutMs || 10000);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data?.ok || !data?.code) throw new Error("Invalid response");
      saveLocalOrder({ ...payload, code: data.code, synced: true });
      trackEvent("order_submitted", data.code);
      renderSuccess(data.code, st, est, { openWaNow, localOnly: false });
    } catch {
      clearTimeout(timer);
      const localRecord = saveLocalOrder({ ...payload, synced: false });
      trackEvent("order_submitted_local", localRecord.code);
      renderSuccess(localRecord.code, st, est, { openWaNow, localOnly: true });
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitWaBtn) {
        submitWaBtn.disabled = false;
        submitWaBtn.textContent = t("orderSubmitWa");
      }
    }
  }

  submitWaBtn?.addEventListener("click", () => {
    submitMode = "whatsapp";
  });

  submitBtn?.addEventListener("click", () => {
    submitMode = "code";
  });

  form.addEventListener("input", () => {
    updateEstimateBar();
    saveDraft();
  });

  form.addEventListener("change", (e) => {
    if (e.target.name === "service") {
      qtyInput.value = getDefaultQty(e.target.value);
    }
    updateEstimateBar();
    saveDraft();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const st = getFormState();
    const step1 = validateStep1(st);
    if (!step1.ok) {
      goToStep(1);
      return;
    }
    const step2 = validateStep2(st);
    if (!step2.ok) return;

    // Honeypot check: silently pretend success without hitting backend or saving
    if (st.website) {
      renderSuccess("ORD-OK", st, step2.est, { openWaNow: false, localOnly: false });
      return;
    }

    const payload = {
      director: st.director,
      coaching: st.coaching,
      phone: step1.phone,
      board: st.board,
      classes: st.classes.join(", "),
      subject: st.subject,
      medium: st.medium,
      service: st.service,
      qty: st.service === "custom" ? 1 : Number(st.qty),
      complexity: st.service === "notes" || st.service === "book" ? st.complexity : "",
      template: st.template,
      speed: st.speed,
      materialMode: st.materialMode,
      notes: st.notes,
      consent: st.consent,
      estimateMin: step2.est.valid ? step2.est.min : 0,
      estimateMax: step2.est.valid ? step2.est.max : 0,
      website: st.website
    };

    submitOrder(payload, st, step2.est, submitMode === "whatsapp");
  });

  onLangChange(() => {
    populateDynamicOptions();
    updateEstimateBar();
  });

  populateDynamicOptions();
  restoreDraft();
  updateEstimateBar();

  return {
    applyFromCalculator(calcState) {
      const serviceRadio = form.querySelector(`input[name="service"][value="${calcState.service}"]`);
      if (serviceRadio) serviceRadio.checked = true;
      qtyInput.value = calcState.qty;
      const compRadio = form.querySelector(`input[name="complexity"][value="${calcState.complexity}"]`);
      if (compRadio) compRadio.checked = true;
      const speedRadio = form.querySelector(`input[name="speed"][value="${calcState.speed}"]`);
      if (speedRadio) speedRadio.checked = true;
      form.hidden = false;
      successCard.hidden = true;
      updateEstimateBar();
      saveDraft();
      if (typeof onSwitchWorkbenchTab === "function") onSwitchWorkbenchTab("order");
      goToStep(1);
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
    },
    selectService(serviceId) {
      const serviceRadio = form.querySelector(`input[name="service"][value="${serviceId}"]`);
      if (serviceRadio) serviceRadio.checked = true;
      qtyInput.value = getDefaultQty(serviceId);
      form.hidden = false;
      successCard.hidden = true;
      updateEstimateBar();
      saveDraft();
      if (typeof onSwitchWorkbenchTab === "function") onSwitchWorkbenchTab("order");
      goToStep(1);
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
    },
    selectTemplate(templateId) {
      templateSelect.value = templateId;
      form.hidden = false;
      successCard.hidden = true;
      saveDraft();
      if (typeof onSwitchWorkbenchTab === "function") onSwitchWorkbenchTab("order");
      goToStep(1);
      document.getElementById("workbench")?.scrollIntoView({ behavior: "smooth" });
    }
  };
}
