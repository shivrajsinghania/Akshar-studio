import { RATES } from "../config.js";
import { getLiveRates, trackEvent } from "./store.js";
import { t, onLangChange } from "./i18n.js";
import { formatINR } from "./utils.js";

/**
 * Pure price estimator.
 */
export function estimate(state, config = RATES) {
  const service = state.service || "notes";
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

  const limit = config.limits[service];
  if (limit && qty > limit) {
    return { valid: false, reason: "over_limit" };
  }

  let baseMin = 0;
  let baseMax = 0;
  let urgentFee = 0;
  let packagePages = null;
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
    if (qty <= 4) {
      baseMin = baseMax = Math.min(raw, config.test.max4Pages);
    } else {
      baseMin = baseMax = raw;
    }
    if (speed === "urgent") {
      urgentFee = config.urgent.testFlat;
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

  if (service !== "retainer" && totalMin < config.minimumOrder) {
    totalMin = config.minimumOrder;
    if (totalMax < config.minimumOrder) totalMax = config.minimumOrder;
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
  if (!form) return;

  const qtyInput = document.getElementById("calc-qty");
  const qtyLabel = document.getElementById("calc-qty-label");
  const complexityGroup = document.getElementById("calc-complexity-group");
  const resultBox = document.getElementById("calc-result-body");
  const applyBtn = document.getElementById("calc-apply-btn");

  const state = {
    service: "notes",
    qty: "10",
    complexity: "clean",
    speed: "standard"
  };

  let trackedUse = false;

  function updateQtyLabel() {
    if (state.service === "mcq") qtyLabel.textContent = t("qtyQuestionsLabel");
    else if (state.service === "retainer") qtyLabel.textContent = t("qtyMonthlyPagesLabel");
    else qtyLabel.textContent = t("qtyPagesLabel");

    complexityGroup.hidden = state.service !== "notes";
  }

  function render() {
    updateQtyLabel();
    const liveRates = getLiveRates();
    const res = estimate(state, liveRates);

    if (!res.valid) {
      applyBtn.disabled = true;
      const msg = res.reason === "over_limit" ? t("calcOverLimit") : t("calcInvalidQty");
      resultBox.innerHTML = `<p class="field__error" role="alert">${msg}</p>`;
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
  }

  form.addEventListener("change", (e) => {
    const target = e.target;
    if (!trackedUse) {
      trackedUse = true;
      trackEvent("calculator_use", target.value);
    }
    if (target.name === "calc-service") {
      state.service = target.value;
      if (state.service === "mcq" && Number(state.qty) < 50) {
        state.qty = "100";
        qtyInput.value = "100";
      } else if (state.service === "retainer" && Number(state.qty) < 40) {
        state.qty = "40";
        qtyInput.value = "40";
      } else if (state.service === "test" && Number(state.qty) > 20) {
        state.qty = "4";
        qtyInput.value = "4";
      }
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
}
