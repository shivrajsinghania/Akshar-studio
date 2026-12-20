import assert from "node:assert/strict";
import { RATES } from "../config.js";
import { estimate } from "../src/calculator.js";
import { normalizeIndianPhone, formatINR } from "../src/utils.js";

// 1. Notes 10 pages clean, standard -> ₹300
let r = estimate({ service: "notes", qty: 10, complexity: "clean", speed: "standard" }, RATES);
assert.equal(r.valid, true);
assert.equal(r.min, 300);
assert.equal(r.max, 300);

// 2. Notes 10 pages heavy, urgent -> ₹400 + ₹100 = ₹500
r = estimate({ service: "notes", qty: 10, complexity: "heavy", speed: "urgent" }, RATES);
assert.equal(r.valid, true);
assert.equal(r.min, 500);
assert.equal(r.max, 500);

// 3. Notes 10 pages unsure -> ₹300–₹400
r = estimate({ service: "notes", qty: 10, complexity: "unsure", speed: "standard" }, RATES);
assert.equal(r.valid, true);
assert.equal(r.min, 300);
assert.equal(r.max, 400);

// 4. MCQ 100 -> ₹250; 120 -> ₹330; 200 -> ₹400; 250 -> ₹500
assert.equal(estimate({ service: "mcq", qty: 100, speed: "standard" }, RATES).min, 250);
assert.equal(estimate({ service: "mcq", qty: 120, speed: "standard" }, RATES).min, 330);
assert.equal(estimate({ service: "mcq", qty: 200, speed: "standard" }, RATES).min, 400);
assert.equal(estimate({ service: "mcq", qty: 250, speed: "standard" }, RATES).min, 500);

// 5. Test paper 1 page -> ₹150 (min); 3 -> ₹225; 4 -> ₹300; 6 -> ₹450
r = estimate({ service: "test", qty: 1, speed: "standard" }, RATES);
assert.equal(r.min, 150);
assert.ok(r.note.includes("minimum"));
assert.equal(estimate({ service: "test", qty: 3, speed: "standard" }, RATES).min, 225);
assert.equal(estimate({ service: "test", qty: 4, speed: "standard" }, RATES).min, 300);
assert.equal(estimate({ service: "test", qty: 6, speed: "standard" }, RATES).min, 450);

// 6. Retainer 45 pages -> ₹1,700 (60 tier); 90 pages -> ₹2,500
r = estimate({ service: "retainer", qty: 45, speed: "standard" }, RATES);
assert.equal(r.min, 1700);
assert.equal(r.packagePages, 60);
assert.equal(formatINR(r.min), "₹1,700");

r = estimate({ service: "retainer", qty: 90, speed: "urgent" }, RATES);
assert.equal(r.min, 2500);
assert.ok(r.lines.some((l) => l.type === "priority_included"));

// 7. Invalid quantities -> no price
for (const bad of ["", 0, -5, 2.5, "abc", null, undefined]) {
  const badRes = estimate({ service: "notes", qty: bad }, RATES);
  assert.equal(badRes.valid, false);
  assert.equal(badRes.reason, "invalid_qty");
}

// 8. Over limits -> over_limit
r = estimate({ service: "notes", qty: 501 }, RATES);
assert.equal(r.valid, false);
assert.equal(r.reason, "over_limit");

// 9. Phone normalization
assert.equal(normalizeIndianPhone("+91 98765 43210"), "9876543210");
assert.equal(normalizeIndianPhone("09876543210"), "9876543210");
assert.equal(normalizeIndianPhone("9876543210"), "9876543210");
assert.equal(normalizeIndianPhone("1234567890"), null);

console.log("All calculator and utility acceptance tests passed!");
