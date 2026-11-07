// tools/kit-style-pixels.test.mjs — luật quyết định của cổng pixel (Task 3, plan 2026-11-07).
// Bốn ca chuẩn: style tối đúng hướng, style tối lật ngược, đổi quá ít, style sáng đúng hướng.
import test from "node:test";
import assert from "node:assert/strict";
import { decideVerdict } from "./kit-style-pixels.mjs";

test("style toi, frame toi di -> PASS", () => {
  const r = decideVerdict({ beforeLums: [0.64, 0.7, 0.6], afterLums: [0.15, 0.2, 0.18], styleDark: true });
  assert.equal(r.verdict, "PASS");
});

test("style toi, frame sang len -> INVERTED", () => {
  const r = decideVerdict({ beforeLums: [0.12, 0.1, 0.13], afterLums: [0.9, 0.92, 0.88], styleDark: true });
  assert.equal(r.verdict, "INVERTED");
});

test("doi qua it -> NO-EFFECT", () => {
  const r = decideVerdict({ beforeLums: [0.61, 0.6, 0.62], afterLums: [0.61, 0.6, 0.605], styleDark: true });
  assert.equal(r.verdict, "NO-EFFECT");
});

test("style sang, frame sang len -> PASS", () => {
  const r = decideVerdict({ beforeLums: [0.2, 0.25, 0.22], afterLums: [0.8, 0.85, 0.82], styleDark: false });
  assert.equal(r.verdict, "PASS");
});
