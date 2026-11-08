// Nhóm E — Ma trận kit: chốt hợp đồng số lượng 410/205/164/41 và chứng minh probe chạy thật.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { KITS } from "../../kits.mjs";
import { criteria, probeKit, KIT_CHECKS } from "./e-kits.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../../..");
const KIT_IDS = Object.keys(KITS);

const countOf = (list, prio) => list.filter((c) => c.prio === prio).length;
const kitOfTitle = (title) => (String(title).match(/^Kit ([a-z0-9-]+):/) || [])[1] || null;

test("nhóm E đúng hợp đồng số lượng: 410 tiêu chí, 205 P0, 164 P1, 41 P2", () => {
  assert.equal(KIT_IDS.length, 41, `registry phải có 41 kit, đang có ${KIT_IDS.length}`);
  assert.equal(criteria.length, 410);
  assert.equal(countOf(criteria, "P0"), 205);
  assert.equal(countOf(criteria, "P1"), 164);
  assert.equal(countOf(criteria, "P2"), 41);
  assert.equal(countOf(criteria, "P0") + countOf(criteria, "P1") + countOf(criteria, "P2"), 410);
});

test("mỗi kit trong KITS có đúng 10 tiêu chí, đủ 41 kit", () => {
  const perKit = new Map(KIT_IDS.map((id) => [id, 0]));
  for (const c of criteria) {
    const kit = kitOfTitle(c.title);
    assert.ok(kit, `title phải bắt đầu bằng "Kit <id>:": ${c.title}`);
    assert.ok(perKit.has(kit), `title nhắc kit lạ "${kit}": ${c.title}`);
    perKit.set(kit, perKit.get(kit) + 1);
  }
  for (const [id, n] of perKit) assert.equal(n, 10, `kit ${id} có ${n}/10 tiêu chí`);
  assert.equal(perKit.size, 41);
});

test("mỗi kit có đúng 5 P0, 4 P1, 1 P2 và đủ 10 phép chấm khác nhau", () => {
  const byKit = new Map(KIT_IDS.map((id) => [id, []]));
  for (const c of criteria) byKit.get(kitOfTitle(c.title)).push(c);
  for (const [id, list] of byKit) {
    assert.equal(list.filter((c) => c.prio === "P0").length, 5, `kit ${id}: số P0 sai`);
    assert.equal(list.filter((c) => c.prio === "P1").length, 4, `kit ${id}: số P1 sai`);
    assert.equal(list.filter((c) => c.prio === "P2").length, 1, `kit ${id}: số P2 sai`);
    const checks = list.map((c) => probeCheckOf(c)).filter(Boolean);
    assert.equal(new Set(checks).size, 10, `kit ${id}: 10 tiêu chí phải chấm 10 phép khác nhau (${checks.join(",")})`);
  }
  assert.deepEqual([...KIT_CHECKS].sort(), ["aspect", "catalog", "g3", "inputs", "playbook", "quickActions", "resolve", "style", "styleDefault", "voice"]);
});

function probeCheckOf(c) {
  const code = c?.probe?.args?.[2] || "";
  const m = code.match(/probeKit\("([a-z0-9-]+)", "([A-Za-z0-9]+)"\)/);
  return m ? m[2] : null;
}

test("shape tiêu chí hợp lệ: prio, title, probe, ref, không có id, không emoji, không em-dash", () => {
  const kinds = new Set(["http", "cli", "file", "node", "test", "compose"]);
  const titles = new Set();
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
  for (const c of criteria) {
    assert.ok(["P0", "P1", "P2"].includes(c.prio), `prio sai: ${c.prio}`);
    assert.equal(c.id, undefined, `ghi tay id là sai: ${c.title}`);
    assert.equal(typeof c.title, "string");
    assert.ok(c.title.trim().length >= 8, `title quá ngắn: ${c.title}`);
    assert.ok(!emoji.test(c.title), `title có emoji: ${c.title}`);
    assert.ok(!c.title.includes("\u2014"), `title có em-dash: ${c.title}`);
    assert.ok(!titles.has(c.title), `title trùng: ${c.title}`);
    titles.add(c.title);
    assert.ok(kinds.has(c.probe?.kind), `probe.kind sai: ${c.probe?.kind}`);
    assert.equal(typeof c.ref, "string");
    assert.ok(c.ref.length > 0, `thiếu ref: ${c.title}`);
    assert.notEqual(c.readonly, true, `probe nhóm E chỉ đọc, không được khai readonly: false ngược nghĩa: ${c.title}`);
  }
});

test("mọi ref trỏ file có thật trong repo, tính từ gốc workspace", () => {
  for (const c of criteria) {
    const p = path.resolve(REPO_ROOT, c.ref);
    assert.ok(fs.existsSync(p), `ref không tồn tại: ${c.ref} (${c.title})`);
    assert.ok(fs.statSync(p).isFile(), `ref không phải file: ${c.ref}`);
    assert.ok(!path.isAbsolute(c.ref), `ref phải tương đối: ${c.ref}`);
  }
});

test("probe là cli node chạy được, có expectExit 0 và marker PASS", () => {
  for (const c of criteria) {
    assert.equal(c.probe.kind, "cli", `probe phải là cli: ${c.title}`);
    assert.equal(c.probe.cmd, "node");
    assert.equal(c.probe.args[0], "--input-type=module");
    assert.equal(c.probe.args[1], "-e");
    assert.match(c.probe.args[2], /import \{ probeKit \} from "file:\/\//);
    assert.equal(c.probe.expectExit, 0);
    assert.equal(c.probe.stdoutMatch, "PASS");
  }
});

test("probeKit chấm đúng trên catalog thật: kit farm đạt cả 10 phép", () => {
  for (const check of KIT_CHECKS) {
    const r = probeKit("farm", check);
    assert.equal(typeof r.ok, "boolean", `probeKit trả ok kiểu lạ ở ${check}`);
    assert.equal(typeof r.evidence, "string");
    assert.ok(r.evidence.length > 0);
    assert.equal(r.ok, true, `kit farm phải đạt ${check}: ${r.evidence}`);
  }
});

test("probeKit không giả pass: kit lạ và phép chấm lạ đều fail", () => {
  assert.equal(probeKit("khong-co-kit-nay", "catalog").ok, false);
  assert.equal(probeKit("farm", "khong-co-phep-cham-nay").ok, false);
});

test("G3 là bằng chứng thật: kit có mẫu đạt, kit chưa có mẫu fail", () => {
  const farmG3 = probeKit("farm", "g3");
  assert.equal(farmG3.ok, true, farmG3.evidence);
  assert.match(farmG3.evidence, /mp4/);
  assert.match(farmG3.evidence, /qc\.json/);

  const missing = KIT_IDS.filter((id) => !probeKit(id, "g3").ok);
  assert.ok(missing.length > 0, "phải còn kit chưa có mẫu G3 thì probe mới chứng minh được nó không giả pass");
  const r = probeKit(missing[0], "g3");
  assert.equal(r.ok, false);
  assert.match(r.evidence, /mp4|qc\.json/);
});

test("chạy thật một probe qua spawn: exit 0 và in PASS", () => {
  const c = criteria.find((x) => kitOfTitle(x.title) === "farm" && probeCheckOf(x) === "catalog");
  assert.ok(c, "phải có tiêu chí catalog của kit farm");
  const r = spawnSync(c.probe.cmd, c.probe.args, { encoding: "utf8", timeout: 60_000 });
  assert.equal(r.status, 0, `probe exit ${r.status}: ${r.stdout}${r.stderr}`);
  assert.match(String(r.stdout), /^PASS /);
});
