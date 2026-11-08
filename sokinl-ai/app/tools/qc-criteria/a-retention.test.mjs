// Test nhóm A — Retention & Vault (Zero Mac mini).
// Khoá hợp đồng số học của nhóm: 90 tiêu chí = 48 P0 + 30 P1 + 12 P2.
// Cũng khoá hình dạng tiêu chí để assembler (qc-criteria.mjs) không phải đoán:
// không có field id, ref là đường dẫn tương đối có thật, probe.kind thuộc 6 kiểu.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { criteria, diagnose, BEHAVIOR_CHECKS } from "./a-retention.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// qc-criteria -> tools -> app -> sokinl-ai -> gốc workspace (Content Creater)
const REPO_ROOT = path.resolve(HERE, "../../../..");

const KIND = new Set(["http", "cli", "file", "node", "test", "compose"]);
const PRIO = new Set(["P0", "P1", "P2"]);
const WANT = { total: 90, P0: 48, P1: 30, P2: 12 };

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/u;
const DASH = /[\u2013\u2014]/;

const resolveInside = (rel) => {
  assert.equal(typeof rel, "string", "đường dẫn phải là chuỗi");
  assert.ok(rel.trim().length > 0, "đường dẫn rỗng");
  assert.ok(!rel.startsWith("~"), `không được dùng ~: ${rel}`);
  assert.ok(!path.isAbsolute(rel), `không được dùng đường dẫn tuyệt đối: ${rel}`);
  const full = path.resolve(REPO_ROOT, rel);
  const back = path.relative(REPO_ROOT, full);
  assert.ok(back && !back.startsWith("..") && !path.isAbsolute(back), `đường dẫn thoát khỏi repo: ${rel}`);
  return full;
};

const walkProbes = (probe, at, cb) => {
  assert.ok(probe && typeof probe === "object" && !Array.isArray(probe), `${at}: thiếu probe`);
  assert.ok(KIND.has(probe.kind), `${at}: probe.kind không hợp lệ (${probe.kind})`);
  cb(probe, at);
  if (probe.kind === "compose") {
    assert.ok(Array.isArray(probe.probes) && probe.probes.length >= 2, `${at}: compose cần ít nhất 2 probe con`);
    probe.probes.forEach((child, i) => walkProbes(child, `${at}.probes[${i}]`, cb));
  }
};

test("đúng 90 tiêu chí, đúng 48 P0 / 30 P1 / 12 P2", () => {
  assert.equal(criteria.length, WANT.total, "tổng tiêu chí nhóm A");
  for (const prio of ["P0", "P1", "P2"]) {
    assert.equal(criteria.filter((c) => c.prio === prio).length, WANT[prio], `số ${prio}`);
  }
  assert.equal(WANT.P0 + WANT.P1 + WANT.P2, WANT.total);
});

test("mỗi tiêu chí đúng hình dạng: không có id, title tiếng Việt sạch, prio hợp lệ", () => {
  const titles = new Set();
  for (const [i, c] of criteria.entries()) {
    const at = `#${i + 1}`;
    assert.equal(typeof c, "object", `${at} phải là object`);
    assert.ok(!("id" in c), `${at}: không được khai id (assembler gán)`);
    assert.ok(!("group" in c), `${at}: không được khai group (assembler gán)`);
    assert.ok(PRIO.has(c.prio), `${at}: prio không hợp lệ (${c.prio})`);
    assert.equal(typeof c.title, "string", `${at}: title phải là chuỗi`);
    assert.ok(c.title.trim().length > 8, `${at}: title quá ngắn`);
    assert.ok(!EMOJI.test(c.title), `${at}: title có emoji: ${c.title}`);
    assert.ok(!DASH.test(c.title), `${at}: title có gạch ngang dài: ${c.title}`);
    assert.ok(!titles.has(c.title), `${at}: title trùng: ${c.title}`);
    titles.add(c.title);
    if ("readonly" in c) assert.equal(typeof c.readonly, "boolean", `${at}: readonly phải là boolean`);
  }
});

test("mọi ref trỏ file có thật trong repo, không dùng ~ hay đường dẫn tuyệt đối", () => {
  for (const [i, c] of criteria.entries()) {
    const at = `#${i + 1} ${c.title}`;
    const full = resolveInside(c.ref);
    assert.ok(existsSync(full), `${at}: ref không tồn tại (${c.ref})`);
  }
});

test("probe hợp lệ theo từng kiểu: file có path+match+count, cli có cmd+args, http có path+expect", () => {
  for (const [i, c] of criteria.entries()) {
    const at = `#${i + 1} ${c.title}`;
    walkProbes(c.probe, at, (p, where) => {
      if (p.kind === "file") {
        assert.equal(typeof p.path, "string", `${where}: file probe thiếu path`);
        const full = resolveInside(p.path);
        assert.ok(existsSync(full), `${where}: file probe trỏ file không tồn tại (${p.path})`);
        assert.equal(typeof p.match, "string", `${where}: file probe thiếu match`);
        assert.ok(p.match.length > 0, `${where}: match rỗng`);
        assert.doesNotThrow(() => new RegExp(p.match), `${where}: match không phải regex hợp lệ`);
        assert.equal(typeof p.count, "number", `${where}: file probe phải khai count tường minh`);
        assert.ok(Number.isInteger(p.count) && p.count >= 0, `${where}: count phải là số nguyên >= 0`);
      } else if (p.kind === "cli") {
        assert.equal(typeof p.cmd, "string", `${where}: cli probe thiếu cmd`);
        assert.ok(p.cmd.trim().length > 0, `${where}: cmd rỗng`);
        assert.ok(Array.isArray(p.args), `${where}: cli probe thiếu args`);
        assert.ok(p.args.every((a) => typeof a === "string"), `${where}: args phải là chuỗi`);
        assert.equal(typeof p.expectExit, "number", `${where}: cli probe phải khai expectExit`);
      } else if (p.kind === "node") {
        assert.equal(typeof p.module, "string", `${where}: node probe thiếu module`);
        assert.ok(existsSync(resolveInside(p.module)), `${where}: module không tồn tại (${p.module})`);
        assert.equal(typeof p.fn, "string", `${where}: node probe thiếu fn`);
        assert.ok(Array.isArray(p.args) && p.args.length > 0, `${where}: node probe thiếu args`);
        assert.ok(p.args.every((a) => typeof a === "string" && a.trim().length > 0), `${where}: args phải là chuỗi không rỗng`);
      } else if (p.kind === "http") {
        assert.equal(typeof p.path, "string", `${where}: http probe thiếu path`);
        assert.ok(p.path.startsWith("/"), `${where}: http path phải bắt đầu bằng /`);
        assert.equal(typeof p.expect, "object", `${where}: http probe thiếu expect`);
        assert.equal(typeof p.expect.status, "number", `${where}: http expect thiếu status`);
      }
    });
  }
});

test("phủ đủ 7 họ nội dung bắt buộc trong đề bài", () => {
  const text = criteria.map((c) => c.title).join("\n");
  // Đếm số lần xuất hiện, không phải số lần khớp: phải thêm cờ g.
  const count = (re) => (text.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`)) || []).length;
  const families = [
    [/purge/i, 20, "purgeProjectFromServerDisk và route purge"],
    [/sweep|quét/i, 6, "sweep trong ephemeral-vault.mjs"],
    [/du -sk/i, 3, "đo dung lượng bằng du -sk"],
    [/vault\/(?:export|import|snapshot|purge)/i, 8, "route export/import/snapshot/purge của vault"],
    [/registry|sổ/i, 6, "registry ephemeral không trỏ project đã xoá"],
    [/qc1000/i, 5, "không để lại project qc1000-"],
    [/import|export|khôi phục|đóng gói/i, 6, "export/import vault"],
  ];
  for (const [re, min, label] of families) {
    assert.ok(count(re) >= min, `họ nội dung «${label}» mới có ${count(re)} tiêu chí, cần >= ${min}`);
  }
});

test("không có tiêu chí nào bịa số liệu: không đòi trường bytesOnServerDisk", () => {
  // Spec đã chốt: trường này KHÔNG tồn tại, Zero Mac mini đo bằng du -sk.
  for (const c of criteria) {
    const s = JSON.stringify(c);
    // Tiêu chí được phép NÓI RẰNG không được bịa trường này; cấm đòi hỏi nó như dữ liệu thật.
    const honest = /không bịa|không đòi/.test(c.title);
    if (!honest) assert.ok(!/bytesOnServerDisk/.test(s.replace(/"bytesOnServerDisk"/g, "")), `probe dựa vào bytesOnServerDisk: ${c.title}`);
  }
  // và phải có ít nhất một tiêu chí khẳng định trường bịa đó KHÔNG xuất hiện trong code.
  const guard = criteria.some(
    (c) => c.probe?.kind === "file" && c.probe.count === 0 && /bytesOnServerDisk/.test(c.probe.match),
  );
  assert.ok(guard, "thiếu tiêu chí khẳng định bytesOnServerDisk không tồn tại trong code");
});

test("mọi probe chạm project đều chỉ dùng tiền tố qc1000- (không đụng project thật)", () => {
  const dangerous = /qc1000-|qc1000_/;
  for (const c of criteria) {
    const raw = JSON.stringify(c.probe);
    const mentionsProjectId = /purge|import|export|snapshot/i.test(c.title) && /projectId|project/i.test(raw);
    if (!mentionsProjectId) continue;
    // Probe có nhiều khả năng chạm đĩa: nếu nó nêu một project id cụ thể thì id đó phải là qc1000-*.
    const ids = raw.match(/"projectId":"[^"]+"/g) || [];
    for (const id of ids) {
      assert.ok(dangerous.test(id), `${c.title}: probe chạm project không phải qc1000- (${id})`);
    }
  }
});

test("mọi node probe gọi đúng một phép kiểm hành vi có thật trong BEHAVIOR_CHECKS", () => {
  assert.equal(typeof diagnose, "function", "phải export diagnose");
  const used = new Set();
  for (const c of criteria) {
    walkProbes(c.probe, c.title, (p) => {
      if (p.kind !== "node") return;
      assert.equal(p.fn, "diagnose", `node probe phải gọi diagnose: ${c.title}`);
      const name = p.args[0];
      assert.ok(BEHAVIOR_CHECKS.includes(name), `phép kiểm "${name}" không có trong BEHAVIOR_CHECKS`);
      used.add(name);
    });
  }
  assert.equal(used.size, BEHAVIOR_CHECKS.length, "có phép kiểm hành vi khai mà không tiêu chí nào dùng");
});

test("diagnose chạy được mọi phép kiểm và trả evidence đọc được, không ném", async () => {
  for (const name of BEHAVIOR_CHECKS) {
    const out = await diagnose(name);
    assert.equal(typeof out, "object", `${name}: diagnose phải trả object`);
    assert.equal(typeof out.ok, "boolean", `${name}: thiếu ok`);
    assert.equal(typeof out.evidence, "string", `${name}: thiếu evidence`);
    assert.ok(out.evidence.trim().length > 10, `${name}: evidence quá ngắn (${out.evidence})`);
    if (!out.ok) assert.match(out.evidence, /cần|không|còn|thiếu|sném|ném|đã|vẫn|chưa/i, `${name}: evidence fail phải nói rõ vấn đề (${out.evidence})`);
  }
  const bogus = await diagnose("khong-co-phep-kiem-nay");
  assert.equal(bogus.ok, false);
  assert.match(bogus.evidence, /không có phép kiểm/);
});

test("khớp hợp đồng CONTRACT của assembler (nếu registry đã nạp được)", async () => {
  let mod = null;
  try {
    mod = await import("../qc-criteria.mjs");
  } catch {
    mod = null; // registry đang bị nhóm khác sửa dở: bỏ qua, test trọn vẹn ở qc-criteria.test.mjs
  }
  if (!mod) return;
  assert.equal(mod.CONTRACT.perGroup.A, WANT.total, "CONTRACT.perGroup.A");
  assert.equal(mod.CONTRACT.p0PerGroup.A, WANT.P0, "CONTRACT.p0PerGroup.A");
  assert.equal(mod.CONTRACT.p1PerGroup.A, WANT.P1, "CONTRACT.p1PerGroup.A");
  assert.equal(mod.CONTRACT.p2PerGroup.A, WANT.P2, "CONTRACT.p2PerGroup.A");
});
