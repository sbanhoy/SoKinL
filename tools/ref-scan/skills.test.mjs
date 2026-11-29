// skills.test.mjs — test công cụ đo cấu trúc SKILL.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { tachFrontmatter, truongFm, lietKeMuc, thanMuc, khuonExamples, phanTichSkill } from "./skills.mjs";

test("tachFrontmatter: tách đúng fm và thân", () => {
  const r = tachFrontmatter("---\nname: a\ndescription: b\n---\n# Thân\n");
  assert.equal(r.fm, "name: a\ndescription: b");
  assert.equal(r.than, "# Thân\n");
});

test("tachFrontmatter: không có frontmatter → null", () => {
  assert.equal(tachFrontmatter("# Chỉ có thân\n"), null);
});

test("truongFm: giá trị một dòng", () => {
  assert.equal(truongFm("name: abc\ndescription: mô tả", "description"), "mô tả");
});

test("truongFm: block scalar >- gộp nhiều dòng", () => {
  const fm = "description: >-\n  dòng một\n  dòng hai\nname: x";
  assert.equal(truongFm(fm, "description"), "dòng một dòng hai");
});

test("truongFm: trường không có → null", () => {
  assert.equal(truongFm("name: a", "license"), null);
});

test("lietKeMuc: chỉ lấy ## cấp hai, bỏ ###", () => {
  const ds = lietKeMuc("## Một\n### Con\n## Hai\n");
  assert.deepEqual(ds, ["Một", "Hai"]);
});

test("thanMuc: cắt tới heading ## kế tiếp", () => {
  const than = "## Examples\nnội dung A\n## Khác\nnội dung B\n";
  assert.equal(thanMuc(than, "Examples"), "nội dung A");
});

test("thanMuc: không có mục → null", () => {
  assert.equal(thanMuc("## Khác\nx", "Examples"), null);
});

test("khuonExamples: nhận khuôn User/Action/Guidance", () => {
  const k = khuonExamples("**1. X**\n- **User:** \"câu\"\n- **Action:** làm gì\n- **Guidance:** vì sao\n");
  assert.equal(k.kieu, "cap-user-action");
  assert.equal(k.coGuidance, true);
});

test("khuonExamples: nhận khuôn code khi không có User/Action", () => {
  const k = khuonExamples("Ví dụ:\n```js\ncode()\n```\n");
  assert.equal(k.kieu, "code");
  assert.equal(k.coCode, true);
});

test("khuonExamples: nhận khuôn bullet", () => {
  const k = khuonExamples("- tình huống một\n- tình huống hai\n");
  assert.equal(k.kieu, "bullet");
});

test("phanTichSkill: đủ trường cho một skill thật", () => {
  const txt = [
    "---",
    "name: demo",
    'description: "Mô tả demo, dùng khi cần"',
    "---",
    "# Demo",
    "## Before",
    "x",
    "## Examples",
    "- **User:** a",
    "- **Action:** b",
  ].join("\n");
  const r = phanTichSkill(txt);
  assert.equal(r.coFrontmatter, true);
  assert.equal(r.name, "demo");
  assert.match(r.desc, /dùng khi cần/);
  assert.equal(r.coExamples, true);
  assert.equal(r.examples.kieu, "cap-user-action");
  assert.deepEqual(r.muc, ["Before", "Examples"]);
});

test("phanTichSkill: skill không frontmatter vẫn không ném", () => {
  const r = phanTichSkill("# Không fm\n## Examples\nx\n");
  assert.equal(r.coFrontmatter, false);
  assert.equal(r.descLen, 0);
});

test("phanTichSkill: nhận heading Examples có số thứ tự (## 8b. Examples)", () => {
  // Lỗi thật 29/11: viết "## 8b. Examples" cho ds-tao-video, bộ dò chỉ khớp "## Examples"
  // nên báo không có Examples dù mục đó tồn tại.
  const txt = [
    "---",
    "name: demo",
    "description: mô tả đủ dài để không bị báo ngắn",
    "---",
    "# Demo",
    "## 8b. Examples (mẫu bốn dòng)",
    "- **User:** a",
    "- **Action:** b",
    "## 9. Khác",
  ].join("\n");
  const r = phanTichSkill(txt);
  assert.equal(r.coExamples, true);
  assert.equal(r.examples.kieu, "cap-user-action");
});
