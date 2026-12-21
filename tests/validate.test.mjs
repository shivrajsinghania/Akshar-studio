import assert from "node:assert/strict";
import crypto from "node:crypto";

import { RATES, SAMPLES } from "../config.js";
import {
  validateSetting,
  validateWhatsappNumbers,
  validateUpiAccounts,
  validateQrDataUrl,
  validateRates,
  validateSamples,
  validateOwner,
  validateFeatures
} from "../api/_lib/validate.js";
import {
  verifyPassword,
  createSessionCookie,
  verifySessionCookie,
  maskAuditDetail
} from "../api/_lib/auth.js";

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

console.log("Running settings validator & auth unit tests...\n");

test("validateSetting rejects unknown keys", () => {
  const r = validateSetting("secret.botToken", "123");
  assert.equal(r.ok, false);
});

test("validateWhatsappNumbers accepts valid Indian 91[6-9] numbers with 1 active", () => {
  const r = validateWhatsappNumbers([
    { id: "wa-1", label: "Main", value: "919876543210", active: true },
    { id: "wa-2", label: "Backup", value: "917012345678", active: false }
  ]);
  assert.equal(r.ok, true);
  assert.equal(r.value.length, 2);
});

test("validateWhatsappNumbers rejects invalid prefixes, lengths, or wrong active count", () => {
  assert.equal(
    validateWhatsappNumbers([{ label: "Short", value: "9876543210", active: true }]).ok,
    false
  );
  assert.equal(
    validateWhatsappNumbers([{ label: "BadPrefix", value: "915876543210", active: true }]).ok,
    false
  );
  assert.equal(
    validateWhatsappNumbers([{ label: "NoneActive", value: "919876543210", active: false }]).ok,
    false
  );
  assert.equal(
    validateWhatsappNumbers([
      { label: "A", value: "919876543210", active: true },
      { label: "B", value: "918876543210", active: true }
    ]).ok,
    false
  );
});

test("validateUpiAccounts & validateQrDataUrl accept PNG/JPEG/WebP and reject SVG or >150KB", () => {
  const tinyPng =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  const okRes = validateUpiAccounts([
    { id: "u1", label: "PhonePe", upiId: "owner.studio@ybl", payeeName: "Akshar Studio", qrDataUrl: tinyPng, active: true }
  ]);
  assert.equal(okRes.ok, true);

  // Reject SVG data URL
  const svgQr = "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=";
  assert.equal(validateQrDataUrl(svgQr).ok, false);

  // Reject > 150 KB base64 payload (~205,000 base64 chars -> ~153 KB)
  const hugePng = "data:image/png;base64," + "A".repeat(205000);
  assert.equal(validateQrDataUrl(hugePng).ok, false);

  // Reject malformed UPI ID
  assert.equal(
    validateUpiAccounts([
      { label: "Bad", upiId: "not-a-upi", payeeName: "Akshar Studio", active: true }
    ]).ok,
    false
  );
});

test("validateRates accepts config.js RATES and rejects invalid orderings", () => {
  assert.equal(validateRates(RATES).ok, true);

  const badNotes = structuredClone(RATES);
  badNotes.notes.clean = 50;
  badNotes.notes.heavy = 40;
  assert.equal(validateRates(badNotes).ok, false);

  const badBundles = structuredClone(RATES);
  badBundles.mcq.bundles = [
    { upTo: 50, price: 250 },
    { upTo: 50, price: 330 },
    { upTo: 100, price: 400 }
  ];
  assert.equal(validateRates(badBundles).ok, false);

  const badTest = structuredClone(RATES);
  badTest.test.min = 400;
  badTest.test.max4Pages = 300;
  assert.equal(validateRates(badTest).ok, false);
});

test("validateSamples accepts config.js SAMPLES and rejects unsafe paths/IDs", () => {
  assert.equal(validateSamples(SAMPLES).ok, true);

  const badId = structuredClone(SAMPLES);
  badId[0].id = "History_MCQ";
  assert.equal(validateSamples(badId).ok, false);

  const badPath = structuredClone(SAMPLES);
  badPath[0].pages = ["javascript:alert(1)"];
  assert.equal(validateSamples(badPath).ok, false);

  const traversal = structuredClone(SAMPLES);
  traversal[0].pages = ["/assets/../secret.txt"];
  assert.equal(validateSamples(traversal).ok, false);

  const tooManyPages = structuredClone(SAMPLES);
  tooManyPages[0].pages = Array.from({ length: 13 }, (_, i) => `/assets/samples/p${i}.jpg`);
  assert.equal(validateSamples(tooManyPages).ok, false);
});

test("validateOwner and validateFeatures enforce types and limits", () => {
  assert.equal(
    validateOwner({ name: "Shivraj", city: "Patna", phone: "", tagline: { hi: "hi", en: "en" } }).ok,
    true
  );
  assert.equal(
    validateOwner({ name: "x".repeat(81), city: "Patna" }).ok,
    false
  );
  const f = validateFeatures({ statusLookup: 1, formUpload: 0 });
  assert.equal(f.ok, true);
  assert.deepEqual(f.value, { statusLookup: true, formUpload: false });
});

test("verifyPassword validates scrypt hashes with timingSafeEqual", () => {
  const pw = "StrongOwnerPass!2026";
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  const hash = `scrypt$16384$${salt.toString("hex")}$${derived.toString("hex")}`;

  assert.equal(verifyPassword(pw, hash), true);
  assert.equal(verifyPassword("WrongPass!2026", hash), false);
  assert.equal(verifyPassword(pw, "plain$text$hash"), false);
});

test("createSessionCookie & verifySessionCookie validate HMAC and reject tampering", () => {
  const secret = "test-session-secret-32-bytes-minimum-key";
  const setCookie = createSessionCookie(secret);
  assert.ok(setCookie.includes("HttpOnly"));
  assert.ok(setCookie.includes("Secure"));
  assert.ok(setCookie.includes("SameSite=Strict"));

  const cookiePair = setCookie.split(";")[0];
  assert.equal(verifySessionCookie({ headers: { cookie: cookiePair } }, secret), true);
  assert.equal(verifySessionCookie({ headers: { cookie: cookiePair } }, "wrong-secret"), false);
  assert.equal(
    verifySessionCookie({ headers: { cookie: `${cookiePair.slice(0, -2)}00` } }, secret),
    false
  );
});

test("maskAuditDetail masks WhatsApp and UPI values to last 4 chars", () => {
  const waMasked = maskAuditDetail("contact.whatsappNumbers", [
    { label: "Main", value: "919876543210", active: true }
  ]);
  assert.equal(waMasked.items[0].value, "***3210");

  const upiMasked = maskAuditDetail("payment.upiAccounts", [
    { label: "Main", upiId: "akshar.real@ybl", active: true, qrDataUrl: "data:image/png;base64,abc" }
  ]);
  assert.equal(upiMasked.items[0].upiId, "***@ybl");
  assert.equal(upiMasked.items[0].hasQr, true);
});

console.log(`\n${passed} validator & auth tests passed.`);
