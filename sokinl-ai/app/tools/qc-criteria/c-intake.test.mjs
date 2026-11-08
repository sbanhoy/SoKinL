// Test nhóm C — Cổng Bước 1 (intake). Khoá hợp đồng số lượng và giữ nguyên hai FAIL trung thực.
// id do assembler gán (qc-criteria.mjs), file này KHÔNG được khai id tay.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { criteria } from "./c-intake.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// qc-criteria -> tools -> app -> sokinl-ai -> gốc workspace
const REPO_ROOT = path.resolve(HERE, "../../../..");
const KINDS = new Set(["http", "cli", "file", "node", "test", "compose"]);

const countPrio = (prio) => criteria.filter((c) => c.prio === prio).length;

test("nhóm C: đúng 70 tiêu chí", () => {
  assert.equal(criteria.length, 70);
});

test("nhóm C: đúng 38 P0, 24 P1, 8 P2", () => {
  assert.equal(countPrio("P0"), 38, "P0");
  assert.equal(countPrio("P1"), 24, "P1");
  assert.equal(countPrio("P2"), 8, "P2");
});

test("nhóm C: không khai id tay, prio chỉ là P0/P1/P2", () => {
  for (const c of criteria) {
    assert.equal(c.id, undefined, "không được tự gán id");
    assert.ok(["P0", "P1", "P2"].includes(c.prio), `prio lạ: ${c.prio}`);
  }
});

test("nhóm C: title tiếng Việt, đủ dài, không emoji, không em-dash", () => {
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/u;
  for (const c of criteria) {
    assert.equal(typeof c.title, "string");
    assert.ok(c.title.trim().length >= 8, `title quá ngắn: ${c.title}`);
    assert.ok(!c.title.includes("\u2014"), `title có em-dash: ${c.title}`);
    assert.ok(!emoji.test(c.title), `title có emoji: ${c.title}`);
    assert.ok(c.title.trim() === c.title, `title có khoảng trắng thừa: ${c.title}`);
  }
});

test("nhóm C: probe.kind hợp lệ và đúng shape theo kiểu", () => {
  for (const c of criteria) {
    const p = c.probe;
    assert.ok(p && typeof p === "object", `${c.title} thiếu probe`);
    assert.ok(KINDS.has(p.kind), `${c.title}: kind ${p.kind} không hợp lệ`);
    if (p.kind === "file") {
      assert.equal(typeof p.path, "string", `${c.title}: file thiếu path`);
      assert.ok(typeof p.match === "string" && p.match.length > 0, `${c.title}: file thiếu match`);
      if (p.count !== undefined) assert.ok(Number.isInteger(p.count) && p.count >= 0, `${c.title}: count phải là số nguyên >= 0`);
    } else if (p.kind === "http") {
      assert.ok(typeof p.path === "string" && p.path.startsWith("/"), `${c.title}: http path phải bắt đầu bằng /`);
      assert.equal(typeof p.method, "string", `${c.title}: http thiếu method`);
      assert.ok(p.expect && typeof p.expect === "object", `${c.title}: http thiếu expect`);
      assert.equal(typeof p.expect.status, "number", `${c.title}: http expect.status phải là số`);
    } else if (p.kind === "node") {
      assert.equal(typeof p.module, "string", `${c.title}: node thiếu module`);
      assert.equal(typeof p.fn, "string", `${c.title}: node thiếu fn`);
      assert.ok(Array.isArray(p.args), `${c.title}: node thiếu args`);
      assert.ok(p.expect && typeof p.expect === "object", `${c.title}: node thiếu expect`);
    } else if (p.kind === "test") {
      assert.equal(typeof p.file, "string", `${c.title}: test thiếu file`);
    } else if (p.kind === "compose") {
      assert.ok(Array.isArray(p.probes) && p.probes.length >= 2, `${c.title}: compose cần >= 2 probe con`);
      for (const child of p.probes) assert.ok(KINDS.has(child.kind), `${c.title}: probe con kind ${child.kind}`);
    } else if (p.kind === "cli") {
      assert.equal(typeof p.cmd, "string", `${c.title}: cli thiếu cmd`);
    }
  }
});

test("nhóm C: ref là đường dẫn tương đối có thật trong repo", () => {
  for (const c of criteria) {
    assert.equal(typeof c.ref, "string", `${c.title}: thiếu ref`);
    assert.ok(!path.isAbsolute(c.ref), `${c.title}: ref phải tương đối, đang là ${c.ref}`);
    assert.ok(!c.ref.startsWith("~"), `${c.title}: ref không được trỏ ra ngoài repo`);
    const abs = path.resolve(REPO_ROOT, c.ref);
    assert.ok(existsSync(abs), `${c.title}: ref không tồn tại (${c.ref})`);
    assert.ok(statSync(abs).size > 0, `${c.title}: ref rỗng (${c.ref})`);
  }
});

test("nhóm C: chấm cả hai bề mặt intake và ghi rõ file trong title", () => {
  const titles = criteria.map((c) => c.title);
  for (const [i, t] of titles.entries()) {
    assert.ok(/\.(html|js|mjs)\b/.test(t), `tiêu chí ${i + 1} phải ghi rõ file trong title: ${t}`);
  }
  assert.ok(titles.some((t) => t.includes("index.html")), "thiếu tiêu chí cho web/index.html");
  assert.ok(titles.some((t) => t.includes("simple.js")), "thiếu tiêu chí cho web/simple.js");
  assert.ok(titles.some((t) => t.includes("studio-3d-live.html")), "thiếu tiêu chí cho studio-3d-live.html");
  assert.ok(titles.some((t) => t.includes("studio-3d-live.js")), "thiếu tiêu chí cho studio-3d-live.js");
  // #say/#go của bề mặt một câu nằm trong studio-3d-live.js; index.html dùng #prompt/#start-form.
  assert.ok(titles.some((t) => t.includes("#say") && t.includes("#go")), "thiếu tiêu chí #say/#go");
  assert.ok(titles.some((t) => t.includes("#wsBuild")), "thiếu tiêu chí #wsBuild");
});

test("nhóm C: giữ nguyên hai FAIL trung thực, không được làm mềm", () => {
  // 1. kit không tồn tại phải bị từ chối: hiện server route ngầm và trả 200.
  const kitGuard = criteria.filter((c) => c.probe.kind === "file" && c.probe.path === "sokinl-ai/app/server.mjs" && c.prio === "P0");
  assert.ok(
    kitGuard.some((c) => /!KITS/.test(c.probe.match) && /body\\?\.kit/.test(c.probe.match) && c.probe.count === 1),
    "thiếu tiêu chí P0 đòi server.mjs từ chối kit không tồn tại",
  );
  const kitFallback = criteria.find((c) => c.probe.kind === "file" && c.probe.path === "sokinl-ai/app/server.mjs" && c.probe.count === 0);
  assert.ok(kitFallback, "thiếu tiêu chí đòi bỏ route ngầm cho kit lạ");
  assert.ok(/const pickedKit = KITS/.test(kitFallback.probe.match), "tiêu chí route ngầm phải trỏ đúng biểu thức pickedKit");
  // 2. product phải bắt buộc cho kit bán hàng: UI còn ghi "(không bắt buộc)".
  const productLabel = criteria.find(
    (c) => c.probe.kind === "file" && c.probe.path === "sokinl-ai/web/studio-3d-live.js" && c.probe.count === 0 && /không bắt buộc/.test(c.probe.match),
  );
  assert.ok(productLabel, "thiếu tiêu chí đòi bỏ nhãn (không bắt buộc) của product");
  assert.equal(productLabel.prio, "P0", "FAIL trung thực về product phải ở mức P0");
  const wsNameRequired = criteria.find((c) => c.probe.kind === "file" && /wsName/.test(c.probe.match) && /required/.test(c.probe.match));
  assert.ok(wsNameRequired, "thiếu tiêu chí đòi #wsName có required cho kit bán hàng");
});

test("nhóm C: có tiêu chí cho đường 400 rỗng và ideate đúng 3 thẻ", () => {
  const http400 = criteria.filter((c) => c.probe.kind === "http" && c.probe.path === "/api/quickstart" && c.probe.expect.status === 400);
  assert.ok(http400.length >= 3, `cần >= 3 probe HTTP chứng minh 400 khi rỗng, đang có ${http400.length}`);
  const ideate = criteria.filter((c) => c.probe.kind === "http" && c.probe.path === "/api/ideate");
  assert.ok(ideate.length >= 2, "cần probe HTTP cho /api/ideate");
  for (const c of ideate) {
    assert.equal(c.probe.pick, "ideationCards");
    assert.equal(c.probe.expect.len, 3, "ideate phải trả đúng 3 thẻ ý tưởng");
  }
});
