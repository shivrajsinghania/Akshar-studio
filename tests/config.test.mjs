import assert from "node:assert/strict";
import { BRAND_CONFIG } from "../config.js";

const errors = [];

const wa = String(BRAND_CONFIG.whatsappNumber || "").trim();
if (!wa || /x/i.test(wa) || !/^91\d{10}$/.test(wa)) {
  errors.push(
    `BRAND_CONFIG.whatsappNumber must be a 12-digit Indian number starting with 91 (got "${wa}").`
  );
}

const upiId = String(BRAND_CONFIG.upi?.id || "").trim();
if (!upiId || upiId.toLowerCase() === "aksharstudio@upi") {
  errors.push(
    `BRAND_CONFIG.upi.id must be set to your real UPI ID (got "${upiId}").`
  );
}

const qrImage = String(BRAND_CONFIG.upi?.qrImage || "").trim();
if (!qrImage || qrImage === "/assets/upi-qr.svg") {
  errors.push(
    `BRAND_CONFIG.upi.qrImage must point to your real UPI QR image, not the placeholder "/assets/upi-qr.svg".`
  );
}

const endpoint = String(BRAND_CONFIG.backend?.ordersEndpoint || "").trim();
if (!endpoint) {
  errors.push(
    `BRAND_CONFIG.backend.ordersEndpoint is empty. Deploy apps-script/Code.gs and paste the Web App URL.`
  );
}

assert.equal(
  errors.length,
  0,
  `Pre-deploy config check failed:\n- ${errors.join("\n- ")}`
);

console.log("Config pre-deploy check passed!");
