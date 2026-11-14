#!/usr/bin/env node
// check-ds-only.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa file này).
// Luật anh Long 13/11/2026: qua Command Code CHỈ gọi deepseek/deepseek-v4.1-flash, không model nào khác.
// Kiểm tools/review-llm.mjs bằng máy chủ giả: không tốn token, không cần khoá thật.
//
//   node tools/studio-ci/checks/check-ds-only.mjs                 # tĩnh + 5 kịch bản giả lập
//   node tools/studio-ci/checks/check-ds-only.mjs --live <packet.md> [--live <packet2.md>]
//        # thêm gọi THẬT (mỗi packet 1 lần gọi DeepSeek); cwd = thư mục cha của thư mục chứa packet
import http from "node:http";
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TOOL = path.join(WS, "tools/review-llm.mjs");
const ALLOWED = "deepseek/deepseek-v4.1-flash";
const MIN_TOKENS = 6000;
const MAX_REQUESTS = 4;
const VENDORS = "google|deepseek|reflection|poolside|xiaomi|qwen|moonshotai|z-ai|meta|xai|stepfun|minimax|inclusionai|nvidia|cx|anthropic|openai|mistral|cohere";

const results = [];
function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

// ---------- 1. Kiểm tĩnh ----------
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((l) => !l.trim().startsWith("//"))
    .join("\n");
}
function staticChecks() {
  let src = "";
  try {
    src = readFileSync(TOOL, "utf8");
  } catch (e) {
    record("tinh: doc duoc tools/review-llm.mjs", false, String(e.message));
    return;
  }
  const code = stripComments(src);
  const ids = new Set();
  const re = new RegExp("[\"'`]((?:" + VENDORS + ")\\/[A-Za-z0-9][A-Za-z0-9.:_-]*)[\"'`]", "g");
  for (const m of code.matchAll(re)) ids.add(m[1]);
  const others = [...ids].filter((id) => id !== ALLOWED);
  // Từ Đợt 1 (14/11): được phép không ghi tên model mà lấy từ cổng chung tools/llm/gateway.mjs.
  const viaGateway = /from\s+["'][^"']*llm\/gateway\.mjs["']/.test(code);
  record("tinh: ma chi nhac dung 1 model (hoac lay tu cong LLM chung)", others.length === 0 && (ids.has(ALLOWED) || viaGateway), others.length ? "model la: " + others.join(", ") : `thay: ${[...ids].join(", ") || "(khong co)"}${viaGateway ? " · qua gateway" : ""}`);
  const banned = code.match(/gemini|beam:free|laguna|qwen|mimo/gi) || [];
  record("tinh: khong con chu gemini/beam/laguna/qwen/mimo trong ma", banned.length === 0, banned.length ? `con ${banned.length} cho: ${[...new Set(banned.map((s) => s.toLowerCase()))].join(", ")}` : "");
}

// ---------- 2. Máy chủ giả ----------
const REPLY = {
  ok: () => [200, { choices: [{ finish_reason: "stop", message: { role: "assistant", content: '{"verdict":"pass","notes":"stub ok","defects":[]}' } }] }],
  empty: () => [200, { choices: [{ finish_reason: "length", message: { role: "assistant", content: "", reasoning_content: "dang nghi... (het token)" } }] }],
  e500: () => [500, { error: { message: "stub 500" } }],
  e403: () => [403, { error: { message: "stub 403 tier ended", type: "permission_error" } }],
};
function startStub(plan) {
  const seen = [];
  let i = 0;
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      let j = {};
      try {
        j = JSON.parse(body || "{}");
      } catch {}
      seen.push({ url: req.url, model: j.model, max_tokens: j.max_tokens ?? j.max_completion_tokens });
      const kind = plan[Math.min(i, plan.length - 1)];
      i++;
      const [status, payload] = REPLY[kind]();
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(payload));
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, seen, port: server.address().port })));
}
function runTool({ packet, cwd, env, timeoutMs = 90_000 }) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [TOOL, packet], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    const t = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.on("close", (code) => {
      clearTimeout(t);
      resolve({ code, out, err });
    });
  });
}
function hasVerdict(out) {
  const m = out.match(/\{[\s\S]*\}/);
  if (!m) return false;
  try {
    const j = JSON.parse(m[0]);
    return j.verdict === "pass" || j.verdict === "fail";
  } catch {
    return false;
  }
}

async function scenario(name, plan, expect) {
  const tmp = tmpDir("ds-only-");
  const packet = path.join(tmp, "packet.md");
  writeFileSync(packet, "# Packet thu\nCanh 1: Xin chao. Loi doc: Xin chao cac ban.\n");
  const { server, seen, port } = await startStub(plan);
  // Lời gọi tới máy chủ giả không được ghi vào sổ llm-usage thật (trang Vận hành đọc sổ đó).
  const env = { ...process.env, CMD_BASE_URL: `http://127.0.0.1:${port}/v1`, CMD_API_KEY: "stub-khong-phai-khoa-that", LLM_USAGE_LOG: path.join(tmp, "llm-usage-stub.jsonl") };
  delete env.REVIEW_VISION_MODEL;
  const r = await runTool({ packet, cwd: tmp, env });
  await new Promise((res) => server.close(res));
  const models = [...new Set(seen.map((s) => String(s.model)))];
  const minTok = Math.min(...seen.map((s) => Number(s.max_tokens) || 0));
  const problems = [];
  if (!seen.length) problems.push("khong goi may chu gia (bo qua CMD_BASE_URL?)");
  if (models.some((m) => m !== ALLOWED)) problems.push("goi model la: " + models.filter((m) => m !== ALLOWED).join(", "));
  if (seen.length && minTok < MIN_TOKENS) problems.push(`max_tokens=${minTok} < ${MIN_TOKENS}`);
  if (seen.length > MAX_REQUESTS) problems.push(`goi ${seen.length} lan > ${MAX_REQUESTS}`);
  if (expect.exitZero && r.code !== 0) problems.push(`exit ${r.code}, mong 0`);
  if (!expect.exitZero && r.code === 0) problems.push("exit 0, mong khac 0");
  if (expect.verdict && !hasVerdict(r.out)) problems.push("stdout khong co JSON verdict");
  if (!expect.verdict && hasVerdict(r.out)) problems.push("stdout co verdict du khong model nao tra");
  if (expect.requests && seen.length !== expect.requests) problems.push(`goi ${seen.length} lan, mong ${expect.requests}`);
  if (expect.minRequests && seen.length < expect.minRequests) problems.push(`goi ${seen.length} lan, mong >= ${expect.minRequests}`);
  record(`gia lap: ${name}`, problems.length === 0, problems.length ? problems.join("; ") : `${seen.length} lan goi, model=${models.join(",")}, max_tokens>=${minTok}`);
}

// ---------- 3. Gọi thật (tuỳ chọn) ----------
async function live(packetArg) {
  const packet = path.resolve(packetArg);
  if (!existsSync(packet)) {
    record(`that: ${packetArg}`, false, "khong thay packet");
    return;
  }
  const cwd = path.dirname(path.dirname(packet));
  const env = { ...process.env };
  delete env.CMD_BASE_URL;
  delete env.REVIEW_VISION_MODEL;
  const t0 = Date.now();
  const r = await runTool({ packet, cwd, env, timeoutMs: 240_000 });
  const sec = Math.round((Date.now() - t0) / 1000);
  const okLine = r.err.includes(`✓ ${ALLOWED}`);
  const called = [...r.err.matchAll(/→ (\S+) \(lần/g)].map((m) => m[1]);
  const foreign = [...new Set(called.filter((m) => m !== ALLOWED))];
  const images = (r.err.match(/images=(\d+)/) || [])[1];
  const problems = [];
  if (r.code !== 0) problems.push(`exit ${r.code}`);
  if (!okLine) problems.push("khong thay dong ✓ " + ALLOWED);
  if (foreign.length) problems.push("goi model la: " + foreign.join(", "));
  if (!hasVerdict(r.out)) problems.push("stdout khong co JSON verdict");
  record(`that: ${path.basename(packet)}`, problems.length === 0, (problems.length ? problems.join("; ") + " | " : "") + `${sec}s, images=${images ?? "?"}, so lan goi=${called.length}`);
}

// ---------- chạy ----------
const args = process.argv.slice(2);
const livePackets = [];
for (let i = 0; i < args.length; i++) if (args[i] === "--live" && args[i + 1]) livePackets.push(args[++i]);

staticChecks();
await scenario("tra loi tot ngay lan dau", ["ok"], { exitZero: true, verdict: true, requests: 1 });
await scenario("rong mai (het token suy nghi)", ["empty"], { exitZero: false, verdict: false, minRequests: 2 });
await scenario("rong 1 lan roi tot", ["empty", "ok"], { exitZero: true, verdict: true, requests: 2 });
await scenario("loi 500 roi tot", ["e500", "ok"], { exitZero: true, verdict: true, requests: 2 });
await scenario("403 mai (khong duoc doi model)", ["e403"], { exitZero: false, verdict: false });
for (const p of livePackets) await live(p);

const failed = results.filter((r) => !r.ok).length;
console.log(`check-ds-only: ${results.length - failed}/${results.length} PASS`);
process.exit(failed ? 1 : 0);
