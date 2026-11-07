import test from "node:test";
import assert from "node:assert/strict";
import { detectPaletteRoles, swapPaletteForInverted } from "./kit-style-roles.mjs";

const INVERTED = `.scene{background:var(--ink);color:var(--paper)}`;
const NORMAL = `.scene{background:var(--paper);color:var(--ink)}`;

test("kit quy ước ngược -> inverted", () => {
  const r = detectPaletteRoles([{ file: "a.css", text: INVERTED }]);
  assert.equal(r.bgVar, "ink");
  assert.equal(r.fgVar, "paper");
  assert.equal(r.inverted, true);
});

test("kit quy ước thường -> không đảo", () => {
  const r = detectPaletteRoles([{ file: "a.css", text: NORMAL }]);
  assert.equal(r.bgVar, "paper");
  assert.equal(r.fgVar, "ink");
  assert.equal(r.inverted, false);
});

test("chỉ đảo khi cả hai đầu cùng ngược", () => {
  const mixed = `.scene{background:var(--ink)} .card{background:var(--paper)} .t{color:var(--ink)}`;
  const r = detectPaletteRoles([{ file: "a.css", text: mixed }]);
  assert.equal(r.inverted, false);
});

test("hoà phiếu giữa 2 stylesheet -> null, không đoán", () => {
  const a = `.scene{background:var(--ink);color:var(--paper)}`;
  const b = `.scene{background:var(--paper);color:var(--ink)}`;
  const r = detectPaletteRoles([{ file: "a.css", text: a }, { file: "b.css", text: b }]);
  assert.equal(r.inverted, false);
  assert.equal(r.bgVar, null);
});

test("không có khai báo màu -> null, không đảo", () => {
  const r = detectPaletteRoles([{ file: "a.css", text: ".x{margin:0}" }]);
  assert.equal(r.bgVar, null);
  assert.equal(r.fgVar, null);
  assert.equal(r.inverted, false);
});

test("bỏ qua color-mix và gradient khi đếm", () => {
  const noisy = `.a{background:color-mix(in srgb,var(--ink) 10%,white)} .b{background:var(--ink)} .c{color:var(--paper)}`;
  const r = detectPaletteRoles([{ file: "a.css", text: noisy }]);
  assert.equal(r.votes.bg.ink, 1);
});

test("swapPaletteForInverted đảo paper/ink, giữ accent", () => {
  const out = swapPaletteForInverted(
    { paper: "#0a0a0b", ink: "#f2f2f3", accent: "#ff5b3a" },
    { inverted: true },
  );
  assert.deepEqual(out, { paper: "#f2f2f3", ink: "#0a0a0b", accent: "#ff5b3a", swapped: true });
});
