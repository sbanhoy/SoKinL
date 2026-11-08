// Test hợp đồng nhóm F (Pipeline & Render): đúng 90 tiêu chí, đúng 30 P0 / 42 P1 / 18 P2.
// Mọi ref phải trỏ file có thật trong repo (tính từ gốc workspace), id do assembler gán.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";

import { criteria } from "./f-pipeline.mjs";
import { REPO_ROOT, CONTRACT } from "../qc-criteria.mjs";

const VALID_KINDS = new Set(["http", "cli", "file", "node", "test", "compose"]);
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;

test("nhóm F có đúng 90 tiêu chí theo hợp đồng", () => {
  assert.equal(criteria.length, 90);
  assert.equal(criteria.length, CONTRACT.perGroup.F);
});

test("nhóm F đúng 30 P0, 42 P1, 18 P2", () => {
  const count = (prio) => criteria.filter((c) => c.prio === prio).length;
  assert.equal(count("P0"), 30);
  assert.equal(count("P1"), 42);
  assert.equal(count("P2"), 18);
  assert.equal(count("P0"), CONTRACT.p0PerGroup.F);
  assert.equal(count("P1"), CONTRACT.p1PerGroup.F);
  assert.equal(count("P2"), CONTRACT.p2PerGroup.F);
  assert.equal(count("P0") + count("P1") + count("P2"), criteria.length);
});

test("không khai id tay, chỉ dùng ba mức ưu tiên hợp lệ", () => {
  for (const c of criteria) {
    assert.equal(Object.hasOwn(c, "id"), false, `tiêu chí khai tay id: ${c.title}`);
    assert.ok(["P0", "P1", "P2"].includes(c.prio), `prio lạ: ${c.prio}`);
    if (Object.hasOwn(c, "readonly")) assert.equal(c.readonly, false, `readonly chỉ được false: ${c.title}`);
  }
});

test("title tiếng Việt, đủ dài, không emoji, không em-dash", () => {
  for (const c of criteria) {
    assert.equal(typeof c.title, "string");
    assert.ok(c.title.trim().length > 8, `title quá ngắn: ${c.title}`);
    assert.equal(c.title.includes("\n"), false, `title xuống dòng: ${c.title}`);
    assert.equal(EMOJI.test(c.title), false, `title có emoji: ${c.title}`);
    assert.equal(c.title.includes("\u2014"), false, `title có em-dash: ${c.title}`);
    assert.equal(c.title.includes("\u2013"), false, `title có en-dash: ${c.title}`);
  }
});

test("title không trùng nhau", () => {
  const seen = new Map();
  for (const c of criteria) {
    assert.equal(seen.has(c.title), false, `title trùng: ${c.title}`);
    seen.set(c.title, true);
  }
});

test("probe.kind hợp lệ và đủ trường bắt buộc cho từng kiểu", () => {
  for (const c of criteria) {
    const probe = c.probe;
    assert.ok(probe && typeof probe === "object", `thiếu probe: ${c.title}`);
    assert.ok(VALID_KINDS.has(probe.kind), `kind lạ (${probe.kind}): ${c.title}`);
    assert.notEqual(probe.heavy, true, `nhóm F không dùng probe nặng: ${c.title}`);
    if (probe.kind === "file") assert.ok(probe.path, `file probe thiếu path: ${c.title}`);
    if (probe.kind === "cli") {
      assert.ok(probe.cmd, `cli probe thiếu cmd: ${c.title}`);
      assert.ok(Array.isArray(probe.args), `cli probe thiếu args mảng: ${c.title}`);
    }
    if (probe.kind === "http") assert.ok(probe.path, `http probe thiếu path: ${c.title}`);
    if (probe.kind === "node") {
      assert.ok(probe.module, `node probe thiếu module: ${c.title}`);
      assert.ok(probe.fn, `node probe thiếu fn: ${c.title}`);
    }
    if (probe.kind === "test") assert.ok(probe.file, `test probe thiếu file: ${c.title}`);
    if (probe.kind === "compose") {
      assert.ok(Array.isArray(probe.probes) && probe.probes.length >= 2, `compose cần từ 2 probe con: ${c.title}`);
      for (const child of probe.probes) assert.ok(VALID_KINDS.has(child.kind), `compose con kind lạ: ${c.title}`);
    }
  }
});

test("ref trỏ file có thật trong repo, đường dẫn tương đối", () => {
  for (const c of criteria) {
    assert.equal(typeof c.ref, "string", `thiếu ref: ${c.title}`);
    assert.ok(c.ref.length > 0, `ref rỗng: ${c.title}`);
    assert.equal(path.isAbsolute(c.ref), false, `ref tuyệt đối: ${c.title}`);
    assert.equal(c.ref.startsWith("~"), false, `ref ngoài repo: ${c.title}`);
    assert.equal(c.ref.includes(".."), false, `ref thoát repo: ${c.title}`);
    assert.ok(existsSync(path.resolve(REPO_ROOT, c.ref)), `ref không tồn tại (${c.ref}): ${c.title}`);
  }
});

test("dùng đủ sáu kiểu probe và mọi kiểu đều có mặt", () => {
  const kinds = new Set(criteria.map((c) => c.probe.kind));
  for (const kind of VALID_KINDS) assert.ok(kinds.has(kind), `nhóm F thiếu kiểu probe ${kind}`);
});

test("phủ đủ mười gia đình nội dung bắt buộc của nhóm F", () => {
  const refs = criteria.map((c) => c.ref).join(" ");
  for (const needle of [
    "sokinl-ai/app/preflight.mjs",
    "sokinl-ai/app/tools/simple-draft.mjs",
    "sokinl-ai/app/server.mjs",
    "sokinl-ai/app/job-journal.mjs",
    "sokinl-ai/app/jobs.mjs",
    "sokinl-ai/app/error-map.mjs",
    "tools/gsap-gate/check.mjs",
    "tools/power-gate.mjs",
  ]) {
    assert.ok(refs.includes(needle), `thiếu gia đình nội dung: ${needle}`);
  }
  const titles = criteria.map((c) => c.title).join(" ");
  for (const needle of ["preflight", "simple-draft", "refine-script", "journal", "resume", "lock", "gsap-gate", "power-gate", "error-map"]) {
    assert.ok(titles.includes(needle), `thiếu chủ đề trong title: ${needle}`);
  }
});

test("có ít nhất 8 tiêu chí P0 chạy offline (không phụ thuộc studio)", () => {
  const offlineP0 = criteria.filter(
    (c) => c.prio === "P0" && ["file", "cli", "node", "test", "compose"].includes(c.probe.kind)
  );
  assert.ok(offlineP0.length >= 8, `chỉ có ${offlineP0.length} P0 chạy offline`);
});
