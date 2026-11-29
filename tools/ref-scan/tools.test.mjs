// tools.test.mjs — test công cụ trích định nghĩa tool của 3 hãng.
// Dùng chuỗi mẫu trong test, không đọc repo thật: test phải chạy được cả khi thiếu repo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { trichAnthropic, trichOpenAI, trichGoogle, demThamSoCoMoTa } from "./tools.mjs";

test("Anthropic: trích đúng <function> có name + description + parameters", () => {
  const txt = 'x\n<function>{"description": "Search the web", "name": "web_search", "parameters": {"properties": {"q": {"type": "string"}}, "required": ["q"], "type": "object"}}</function>\ny';
  const ds = trichAnthropic(txt);
  assert.equal(ds.length, 1);
  assert.equal(ds[0].name, "web_search");
  assert.equal(ds[0].desc, "Search the web");
  assert.deepEqual(ds[0].params.required, ["q"]);
});

test("Anthropic: bỏ khối JSON hỏng thay vì ném lỗi", () => {
  const ds = trichAnthropic('<function>{"name": "a", broken}</function>');
  assert.equal(ds.length, 0);
});

test("OpenAI: trích ### `name` + mô tả + schema json", () => {
  const txt = [
    "### `app.automation_update`  (defer_loading: true)",
    "",
    "Create or update an automation.",
    "",
    "```json",
    '{"type":"object","properties":{"id":{"type":"string","description":"Automation id."}}}',
    "```",
  ].join("\n");
  const ds = trichOpenAI(txt);
  assert.equal(ds.length, 1);
  assert.equal(ds[0].name, "app.automation_update");
  assert.match(ds[0].desc, /Create or update/);
  assert.equal(ds[0].params.properties.id.description, "Automation id.");
});

test("OpenAI: heading không có schema thì params = null, không ném", () => {
  const ds = trichOpenAI("### `x.y`\n\nMô tả\n");
  assert.equal(ds.length, 1);
  assert.equal(ds[0].params, null);
});

test("Google: trích ### Title + mô tả tới heading kế", () => {
  const txt = "### Image Retrieval\n\nFind images.\n\n### Other\n\nKhác.\n";
  const ds = trichGoogle(txt);
  assert.equal(ds.length, 2);
  assert.equal(ds[0].name, "Image Retrieval");
  assert.equal(ds[0].desc, "Find images.");
});

test("demThamSoCoMoTa: đếm đúng tham số thiếu description", () => {
  const ds = [
    { params: { properties: { a: { description: "có" }, b: {} } } },
    { params: { properties: { c: { description: "  " } } } },
    { params: null },
  ];
  assert.deepEqual(demThamSoCoMoTa(ds), { tong: 3, coMoTa: 1 });
});

test("hai lần chạy cho kết quả y hệt (thứ tự file ổn định)", async () => {
  const m = await import("./tools.mjs");
  const a = m.quetTool().map((t) => `${t.vendor}|${t.name}|${t.file}`);
  const b = m.quetTool().map((t) => `${t.vendor}|${t.name}|${t.file}`);
  assert.deepEqual(a, b);
});
