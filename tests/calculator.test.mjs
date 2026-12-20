import assert from "node:assert/strict";
import { RATES } from "../config.js";
import { estimate } from "../src/calculator.js";
import { normalizeIndianPhone, formatINR } from "../src/utils.js";

// 1. Notes 10 pages clean, standard -> ₹120
let r = estimate({ service: "notes", qty: 10, complexity: "clean", speed: "standard" }, RATES);
assert.equal(r.valid, true);
assert.equal(r.min, 120);
assert.equal(r.max, 120);

// 2. Notes 10 pages heavy, urgent -> ₹180 + ₹50 = ₹230
r = estimate({ service: "notes", qty: 10, complexity: "heavy", speed: "urgent" }, RATES);
assert.equal(r.valid, true);
assert.equal(r.min, 230);
assert.equal(r.max, 230);

// 3. Notes 10 pages unsure -> ₹120–₹180
r = estimate({ service: "notes", qty: 10, complexity: "unsure", speed: "standard" }, RATES);
assert.equal(r.valid, true);
assert.equal(r.min, 120);
assert.equal(r.max, 180);

// 4. Book from scratch: 20 pages clean -> ₹360; 5 pages -> ₹149 min
assert.equal(estimate({ service: "book", qty: 20, complexity: "clean", speed: "standard" }, RATES).min, 360);
assert.equal(estimate({ service: "book", qty: 5, complexity: "clean", speed: "standard" }, RATES).min, 149);

// 5. Custom Question Bank: 100 -> ₹119; 200 -> ₹219; 500 -> ₹499; 100 urgent -> ₹169
assert.equal(estimate({ service: "qbank", qty: 100, speed: "standard" }, RATES).min, 119);
assert.equal(estimate({ service: "qbank", qty: 200, speed: "standard" }, RATES).min, 219);
assert.equal(estimate({ service: "qbank", qty: 500, speed: "standard" }, RATES).min, 499);
assert.equal(estimate({ service: "qbank", qty: 100, speed: "urgent" }, RATES).min, 169);

// 6. MCQ 100 -> ₹99; 120 -> ₹139; 200 -> ₹179; 250 -> ₹219
assert.equal(estimate({ service: "mcq", qty: 100, speed: "standard" }, RATES).min, 99);
assert.equal(estimate({ service: "mcq", qty: 120, speed: "standard" }, RATES).min, 139);
assert.equal(estimate({ service: "mcq", qty: 200, speed: "standard" }, RATES).min, 179);
assert.equal(estimate({ service: "mcq", qty: 250, speed: "standard" }, RATES).min, 219);

// 7. Test paper 1 page -> ₹49 (min); 3 -> ₹75; 4 -> ₹99; 6 -> ₹150
r = estimate({ service: "test", qty: 1, speed: "standard" }, RATES);
assert.equal(r.min, 49);
assert.ok(r.note.includes("minimum"));
assert.equal(estimate({ service: "test", qty: 3, speed: "standard" }, RATES).min, 75);
assert.equal(estimate({ service: "test", qty: 4, speed: "standard" }, RATES).min, 99);
assert.equal(estimate({ service: "test", qty: 6, speed: "standard" }, RATES).min, 150);

// 8. Presentation / PPT: 10 slides -> ₹150; 4 slides -> ₹99 min
assert.equal(estimate({ service: "ppt", qty: 10, speed: "standard" }, RATES).min, 150);
assert.equal(estimate({ service: "ppt", qty: 4, speed: "standard" }, RATES).min, 99);

// 9. Poster: 1 design -> ₹79; 2 urgent -> ₹158 + ₹30 = ₹188
assert.equal(estimate({ service: "poster", qty: 1, speed: "standard" }, RATES).min, 79);
assert.equal(estimate({ service: "poster", qty: 2, speed: "urgent" }, RATES).min, 188);

// 10. Retainer 45 pages -> ₹699 (60 tier); 90 pages -> ₹999
r = estimate({ service: "retainer", qty: 45, speed: "standard" }, RATES);
assert.equal(r.min, 699);
assert.equal(r.packagePages, 60);
assert.equal(formatINR(r.min), "₹699");

r = estimate({ service: "retainer", qty: 90, speed: "urgent" }, RATES);
assert.equal(r.min, 999);
assert.ok(r.lines.some((l) => l.type === "priority_included"));

// 11. Invalid quantities -> no price
for (const bad of ["", 0, -5, 2.5, "abc", null, undefined]) {
  const badRes = estimate({ service: "notes", qty: bad }, RATES);
  assert.equal(badRes.valid, false);
  assert.equal(badRes.reason, "invalid_qty");
}

// 12. Over limits -> over_limit
r = estimate({ service: "notes", qty: 501 }, RATES);
assert.equal(r.valid, false);
assert.equal(r.reason, "over_limit");

// 13. Phone normalization
assert.equal(normalizeIndianPhone("+91 98765 43210"), "9876543210");
assert.equal(normalizeIndianPhone("09876543210"), "9876543210");
assert.equal(normalizeIndianPhone("9876543210"), "9876543210");
assert.equal(normalizeIndianPhone("1234567890"), null);

console.log("All 8-service calculator and utility acceptance tests passed!");
