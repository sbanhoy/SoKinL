// Test nhóm H: Ops / Live / Security. Kiểm hợp đồng số lượng và shape criterion
// theo Task 2: không khai id, ref phải tồn tại trong repo, probe.kind hợp lệ.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { criteria } from "./h-ops.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../../..");
const VALID_KINDS = new Set(["http", "cli", "file", "node", "test", "compose"]);
const PRIOS = new Set(["P0", "P1", "P2"]);

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const count = (prio) => criteria.filter((c) => c.prio === prio).length;

// Probe cần mạng: kiểu http, hoặc cli có gọi fetch( trong mã.
const needsNetwork = (criterion) => {
  const probe = criterion.probe || {};
  if (probe.kind === "http") return true;
  if (probe.kind === "cli" && Array.isArray(probe.args)) return probe.args.join(" ").includes("fetch(");
  if (probe.kind === "compose" && Array.isArray(probe.probes)) return probe.probes.some((p) => needsNetwork({ probe: p }));
  return false;
};

test("nhóm H đúng 70 tiêu chí", () => {
  assert.ok(Array.isArray(criteria));
  assert.equal(criteria.length, 70);
});

test("nhóm H đúng 15 P0, 39 P1, 16 P2", () => {
  assert.equal(count("P0"), 15);
  assert.equal(count("P1"), 39);
  assert.equal(count("P2"), 16);
});

test("mọi tiêu chí có prio hợp lệ, không khai id tay", () => {
  for (const criterion of criteria) {
    assert.ok(PRIOS.has(criterion.prio), `prio lạ: ${criterion.prio}`);
    assert.equal(criterion.id, undefined, "không được khai id, assembler gán");
    assert.ok(criterion.readonly === undefined || typeof criterion.readonly === "boolean");
  }
});

test("mọi probe.kind hợp lệ và đủ trường bắt buộc", () => {
  for (const criterion of criteria) {
    const probe = criterion.probe;
    assert.ok(probe && typeof probe === "object", `thiếu probe: ${criterion.title}`);
    assert.ok(VALID_KINDS.has(probe.kind), `kind lạ: ${probe.kind}`);
    if (probe.kind === "file") assert.equal(typeof probe.path, "string");
    if (probe.kind === "cli") {
      assert.equal(typeof probe.cmd, "string");
      assert.ok(Array.isArray(probe.args), `cli phải dùng mảng args: ${criterion.title}`);
      assert.equal(typeof probe.expectExit, "number");
    }
    if (probe.kind === "http") assert.equal(typeof probe.path, "string");
    if (probe.kind === "node") assert.equal(typeof probe.module, "string");
    if (probe.kind === "test") assert.equal(typeof probe.file, "string");
    if (probe.kind === "compose") assert.ok(Array.isArray(probe.probes) && probe.probes.length > 0);
  }
});

test("mọi ref trỏ file tồn tại trong repo", () => {
  for (const criterion of criteria) {
    assert.equal(typeof criterion.ref, "string", `thiếu ref: ${criterion.title}`);
    assert.ok(existsSync(path.resolve(REPO_ROOT, criterion.ref)), `ref không tồn tại: ${criterion.ref}`);
  }
});

test("title tiếng Việt rõ nghĩa, không emoji, không em-dash", () => {
  for (const criterion of criteria) {
    const title = String(criterion.title || "");
    assert.ok(title.trim().length >= 8, `title quá ngắn: ${title}`);
    assert.ok(!title.includes("\u2014"), `title có em-dash: ${title}`);
    assert.ok(!EMOJI.test(title), `title có emoji: ${title}`);
  }
});

test("không có title trùng nhau (chống tiêu chí độn)", () => {
  const seen = new Map();
  for (const criterion of criteria) {
    const key = String(criterion.title).trim().toLowerCase();
    assert.ok(!seen.has(key), `title trùng: ${criterion.title}`);
    seen.set(key, true);
  }
});

test("phần lớn tiêu chí chấm được khi offline", () => {
  const online = criteria.filter(needsNetwork).length;
  assert.ok(online / criteria.length <= 0.25, `quá nhiều probe cần mạng: ${online}/${criteria.length}`);
});
