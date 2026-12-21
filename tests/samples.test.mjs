import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SAMPLES, TEMPLATES } from "../config.js";
import { normalizeSample } from "../src/settings.js";
import { validateSamples } from "../api/_lib/validate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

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

console.log("Running sample asset & schema tests...\n");

test("SAMPLES is non-empty and IDs match TEMPLATES exactly", () => {
  assert.ok(Array.isArray(SAMPLES) && SAMPLES.length > 0, "SAMPLES must be a non-empty array");
  const sampleIds = SAMPLES.map((s) => s.id);
  assert.deepEqual(sampleIds, TEMPLATES, "SAMPLES IDs must match TEMPLATES 1-to-1");
});

test("Every sample satisfies multi-page schema and validator", () => {
  const res = validateSamples(SAMPLES);
  assert.equal(res.ok, true, `validateSamples failed: ${res.error || ""}`);
  for (const s of SAMPLES) {
    assert.ok(Array.isArray(s.pages) && s.pages.length >= 1, `${s.id}: pages must have >= 1 entry`);
    assert.ok(Array.isArray(s.before), `${s.id}: before must be an array`);
    assert.equal(s.pageCount, s.pages.length, `${s.id}: pageCount must equal pages.length`);
    assert.ok(typeof s.thumb === "string" && s.thumb.length > 0, `${s.id}: thumb must be set`);
  }
});

test("Every sample image path is lowercase and exists on disk", () => {
  for (const s of SAMPLES) {
    const paths = [s.thumb, ...s.before, ...s.pages];
    for (const p of paths) {
      assert.equal(p, p.toLowerCase(), `${s.id}: path "${p}" must be lowercase`);
      if (p.startsWith("/assets/")) {
        const diskPath = path.join(repoRoot, p.replace(/^\//, ""));
        assert.ok(fs.existsSync(diskPath), `${s.id}: file not found on disk: ${p}`);
      }
    }
  }
});

test("normalizeSample preserves multi-page samples", () => {
  const multi = {
    id: "bio-notes",
    title: { hi: "जीव विज्ञान", en: "Biology Notes" },
    tags: ["hi"],
    pageCount: 3,
    thumb: "/assets/samples/bio-thumb.jpg",
    before: ["/assets/samples/bio-b1.jpg"],
    pages: [
      "/assets/samples/bio-p1.jpg",
      "/assets/samples/bio-p2.jpg",
      "/assets/samples/bio-p3.jpg"
    ],
    description: { hi: "विवरण", en: "Desc" }
  };
  const out = normalizeSample(multi);
  assert.equal(out.id, "bio-notes");
  assert.equal(out.pageCount, 3);
  assert.deepEqual(out.before, ["/assets/samples/bio-b1.jpg"]);
  assert.equal(out.pages.length, 3);
  assert.equal(out.thumb, "/assets/samples/bio-thumb.jpg");
  assert.equal(out.after, "/assets/samples/bio-p1.jpg");
});

test("normalizeSample upgrades legacy scalar { before, after } shape", () => {
  const legacy = {
    id: "old-sample",
    title: { hi: "पुराना", en: "Old" },
    tags: ["en"],
    before: "/assets/samples/old-before.jpg",
    after: "/assets/samples/old-after.jpg",
    description: { hi: "हिन्दी", en: "English" }
  };
  const out = normalizeSample(legacy);
  assert.deepEqual(out.before, ["/assets/samples/old-before.jpg"]);
  assert.deepEqual(out.pages, ["/assets/samples/old-after.jpg"]);
  assert.equal(out.pageCount, 1);
  assert.equal(out.thumb, "/assets/samples/old-after.jpg");
});

console.log(`\n${passed} sample tests passed.`);
