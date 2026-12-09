// Test cho reviewer.mjs — chỉ còn 2 backend: REVIEW_CMD và Command-Code Cloud (DS).
// Luật 13/11/2026: bỏ proxy, agy, dsh CLI và GEMINI_API_KEY khỏi chuỗi reviewer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveBackends, resolveBackend, parseVerdict } from "./reviewer.mjs";

const DS = "deepseek/deepseek-v4.1-flash";
const FORBIDDEN = /gemini|agy|proxy|9788|dsh/i;

test("1. có CMD_API_KEY: chỉ backend DeepSeek qua tools/review-llm.mjs", () => {
  const list = resolveBackends({ CMD_API_KEY: "x" });
  assert.ok(list.length >= 1);
  for (const b of list) {
    assert.equal(b.kind, "command");
    assert.match(b.label, /deepseek/i);
    assert.doesNotMatch(b.label, FORBIDDEN);
    assert.match(b.cmd, /review-llm\.mjs/);
    assert.ok(b.timeout > 0);
  }
  assert.doesNotMatch(resolveBackend({ CMD_API_KEY: "x" }).label, FORBIDDEN);
});

test("2. REVIEW_CMD đứng đầu; GEMINI_API_KEY/DEEPSEEK_API_KEY không thêm backend", () => {
  const list = resolveBackends({ REVIEW_CMD: "echo test", CMD_API_KEY: "x", GEMINI_API_KEY: "g", DEEPSEEK_API_KEY: "d", REVIEW_MODEL: "gemini-2.5-flash" });
  assert.equal(list[0].kind, "command");
  assert.match(list[0].cmd, /echo test/);
  assert.ok(!list.some((b) => /gemini|dsh/i.test(b.label)));
  assert.equal(list.length, 2, list.map((b) => b.label).join(" | "));
});

test("3. REVIEW_PROXY/REVIEW_NO_AGY không còn ý nghĩa (không có backend dự phòng)", () => {
  const a = resolveBackends({ CMD_API_KEY: "x", REVIEW_PROXY: "1" });
  const b = resolveBackends({ CMD_API_KEY: "x", REVIEW_PROXY: "0", REVIEW_NO_AGY: "1" });
  assert.deepEqual(a.map((x) => x.label), b.map((x) => x.label));
});

test("4. parseVerdict: lấy JSON cuối cùng có verdict pass|fail", () => {
  const v = parseVerdict('mở đầu\n```json\n{"verdict":"fail","notes":"cũ"}\n```\n{"verdict":"pass","notes":"ok","defects":["a"]}');
  assert.equal(v.verdict, "pass");
  assert.deepEqual(v.defects, ["a"]);
  assert.equal(parseVerdict('{"kit":"comic"}'), null);
  assert.equal(parseVerdict(""), null);
});

test("5. nhãn backend nêu đúng model duy nhất", () => {
  const list = resolveBackends({ CMD_API_KEY: "x" });
  const cloud = list.find((b) => /cloud-offload/.test(b.label));
  assert.ok(cloud, list.map((b) => b.label).join(" | "));
  assert.ok(cloud.label.includes(DS));
});
