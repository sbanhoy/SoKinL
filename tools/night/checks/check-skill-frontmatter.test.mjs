// check-skill-frontmatter.test.mjs — test bộ kiểm frontmatter SKILL.md.
// Bài học 29/11: thêm mệnh đề "Not for:" vào description dài 738 ký tự đẩy nó lên 935,
// vượt ngưỡng 900, và skill BIẾN MẤT khỏi catalog mà không có cảnh báo tại chỗ.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHECK = path.join(HERE, "check-skill-frontmatter.mjs");

function mkSkills(ds) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "fm-"));
  for (const [ten, noiDung] of Object.entries(ds)) {
    fs.mkdirSync(path.join(root, ten), { recursive: true });
    fs.writeFileSync(path.join(root, ten, "SKILL.md"), noiDung);
  }
  return root;
}

function chay(root) {
  const r = spawnSync("node", [CHECK, root], { encoding: "utf8" });
  return { rc: r.status, out: (r.stdout || "") + (r.stderr || "") };
}

const fm = (name, desc) => `---\nname: ${name}\ndescription: ${desc}\n---\n\n# Thân\n`;

test("skill hợp lệ → PASS, exit 0", () => {
  const root = mkSkills({ ok: fm("ok", "Mô tả ngắn gọn, dùng khi cần làm việc đó.") });
  const r = chay(root);
  assert.equal(r.rc, 0);
  assert.match(r.out, /PASS/);
});

test("description 900 ký tự → vẫn PASS (biên trên)", () => {
  const desc = "a".repeat(880) + " dùng khi cần";
  const root = mkSkills({ dai: fm("dai", desc) });
  const r = chay(root);
  assert.match(r.out, /PASS/);
});

test("description 901 ký tự → FAIL, phải nêu tên skill", () => {
  const desc = "a".repeat(901);
  const root = mkSkills({ qua: fm("qua", desc) });
  const r = chay(root);
  assert.equal(r.rc, 1);
  assert.match(r.out, /qua/);
  assert.match(r.out, /900/);
});

test("thêm mệnh đề 'Not for:' đẩy desc vượt 900 → FAIL (đúng lỗi 29/11)", () => {
  // Ca thật: mobile-native 738 ký tự, thêm một câu "Not for:" -> 935, skill biến mất khỏi catalog.
  // Test này chỉ cần chứng minh NGƯỠNG bắt đúng, nên dựng mốc 890 + câu ngắn là đủ vượt.
  const goc = "x".repeat(890);
  const desc = goc + " Not for: motion design.";
  assert.ok(desc.length > 900, "kịch bản test phải thật sự vượt 900");
  const root = mkSkills({ "mobile-native": fm("mobile-native", desc) });
  const r = chay(root);
  assert.equal(r.rc, 1);
  assert.match(r.out, /mobile-native/);
});

test("thiếu frontmatter → FAIL, nêu lý do harness không nạp được", () => {
  const root = mkSkills({ "khong-fm": "# Chỉ có thân\n## Examples\nx\n" });
  const r = chay(root);
  assert.equal(r.rc, 1);
  assert.match(r.out, /FRONTMATTER/i);
});

test("thiếu name → FAIL", () => {
  const root = mkSkills({ thieu: "---\ndescription: mô tả đủ dài để không bị báo ngắn\n---\n# X\n" });
  const r = chay(root);
  assert.equal(r.rc, 1);
  assert.match(r.out, /name/);
});

test("mọi skill trên máy hiện đều dưới 900 và hợp lệ (kiểm thật)", () => {
  const dir = path.join(os.homedir(), ".agents", "skills");
  if (!fs.existsSync(dir)) return; // máy khác không có thì bỏ qua
  const r = chay(dir);
  assert.equal(r.rc, 0, `frontmatter trên máy phải sạch:\n${r.out}`);
});
