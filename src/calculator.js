import { RATES } from "../config.js";
import { getLiveBrand, getLiveRates, trackEvent } from "./store.js";
import { t, pickLang, onLangChange } from "./i18n.js";
import { formatINR, buildWhatsappUrl } from "./utils.js";

export const SERVICE_LABEL_KEYS = {
  notes: "serviceNotes",
  book: "serviceBook",
  qbank: "serviceQbank",
  test: "serviceTest",
  ppt: "servicePpt",
  poster: "servicePoster",
  mcq: "serviceMcq",
  retainer: "serviceRetainer",
  custom: "serviceCustom"
};

export function getQtyLabelKey(service) {
  if (service === "mcq" || service === "qbank") return "qtyQuestionsLabel";
  if (service === "ppt") return "qtySlidesLabel";
  if (service === "poster") return "qtyDesignsLabel";
  if (service === "retainer") return "qtyMonthlyPagesLabel";
  return "qtyPagesLabel";
}

export function getDefaultQty(service) {
  switch (service) {
    case "book":
      return "20";
    case "qbank":
    case "mcq":
      return "100";
    case "test":
      return "4";
    case "ppt":
      return "10";
    case "poster":
      return "1";
    case "retainer":
      return "40";
    default:
      return "10";
  }
}

export function getUrgentLabelText(service, rates = RATES) {
  const u = rates.urgent || RATES.urgent;
  if (service === "retainer") {
    return t("deliveryUrgentIncluded");
  }
  if (service === "notes") {
    return t("deliveryUrgentPerPage", { fee: u.notesPerPage ?? 10 });
  }
  if (service === "book") {
    return t("deliveryUrgentPerPage", { fee: u.bookPerPage ?? u.notesPerPage ?? 10 });
  }
  let flat = u.testFlat ?? 100;
  if (service === "qbank") flat = u.qbankFlat ?? 100;
  else if (service === "mcq") flat = u.mcqFlat ?? 100;
  else if (service === "ppt") flat = u.pptFlat ?? 100;
  else if (service === "poster") flat = u.posterFlat ?? 50;
  return t("deliveryUrgentFlat", { fee: flat });
}

/**
 * Pure price estimator for all 8 studio services.
 */
export function estimate(state, config = RATES) {
  const service = state.service || "notes";
  if (service === "custom") {
    return { valid: false, reason: "custom_quote" };
  }
  const speed = state.speed === "urgent" ? "urgent" : "standard";
  const complexity = state.complexity || "clean";
  const rawQty = state.qty;

  if (rawQty === "" || rawQty === null || rawQty === undefined) {
    return { valid: false, reason: "invalid_qty" };
  }

  const numStr = String(rawQty).trim();
  if (!/^\d+$/.test(numStr)) {
    return { valid: false, reason: "invalid_qty" };
  }

  const qty = Number(numStr);
  if (!Number.isInteger(qty) || qty <= 0) {
    return { valid: false, reason: "invalid_qty" };
  }

  const limit = config.limits?.[service];
  if (limit && qty > limit) {
    return { valid: false, reason: "over_limit" };
  }

  let baseMin = 0;
  let baseMax = 0;
  let urgentFee = 0;
  let packagePages = null;
  let serviceMin = config.minimumOrder;
  const lines = [];
  let note = null;

  if (service === "notes") {
    if (complexity === "unsure") {
      baseMin = qty * config.notes.clean;
      baseMax = qty * config.notes.heavy;
      note = "unsure";
    } else if (complexity === "heavy") {
      baseMin = baseMax = qty * config.notes.heavy;
    } else {
      baseMin = baseMax = qty * config.notes.clean;
    }
    if (speed === "urgent") {
      urgentFee = qty * config.urgent.notesPerPage;
    }
  } else if (service === "book") {
    const bookCfg = config.book || { clean: 18, heavy: 25, min: 149 };
    serviceMin = Math.max(config.minimumOrder, bookCfg.min || 0);
    if (complexity === "unsure") {
      baseMin = qty * bookCfg.clean;
      baseMax = qty * bookCfg.heavy;
      note = "unsure";
    } else if (complexity === "heavy") {
      baseMin = baseMax = qty * bookCfg.heavy;
    } else {
      baseMin = baseMax = qty * bookCfg.clean;
    }
    if (speed === "urgent") {
      urgentFee = qty * (config.urgent.bookPerPage ?? config.urgent.notesPerPage ?? 10);
    }
  } else if (service === "qbank") {
    const qb = config.qbank || RATES.qbank;
    const [b1, b2, b3] = qb.bundles;
    if (qty <= b1.upTo) {
      baseMin = baseMax = Math.min(qty * qb.perQuestion, b1.price);
    } else if (qty <= b2.upTo) {
      baseMin = baseMax = b2.price;
    } else if (qty <= b3.upTo) {
      baseMin = baseMax = b3.price;
    } else {
      baseMin = baseMax = b3.price + (qty - qb.overflowFrom) * qb.overflowPerQuestion;
    }
    if (speed === "urgent") {
      urgentFee = config.urgent.qbankFlat ?? 100;
    }
  } else if (service === "mcq") {
    const b100 = config.mcq.bundles[0];
    const b150 = config.mcq.bundles[1];
    const b200 = config.mcq.bundles[2];
    if (qty <= b100.upTo) {
      baseMin = baseMax = Math.min(qty * config.mcq.perQuestion, b100.price);
    } else if (qty <= b150.upTo) {
      baseMin = baseMax = b150.price;
    } else if (qty <= b200.upTo) {
      baseMin = baseMax = b200.price;
    } else {
      baseMin =
        baseMax =
        b200.price + (qty - config.mcq.overflowFrom) * config.mcq.overflowPerQuestion;
    }
    if (speed === "urgent") {
      urgentFee = config.urgent.mcqFlat;
    }
  } else if (service === "test") {
    const raw = qty * config.test.perPage;
    serviceMin = Math.max(config.minimumOrder, config.test.min || 0);
    if (qty <= 4) {
      baseMin = baseMax = Math.min(raw, config.test.max4Pages);
    } else {
      baseMin = baseMax = raw;
    }
    if (speed === "urgent") {
      urgentFee = config.urgent.testFlat;
    }
  } else if (service === "ppt") {
    const pptCfg = config.ppt || { perSlide: 15, min: 99 };
    serviceMin = Math.max(config.minimumOrder, pptCfg.min || 0);
    baseMin = baseMax = qty * pptCfg.perSlide;
    if (speed === "urgent") {
      urgentFee = config.urgent.pptFlat ?? 100;
    }
  } else if (service === "poster") {
    const posterCfg = config.poster || { perDesign: 79 };
    baseMin = baseMax = qty * posterCfg.perDesign;
    if (speed === "urgent") {
      urgentFee = config.urgent.posterFlat ?? 50;
    }
  } else if (service === "retainer") {
    const tiers = config.retainer.tiers;
    const matched = tiers.find((tier) => qty <= tier.pages);
    if (matched) {
      baseMin = baseMax = matched.price;
      packagePages = matched.pages;
    } else {
      const top = tiers[tiers.length - 1];
      baseMin = baseMax = top.price + (qty - top.pages) * config.retainer.extraPerPage;
      packagePages = qty;
    }
    urgentFee = config.urgent.retainer;
  }

  let totalMin = Math.round(baseMin + urgentFee);
  let totalMax = Math.round(baseMax + urgentFee);

  if (service !== "retainer" && totalMin < serviceMin) {
    totalMin = serviceMin;
    if (totalMax < serviceMin) totalMax = serviceMin;
    note = note ? `${note},minimum` : "minimum";
  }

  if (packagePages !== null) {
    lines.push({ type: "package", pages: packagePages, min: baseMin, max: baseMax });
  } else {
    lines.push({ type: "base", min: baseMin, max: baseMax });
  }

  if (service === "retainer" && speed === "urgent") {
    lines.push({ type: "priority_included", amount: 0 });
  } else if (urgentFee > 0) {
    lines.push({ type: "urgent", amount: urgentFee });
  }

  lines.push({ type: "branding", amount: config.brandingSetup.firstOrder });

  return { valid: true, min: totalMin, max: totalMax, lines, note, packagePages };
}

export function formatEstimateRange(res) {
  if (!res || !res.valid) return "—";
  if (res.min === res.max) return formatINR(res.min);
  return `${formatINR(res.min)} – ${formatINR(res.max)}`;
}

export function initCalculator(onApplyToOrder) {
  const form = document.getElementById("calc-form");
  if (!form) return null;

  const qtyInput = document.getElementById("calc-qty");
  const qtyLabel = document.getElementById("calc-qty-label");
  const qtySpeedRow = document.getElementById("calc-qty-speed-row");
  const complexityGroup = document.getElementById("calc-complexity-group");
  const urgentLabelEl = document.getElementById("calc-urgent-label");
  const resultBox = document.getElementById("calc-result-body");
  const applyBtn = document.getElementById("calc-apply-btn");
  const waBtn = document.getElementById("calc-wa-btn");

  const state = {
    service: "notes",
    qty: "10",
    complexity: "clean",
    speed: "standard"
  };

  let trackedUse = false;

  function updateDynamicLabels(liveRates) {
    const isCustom = state.service === "custom";
    if (qtySpeedRow) qtySpeedRow.hidden = isCustom;
    qtyLabel.textContent = t(getQtyLabelKey(state.service));
    complexityGroup.hidden = isCustom || (state.service !== "notes" && state.service !== "book");
    if (urgentLabelEl) {
      urgentLabelEl.textContent = getUrgentLabelText(state.service, liveRates);
    }
  }

  function render() {
    const liveRates = getLiveRates();
    updateDynamicLabels(liveRates);

    if (state.service === "custom") {
      applyBtn.hidden = true;
      resultBox.innerHTML = `<p style="margin:0 0 12px;font-weight:600">${t("calcCustomMsg")}</p>`;
      if (waBtn) {
        const brandName = pickLang(getLiveBrand().name);
        waBtn.textContent = t("calcCustomBtn");
        waBtn.href = buildWhatsappUrl(
          `नमस्ते ${brandName}, मुझे कस्टम काम (किताब / क्वेश्चन बैंक / प्रेजेंटेशन / पोस्टर) के लिए रेट जानना है।`
        );
      }
      return;
    }

    applyBtn.hidden = false;
    if (waBtn) waBtn.textContent = t("calcWhatsappBtn");

    const res = estimate(state, liveRates);

    if (!res.valid) {
      applyBtn.disabled = true;
      const msg = res.reason === "over_limit" ? t("calcOverLimit") : t("calcInvalidQty");
      resultBox.innerHTML = `<p class="field__error" role="alert">${msg}</p>`;
      if (waBtn) {
        const brandName = pickLang(getLiveBrand().name);
        const srvName = t(SERVICE_LABEL_KEYS[state.service] || "serviceNotes");
        waBtn.href = buildWhatsappUrl(
          `नमस्ते ${brandName}, मुझे ${srvName} के लिए रेट जानना है (मात्रा: ${state.qty || "कस्टम"})।`
        );
      }
      return;
    }

    applyBtn.disabled = false;
    const totalStr = formatEstimateRange(res);

    const lineItems = res.lines
      .map((line) => {
        if (line.type === "package") {
          return `<li><span>${t("calcPackageLine", { pages: line.pages })}</span><strong>${formatINR(line.min)}</strong></li>`;
        }
        if (line.type === "base") {
          const val = line.min === line.max ? formatINR(line.min) : `${formatINR(line.min)} – ${formatINR(line.max)}`;
          return `<li><span>${t("calcBaseLine")}</span><strong>${val}</strong></li>`;
        }
        if (line.type === "urgent") {
          return `<li><span>${t("calcUrgentLine")}</span><strong>+${formatINR(line.amount)}</strong></li>`;
        }
        if (line.type === "priority_included") {
          return `<li><span>${t("calcPriorityIncluded")}</span><strong>${t("calcFree")}</strong></li>`;
        }
        if (line.type === "branding") {
          return `<li><span>${t("calcBrandingLabel")}</span><strong>${t("calcFree")}</strong></li>`;
        }
        return "";
      })
      .join("");

    const notesHtml = [];
    if (res.note && res.note.includes("minimum")) {
      notesHtml.push(`<p class="field__hint">${t("calcMinApplied")}</p>`);
    }
    if (res.note && res.note.includes("unsure")) {
      notesHtml.push(`<p class="field__hint">${t("calcUnsureNote")}</p>`);
    }

    resultBox.innerHTML = `
      <div class="calc-result__total">${totalStr}</div>
      <ul class="calc-lines">${lineItems}</ul>
      ${notesHtml.join("")}
    `;

    if (waBtn) {
      const brandName = pickLang(getLiveBrand().name);
      const srvName = t(SERVICE_LABEL_KEYS[state.service] || "serviceNotes");
      const speedLabel = state.speed === "urgent" ? "12h Urgent" : "24h Standard";
      waBtn.href = buildWhatsappUrl(
        [
          `नमस्ते ${brandName}, मैंने रेट कैलकुलेटर से अंदाज़ा देखा है:`,
          `सेवा: ${srvName}`,
          `मात्रा: ${state.qty} | डिलीवरी: ${speedLabel}`,
          `अनुमानित खर्च: ${totalStr}`
        ].join("\n")
      );
    }
  }

  function setService(serviceId) {
    const radio = form.querySelector(`input[name="calc-service"][value="${serviceId}"]`);
    if (radio) radio.checked = true;
    state.service = serviceId;
    state.qty = getDefaultQty(serviceId);
    qtyInput.value = state.qty;
    render();
  }

  form.addEventListener("change", (e) => {
    const target = e.target;
    if (!trackedUse) {
      trackedUse = true;
      trackEvent("calculator_use", target.value);
    }
    if (target.name === "calc-service") {
      state.service = target.value;
      state.qty = getDefaultQty(state.service);
      qtyInput.value = state.qty;
    } else if (target.name === "calc-complexity") {
      state.complexity = target.value;
    } else if (target.name === "calc-speed") {
      state.speed = target.value;
    }
    render();
  });

  qtyInput.addEventListener("input", () => {
    state.qty = qtyInput.value;
    render();
  });

  applyBtn.addEventListener("click", () => {
    trackEvent("calculator_apply", `${state.service}:${state.qty}`);
    if (typeof onApplyToOrder === "function") {
      onApplyToOrder({ ...state });
    }
  });

  onLangChange(render);
  render();

  return { setService, refresh: render };
}
