#!/usr/bin/env node
// check-gateway.mjs — Bộ kiểm của Claude cho tools/llm/gateway.mjs (DSH KHÔNG được sửa file này).
// Máy chủ giả, không tốn token. Thêm --live để gọi thật 1 lần.
//   node tools/studio-ci/checks/check-gateway.mjs [--live]
import http from "node:http";
import { spawn } from "node:child_process";
import { readFileSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const GW = path.join(WS, "tools/llm/gateway.mjs");
const DS = "deepseek/deepseek-v4.1-flash";
const KEY = "stub-khoa-gia-123456789";
const SECRET_TEXT = "NOI-DUNG-BI-MAT-KHONG-DUOC-GHI-LOG";
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};

// ---------- tĩnh ----------
let src = "";
try {
  src = readFileSync(GW, "utf8");
} catch (e) {
  rec("doc tools/llm/gateway.mjs", false, e.message);
  console.log("check-gateway: FAIL");
  process.exit(1);
}
const code = src.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const ids = [...code.matchAll(/["'`]((?:google|deepseek|reflection|poolside|xiaomi|qwen|moonshotai|z-ai|meta|xai|stepfun|minimax|inclusionai|nvidia|cx|anthropic|openai)\/[A-Za-z0-9][A-Za-z0-9.:_-]*)["'`]/g)].map((m) => m[1]);
rec("tinh: chi co model DS trong ma", ids.length > 0 && ids.every((i) => i === DS), [...new Set(ids)].join(", "));
rec("tinh: khong doc model tu bien moi truong", !/process\.env\.[A-Z_]*MODEL/.test(code));

// ---------- máy chủ giả ----------
const REPLY = {
  ok: () => [200, { choices: [{ finish_reason: "stop", message: { content: '{"x":1}' } }], usage: { prompt_tokens: 10, completion_tokens: 20, completion_tokens_details: { reasoning_tokens: 7 } } }],
  empty: () => [200, { choices: [{ finish_reason: "length", message: { content: "", reasoning_content: "..." } }], usage: { prompt_tokens: 10, completion_tokens: 6000 } }],
  e500: () => [500, { error: { message: "stub 500" } }],
  e403: () => [403, { error: { message: "stub 403" } }],
  slow: () => [200, { choices: [{ finish_reason: "stop", message: { content: "cham" } }] }, 3000],
};
function stub(plan) {
  const seen = [];
  let i = 0;
  const server = http.createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => {
      let j = {};
      try {
        j = JSON.parse(b || "{}");
      } catch {}
      seen.push({ url: req.url, auth: req.headers.authorization, body: j });
      const [st, payload, delay] = REPLY[plan[Math.min(i, plan.length - 1)]]();
      i++;
      setTimeout(() => {
        if (res.destroyed) return;
        res.writeHead(st, { "Content-Type": "application/json" });
        res.end(JSON.stringify(payload));
      }, delay || 0);
    });
  });
  return new Promise((r) => server.listen(0, "127.0.0.1", () => r({ server, seen, port: server.address().port })));
}

const tmp = tmpDir("gw-check-");
const usageLog = path.join(tmp, "llm-usage.jsonl");
process.env.LLM_USAGE_LOG = usageLog;
process.env.CMD_API_KEY = KEY;
const mod = await import(pathToFileURL(GW).href);
rec("export MODEL dung DS", mod.MODEL === DS, String(mod.MODEL));
rec("export ham chat()", typeof mod.chat === "function");

async function scen(name, plan, args, expect) {
  const { server, seen, port } = await stub(plan);
  process.env.CMD_BASE_URL = `http://127.0.0.1:${port}/v1`;
  const t0 = Date.now();
  let r,
    threw = null;
  try {
    r = await mod.chat({ caller: "check-gateway", messages: [{ role: "user", content: SECRET_TEXT }], ...args });
  } catch (e) {
    threw = e;
  }
  const ms = Date.now() - t0;
  await new Promise((x) => server.close(x));
  const p = [];
  if (expect.throws) {
    if (!threw) p.push("khong nem loi");
    if (seen.length) p.push(`van goi may chu ${seen.length} lan`);
  } else {
    if (threw) p.push("nem loi: " + threw.message);
    if (seen.some((s) => s.body.model !== DS)) p.push("model gui di: " + [...new Set(seen.map((s) => s.body.model))].join(","));
    if (seen.some((s) => (s.body.max_tokens ?? 0) < 6000)) p.push("max_tokens < 6000: " + seen.map((s) => s.body.max_tokens).join(","));
    if (seen.some((s) => s.auth !== `Bearer ${KEY}`)) p.push("thieu/sai header Authorization");
    if (seen.some((s) => !String(s.url).endsWith("/chat/completions"))) p.push("sai duong dan");
    if (expect.requests !== undefined && seen.length !== expect.requests) p.push(`goi ${seen.length} lan, mong ${expect.requests}`);
    if (expect.ok !== undefined && r?.ok !== expect.ok) p.push(`ok=${r?.ok}, mong ${expect.ok}`);
    if (expect.text !== undefined && r?.text !== expect.text) p.push(`text=${JSON.stringify(r?.text)}`);
    if (expect.json && !seen.every((s) => s.body.response_format?.type === "json_object")) p.push("thieu response_format json_object");
    if (expect.maxMs && ms > expect.maxMs) p.push(`mat ${ms} ms > ${expect.maxMs}`);
    if (r && (typeof r.ms !== "number" || typeof r.attempts !== "number")) p.push("ket qua thieu ms/attempts");
  }
  rec(name, p.length === 0, p.join("; ") || `${seen.length} lan goi, ${ms} ms`);
}

await scen("tra loi tot", ["ok"], { json: true }, { ok: true, text: '{"x":1}', requests: 1, json: true });
await scen("rong mai -> het luot (3)", ["empty"], {}, { ok: false, requests: 3 });
await scen("rong 1 lan roi tot", ["empty", "ok"], {}, { ok: true, requests: 2 });
await scen("500 roi tot", ["e500", "ok"], {}, { ok: true, requests: 2 });
await scen("403 -> dung ngay", ["e403"], {}, { ok: false, requests: 1 });
await scen("maxTokens 1000 -> van gui >= 6000", ["ok"], { maxTokens: 1000 }, { ok: true, requests: 1 });
await scen("het han gio tong (2 s) khi may chu cham 3 s", ["slow"], { timeoutMs: 2000 }, { ok: false, maxMs: 2900 });
await scen("truyen model khac -> nem loi, khong goi", ["ok"], { model: "google/gemini-3.8-flash" }, { throws: true });

// ---------- sổ ghi ----------
let lines = [];
try {
  lines = readFileSync(usageLog, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
} catch (e) {
  rec("doc so llm-usage.jsonl", false, e.message);
}
const raw = existsSync(usageLog) ? readFileSync(usageLog, "utf8") : "";
rec("so ghi: 1 dong / 1 lan chat() co goi may chu (7)", lines.length === 7, `${lines.length} dong`);
const need = ["at", "caller", "model", "ok", "status", "ms", "attempts"];
rec("so ghi: du truong", lines.length > 0 && lines.every((l) => need.every((k) => k in l) && l.model === DS && l.caller === "check-gateway"), need.join(","));
rec("so ghi: co so token khi may chu tra usage", lines.some((l) => Number(l.completion_tokens) === 20 && Number(l.reasoning_tokens) === 7));
rec("so ghi: khong chua khoa, khong chua noi dung tin nhan", !raw.includes(KEY) && !raw.includes(SECRET_TEXT));

// ---------- CLI ----------
{
  const { server, seen, port } = await stub(["ok"]);
  const out = await new Promise((resolve) => {
    const c = spawn(process.execPath, [GW, "--caller", "check-cli", "--system", "s", "--user", "u"], {
      env: { ...process.env, CMD_BASE_URL: `http://127.0.0.1:${port}/v1`, LLM_USAGE_LOG: usageLog },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let o = "";
    c.stdout.on("data", (d) => (o += d));
    c.on("close", (code) => resolve({ code, o }));
  });
  await new Promise((x) => server.close(x));
  rec("CLI: in cau tra loi, exit 0", out.code === 0 && out.o.trim() === '{"x":1}' && seen.length === 1, `exit ${out.code}, out=${JSON.stringify(out.o.trim()).slice(0, 60)}`);
}

// ---------- gọi thật (tuỳ chọn) ----------
if (process.argv.includes("--live")) {
  delete process.env.CMD_BASE_URL;
  delete process.env.CMD_API_KEY;
  const r = await mod.chat({ caller: "check-gateway-live", messages: [{ role: "user", content: 'Trả về đúng JSON {"ok":true}' }], json: true, timeoutMs: 60000 });
  let parsed = null;
  try {
    parsed = JSON.parse(r.text);
  } catch {}
  rec("THAT: DS tra JSON", r.ok && parsed?.ok === true, `ok=${r.ok} ${r.ms} ms attempts=${r.attempts} ${String(r.error || "").slice(0, 80)}`);
}
console.log(`check-gateway: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
