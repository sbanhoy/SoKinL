// Test cho submit-dedupe.mjs + phần nối dây trong server.mjs (không dựng server thật).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizePrompt, dedupeKey, createSubmitDedupe } from "./submit-dedupe.mjs";

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));

test("normalizePrompt: trim, gộp khoảng trắng, chữ thường", () => {
  assert.equal(normalizePrompt("  Làm  VIDEO\n về   Hesman "), "làm video về hesman");
  assert.equal(normalizePrompt("\t\n  "), "");
  assert.equal(normalizePrompt(null), "");
  assert.equal(normalizePrompt(undefined), "");
});

test("normalizePrompt: NFC (dấu tổ hợp thành dấu dựng sẵn)", () => {
  const decomposed = "ve\u0302\u0300"; // về ở dạng tổ hợp
  assert.equal(normalizePrompt(decomposed), normalizePrompt("về"));
  assert.equal(normalizePrompt(decomposed), "về");
});

test("dedupeKey: ổn định khi câu chỉ khác hoa/thuong/khoảng trắng", () => {
  const a = dedupeKey({ clientId: "c1", prompt: "làm video về hesman", kit: "comic", style: "a", hasFiles: false });
  const b = dedupeKey({ clientId: "c1", prompt: "  LÀM video về  hesman ", kit: "comic", style: "a", hasFiles: false });
  assert.equal(typeof a, "string");
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);
});

test("dedupeKey: clientId / kit / style là một phần của khoá", () => {
  const base = { clientId: "c1", prompt: "làm video về hesman", kit: "comic", style: "a", hasFiles: false };
  const k = dedupeKey(base);
  assert.notEqual(k, dedupeKey({ ...base, clientId: "c2" }));
  assert.notEqual(k, dedupeKey({ ...base, kit: "tech" }));
  assert.notEqual(k, dedupeKey({ ...base, style: "b" }));
  assert.notEqual(k, dedupeKey({ ...base, prompt: "làm video về hesman 2" }));
});

test("dedupeKey: không chặn khi thiếu clientId, có file, hoặc câu rỗng", () => {
  assert.equal(dedupeKey({ clientId: "", prompt: "x", kit: "comic", hasFiles: false }), null);
  assert.equal(dedupeKey({ clientId: null, prompt: "x", kit: "comic", hasFiles: false }), null);
  assert.equal(dedupeKey({ clientId: "c1", prompt: "x", kit: "comic", hasFiles: true }), null);
  assert.equal(dedupeKey({ clientId: "c1", prompt: "   \n ", kit: "comic", hasFiles: false }), null);
  assert.equal(dedupeKey({}), null);
});

test("dedupeKey: không chứa nguyên văn câu", () => {
  const prompt = "làm video về hesman cho shop";
  const k = dedupeKey({ clientId: "c1", prompt, kit: "farm", style: "x", hasFiles: false });
  assert.ok(!k.includes("hesman"));
  assert.ok(!k.includes(prompt));
  assert.ok(!k.includes("c1"));
});

test("createSubmitDedupe: nhớ, trả lại và hết hạn đúng mốc ttlMs", () => {
  let t = 1_000_000;
  const d = createSubmitDedupe({ ttlMs: 120000, max: 10, now: () => t });
  assert.equal(d.size(), 0);
  assert.equal(d.get("a"), undefined);
  d.remember("a", { v: 1 });
  assert.deepEqual(d.get("a"), { v: 1 });
  t += 119_999;
  assert.deepEqual(d.get("a"), { v: 1 }, "còn sống ở 119,999 s");
  t += 1;
  assert.equal(d.get("a"), undefined, "hết hạn ở đúng 120 s");
  assert.equal(d.size(), 0, "mục hết hạn bị xoá khi get");
});

test("createSubmitDedupe: nhớ lại làm mới hạn", () => {
  let t = 0;
  const d = createSubmitDedupe({ ttlMs: 1000, now: () => t });
  d.remember("a", 1);
  t = 800;
  d.remember("a", 2);
  t = 1500;
  assert.equal(d.get("a"), 2);
  t = 1800;
  assert.equal(d.get("a"), undefined);
});

test("createSubmitDedupe: vượt max thì bỏ mục cũ nhất, không bỏ mục mới", () => {
  let t = 0;
  const d = createSubmitDedupe({ ttlMs: 120000, max: 3, now: () => t });
  d.remember("a", 1);
  t += 1;
  d.remember("b", 2);
  t += 1;
  d.remember("c", 3);
  assert.equal(d.size(), 3);
  t += 1;
  d.remember("d", 4);
  assert.equal(d.size(), 3);
  assert.equal(d.get("a"), undefined);
  assert.equal(d.get("b"), 2);
  assert.equal(d.get("d"), 4);
  d.remember("b", 20); // nhớ lại b → b thành mới nhất
  t += 1;
  d.remember("e", 5);
  assert.equal(d.get("b"), 20);
  assert.equal(d.get("c"), undefined);
});

test("createSubmitDedupe: cấu hình mặc định 120 s / 500 mục", () => {
  let t = 5_000_000;
  const d = createSubmitDedupe({ now: () => t });
  d.remember("k", "v");
  t += 119_999;
  assert.equal(d.get("k"), "v");
  t += 1;
  assert.equal(d.get("k"), undefined);
  for (let i = 0; i < 600; i++) d.remember(`k${i}`, i);
  assert.ok(d.size() <= 500, `size=${d.size()}`);
});

test("server.mjs: nối dây đủ 3 route + import", () => {
  const src = readFileSync(path.join(APP_DIR, "server.mjs"), "utf8");
  assert.match(src, /from\s+["']\.\/submit-dedupe\.mjs["']/);
  const block = (re) => {
    const i = src.search(re);
    if (i < 0) return "";
    const j = src.indexOf("\nroute(", i + 10);
    return src.slice(i, j < 0 ? undefined : j);
  };
  const qs = block(/route\("POST", \/\^\\\/api\\\/quickstart\$\//);
  assert.match(qs, /dedupeKey\(/);
  assert.match(qs, /deduped: true/);
  assert.match(qs, /quickstartDedupe\.remember\(/);
  const ab = block(/route\("POST", \/\^\\\/api\\\/projects\\\/\(\[a-z0-9-\]\+\)\\\/auto-build\$\//);
  assert.match(ab, /deduped: true/);
  assert.match(ab, /"auto-build"/);
  assert.match(ab, /queued/);
  const rt = block(/route\("POST", \/\^\\\/api\\\/route\$\//);
  assert.match(rt, /route-log\.jsonl/);
  assert.match(rt, /source/);
  assert.match(rt, /confidence/);
  assert.match(rt, /ms: Date\.now\(\) - t0/);
});
