#!/usr/bin/env node
// Chấm bộ chọn kit của POST /api/route trên 24 câu thật (route-cases.json),
// chạy CẢ hai đường: LLM (routeWithLlm, gọi thẳng hàm) và từ khoá (routeRequest).
//
//   node tools/studio-ci/evals/route-eval.mjs [--min 20] [--rules-only] [--json <file>]
//
// exit 0 = điểm LLM ≥ --min · exit 1 = dưới --min · exit 2 = LLM không gọi được (không tính pass).
// Chạy tuần tự, mỗi ca tối đa 20 giây, thử lại tối đa 1 lần. Tổng ≤ 48 lần gọi cho 24 ca.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const CASES_FILE = path.join(HERE, "route-cases.json");

const { routeRequest } = await import(path.join(ROOT, "sokinl-ai/app/router.mjs"));
const { routeWithLlm, routeLlmConfigured, ROUTE_MODEL } = await import(path.join(ROOT, "sokinl-ai/app/route-llm.mjs"));

const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(name);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : dflt;
};
const MIN = Number(opt("--min", "20"));
const RULES_ONLY = argv.includes("--rules-only");
const JSON_OUT = opt("--json", "");
const CASE_BUDGET_MS = 20_000; // trần mỗi ca theo task
const ATTEMPT_MS = 12_000; // lần 1
const RETRY_MS = 7_000; // lần 2 (chỉ khi còn thời gian trong trần 20s)

const pad = (s, n) => {
  const v = String(s ?? "");
  return v.length > n ? v.slice(0, n - 1) + "…" : v + " ".repeat(n - v.length);
};
const ms = (n) => `${Math.round(n)} ms`;

function loadCases() {
  const rows = JSON.parse(readFileSync(CASES_FILE, "utf8"));
  if (!Array.isArray(rows) || !rows.length) throw new Error("route-cases.json rỗng hoặc sai định dạng");
  for (const [i, r] of rows.entries()) {
    if (!r || typeof r.q !== "string" || !Array.isArray(r.accept) || !r.accept.length) {
      throw new Error(`ca ${i + 1} thiếu q/accept`);
    }
  }
  return rows;
}

function rulesKit(q) {
  try {
    return routeRequest(q, { hasFiles: false }).kit || null;
  } catch {
    return null;
  }
}

/** @returns {{kit: string|null, reason: string, ms: number, attempts: number, error: string}} */
async function askLlm(q) {
  const started = Date.now();
  const timed = async (timeoutMs) => {
    const t0 = Date.now();
    const r = await routeWithLlm(q, { hasFiles: false, timeoutMs });
    return { r, ms: Date.now() - t0 };
  };
  let attempts = 0;
  let last = null;
  while (attempts < 2) {
    const left = CASE_BUDGET_MS - (Date.now() - started);
    if (left <= 500) break;
    const timeoutMs = Math.min(attempts === 0 ? ATTEMPT_MS : RETRY_MS, left);
    attempts += 1;
    try {
      const { r, ms: took } = await timed(timeoutMs);
      last = { r, took };
      if (r?.kit) break;
    } catch (err) {
      last = { r: null, took: timeoutMs, error: String(err?.message || err) };
    }
    if (attempts === 1) await new Promise((res) => setTimeout(res, 400));
  }
  return {
    kit: last?.r?.kit || null,
    reason: last?.r?.reason || "",
    ms: Date.now() - started,
    attempts,
    error: last?.error || (last?.r ? "" : "không có JSON hợp lệ"),
  };
}

const cases = loadCases();

if (!RULES_ONLY && !routeLlmConfigured()) {
  console.error("LLM không gọi được: thiếu CMD_API_KEY/CLOUD_LLM_* (xem .agents/state/cmdcode.env).");
  console.error("Đây KHÔNG phải pass. Chạy --rules-only để chỉ đo đường từ khoá.");
  process.exit(2);
}

const rows = [];
let llmScore = 0;
let rulesScore = 0;
let llmMsTotal = 0;
let llmCalls = 0;
let llmNull = 0;

console.log(`Route eval · ${cases.length} ca · min ${MIN}/24 · model ${RULES_ONLY ? "(bỏ qua LLM)" : ROUTE_MODEL}`);
console.log(`${"#".padEnd(3)} ${pad("câu", 52)} ${pad("kit LLM", 17)} ${pad("LLM", 4)} ${pad("kit từ khoá", 17)} ${pad("khoá", 4)}`);
for (const [i, c] of cases.entries()) {
  const rKit = rulesKit(c.q);
  const rOk = rKit ? c.accept.includes(rKit) : false;
  if (rOk) rulesScore += 1;
  let lKit = null;
  let lOk = false;
  let took = 0;
  if (!RULES_ONLY) {
    const r = await askLlm(c.q);
    lKit = r.kit;
    took = r.ms;
    llmCalls += r.attempts;
    llmMsTotal += r.ms;
    if (!r.kit) llmNull += 1;
    lOk = lKit ? c.accept.includes(lKit) : false;
    if (lOk) llmScore += 1;
  }
  rows.push({ q: c.q, accept: c.accept, rulesKit: rKit, rulesOk: rOk, llmKit: lKit, llmOk: lOk, ms: took });
  console.log(
    `${String(i + 1).padEnd(3)} ${pad(c.q, 52)} ${pad(lKit ?? "—", 17)} ${pad(lOk ? "ĐÚNG" : lKit ? "sai" : "null", 4)} ` +
      `${pad(rKit ?? "—", 17)} ${pad(rOk ? "ĐÚNG" : "sai", 4)}${lKit ? `  ${ms(took)}` : ""}`
  );
}

const total = cases.length;
const avgMs = llmMsTotal && total ? llmMsTotal / (RULES_ONLY ? 1 : total) : 0;
console.log("--------------------------------------");
console.log(`LLM      : ${RULES_ONLY ? "bỏ qua" : `${llmScore}/${total}`}`);
console.log(`Từ khoá  : ${rulesScore}/${total}`);
if (!RULES_ONLY) {
  console.log(`Thời gian: ${ms(avgMs)} trung bình/ca · ${llmCalls} lần gọi · ${llmNull} ca không có kết quả`);
}

if (JSON_OUT) {
  const out = {
    generatedAt: new Date().toISOString(),
    model: ROUTE_MODEL,
    min: MIN,
    rulesOnly: RULES_ONLY,
    llm: { score: llmScore, total, avgMs: Math.round(avgMs), calls: llmCalls, nulls: llmNull },
    rules: { score: rulesScore, total },
    cases: rows,
  };
  mkdirSync(path.dirname(path.resolve(ROOT, JSON_OUT)), { recursive: true });
  writeFileSync(path.resolve(ROOT, JSON_OUT), JSON.stringify(out, null, 2) + "\n");
  console.log(`JSON: ${JSON_OUT}`);
}

if (RULES_ONLY) process.exit(0);
if (llmNull === total) {
  console.error("LLM không trả được kết quả nào (mất mạng/hết hạn mức/khoá sai) — không tính là pass.");
  process.exit(2);
}
if (llmScore < MIN) {
  console.error(`FAIL: LLM ${llmScore}/${total} < min ${MIN}.`);
  process.exit(1);
}
console.log(`PASS: LLM ${llmScore}/${total} ≥ min ${MIN}.`);
